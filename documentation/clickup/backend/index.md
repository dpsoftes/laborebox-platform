# Índice de Tareas ClickUp para Backend (`documentation/clickup/backend/`)

Repositorio unificado con los **23 archivos `.md` únicos** de tareas ClickUp (formato `clickup-publish`) dirigidas al equipo de backend (`api_2026`), organizados por proceso/módulo.

> **Nota:** Estos archivos son copias íntegras de los originales ubicados en `documentation/backend/` (20) y `documentation/app/` (3), reunidos aquí para facilitar su consulta y envío a ClickUp sin modificar los originales.

---

## Resumen por Proceso

| Proceso | Carpeta | Archivos |
| :--- | :--- | :---: |
| Activos | [`activos/`](./activos/) | 2 |
| Almacenes y Productos | [`almacenes/`](./almacenes/) | 3 |
| Contratación y Usuarios | [`contratacion_users/`](./contratacion_users/) | 2 |
| Cultivos y Variedades (`crops`) | [`crops/`](./crops/) | 1 |
| Cuadrillas | [`cuadrillas/`](./cuadrillas/) | 4 |
| Proyectos, Archivos y Cuarentena | [`proyectos_cuarentena/`](./proyectos_cuarentena/) | 3 |
| Sincronización y Tiempo Real (`sync`) | [`sync/`](./sync/) | 4 |
| Tareas e Imputaciones (`tasks`) | [`tasks/`](./tasks/) | 5 |
| **Total** | | **24** |

---

## 1. Activos (`activos/`)

| Archivo | Ámbito | Descripción | Origen |
| :--- | :--- | :--- | :--- |
| [clickup-publish.md](./activos/clickup-publish.md) | BD + Endpoints | Modelo de persistencia, migraciones y endpoints del módulo de Activos | `documentation/backend/activos/clickup-publish.md` |
| [rediseño_activos_clickup.md](./activos/rediseño_activos_clickup.md) | BD + Endpoints | Migraciones de BD y desacoplamiento de activos respecto a proyectos | `documentation/backend/activos/rediseño_activos_clickup.md` |

## 2. Almacenes y Productos (`almacenes/`)

| Archivo | Ámbito | Descripción | Origen |
| :--- | :--- | :--- | :--- |
| [clickup-endpoints.md](./almacenes/clickup-endpoints.md) | BD + Endpoints | Endpoints de almacenes de proyecto (`warehouses`), depósitos y productos | `documentation/backend/almacenes/clickup-endpoints.md` |
| [clickup-enums.md](./almacenes/clickup-enums.md) | BD + Endpoints | Homologación y migraciones de enums en base de datos y backend | `documentation/backend/almacenes/clickup-enums.md` |
| [db_clickup.md](./almacenes/db_clickup.md) | BD | Cambios en modelo de cultivos, autorizaciones fitosanitarias, almacenes y stock | `documentation/backend/almacenes/db_clickup.md` |

## 3. Contratación y Usuarios (`contratacion_users/`)

| Archivo | Ámbito | Descripción | Origen |
| :--- | :--- | :--- | :--- |
| [clickup-user-subject.md](./contratacion_users/clickup-user-subject.md) | Endpoints | Reglas de negocio y sincronización entre contrato, sujeto (empleado) y usuario | `documentation/backend/contratacion_users/clickup-user-subject.md` |
| [users_db_clickup.md](./contratacion_users/users_db_clickup.md) | BD | Adición del campo `subject_id` y relación 1:1 en tabla `users` | `documentation/backend/contratacion_users/users_db_clickup.md` |

## 4. Cultivos y Variedades (`crops/`)

| Archivo | Ámbito | Descripción | Origen |
| :--- | :--- | :--- | :--- |
| [backend_clickup_tasks.md](./crops/backend_clickup_tasks.md) | BD + Endpoints | Épica de refactorización del catálogo oficial de cultivos y variedades | `documentation/backend/crops/backend_clickup_tasks.md` |

## 5. Cuadrillas (`cuadrillas/`)

| Archivo | Ámbito | Descripción | Origen |
| :--- | :--- | :--- | :--- |
| [clickup.md](./cuadrillas/clickup.md) | BD + Endpoints | Concurrencia optimista (`row_version`) en tablas de cuadrillas | `documentation/backend/cuadrillas/clickup.md` |
| [clickup_crew_daily_sin_campana.md](./cuadrillas/clickup_crew_daily_sin_campana.md) | BD + Endpoints | Desacople de `campaign_id` en `crew_daily` (ámbito por proyecto y fecha) | `documentation/backend/cuadrillas/clickup_crew_daily_sin_campana.md` |
| [db_clickup.md](./cuadrillas/db_clickup.md) | BD | Tablas de definición y composición diaria de cuadrillas (Crew Management Engine) | `documentation/backend/cuadrillas/db_clickup.md` |
| [endpoints_clickup.md](./cuadrillas/endpoints_clickup.md) | BD + Endpoints | Endpoints de gestión de cuadrillas de proyecto y pase de lista | `documentation/backend/cuadrillas/endpoints_clickup.md` |

