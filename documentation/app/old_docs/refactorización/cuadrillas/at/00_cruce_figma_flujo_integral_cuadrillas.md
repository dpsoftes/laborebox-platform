# Cruce Visual Figma vs Código: Flujo Integral de Cuadrillas y Pasar Lista

> **Tipo de Documento:** Especificación Visual y Mapeo Componente a Componente (Figma vs Flutter)  
> **Ubicación:** `agrogenil-app/documentation/refactorización/cuadrillas/at/00_cruce_figma_flujo_integral_cuadrillas.md`  
> **Fase del Proyecto:** Fase 3 (Cuadrillas, Asistencia y Pase de Lista)  
> **Destinatario:** Programador Flutter / Desarrollador Frontend Móvil  
> **Página Figma:** `APP` (`id: 9:1424`)

---

> [!CAUTION]
> ### ⚠️ PRINCIPIO DE AUTORIDAD VISUAL: EL CÓDIGO DART TIENE PRIORIDAD ABSOLUTA SOBRE FIGMA
> **Instrucción estricta para el Desarrollador:**  
> En reuniones de campo y seguimiento técnico posteriores con el cliente final, se introdujeron **cambios funcionales y de interfaz que NUNCA fueron actualizados en los lienzos de Figma** (Figma quedó congelado como prototipo inicial).
> 
> Por tanto:
> 1. **LA FUENTE DE LA VERDAD VISUAL Y OPERATIVA ES EL CÓDIGO DART ACTUAL** en `lib/screens/pages/manager/roll_call_crew_diary_main/`.
> 2. **ESTÁ PROHIBIDO "reescribir" o "rediseñar" las pantallas para forzarlas a parecerse a Figma.** Si Figma pide algo que el código Dart no tiene (o viceversa), **el código Dart prevalece siempre**.
> 3. La misión del programador es estrictamente **"PRESERVAR LA CHAPA Y SUSTITUIR EL MOTOR"**: desconectar los widgets existentes de `CrewsDiaryCubit` / `HttpService` y reconectarlos a `CrewDailyCubit` (`lib/core/store_cubits/`) y a los nuevos DTOs inmutables de `lib/core/models/crews/`.

---

## 1. Visión Global del Árbol de Vistas y Componentes

El módulo de Cuadrillas se concentra íntegramente bajo la ruta `lib/screens/pages/manager/roll_call_crew_diary_main/`. A continuación se detalla el mapa de navegación visual que experimenta el Encargado de campo:

```text
[Home Encargado] ──► /crew_diary_main (crew_diary_main_page.dart)
                           │
         ┌─────────────────┴─────────────────┐
         ▼ (Modo: Pasar Lista)               ▼ (Modo: Diario de Cuadrillas)
[crews_list_component]              [crew_calendar_component]
   │                                         │
   ├─► [+ Nueva Cuadrilla]                   ▼ (Selección Día)
   │     └─► new_crew_component     [crews_diary_crews_list_component]
   │                                         │
   ├─► [+ Añadir Operario]                   ▼ (Selección Cuadrilla)
   │     ├─► search_worker_comp     [crew_component (Pantalla Central)]
   │     └─► new_worker_component            ├─► choose_task_dialog
   │                                         ├─► parcel_dropdown
   └─► [Confirmar / Guardar]                 ├─► workers_with_tasks_list
         └─► congrats_dialog                 ├─► eventual_workers_dropdown
                                             ├─► external_service_person_dialog
                                             └─► external_service_vehicle_dialog
```

---

## 2. Matriz Exhaustiva de Pantallas, Modales y Componentes (13 Elementos)

A continuación se audita el 100% de los elementos que componen el flujo en Figma, indicando su correspondencia en Flutter, su responsabilidad técnica y la intervención requerida.

---

