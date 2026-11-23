# Cruce Exhaustivo: Nodos de Figma vs Pantallas y Componentes Reales en el Código

**Fecha de Análisis:** 8 de Octubre de 2026  
**Alcance:** Cruce bidireccional entre el diseño visual en Figma (página `APP`, `id: 9:1424`), los 12 endpoints reutilizables de Backend 2026 y la base de código real en Flutter (`lib/screens/` y `lib/views/`).

---

## 1. Resumen Ejecutivo del Cruce

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   BALANCE DE IMPLEMENTACIÓN: FIGMA vs CÓDIGO REAL EN LA APP                      │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Componentes Modernos y Conectados a Cubits (`lib/screens/`)                 │  28 archivos    │
│ 2. Componentes Legacy con I/O Directo o setState (`lib/views/`)                │  34 archivos    │
│ 3. Componentes Diseñados en Figma pero No Implementados Formalmente            │   5 vistas/mod. │
│ 4. Archivos Huérfanos/Obsoletos a ser Reemplazados por el Diseño de Figma       │  12 archivos    │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Matriz Detallada de Cruce por Módulos Reutilizables

---

### Módulo 1: Autenticación, Gestión de Sesión y Perfil

| Nodo Figma (ID / Nombre) | Endpoint Backend 2026 | Archivo Dart Real en la App | Estado y Arquitectura Actual | Acción de Refactorización Requerida |
| :--- | :--- | :--- | :--- | :--- |
| 🖼️ `9:1425`<br>**01 - LOGIN** | `POST /api/auth/login`<br>`POST /api/auth/refresh-token` | [`lib/views/pages/login_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/login_page.dart)<br>[`lib/views/components/forms/login_form_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/forms/login_form_component.dart) | **Legacy (`setState` / `SessionServices`)**<br>Llama a `/api/login` antiguo y parsea JSON plano sin envoltorio. | Migrar a `GlobalCubit.login()`, extraer `access_token` + `refresh_token` y almacenar en `flutter_secure_storage`. Redirigir por `role.role_type`. |
| 🖼️ `3041:12063`<br>**RECUPERAR PASSWORD - 1** | `POST /api/auth/forgot-password` | [`lib/views/pages/restore_password_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/restore_password_page.dart)<br>[`lib/views/components/forms/restore_password_form_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/forms/restore_password_form_component.dart) | **Legacy (`SessionServices.restorePassword`)** | Adaptar endpoint a `/api/auth/forgot-password` enviando `{"email": "..."}`. |
| 🖼️ `115:5120`<br>**RECUPERAR PASSWORD - 2** | `POST /api/auth/verify-code`<br>`POST /api/auth/reset-password` | *(Embebido en el diálogo de éxito del formulario de recuperación)* | **Parcial / Incompleto**<br>Solo mostraba aviso sin permitir meter el código de verificación del nuevo backend. | Añadir campo de código de 8 dígitos y nueva contraseña conectando con `reset-password`. |
| 🖼️ `2719:11022`<br>**01 - NO TIENE ACCESO** | N/A (Manejo de estado) | *(No existe vista dedicada en código)* | **Faltante**<br>La app legacy mostraba un Toast o Alert genérico. | Crear `no_access_screen.dart` en `lib/screens/pages/` para bloquear usuarios sin proyectos/campañas activas. |
| 🖼️ `2803:13047` / `5705:6981`<br>**INFORMACIÓN PERSONAL** | `GET /api/auth/me` | [`lib/views/pages/profile_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/profile_page.dart)<br>[`lib/views/components/menus/user_menu_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/menus/user_menu_component.dart) | **Legacy (`SessionServices.getAuthUser`)** | Conectar directamente con `GlobalCubit.state.currentUser` y permitir refresco de sesión o logout limpio. |

---

### Módulo 2: Contexto Operativo: Selección de Proyecto y Campañas

