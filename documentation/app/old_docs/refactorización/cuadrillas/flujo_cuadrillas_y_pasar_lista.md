# Módulo de Cuadrillas: Configuración, Pasar Lista y Diario de Cuadrillas (`agrogenil-app`)

**Fecha:** 9 de Octubre de 2026
**Ámbito:** Arquitectura integral del módulo de cuadrillas, flujos operativos a pie de campo y ciclo de vida de los partes de trabajo (sin biometría).

---

## 1. Cuadrillas (Capa Maestra y Estructural)

### 1.1. Concepto y Naturaleza

La **Cuadrilla Maestra** (`Crew` / `CrewNew`) es la unidad organizativa fundamental de trabajo agrícola en el proyecto y campaña activos. Representa el grupo formal de personas estructurado bajo la responsabilidad directa de un **Manijero** o capataz.

```mermaid
graph TD
    PROJ[Proyecto / Finca] --> CAMP[Campaña Activa]
    CAMP --> CREW[Cuadrilla Maestra: CrewNew]
    CREW -->|Liderada por| MANIJERO[Manijero / Encargado]
    CREW -->|Código y Nombre| META[Metadatos: C-01, Nombre]
    CREW -->|Disponibilidad| STATUS[Flag: Active]
```

### 1.2. Atributos de la Cuadrilla Maestra (`CrewNew`)

- `id`: Identificador único de la cuadrilla.
- `name`: Nombre descriptivo (ej. *"Cuadrilla 1 - Poda y Tratamientos"*).
- `code`: Código alfanumérico corto (ej. *"C-01"*).
- `projectCampainId` / `campaignId`: Identificador de la campaña agrícola activa.
- `managerId` / `manijeroId`: Identificador del trabajador con la categoría laboral `MANIJERO`.
- `active`: Flag booleano de disponibilidad operativa.

### 1.3. Flujo de Creación de Cuadrilla (`/new_crew`)

El encargado o técnico da de alta nuevas cuadrillas desde la lista de cuadrillas o la configuración de campaña:

```
[Pantalla de Cuadrillas] 
       │
       ▼ (Botón "Crear nueva cuadrilla")
[NewCrewComponent (/new_crew)]
       │
       ├─► 1. Nombre de la cuadrilla (Texto obligatorio)
       ├─► 2. Código identificativo (Texto obligatorio)
       ├─► 3. Selector de Manijero (Dropdown filtrado por puesto 'MANIJERO' en MasterCubit.workers)
       │
       ▼ (Botón "Crear")
MasterCubit.newCrew(CrewNew)
       │
       ├─► POST /api/app/proyecto-cuadrillas  ──► (Backend 2026: POST /api/crews)
       │
       ▼
Actualización de MasterState.workerCrews y retorno automático a la lista.
```

### 1.4. Reglas de Validación en Creación

1. **Nombre Obligatorio:** El campo no puede estar vacío ni contener solo espacios.
2. **Código Obligatorio:** Código único para rotulación e identificación rápida.
3. **Manijero Mandatario:** Es obligatorio seleccionar un trabajador asignado a la campaña cuyo puesto/posición sea estrictamente `MANIJERO`.

---

## 2. Pasar Lista (Roll Call y Asistencia)

### 2.1. Concepto del Flujo de Asistencia

El **Pasar Lista** es la operativa matinal que realiza el encargado a pie de campo para registrar la presencia física y asignar los operarios a cada cuadrilla activa en la jornada.