### 1. Hub Principal y Switch de Modo
* **Nodo Figma:** `🖼️ 4242:5474` (*Diario de cuadrillas - 1*)
* **Archivo Dart Principal:** [`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary_main_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary_main_page.dart)
* **Subvista Inyectada:** [`views/crew_diary_main_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/views/crew_diary_main_component.dart)
* **Elementos Visuales:** Cabecera con selector toggle *"Pasar Lista"* vs *"Diario de Cuadrilla"*, selector de fecha actual y badge de operarios presentes.
* **Acción de Refactorización:**
  - Sustituir `BlocProvider<CrewsDiaryCubit>` por `BlocProvider<CrewDailyCubit>` (`lib/core/store_cubits/crews/crew_daily_cubit.dart`).
  - Importar exclusivamente `package:agrogenil/core/store_cubits.dart`.
  - Inyectar el `activeProjectId` y `activeCampaignId` procedentes de `GlobalCubit`.

---

### 2. Listado de Cuadrillas para Pasar Lista
* **Nodo Figma:** `🖼️ 4242:1368` (*Pasar lista - Cuadrillas de la explotación*)
* **Archivo Dart:** [`roll_call/crews_list/views/crews_list_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/crews_list/views/crews_list_component.dart)
* **Elementos Visuales:** Cards de cuadrilla mostrando: Código correlativo (`CUA-01`), Nombre de la cuadrilla, contador de personas (`N personas asignadas`) y botón *"Pasar lista"*.
* **Acción de Refactorización:**
  - El listado se alimenta de `CrewDailyLoaded.availableCrews` (tipo `List<CrewDto>`).
  - Al pulsar una cuadrilla, invoca `CrewDailyCubit.selectCrew(crew.id)`.

---

### 3. Alta de Nueva Cuadrilla (Modal / Pantalla)
* **Nodo Figma:** `🖼️ 4242:1400` (*Nueva cuadrilla - formulario*)
* **Archivo Dart:** [`roll_call/new_crew/views/new_crew_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_crew/views/new_crew_component.dart)
* **Elementos Visuales:** Campo *Nombre de Cuadrilla* (obligatorio).
* **Regla de Negocio Crítica:** El código de cuadrilla **NO se introduce a mano**; lo autogenera el backend correlativamente (`CUA-XX`). Tampoco se asigna Manijero fijo en esta pantalla porque la cuadrilla es permanente en el proyecto y el encargado se define por jornada.
* **Acción de Refactorización:**
  - Despacha `CrewDailyCubit.createCrew(name)`.
  - Conecta con `POST /api/projects/{projectId}/crews`.

---

### 4. Búsqueda y Selección Manual de Operarios
* **Nodo Figma:** `🖼️ 5446:10203` (*DIARIO TRABAJADOR - SELECCIONAR TRABAJADOR*)
* **Archivo Dart:** [`roll_call/search_worker/views/search_worker_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/search_worker/views/search_worker_component.dart)
* **Elementos Visuales:** Buscador por texto/DNI, lista con avatar, nombre completo, puesto y DNI. Checkbox para marcar operarios.
* **Regla Anti-Duplicidad:** Excluye automáticamente de la lista a los trabajadores que ya hayan sido asignados a la cuadrilla hoy.
* **Acción de Refactorización:**
  - Lee los trabajadores del proyecto desde SQLite local (`LocalWorkers`).
  - Al seleccionar operarios y confirmar, despacha `CrewDailyCubit.addWorkersToCrew(workerIds)`.

---

### 5. Alta Rápida de Operarios en Campo (30 Segundos)
* **Nodo Figma:** `🖼️ 5446:10250` (*Alta rápida nuevo trabajador*)
* **Archivo Dart:** [`roll_call/new_worker/views/new_worker_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_worker/views/new_worker_component.dart)
* **Elementos Visuales:** Nombre, Apellidos, DNI/NIE (obligatorio) y tipo de trabajador (`EVENTUAL` / `EXTERNAL`).
* **Regla de Negocio Crítica:**
  - **SIN foto obligatoria:** Para no retrasar el inicio de la jornada en campo.
  - Genera automáticamente un precontrato en backend y marca al sujeto con `hr_validation_status = 'PENDING_VALIDATION'`.
  - Soporte *Merge & Attach*: si el DNI ya existía en la empresa, el backend no duplica el sujeto, sino que lo anexa a la cuadrilla.