| Nodo Figma (ID / Nombre) | Endpoint Backend 2026 | Archivo Dart Real en la App | Estado y Arquitectura Actual | Acción de Refactorización Requerida |
| :--- | :--- | :--- | :--- | :--- |
| 🖼️ `4599:8721`<br>**Mapa interactivo - proyectos** | `POST /api/projects/list`<br>`GET /api/projects/{id}/campaigns/simple-list` | [`lib/views/pages/choose_project_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/choose_project_page.dart)<br>[`lib/screens/components/maps/plots_maps_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/maps/plots_maps_component.dart) | **Híbrido**<br>`choose_project_page` llama a `ProjectServices` legacy, mientras que `plots_maps_component` usa `MasterCubit`. | Unificar en `ChooseProjectPage` moderna que lea `MasterState.projects` y al seleccionar finca/campaña despache `GlobalCubit.setContext(project, campaign)`. |
| 🖼️ `4085:6655` / `6000:13259`<br>**HOME - OPERARIO** | N/A (Estado global) | [`lib/views/pages/home_worker_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/home_worker_page.dart) | **Legacy (`BottomNavigationBar` + tabs)** | Convertir a `HomeWorkerScreen` en `lib/screens/pages/worker/` consumiendo `GlobalCubit` y `TasksCubit`. |
| 🖼️ `5347:5894`<br>**HOME ENCARGADO** | N/A (Estado global) | [`lib/screens/pages/manager/home_manager_screen.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/home_manager_screen.dart)<br>[`lib/views/components/tabs/home_manager_tabs/home_manager_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/home_manager_tabs/home_manager_tab.dart) | **Moderna (`BlocBuilder<MasterCubit>`)** | 100% compatible. Solo requiere actualizar el DTO de `ProjectDto` e hidratar los polígonos GeoJSON de Backend 2026. |
| 🖼️ `4599:8790` / `6000:14701`<br>**HOME - TECNICO** | N/A (Estado global) | [`lib/views/pages/home_technician_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/home_technician_page.dart)<br>[`lib/views/components/tabs/technician_home_tabs/home_technician_tab.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/technician_home_tabs/home_technician_tab.dart) | **Legacy (`RecipeServices` directo)** | Migrar a `HomeTechnicianScreen` en `lib/screens/pages/technician/` integrando `MasterCubit` para proyectos y mapas. |
| 🖼️ `5347:6065`<br>**Menu Hamburguesa - 2** | N/A (Cierre de sesión / Sync) | [`lib/views/components/menus/left_menu_manager_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/menus/left_menu_manager_component.dart) | **Legacy (`SessionServices.logout`)** | Migrar a componente compartido reactivo que despache `GlobalCubit.logout()` y muestre el estado de la cola offline. |

---

### Módulo 3: Geometría Agrícola: Parcelas de Cultivo, SIGPAC y Riegos

| Nodo Figma (ID / Nombre) | Endpoint Backend 2026 | Archivo Dart Real en la App | Estado y Arquitectura Actual | Acción de Refactorización Requerida |
| :--- | :--- | :--- | :--- | :--- |
| 🖼️ `6577:13661`<br>**parcela o centro coste-modal** | `GET /api/campaigns/{id}/crop-parcels`<br>`GET /api/campaigns/{id}/sigpac-plots` | [`lib/views/components/dropdowns/crop_plot_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dropdowns/crop_plot_dropdown.dart)<br>[`lib/screens/components/dropdowns/map_selector.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/dropdowns/map_selector.dart) | **Híbrido**<br>`crop_plot_dropdown` hace llamada I/O; `map_selector` lee `MasterCubit`. | Reemplazar `crop_plot_dropdown` por un selector modal desacoplado que consuma `MasterState.cropParcels`. |
| 🖼️ `2769:1361` / `6211:7429`<br>**TAREAS - 1 / TAREAS - 22** | `GET /api/campaigns/{id}/crop-parcels` | [`lib/screens/components/task-proccess/choose_plot_step_seven.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/choose_plot_step_seven.dart)<br>[`lib/views/components/panels/plots_panel.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/panels/plots_panel.dart) | **Moderna (`TasksCubit` + `MasterCubit`)** | Actualizar el filtrado de parcelas para usar `CropParcelDto` (soporte de marco de plantación, n.º árboles y superficie ha). |
| 🖼️ `4638:7549` / `5351:6287`<br>**Registro de riego (1 y 2)** | `GET /api/campaigns/{id}/irrigation-parcels` | *(No existía pantalla específica, se imputaba como tarea general)* | **Faltante en UI** | Usar los nuevos endpoints de sectores de riego para alimentar el selector de sectores de riego en `MasterCubit`. |

---

### Módulo 4: Maquinaria y Parque de Activos (Vehículos y Aperos)

