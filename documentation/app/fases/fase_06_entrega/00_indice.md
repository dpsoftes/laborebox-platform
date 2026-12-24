# Fase 6 — Índice de Entrega Modular (Cierre de Diario de Cuadrillas)

**Objetivo:** Implementar el flujo completo de **Cierre de Diario de Cuadrillas** en `agrogenil-app` bajo arquitectura **Offline-First** con **Drift (SQLite)** como SSoT (`schemaVersion => 11`), cola `SyncOutboxTable` en orden FIFO (`UPLOAD_FILE` → `UPSERT_CREW_BATCH`), `CrewDailyBatchesSyncHandler` (`SyncEntityHandler`) y Cubits en `lib/core/store_cubits/crews_diary/`, conectando con los contratos reales de `api_2026` (`task_logs` + `task_log_plots` agrupados por `closure_batch_uuid`, sin tablas nuevas en BD).

> **Prerequisitos:**
> - **Fase 3** (Pase de Lista / Cuadrillas `OPEN`, `CrewsTable`, `CrewDailiesTable`, `CrewDailyWorkersTable`).
> - **Fase 4** (`MasterCubit`, `Projects`, `Campaigns`, `CropParcels`, `Suppliers`, `Workers`, `Assets`, `ProjectAssetTasks`, `Tanks`, `Tasks`).
> - **Fase 5 / 5bis / 5-2bis** (`TaskLogs`, `TaskLogPlots`, `SyncEntityHandler`, `TasksCubit`).

---

## Orden de Implementación

| Orden | Archivo | Alcance |
| :---: | :--- | :--- |
| **6.0** | [`6_0_delta_fase5_y_sync_bootstrap.md`](./6_0_delta_fase5_y_sync_bootstrap.md) | Delta sobre maestros/sync (`AssetDto.employeeSubjectId` + `taskIds`, `SupplierDto` `MACHINERY_OPERATOR` + `taskIds`, `WorkerDto`, ventana de 7 días activos + días/partes pendientes en `Sync/Pull` y flags PRL en `TaskDto`). |
| **6.1** | [`6_1_contratos_api_dtos_y_mocks.md`](./6_1_contratos_api_dtos_y_mocks.md) | Endpoints en `api_endpoints.dart` (`calendar`, `by-date`, `batches`), enum `TaskLogBillingSource`, DTO único `task_logs[]` (`CrewBatchTaskLogItemDto`) y mocks (`409`/`422`). |
| **6.2** | [`6_2_persistencia_drift_sqlite_v11.md`](./6_2_persistencia_drift_sqlite_v11.md) | Migración Drift `schemaVersion => 11` (`Assets.employeeSubjectId`, `Suppliers.taskIds`, `CrewDailyWorkersTable.providerSubjectId`/`relationshipType`, `TaskLogs` con `subjectId` nullable + `fileName` y campos de lote, `TaskLogPlots.treesCount`), consultas al vuelo y `build_runner`. |
| **6.3** | [`6_3_repositorio_y_sync_handler.md`](./6_3_repositorio_y_sync_handler.md) | `CrewsRepository` / `CrewDailyBatchesRepository` (unicidad parcela, reparto proporcional gasoil solo en `VEHICLE`, transacciones Drift, FIFO `UPLOAD_FILE` → `UPSERT_CREW_BATCH`), `CrewDailyBatchesSyncHandler` (`409`/`422`) y Reverb WS. |
| **6.4** | [`6_4_cubits_y_strangler_fig.md`](./6_4_cubits_y_strangler_fig.md) | `CrewDailyBatchesCubit` en `lib/core/store_cubits/crews_diary/` sobre modelo único `TaskLogs`, creación vs. edición, precarga ETT + `Suppliers.taskIds`, sub-lista vehículos y ciclo `DRAFT → PENDING_VALIDATION → VALIDATED \| REJECTED`. |
| **6.5** | [`6_5_vistas_ui_cierre_legacy_y_verificacion.md`](./6_5_vistas_ui_cierre_legacy_y_verificacion.md) | Cableado de `RollCallCrewDiaryMainComponent`, `CrewCalendarComponent`, `CrewsDiaryCrewsListComponent`, nuevas pantallas `CrewBatchesListPage` + `CrewBatchEditorPage` y widgets modulares (protegiendo `CrewComponent` de Pase de Lista), más checklist. |

---

## Referencias Funcionales y de Esquema

- [`flujo_cierre_diario_cuadrillas_v2.md`](./flujo_cierre_diario_cuadrillas_v2.md) — Flujo funcional v2 (Principio Rector, paso a paso y decisiones cerradas).
- [`flujo_cierre_diario_cuadrillas.md`](./flujo_cierre_diario_cuadrillas.md) — Flujo funcional completo paso a paso (Selección de Día → Cuadrilla → Bloques → Validación CRM).
- [`cambios_contratos_cierre_diario_cuadrillas.md`](./cambios_contratos_cierre_diario_cuadrillas.md) — Contratos cerrados sobre `database_schema.dbml` y `swagger_es.yml` (reglas `H1`–`H7`, `S1`–`S4`, `A1`–`A4`).
- Capturas Figma en `./capturas/`:
  - [`encargado_09_diario_cuadrilla_seleccion.png`](./capturas/encargado_09_diario_cuadrilla_seleccion.png)
  - [`encargado_10_diario_cuadrilla_detalle.png`](./capturas/encargado_10_diario_cuadrilla_detalle.png)
  - [`encargado_11_diario_cuadrilla_servicios.png`](./capturas/encargado_11_diario_cuadrilla_servicios.png)
