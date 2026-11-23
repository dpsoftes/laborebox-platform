# Auditoría de Responsabilidad y Buenas Prácticas: 78 Archivos Legacy (`lib/views/`)

**Fecha de Auditoría:** 8 de Octubre de 2026  
**Proyecto:** `agrogenil-app` (Flutter / Dart)  
**Objetivo:** Clasificar los 78 archivos de `lib/views/` discerniendo entre:
1. **Componentes Coherentes sin Cubit (Buenas Prácticas - Principio SRP / UI Atoms & Presentational Components)**: Componentes agnósticos, reutilizables y sin acoplamiento a red/estado global.
2. **Componentes/Vistas Incoherentes sin Cubit (Malas Prácticas / Antipatrones)**: Vistas y widgets que asumen lógica de negocio, llamadas directas I/O (`BaseHttpServices`), gestión de estado local descontrolada (`setState`/`FutureBuilder`) o dropdowns acoplados a singletons.
3. **Código Muerto / Huérfano (Deuda Técnica Crítica)**: Vistas descartadas tras la migración que permanecen en el árbol de código.

---

## 1. Resumen Estadístico de la Auditoría

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    DESGLOSE DE LOS 78 ARCHIVOS DE lib/views/                │
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. Componentes Coherentes sin Cubit (SRP / Presentacionales Puros)  │ 26 (33%)│
│ 2. Vistas con Mala Práctica (Deberían estar en Cubits)             │ 38 (49%)│
│ 3. Código Muerto / Huérfano (Antipatrón de Abandono de Código)      │ 14 (18%)│
│─────────────────────────────────────────────────────────────────────┴─────────┤
│ TOTAL AUDITADO                                                      │ 78 (100%)│
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Componentes COHERENTES sin Cubit (Buenas Prácticas - SRP)

*Criterio Arquitectónico:* Son **componentes presentacionales puros ("Dumb Components")**. Reciben datos por parámetros (`props`/constructor) y emiten interacciones por `Callbacks` (`onPressed`, `onChanged`). No deben conocer BLoC, Cubit ni servicios HTTP para garantizar su máxima reutilización en cualquier pantalla.

### 2.1. Botones Genéricos y Acciones Atómicas (6 archivos)
- [`back_custom_button.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/buttons/back_custom_button.dart): Botón estándar de retroceso de navegación.
- [`custom_button.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/buttons/custom_button.dart): Botón principal con estilos corporativos y estado deshabilitado.
- [`date_button.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/buttons/date_button.dart): Selector de fecha agnóstico basado en `showDatePicker`.
- [`delete_button.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/buttons/delete_button.dart): Botón de borrado con confirmación visual.
- [`edit_button.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/buttons/edit_button.dart): Icono/botón de edición.
- [`round_button.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/buttons/round_button.dart): Botón circular flotante o de acción rápida.

### 2.2. Campos de Formulario y Entradas de Datos (4 archivos)
- [`custom_field.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/custom_field.dart): Input de texto parametrizado con label y placeholder.
- [`password_field.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/password_field.dart): Input de contraseña con toggle para ver/ocultar caracteres.
- [`input_field.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/input_field.dart): Input genérico reutilizable.
- [`select_date_time_button.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/buttons/select_date_time_button.dart): Selector de fecha y hora agnóstico.

### 2.3. Diálogos Modales Agnósticos (2 archivos)
- [`signature_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dialogs/signature_dialog.dart): Canvas de captura de firma táctil; devuelve bytes `Uint8List` mediante callback.
- [`show_all_images_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dialogs/show_all_images_dialog.dart): Visor en cuadrícula de imágenes locales; 100% presentacional.

### 2.4. Paneles y Layouts Presentacionales (5 archivos)
- [`layout.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/layout.dart): Estructura base de scaffold y márgenes.
- [`summary_panel.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/panels/summary_panel.dart): Panel contenedor con cabecera y cuerpo visual.
- [`vertical_options_panel.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/panels/vertical_options_panel.dart): Lista de botones en disposición vertical.
- [`base_warning.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/warnings/base_warning.dart): Banner de advertencia con icono y color configurable.
- [`formated_datetime_text.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/text_planes/formated_datetime_text.dart): Widget de formateo de fechas.

### 2.5. Tiles de Visualización de Listas (9 archivos)
- [`incidence_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tiles/incidence_tile.dart): Tarjeta presentacional de una incidencia (recibe DTO `Ticket`).
- [`crew_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tiles/crew_tile.dart): Tarjeta de cuadrilla.
- [`info_crew_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tiles/info_crew_tile.dart): Ficha informativa de cuadrilla.
- [`plot_grid_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tiles/plot_grid_tile.dart): Renderizado de parcela en modo cuadrícula.
- [`plot_list_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tiles/plot_list_tile.dart): Renderizado de parcela en modo lista.
- [`project_little_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tiles/project_little_tile.dart): Tarjeta de selección de finca/proyecto.
- [`choose_task_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tiles/choose_task_tile.dart): Elemento de lista para seleccionar tarea.
- [`left_menu_manager.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/menus/left_menu_manager.dart) y [`user_menu.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/menus/user_menu.dart): Menús laterales y de usuario.