## 6. Proyectos, Archivos y Cuarentena (`proyectos_cuarentena/`)

| Archivo | Ámbito | Descripción | Origen |
| :--- | :--- | :--- | :--- |
| [clickup_files_custom_type_enum.md](./proyectos_cuarentena/clickup_files_custom_type_enum.md) | BD + Endpoints | Modificación de `custom_type` como Enum y campos opcionales en `files` | `documentation/backend/proyectos_cuarentena/clickup_files_custom_type_enum.md` |
| [proyectos_proveedores_clickup-publish.md](./proyectos_cuarentena/proyectos_proveedores_clickup-publish.md) | BD + Endpoints | Modelo de persistencia, migraciones y endpoints de proveedores de proyecto y tarifas | `documentation/backend/proyectos_cuarentena/proyectos_proveedores_clickup-publish.md` |
| [tasks_simple_list_country_filter_clickup.md](./proyectos_cuarentena/tasks_simple_list_country_filter_clickup.md) | Endpoints | Soporte de filtro por país (`country`) en endpoints `simple-list` de tareas | `documentation/backend/proyectos_cuarentena/tasks_simple_list_country_filter_clickup.md` |

## 7. Sincronización y Tiempo Real (`sync/`)

| Archivo | Ámbito | Descripción | Origen |
| :--- | :--- | :--- | :--- |
| [correccion_carga_y_delta.md](./sync/correccion_carga_y_delta.md) | BD + Endpoints | Corrección de carga inicial (`bootstrap`), `delta` y contrato Swagger | `documentation/backend/sync/correccion_carga_y_delta.md` |
| [db_sync_clickup.md](./sync/db_sync_clickup.md) | BD + Endpoints | Tablas de infraestructura de sincronización y auditoría (Sync Engine) | `documentation/backend/sync/db_sync_clickup.md` |
| [endpoints_sync_clickup.md](./sync/endpoints_sync_clickup.md) | BD + Endpoints | Infraestructura de WebSockets en tiempo real (Laravel Reverb) y endpoints sync | `documentation/backend/sync/endpoints_sync_clickup.md` |
| [refactor_sync.md](./sync/refactor_sync.md) | Endpoints | Incluir `avatar_url` en `WorkerSyncResource` (`bootstrap` y `delta`) | `documentation/app/old_docs/refactorización/integrtion_phase/api/refactor_sync.md` |

## 8. Tareas e Imputaciones (`tasks/`)

| Archivo | Ámbito | Descripción | Origen |
| :--- | :--- | :--- | :--- |
| [clickup-publish.md](./tasks/clickup-publish.md) | BD + Endpoints | Actualización de tablas maestras (`tasks`, `assets`, `project_asset_tasks`, `layer_parcel_*`) | `documentation/backend/tasks/clickup-publish.md` |
| [clickup-publish-task-logs.md](./tasks/clickup-publish-task-logs.md) | BD + Endpoints | Módulo de imputación de tareas en campo (`task_logs*`) — endpoints de aplicación | `documentation/backend/tasks/clickup-publish-task-logs.md` |
| [clickup_delete_task_log.md](./tasks/clickup_delete_task_log.md) | BD + Endpoints | Autoría (`created_by_user_id`) y borrado seguro (`DELETE /api/app/task-logs/{id}`) | `documentation/app/tasks/clickup_delete_task_log.md` |
| [clickup_task_types_is_irrigation_y_task_log_plots_recorded_at.md](./tasks/clickup_task_types_is_irrigation_y_task_log_plots_recorded_at.md) | BD + Endpoints | Añadir `is_irrigation` en `task_types` y `recorded_at` en `task_log_plots` | `documentation/app/tasks/clickup_task_types_is_irrigation_y_task_log_plots_recorded_at.md` |
| [clickup_mover_is_irrigation_a_tasks.md](./tasks/clickup_mover_is_irrigation_a_tasks.md) | BD + Endpoints | Mover `is_irrigation` de `task_types` a `tasks` e incompatibilidad con `is_fillings` | `documentation/clickup/backend/tasks/clickup_mover_is_irrigation_a_tasks.md` |
