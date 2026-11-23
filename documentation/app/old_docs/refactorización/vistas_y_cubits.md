# Mapeo y Cruce Exhaustivo de Vistas y Componentes vs Cubits en agrogenil-app

**Fecha de Auditoría:** 8 de Octubre de 2026  
**Proyecto:** `agrogenil-app` (Flutter / Dart)  
**Alcance:** 100% de los archivos `.dart` ubicados en `lib/screens/` (40 archivos) y `lib/views/` (78 archivos).  
**Total Auditado:** 118 componentes, páginas, tabs, formularios, diálogos, paneles y tiles.

---

## 1. Mapa General del Árbol de Vistas

```
agrogenil-app
├── lib/screens/ (Arquitectura Moderna con Cubits / Bloc)
│   ├── components/
│   │   ├── buttons/ (DocumentButton, ButtonWithWarning)
│   │   ├── dropdowns/ (CrewSelector, MapSelector)
│   │   ├── maps/ (MapComponent, PlotMapDto)
│   │   ├── task-proccess/ (8 Steps de Imputación de Tareas + Subcomponents)
│   │   └── tiles/ (ShowMapDialogTile)
│   └── pages/
│       ├── impute_task_page.dart (TasksCubit, MasterCubit, GlobalCubit)
│       └── manager/
│           ├── home_manager_screen.dart (Contenedor BLoC)
│           ├── tasks_manager_tab.dart (Hub de tareas)
│           ├── manager_worker_diary_screen.dart (MasterCubit, CrewsDiaryCubit)
│           ├── roll_call_crew_diary_main/ (CrewsDiaryCubit, MasterCubit, MlLogic)
│           │   ├── roll_call/ (crews_list, search_worker, new_crew, new_worker, scan/auto_face_scanner)
│           │   └── crew_diary/ (calendar, crews_list, crew/views, widgets, dialogs)
│           └── validate_tasks/ (TasksCubit, MasterCubit)
│               ├── calendar/ (ValidateTasksCalendarPage, CalendarComponent)
│               └── validate_task/ (ValidateTasksPage, ValidateTasksComponent)
│
└── lib/views/ (Arquitectura Legacy / Servicios Directos / setState)
    ├── components/
    │   ├── buttons/ (BackCustomButton, CustomButton, DateButton, EditButton, etc.)
    │   ├── dialogs/ (crew_documents, select_worker, signature, show_all_images, etc.)
    │   ├── dropdowns/ (contract_type, crop_plot, tackle, task, vehicle, worker, etc.)
    │   ├── forms/ (login_form, restore_password_form, create_incident_form, incident_form_steps 1-5)
    │   ├── menus/ (bottom_navigation_menus, left_menu_manager, user_menu)
    │   ├── panels/ (charges_list, choose_task, imputed_time, last_incident, plots, summary, unloading)
    │   ├── tabs/
    │   │   ├── home_manager_tabs/ (home_manager_tab [MasterCubit], incidents_tab [Legacy])
    │   │   ├── imputed_task_tabs/task_104/ (Flujo 104 Descargas - 8 steps)
    │   │   ├── manager_worker_diary_tabs/ (choose_worker_step_one, duplicate_entrie_step_two)
    │   │   ├── sample_tabs/ (Muestras precosecha - 5 steps)
    │   │   ├── technician_home_tabs/ (home_technician_tab, recipes_tab)
    │   │   └── validate_imputed_task_tabs/ (validate_imputed_task_tab_one)
    │   ├── text_planes/ (contract_name_text, formated_datetime_text)
    │   ├── tiles/ (choose_task_tile, crew_tile, incidence_tile, plot_grid/list, unloading_total_hours)
    │   └── warnings/ (base_warning)
    └── pages/ (27 pantallas legacy: Incidencias, Recetas, Almacenes, Muestras, Flujo 104, Working Diary)
```

---

## 2. Inventario Detallado de Vistas y Componentes CONEXAS a Cubits

### 2.1. Módulo de Tareas e Imputación (`TasksCubit` + `MasterCubit` + `GlobalCubit`)