---

## 3. Vistas y Componentes con MALA PRÁCTICA (Incoherentes sin Cubit)

*Criterio Arquitectónico:* Rompen la separación de responsabilidades (SRP). **Ejecutan peticiones HTTP directamente dentro de widgets (`initState`), manejan estado de red volátil (`FutureBuilder`/`setState`), carecen de persistencia local offline y acoplan la interfaz a singletons estáticos.**

### 3.1. Módulo de Incidencias / Tickets (10 archivos) - **Mala Práctica Grave**
*Diagnóstico:* Todo el módulo de incidencias se programó ignorando la arquitectura de Cubits. Si el usuario pierde conexión en campo, la pantalla se queda en blanco o lanza excepciones no controladas.
- [`incidents_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/incidents_page.dart): Hace `TicketServices.getInstance().getTicketList()` directamente en widget. *Debe usar `IncidentsCubit`*.
- [`incidents_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/home_manager_tabs/incidents_tab.dart): Duplica la carga HTTP directa en la Home del Encargado y Operario.
- [`incident_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/incident_page.dart): Acopla 3 servicios distintos (`TicketServices`, `TicketCommentServices`, `TicketFilesServices`) en un único `StatefulWidget` monolítico.
- [`create_incident_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/create_incident_page.dart) y [`create_incident_form_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/forms/create_incident_form_component.dart): Asistente que no guarda borrador local en caso de corte de red.
- [`incident_form_step1_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/forms/incident_form_step1_component.dart) a [`step5`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/forms/incident_form_step5_component.dart) (5 archivos): Cada paso consulta servicios legacy de catálogo o invoca APIs multipart directamente.
- [`incident_map_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/incident_map_page.dart): Carga marcadores directamente de la red sin usar la capa centralizada de mapas (`MasterCubit`).

### 3.2. Módulo de Recetas y Tratamientos (4 archivos) - **Mala Práctica Grave**
*Diagnóstico:* El técnico agrícola no dispone de modo desconectado para formular caldos o emitir tratamientos fitosanitarios.
- [`home_technician_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/home_technician_page.dart) y [`home_technician_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/technician_home_tabs/home_technician_tab.dart): Pestañas principales del técnico acopladas a `RecipeServices`.
- [`recipes_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/technician_home_tabs/recipes_tab.dart): Búsqueda de recetas sin store reactivo.
- [`new_recipe_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/new_recipe_page.dart): Formulación de recetas con llamadas directas a catálogo de productos fitosanitarios.
- [`assign_recipe_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/assign_recipe_page.dart): Asignación de tratamientos contra el backend sin cola offline.

### 3.3. Módulo de Almacenes y Stock (6 archivos) - **Mala Práctica Moderada**
*Diagnóstico:* Aunque `WarehousesServices` ya usa `HttpService.api`, las vistas no usan un Cubit, provocando recargas completas y falta de caché reactiva.
- [`warehouses_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/warehouses_page.dart) y [`warehouses_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/warehouses_component.dart): Lista de almacenes con `FutureBuilder`.
- [`warehouse_detail_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/warehouse_detail_page.dart) y [`warehouse_detail_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/warehouse_detail_component.dart): Inventario de productos sin store global.
- [`warehouse_add_note_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/warehouse_add_note_page.dart) y [`warehouse_add_note_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/warehouse_add_note_component.dart): Ajuste de stock sin control de estados (loading, error, success).

### 3.4. Flujo 104 - Recolección y Descargas de Aceituna (9 archivos) - **Mala Práctica de Aislamiento**
*Diagnóstico:* Se desarrolló un asistente completo de 8 pasos para la tarea 104 al margen de `TasksCubit`, duplicando la lógica de selección de parcelas, aperos y registro de horas.
- [`104_flow_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/104_flow_page.dart)
- [`choose_plot_step_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/choose_plot_step_104.dart)
- [`choose_tackle_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/choose_tackle_104.dart)
- [`choose_hours_and_litri_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/choose_hours_and_litri_104.dart)
- [`register_time_step_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/register_time_step_104.dart)
- [`unloading_tab_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/unloading_tab_104.dart)
- [`delivery_resume_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/delivery_resume_tab.dart)
- [`summary_tab_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/summary_tab_104.dart)
- [`all_ok_step_eight_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/all_ok_step_eight_tab.dart)

### 3.5. Módulo de Muestras / Analíticas Precosecha (7 archivos) - **Mala Práctica**
*Diagnóstico:* Asistente de 5 pasos para muestreo de aceituna en campo implementado con `setState` y llamadas HTTP directas.
- [`samples_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/samples_page.dart)
- [`sample_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/sample_page.dart)
- [`sample_tab_step_1.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/sample_tabs/sample_tab_step_1.dart) a [`step_5`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/sample_tabs/sample_tab_step_5.dart) (5 archivos)

