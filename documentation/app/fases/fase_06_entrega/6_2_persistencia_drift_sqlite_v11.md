# Fase 6.2: Persistencia Local Drift (`schemaVersion => 11`)

> **Anterior:** [6.1 Contratos API, DTOs y Mocks](./6_1_contratos_api_dtos_y_mocks.md) | [Índice](./00_indice.md) | **Siguiente:** [6.3 Repositorio y SyncHandler](./6_3_repositorio_y_sync_handler.md)

---

> **Cero tablas nuevas de dominio:** toda la operativa de cierre de diario de cuadrillas se persiste sobre las tablas ya existentes en `master_tables.dart`, `crews_tables.dart` y `task_logs_tables.dart`, agrupando partes mediante `crewDailyId`/`crewDailyLocalId` + `closureBatchUuid`.

---

## 1. Cambios en `lib/core/database/tables/master_tables.dart`

### 1.1. `Assets`

Añadir `employeeSubjectId`, `assignedEmployeeName` y el índice `idx_assets_employee_subject`:

```dart
@TableIndex(name: 'idx_assets_project', columns: {#projectId})
@TableIndex(name: 'idx_assets_subject', columns: {#subjectId})
@TableIndex(name: 'idx_assets_category', columns: {#category})
@TableIndex(name: 'idx_assets_employee_subject', columns: {#employeeSubjectId})
class Assets extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer().nullable()();
  IntColumn get subjectId => integer().nullable()();
  IntColumn get employeeSubjectId => integer().nullable()();
  TextColumn get assignedEmployeeName => text().nullable()();
  TextColumn get code => text().nullable()();
  TextColumn get name => text().nullable()();
  TextColumn get technicalId => text().nullable()();
  TextColumn get activity =>
      text().withDefault(const Constant('PRODUCTION')).nullable()();
  TextColumn get nature =>
      text().withDefault(const Constant('FIXED')).nullable()();
  TextColumn get category =>
      text().withDefault(const Constant('VEHICLE')).nullable()();
  RealColumn get capacityLiters => real().nullable()();
  BoolColumn get isActive =>
      boolean().withDefault(const Constant(true)).nullable()();

  @override
  Set<Column> get primaryKey => {id};
}
```

### 1.2. `Suppliers`

Añadir `taskIds` (`TextColumn` JSON) para validar offline tareas habilitadas en `project_provider_rates`:

```dart
@DataClassName('Supplier')
class Suppliers extends Table {
  TextColumn get commercialName => text().nullable()();
  IntColumn get id => integer()();
  TextColumn get name => text().withLength(min: 1, max: 255).nullable()();
  TextColumn get taxId => text().nullable()();
  TextColumn get supplierType => text().nullable()(); // ETT, SUBCONTRACT, MACHINERY_OPERATOR
  TextColumn get taskIds => text().withDefault(const Constant('[]'))();
  BoolColumn get active =>
      boolean().withDefault(const Constant(true)).nullable()();

  @override
  Set<Column> get primaryKey => {id};
}
```

> **Nota sobre `Tanks`:** la tabla `Tanks` ya existe en `master_tables.dart` y se reutiliza filtrando `productType == 'GASOIL'` e `isActive == true`. No se crea tabla local `StockMovements`.

---

## 2. Cambios en `lib/core/database/tables/crews_tables.dart`

### `CrewDailyWorkersTable`

Añadir `providerSubjectId` y `relationshipType` para agrupar ETT por proveedor y excluir `MACHINERY_OPERATOR` del saldo de horas pendientes:

```dart
@DataClassName('LocalCrewDailyWorker')
class CrewDailyWorkersTable extends Table {
  @override
  String get tableName => 'crew_daily_workers';

  IntColumn get localId => integer().autoIncrement()();
  IntColumn get serverId => integer().nullable().unique()();
  TextColumn get clientUuid => text().nullable().unique()();
  IntColumn get crewDailyLocalId => integer().references(
    CrewDailiesTable,
    #localId,
    onDelete: KeyAction.cascade,
  )();
  IntColumn get crewDailyServerId => integer().nullable()();
  TextColumn get subjectClientUuid => text().nullable()();
  TextColumn get displayName => text().withDefault(const Constant(''))();
  BoolColumn get isDeleted => boolean().withDefault(const Constant(false))();
  IntColumn get subjectId => integer()();
  IntColumn get contractId => integer().nullable()();
  TextColumn get workerType => text().withDefault(const Constant('EVENTUAL'))();
  IntColumn get providerSubjectId => integer().nullable()();
  TextColumn get relationshipType => text().nullable()();
  TextColumn get attendanceStatus =>
      text().withDefault(const Constant('PRESENT'))();
  RealColumn get standardHours => real().withDefault(const Constant(8.0))();
  RealColumn get actualHours => real().withDefault(const Constant(8.0))();
  RealColumn get extraHours => real().withDefault(const Constant(0.0))();
  TextColumn get notes => text().nullable()();
  IntColumn get rowVersion => integer().withDefault(const Constant(1))();
  DateTimeColumn get updatedAt => dateTime().withDefault(currentDateAndTime)();
}
```