| Archivo / Componente | Ruta / Uso | Cubits / Estado Conectado | Operaciones / Métodos Invocados |
| :--- | :--- | :--- | :--- |
| [`impute_task_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/impute_task_page.dart) | `/impute_task_page` | `TasksCubit`, `MasterCubit`, `GlobalCubit` | `loadTask()`, `release()`, control del PageController (8 pasos) |
| [`calendar_tab_one.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/calendar_tab_one.dart) | Paso 1 del Wizard | `TasksCubit`, `GlobalCubit` | `TasksCubit.loadCalendar()`, `loadDay()`, selector de fecha y mes |
| [`tasks_day_tab_two.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/tasks_day_tab_two.dart) | Paso 2 del Wizard | `TasksCubit`, `MasterCubit` | `getTaskWorkerDay()`, `loadTask()`, visualización de tareas registradas |
| [`choose_task_tab_three.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/choose_task_tab_three.dart) | Paso 3 del Wizard | `MasterCubit`, `TasksCubit` | Lee `MasterState.taskTypes` y `tasks`, llama a `bindTask("taskTypeId", id)` |
| [`need_tackle_step_four.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/need_tackle_step_four.dart) | Paso 4 del Wizard | `MasterCubit`, `TasksCubit` | Lee `MasterState.actives` (Aperos y Vehículos), llama a `bindTask("vehicleId"/"implementId")` |
| [`refilling_tab_five.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/refilling_tab_five.dart) | Paso 5 del Wizard | `TasksCubit` | `addFillingTask()`, `removeFillingTask()`, combustible y producto |
| [`register_time_step_six.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/register_time_step_six.dart) | Paso 6 del Wizard | `TasksCubit` | `bindTask("time.hours")`, `bindTask("time.minutes")`, `bindTask("time.restMinutes")` |
| [`choose_plot_step_seven.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/choose_plot_step_seven.dart) | Paso 7 del Wizard | `MasterCubit`, `TasksCubit` | Lee `MasterState.poligons`, selector de parcelas/recintos y `bindTask("parcelId", id)` |
| [`all_ok_step_eight_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/all_ok_step_eight_tab.dart) | Paso 8 del Wizard | `TasksCubit` | Resumen final de la imputación y disparo de `TasksCubit.saveTask()` (encolable offline) |
| [`task_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/subComponents/task_tile.dart) | Tile de lista de tareas | `TasksCubit`, `MasterCubit` | Muestra estado `TaskStatus` con colores y badges reactivos |
| [`task_resume_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/subComponents/task_resume_tile.dart) | Resumen de tarea | `TasksCubit` | Renderizado de horas, parcela y vehículo asignado |
| [`task_card.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/subComponents/task_card.dart) | Tarjeta de tarea | `TasksCubit` | Selección y navegación de edición de tarea |

---

### 2.2. Módulo de Diario de Cuadrillas y Asistencia (`CrewsDiaryCubit` + `MasterCubit` + `MlLogic`)

