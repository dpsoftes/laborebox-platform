# Fase 5.2: Persistencia Local Drift (SQLite `schemaVersion => 9`)

> **Anterior:** [5.1 Contratos API, DTOs y Mocks](./5_1_contratos_api_dtos_y_mocks.md) | [Índice](./00_indice.md) | **Siguiente:** [5.3 Repositorio y SyncHandler](./5_3_repositorio_y_sync_handler.md)

---

## 3. Tablas Drift SSoT (`lib/core/database/tables/task_logs_tables.dart`)

> En `app_database.dart`, añadir las 4 tablas, subir **`schemaVersion => 9`** y, en `if (from < 9)`, crear estas 4 tablas junto con la columna delta `m.addColumn(taskTypes, taskTypes.isIrrigation)` de la **Tarea 0**.

```dart
import 'package:drift/drift.dart';

@TableIndex(name: 'idx_tl_campaign_date', columns: {#campaignId, #workDate})
@TableIndex(name: 'idx_tl_subject_date', columns: {#subjectId, #workDate})
@TableIndex(name: 'idx_tl_status', columns: {#status})
class TaskLogs extends Table {
  IntColumn get id => integer().autoIncrement()(); // PK local inmutable (mismo patrón Fase 3)
  IntColumn get serverId => integer().nullable().unique()(); // ID canónico en servidor tras sync
  TextColumn get clientUuid => text().unique()();
  IntColumn get campaignId => integer()();
  IntColumn get targetCampaignId => integer().nullable()();
  TextColumn get workDate => text()(); // YYYY-MM-DD
  IntColumn get subjectId => integer()();
  IntColumn get contractId => integer().nullable()();
  IntColumn get taskId => integer()();
  IntColumn get providerSubjectId => integer().nullable()();
  IntColumn get deliveryNoteId => integer().nullable()();
  IntColumn get vehicleAssetId => integer().nullable()();
  IntColumn get implementAssetId => integer().nullable()();
  IntColumn get fuelTankId => integer().nullable()();
  RealColumn get fuelLiters => real().nullable()();
  RealColumn get regularHours => real().withDefault(const Constant(0.0))();
  RealColumn get extraHours => real().withDefault(const Constant(0.0))();
  RealColumn get measuredQuantity => real().nullable()();
  TextColumn get measuredUnit => text().nullable()();
  TextColumn get lotUuid => text().nullable()();
  TextColumn get recordedAt => text().nullable()();
  TextColumn get status => text().withDefault(const Constant('DRAFT'))();
  TextColumn get syncStatus => text().withDefault(const Constant('LOCAL_ONLY'))();
  IntColumn get createdByUserId => integer().nullable()();
  TextColumn get notes => text().nullable()();
  IntColumn get rowVersion => integer().withDefault(const Constant(1))();
}

@TableIndex(name: 'idx_tlp_task_log', columns: {#taskLogId})
class TaskLogPlots extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get clientUuid => text().unique()();
  IntColumn get taskLogId => integer().references(TaskLogs, #id, onDelete: KeyAction.cascade)();
  IntColumn get layerParcelCropId => integer().nullable()();
  IntColumn get layerParcelIrrigationId => integer().nullable()();
  IntColumn get crewDailyId => integer().nullable()();
  RealColumn get workedAreaHa => real().nullable()();
  RealColumn get allocatedPercentage => real().nullable()();
  TextColumn get recordedAt => text().nullable()();
}

class TaskLogTreatments extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get clientUuid => text().unique()();
  IntColumn get taskLogId =>
      integer().unique().references(TaskLogs, #id, onDelete: KeyAction.cascade)();
  IntColumn get treatmentRecipeId => integer().nullable()();
  IntColumn get tanksCount => integer().withDefault(const Constant(1))();
  RealColumn get tankCapacityLiters => real().nullable()();
  RealColumn get lastTankLiters => real().nullable()();
  RealColumn get totalBrothLiters => real().nullable()();
  TextColumn get observations => text().nullable()();
}

@TableIndex(name: 'idx_tltp_treatment', columns: {#taskLogTreatmentId})
class TaskLogTreatmentProducts extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get clientUuid => text().unique()();
  IntColumn get taskLogTreatmentId => integer()
      .references(TaskLogTreatments, #id, onDelete: KeyAction.cascade)();
  IntColumn get phytosanitaryProductId => integer().nullable()();
  IntColumn get fertilizerProductId => integer().nullable()();
  IntColumn get generalProductId => integer().nullable()();
  TextColumn get sourceType => text()(); // WAREHOUSE | TANK
  IntColumn get sourceId => integer()();
  RealColumn get dosePerTank => real().nullable()();
  RealColumn get totalQuantity => real()();
  TextColumn get unitMeasure => text()();
}
```

---

---

> **Anterior:** [5.1 Contratos API, DTOs y Mocks](./5_1_contratos_api_dtos_y_mocks.md) | [Índice](./00_indice.md) | **Siguiente:** [5.3 Repositorio y SyncHandler](./5_3_repositorio_y_sync_handler.md)