```mermaid
sequenceDiagram
    autonumber
    actor Encargado
    participant UI as CrewsListComponent (/crews_list)
    participant SearchUI as SearchWorkerComponent (/search_worker)
    participant NewWorkerUI as NewWorkerComponent (/new_worker)
    participant Cubit as CrewsDiaryCubit
    participant Master as MasterCubit
    participant API as Backend API

    Encargado->>UI: Accede a la lista de cuadrillas del día
    UI->>Encargado: Muestra cuadrillas activas hoy

    alt Cuadrilla no activada hoy
        Encargado->>UI: Selecciona cuadrilla en "Añadir cuadrilla al diario"
        UI->>Cubit: setCrewToDiary(crewId, date)
        Cubit->>API: POST /api/crew-diaries/assign-date { crews: [crewId] }
    end

    Encargado->>UI: Pulsa icono de "Pasar Lista manual"
    UI->>SearchUI: Abre buscador con currentCrew

    alt Operario registrado en la base de datos
        Encargado->>SearchUI: Escribe nombre o DNI (>2 caracteres)
        Note over SearchUI: Excluye automáticamente operarios ya asignados hoy
        SearchUI->>Encargado: Muestra resultados disponibles
        Encargado->>SearchUI: Selecciona operario
        SearchUI->>Cubit: addWorkerToCrew(dailyCrewId, workerId)
        Cubit->>API: POST /api/crew-diaries/{id}/workers { workerId }
        SearchUI->>Encargado: Diálogo CongratsDialog (Confirmación de asistencia)
    else Operario no registrado (Alta rápida en campo)
        Encargado->>SearchUI: Pulsa "¿No encuentras el perfil? Crear manualmente"
        SearchUI->>NewWorkerUI: Abre formulario /new_worker
        Encargado->>NewWorkerUI: Captura Foto + Nombre + DNI + Contrato + Puesto + Sociedad/ETT
        Encargado->>NewWorkerUI: Pulsa "Crear"
        NewWorkerUI->>Master: newWorker(WorkerNew)
        Master->>API: POST /api/files/upload + POST /api/workers/quick-create
        API-->>Master: WorkerLittle generado
        NewWorkerUI->>Cubit: addWorkerToCrew(dailyCrewId, newWorker.id)
        NewWorkerUI->>Encargado: Diálogo CongratsDialog y queda asignado al parte
    end
```

### 2.2. Regla Anti-Duplicidad Diaria (Fichaje Único)

Para evitar que un operario sea imputado por dos encargados distintos en la misma fecha, el buscador aplica una regla de exclusión estricta:

$$
\text{Operarios Disponibles} = \text{WorkersCampaña} \setminus \bigcup_{\forall C \in \text{DiarioHoy}} \text{WorkersAsignados}(C)
$$

### 2.3. Búsqueda y Asignación Manual (`SearchWorkerComponent`)

- **Filtro dinámico:** Búsqueda reactiva a partir del 3.er carácter por nombre, apellidos o DNI.
- **Asignación inmediata:** Al tocar el registro se asocia al `dailyCrewId` activo y emite confirmación visual (`CongratsDialog`).

### 2.4. Alta Rápida de Operarios en Campo (`NewWorkerComponent`)

Permite registrar en tiempo real a trabajadores que se incorporan directamente en la finca:

- **Fotografía obligatoria:** Captura con cámara y subida (`POST /api/files/upload` con `owner_type: subject`, `custom_type: AVATAR`).
- **Datos obligatorios:** Nombre, Apellidos, DNI (con validación de duplicados en backend).
- **Tipificación laboral:** Puesto (Tractorista, Podador, Recolector), Tipo de Contrato (Indefinido / Eventual) y Sociedad / Proveedor ETT.
- **Auto-asignación:** Al crearse con éxito, se vincula automáticamente a la cuadrilla sin pasos intermedios.

---

## 3. Diario de Cuadrillas (Parte Diario y Rendimientos)

### 3.1. Concepto y Ciclo de Vida del Parte (`CrewDiary` / `DailyCrew`)

El **Diario de Cuadrilla** es el documento transaccional donde se consolida la jornada de trabajo: horas de personal, tareas ejecutadas, rendimientos agrícolas en parcelas y servicios externos de maquinaria.

```mermaid
stateDiagram-v2
    [*] --> EMPTY: Sin inicializar
    EMPTY --> INITIALIZED: Cuadrilla añadida al día (setCrewToDiary)
    INITIALIZED --> DRAFT: Se asignan operarios, tareas o parcelas
    DRAFT --> VALIDATED: Encargado valida y cierra el parte (saveCrewDiary)
    VALIDATED --> [*]: Parte bloqueado para liquidación
```

### 3.2. Gestión Heterogénea de Mano de Obra

El parte diario soporta simultáneamente tres categorías de personal con diferentes niveles de detalle:

