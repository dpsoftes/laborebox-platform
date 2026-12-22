# Fase 5.1: Contratos API, Enums/DTOs y Mocks Temporales

> **Anterior:** [5.0 Delta y Blindaje SyncEngine](./5_0_delta_fase4_y_blindaje_sync_engine.md) | [Índice](./00_indice.md) | **Siguiente:** [5.2 Persistencia Drift SQLite v9](./5_2_persistencia_drift_sqlite_v9.md)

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

---

> **Anterior:** [5.0 Delta y Blindaje SyncEngine](./5_0_delta_fase4_y_blindaje_sync_engine.md) | [Índice](./00_indice.md) | **Siguiente:** [5.2 Persistencia Drift SQLite v9](./5_2_persistencia_drift_sqlite_v9.md)
