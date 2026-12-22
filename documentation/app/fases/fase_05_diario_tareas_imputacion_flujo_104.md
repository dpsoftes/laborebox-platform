# Fase 5: Diario de Tareas, Imputación (`task_logs*`), Tratamientos y Flujo `is_fillings`

**Objetivo:** Migrar la imputación de tareas diarias en campo (`impute_task_page.dart`, `refilling_tab_five.dart` y pantallas de tratamiento) a arquitectura **Offline-First** con Drift (SQLite) como SSoT, cola `SyncOutboxTable` (`client_uuid` + `row_version`), y `TasksCubit` en `lib/core/store_cubits/tasks/`, eliminando las llamadas directas a `/api/worker-diaries/*` y conectando con los contratos reales de `api_2026`.

> **Requisito previo:** [Fase 4.2: `MasterCubit` y Vistas](fase_04_2_master_cubit_y_vistas.md)
> **Referencia de contrato:** [`swagger_es.yml`](../../contratos/swagger_es.yml) · [`database_schema.dbml`](../../contratos/database_schema.dbml) · [`clickup-publish-task-logs.md`](../../backend/tasks/clickup-publish-task-logs.md) · [`propuesta_refactor_is_fillings_crm_app.md`](../tasks/propuesta_refactor_is_fillings_crm_app.md)

---

## 0. Tarea 0 (Primera tarea de Fase 5): Delta sobre Fase 4

> La **Fase 4 ya está cerrada** y no se modifica su documentación. Este ajuste puntual sobre los maestros se ejecuta como primer paso de Fase 5 antes de crear las tablas transaccionales.

1. **`lib/core/models/master/task_type_dto.dart`:** añadir `final bool? isIrrigation;` (`this.isIrrigation = false` en constructor, `isIrrigation: json['is_irrigation'] as bool?` en `fromJson` y `'is_irrigation': isIrrigation` en `toJson()`).
2. **`lib/core/database/tables/master_tables.dart`:** añadir `BoolColumn get isIrrigation => boolean().withDefault(const Constant(false))();` en `class TaskTypes`.
3. **`lib/core/database/app_database.dart`:** dado que `AppDatabase` ya está en `schemaVersion => 8`, subir a **`schemaVersion => 9`** y, dentro de `if (from < 9)`, ejecutar `await m.addColumn(taskTypes, taskTypes.isIrrigation);` junto con la creación de las 4 tablas `TaskLogs*` de esta fase.
4. **`lib/core/mappers/context_sync_mapper.dart`:** mapear `is_irrigation` al persistir `task_types[]` en Drift.
5. **Delta evolutivo en `SyncEngine` (`lib/core/sync/sync_entity_handler.dart` + `sync_engine.dart`):** extraer `PreparedSyncRequest` (`endpoint`, `method`, `payload`, `queryParameters`) y `abstract interface class SyncEntityHandler` (`supportedEntityTypes`, `prepare(SyncOutboxItem)`, `onSuccess(SyncOutboxItem, dynamic)`) para desacoplar `_dispatchPending()` mediante un `Map<String, SyncEntityHandler>` con guarda contra colisión de `entityType`, añadiendo `403` al conjunto terminal `OutboxStatus.rejected` (`const {400, 403, 404, 422}`). Adaptar `CrewsSyncHandler` a esta interfaz sin alterar su lógica ni sus tests de Fase 3.

---

## 1. Endpoints Reales (`lib/core/network/api_endpoints.dart`)

```dart
static const String taskLogsUpsert = '/api/app/task-logs';
static const String taskLogsPending = '/api/app/task-logs/pending';
static const String taskLogDetail = '/api/app/task-logs/{id}';
```

- `POST /api/app/task-logs` — Upsert transaccional idempotente (`client_uuid` + `row_version`) de cabecera, `plots[]` y `treatment` (`products[]`).
- `GET /api/app/task-logs/pending?campaign_id=<int>&work_date=<YYYY-MM-DD>&subject_id=<int?>` — Listado de partes en estado `DRAFT` o `REJECTED` para `TAREAS - 2`.
- `GET /api/app/task-logs/{id}` — Recuperación completa de un parte para edición.
- `DELETE /api/app/task-logs/{id}?row_version=<int>` — Eliminación autorizada únicamente para el usuario autor (`created_by_user_id`) en estado `DRAFT` o `REJECTED`.

---

## 2. Enums y DTOs Inmutables (`lib/core/models/tasks/`)

### `task_log_enums.dart`

```dart
enum TaskLogStatus {
  draft('DRAFT'),
  pendingValidation('PENDING_VALIDATION'),
  validated('VALIDATED'),
  rejected('REJECTED');

  final String apiValue;
  const TaskLogStatus(this.apiValue);
  static TaskLogStatus fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? draft;
}

enum TaskLogSyncStatus {
  localOnly('LOCAL_ONLY'),
  pendingSync('PENDING_SYNC'),
  synced('SYNCED'),
  failed('FAILED'),
  conflict('CONFLICT');

  final String apiValue;
  const TaskLogSyncStatus(this.apiValue);
  static TaskLogSyncStatus fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? localOnly;
}

enum StockTargetType {
  warehouse('WAREHOUSE'),
  tank('TANK');

  final String apiValue;
  const StockTargetType(this.apiValue);
  static StockTargetType fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? warehouse;
}

enum BaseUnit {
  l('L'),
  ml('ML'),
  kg('KG'),
  g('G'),
  ud('UD'),
  m('M'),
  m2('M2'),
  m3('M3');

  final String apiValue;
  const BaseUnit(this.apiValue);
  static BaseUnit fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? l;
}
```

### `task_log_dto.dart`