| Archivo / Componente | Ruta / Uso | Cubits / Estado Conectado | Operaciones / Métodos Invocados |
| :--- | :--- | :--- | :--- |
| [`crew_diary_main_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary_main_page.dart) | `/crew_diary_main` | `GlobalCubit`, `CrewsDiaryCubit` | Punto de entrada del Encargado para Pasar Lista o gestionar Cuadrillas |
| [`crew_diary_main_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/views/crew_diary_main_component.dart) | Vista principal cuadrillas | `GlobalCubit`, `CrewsDiaryCubit` | Gestión del switch entre modos |
| [`crews_list_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/crews_list/views/crews_list_component.dart) | `/crews_list` | `MasterCubit`, `CrewsDiaryCubit` | Listado de cuadrillas para pasar lista, `setCurrentCrew()` |
| [`search_worker_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/search_worker/views/search_worker_component.dart) | `/search_worker` | `MasterCubit`, `CrewsDiaryCubit` | Búsqueda manual de operarios y `addWorkerToCrew()` |
| [`new_crew_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_crew/views/new_crew_component.dart) | `/new_crew` | `MasterCubit` | Alta rápida de cuadrilla: `MasterCubit.newCrew(CrewNew)` |
| [`new_worker_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_worker/views/new_worker_component.dart) | `/new_worker` | `MasterCubit` | Alta rápida de operario: `MasterCubit.newWorker(WorkerNew)` con subida de foto |
| [`face_scanner_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/scan/face_scanner_page.dart) | `/face_scanner` (manual) | `MasterCubit`, `MlLogic` | Escáner facial asistido con detección facial |
| [`auto_face_scanner_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/scan/auto_face_scanner_page.dart) | `/face_scanner` (automático) | `MasterCubit`, `CrewsDiaryCubit`, `MlLogic` | Detección continua en background con ML Kit / TFLite y asignación a cuadrilla |
| [`congrats_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/congrats/congrats_dialog.dart) | Diálogo confirmación | `GlobalCubit`, `CrewsDiaryCubit` | Feedback visual al completar pasar lista |
| [`crew_calendar_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/calendar/views/crew_calendar_component.dart) | `/crews_diary_calendar` | `CrewsDiaryCubit`, `GlobalCubit` | `CrewsDiaryCubit.loadCalendar()` para histórico mensual |
| [`crews_diary_crews_list_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crews_list/views/crews_diary_crews_list_component.dart) | `/crews_diary_crews_list` | `CrewsDiaryCubit`, `MasterCubit` | Selección de cuadrilla para el diario, `setCrewToDiary()` |
| [`crew_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/views/crew_component.dart) | `/crew` | `CrewsDiaryCubit`, `MasterCubit` | Pantalla central del diario de cuadrilla (árboles, remolques, camiones, externos) |
| ↳ [`choose_task_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/choose_task_dialog.dart) | Diálogo tarea cuadrilla | `MasterCubit`, `CrewsDiaryCubit` | `CrewsDiaryCubit.setGlobalTask()` |
| ↳ [`external_service_person_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/external_service_person_dialog.dart) | Diálogo personal ETT | `MasterCubit`, `CrewsDiaryCubit` | `CrewsDiaryCubit.setExternalWorker()` |
| ↳ [`external_service_vehicle_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/external_service_vehicle_dialog.dart) | Diálogo maquinaria externa | `MasterCubit`, `CrewsDiaryCubit` | `CrewsDiaryCubit.setExternalService()` |
| ↳ [`parcel_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/parcel_dropdown.dart) | Dropdown de parcelas | `MasterCubit`, `CrewsDiaryCubit` | `addTemporalParcelToDiary()`, `changeParcelDiary()` |
| ↳ [`workers_with_tasks_list.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/workers_list_tasks/workers_with_tasks_list.dart) | Lista operarios cuadrilla | `MasterCubit`, `CrewsDiaryCubit` | Renderizado de operarios fijos y asignación de horas |
| ↳ [`eventual_workers_with_task_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/eventual_workers/eventual_workers_with_task_dropdown.dart) | Dropdown eventuales | `CrewsDiaryCubit` | `setDiaryEventualWorkerTask()` |
| ↳ [`external_service_persons_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/external_service_persons_dropdown.dart) | Dropdown personal ETT | `CrewsDiaryCubit` | Gestión de partes de horas de ETT con albarán adjunto |
| ↳ [`external_service_vehicles_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/external_service_vehicles_dropdown.dart) | Dropdown servicios ext. | `CrewsDiaryCubit` | Gestión de portes, camiones y maquinaria contratada |

---

### 2.3. Módulo de Validación de Tareas (`TasksCubit` + `MasterCubit`)

