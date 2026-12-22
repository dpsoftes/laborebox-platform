# Fase 6.3: Repositorio, Outbox FIFO (`UPLOAD_FILE` → `UPSERT_CREW_BATCH`) y `CrewDailyBatchesSyncHandler`

> **Anterior:** [6.2 Persistencia Drift v11](./6_2_persistencia_drift_sqlite_v11.md) | [Índice](./00_indice.md) | **Siguiente:** [6.4 Cubits y Strangler Fig](./6_4_cubits_y_strangler_fig.md)

---

## 1. Repositorio (`lib/core/repositories/crews_repository.dart` o `crew_daily_batches_repository.dart`)

### 1.1. Lecturas Reactivas (SSoT SQLite)
- `watchCalendarDays(int projectId, int campaignId, int year, int month)`: combina `CrewDailiesTable` + `CrewDailyWorkersTable` + `TaskLogs` locales (últimos 7 días activos offline + caché de respuesta remota `GET .../calendar`).
- `watchCrewsByDate(int projectId, String workDate)`: lista cuadrillas con pase de lista en `workDate`, calcula al vuelo `completionStatus`, lista de lotes (`closureBatchUuid`, `status`, `rejectionReason`) y saldos pendientes (eventuales + ETT).
- `watchBatchDetail(String closureBatchUuid)`: reconstruye cabecera (`campaignId`, `layerParcelCropId`, `treesCount`, `workedAreaHa`, `status`, `rejectionReason`), eventuales, bloques ETT y líneas de maquinaria externa.

### 1.2. Guardado / Envío Atómico de Bloque (`saveOrSubmitBatch`)
Ejecutar todo en `db.transaction(...)`:
1. **Validación de estado editable:** si el lote ya existe localmente con `status == 'VALIDATED'` o `'PENDING_VALIDATION'`, abortar escritura en app (solo `DRAFT` y `REJECTED` son editables/borrables).
2. **Albaranes offline (`file_id` UUID v4):** si el encargado adjuntó una foto/PDF en ETT o maquinaria externa sin subir aún, generar `fileId = Uuid().v4()` en local y guardar `localFilePath`.
3. **Generación de `TaskLogs` + `TaskLogPlots` (sin `extraHours`):**
   - **Eventuales (`OWN_WORKER`):** 1 fila en `TaskLogs` + `TaskLogPlots` por cada ítem de trabajador y tarea con `regularHours > 0`, `extraHours = 0.0`, `crewDailyId`, `crewDailyLocalId`, `closureBatchUuid`, `campaignId`.
   - **ETT (`ETT_WORKER` — Regla `H2`):** valida `workersCount <= asistentes ETT de ese providerSubjectId en CrewDailyWorkersTable`. Expande localmente `workersCount` filas en `TaskLogs` asignando los `subjectId` del proveedor ordenados por menor `SUM(regularHours)` acumulada ese día (desempate `subjectId ASC`), cada una con `nominalHours`, `fileId` y `providerSubjectId`.
   - **Maquinaria externa (`EXTERNAL_MACHINERY` — Regla `H3` y `H5`):** 1 fila por máquina con `providerSubjectId`, `vehicleAssetId`, `taskId`, `regularHours`, `subjectId` (nullable si es apero/remolque sin conductor), `fuelLiters`, `fuelFromOwnWarehouse`, `fuelTankId` (obligatorio si `fuelFromOwnWarehouse == true`) y `fileId`.
   - **`TaskLogPlots`:** escribe `layerParcelCropId`, `crewDailyId`, `crewDailyLocalId`, `treesCount` / `workedAreaHa` (mismo valor estadístico por lote).
4. **Encolado FIFO estricto en `SyncOutboxTable` (Regla `H7`):**
   - Por cada adjunto nuevo (`localFilePath != null`), encolar **primero** `entityType = 'crew_batch_file'`, `operation = 'UPLOAD_FILE'`, `entityUuid = fileId`.
   - Encolar **después** `entityType = 'crew_daily_batch'`, `operation = 'UPSERT_CREW_BATCH'`, `entityUuid = closureBatchUuid`, `rowVersion = currentRowVersion`.
   - Si el bloque se elimina (`deleteBatch`) en `DRAFT` o `REJECTED`, marcar `isDeleted = true` en local y encolar `DELETE_CREW_BATCH` si ya tenía `serverId` / sincronización previa (si nunca salió de local, limpiar directamente de Drift y cancelar pendientes de outbox).

---

## 2. `CrewDailyBatchesSyncHandler` (`lib/core/sync/crew_daily_batches_sync_handler.dart`)

Implementa `SyncEntityHandler` y se registra en `SyncEngine` e `injection_container.dart`:

- `supportedEntityTypes => {'crew_batch_file', 'crew_daily_batch'}`.
- **`prepare(SyncOutboxItem item)`:**
  - Para `'crew_batch_file'`: prepara `POST /api/files/upload` (multipart con `file_id = item.entityUuid` y `localFilePath`).
  - Para `'crew_daily_batch'`:
    - Si `operation == 'UPSERT_CREW_BATCH'`: construye `CrewDailyBatchUpsertRequestDto.toJson()` desde Drift y resuelve `POST /api/projects/{projectId}/crews/daily/{crewDailyId}/batches` (si es nuevo) o `PUT .../{batchUuid}` (si ya existía en servidor).
    - Si `operation == 'DELETE_CREW_BATCH'`: prepara `DELETE /api/projects/{projectId}/crews/daily/{crewDailyId}/batches/{batchUuid}`.
- **`onSuccess(...)`:**
  - Reconcilia `serverId`, `rowVersion` y `status` de las filas `TaskLogs` de ese `closureBatchUuid` con la respuesta del servidor (incluyendo los `subjectId` definitivos de la expansión ETT), poniendo `syncStatus = 'SYNCED'`.
- **Gestión de errores deterministas (`onFailure` / códigos HTTP):**
  - **`409 TASK_LOG_LOCKED_BY_ADMIN`:** marcar el bloque local como `status = 'VALIDATED'`, `syncStatus = 'SYNCED'` y emitir evento de aviso al usuario (error terminal, no reintentar).
  - **`409 ROW_VERSION_CONFLICT`:** marcar `syncStatus = 'CONFLICT'` y refrescar el bloque desde `GET .../{batchUuid}`.
  - **`422 ETT_WORKERS_EXCEED_ROLL_CALL`:** marcar `syncStatus = 'ERROR'`, guardar mensaje legible en `rejectionReason` / error de lote y detener reintentos automáticos hasta que el encargado corrija `workersCount`.

---

## 3. Sincronización en Tiempo Real (Reverb WS)

Cuando `ReverbSocketClient` reciba eventos de actualización/validación/rechazo sobre `task_logs` o `crew_daily` del proyecto activo, disparar `ContextSyncService.syncDelta()` (o refresco de `GET .../batches/{batchUuid}`) para que un bloque pasado a **`REJECTED`** en el CRM quede reabierto inmediatamente en el móvil con su `rejectionReason`.