```dart
import '../master/master_enums.dart';
import 'task_log_enums.dart';

class TaskLogPlotDto {
  final int? id;
  final String clientUuid;
  final int? layerParcelCropId;
  final String? layerParcelCropName;
  final int? layerParcelIrrigationId;
  final int? crewDailyId;
  final String? crewName;
  final double? workedAreaHa;
  final double? allocatedPercentage;
  final String? recordedAt;

  const TaskLogPlotDto({
    this.id,
    required this.clientUuid,
    this.layerParcelCropId,
    this.layerParcelCropName,
    this.layerParcelIrrigationId,
    this.crewDailyId,
    this.crewName,
    this.workedAreaHa,
    this.allocatedPercentage,
    this.recordedAt,
  });

  factory TaskLogPlotDto.fromJson(Map<String, dynamic> json) => TaskLogPlotDto(
        id: json['id'] as int?,
        clientUuid: json['client_uuid'] as String? ?? '',
        layerParcelCropId: json['layer_parcel_crop_id'] as int?,
        layerParcelCropName: json['layer_parcel_crop_name'] as String?,
        layerParcelIrrigationId: json['layer_parcel_irrigation_id'] as int?,
        crewDailyId: json['crew_daily_id'] as int?,
        crewName: json['crew_name'] as String?,
        workedAreaHa: (json['worked_area_ha'] as num?)?.toDouble(),
        allocatedPercentage: (json['allocated_percentage'] as num?)?.toDouble(),
        recordedAt: json['recorded_at'] as String?,
      );

  Map<String, dynamic> toJson() => {
        'client_uuid': clientUuid,
        'layer_parcel_crop_id': layerParcelCropId,
        'layer_parcel_irrigation_id': layerParcelIrrigationId,
        'crew_daily_id': crewDailyId,
        'worked_area_ha': workedAreaHa,
        'allocated_percentage': allocatedPercentage,
        'recorded_at': recordedAt,
      };
}

class TaskLogTreatmentProductDto {
  final int? id;
  final String clientUuid;
  final int? phytosanitaryProductId;
  final int? fertilizerProductId;
  final int? generalProductId;
  final String? productName;
  final StockTargetType sourceType;
  final int sourceId;
  final double? dosePerTank;
  final double totalQuantity;
  final BaseUnit unitMeasure;

  const TaskLogTreatmentProductDto({
    this.id,
    required this.clientUuid,
    this.phytosanitaryProductId,
    this.fertilizerProductId,
    this.generalProductId,
    this.productName,
    required this.sourceType,
    required this.sourceId,
    this.dosePerTank,
    required this.totalQuantity,
    required this.unitMeasure,
  });

  factory TaskLogTreatmentProductDto.fromJson(Map<String, dynamic> json) =>
      TaskLogTreatmentProductDto(
        id: json['id'] as int?,
        clientUuid: json['client_uuid'] as String? ?? '',
        phytosanitaryProductId: json['phytosanitary_product_id'] as int?,
        fertilizerProductId: json['fertilizer_product_id'] as int?,
        generalProductId: json['general_product_id'] as int?,
        productName: json['product_name'] as String?,
        sourceType: StockTargetType.fromApi(json['source_type'] as String?),
        sourceId: json['source_id'] as int,
        dosePerTank: (json['dose_per_tank'] as num?)?.toDouble(),
        totalQuantity: (json['total_quantity'] as num).toDouble(),
        unitMeasure: BaseUnit.fromApi(json['unit_measure'] as String?),
      );

  Map<String, dynamic> toJson() => {
        'client_uuid': clientUuid,
        'phytosanitary_product_id': phytosanitaryProductId,
        'fertilizer_product_id': fertilizerProductId,
        'general_product_id': generalProductId,
        'source_type': sourceType.apiValue,
        'source_id': sourceId,
        'dose_per_tank': dosePerTank,
        'total_quantity': totalQuantity,
        'unit_measure': unitMeasure.apiValue,
      };
}

class TaskLogTreatmentDto {
  final int? id;
  final String clientUuid;
  final int? treatmentRecipeId;
  final int tanksCount;
  final double? tankCapacityLiters;
  final double? lastTankLiters;
  final double? totalBrothLiters;
  final String? observations;
  final List<TaskLogTreatmentProductDto> products;

  const TaskLogTreatmentDto({
    this.id,
    required this.clientUuid,
    this.treatmentRecipeId,
    this.tanksCount = 1,
    this.tankCapacityLiters,
    this.lastTankLiters,
    this.totalBrothLiters,
    this.observations,
    this.products = const [],
  });

  factory TaskLogTreatmentDto.fromJson(Map<String, dynamic> json) =>
      TaskLogTreatmentDto(
        id: json['id'] as int?,
        clientUuid: json['client_uuid'] as String? ?? '',
        treatmentRecipeId: json['treatment_recipe_id'] as int?,
        tanksCount: json['tanks_count'] as int? ?? 1,
        tankCapacityLiters: (json['tank_capacity_liters'] as num?)?.toDouble(),
        lastTankLiters: (json['last_tank_liters'] as num?)?.toDouble(),
        totalBrothLiters: (json['total_broth_liters'] as num?)?.toDouble(),
        observations: json['observations'] as String?,
        products: (json['products'] as List<dynamic>? ?? const [])
            .map((e) => TaskLogTreatmentProductDto.fromJson(e as Map<String, dynamic>))
            .toList(),
      );

  Map<String, dynamic> toJson() => {
        'client_uuid': clientUuid,
        'treatment_recipe_id': treatmentRecipeId,
        'tanks_count': tanksCount,
        'tank_capacity_liters': tankCapacityLiters,
        'last_tank_liters': lastTankLiters,
        'total_broth_liters': totalBrothLiters,
        'observations': observations,
        'products': products.map((p) => p.toJson()).toList(),
      };
}

class TaskLogDto {
  final int? id;
  final String clientUuid;
  final int rowVersion;
  final int campaignId;
  final int? targetCampaignId;
  final String workDate;
  final int subjectId;
  final int? contractId;
  final int taskId;
  final int? providerSubjectId;
  final int? deliveryNoteId;
  final int? vehicleAssetId;
  final int? implementAssetId;
  final int? fuelTankId;
  final double? fuelLiters;
  final double regularHours;
  final double extraHours;
  final double? measuredQuantity;
  final CostUnit? measuredUnit;
  final String? lotUuid;
  final String? recordedAt;
  final TaskLogStatus status;
  final int? createdByUserId;
  final String? notes;
  final List<TaskLogPlotDto> plots;
  final TaskLogTreatmentDto? treatment;

  const TaskLogDto({
    this.id,
    required this.clientUuid,
    this.rowVersion = 1,
    required this.campaignId,
    this.targetCampaignId,
    required this.workDate,
    required this.subjectId,
    this.contractId,
    required this.taskId,
    this.providerSubjectId,
    this.deliveryNoteId,
    this.vehicleAssetId,
    this.implementAssetId,
    this.fuelTankId,
    this.fuelLiters,
    this.regularHours = 0.0,
    this.extraHours = 0.0,
    this.measuredQuantity,
    this.measuredUnit,
    this.lotUuid,
    this.recordedAt,
    this.status = TaskLogStatus.draft,
    this.createdByUserId,
    this.notes,
    this.plots = const [],
    this.treatment,
  });

  factory TaskLogDto.fromJson(Map<String, dynamic> json) => TaskLogDto(
        id: json['id'] as int?,
        clientUuid: json['client_uuid'] as String,
        rowVersion: json['row_version'] as int? ?? 1,
        campaignId: json['campaign_id'] as int,
        targetCampaignId: json['target_campaign_id'] as int?,
        workDate: json['work_date'] as String,
        subjectId: json['subject_id'] as int,
        contractId: json['contract_id'] as int?,
        taskId: json['task_id'] as int,
        providerSubjectId: json['provider_subject_id'] as int?,
        deliveryNoteId: json['delivery_note_id'] as int?,
        vehicleAssetId: json['vehicle_asset_id'] as int?,
        implementAssetId: json['implement_asset_id'] as int?,
        fuelTankId: json['fuel_tank_id'] as int?,
        fuelLiters: (json['fuel_liters'] as num?)?.toDouble(),
        regularHours: (json['regular_hours'] as num?)?.toDouble() ?? 0.0,
        extraHours: (json['extra_hours'] as num?)?.toDouble() ?? 0.0,
        measuredQuantity: (json['measured_quantity'] as num?)?.toDouble(),
        measuredUnit: CostUnit.fromApi(json['measured_unit'] as String?),
        lotUuid: json['lot_uuid'] as String?,
        recordedAt: json['recorded_at'] as String?,
        status: TaskLogStatus.fromApi(json['status'] as String?),
        createdByUserId: json['created_by_user_id'] as int?,
        notes: json['notes'] as String?,
        plots: (json['plots'] as List<dynamic>? ?? const [])
            .map((e) => TaskLogPlotDto.fromJson(e as Map<String, dynamic>))
            .toList(),
        treatment: json['treatment'] != null
            ? TaskLogTreatmentDto.fromJson(json['treatment'] as Map<String, dynamic>)
            : null,
      );

  Map<String, dynamic> toUpsertJson() => {
        'id': (id != null && id! > 0) ? id : null,
        'client_uuid': clientUuid,
        'row_version': rowVersion,
        'campaign_id': campaignId,
        'target_campaign_id': targetCampaignId,
        'work_date': workDate,
        'subject_id': subjectId,
        'contract_id': contractId,
        'task_id': taskId,
        'provider_subject_id': providerSubjectId,
        'delivery_note_id': deliveryNoteId,
        'vehicle_asset_id': vehicleAssetId,
        'implement_asset_id': implementAssetId,
        'fuel_tank_id': fuelTankId,
        'fuel_liters': fuelLiters,
        'regular_hours': regularHours,
        'extra_hours': extraHours,
        'measured_quantity': measuredQuantity,
        'measured_unit': measuredUnit?.apiValue,
        'lot_uuid': lotUuid,
        'recorded_at': recordedAt,
        'status': status.apiValue,
        'notes': notes,
        'plots': plots.map((p) => p.toJson()).toList(),
        'treatment': treatment?.toJson(),
      };
}

class TaskLogPendingItemDto {
  final int id;
  final int? localId;
  final String clientUuid;
  final int taskId;
  final String taskTypeName;
  final String taskConcept;
  final List<String> plotNames;
  final double regularHours;
  final double extraHours;
  final double totalHours;
  final TaskLogStatus status;
  final int? createdByUserId;
  final String? notes;
  final bool canDelete;
  final int rowVersion;

  const TaskLogPendingItemDto({
    required this.id,
    this.localId,
    required this.clientUuid,
    required this.taskId,
    required this.taskTypeName,
    required this.taskConcept,
    this.plotNames = const [],
    required this.regularHours,
    required this.extraHours,
    required this.totalHours,
    required this.status,
    this.createdByUserId,
    this.notes,
    this.canDelete = false,
    required this.rowVersion,
  });

  factory TaskLogPendingItemDto.fromJson(Map<String, dynamic> json) =>
      TaskLogPendingItemDto(
        id: json['id'] as int,
        localId: json['local_id'] as int?,
        clientUuid: json['client_uuid'] as String? ?? '',
        taskId: json['task_id'] as int,
        taskTypeName: json['task_type_name'] as String? ?? '',
        taskConcept: json['task_concept'] as String? ?? '',
        plotNames: (json['plot_names'] as List<dynamic>? ?? const [])
            .map((e) => e as String)
            .toList(),
        regularHours: (json['regular_hours'] as num?)?.toDouble() ?? 0.0,
        extraHours: (json['extra_hours'] as num?)?.toDouble() ?? 0.0,
        totalHours: (json['total_hours'] as num?)?.toDouble() ?? 0.0,
        status: TaskLogStatus.fromApi(json['status'] as String?),
        createdByUserId: json['created_by_user_id'] as int?,
        notes: json['notes'] as String?,
        canDelete: json['can_delete'] as bool? ?? false,
        rowVersion: json['row_version'] as int? ?? 1,
      );
}

class TaskLogMonthDaySummaryDto {
  final String workDate;
  final double totalHours;
  final TaskLogStatus status;

  const TaskLogMonthDaySummaryDto({
    required this.workDate,
    required this.totalHours,
    required this.status,
  });
}
```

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