| Archivo / Componente | Ruta / Uso | Cubits / Estado Conectado | Operaciones / Métodos Invocados |
| :--- | :--- | :--- | :--- |
| [`calendar_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/validate_tasks/calendar/views/calendar_component.dart) | `/validate_tasks_calendar` | `TasksCubit`, `GlobalCubit` | Carga el calendario de tareas pendientes y navega a la validación del día |
| [`validate_tasks_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/validate_tasks/validate_task/views/validate_tasks_component.dart) | `/validate_tasks` | `TasksCubit`, `MasterCubit` | Validación individual o masiva: `TasksCubit.changeState(ids, TaskStatus.VALIDATED)` |

---

### 2.4. Componentes Compartidos Basados en Cubits

| Archivo / Componente | Tipo | Cubits Involucrados | Funcionalidad |
| :--- | :--- | :--- | :--- |
| [`home_manager_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/home_manager_tabs/home_manager_tab.dart) | Tab Mapa Home | `MasterCubit` | Renderiza mapa con `state.poligons` y `state.mapPoints` |
| [`plots_maps_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/maps/plots_maps_component.dart) | Componente Mapa | `MasterCubit`, `MapLogic` | Google Maps con polígonos coloreados por cultivo |
| [`map_selector.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/dropdowns/map_selector.dart) | Dropdown Capas Mapa | `MasterCubit` | Selector de capas (Recinto, Parcela, Finca) disparando `MasterCubit.getMaps()` |
| [`crew_selector_drop_drown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/dropdowns/crew_selector_drop_drown.dart) | Dropdown Cuadrillas | `MasterCubit`, `CrewsDiaryCubit` | Selección de cuadrilla activa |
| [`document_button.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/buttons/document_button.dart) | Botón Subida Archivo | `HttpService` / `ApiServices.uploadFile` | Subida de albaranes/documentos vinculados al estado |
| [`contract_name_text.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/text_planes/contract_name_text.dart) | Widget de Texto | `MasterCubit` | Resuelve nombre del contrato a partir del ID en `MasterState.contractTypes` |

---

## 3. Inventario Detallado de Vistas y Componentes FUERA de los Cubits (Legacy)

### 3.1. Módulo de Incidencias / Tickets (Total: 10 componentes)

| Archivo / Componente | Tipo | Servicios Invocados | Descripción del Flujo Legacy |
| :--- | :--- | :--- | :--- |
| [`incidents_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/incidents_page.dart) | Página (`/incidents`) | `TicketServices.getInstance().getTicketList()` | Listado de incidencias mediante `FutureBuilder` con filtro de abiertas/cerradas |
| [`incidents_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/home_manager_tabs/incidents_tab.dart) | Tab en Home Worker/Manager | `TicketServices.getInstance().getTicketList()` | Misma lógica de listado de incidencias incrustada en la home |
| [`incident_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/incident_page.dart) | Detalle (`/incident`) | `TicketServices`, `TicketCommentServices`, `TicketFilesServices` | Detalle, historial de comentarios, adjuntos multimedia y cambio de estado |
| [`create_incident_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/create_incident_page.dart) | Creación (`/create_incident`) | `TicketServices`, `TicketFilesServices` | Asistente de 5 pasos para crear incidencias con geolocalización y fotos |
| [`incident_map_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/incident_map_page.dart) | Mapa (`/incident_map`) | `TicketServices.getInstance().getTicketList()` | Mapa de incidencias con marcadores directos sin pasar por `MasterCubit` |
| [`create_incident_form_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/forms/create_incident_form_component.dart) | Formulario | `TicketServices` | Formulario base de creación de tickets |
| [`incident_form_step1_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/forms/incident_form_step1_component.dart) a [`step5`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/forms/incident_form_step5_component.dart) | Pasos de Formulario (5 archivos) | `TicketServices`, `LocationServices`, `Camera` | Pasos: tipo ticket, asunto, foto cámara, ubicación GPS y resumen final |
| [`incidence_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tiles/incidence_tile.dart) | Tile de Lista | Sin estado reactivo | Renderizado del ticket en listas |
| [`last_incident_created_panel.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/panels/last_incident_created_panel.dart) | Panel Dashboard | `TicketServices` | Muestra última incidencia creada |
| [`last_incident_assigned_panel.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/panels/last_incident_assigned_panel.dart) | Panel Dashboard | `TicketServices` | Muestra última incidencia asignada |