---

## 3. Cambios en `lib/core/database/tables/task_logs_tables.dart`

1. En `TaskLogs`, pasar `subjectId` a **nullable** (regla `H3` para aperos/remolques sin conductor) y añadir `crewDailyId`, `crewDailyLocalId`, `closureBatchUuid`, `billingSource`, `fileId`, `fileName`, `localFilePath`, `fuelFromOwnWarehouse`, `rejectionReason` (conservando `isDeleted` y `detailComplete` existentes desde v10).
2. En `TaskLogPlots`, añadir `treesCount` (conservando `crewDailyLocalId` existente desde v10).

```dart
@TableIndex(name: 'idx_tl_campaign_date', columns: {#campaignId, #workDate})
@TableIndex(name: 'idx_tl_subject_date', columns: {#subjectId, #workDate})
@TableIndex(name: 'idx_tl_status', columns: {#status})
@TableIndex(name: 'idx_task_logs_crew_daily_subject', columns: {#crewDailyId, #subjectId, #billingSource})
@TableIndex(name: 'idx_tl_closure_batch', columns: {#closureBatchUuid})
class TaskLogs extends Table {
  IntColumn get id => integer().autoIncrement()();
  IntColumn get serverId => integer().nullable().unique()();
  TextColumn get clientUuid => text().unique()();
  IntColumn get campaignId => integer()();
  IntColumn get targetCampaignId => integer().nullable()();
  TextColumn get workDate => text()(); // YYYY-MM-DD
  IntColumn get subjectId => integer().nullable()();
  IntColumn get contractId => integer().nullable()();
  IntColumn get taskId => integer()();
  IntColumn get providerSubjectId => integer().nullable()();
  IntColumn get deliveryNoteId => integer().nullable()();
  IntColumn get vehicleAssetId => integer().nullable()();
  IntColumn get implementAssetId => integer().nullable()();
  IntColumn get fuelTankId => integer().nullable()();
  RealColumn get fuelLiters => real().nullable()();
  BoolColumn get fuelFromOwnWarehouse =>
      boolean().withDefault(const Constant(false))();
  RealColumn get regularHours => real().withDefault(const Constant(0.0))();
  RealColumn get extraHours => real().withDefault(const Constant(0.0))();
  RealColumn get measuredQuantity => real().nullable()();
  TextColumn get measuredUnit => text().nullable()();
  TextColumn get lotUuid => text().nullable()();
  TextColumn get recordedAt => text().nullable()();
  IntColumn get crewDailyId => integer().nullable()();
  IntColumn get crewDailyLocalId => integer().nullable()();
  TextColumn get closureBatchUuid => text().nullable()();
  TextColumn get billingSource =>
      text().withDefault(const Constant('OWN_WORKER'))();
  TextColumn get fileId => text().nullable()();
  TextColumn get fileName => text().nullable()();
  TextColumn get localFilePath => text().nullable()();
  TextColumn get rejectionReason => text().nullable()();
  BoolColumn get isDeleted => boolean().withDefault(const Constant(false))();
  BoolColumn get detailComplete => boolean().withDefault(const Constant(true))();
  TextColumn get status => text().withDefault(const Constant('DRAFT'))();
  TextColumn get syncStatus =>
      text().withDefault(const Constant('LOCAL_ONLY'))();
  IntColumn get createdByUserId => integer().nullable()();
  TextColumn get notes => text().nullable()();
  IntColumn get rowVersion => integer().withDefault(const Constant(1))();
}

@TableIndex(name: 'idx_tlp_task_log', columns: {#taskLogId})
class TaskLogPlots extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get clientUuid => text().unique()();
  IntColumn get taskLogId =>
      integer().references(TaskLogs, #id, onDelete: KeyAction.cascade)();
  IntColumn get layerParcelCropId => integer().nullable()();
  IntColumn get layerParcelIrrigationId => integer().nullable()();
  IntColumn get crewDailyId => integer().nullable()();
  IntColumn get crewDailyLocalId => integer().nullable()();
  RealColumn get workedAreaHa => real().nullable()();
  RealColumn get allocatedPercentage => real().nullable()();
  IntColumn get treesCount => integer().nullable()();
  TextColumn get recordedAt => text().nullable()();
}
```

---