## 4. Repositorio Offline-First y Handler Outbox (`TasksRepository` + `TasksSyncHandler`)

### `lib/core/repositories/tasks_repository.dart`

```dart
import 'package:drift/drift.dart';
import '../database/app_database.dart';
import '../models/master/master_enums.dart';
import '../models/master/master_models.dart';
import '../models/tasks/task_log_dto.dart';
import '../models/tasks/task_log_enums.dart';
import '../network/api_endpoints.dart';
import '../network/http_client.dart';
import '../sync/sync_engine.dart';

class TasksRepository {
  final AppDatabase db;
  final ApiClient api;
  final SyncEngine syncEngine;

  TasksRepository({required this.db, required this.api, required this.syncEngine});

  /// Guarda/actualiza en SQLite (SSoT) y coalescea la mutación pendiente en Outbox.
  Future<int> saveTaskLogOffline(
    TaskLogDto dto, {
    bool enqueuePendingValidation = false,
    bool enqueueOutbox = true,
  }) async {
    return db.transaction(() async {
      final existing = await (db.select(db.taskLogs)
            ..where((t) => t.clientUuid.equals(dto.clientUuid)))
          .getSingleOrNull();

      final resolvedServerId =
          (dto.id != null && dto.id! > 0) ? dto.id : existing?.serverId;

      final companion = TaskLogsCompanion(
        serverId: Value(resolvedServerId),
        clientUuid: Value(dto.clientUuid),
        campaignId: Value(dto.campaignId),
        targetCampaignId: Value(dto.targetCampaignId),
        workDate: Value(dto.workDate),
        subjectId: Value(dto.subjectId),
        contractId: Value(dto.contractId),
        taskId: Value(dto.taskId),
        providerSubjectId: Value(dto.providerSubjectId),
        deliveryNoteId: Value(dto.deliveryNoteId),
        vehicleAssetId: Value(dto.vehicleAssetId),
        implementAssetId: Value(dto.implementAssetId),
        fuelTankId: Value(dto.fuelTankId),
        fuelLiters: Value(dto.fuelLiters),
        regularHours: Value(dto.regularHours),
        extraHours: Value(dto.extraHours),
        measuredQuantity: Value(dto.measuredQuantity),
        measuredUnit: Value(dto.measuredUnit?.apiValue),
        lotUuid: Value(dto.lotUuid),
        recordedAt: Value(dto.recordedAt),
        // En local se mantiene DRAFT/REJECTED hasta confirmación 200 OK del servidor
        status: Value(dto.status.apiValue),
        syncStatus: Value(enqueueOutbox ? 'PENDING_SYNC' : 'SYNCED'),
        createdByUserId: Value(existing?.createdByUserId ?? dto.createdByUserId),
        notes: Value(dto.notes),
        rowVersion: Value(existing?.rowVersion ?? dto.rowVersion),
      );

      final int localId;
      if (existing != null) {
        localId = existing.id;
        await (db.update(db.taskLogs)..where((t) => t.id.equals(localId)))
            .write(companion);
      } else {
        localId = await db.into(db.taskLogs).insert(companion);
      }

      // Reemplazar plots atómicamente
      await (db.delete(db.taskLogPlots)..where((p) => p.taskLogId.equals(localId)))
          .go();
      for (final p in dto.plots) {
        await db.into(db.taskLogPlots).insert(
              TaskLogPlotsCompanion.insert(
                clientUuid: p.clientUuid,
                taskLogId: localId,
                layerParcelCropId: Value(p.layerParcelCropId),
                layerParcelIrrigationId: Value(p.layerParcelIrrigationId),
                crewDailyId: Value(p.crewDailyId),
                workedAreaHa: Value(p.workedAreaHa),
                allocatedPercentage: Value(p.allocatedPercentage),
                recordedAt: Value(p.recordedAt),
              ),
            );
      }

      // Reemplazar tratamiento y productos si aplica
      await (db.delete(db.taskLogTreatments)
            ..where((tr) => tr.taskLogId.equals(localId)))
          .go();
      if (dto.treatment != null) {
        final tr = dto.treatment!;
        final trId = await db.into(db.taskLogTreatments).insert(
              TaskLogTreatmentsCompanion.insert(
                clientUuid: tr.clientUuid,
                taskLogId: localId,
                treatmentRecipeId: Value(tr.treatmentRecipeId),
                tanksCount: Value(tr.tanksCount),
                tankCapacityLiters: Value(tr.tankCapacityLiters),
                lastTankLiters: Value(tr.lastTankLiters),
                totalBrothLiters: Value(tr.totalBrothLiters),
                observations: Value(tr.observations),
              ),
            );
        for (final prod in tr.products) {
          await db.into(db.taskLogTreatmentProducts).insert(
                TaskLogTreatmentProductsCompanion.insert(
                  clientUuid: prod.clientUuid,
                  taskLogTreatmentId: trId,
                  phytosanitaryProductId: Value(prod.phytosanitaryProductId),
                  fertilizerProductId: Value(prod.fertilizerProductId),
                  generalProductId: Value(prod.generalProductId),
                  sourceType: prod.sourceType.apiValue,
                  sourceId: prod.sourceId,
                  dosePerTank: Value(prod.dosePerTank),
                  totalQuantity: prod.totalQuantity,
                  unitMeasure: prod.unitMeasure.apiValue,
                ),
              );
        }
      }

      if (enqueueOutbox) {
        // Coalescer: reemplazar mutación previa PENDING/FAILED del mismo parte
        await (db.delete(db.syncOutboxTable)
              ..where((o) =>
                  o.entityType.equals('task_log') &
                  o.entityLocalId.equals(localId) &
                  o.status.isIn(['PENDING', 'FAILED'])))
            .go();

        final payload = dto.toUpsertJson();
        if (enqueuePendingValidation) {
          payload['status'] = TaskLogStatus.pendingValidation.apiValue;
        }

        await syncEngine.enqueueMutation(
          endpoint: ApiEndpoints.taskLogsUpsert,
          method: 'POST',
          entityType: 'task_log',
          entityLocalId: localId,
          clientUuid: dto.clientUuid,
          scopeKey: '${dto.campaignId}:${dto.workDate}',
          payload: payload,
        );
      }

      return localId;
    });
  }

  /// Resumen mensual para `TAREAS - 1` (`calendar_tab_one.dart`) desde SQLite.
  Future<List<TaskLogMonthDaySummaryDto>> loadMonthSummary({
    required int campaignId,
    required String yearMonth, // YYYY-MM
    required int subjectId,
  }) async {
    final rows = await (db.select(db.taskLogs)
          ..where((t) =>
              t.campaignId.equals(campaignId) &
              t.subjectId.equals(subjectId) &
              t.workDate.like('$yearMonth-%')))
        .get();

    final byDate = <String, List<TaskLog>>{};
    for (final r in rows) {
      byDate.putIfAbsent(r.workDate, () => []).add(r);
    }

    return byDate.entries.map((entry) {
      final hours = entry.value.fold<double>(
        0.0,
        (acc, r) => acc + r.regularHours + r.extraHours,
      );
      final statuses = entry.value.map((r) => r.status).toSet();
      final status = statuses.contains('REJECTED')
          ? TaskLogStatus.rejected
          : statuses.contains('DRAFT')
              ? TaskLogStatus.draft
              : statuses.contains('PENDING_VALIDATION')
                  ? TaskLogStatus.pendingValidation
                  : TaskLogStatus.validated;
      return TaskLogMonthDaySummaryDto(
        workDate: entry.key,
        totalHours: hours,
        status: status,
      );
    }).toList();
  }

  /// Borra localmente un parte si el usuario actual es su autor y está en DRAFT/REJECTED.
  Future<void> deleteTaskLogOffline(int localId, {required int currentUserId}) async {
    await db.transaction(() async {
      final row = await (db.select(db.taskLogs)..where((t) => t.id.equals(localId)))
          .getSingleOrNull();
      if (row == null) return;
      if (!['DRAFT', 'REJECTED'].contains(row.status)) return;
      if (row.createdByUserId != null && row.createdByUserId != currentUserId) {
        throw StateError('FORBIDDEN_NOT_AUTHOR');
      }

      await (db.delete(db.syncOutboxTable)
            ..where((o) => o.entityType.equals('task_log') & o.entityLocalId.equals(localId)))
          .go();
      await (db.delete(db.taskLogs)..where((t) => t.id.equals(localId))).go();

      if (row.serverId != null) {
        await syncEngine.enqueueMutation(
          endpoint: ApiEndpoints.taskLogDetail.replaceAll('{id}', '${row.serverId}'),
          method: 'DELETE',
          entityType: 'task_log_delete',
          entityLocalId: localId,
          clientUuid: row.clientUuid,
          scopeKey: '${row.campaignId}:${row.workDate}',
          payload: {'id': row.serverId, 'row_version': row.rowVersion},
        );
      }
    });
  }

  /// Hidrata partes pendientes remotos hacia SQLite (sin pisar partes con cambios locales en Outbox).
  Future<void> syncPendingFromServer({
    required int campaignId,
    required String workDate,
    required int subjectId,
  }) async {
    final res = await api.get<Map<String, dynamic>>(
      ApiEndpoints.taskLogsPending,
      queryParameters: {
        'campaign_id': campaignId,
        'work_date': workDate,
        'subject_id': subjectId,
      },
    );
    final list = (res.data?['items'] ?? res.data) as List<dynamic>? ?? const [];
    for (final raw in list) {
      final dto = TaskLogPendingItemDto.fromJson(raw as Map<String, dynamic>);
      final pendingOutbox = await (db.select(db.syncOutboxTable)
            ..where((o) =>
                o.clientUuid.equals(dto.clientUuid) &
                o.status.isIn(['PENDING', 'FAILED', 'CONFLICT'])))
          .getSingleOrNull();
      if (pendingOutbox != null) continue;

      final existing = await (db.select(db.taskLogs)
            ..where((t) => t.clientUuid.equals(dto.clientUuid)))
          .getSingleOrNull();
      final companion = TaskLogsCompanion(
        serverId: Value(dto.id),
        clientUuid: Value(dto.clientUuid),
        campaignId: Value(campaignId),
        workDate: Value(workDate),
        subjectId: Value(subjectId),
        taskId: Value(dto.taskId),
        regularHours: Value(dto.regularHours),
        extraHours: Value(dto.extraHours),
        status: Value(dto.status.apiValue),
        syncStatus: const Value('SYNCED'),
        createdByUserId: Value(dto.createdByUserId),
        notes: Value(dto.notes),
        rowVersion: Value(dto.rowVersion),
      );
      if (existing != null) {
        await (db.update(db.taskLogs)..where((t) => t.id.equals(existing.id)))
            .write(companion);
      } else {
        await db.into(db.taskLogs).insert(companion);
      }
    }
  }

  /// Descarga detalle completo remoto (`GET /api/app/task-logs/{id}`) y lo cachea en SQLite.
  Future<TaskLogDto?> fetchAndCacheTaskLogDetail(int serverId) async {
    final res = await api.get<Map<String, dynamic>>(
      ApiEndpoints.taskLogDetail.replaceAll('{id}', '$serverId'),
    );
    if (res.data == null) return null;
    final dto = TaskLogDto.fromJson(res.data!);
    await saveTaskLogOffline(dto, enqueueOutbox: false);
    return dto;
  }

  /// Filtra activos habilitados por `(projectId, taskId, category)` vía `Assets` + `ProjectAssetTasks`.
  Future<List<AssetDto>> getAllowedAssets({
    required int projectId,
    required int taskId,
    required AssetCategory category,
  }) async {
    final patRows = await (db.select(db.projectAssetTasks)
          ..where((p) => p.projectId.equals(projectId) & p.taskId.equals(taskId)))
        .get();
    final allowedIds = patRows.map((p) => p.assetId).toList();
    if (allowedIds.isEmpty) return const [];

    final assetRows = await (db.select(db.assets)
          ..where((a) =>
              a.id.isIn(allowedIds) &
              a.category.equals(category.apiValue) &
              a.isActive.equals(true)))
        .get();

    return assetRows
        .map((a) => AssetDto(
              id: a.id,
              projectId: a.projectId,
              subjectId: a.subjectId,
              code: a.code,
              name: a.name,
              technicalId: a.technicalId,
              activity: a.activity == null ? null : AssetActivity.fromApi(a.activity!),
              nature: a.nature == null ? null : AssetNature.fromApi(a.nature!),
              category: a.category == null ? null : AssetCategory.fromApi(a.category!),
              capacityLiters: a.capacityLiters,
              taskIds: [taskId],
              isActive: a.isActive,
            ))
        .toList();
  }

  /// Lee partes DRAFT / REJECTED del día desde SQLite (SSoT para TAREAS - 2).
  Future<List<TaskLogPendingItemDto>> getPendingDayLogs({
    required int campaignId,
    required String workDate,
    required int subjectId,
    required int currentUserId,
  }) async {
    final logs = await (db.select(db.taskLogs)
          ..where((t) =>
              t.campaignId.equals(campaignId) &
              t.workDate.equals(workDate) &
              t.subjectId.equals(subjectId) &
              t.status.isIn(['DRAFT', 'REJECTED'])))
        .get();

    final items = <TaskLogPendingItemDto>[];
    for (final l in logs) {
      final taskRow = await (db.select(db.tasks)..where((t) => t.id.equals(l.taskId)))
          .getSingleOrNull();
      final typeId = taskRow?.taskTypeId;
      final typeRow = typeId == null
          ? null
          : await (db.select(db.taskTypes)..where((tt) => tt.id.equals(typeId)))
              .getSingleOrNull();
      final plots = await (db.select(db.taskLogPlots)
            ..where((p) => p.taskLogId.equals(l.id)))
          .get();
      final cropIds = plots.map((p) => p.layerParcelCropId).whereType<int>().toList();
      final plotRows = cropIds.isEmpty
          ? <CropParcel>[]
          : await (db.select(db.cropParcels)..where((c) => c.id.isIn(cropIds))).get();
      final irrigationIds =
          plots.map((p) => p.layerParcelIrrigationId).whereType<int>().toList();
      final irrigationRows = irrigationIds.isEmpty
          ? <LayerParcelIrrigation>[]
          : await (db.select(db.layerParcelIrrigations)
                ..where((i) => i.id.isIn(irrigationIds)))
              .get();

      items.add(TaskLogPendingItemDto(
        id: l.serverId ?? 0,
        localId: l.id,
        clientUuid: l.clientUuid,
        taskId: l.taskId,
        taskTypeName: typeRow?.name ?? '',
        taskConcept: taskRow?.concept ?? '',
        plotNames: [
          ...plotRows.map((p) => p.name),
          ...irrigationRows.map((i) => i.name).whereType<String>(),
        ],
        regularHours: l.regularHours,
        extraHours: l.extraHours,
        totalHours: l.regularHours + l.extraHours,
        status: TaskLogStatus.fromApi(l.status),
        createdByUserId: l.createdByUserId,
        notes: l.notes,
        canDelete: ['DRAFT', 'REJECTED'].contains(l.status) &&
            (l.createdByUserId == null || l.createdByUserId == currentUserId),
        rowVersion: l.rowVersion,
      ));
    }
    return items;
  }

  /// Encola envío a validación SIN ocultar en local hasta confirmación 200 OK del servidor.
  /// Devuelve `true` solo si todos los partes del día se sincronizaron sin errores.
  Future<bool> submitDayForValidation({
    required int campaignId,
    required String workDate,
    required int subjectId,
  }) async {
    final drafts = await (db.select(db.taskLogs)
          ..where((t) =>
              t.campaignId.equals(campaignId) &
              t.workDate.equals(workDate) &
              t.subjectId.equals(subjectId) &
              t.status.isIn(['DRAFT', 'REJECTED'])))
        .get();

    for (final d in drafts) {
      final fullDto = await loadFullTaskLog(d.id);
      if (fullDto == null) continue;
      // Mantiene status local (DRAFT/REJECTED); el payload encolado lleva PENDING_VALIDATION
      await saveTaskLogOffline(fullDto, enqueuePendingValidation: true);
    }

    await syncEngine.dispatchPending();

    final remainingErrors = await (db.select(db.syncOutboxTable)
          ..where((o) =>
              o.scopeKey.equals('$campaignId:$workDate') &
              o.status.isIn(['PENDING', 'FAILED', 'CONFLICT'])))
        .get();
    return remainingErrors.isEmpty;
  }

  Future<TaskLogDto?> loadFullTaskLog(int localId) async {
    final l = await (db.select(db.taskLogs)..where((t) => t.id.equals(localId)))
        .getSingleOrNull();
    if (l == null) return null;

    final plotRows = await (db.select(db.taskLogPlots)
          ..where((p) => p.taskLogId.equals(l.id)))
        .get();
    final trRow = await (db.select(db.taskLogTreatments)
          ..where((tr) => tr.taskLogId.equals(l.id)))
        .getSingleOrNull();
    final prodRows = trRow == null
        ? <TaskLogTreatmentProduct>[]
        : await (db.select(db.taskLogTreatmentProducts)
              ..where((p) => p.taskLogTreatmentId.equals(trRow.id)))
            .get();

    return TaskLogDto(
      id: l.serverId,
      clientUuid: l.clientUuid,
      rowVersion: l.rowVersion,
      campaignId: l.campaignId,
      targetCampaignId: l.targetCampaignId,
      workDate: l.workDate,
      subjectId: l.subjectId,
      contractId: l.contractId,
      taskId: l.taskId,
      providerSubjectId: l.providerSubjectId,
      deliveryNoteId: l.deliveryNoteId,
      vehicleAssetId: l.vehicleAssetId,
      implementAssetId: l.implementAssetId,
      fuelTankId: l.fuelTankId,
      fuelLiters: l.fuelLiters,
      regularHours: l.regularHours,
      extraHours: l.extraHours,
      measuredQuantity: l.measuredQuantity,
      measuredUnit: CostUnit.fromApi(l.measuredUnit),
      lotUuid: l.lotUuid,
      recordedAt: l.recordedAt,
      status: TaskLogStatus.fromApi(l.status),
      createdByUserId: l.createdByUserId,
      notes: l.notes,
      plots: plotRows
          .map((p) => TaskLogPlotDto(
                id: p.id,
                clientUuid: p.clientUuid,
                layerParcelCropId: p.layerParcelCropId,
                layerParcelIrrigationId: p.layerParcelIrrigationId,
                crewDailyId: p.crewDailyId,
                workedAreaHa: p.workedAreaHa,
                allocatedPercentage: p.allocatedPercentage,
                recordedAt: p.recordedAt,
              ))
          .toList(),
      treatment: trRow == null
          ? null
          : TaskLogTreatmentDto(
              id: trRow.id,
              clientUuid: trRow.clientUuid,
              treatmentRecipeId: trRow.treatmentRecipeId,
              tanksCount: trRow.tanksCount,
              tankCapacityLiters: trRow.tankCapacityLiters,
              lastTankLiters: trRow.lastTankLiters,
              totalBrothLiters: trRow.totalBrothLiters,
              observations: trRow.observations,
              products: prodRows
                  .map((pr) => TaskLogTreatmentProductDto(
                        id: pr.id,
                        clientUuid: pr.clientUuid,
                        phytosanitaryProductId: pr.phytosanitaryProductId,
                        fertilizerProductId: pr.fertilizerProductId,
                        generalProductId: pr.generalProductId,
                        sourceType: StockTargetType.fromApi(pr.sourceType),
                        sourceId: pr.sourceId,
                        dosePerTank: pr.dosePerTank,
                        totalQuantity: pr.totalQuantity,
                        unitMeasure: BaseUnit.fromApi(pr.unitMeasure),
                      ))
                  .toList(),
            ),
    );
  }
}
```