* **Acción de Refactorización:**
  - Conectar con `POST /api/workers/quick-create` a través de `CrewDailyCubit.quickCreateWorker(...)`.

---

### 6. Feedback de Asistencia Confirmada
* **Nodo Figma:** `🖼️ 4242:1450` (*Congrats - Asistencia guardada*)
* **Archivo Dart:** [`roll_call/congrats/congrats_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/congrats/congrats_dialog.dart)
* **Elementos Visuales:** Icono animado de éxito, total de operarios registrados y botón *"Ir al Diario de Cuadrilla"* o *"Volver al listado"*.
* **Acción de Refactorización:**
  - Componente puramente visual (`StatelessWidget`).
  - Redirige según la acción del usuario escuchando `CrewDailyState.status == CrewDailyStatus.saved`.

---

### 7. Calendario Mensual e Histórico de Jornadas
* **Nodo Figma:** `🖼️ 4242:5500` (*Diario de cuadrillas - Calendario*)
* **Archivo Dart:** [`crew_diary/calendar/views/crew_calendar_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/calendar/views/crew_calendar_component.dart)
* **Elementos Visuales:** Calendario interactivo mensual con indicadores de días trabajados, días pendientes de cierre y selector de fecha.
* **Acción de Refactorización:**
  - Cambiar `CrewsDiaryCubit` por `CrewDailyCubit.loadMonthlyStatus(year, month)`.
  - Utiliza `store_cubits/global/global_cubit.dart` para saber el proyecto actual.

---

### 8. Listado de Cuadrillas para el Diario del Día
* **Nodo Figma:** `🖼️ 4242:5550` (*Selección de cuadrilla para diario de trabajo*)
* **Archivo Dart:** [`crew_diary/crews_list/views/crews_diary_crews_list_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crews_list/views/crews_diary_crews_list_component.dart)
* **Elementos Visuales:** Cards de cuadrilla con estado de la jornada (`OPEN`, `CLOSED`, `VALIDATED`) y botón *"Abrir Diario"*.
* **Acción de Refactorización:**
  - Al pulsar una cuadrilla y fecha, dispara `CrewDailyCubit.loadDailyCrew(campaignId, crewId, date)`.
  - Si el backend devuelve `is_cloned_suggestion: true`, la UI muestra un banner informativo: *"Plantilla sugerida del último día trabajado"*.

---

### 9. Pantalla Central del Diario de Cuadrilla
* **Nodo Figma:** `🖼️ 4242:5474` y `4242:5600` (*Diario de cuadrilla - Contenedor General*)
* **Archivo Dart Principal:** [`crew_diary/crew/views/crew_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/views/crew_component.dart)
* **Elementos Visuales:** Resumen de cabecera con Manijero/Encargado responsable (`foreman_subject_id`), selector de tarea global, rendimientos de parcela y los siguientes 6 subcomponentes incrustados:

#### 9.1. Diálogo de Selección de Tarea Global de la Cuadrilla
* **Nodo Figma:** `🖼️ 4486:16798` (*Añadir mas tareas - modal*)
* **Archivo Dart:** [`crew_diary/crew/dialogs/choose_task_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/choose_task_dialog.dart)
* **Responsabilidad:** Permite seleccionar la labor agraria que realiza la cuadrilla en bloque (ej. Recolección, Poda, Aclareo). Conecta con `CrewDailyCubit.setGlobalTask(taskId)`.

#### 9.2. Selector de Parcelas y Unidades de Rendimiento
* **Nodo Figma:** `🖼️ 6577:13661` (*parcela o centro coste-modal*)
* **Archivo Dart:** [`crew_diary/crew/widgets/parcel_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/parcel_dropdown.dart)
* **Responsabilidad:** Asignación de la parcela de cultivo (`crop_parcel_id`) y registro de rendimientos físicos: número de árboles trabajados, remolques o cajas recolectadas.