## 4. Migración en `lib/core/database/app_database.dart` (`schemaVersion => 11`)

Subir `int get schemaVersion => 11;` y repartir el bloque idempotente `if (from < 11)` dentro de `onUpgrade` en dos puntos exactos para no romper las reconstrucciones `if (from < 8)` de `suppliers` y `assets`:

### 4.1. Bloque A — **Antes** de `if (from < 8)` (junto al bloque existente `if (from < 10)` de `tasks.is_irrigation`)

`if (from < 8)` ejecuta `m.alterTable(TableMigration(suppliers))` y `m.alterTable(TableMigration(assets))` usando el esquema generado actual (v11). Si estas 3 columnas no existen antes de ese `alterTable`, las migraciones `v7 -> v11` (`phase_four_migration_test.dart`, `nullable_masters_migration_test.dart`) fallan:

```dart
          if (from < 11) {
            await _addColumnIfMissing(
              'assets',
              'employee_subject_id',
              () => m.addColumn(assets, assets.employeeSubjectId),
            );
            await _addColumnIfMissing(
              'assets',
              'assigned_employee_name',
              () => m.addColumn(assets, assets.assignedEmployeeName),
            );
            await _addColumnIfMissing(
              'suppliers',
              'task_ids',
              () => m.addColumn(suppliers, suppliers.taskIds),
            );
          }
```

### 4.2. Bloque B — **Después** de `if (from < 9)`

```dart
          if (from < 11) {
            await _createIndexIfMissing(idxAssetsEmployeeSubject);

            await _addColumnIfMissing(
              'crew_daily_workers',
              'provider_subject_id',
              () => m.addColumn(
                crewDailyWorkersTable,
                crewDailyWorkersTable.providerSubjectId,
              ),
            );
            await _addColumnIfMissing(
              'crew_daily_workers',
              'relationship_type',
              () => m.addColumn(
                crewDailyWorkersTable,
                crewDailyWorkersTable.relationshipType,
              ),
            );

            await _addColumnIfMissing(
              'task_log_plots',
              'trees_count',
              () => m.addColumn(taskLogPlots, taskLogPlots.treesCount),
            );

            // Reconstrucción segura de task_logs para pasar subject_id a NULL
            // y añadir las columnas de cierre de cuadrilla preservando filas v10.
            final taskLogCols =
                await customSelect('PRAGMA table_info(task_logs)').get();
            if (!taskLogCols.any(
              (row) => row.read<String>('name') == 'closure_batch_uuid',
            )) {
              await customStatement('''
                CREATE TABLE task_logs_v11 (
                  id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
                  server_id INTEGER NULL UNIQUE,
                  client_uuid TEXT NOT NULL UNIQUE,
                  campaign_id INTEGER NOT NULL,
                  target_campaign_id INTEGER NULL,
                  work_date TEXT NOT NULL,
                  subject_id INTEGER NULL,
                  contract_id INTEGER NULL,
                  task_id INTEGER NOT NULL,
                  provider_subject_id INTEGER NULL,
                  delivery_note_id INTEGER NULL,
                  vehicle_asset_id INTEGER NULL,
                  implement_asset_id INTEGER NULL,
                  fuel_tank_id INTEGER NULL,
                  fuel_liters REAL NULL,
                  fuel_from_own_warehouse INTEGER NOT NULL DEFAULT 0,
                  regular_hours REAL NOT NULL DEFAULT 0.0,
                  extra_hours REAL NOT NULL DEFAULT 0.0,
                  measured_quantity REAL NULL,
                  measured_unit TEXT NULL,
                  lot_uuid TEXT NULL,
                  recorded_at TEXT NULL,
                  crew_daily_id INTEGER NULL,
                  crew_daily_local_id INTEGER NULL,
                  closure_batch_uuid TEXT NULL,
                  billing_source TEXT NOT NULL DEFAULT 'OWN_WORKER',
                  file_id TEXT NULL,
                  file_name TEXT NULL,
                  local_file_path TEXT NULL,
                  rejection_reason TEXT NULL,
                  is_deleted INTEGER NOT NULL DEFAULT 0,
                  detail_complete INTEGER NOT NULL DEFAULT 1,
                  status TEXT NOT NULL DEFAULT 'DRAFT',
                  sync_status TEXT NOT NULL DEFAULT 'LOCAL_ONLY',
                  created_by_user_id INTEGER NULL,
                  notes TEXT NULL,
                  row_version INTEGER NOT NULL DEFAULT 1
                )
              ''');
              await customStatement('''
                INSERT INTO task_logs_v11 (
                  id, server_id, client_uuid, campaign_id, target_campaign_id,
                  work_date, subject_id, contract_id, task_id,
                  provider_subject_id, delivery_note_id, vehicle_asset_id,
                  implement_asset_id, fuel_tank_id, fuel_liters, regular_hours,
                  extra_hours, measured_quantity, measured_unit, lot_uuid,
                  recorded_at, is_deleted, detail_complete, status,
                  sync_status, created_by_user_id, notes, row_version
                )
                SELECT
                  id, server_id, client_uuid, campaign_id, target_campaign_id,
                  work_date, subject_id, contract_id, task_id,
                  provider_subject_id, delivery_note_id, vehicle_asset_id,
                  implement_asset_id, fuel_tank_id, fuel_liters, regular_hours,
                  extra_hours, measured_quantity, measured_unit, lot_uuid,
                  recorded_at, is_deleted, detail_complete, status,
                  sync_status, created_by_user_id, notes, row_version
                FROM task_logs
              ''');
              await customStatement('DROP TABLE task_logs');
              await customStatement('ALTER TABLE task_logs_v11 RENAME TO task_logs');
            }
            for (final index in [
              idxTlCampaignDate,
              idxTlSubjectDate,
              idxTlStatus,
              idxTaskLogsCrewDailySubject,
              idxTlClosureBatch,
            ]) {
              await _createIndexIfMissing(index);
            }
          }
```