### `lib/core/sync/tasks_sync_handler.dart`

```dart
import 'dart:convert';
import 'package:drift/drift.dart';
import '../database/app_database.dart';
import '../network/api_endpoints.dart';
import '../network/http_client.dart';
import 'sync_entity_handler.dart';

class TasksSyncHandler implements SyncEntityHandler {
  final AppDatabase db;
  final ApiClient api;

  TasksSyncHandler({required this.db, required this.api});

  @override
  Set<String> get supportedEntityTypes => const {'task_log', 'task_log_delete'};

  /// Reinyecta `id` (`serverId`) y `row_version` frescos de SQLite antes de enviar.
  @override
  Future<PreparedSyncRequest?> prepare(SyncOutboxItem item) async {
    final payload = jsonDecode(item.payloadJson) as Map<String, dynamic>;
    final local = await (db.select(db.taskLogs)
          ..where((t) => t.clientUuid.equals(item.clientUuid)))
        .getSingleOrNull();

    if (item.entityType == 'task_log_delete') {
      final serverId = local?.serverId ?? payload['id'] as int?;
      if (serverId == null) return null;
      return PreparedSyncRequest(
        endpoint: ApiEndpoints.taskLogDetail.replaceAll('{id}', '$serverId'),
        method: 'DELETE',
        queryParameters: {
          'row_version': local?.rowVersion ?? payload['row_version'] ?? 1,
        },
      );
    }

    if (local != null) {
      payload['id'] = local.serverId;
      payload['row_version'] = local.rowVersion;
    }
    return PreparedSyncRequest(
      endpoint: item.endpoint,
      method: item.method,
      payload: payload,
    );
  }

  @override
  Future<void> onSuccess(
    SyncOutboxItem item,
    dynamic data,
  ) async {
    if (item.entityType == 'task_log_delete' || data is! Map<String, dynamic>) {
      return;
    }
    final serverId = data['id'] as int?;
    final serverRowVersion = data['row_version'] as int?;
    final serverStatus = data['status'] as String?;
    final clientUuid = data['client_uuid'] as String? ?? item.clientUuid;
    if (serverId == null) return;

    // SyncEngine ya ejecuta onSuccess() + borrado de sync_outbox dentro de db.transaction()
    final local = await (db.select(db.taskLogs)
          ..where((t) => t.clientUuid.equals(clientUuid)))
        .getSingleOrNull();
    if (local == null) return;
    await (db.update(db.taskLogs)
          ..where((t) => t.clientUuid.equals(clientUuid)))
        .write(TaskLogsCompanion(
          serverId: Value(serverId),
          rowVersion: Value(serverRowVersion ?? local.rowVersion),
          status: Value(serverStatus ?? local.status),
          syncStatus: const Value('SYNCED'),
        ));
  }
}
```