| Tipo de Personal                       | Atributo en Modelo                                     | Características de Imputación                                                                                                                                             |
| :------------------------------------- | :----------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Operarios Propios / Fijos** | `workers: List<String>`                              | Operarios de plantilla. Heredan automáticamente la **Tarea Global** y las **Horas Estándar** de la cuadrilla.                                                 |
| **2. Operarios Eventuales**      | `workersEventuals: List<CrewDiaryWorker>`            | Personal temporal. Permite asignar **horas particulares** y **tipos de tarea individualizados** diferentes a la tarea global (`CrewDiaryWorkerEventualTask`). |
| **3. Personal Externo (ETT)**    | `dailyCrewExternals: List<CrewDiaryExternalWorkers>` | Cuadrillas de ETT. Se registran agrupadas por proveedor (`providerId`), número de trabajadores, horas totales y **albarán/parte firmado adjunto** (`file`).     |

### 3.3. Servicios Externos de Maquinaria y Vehículos (`dailyCrewServices`)

- Imputación de maquinaria pesada o servicios alquilados a terceros (ej. cubas de pulverización, camiones de porte, cosechadoras):
  - `providerId` / `providerName`: Empresa suministradora.
  - `name`: Descripción del servicio o apero.
  - `hours`: Horas de máquina imputadas.
  - `file`: Fotografía o documento del albarán de servicio firmado en campo.

### 3.4. Asignación Masiva de Tarea Global (`setGlobalTask` / `bindDiary`)

- Facilita la imputación rápida permitiendo al encargado seleccionar la labor principal (ej. *Recolección Mecanizada*) y la jornada estándar de campaña (ej. *7.0 horas*).
- Se propaga a todos los operarios fijos y actualiza por defecto a eventuales y ETTs que no tengan tareas específicas sobreescritas.

### 3.5. Imputación Multi-Parcela y Rendimientos Agrícolas (`CrewDiaryParcel`)

El parte permite desglosar el trabajo realizado en una o varias parcelas de cultivo con métricas físicas de producción:

- `trees`: Número de árboles recolectados o podados.
- `trucks`: Camiones completados.
- `trailers`: Remolques llenados.
- `hectares`: Superficie neta trabajada.

### 3.6. Cierre, Validación y Bloqueo (`saveCrewDiary`)

- Al finalizar la jornada, el encargado revisa el balance total de horas y rendimientos.
- Tras verificar la concordancia, ejecuta el cierre formal del parte: el estado transmuta a `VALIDATED`.
- El parte queda blindado frente a ediciones accidentales y listo para su consumo por el módulo de costes y nóminas.

---

## 4. Matriz de Endpoints Requeridos (Backend 2026)

| Bloque                         | Endpoint Backend 2026                           | Método | Descripción                                      |
| :----------------------------- | :---------------------------------------------- | :------: | :------------------------------------------------ |
| **1. Cuadrillas**        | `/api/crews`                                  | `POST` | Crear cuadrilla maestra con Manijero.             |
| **1. Cuadrillas**        | `/api/campaigns/{id}/crews`                   | `GET` | Listar cuadrillas maestras del proyecto/campaña. |
| **2. Pasar Lista**       | `/api/crew-diaries/campaign/{id}/{date}`      | `GET` | Consultar cuadrillas y asistencia del día.       |
| **2. Pasar Lista**       | `/api/crew-diaries/assign-date`               | `POST` | Activar/Asignar cuadrilla a una fecha.            |
| **2. Pasar Lista**       | `/api/crew-diaries/{id}/workers`              | `POST` | Asignar trabajador al parte diario.               |
| **2. Pasar Lista**       | `/api/workers/quick-create`                   | `POST` | Alta rápida de operario en campo con foto.       |
| **3. Diario Cuadrillas** | `/api/crew-diaries/{id}`                      | `GET` | Detalle completo del parte diario.                |
| **3. Diario Cuadrillas** | `/api/crew-diaries/calendar/{id}/{yearMonth}` | `GET` | Calendario mensual de estados de partes.          |
| **3. Diario Cuadrillas** | `/api/crew-diaries/{id}/global-task`          | `POST` | Asignación de tarea global y horas masivas.      |
| **3. Diario Cuadrillas** | `/api/crew-diaries/{id}/external-workers`     | `POST` | Imputación de personal ETT con albarán.         |
| **3. Diario Cuadrillas** | `/api/crew-diaries/{id}/services`             | `POST` | Imputación de maquinaria de terceros.            |
| **3. Diario Cuadrillas** | `/api/crew-diaries/{id}/save`                 | `POST` | Cierre, validación y guardado definitivo.        |
