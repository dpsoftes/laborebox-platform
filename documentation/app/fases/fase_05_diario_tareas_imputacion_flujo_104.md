# Fase 5: Diario de Tareas, Imputación (`task_logs*`), Tratamientos y Flujo `is_fillings`

**Objetivo:** Migrar la imputación de tareas diarias en campo (`impute_task_page.dart`, `refilling_tab_five.dart` y pantallas de tratamiento) a arquitectura **Offline-First** con Drift (SQLite) como SSoT, cola `SyncOutboxTable` (`client_uuid` + `row_version`), y `TasksCubit` en `lib/core/store_cubits/tasks/`, eliminando las llamadas directas a `/api/worker-diaries/*` y conectando con los contratos reales de `api_2026`.

> **Requisito previo:** [Fase 4.2: `MasterCubit` y Vistas](fase_04_2_master_cubit_y_vistas.md)
> **Referencia de contrato:** [`swagger_es.yml`](../../contratos/swagger_es.yml) · [`database_schema.dbml`](../../contratos/database_schema.dbml) · [`clickup-publish-task-logs.md`](../../backend/tasks/clickup-publish-task-logs.md) · [`propuesta_refactor_is_fillings_crm_app.md`](../tasks/propuesta_refactor_is_fillings_crm_app.md)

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
      );

  Map<String, dynamic> toJson() => {
        'client_uuid': clientUuid,
        'layer_parcel_crop_id': layerParcelCropId,
        'layer_parcel_irrigation_id': layerParcelIrrigationId,
        'crew_daily_id': crewDailyId,
        'worked_area_ha': workedAreaHa,
        'allocated_percentage': allocatedPercentage,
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
  final String clientUuid;
  final int taskId;
  final String taskTypeName;
  final String taskConcept;
  final List<String> plotNames;
  final double regularHours;
  final double extraHours;
  final double totalHours;
  final TaskLogStatus status;
  final String? notes;
  final bool canDelete;
  final int rowVersion;

  const TaskLogPendingItemDto({
    required this.id,
    required this.clientUuid,
    required this.taskId,
    required this.taskTypeName,
    required this.taskConcept,
    this.plotNames = const [],
    required this.regularHours,
    required this.extraHours,
    required this.totalHours,
    required this.status,
    this.notes,
    this.canDelete = false,
    required this.rowVersion,
  });

  factory TaskLogPendingItemDto.fromJson(Map<String, dynamic> json) =>
      TaskLogPendingItemDto(
        id: json['id'] as int,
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
        notes: json['notes'] as String?,
        canDelete: json['can_delete'] as bool? ?? false,
        rowVersion: json['row_version'] as int? ?? 1,
      );
}
```

---

## 3. Tablas Drift SSoT (`lib/core/database/tables/task_logs_tables.dart`)

> En `app_database.dart`, añadir las 4 tablas y subir `schemaVersion => 8` con `if (from < 8)` creando estas tablas.

```dart
import 'package:drift/drift.dart';