> **Registro en `SyncEngine` (`lib/core/sync/sync_engine.dart`):** Registrar `TasksSyncHandler` junto a `CrewsSyncHandler` dentro del `Map<String, SyncEntityHandler>` (sin ramificaciones `if/else` por `entityType` en `_dispatchPending()`, validando en el constructor que ningún `entityType` colisione) y añadir `403` a `const {400, 403, 404, 422}` para `OutboxStatus.rejected`.

---

## 5. `TasksCubit` y Puente Dinámico (`lib/core/store_cubits/tasks/`)

> **Arquitectura Strangler Fig (`store_cubits/` ↔ `cubits/`):**
> - El nuevo `TasksCubit` y `TasksState` viven en `lib/core/store_cubits/tasks/` y se exportan en `lib/core/store_cubits.dart`.
> - Registrar `TasksRepository` y `TasksCubit` en DI / `MultiBlocProvider`.
> - Mientras vistas no migradas en Fase 5 (`validate_tasks_page.dart`, etc.) sigan consumiendo el cubit antiguo, renombrar `lib/core/cubits/tasks/tasks_cubit.dart` a `LegacyTasksCubit` para evitar colisión de símbolos (mismo patrón que `LegacyCrewsDiaryCubit` en Fase 3).

### `tasks_state.dart`