#### 9.3. Lista de Operarios Fijos y Control de Horas
* **Nodo Figma:** `🖼️ 4242:5860` (*Modificar horas trabajador - modal*)
* **Archivo Dart:** [`crew_diary/crew/widgets/workers_list_tasks/workers_with_tasks_list.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/workers_list_tasks/workers_with_tasks_list.dart)
* **Responsabilidad:** 
  - Renderiza cada operario con su estado de asistencia (`PRESENT`, `ABSENT`, `JUSTIFIED_ABSENCE`).
  - Controles `+` y `-` para Horas Ordinarias (default 8.0) y Horas Extraordinarias (default 0.0).
  - **Eliminación con Salvaguarda (DELETE):** Si el encargado pulsa eliminar operario (`DELETE /api/crews/daily-workers/{id}`), el Cubit captura el posible `409 Conflict` si ya tiene partes imputados y muestra diálogo de error bloqueante.

#### 9.4. Desplegable de Operarios Eventuales
* **Nodo Figma:** `🖼️ 4242:5800` (*Trabajadores eventuales*)
* **Archivo Dart:** [`crew_diary/crew/widgets/eventual_workers/eventual_workers_with_task_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/eventual_workers/eventual_workers_with_task_dropdown.dart)
* **Responsabilidad:** Registro de personal con contrato eventual (`EVENTUAL`), permitiendo asignarles horas y subtareas específicas.

#### 9.5. Diálogo de Personal Externo de ETT con Albarán
* **Nodo Figma:** `🖼️ 4242:6006` (*Servicio externo personal - modal*)
* **Archivo Dart:** [`crew_diary/crew/dialogs/external_service_person_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/external_service_person_dialog.dart)
* **Responsabilidad:** Registro de horas de cuadrillas de ETT (`EXTERNAL`), proveedor suministrador, número de personas del parte y foto obligatoria del albarán de trabajo.

#### 9.6. Diálogo de Maquinaria / Vehículos Externos con Albarán
* **Nodo Figma:** `🖼️ 4242:6771` (*Servicio externo maquinaria - modal*)
* **Archivo Dart:** [`crew_diary/crew/dialogs/external_service_vehicle_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/external_service_vehicle_dialog.dart)
* **Responsabilidad:** Registro de tractores o cosechadoras alquiladas con conductor, horas de máquina trabajadas y albarán adjunto.

---

## 3. Componentes Obsoletos a Retirar (Purga Biométrica)

Los siguientes archivos quedan **formalmente descartados y retirados** del flujo de cuadrillas por prescripción técnica del Análisis Funcional:

| Archivo a Retirar | Motivo de Retirada | Destino |
| :--- | :--- | :--- |
| `scan/auto_face_scanner_page.dart` | Biometría facial pesada en desuso. | Trasladar a `app-2025/` |
| `scan/face_scanner_page.dart` | Reconocimiento facial sustituido por pase de lista manual ágil. | Trasladar a `app-2025/` |

---

## 4. Resumen para el Programador

```text
┌────────────────────────────────────────────────────────────────────────┐
│               PAQUETE DE ENLACES PARA EL DESARROLLADOR                │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Modelos DTO requeridos:      at/01_modelos_y_dtos_inmutables.md     │
│ 2. Tablas locales Drift:        at/02_persistencia_drift_sqlite.md     │
│ 3. Repositorio Offline-First:   at/03_repositorio_y_datasources.md     │
│ 4. Gestión de Estado:           at/04_cubit_y_estados_store_cubits.md  │
│ 5. Guía de Refactor Vistas:     at/05_guia_refactorizacion_vistas.md   │
│ 6. Desglose Tareas ClickUp:     at/06_clickup_tareas_desarrollo.md     │
└────────────────────────────────────────────────────────────────────────┘
```