---

### 3.2. Módulo de Recetas y Tratamientos Fitosanitarios (Total: 4 componentes)

| Archivo / Componente | Tipo | Servicios Invocados | Descripción del Flujo Legacy |
| :--- | :--- | :--- | :--- |
| [`home_technician_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/home_technician_page.dart) | Página (`/home_technician_page`) | `RecipeServices` | Pestañas del técnico agrícola (Dashboard, Recetas, Incidencias, Almacenes) |
| [`home_technician_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/technician_home_tabs/home_technician_tab.dart) | Tab Dashboard Técnico | `RecipeServices` | Muestra recetas activas y accesos directos |
| [`recipes_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/technician_home_tabs/recipes_tab.dart) | Tab Listado Recetas | `RecipeServices.getInstance().getRecipes()` | Listado de recetas fitosanitarias con búsqueda |
| [`new_recipe_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/new_recipe_page.dart) | Página (`/new_recipe`) | `RecipeServices.getInstance().getProducts()`, `postRecipe()` | Formulación de caldo: selección de productos fitosanitarios, dosis y guardado |
| [`assign_recipe_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/assign_recipe_page.dart) | Página (`/assign_recipe`) | `RecipeServices.getInstance().submitRecipe()` | Orden de tratamiento: asigna una receta a un lote de parcelas con rango de fechas |

---

### 3.3. Módulo de Almacenes y Stock (Total: 6 componentes)

| Archivo / Componente | Tipo | Servicios Invocados | Descripción del Flujo Legacy |
| :--- | :--- | :--- | :--- |
| [`warehouses_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/warehouses_page.dart) | Página (`/warehouses`) | `WarehousesServices.getInstance().getProjectWarehousesList()` | Listado de almacenes de la campaña |
| [`warehouses_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/warehouses_component.dart) | Componente Lista | `WarehousesServices` | Tarjetas de almacenes con stock total |
| [`warehouse_detail_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/warehouse_detail_page.dart) | Página (`/warehouse_detail`) | `WarehousesServices.getInstance().getWarehouseProductsList()` | Inventario de productos del almacén con buscador |
| [`warehouse_detail_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/warehouse_detail_component.dart) | Componente Detalle | `WarehousesServices` | Listado de productos clasificados por categoría |
| [`warehouse_add_note_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/warehouse_add_note_page.dart) | Página (`/warehouse_add_note`) | `WarehousesServices.getInstance().updateWarehouseProduct()` | Ajuste manual de stock / albarán de entrada |
| [`warehouse_add_note_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/warehouse_add_note_component.dart) | Formulario Ajuste | `WarehousesServices` | Formulario de actualización de existencias |
| [`storages_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/storages_page.dart) | Página (`/storages_page`) | `WorkerDiaryServices.getInstance().getStoreList()` | Vista legacy de depósitos/almacenes |

---

### 3.4. Módulo de Muestras y Analíticas Precosecha (Total: 7 componentes)