```dart
import '../../models/master/master_models.dart';
import '../../models/tasks/task_log_dto.dart';

enum TaskWizardStep {
  machineryFuel, // requiresVehicle || requiresImplement || requiresFuel
  refilling,     // isFillings (bucle cuadrilla + parcela + %)
  treatment,     // isTreatment
  hours,         // regularHours + extraHours
  plotMap,       // !isUnproductive && !isFillings
}

enum PlotLayerMode { crop, irrigation }

class TasksState {
  final bool isLoading;
  final bool isSubmitting;
  final String selectedDate;
  final List<TaskLogMonthDaySummaryDto> monthSummary;
  final List<TaskLogPendingItemDto> dayPendingLogs;
  final double totalHoursDay;
  final TaskTypeDto? activeTaskType;
  final TaskDto? activeTask;
  final PlotLayerMode plotLayerMode;
  final List<AssetDto> allowedVehicles;
  final List<AssetDto> allowedImplements;
  final List<TaskWizardStep> activeSteps;
  final TaskLogDto? draftLog;
  final String? errorMessage;

  const TasksState({
    this.isLoading = false,
    this.isSubmitting = false,
    this.selectedDate = '',
    this.monthSummary = const [],
    this.dayPendingLogs = const [],
    this.totalHoursDay = 0.0,
    this.activeTaskType,
    this.activeTask,
    this.plotLayerMode = PlotLayerMode.crop,
    this.allowedVehicles = const [],
    this.allowedImplements = const [],
    this.activeSteps = const [],
    this.draftLog,
    this.errorMessage,
  });

  TasksState copyWith({
    bool? isLoading,
    bool? isSubmitting,
    String? selectedDate,
    List<TaskLogMonthDaySummaryDto>? monthSummary,
    List<TaskLogPendingItemDto>? dayPendingLogs,
    double? totalHoursDay,
    TaskTypeDto? activeTaskType,
    TaskDto? activeTask,
    PlotLayerMode? plotLayerMode,
    List<AssetDto>? allowedVehicles,
    List<AssetDto>? allowedImplements,
    List<TaskWizardStep>? activeSteps,
    TaskLogDto? draftLog,
    String? errorMessage,
  }) {
    return TasksState(
      isLoading: isLoading ?? this.isLoading,
      isSubmitting: isSubmitting ?? this.isSubmitting,
      selectedDate: selectedDate ?? this.selectedDate,
      monthSummary: monthSummary ?? this.monthSummary,
      dayPendingLogs: dayPendingLogs ?? this.dayPendingLogs,
      totalHoursDay: totalHoursDay ?? this.totalHoursDay,
      activeTaskType: activeTaskType ?? this.activeTaskType,
      activeTask: activeTask ?? this.activeTask,
      plotLayerMode: plotLayerMode ?? this.plotLayerMode,
      allowedVehicles: allowedVehicles ?? this.allowedVehicles,
      allowedImplements: allowedImplements ?? this.allowedImplements,
      activeSteps: activeSteps ?? this.activeSteps,
      draftLog: draftLog ?? this.draftLog,
      errorMessage: errorMessage,
    );
  }
}
```

### `tasks_cubit.dart`

```dart
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../models/master/master_models.dart';
import '../../models/tasks/task_log_dto.dart';
import '../../repositories/tasks_repository.dart';
import 'tasks_state.dart';

class TasksCubit extends Cubit<TasksState> {
  final TasksRepository repository;

  TasksCubit({required this.repository}) : super(const TasksState());

  /// Calcula dinámicamente los pasos del wizard según los booleanos `bool?` de TaskDto.
  static List<TaskWizardStep> resolveWizardSteps(TaskDto task) {
    final steps = <TaskWizardStep>[];
    if ((task.requiresVehicle ?? false) ||
        (task.requiresImplement ?? false) ||
        (task.requiresFuel ?? false)) {
      steps.add(TaskWizardStep.machineryFuel);
    }
    if (task.isFillings ?? false) {
      steps.add(TaskWizardStep.refilling);
    }
    if (task.isTreatment ?? false) {
      steps.add(TaskWizardStep.treatment);
    }
    steps.add(TaskWizardStep.hours);
    if (!(task.isUnproductive ?? false) &&
        !(task.isFillings ?? false) &&
        !(task.isTreatment ?? false)) {
      steps.add(TaskWizardStep.plotMap);
    }
    return steps;
  }

  /// Carga partes del día: hidrata desde servidor si hay red (best-effort) y lee SSoT SQLite.
  Future<void> loadDayPendingLogs({
    required int campaignId,
    required String workDate,
    required int subjectId,
    required int currentUserId,
  }) async {
    emit(state.copyWith(isLoading: true, selectedDate: workDate, errorMessage: null));
    try {
      try {
        await repository.syncPendingFromServer(
          campaignId: campaignId,
          workDate: workDate,
          subjectId: subjectId,
        );
      } catch (_) {
        // Offline o error de red: se continúa leyendo el SSoT local SQLite
      }
      final items = await repository.getPendingDayLogs(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
        currentUserId: currentUserId,
      );
      final total = items.fold<double>(0.0, (acc, i) => acc + i.totalHours);
      emit(state.copyWith(
        isLoading: false,
        dayPendingLogs: items,
        totalHoursDay: total,
      ));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  Future<void> loadMonthSummary({
    required int campaignId,
    required String yearMonth,
    required int subjectId,
  }) async {
    emit(state.copyWith(isLoading: true, errorMessage: null));
    try {
      final summary = await repository.loadMonthSummary(
        campaignId: campaignId,
        yearMonth: yearMonth,
        subjectId: subjectId,
      );
      emit(state.copyWith(isLoading: false, monthSummary: summary));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  Future<void> loadAllowedAssets({
    required int projectId,
    required int taskId,
  }) async {
    final vehicles = await repository.getAllowedAssets(
      projectId: projectId,
      taskId: taskId,
      category: AssetCategory.vehicle,
    );
    final implementsList = await repository.getAllowedAssets(
      projectId: projectId,
      taskId: taskId,
      category: AssetCategory.implement,
    );
    emit(state.copyWith(
      allowedVehicles: vehicles,
      allowedImplements: implementsList,
    ));
  }

  Future<void> loadDraftForEdit(
    int localId,
    TaskTypeDto taskType,
    TaskDto task, {
    int? serverId,
  }) async {
    var draft = await repository.loadFullTaskLog(localId);
    if ((draft == null || draft.plots.isEmpty) && serverId != null) {
      try {
        draft = await repository.fetchAndCacheTaskLogDetail(serverId) ?? draft;
      } catch (_) {}
    }
    if (draft == null) return;
    startTaskFlow(taskType, task, draft);
  }

  Future<void> deleteTaskLogOffline({
    required int localId,
    required int campaignId,
    required String workDate,
    required int subjectId,
    required int currentUserId,
  }) async {
    emit(state.copyWith(isSubmitting: true, errorMessage: null));
    try {
      await repository.deleteTaskLogOffline(localId, currentUserId: currentUserId);
      await loadDayPendingLogs(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
        currentUserId: currentUserId,
      );
      emit(state.copyWith(isSubmitting: false));
    } catch (e) {
      emit(state.copyWith(isSubmitting: false, errorMessage: e.toString()));
    }
  }

  void startTaskFlow(TaskTypeDto taskType, TaskDto task, TaskLogDto initialDraft) {
    emit(state.copyWith(
      activeTaskType: taskType,
      activeTask: task,
      plotLayerMode: (taskType.isIrrigation ?? false)
          ? PlotLayerMode.irrigation
          : PlotLayerMode.crop,
      activeSteps: resolveWizardSteps(task),
      draftLog: initialDraft,
      errorMessage: null,
    ));
  }

  Future<void> saveDraftAndRefresh(
    TaskLogDto dto, {
    required int currentUserId,
  }) async {
    emit(state.copyWith(isSubmitting: true, errorMessage: null));
    try {
      await repository.saveTaskLogOffline(dto);
      await loadDayPendingLogs(
        campaignId: dto.campaignId,
        workDate: dto.workDate,
        subjectId: dto.subjectId,
        currentUserId: currentUserId,
      );
      emit(state.copyWith(isSubmitting: false));
    } catch (e) {
      emit(state.copyWith(isSubmitting: false, errorMessage: e.toString()));
    }
  }

  /// Envía a validación y devuelve `true` solo si el servidor confirmó (para mostrar RESUMEN - 9 vs RESUMEN - 10).
  Future<bool> submitDayForValidation({
    required int campaignId,
    required String workDate,
    required int subjectId,
    required int currentUserId,
  }) async {
    emit(state.copyWith(isSubmitting: true, errorMessage: null));
    try {
      final allSynced = await repository.submitDayForValidation(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
      );
      await loadDayPendingLogs(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
        currentUserId: currentUserId,
      );
      emit(state.copyWith(isSubmitting: false));
      return allSynced;
    } catch (e) {
      emit(state.copyWith(isSubmitting: false, errorMessage: e.toString()));
      return false;
    }
  }
}
```