| Nodo Figma (ID / Nombre) | Endpoint Backend 2026 | Archivo Dart Real en la App | Estado y Arquitectura Actual | Acción de Refactorización Requerida |
| :--- | :--- | :--- | :--- | :--- |
| 🖼️ `4242:6006` / `4242:6771`<br>**Servicio externo - modal** | `POST /api/projects/{id}/assets/list`<br>`GET /api/projects/{id}/assets/available-assets` | [`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/external_service_vehicle_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/external_service_vehicle_dialog.dart)<br>[`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/external_service_vehicles_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/external_service_vehicles_dropdown.dart) | **Moderna (`CrewsDiaryCubit` + `MasterCubit`)** | Adaptar a `AssetDto` con tipado `asset_type: VEHICLE / IMPLEMENT / TOOL` y estado `is_available`. |
| 🖼️ `6233:12398` / `6602:14894`<br>**Repostar - modal** | `POST /api/worker-diaries/save` (subtarea repostaje) | [`lib/screens/components/task-proccess/refilling_tab_five.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/refilling_tab_five.dart)<br>[`lib/views/components/tabs/imputed_task_tabs/task_104/choose_hours_and_litri_104.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/imputed_task_tabs/task_104/choose_hours_and_litri_104.dart) | **Híbrido**<br>En wizard de tareas usa `TasksCubit`; en Flujo 104 usa `setState`. | Unificar el modal de repostaje en un componente reutilizable independiente `RefillModalComponent` utilizable en ambos flujos. |
| 🖼️ `6233:12204` / `6602:15178`<br>**DEPOSITOS (1 y 2)** | `POST /api/projects/{id}/assets/list` (`asset_type=DEPOSIT`) | [`lib/views/pages/storages_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/storages_page.dart) | **Legacy (`WorkerDiaryServices.getStoreList`)** | Refactorizar `storages_page.dart` para consumir `MasterCubit.deposits` y conectarlo a los modales de repostaje/ajuste. |
| 🖼️ `6233:12361` / `6233:12548`<br>**Editar depósito / Histórico** | N/A (Lectura/Escritura) | *(No existían modales dedicados en código)* | **Faltante en UI** | Crear los componentes modales `edit_deposit_dialog.dart` e `history_deposit_dialog.dart`. |

---

### Módulo 5: Estructura Laboral: Puestos de Trabajo y Convenios

| Nodo Figma (ID / Nombre) | Endpoint Backend 2026 | Archivo Dart Real en la App | Estado y Arquitectura Actual | Acción de Refactorización Requerida |
| :--- | :--- | :--- | :--- | :--- |
| 🖼️ `5446:10203`<br>**DIARIO TRABAJADOR - SELECCIONAR** | `GET /api/job-positions/simple-list`<br>`GET /api/contracts/simple-list` | [`lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/search_worker/views/search_worker_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/search_worker/views/search_worker_component.dart)<br>[`lib/views/components/dialogs/select_worker_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dialogs/select_worker_dialog.dart) | **Moderna (`MasterCubit.workers`)** | Eliminar `select_worker_dialog.dart` legacy y usar exclusivamente `SearchWorkerComponent` con los DTOs inmutables de Backend 2026. |
| 🖼️ `4242:5474` / `4242:1368`<br>**Diario de cuadrillas (1 y 2)** | `GET /api/job-positions/simple-list`<br>`GET /api/contracts/simple-list` | [`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/views/crew_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/views/crew_component.dart)<br>[`lib/views/components/dropdowns/contract_type_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dropdowns/contract_type_dropdown.dart)<br>[`lib/views/components/text_planes/contract_name_text.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/text_planes/contract_name_text.dart) | **Moderna (`CrewsDiaryCubit` + `MasterCubit`)** | Eliminar `contract_type_dropdown.dart` legacy; `crew_component` ya resuelve los convenios reactivamente a través de `MasterCubit`. |
| 🖼️ `4242:5860`<br>**Modificar horas trabajador - modal** | N/A (Estado local cuadrilla) | [`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/workers_list_tasks/workers_with_tasks_list.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/workers_list_tasks/workers_with_tasks_list.dart) | **Moderna (`CrewsDiaryCubit`)** | 100% alineado con el diseño visual de Figma. |

---

### Módulo 6: Proveedores de Servicios y Tarifas

| Nodo Figma (ID / Nombre) | Endpoint Backend 2026 | Archivo Dart Real en la App | Estado y Arquitectura Actual | Acción de Refactorización Requerida |
| :--- | :--- | :--- | :--- | :--- |
| 🖼️ `4242:6006` / `4242:6771`<br>**Servicio externo - modal** | `POST /api/projects/{id}/providers/list`<br>`GET /api/projects/{id}/providers/{id}/rates` | [`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/external_service_person_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/external_service_person_dialog.dart)<br>[`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/external_service_persons_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/external_service_persons_dropdown.dart) | **Moderna (`CrewsDiaryCubit`)** | Añadir cálculo automático de tarifa en base al nuevo DTO `ProviderRateDto`. |

---

### Módulo 7: Catálogo de Tareas y Tipologías de Labor

| Nodo Figma (ID / Nombre) | Endpoint Backend 2026 | Archivo Dart Real en la App | Estado y Arquitectura Actual | Acción de Refactorización Requerida |
| :--- | :--- | :--- | :--- | :--- |
| 🖼️ `4486:16798` / `6602:14704`<br>**Añadir mas tareas - modal** | `GET /api/task-types/simple-list`<br>`GET /api/tasks/simple-list/project/{p}/{t?}` | [`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/choose_task_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/dialogs/choose_task_dialog.dart)<br>[`lib/views/components/panels/choose_task_panel.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/panels/choose_task_panel.dart)<br>[`lib/views/components/dropdowns/task_dropdown.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dropdowns/task_dropdown.dart) | **Híbrido**<br>`choose_task_dialog` lee `MasterCubit`; `task_dropdown` hace llamada I/O directa. | Eliminar `task_dropdown.dart` legacy y unificar la selección de tareas mediante `ChooseTaskDialog` / `TaskSelectorComponent`. |
| 🖼️ `2769:1361` a `2769:14115`<br>**TAREAS (Pasos 1 a 4)** | `GET /api/task-types/simple-list`<br>`GET /api/tasks/simple-list/project/{p}/{t?}` | [`lib/screens/pages/impute_task_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/impute_task_page.dart)<br>[`lib/screens/components/task-proccess/choose_task_tab_three.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/choose_task_tab_three.dart)<br>[`lib/screens/components/task-proccess/need_tackle_step_four.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/need_tackle_step_four.dart) | **Moderna (`TasksCubit` + `MasterCubit`)** | Soporte en la UI para los nuevos flags de `TaskDto` (`cost_units`, `requires_vehicle`, `requires_implement`). |
| 🖼️ `4762:19440`<br>**Modificar tareas - modal** | N/A (Estado local wizard) | [`lib/screens/components/task-proccess/subComponents/task_card.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/task-proccess/subComponents/task_card.dart) | **Moderna (`TasksCubit`)** | 100% alineado con Figma. |

