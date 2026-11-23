# Flujo Completo de Pantallas y Subcomponentes (`agrogenil-app`)

Mapa funcional de extremo a extremo basado en los archivos reales de `lib/screens/` y `lib/views/`, cruzado con las fases de refactorización (`0` a `7`).

---

## 1. Acceso, Sesión y Perfil *(Fase 2 — ✅ Realizada)*

- `lib/views/pages/login_page.dart` + `login_form_component.dart`
- `lib/views/pages/restore_password_page.dart` + `restore_password_form_component.dart`
- `lib/views/pages/profile_page.dart` + `lib/screens/components/profile_picture.dart`
- `lib/views/components/session_listener.dart`

**Flujo:** Login JWT dual (`access_token` + `refresh_token`) → carga de perfil/roles → redirección según rol (Operario, Encargado, Técnico) o recuperación de contraseña.

---

## 2. Contexto Operativo, Home por Rol y Parcelas *(Fase 4 — ⏳ Pendiente)*

- `lib/views/pages/choose_project_page.dart` (`campaing_drop_down.dart`, `project_little_tile.dart`)
- `lib/views/pages/layout.dart` (`bottom_navigation_menus.dart`)
- **Homes por rol**:
  - Encargado: `lib/screens/pages/manager/home_manager_screen.dart`
  - Técnico: `lib/views/pages/home_technician_page.dart` (`home_technician_tab.dart`)
  - Operario: `lib/views/pages/home_woker_page.dart`
- **Parcelas y Mapas SIGPAC**:
  - `lib/views/pages/plot_page.dart` (`plots_grid.dart`, `plot_grid_tile.dart`, `plot_list_tile.dart`)
  - `lib/screens/components/maps/plots_maps_component.dart` + `plot_map_dto.dart`

**Flujo:** Selección de Proyecto/Campaña activa → carga de datos maestros y parcelas GeoJSON → acceso al dashboard específico del rol.

---

## 3. Cuadrillas, Asistencia y Pase de Lista *(Fase 3 — 📐 Planificada / ⏳ Ejecución pendiente)*

- **Hub principal**: `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary_main_page.dart` + `crew_diary_main_component.dart` + `crews_list.dart`
- **Pase de lista (`roll_call/`)**:
  - `crews_list/crews_list_page.dart`
  - `new_crew/new_crew_page.dart` (creación de cuadrilla con Manijero)
  - `new_worker/new_worker_page.dart` (alta rápida en campo)
  - `search_worker/search_worker_page.dart`
  - `scan/face_scanner_page.dart` y `auto_face_scanner_page.dart` (biometría)
  - `congrats/congrats_dialog.dart`
- **Diario de cuadrilla (`crew_diary/`)**:
  - `crews_list/crews_diary_crews_list_page.dart`
  - `calendar/crew_calendar_page.dart`
  - `crew/crew_page.dart` + `crew_component.dart` (dialogs: `choose_task_dialog.dart`, `diary_data_dialog.dart`, `external_service_person_dialog.dart`, `external_service_vehicle_dialog.dart`; widgets de eventuales, externos, parcelas y tarjetas de operarios)
- **Legacy relacionado**: `lib/views/pages/assistance_report_page.dart`, `take_worker_page.dart`, `crew_documents_dialog.dart`

**Flujo:** Selección/creación de cuadrilla → pase de lista manual o facial (con alta rápida de operarios) → confección del diario de cuadrilla (tareas, parcelas, eventuales, servicios externos y maquinaria).

---

## 4. Diario de Tareas, Imputación, Validación y Flujo 104 *(Fase 5 — ⏳ Pendiente)*

- **Imputación de tareas (Wizard 8 pasos)**: `lib/screens/pages/impute_task_page.dart`
  1. `calendar_tab_one.dart`
  2. `tasks_day_tab_two.dart`
  3. `choose_task_tab_three.dart`
  4. `need_tackle_step_four.dart`
  5. `refilling_tab_five.dart`
  6. `register_time_step_six.dart`
  7. `choose_plot_step_seven.dart`
  8. `all_ok_step_eight_tab.dart`