| Archivo / Componente | Tipo | Servicios Invocados | Descripción del Flujo Legacy |
| :--- | :--- | :--- | :--- |
| [`samples_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/samples_page.dart) | Página (`/samples`) | Mocks / `WorkerDiaryServices` | Listado de muestras de aceituna/fruto tomadas en campo |
| [`sample_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/sample_page.dart) | Asistente (`/sample`) | `WorkerDiaryServices` | Asistente de toma de muestra en 5 pasos |
| [`sample_tab_step_1.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/sample_tabs/sample_tab_step_1.dart) a [`step_5`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/sample_tabs/sample_tab_step_5.dart) | 5 Pasos del Asistente | `AnaliticaPrecosecha`, `LocationServices` | Selección de parcela, peso bruto, rendimiento graso, humedad y firma |

---

### 3.5. Flujo 104 - Recolección y Descargas de Aceituna (Total: 9 componentes)

| Archivo / Componente | Tipo | Servicios Invocados | Descripción del Flujo Legacy |
| :--- | :--- | :--- | :--- |
| [`104_flow_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/104_flow_page.dart) | Página (`/flow_104`) | `WorkerDiarySubtaskServices`, `WorkerDiaryServices` | Wizard especializado para jornada de recolección de aceituna con pesaje y descargas |
| [`choose_plot_step_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/choose_plot_step_104.dart) | Paso 1 (104) | `WorkerDiaryServices.getInstance().getCropPlot()` | Selección de recintos cosechados |
| [`choose_tackle_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/choose_tackle_104.dart) | Paso 2 (104) | `WorkerDiaryServices.getInstance().getActiveList("APERO")` | Selección de remolque / bañera |
| [`choose_hours_and_litri_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/choose_hours_and_litri_104.dart) | Paso 3 (104) | `setState` | Registro de horas de tractor y consumo de gasoil |
| [`register_time_step_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/register_time_step_104.dart) | Paso 4 (104) | `setState` | Imputación de horas por operario |
| [`unloading_tab_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/unloading_tab_104.dart) | Paso 5 (104) | `WorkerDiaryServices.getInstance().getTackleTotalHours()` | Gestión de descargas y % de llenado del remolque |
| [`delivery_resume_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/delivery_resume_tab.dart) | Paso 6 (104) | `setState` | Resumen de pesajes y albaranes de entrega |
| [`summary_tab_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/summary_tab_104.dart) | Paso 7 (104) | `setState` | Resumen de rendimientos de la cuadrilla |
| [`all_ok_step_eight_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/all_ok_step_eight_tab.dart) | Paso 8 (104) | `WorkerDiarySubtaskServices.getInstance().post()` | Guardado final de la subtarea 104 |

---

### 3.6. Vistas Huérfanas y Diarios de Trabajo Obsoletos

| Archivo / Componente | Tipo | Servicios Invocados | Diagnóstico y Acción |
| :--- | :--- | :--- | :--- |
| [`worker_working_diary_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/working_diary_page/worker_working_diary_page.dart) | Página (`/worker_working_diary`) | `WorkerDiaryServices.getWorkerDiaryListByMonth()` | **Obsoleto**: Primera versión del diario mensual del trabajador. Reemplazado por `ImputeTaskPage`. **Eliminar**. |
| [`manager_worker_diary_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/manager_worker_diary_page.dart) | Página (`/manager_worker_diary_page`) | `WorkerDiaryServices.getWorkerDiaryListByDay()` | **Obsoleto**: Reemplazado por `ManagerWorkerDiaryScreen` + `TasksCubit`. **Eliminar**. |
| [`validate_imputed_task_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/validate_imputed_task_page.dart) | Página (`/validate_tasks_page`) | `WorkerDiaryServices.getValidatePendingTasks()` | **Obsoleto**: Reemplazado por `ValidateTasksPage` + `ValidateTasksCalendarPage`. **Eliminar**. |
| [`take_worker_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/take_worker_page.dart) | Página (`/take_worker`) | `WorkerContractServices.getAll()` | **Obsoleto**: Reemplazado por `SearchWorkerPage` + `MasterCubit`. **Eliminar**. |
| [`assistance_report_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/assistance_report_page.dart) | Página (`/assistance_report`) | `WorkerDiaryServices.getReportedHours()` | Muestra tabla de horas reportadas. Requiere migración a un Cubit de Reportes. |
| [`choose_project_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/choose_project_page.dart) | Página (`/choose_project`) | `ProjectServices.getAll()`, `CampaignServices.*` | Selector de Finca/Campaña. Debe migrarse para usar `MasterCubit.projects`. |
| [`profile_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/profile_page.dart) | Página (`/profile`) | `SessionServices.getAuthUser()` | Vista de perfil de usuario. Debe consumir `GlobalCubit.state.user`. |
| [`camera_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/camera_page.dart) | Página (`/photo`) | `Camera` | Pantalla de toma de foto aislada. |
| [`plot_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/plot_page.dart) | Página (`/plot`) | `GoogleMaps` | Visualizador de parcela puntual. |
| [`map_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/test_views/map_page.dart) | Test View | `GoogleMaps` | Pantalla de pruebas de mapa. **Eliminar**. |

