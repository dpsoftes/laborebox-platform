# Fase 5 — Índice de Entrega Modular (Imputación de Tareas `task_logs*` y Flujo `is_fillings`)

**Objetivo:** Migrar la imputación de tareas diarias en campo (`impute_task_page.dart`, `refilling_tab_five.dart` y los 8 tabs de `task-proccess/`) a arquitectura **Offline-First** con Drift (SQLite) como SSoT, cola `SyncOutboxTable` (`client_uuid` + `row_version`), y `TasksCubit` en `lib/core/store_cubits/tasks/`, eliminando las llamadas directas a `/api/worker-diaries/*` y conectando con los contratos reales de `api_2026`.

> **Prerequisito:** Fase 4.2 (`MasterCubit` y Vistas, ya cerrada; sus ajustes puntuales entran en **5.0**).
>

---

## Orden de Implementación

|     Orden     | Archivo                                                                                             | Alcance                                                                                                                                                            |
| :-----------: | :-------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **5.0** | [`5_0_delta_fase4_y_blindaje_sync_engine.md`](./5_0_delta_fase4_y_blindaje_sync_engine.md)         | Delta `TaskTypeDto.isIrrigation` + refactor evolutivo `SyncEntityHandler` y `403` terminal en `SyncEngine`.                                                |
| **5.1** | [`5_1_contratos_api_dtos_y_mocks.md`](./5_1_contratos_api_dtos_y_mocks.md)                         | Endpoints (`api_endpoints.dart`), enums/DTOs (`task_log_enums.dart`, `task_log_dto.dart`) y mocks temporales (`mock_definitions.dart`).                    |
| **5.2** | [`5_2_persistencia_drift_sqlite_v9.md`](./5_2_persistencia_drift_sqlite_v9.md)                     | Tablas Drift (`TaskLogs`, `TaskLogPlots`, `TaskLogTreatments`, `TaskLogTreatmentProducts`), migración `schemaVersion => 9` y `build_runner`.          |
| **5.3** | [`5_3_repositorio_y_sync_handler.md`](./5_3_repositorio_y_sync_handler.md)                         | `TasksRepository` (coalescing, hidratación remota, autoría en borrado, activos permitidos) y `TasksSyncHandler implements SyncEntityHandler`.                |
| **5.4** | [`5_4_tasks_cubit_y_strangler_fig.md`](./5_4_tasks_cubit_y_strangler_fig.md)                       | `TasksCubit` y `TasksState` en `lib/core/store_cubits/tasks/`, `store_cubits.dart`, convivencia `LegacyTasksCubit` y tabla de flags secundarios.         |
| **5.5** | [`5_5_vistas_ui_cierre_legacy_y_verificacion.md`](./5_5_vistas_ui_cierre_legacy_y_verificacion.md) | Mapeo de `impute_task_page.dart`, los 8 tabs de `task-proccess/`, `manager_worker_diary_screen.dart`, retirada a `app-2025/` y checklist de verificación. |

---

## Referencias Funcionales y de Esquema

- [`analisis_configuraciones_tareas_y_esquema.md`](./analisis_configuraciones_tareas_y_esquema.md) — Catálogo de `task_types` (`G1`–`G10`), `tasks`, desambiguación del Excel y cambios de esquema.
- [`flujo_y_modelo_imputacion_tareas.md`](./flujo_y_modelo_imputacion_tareas.md) — Mapa de flujo dinámico gobernado por flags, modelo `task_logs*` y reglas de negocio en campo.
- [`presentacion_variaciones_flujo_tareas.md`](./presentacion_variaciones_flujo_tareas.md) — Presentación visual paso a paso de todas las variantes (`A`–`F`) con capturas en `./capturas/`.