- **Gestión y Validación (Encargado)**:
  - `lib/screens/pages/manager/tasks_manager_tab.dart`
  - `lib/screens/pages/manager/manager_worker_diary_screen.dart`
  - `lib/screens/pages/manager/validate_tasks/calendar/calendar_page.dart`
  - `lib/screens/pages/manager/validate_tasks/validate_task/validate_tasks_page.dart` (`worker_with_task_card.dart`, `validated_task_card.dart`, `modified_task_card.dart`)
- **Flujo 104 (Descargas) y Diarios Legacy**:
  - `lib/views/pages/104_flow_page.dart` (`unloading_percent_buton_list.dart`, `unloading_total_hours_tile.dart`)
  - `lib/views/pages/working_diary_page/manager_working_diary_page.dart` y `worker_working_diary_page.dart`
  - `lib/views/pages/tasks_manager_page.dart`, `manager_worker_diary_page.dart`, `validate_imputed_task_page.dart`

**Flujo:** Selección de fecha/tarea → wizard de 8 pasos (aperos, recargas, tiempo, parcelas, confirmación) → revisión/validación por el encargado → flujo 104 de descargas.

---

## 5. Módulos de Campo *(Fase 6 — ⏳ Pendiente)*

- **Incidencias / Tickets**:
  - `incidents_page.dart`, `incident_page.dart`, `incident_map_page.dart`
  - `create_incident_page.dart` (`create_incident_form_component.dart` + `incident_form_step1..5_component.dart`)
- **Recetas / Tratamientos**:
  - `new_recipe_page.dart`, `assign_recipe_page.dart`, `recipes_tab.dart` (`new_recipe_dialog.dart`, `product_recipe_dialog.dart`)
- **Almacenes / Stock**:
  - `warehouses_page.dart`, `warehouse_detail_page.dart`, `warehouse_add_note_page.dart`, `storages_page.dart` (`create_product_modal.dart`, `edit_product_modal.dart`)
- **Muestras Precosecha**:
  - `samples_page.dart`, `sample_page.dart` (`sample_tab_step_1..5.dart`)

---

## 6. Transversales y Purga Legacy *(Fase 7 — ⏳ Pendiente)*

- **Utilitarios**: `camera_page.dart`, `routes.dart`, `screenBarrel.dart`.
- **Deuda a purgar**: `lib/views/test_views/map_page.dart`, variantes `*_old.dart` (`custom_checkbox_old.dart`, `add_location_button_old.dart`, `add_photo_button_old*.dart`, `custom_drop_down_with_values_old.dart`) y los 14 archivos de código muerto identificados.


---

## 7. Cobertura en Diseño (`APP` — OpenPencil / Figma)

Bloques de pantallas detectados en la página `APP` del documento de diseño (`80.965` nodos totales en el proyecto):

- **Home y Proyectos**: `Mapa interactivo - proyectos`, `HOME - TECNICO-1`, `HOME - TECNICO-2`, `HOME - OPERARIo-2`.
- **Tareas**: `TAREAS - Tecnico`, `TAREAS - 15..21`, `TAREAS - alternativa`, `RESUMEN DE TAREAS REPORTADAS`.
- **Tratamientos, Recetas y Riego**: `Tratamientos-tecnico-1..2`, `historico de tratamientos-1..2`, `RECETAS`, `RECETAS - 1..8`, `Crear nueva receta/modificar`, `aplicar tratamiento - 1..7`, `Registro de riego-2`, `Añadir tratamiento riego-modal`, `registro pluviometro - modal`.
- **Stock, Almacenes y Depósitos**: `STOCK- Tecnico- - 2`, `ALMACENES - 5..6`, `DEPOSITOS - 2`, `DEPOSITOS - operario - 1`, `Histórico deposito - modal`, `Histórico producto - modal`, `Repostar - modal`, `Directo oficina - modal`.