@TableIndex(name: 'idx_tl_campaign_date', columns: {#campaignId, #workDate})
@TableIndex(name: 'idx_tl_subject_date', columns: {#subjectId, #workDate})
@TableIndex(name: 'idx_tl_status', columns: {#status})
class TaskLogs extends Table {
  IntColumn get id => integer()(); // Negativo en alta offline, positivo tras sync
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
  TextColumn get notes => text().nullable()();
  IntColumn get rowVersion => integer().withDefault(const Constant(1))();

  @override
  Set<Column> get primaryKey => {id};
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
import '../models/tasks/task_log_dto.dart';
import '../models/tasks/task_log_enums.dart';
import '../sync/sync_engine.dart';

class TasksRepository {
  final AppDatabase db;
  final SyncEngine syncEngine;

  TasksRepository({required this.db, required this.syncEngine});

  /// Guarda/actualiza en SQLite (SSoT) y encola mutación idempotente en Outbox.
  Future<int> saveTaskLogOffline(TaskLogDto dto) async {
    return db.transaction(() async {
      final existing = await (db.select(db.taskLogs)
            ..where((t) => t.clientUuid.equals(dto.clientUuid)))
          .getSingleOrNull();

      final localId = existing?.id ??
          dto.id ??
          -(DateTime.now().microsecondsSinceEpoch & 0x7FFFFFFF);

      await db.into(db.taskLogs).insertOnConflictUpdate(
            TaskLogsCompanion.insert(
              id: Value(localId),
              clientUuid: dto.clientUuid,
              campaignId: dto.campaignId,
              targetCampaignId: Value(dto.targetCampaignId),
              workDate: dto.workDate,
              subjectId: dto.subjectId,
              contractId: Value(dto.contractId),
              taskId: dto.taskId,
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
              status: Value(dto.status.apiValue),
              notes: Value(dto.notes),
              rowVersion: Value(existing?.rowVersion ?? dto.rowVersion),
            ),
          );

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

      await syncEngine.enqueueMutation(
        entityType: 'task_log',
        entityLocalId: localId,
        clientUuid: dto.clientUuid,
        scopeKey: '${dto.campaignId}:${dto.workDate}',
        payload: dto.toUpsertJson(),
      );

      return localId;
    });
  }

  /// Lee partes DRAFT / REJECTED del día desde SQLite (SSoT para TAREAS - 2).
  Future<List<TaskLogPendingItemDto>> getPendingDayLogs({
    required int campaignId,
    required String workDate,
    required int subjectId,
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
      final typeRow = taskRow == null
          ? null
          : await (db.select(db.taskTypes)
                ..where((tt) => tt.id.equals(taskRow.taskTypeId)))
              .getSingleOrNull();
      final plots = await (db.select(db.taskLogPlots)
            ..where((p) => p.taskLogId.equals(l.id)))
          .get();
      final cropIds = plots.map((p) => p.layerParcelCropId).whereType<int>().toList();
      final plotRows = cropIds.isEmpty
          ? <CropParcel>[]
          : await (db.select(db.cropParcels)..where((c) => c.id.isIn(cropIds))).get();

      items.add(TaskLogPendingItemDto(
        id: l.id,
        clientUuid: l.clientUuid,
        taskId: l.taskId,
        taskTypeName: typeRow?.name ?? '',
        taskConcept: taskRow?.concept ?? '',
        plotNames: plotRows.map((p) => p.name).toList(),
        regularHours: l.regularHours,
        extraHours: l.extraHours,
        totalHours: l.regularHours + l.extraHours,
        status: TaskLogStatus.fromApi(l.status),
        notes: l.notes,
        canDelete: l.status != 'VALIDATED',
        rowVersion: l.rowVersion,
      ));
    }
    return items;
  }

  /// Marca todos los borradores del día como PENDING_VALIDATION y encola envío.
  Future<void> submitDayForValidation({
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
      final updated = TaskLogDto(
        id: fullDto.id,
        clientUuid: fullDto.clientUuid,
        rowVersion: fullDto.rowVersion,
        campaignId: fullDto.campaignId,
        targetCampaignId: fullDto.targetCampaignId,
        workDate: fullDto.workDate,
        subjectId: fullDto.subjectId,
        contractId: fullDto.contractId,
        taskId: fullDto.taskId,
        providerSubjectId: fullDto.providerSubjectId,
        deliveryNoteId: fullDto.deliveryNoteId,
        vehicleAssetId: fullDto.vehicleAssetId,
        implementAssetId: fullDto.implementAssetId,
        fuelTankId: fullDto.fuelTankId,
        fuelLiters: fullDto.fuelLiters,
        regularHours: fullDto.regularHours,
        extraHours: fullDto.extraHours,
        measuredQuantity: fullDto.measuredQuantity,
        measuredUnit: fullDto.measuredUnit,
        lotUuid: fullDto.lotUuid,
        recordedAt: fullDto.recordedAt,
        status: TaskLogStatus.pendingValidation,
        notes: fullDto.notes,
        plots: fullDto.plots,
        treatment: fullDto.treatment,
      );
      await saveTaskLogOffline(updated);
    }
  }

  Future<TaskLogDto?> loadFullTaskLog(int taskLogId) async {
    final l = await (db.select(db.taskLogs)..where((t) => t.id.equals(taskLogId)))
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
      id: l.id,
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
import 'package:drift/drift.dart';
import '../database/app_database.dart';
import '../network/api_endpoints.dart';
import '../network/http_client.dart';

class TasksSyncHandler {
  final AppDatabase db;
  final ApiClient api;

  TasksSyncHandler({required this.db, required this.api});

  Future<void> dispatchTaskLog(Map<String, dynamic> payload) async {
    final res = await api.post<Map<String, dynamic>>(
      ApiEndpoints.taskLogsUpsert,
      data: payload,
    );
    final data = res.data;
    if (data == null) return;

    final serverId = data['id'] as int?;
    final serverRowVersion = data['row_version'] as int?;
    final clientUuid = data['client_uuid'] as String?;
    if (serverId == null || clientUuid == null) return;

    // Conciliar ID negativo temporal -> ID canónico del servidor
    await db.transaction(() async {
      final local = await (db.select(db.taskLogs)
            ..where((t) => t.clientUuid.equals(clientUuid)))
          .getSingleOrNull();
      if (local == null) return;
      if (local.id != serverId) {
        await (db.update(db.taskLogPlots)
              ..where((p) => p.taskLogId.equals(local.id)))
            .write(TaskLogPlotsCompanion(taskLogId: Value(serverId)));
        await (db.update(db.taskLogTreatments)
              ..where((tr) => tr.taskLogId.equals(local.id)))
            .write(TaskLogTreatmentsCompanion(taskLogId: Value(serverId)));
        await (db.update(db.taskLogs)
              ..where((t) => t.clientUuid.equals(clientUuid)))
            .write(TaskLogsCompanion(
              id: Value(serverId),
              rowVersion: Value(serverRowVersion ?? local.rowVersion),
            ));
      } else if (serverRowVersion != null) {
        await (db.update(db.taskLogs)
              ..where((t) => t.id.equals(serverId)))
            .write(TaskLogsCompanion(rowVersion: Value(serverRowVersion)));
      }
    });
  }
}
```

---

## 5. `TasksCubit` y Puente Dinámico (`lib/core/store_cubits/tasks/`)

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

class TasksState {
  final bool isLoading;
  final bool isSubmitting;
  final String selectedDate;
  final List<TaskLogPendingItemDto> dayPendingLogs;
  final double totalHoursDay;
  final TaskDto? activeTask;
  final List<TaskWizardStep> activeSteps;
  final TaskLogDto? draftLog;
  final String? errorMessage;

  const TasksState({
    this.isLoading = false,
    this.isSubmitting = false,
    this.selectedDate = '',
    this.dayPendingLogs = const [],
    this.totalHoursDay = 0.0,
    this.activeTask,
    this.activeSteps = const [],
    this.draftLog,
    this.errorMessage,
  });

  TasksState copyWith({
    bool? isLoading,
    bool? isSubmitting,
    String? selectedDate,
    List<TaskLogPendingItemDto>? dayPendingLogs,
    double? totalHoursDay,
    TaskDto? activeTask,
    List<TaskWizardStep>? activeSteps,
    TaskLogDto? draftLog,
    String? errorMessage,
  }) {
    return TasksState(
      isLoading: isLoading ?? this.isLoading,
      isSubmitting: isSubmitting ?? this.isSubmitting,
      selectedDate: selectedDate ?? this.selectedDate,
      dayPendingLogs: dayPendingLogs ?? this.dayPendingLogs,
      totalHoursDay: totalHoursDay ?? this.totalHoursDay,
      activeTask: activeTask ?? this.activeTask,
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

  /// Calcula dinámicamente los pasos del wizard según los booleanos de TaskDto.
  static List<TaskWizardStep> resolveWizardSteps(TaskDto task) {
    final steps = <TaskWizardStep>[];
    if (task.requiresVehicle || task.requiresImplement || task.requiresFuel) {
      steps.add(TaskWizardStep.machineryFuel);
    }
    if (task.isFillings) {
      steps.add(TaskWizardStep.refilling);
    }
    if (task.isTreatment) {
      steps.add(TaskWizardStep.treatment);
    }
    steps.add(TaskWizardStep.hours);
    if (!task.isUnproductive && !task.isFillings) {
      steps.add(TaskWizardStep.plotMap);
    }
    return steps;
  }

  Future<void> loadDayPendingLogs({
    required int campaignId,
    required String workDate,
    required int subjectId,
  }) async {
    emit(state.copyWith(isLoading: true, selectedDate: workDate, errorMessage: null));
    try {
      final items = await repository.getPendingDayLogs(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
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

  void startTaskFlow(TaskDto task, TaskLogDto initialDraft) {
    emit(state.copyWith(
      activeTask: task,
      activeSteps: resolveWizardSteps(task),
      draftLog: initialDraft,
      errorMessage: null,
    ));
  }

  Future<void> saveDraftAndRefresh(TaskLogDto dto) async {
    emit(state.copyWith(isSubmitting: true, errorMessage: null));
    try {
      await repository.saveTaskLogOffline(dto);
      await loadDayPendingLogs(
        campaignId: dto.campaignId,
        workDate: dto.workDate,
        subjectId: dto.subjectId,
      );
      emit(state.copyWith(isSubmitting: false));
    } catch (e) {
      emit(state.copyWith(isSubmitting: false, errorMessage: e.toString()));
    }
  }

  Future<void> submitDayForValidation({
    required int campaignId,
    required String workDate,
    required int subjectId,
  }) async {
    emit(state.copyWith(isSubmitting: true, errorMessage: null));
    try {
      await repository.submitDayForValidation(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
      );
      await loadDayPendingLogs(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
      );
      emit(state.copyWith(isSubmitting: false));
    } catch (e) {
      emit(state.copyWith(isSubmitting: false, errorMessage: e.toString()));
    }
  }
}
```

---

## 6. Adaptación In-Place de Vistas y Puente Strangler Fig

- `lib/screens/pages/impute_task_page.dart`: sustituir `NeedType` legacy por `TasksCubit.resolveWizardSteps(task)` (`isFillings` → `RefillingTab`, `isTreatment` → subflujo tratamiento + salto final a horas, `!isUnproductive && !isFillings` → mapa de parcelas).
- `lib/screens/components/task-proccess/refilling_tab_five.dart`: validar porcentaje `{25, 50, 75, 100}`, suma $\le 100\%$, no repetir pareja `(crewDailyId, layerParcelCropId)` y guardar `recordedAt` del dispositivo.
- `lib/screens/pages/manager/manager_worker_diary_screen.dart`: conectar con `TasksCubit` pasando el `subjectId` del operario seleccionado.
- Trasladar a `app-2025/lib/services/` los servicios legacy de partes (`worker_diary_services.dart`, etc.) cuando queden con 0 referencias en `lib/`.

---

## 7. Criterio de Verificación

- [ ] 4 tablas Drift (`TaskLogs`, `TaskLogPlots`, `TaskLogTreatments`, `TaskLogTreatmentProducts`) registradas en `AppDatabase` (`schemaVersion => 8`).
- [ ] `TasksRepository` + `TasksSyncHandler` despachando `POST /api/app/task-logs` vía `SyncOutboxTable` con `Idempotency-Key` y resolución de ID negativo temporal.
- [ ] Variantes dinámicas (`A` maquinaria, `B` `is_fillings`, `C` `is_treatment` + salto a horas, `D` manual, `E` improductiva) operativas 100% offline.