Helpers auxiliares idempotentes en `AppDatabase`:

```dart
  Future<void> _addColumnIfMissing(
    String table,
    String column,
    Future<void> Function() add,
  ) async {
    final cols = await customSelect('PRAGMA table_info($table)').get();
    if (!cols.any((row) => row.read<String>('name') == column)) {
      await add();
    }
  }

  Future<void> _createIndexIfMissing(Index index) => customStatement(
    index.createStatementsByDialect[SqlDialect.sqlite]!.replaceFirst(
      'CREATE INDEX ',
      'CREATE INDEX IF NOT EXISTS ',
    ),
  );
```

---

## 5. Consultas SQLite al Vuelo (Sin Tabla de Saldos)

### 5.1. Horas pendientes por cuadrilla/trabajador (`crewDailyLocalId` / `workDate`)

- Asistentes válidos: `CrewDailyWorkersTable` con `isDeleted == false`, `attendanceStatus == 'PRESENT'` y `relationshipType != 'MACHINERY_OPERATOR'`.
- **Eventuales propios** (`workerType == 'EVENTUAL'` y `relationshipType == null`):
  - Imputado = `SUM(TaskLogs.regularHours)` donde `isDeleted == false`, `subjectId == worker.subjectId` y `(crewDailyLocalId == daily.localId || (crewDailyId != null && crewDailyId == daily.serverId))`.
  - Pendiente = `max(0.0, worker.standardHours - imputado)`.
- **Fijos que pasaron lista opcionalmente** (`workerType == 'FIXED'`):
  - Imputado = `SUM(TaskLogs.regularHours)` donde `isDeleted == false`, `subjectId == worker.subjectId` y `workDate == daily.date`.
- **Proveedores ETT** (`relationshipType == 'ETT'` y `providerSubjectId != null`):
  - Bolsa ETT = `SUM(worker.standardHours)` de asistentes de ese `providerSubjectId`.
  - Imputado ETT = `SUM(TaskLogs.regularHours)` donde `isDeleted == false`, `billingSource == 'ETT_WORKER'`, `providerSubjectId == providerId` y pertenece al `crewDailyLocalId`/`crewDailyId`.
  - Pendiente ETT = `max(0.0, bolsaEtt - imputadoEtt)`.

### 5.2. Datos estadísticos por lote (Regla `H1`)

**Prohibido** hacer `SUM` bruto fila a fila sobre los `task_logs` de un lote. Leer `treesCount` y `workedAreaHa` con `MAX` / `DISTINCT` agrupado por `(closureBatchUuid, layerParcelCropId)`:

```sql
SELECT
  tl.closure_batch_uuid,
  tlp.layer_parcel_crop_id,
  MAX(tlp.trees_count) AS trees_count,
  MAX(tlp.worked_area_ha) AS worked_area_ha
FROM task_logs tl
INNER JOIN task_log_plots tlp ON tlp.task_log_id = tl.id
WHERE tl.is_deleted = 0
  AND tl.closure_batch_uuid = ?
GROUP BY tl.closure_batch_uuid, tlp.layer_parcel_crop_id;
```

---

## 6. Generación de Código y Verificación

```bash
dart run build_runner build --delete-conflicting-outputs
```

- [ ] `AppDatabase.schemaVersion == 11` y `app_database.g.dart` regenerado sin errores.
- [ ] Test unitario de migración `v10 → v11` con `TaskLogs` poblado verificando preservación de filas y soporte de `subjectId = null`.