---

### Módulo 8: Gestión Documental y Subida de Archivos

| Nodo Figma (ID / Nombre) | Endpoint Backend 2026 | Archivo Dart Real en la App | Estado y Arquitectura Actual | Acción de Refactorización Requerida |
| :--- | :--- | :--- | :--- | :--- |
| 🖼️ `4242:6311`<br>**Documentación - modal** | `POST /api/files/upload`<br>`DELETE /api/files/{id}` | [`lib/views/components/dialogs/crew_documents_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dialogs/crew_documents_dialog.dart)<br>[`lib/views/components/dialogs/crew_new_document_dialog.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dialogs/crew_new_document_dialog.dart) | **Legacy (`DialogServices` + `HttpService`)** | Migrar a un componente dialog moderno que use `HttpService.uploadFile` con parámetros requeridos (`owner_type`, `owner_id`, `custom_type`). |
| 🖼️ `2769:17579` a `4132:10319`<br>**REPORTAR PARTES (1 a 6)** | `POST /api/files/upload` | [`lib/screens/components/buttons/document_button.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/components/buttons/document_button.dart)<br>[`lib/views/pages/camera_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/camera_page.dart) | **Híbrido** | Integrar captura de fotos con compresión automática y encolado en SQLite/Drift para subida en segundo plano. |

---

## 3. Síntesis de Limpieza y Archivos Obsoletos a Eliminar

Al implementar esta fase basada en los nodos de Figma y los endpoints existentes de Backend 2026, los siguientes 12 archivos de `lib/views/` deben ser **eliminados definitivamente**:

1. 🗑️ `lib/views/pages/working_diary_page/worker_working_diary_page.dart` *(Sustituido por `ImputeTaskPage`)*
2. 🗑️ `lib/views/pages/manager_worker_diary_page.dart` *(Sustituido por `ManagerWorkerDiaryScreen`)*
3. 🗑️ `lib/views/pages/validate_imputed_task_page.dart` *(Sustituido por `ValidateTasksPage`)*
4. 🗑️ `lib/views/pages/take_worker_page.dart` *(Sustituido por `SearchWorkerComponent`)*
5. 🗑️ `lib/views/test_views/map_page.dart` *(Vista de pruebas sin uso)*
6. 🗑️ `lib/views/components/dropdowns/task_dropdown.dart` *(Sustituido por `ChooseTaskDialog`)*
7. 🗑️ `lib/views/components/dropdowns/crop_plot_dropdown.dart` *(Sustituido por `MapSelector` / `ParcelDropdown`)*
8. 🗑️ `lib/views/components/dropdowns/contract_type_dropdown.dart` *(Sustituido por `MasterCubit`)*
9. 🗑️ `lib/views/components/dropdowns/vehicle_dropdown.dart` *(Sustituido por `MasterCubit`)*
10. 🗑️ `lib/views/components/dropdowns/tackle_dropdown.dart` *(Sustituido por `MasterCubit`)*
11. 🗑️ `lib/views/components/dialogs/select_worker_dialog.dart` *(Sustituido por `SearchWorkerComponent`)*
12. 🗑️ `lib/views/components/tabs/validate_imputed_task_tabs/validate_imputed_task_tab_one.dart` *(Sustituido por `ValidateTasksComponent`)*
