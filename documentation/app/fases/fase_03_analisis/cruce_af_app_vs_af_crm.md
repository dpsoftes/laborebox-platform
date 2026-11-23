# Cruce Arquitectónico: AF App Móvil vs AF CRM (Reglas de Negocio Globales)

**Fecha:** 9 de Octubre de 2026  
**Documentos Comparados:**
1. **Análisis Funcional del CRM (Central):** [`workflows/af/00_index.md`](file:///d:/program/node/laborebox/.agents/workflows/af/00_index.md) *(Basado en BLUUMI_LABOREBOX_CRM_2025_V2 - Sujetos, Empleados, Entes Administrativos, Cuadrillas)*.
2. **Análisis Funcional de la App Móvil:** [`agrogenil-app/documentation/af/00_index.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/af/00_index.md) *(Basado en AF Roles v4 - Encargado, Cuadrillas, Pasar Lista)*.
3. **Implementación en Código Real:** Base de código Flutter (`agrogenil-app/lib/`).

---

## 1. Resumen Ejecutivo de Incongruencias y Hallazgos

El Análisis Funcional del **CRM 2025 V2** representa la **fuente de verdad definitiva (SSoT) de las reglas de negocio de la compañía**. Al contrastarlo con el AF de la App Móvil y el código Flutter existente, se han detectado **4 incongruencias estructurales mayores** que deben subsanarse en la refactorización:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   MATRIZ DE INCONGRUENCIAS: CRM V2 vs APP MÓVIL                                  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. ÁMBITO DE LA CUADRILLA:                                                                       │
│    • CRM V2: Las cuadrillas pertenecen al PROYECTO y NO están ligadas a Campañas.               │
│    • App Actual: La app liga erróneamente la cuadrilla maestra a `campaignId`.                  │
│                                                                                                  │
│ 2. CÓDIGO DE CUADRILLA:                                                                          │
│    • CRM V2: Código AUTOGENERADO por el sistema (no editable ni visible por defecto).            │
│    • App Actual: Campo de texto libre obligatorio en el formulario móvil.                        │
│                                                                                                  │
│ 3. PLANTILLA ESTRUCTURAL vs ASISTENCIA DIARIA (ROLL CALL):                                       │
│    • CRM V2: La cuadrilla tiene una plantilla base fija asignada en el CMS/Proyecto.             │
│    • App Actual: Confunde la plantilla base con el fichaje diario del diario de cuadrilla.      │
│                                                                                                  │
│ 4. MODELO DE EMPLEADOS Y TERMINOLOGÍA:                                                           │
│    • CRM V2: Concepto "Sujeto", término "Ente Administrativo" (no "Sociedad"), y contratos       │
│      tipificados como: FIJO, EVENTUAL y EXTERNO (ETT/Subcontrata).                               │
│    • App Actual: Mantiene terminología antigua ("Sociedades" y "Temporal").                     │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Análisis Detallado de Incongruencias y Reglas de Negocio

---

### Incongruencia 1: Pertenencia de la Cuadrilla (Proyecto vs Campaña)

```mermaid
graph TD
    subgraph CRM_V2["Regla de Negocio CRM V2 (Correcta)"]
        PROJ_CRM[Proyecto / Finca] -->|Posee de forma permanente| CREW_CRM[Cuadrillas del Proyecto]
        PROJ_CRM --> CAMP_CRM[Campañas Agrícolas: 2025/2026, 2026/2027...]
        CAMP_CRM --> DATE_CRM[Jornada Diaria YYYY-MM-DD]
        CREW_CRM -.->|Se activa en la fecha de la campaña| DIARY_CRM[Diario de Cuadrilla]
    end

    subgraph APP_ACTUAL["Error en App Móvil Actual"]
        CAMP_APP[Campaña Activa] -->|Crea cuadrilla acotada a| CREW_APP[Cuadrilla Efímera]
    end
```

- **Especificación CRM V2 (`08_tareas_cuadrillas.md:65`):**  
  > *"Las cuadrillas NO están ligadas a campañas. Se visualizarán todas las cuadrillas del proyecto, tanto las creadas desde la app como desde el CMS."*
- **Situación en App Móvil y Código:**  
  La app móvil actual exige `campaignId` / `projectCampainId` para listar y crear cuadrillas (`MasterCubit.getWorkerCrews(campaignId)`).
- **Resolución Arquitectónica:**  
  - La **Cuadrilla Maestra** (`Crew`) es propiedad del **Proyecto** (`project_id`). Una cuadrilla permanece de una campaña a otra (ej. *"Cuadrilla 1 - Tractoristas"* no desaparece al cambiar de año agrícola).
  - Lo que sí pertenece a la campaña es la **Instancia Diaria de Asistencia / Diario** (`CrewDiary` vinculado a `campaign_id` y `date`).
  - **Endpoint Backend 2026:** `GET /api/projects/{projectId}/crews` (en lugar de `/api/campaigns/{id}/crews`).

---

### Incongruencia 2: Código de Cuadrilla (Manual vs Autogenerado)

- **Especificación CRM V2 (`08_tareas_cuadrillas.md:70`):**  
  > *"Código: Generado automáticamente por el sistema (no editable ni visible por defecto)."*
- **Situación en App Móvil:**  
  `NewCrewComponent` (`new_crew_component.dart:102`) incluye un campo `MyTextField` obligatorio: `"Introduce el código"`. Si el encargado no escribe un código manual, la app bloquea la creación.
- **Resolución Arquitectónica:**  
  - Eliminar el campo de entrada de código en el formulario móvil de creación de cuadrilla.
  - El backend Laravel genera automáticamente el código unívoco (ej. `CUA-PRJ01-004`).
  - La app solo solicita: **Nombre de la cuadrilla** y **Selector de Manijero**.

---

### Incongruencia 3: Plantilla Base Permanente vs Fichaje Diario (Roll Call)

Existe una confusión en la app móvil entre **quién pertenece estructuralmente a la cuadrilla** y **quién asiste a trabajar hoy**:

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin CMS (Oficina)
    actor Encargado as Encargado (App Campo)
    participant LocalDB as SQLite Local (Drift)
    participant Server as Backend 2026

    Note over Admin,Server: 1. Configuración Estructural en CMS (Proyecto)
    Admin->>Server: Asigna plantilla base a la Cuadrilla 1 (Operarios A, B, C, D)

    Note over Encargado,LocalDB: 2. Operativa Matinal a pie de Campo (Roll Call)
    Encargado->>LocalDB: Abre Cuadrilla 1 en fecha de hoy
    LocalDB->>Encargado: Carga plantilla base por defecto (A, B, C, D)
    
    alt Operario D no ha venido (Ausencia)
        Encargado->>LocalDB: Desmarca / Quita a Operario D del parte de hoy
    end
    alt Se incorpora un Operario Eventual o ETT (Refuerzo)
        Encargado->>LocalDB: Añade Operario X (Búsqueda o Alta rápida)
    end

    Note over Encargado,Server: 3. Sincronización del Parte Diario
    Encargado->>Server: POST /api/crew-diaries/{id}/attendances [A, B, C, X]
    Note over Server: La plantilla estructural del CMS (A, B, C, D) NO se altera;<br/>solo se registra la asistencia efectiva de hoy (A, B, C, X).
```

- **Especificación CRM V2 (`08_tareas_cuadrillas.md:81`):**  
  - *"Cada trabajador solo puede estar en una cuadrilla activa a la vez."*
  - En el CMS se define la plantilla estructural fija.
- **Flujo en App Móvil (Roll Call):**  
  - Al abrir la cuadrilla en el día, la app debe **precargar automáticamente a los trabajadores de la plantilla base**.
  - El encargado en campo solo realiza el **control de excepciones**:
    1. Desmarcar a los ausentes.
    2. Incorporar refuerzos puntuales (eventuales o ETTs).
    3. Dar altas rápidas de nuevos operarios.

---

### Incongruencia 4: Modelo de Sujetos, Tipos de Contrato y Terminología

- **Especificación CRM V2 (`02_sujetos_empleados.md` & `13_alta_empleados_externos.md`):**
  1. **Nomenclatura Oficial:** Se sustituye estrictamente el término *"Sociedad"* por **"Ente Administrativo"** en todo el sistema.
  2. **Tipificación de Contratos del Empleado:**
     - **FIJO:** Indefinido / Fijo Discontinuo propio de un Ente Administrativo.
     - **EVENTUAL:** Temporal directo de la empresa agrícola.
     - **EXTERNO:** Personal contratado a través de un Proveedor (ETT o Subcontrata). *Regla explícita: "Cambiar concepto Temporal por Externo"*.
- **Situación en App Móvil:**  
  `NewWorkerComponent` utiliza etiquetas `"Sociedad"` y mezcla flags `isEventual` e `isExternal` de forma inconsistente.
- **Resolución Arquitectónica en la App:**  
  - Renombrar en UI y DTOs: `societyId` $\rightarrow$ `administrative_entity_id` (*Ente Administrativo*).
  - El selector de tipo de contratación se simplifica en 3 opciones canónicas:
    1. **Fijo / Fijo Discontinuo** $\rightarrow$ Exige seleccionar *Ente Administrativo*.
    2. **Eventual de Campaña** $\rightarrow$ Exige seleccionar *Ente Administrativo*.
    3. **Externo (ETT / Subcontrata)** $\rightarrow$ Exige seleccionar *Proveedor ETT*.

---

## 3. Matriz Consolidada de Reglas de Negocio (CRM V2 + App Móvil)

| Regla de Negocio | Fuente / Origen | Aplicación en Frontend (App Móvil) | Aplicación en Backend 2026 |
| :--- | :--- | :--- | :--- |
| **Pertenencia de Cuadrilla** | CRM V2 (`08_tareas_cuadrillas`) | Se selecciona y gestiona por `project_id`. | `crews.project_id` (Sin clave foránea a campañas). |
| **Código de Cuadrilla** | CRM V2 (`08_tareas_cuadrillas`) | Campo oculto / Omitido en creación móvil. | Generación automática en el modelo `CrewObserver`. |
| **Manijero Obligatorio** | CRM V2 & AF App | Selector filtrado por empleados con puesto `MANIJERO`. | Validación `exists:workers,id` con rol `MANIJERO`. |
| **Exclusión Anti-Duplicidad** | AF App & Código Dart | Búsqueda local excluye operarios asignados hoy en cualquier cuadrilla del proyecto. | Restricción lógica `(worker_id, date)` en `daily_crew_workers`. |
| **Plantilla Base vs Fichaje** | CRM V2 & AF App | La app precarga la plantilla base del proyecto y registra el diferencial de asistencia. | Separación entre tabla `crew_workers` (fija) y `daily_crew_attendances` (diaria). |
| **Tipos de Contrato** | CRM V2 (`02_sujetos_empleados`) | Radio/Dropdown: Fijo, Eventual, Externo (ETT). | `contract_type_enum: ['FIXED', 'EVENTUAL', 'EXTERNAL']`. |
| **Entes Administrativos** | CRM V2 (Global) | Selector con etiqueta "Ente Administrativo". | `administrative_entities` (antiguas `societies`). |
| **Alta Rápida en Campo** | AF App & CRM V2 | Formulario con Foto + DNI + Puesto + Ente/ETT. | `POST /api/workers/quick-create` con soporte de `MERGE` si DNI ya existía. |

---

## 4. Endpoints Armonizados para Backend 2026 (Módulo Cuadrillas y Asistencia)

Tras armonizar el CRM V2 y la App Móvil, el catálogo de endpoints para este flujo queda definido de forma canónica:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│              CATÁLOGO CANÓNICO DE ENDPOINTS (ARMONIZADO CRM V2 & APP MÓVIL)                      │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. GET  /api/projects/{projectId}/crews                                                          │
│    Listado de cuadrillas maestras del proyecto (con Manijero y plantilla base de operarios).     │
│                                                                                                  │
│ 2. POST /api/projects/{projectId}/crews                                                          │
│    Crear cuadrilla maestra (solo requiere name y manager_id; código autogenerado).               │
│                                                                                                  │
│ 3. GET  /api/campaigns/{campaignId}/workers-master                                               │
│    Catálogo completo de trabajadores del proyecto/campaña (con datos de contrato y Ente/ETT).    │
│                                                                                                  │
│ 4. GET  /api/campaigns/{campaignId}/daily-attendances/{date}                                     │
│    Matriz de asistencia de la jornada (fichajes efectivos por cuadrilla en la fecha).            │
│                                                                                                  │
│ 5. POST /api/crew-diaries/init-or-get                                                            │
│    Abre o recupera el diario de una cuadrilla en una fecha, precargando su plantilla base.       │
│                                                                                                  │
│ 6. POST /api/crew-diaries/{crewDiaryId}/attendances                                              │
│    Registra la lista definitiva de asistencia del día (fijos confirmados, eventuales y ETTs).    │
│                                                                                                  │
│ 7. POST /api/workers/quick-create                                                                │
│    Alta rápida en campo con foto, DNI, puesto y Ente Administrativo o Proveedor ETT.             │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```