### Alcance de flags secundarios en Fase 5

| Flag en `TaskDto` | Uso en Fase 5 |
| :--- | :--- |
| `requiresVehicle`, `requiresImplement`, `requiresFuel` | Activan `TaskWizardStep.machineryFuel` (`TAREAS - 4`) |
| `isFillings` | Activa `TaskWizardStep.refilling` (`TAREAS - alternativa`) y omite `plotMap` |
| `isTreatment` | Activa `TaskWizardStep.treatment` (hook en Fase 5; UI en Fase 6) y omite `plotMap` |
| `isUnproductive` | Omite `plotMap` (`TAREAS - 8`) |
| `requiresCrew`, `splitByCrews` | En `isFillings` gobierna `crew_daily_id` por origen; fuera de `isFillings` (ej. `101`, `103`) el reparto por cuadrillas se resuelve en Backend/CRM |
| `nextCampaign`, `isExternal`, `generatesDeliveryNote`, `splitByPlots` | Metadatos de imputación/costes en Backend y CRM (en Fase 5 `targetCampaignId`, `providerSubjectId`, `deliveryNoteId` quedan `null`; `splitByPlots` no tiene tareas activas en el catálogo actual) |

---

## 6. Adaptación In-Place de Vistas y Puente Strangler Fig

Todas las pantallas listadas abajo dejan de consumir `SharedService.tasks` (`lib/core/cubits/tasks/`) y pasan a leer el nuevo **`TasksCubit`** (`lib/core/store_cubits/tasks/`) junto con **`MasterCubit`** (`lib/core/store_cubits/master/`):

| Paso / Pantalla | Archivo en `agrogenil-app/lib/screens/` | Store Cubit (`store_cubits/`) | Comportamiento en Fase 5 |
| :--- | :--- | :--- | :--- |
| **Contenedor Wizard** | `pages/impute_task_page.dart` | `TasksCubit` (`activeSteps`, `plotLayerMode`) + `MasterCubit` | Sustituir `SharedService.tasks`, `NeedType` y `tabOrders` fijos por `TasksCubit.resolveWizardSteps(task)` (navegación dinámica `back`/`next`). |
| **1. Calendario (`TAREAS - 1`)** | `components/task-proccess/calendar_tab_one.dart` | `TasksCubit.loadMonthSummary(...)` | Pintar días con horas y color por estado (`DRAFT`/`PENDING_VALIDATION`/`VALIDATED`/`REJECTED`) y total mensual desde Drift. Al elegir día → `loadDayPendingLogs` y pasa a `TASKLIST`. |
| **2. Listado día (`TAREAS - 2`)** | `components/task-proccess/tasks_day_tab_two.dart` | `TasksState.dayPendingLogs`, `totalHoursDay` | Solo muestra `DRAFT` y `REJECTED` (con `plotNames` de cultivo y riego). Acciones: **Añadir** → `TASKSELECTOR`, **Editar** → `loadDraftForEdit(localId)`, **Borrar** (`canDelete`) → `deleteTaskLogOffline(localId)`, **Enviar a validación** → `submitDayForValidation` → `END`. |
| **3. Tipo/Subtarea (`TAREAS - 3`)** | `components/task-proccess/choose_task_tab_three.dart` | `MasterState.taskTypes`, `MasterState.tasks` | Filtrar `tasks` por `taskTypeId`. Si `(task.isTreatment ?? false)`, mostrar aviso controlado (*"Módulo de tratamientos disponible en Fase 6"*) sin avanzar. En el resto, `TasksCubit.startTaskFlow(taskType, task, initialDraft)` y `loadAllowedAssets(...)` si requiere maquinaria. |
| **4. Maquinaria (`TAREAS - 4`)** | `components/task-proccess/need_tackle_step_four.dart` | `TasksState.allowedVehicles`, `allowedImplements` + `MasterState.tanks` | Visible si `requiresVehicle \|\| requiresImplement \|\| requiresFuel`. Filtra vehículo (`VEHICLE`) y apero (`IMPLEMENT`) vía `Assets` + `ProjectAssetTasks`. Combustible (`fuelTankId`, `fuelLiters`) solo si `requiresFuel`. |
| **5. Portes (`TAREAS - alt.`)** | `components/task-proccess/refilling_tab_five.dart` + `unloading_percent_buton_list.dart` | `CrewsDiaryCubit` + `MasterState.cropParcels` + `TasksCubit` | Solo si `task.isFillings`. Botones `%` `{25, 50, 75, 100}`, suma $\le 100\%$, pareja única `(crewDailyId, layerParcelCropId)`, guarda `recordedAt` en cada `TaskLogPlotDto`. Sin campo de kg. |
| **6. Horas (`TAREAS - 6/7`)** | `components/task-proccess/register_time_step_six.dart` | `TasksState.draftLog` (`regularHours`, `extraHours`) | Horas normales y extra. Si es último paso (`isUnproductive` o `isFillings`): guardado incremental `saveDraftAndRefresh` con **Terminar** / **Seleccionar otra tarea**. Si no, avanza a `PLOT`. |
| **7. Mapa (`TAREAS - 8`)** | `components/task-proccess/choose_plot_step_seven.dart` + `components/maps/plots_maps_component.dart` | `TasksState.plotLayerMode` + `MasterState.cropParcels` / `layerParcelIrrigations` | Solo si `!isUnproductive && !isFillings && !isTreatment`. `PlotLayerMode.crop` pinta `cropParcels` (`layerParcelCropId`); `PlotLayerMode.irrigation` pinta `layerParcelIrrigations` (`layerParcelIrrigationId`, `layerParcelCropId = null`). Al confirmar → `saveDraftAndRefresh`. |
| **8. Cierre (`RESUMEN - 9/10`)** | `components/task-proccess/all_ok_step_eight_tab.dart` | `TasksCubit.submitDayForValidation` (`bool allSynced`) | Muestra `RESUMEN - 9` **solo** si `allSynced == true` (confirmado por servidor); si es `false`, muestra `RESUMEN - 10` (*Cerrar* / *Volver a enviar*) manteniendo los partes visibles en `TAREAS - 2`. |
| **Encargado** | `pages/manager/manager_worker_diary_screen.dart` | `TasksCubit` + `MasterState.workers` | Reutiliza el nuevo `TasksCubit` pasando el `subjectId` del operario seleccionado (`currentUserId` sigue siendo el del encargado para respetar la regla de autoría en borrado). |
| **Tratamientos (`TRA-01..07`)** | *(Diferido a Fase 6)* | Depende de `RecipesCubit` + `WarehousesCubit` (`store_cubits/`) | Tablas Drift, DTOs y hook `TaskWizardStep.treatment` listos en Fase 5; bloqueo informativo en `TAREAS - 3` hasta conectar UI en Fase 6 usando `Assets.capacityLiters`. |

**Retirada a `app-2025/`:** Cuando `lib/core/cubits/tasks/` (`LegacyTasksCubit`) y los servicios legacy de partes (`worker_diary_services.dart`, etc.) queden con **0 referencias** en `lib/`, trasladarlos a `app-2025/lib/core/cubits/tasks/` y `app-2025/lib/services/`, retirándolos de `lib/core/cubits.dart`.

---

## 7. Criterio de Verificación

