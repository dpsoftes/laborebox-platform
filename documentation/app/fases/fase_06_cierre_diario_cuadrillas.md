# Fase 6: Cierre de Diario de Cuadrillas (`agrogenil-app`)

**Objetivo:** Implementar el flujo completo de **Cierre de Diario de Cuadrillas** en la app móvil (`agrogenil-app`) bajo arquitectura **Offline-First** con **Drift (SQLite)** como SSoT (`schemaVersion => 11`), cola `SyncOutboxTable` FIFO (`UPLOAD_FILE` → `UPSERT_CREW_BATCH`) y `CrewDailyBatchesCubit` en `lib/core/store_cubits/crews_diary/`.

> **Documento maestro modular:** Toda la guía de implementación paso a paso (**6.0** a **6.5**), las referencias funcionales y las capturas Figma están en [`fase_06_entrega/00_indice.md`](./fase_06_entrega/00_indice.md).

---

## Resumen de Arquitectura y Reglas Clave

- **Cero tablas nuevas:** los partes de eventuales (`OWN_WORKER`), personal ETT (`ETT_WORKER`) y maquinaria externa (`EXTERNAL_MACHINERY`) se persisten en `TaskLogs` + `TaskLogPlots` agrupados por `crewDailyId` + `closureBatchUuid`.
- **Ciclo de vida por bloque (`TaskLogStatus`), no por día:** el encargado guarda (`DRAFT`) o envía bloques (`PENDING_VALIDATION`); el CRM valida (`VALIDATED`, bloqueando escrituras con `409 TASK_LOG_LOCKED_BY_ADMIN`) o rechaza (`REJECTED`, reabriendo el bloque en el móvil para editar o borrar).
- **Sin horas extra:** en el Diario de Cuadrilla todo se imputa como `regularHours`.
- **Cálculo de horas pendientes al vuelo:** sin tabla de saldos; calculado desde `CrewDailyWorkersTable` vs `SUM(TaskLogs.regularHours)` excluyendo `MACHINERY_OPERATOR`.
- **Maquinaria externa:** `Proveedor → Activo (desplegable, sin alta rápida) → Tarea → Horas operativas (sin kg ni €) → Conductor opcional (null en aperos/remolques) → Gasoil (L) + selector fuel_tank_id si regulariza desde almacén → Albarán (file_id)`.
- **Pantallas afectadas:** `RollCallCrewDiaryMainComponent`, `CrewCalendarComponent`, `CrewsDiaryCrewsListComponent` y `CrewComponent` (eliminando *Trabajadores fijos*, *N.º Remolques* y *N.º Camiones*).

---

## Módulos de Entrega

1. [`6_0_delta_fase5_y_sync_bootstrap.md`](./fase_06_entrega/6_0_delta_fase5_y_sync_bootstrap.md) — Maestros, `MACHINERY_OPERATOR`, `employeeSubjectId`, ventana 7 días activos.
2. [`6_1_contratos_api_dtos_y_mocks.md`](./fase_06_entrega/6_1_contratos_api_dtos_y_mocks.md) — Endpoints `calendar`, `by-date`, `batches`, DTOs y mocks.
3. [`6_2_persistencia_drift_sqlite_v11.md`](./fase_06_entrega/6_2_persistencia_drift_sqlite_v11.md) — Migración Drift `schemaVersion => 11` y consultas al vuelo.
4. [`6_3_repositorio_y_sync_handler.md`](./fase_06_entrega/6_3_repositorio_y_sync_handler.md) — Transacciones locales, FIFO `UPLOAD_FILE` → `UPSERT_CREW_BATCH` y `CrewDailyBatchesSyncHandler`.
5. [`6_4_cubits_y_strangler_fig.md`](./fase_06_entrega/6_4_cubits_y_strangler_fig.md) — `CrewDailyBatchesCubit` y validaciones reactivas.
6. [`6_5_vistas_ui_cierre_legacy_y_verificacion.md`](./fase_06_entrega/6_5_vistas_ui_cierre_legacy_y_verificacion.md) — Cableado de vistas, modales y checklist de verificación.