---

### 3.7. Diálogos, Paneles y Dropdowns Legacy (en `lib/views/components/`)

| Directorio | Archivos Clave | Estado Actual |
| :--- | :--- | :--- |
| `dialogs/` | `crew_documents_dialog.dart`, `crew_new_document_dialog.dart`, `select_worker_dialog.dart`, `signature_dialog.dart`, `show_all_images_dialog.dart` | Diálogos modales invocados con `DialogServices`. Algunos interactúan con `CrewsDiaryCubit` pero otros operan con callbacks locales. |
| `dropdowns/` | `contract_type_dropdown.dart`, `crop_plot_dropdown.dart`, `tackle_dropdown.dart`, `task_dropdown.dart`, `vehicle_dropdown.dart`, `worker_dropdown.dart` | Dropdowns legacy que llaman a `WorkerDiaryServices` o `DataServices` directamente en lugar de leer `MasterCubit.state`. |
| `panels/` | `charges_list_panel.dart`, `choose_task_panel.dart`, `imputed_time_panel.dart`, `plots_panel.dart`, `summary_panel.dart`, `unloading_list_panel.dart`, `vertical_options_panel.dart` | Paneles reutilizables de UI utilizados en los flujos legacy de imputación y en el Flujo 104. |
| `tiles/` | `choose_task_tile.dart`, `crew_tile.dart`, `info_crew_tile.dart`, `plot_grid_tile.dart`, `plot_list_tile.dart`, `project_little_tile.dart`, `unloading_total_hours_tile.dart` | Componentes visuales de fila / tarjeta para listas legacy. |

---

## 4. Cuadro Comparativo Global

| Dimensión | Enfoque Moderno (`lib/screens`) | Enfoque Legacy (`lib/views`) |
| :--- | :--- | :--- |
| **Gestión de Estado** | `flutter_bloc` (`Cubit`), `Equatable`, `BlocSelector` | `StatefulWidget`, `setState`, `FutureBuilder` |
| **Capa de Red** | `HttpService` + `RequestInfo` + `ApiServices` (JSON) | `BaseHttpServices` (`x-www-form-urlencoded`, FormData) |
| **Soporte Offline** | Hive integrado en `HttpService`, colas de sincronización | Caché básica en `SharedPreferences` para GETs puntuales |
| **Acceso a Maestros** | `MasterCubit.state` centralizado en memoria | Llamadas HTTP repetidas en cada `initState` de cada widget |
| **Reconocimiento Facial** | `MlLogic` en background con `Isolate` y assets locales | N/A |
| **Archivos Auditados** | **40 archivos (34%)** | **78 archivos (66%)** |

---

## 5. Recomendación de Consolidación para la Refactorización

1. **Purgar y Eliminar 12 archivos legacy muertos**:
   - `worker_working_diary_page.dart`, `manager_working_diary_page.dart`, `validate_imputed_task_page.dart`, `take_worker_page.dart`, `storages_page.dart`, `map_page.dart`, `tasks_manager_page.dart`, y los tabs asociados en `manager_worker_diary_tabs/` y `validate_imputed_task_tabs/`.
2. **Crear 3 nuevos Cubits para absorber el 66% legacy restante**:
   - **`IncidentsCubit`**: Absorbe `incidents_page`, `incident_page`, `create_incident_page` y sus 5 steps de formulario.
   - **`RecipesCubit`**: Absorbe `new_recipe_page`, `assign_recipe_page` y `recipes_tab`.
   - **`WarehousesCubit`**: Absorbe `warehouses_page`, `warehouse_detail_page` y `warehouse_add_note_page`.
3. **Migrar Flujo 104 y Muestras**:
   - Incorporar la lógica de pesajes y analíticas de precosecha en `TasksCubit` como subtipos de tarea para asegurar su funcionamiento 100% offline.