- [ ] **Tarea 0 (Delta Fase 4):** `TaskTypeDto.isIrrigation`, `TaskTypes.isIrrigation` y migración `if (from < 9)` con `schemaVersion => 9` en `AppDatabase`.
- [ ] **4 tablas Drift:** `TaskLogs` (`id` autoincremental + `serverId` nullable), `TaskLogPlots` (con `recordedAt`), `TaskLogTreatments` y `TaskLogTreatmentProducts` registradas en `AppDatabase` (`schemaVersion => 9`).
- [ ] **Strangler Fig Cubits:** Nuevo `TasksCubit` en `lib/core/store_cubits/tasks/` exportado en `store_cubits.dart`, coexistiendo con `LegacyTasksCubit` y retirando a `app-2025/` cuando quede sin referencias.
- [ ] **Sync Outbox:** `TasksRepository` coalesciendo mutaciones pendientes, invocando `SyncEngine.enqueueMutation` con `endpoint` + `method` y `TasksSyncHandler.prepare()`/`onSuccess()` conciliando `serverId`, `rowVersion` y `syncStatus` sin mutar PK local.
- [ ] **Blindaje `SyncEngine`:** `SyncEntityHandler` + `PreparedSyncRequest` operativos; los tests existentes de Fase 3 (`CrewsSyncHandler` / `SyncEngine`) pasan sin cambios y 1 test de cola mixta (`daily` + `task_log` + `task_log_delete`) verifica aislamiento independiente de `scopeKey` ante `409`/error.
- [ ] **Hidratación y Autoría:** `syncPendingFromServer`, `fetchAndCacheTaskLogDetail` y `deleteTaskLogOffline` validando `createdByUserId` + estado `DRAFT`/`REJECTED` + `DELETE /api/app/task-logs/{id}`.
- [ ] **Wizard completo (8 tabs):** Variantes `A` maquinaria, `B` `is_fillings` (`{25,50,75,100}` + `recordedAt` por línea), `C` `is_treatment` (hook + tests unitarios en Fase 5; UI en Fase 6), `D` manual (`Horas → Mapa` 1 parcela), `E` improductiva y `G6` con `PlotLayerMode.irrigation` operativas 100% offline, junto con `loadMonthSummary`, `loadDraftForEdit` y activos filtrados por `(project_id, task_id, category)`.


---

## 8. Mocks Temporales de Endpoints `/api/app/task-logs*` (`mock_definitions.dart`)

> **Alcance:** Los endpoints de maestros y sincronización (`/api/app/sync/bootstrap`, `/api/app/sync/delta`, `/api/app/sync/catalogs`) **ya existen en `api_2026`** y no requieren mocks. Únicamente se añaden estas entradas en `mockDefinitions` dentro de `lib/core/network/mock_definitions.dart` hasta que Backend implemente `/api/app/task-logs*` (y se retiran en Fase 7).
> **Nota sobre `SyncEngine`:** Por diseño de seguridad, `SyncEngine._dispatchPending()` rechaza cualquier `response.isMock == true` con `MOCK_RESPONSE_NOT_SYNCED` para no borrar ítems del Outbox sin confirmación real. Por tanto, los mocks de `POST`/`DELETE` sirven para probar `ApiClient`/UI y el flujo completo de `onSuccess()` se verifica en tests unitarios con `ApiClient` stubbeado (`isMock: false`).
> **Orden obligatorio:** Registrar `ApiEndpoints.taskLogsPending` **antes** que `ApiEndpoints.taskLogDetail` para que `/pending` no sea capturado por `{id}`.

```dart
  // --- Fase 5: Mocks temporales /api/app/task-logs* ---
  MockEntry(
    method: 'POST',
    module: ApiMockModule.workerDiaries,
    endpointTemplate: ApiEndpoints.taskLogsUpsert,
    handler: (ctx) {
      final body = ctx.body is Map ? ctx.body as Map : const <String, dynamic>{};
      final notes = body['notes'] as String?;
      if (notes == '__MOCK_409__') {
        return const MockReply(
          statusCode: 409,
          error: true,
          message: 'ROW_VERSION_CONFLICT',
        );
      }
      if (notes == '__MOCK_503__') {
        return const MockReply(
          statusCode: 503,
          error: true,
          message: 'SERVICE_UNAVAILABLE',
        );
      }
      final currentVersion = (body['row_version'] as num?)?.toInt() ?? 1;
      return {
        'id': (body['id'] as int?) ?? 901,
        'client_uuid': body['client_uuid'] ?? '550e8400-e29b-41d4-a716-446655440000',
        'row_version': currentVersion + 1,
        'status': body['status'] ?? 'DRAFT',
      };
    },
  ),
  MockEntry(
    method: 'GET',
    module: ApiMockModule.workerDiaries,
    endpointTemplate: ApiEndpoints.taskLogsPending,
    handler: (ctx) => {
      'work_date': ctx.queryParameters['work_date'] ?? '2026-08-17',
      'total_hours_day': 11.0,
      'items': [
        {
          'id': 901,
          'client_uuid': '550e8400-e29b-41d4-a716-446655440001',
          'task_id': 102,
          'task_type_name': 'G1. Recolección',
          'task_concept': '102. MAQ. VIBRO/BUGGY/COSECHADORA',
          'plot_names': ['Parcela A'],
          'regular_hours': 4.0,
          'extra_hours': 0.0,
          'total_hours': 4.0,
          'status': 'DRAFT',
          'created_by_user_id': 42,
          'notes': null,
          'can_delete': true,
          'row_version': 1,
        },
        {
          'id': 902,
          'client_uuid': '550e8400-e29b-41d4-a716-446655440002',
          'task_id': 201,
          'task_type_name': 'G2. Poda y Desvareto',
          'task_concept': '201. PODA MANUAL',
          'plot_names': ['Parcela B'],
          'regular_hours': 3.5,
          'extra_hours': 1.5,
          'total_hours': 5.0,
          'status': 'REJECTED',
          'created_by_user_id': 42,
          'notes': 'Revisar horas extra',
          'can_delete': true,
          'row_version': 2,
        },
        {
          'id': 903,
          'client_uuid': '550e8400-e29b-41d4-a716-446655440003',
          'task_id': 601,
          'task_type_name': 'G6. Riego',
          'task_concept': '601. RIEGO',
          'plot_names': ['Sector Riego 1'],
          'regular_hours': 2.0,
          'extra_hours': 0.0,
          'total_hours': 2.0,
          'status': 'DRAFT',
          'created_by_user_id': 42,
          'notes': null,
          'can_delete': true,
          'row_version': 1,
        },
      ],
    },
  ),
  MockEntry(
    method: 'GET',
    module: ApiMockModule.workerDiaries,
    endpointTemplate: ApiEndpoints.taskLogDetail,
    handler: (ctx) {
      final id = int.tryParse(ctx.routeParams['id'] ?? '') ?? 904;
      return {
        'id': id,
        'client_uuid': '550e8400-e29b-41d4-a716-446655440004',
        'row_version': 1,
        'campaign_id': 3,
        'target_campaign_id': null,
        'work_date': '2026-08-17',
        'subject_id': 42,
        'contract_id': 15,
        'task_id': 104,
        'provider_subject_id': null,
        'delivery_note_id': null,
        'vehicle_asset_id': 4,
        'implement_asset_id': 1,
        'fuel_tank_id': null,
        'fuel_liters': null,
        'regular_hours': 2.5,
        'extra_hours': 0.0,
        'measured_quantity': null,
        'measured_unit': null,
        'lot_uuid': '770e8400-e29b-41d4-a716-446655440099',
        'recorded_at': '2026-08-17T10:30:00Z',
        'status': 'DRAFT',
        'created_by_user_id': 42,
        'notes': 'Porte a tolva',
        'plots': [
          {
            'id': 1,
            'client_uuid': '550e8400-e29b-41d4-a716-446655440011',
            'layer_parcel_crop_id': 18,
            'layer_parcel_crop_name': 'Parcela A',
            'layer_parcel_irrigation_id': null,
            'crew_daily_id': 7,
            'crew_name': 'AL1/RAFAEL',
            'worked_area_ha': null,
            'allocated_percentage': 50.0,
            'recorded_at': '2026-08-17T09:45:00Z',
          },
          {
            'id': 2,
            'client_uuid': '550e8400-e29b-41d4-a716-446655440012',
            'layer_parcel_crop_id': 22,
            'layer_parcel_crop_name': 'Parcela B',
            'layer_parcel_irrigation_id': null,
            'crew_daily_id': 9,
            'crew_name': 'AL2/ANTONIO',
            'worked_area_ha': null,
            'allocated_percentage': 50.0,
            'recorded_at': '2026-08-17T10:30:00Z',
          },
        ],
        'treatment': null,
      };
    },
  ),
  MockEntry(
    method: 'DELETE',
    module: ApiMockModule.workerDiaries,
    endpointTemplate: ApiEndpoints.taskLogDetail,
    handler: (ctx) {
      final id = int.tryParse(ctx.routeParams['id'] ?? '') ?? 901;
      return {'deleted': true, 'id': id};
    },
  ),
```
