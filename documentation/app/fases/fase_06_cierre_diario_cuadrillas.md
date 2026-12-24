# Fase 6: Cierre de Diario de Cuadrillas (`agrogenil-app`)

**Objetivo:** Implementar el flujo completo de **Cierre de Diario de Cuadrillas** en la app móvil (`agrogenil-app`) bajo arquitectura **Offline-First** con **Drift (SQLite)** como SSoT (`schemaVersion => 11`), cola `SyncOutboxTable` FIFO (`UPLOAD_FILE` → `UPSERT_CREW_BATCH`) y `CrewDailyBatchesCubit` en `lib/core/store_cubits/crews_diary/`.

> **Documento maestro modular:** Toda la guía de implementación paso a paso (**6.0** a **6.5**), las referencias funcionales y las capturas Figma están en [`fase_06_entrega/00_indice.md`](./fase_06_entrega/00_indice.md).
> **Flujo funcional de referencia (v2):** [`fase_06_entrega/flujo_cierre_diario_cuadrillas_v2.md`](./fase_06_entrega/flujo_cierre_diario_cuadrillas_v2.md).

---

## Resumen de Arquitectura y Reglas Clave

- **Modelo único `task_logs[]` y cero tablas nuevas:** el Diario de Cuadrilla es únicamente una vista/editor directa sobre `TaskLogs` + `TaskLogPlots` agrupados por `crewDailyId` + `closureBatchUuid` (`OWN_WORKER`, `ETT_WORKER`, `EXTERNAL_MACHINERY`), tanto en creación como en edición.
- **Unicidad de parcela y ciclo de vida por bloque (`TaskLogStatus`):** no puede haber dos bloques contra la misma parcela en una cuadrilla/día (`409 DUPLICATE_PARCEL_BATCH`). El encargado guarda (`DRAFT`), envía (`PENDING_VALIDATION`) o anula bloques (`Anular` con confirmación en `DRAFT`/`REJECTED`); el CRM valida (`VALIDATED`, `409 TASK_LOG_LOCKED_BY_ADMIN`) o rechaza (`REJECTED`, reabriendo el bloque en el móvil).
- **Sin horas extra y cálculo de horas pendientes al vuelo:** todo se imputa como `regularHours`; sin tabla de saldos, calculado desde `CrewDailyWorkersTable` vs `SUM(TaskLogs.regularHours)` excluyendo `MACHINERY_OPERATOR`.
- **Maquinaria externa:** `Proveedor → Activo (desplegable, sin alta rápida) → Conductor opcional (MACHINERY_OPERATOR del proveedor, null en aperos/remolques) → Sub-lista editable/borrable de (Tarea del proveedor + Horas) → Combustible solo si category == VEHICLE + selector fuel_tank_id (reparto proporcional por regularHours) → Albarán (file_id)`.
- **Pantallas afectadas:** `RollCallCrewDiaryMainComponent`, `CrewCalendarComponent`, `CrewsDiaryCrewsListComponent` (`+ Nuevo bloque` siempre visible) y `CrewComponent` (eliminando *Trabajadores fijos*, la sección *Datos diarios*, *N.º Remolques* y *N.º Camiones*, dejando abajo únicamente `Nº de Plantas` y tomando `workedAreaHa` de la parcela).

---

## Módulos de Entrega

1. [`6_0_delta_fase5_y_sync_bootstrap.md`](./fase_06_entrega/6_0_delta_fase5_y_sync_bootstrap.md) — Maestros, `MACHINERY_OPERATOR`, `employeeSubjectId`, ventana 7 días activos + días/partes pendientes.
2. [`6_1_contratos_api_dtos_y_mocks.md`](./fase_06_entrega/6_1_contratos_api_dtos_y_mocks.md) — Endpoints `calendar`, `by-date`, `batches`, DTOs y mocks.
3. [`6_2_persistencia_drift_sqlite_v11.md`](./fase_06_entrega/6_2_persistencia_drift_sqlite_v11.md) — Migración Drift `schemaVersion => 11` y consultas al vuelo.
4. [`6_3_repositorio_y_sync_handler.md`](./fase_06_entrega/6_3_repositorio_y_sync_handler.md) — Transacciones locales, FIFO `UPLOAD_FILE` → `UPSERT_CREW_BATCH` y `CrewDailyBatchesSyncHandler`.
5. [`6_4_cubits_y_strangler_fig.md`](./fase_06_entrega/6_4_cubits_y_strangler_fig.md) — `CrewDailyBatchesCubit` y validaciones reactivas.
6. [`6_5_vistas_ui_cierre_legacy_y_verificacion.md`](./fase_06_entrega/6_5_vistas_ui_cierre_legacy_y_verificacion.md) — Cableado de vistas, modales y checklist de verificación.