### 3.6. Dropdowns y Paneles Acoplados a Singletons (2 archivos) - **Antipatrón "Smart Dropdowns"**
*Diagnóstico:* En lugar de recibir la lista de opciones por parámetro o leer de `MasterCubit`, hacen llamadas a servicios en su propio `initState`.
- [`contract_type_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dropdowns/contract_type_dropdown.dart): Llama a `DataServices.getInstance()`.
- [`unloading_total_hours_tile.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tiles/unloading_total_hours_tile.dart): Llama a `WorkerDiaryServices` directamente en el tile.

---

## 4. Código MUERTO / Huérfano (Deuda Técnica Crítica - 14 archivos)

*Criterio Arquitectónico:* Son pantallas y tabs del **prototipo inicial legacy** que fueron completamente reemplazadas cuando se construyó `lib/screens/` con Cubits, pero que nunca se eliminaron del repositorio ni de `routes.dart`.

| Archivo / Componente | Motivo de Obsolescencia | Componente Moderno que lo Sustituye |
| :--- | :--- | :--- |
| [`worker_working_diary_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/working_diary_page/worker_working_diary_page.dart) | Diario mensual legacy del trabajador | [`ImputeTaskPage`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/impute_task_page.dart) (`TasksCubit`) |
| [`manager_working_diary_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/working_diary_page/manager_working_diary_page.dart) | Diario del encargado legacy | [`ManagerWorkerDiaryScreen`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/manager_worker_diary_screen.dart) |
| [`manager_worker_diary_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/manager_worker_diary_page.dart) | Vista duplicada en raíz de `pages/` | [`ManagerWorkerDiaryScreen`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/manager_worker_diary_screen.dart) |
| [`choose_worker_step_one.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/manager_worker_diary_tabs/choose_worker_step_one.dart) | Paso 1 del wizard de diario legacy | [`SearchWorkerPage`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/search_worker/views/search_worker_component.dart) |
| [`duplicate_entrie_step_two.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/manager_worker_diary_tabs/duplicate_entrie_step_two.dart) | Paso 2 del wizard de diario legacy | [`TasksDayTabTwo`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/tasks_day_tab_two.dart) |
| [`validate_imputed_task_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/validate_imputed_task_page.dart) | Pantalla antigua de validación | [`ValidateTasksPage`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/validate_tasks/validate_task/views/validate_tasks_component.dart) |
| [`validate_imputed_task_tab_one.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/validate_imputed_task_tabs/validate_imputed_task_tab_one.dart) | Tab legacy de validación | [`ValidateTasksComponent`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/validate_tasks/validate_task/views/validate_tasks_component.dart) |
| [`take_worker_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/take_worker_page.dart) | Selección de trabajador legacy | [`SearchWorkerPage`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/search_worker/views/search_worker_component.dart) |
| [`storages_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/storages_page.dart) | Depósitos/Almacenes legacy | [`WarehousesPage`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/warehouses_page.dart) |
| [`tasks_manager_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/tasks_manager_page.dart) | Contenedor vacío sin uso | [`TasksManagerTab`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/tasks_manager_tab.dart) |
| [`map_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/test_views/map_page.dart) | Vista de pruebas de mapas | [`HomeTab`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/home_manager_tabs/home_manager_tab.dart) |
| [`profile_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/profile_page.dart) | Consulta `SessionServices` directo | Debe leer `GlobalCubit.state.user` |
| [`choose_project_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/choose_project_page.dart) | Selector de campaña legacy | Debe usar `MasterCubit.projects` |
| [`assistance_report_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/assistance_report_page.dart) | Reporte aislado de horas | Requiere migración a Cubit de Reportes |

---

## 5. Tabla Resumen de Decisión Arquitectónica

| Categoría | Total Archivos | % del Total | Justificación Arquitectónica | Acción en el Refactor |
| :--- | :---: | :---: | :--- | :--- |
| **Componentes Puros (SRP)** | **26** | **33.3%** | **Coherente**: Son componentes atómicos, botones, layouts, text fields y diálogos agnósticos. No deben tocar Cubits. | **Conservar y reutilizar** como Design System base. |
| **Vistas con Mala Práctica** | **38** | **48.7%** | **Incoherente**: Incidencias (10), Recetas (4), Almacenes (6), Flujo 104 (9), Muestras (7) y Dropdowns (2) acoplados a I/O directo. | **Migrar a 3 nuevos Cubits** (`IncidentsCubit`, `RecipesCubit`, `WarehousesCubit`) e integrar 104/Muestras en `TasksCubit`. |
| **Código Muerto / Huérfano** | **14** | **18.0%** | **Deuda Técnica**: Vistas obsoletas y duplicadas que confunden el mantenimiento y engordan el bundle. | **Purgar y eliminar** de `lib/views/` y de `routes.dart`. |
| **TOTAL** | **78** | **100%** | — | — |
