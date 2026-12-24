# Fase 6.1: Contratos API, Enums/DTOs Inmutables y Mocks Temporales

> **Anterior:** [6.0 Delta Maestros y Sync](./6_0_delta_fase5_y_sync_bootstrap.md) | [Índice](./00_indice.md) | **Siguiente:** [6.2 Persistencia Drift v11](./6_2_persistencia_drift_sqlite_v11.md)

---

## 1. Endpoints Reales (`lib/core/network/api_endpoints.dart`)

Añadir las 4 constantes correspondientes a `A1`–`A4` de `swagger_es.yml` (manteniendo `uploadFile = '/api/files/upload'` y `fileRead = '/api/files/{id}'` ya existentes):

```dart
  static const crewsDailyCalendar =
      '/api/projects/{projectId}/crews/daily/calendar';
  static const crewsDailyByDate =
      '/api/projects/{projectId}/crews/daily/by-date/{date}';
  static const crewDailyBatches =
      '/api/projects/{projectId}/crews/daily/{crewDailyId}/batches';
  static const crewDailyBatchDetail =
      '/api/projects/{projectId}/crews/daily/{crewDailyId}/batches/{batchUuid}';
```

- `GET /api/projects/{projectId}/crews/daily/calendar?month=YYYY-MM` — Estado agregado por día del mes (`RED | ORANGE | GREEN | VALIDATED`).
- `GET /api/projects/{projectId}/crews/daily/by-date/{date}` — Cuadrillas con pase de lista ese día, saldos pendientes al vuelo y bloques creados.
- `GET /api/projects/{projectId}/crews/daily/{crewDailyId}/batches` — Listado de bloques de una jornada de cuadrilla.
- `GET /api/projects/{projectId}/crews/daily/{crewDailyId}/batches/{batchUuid}` — Detalle completo del bloque con sus `task_logs[]` planos.
- `POST /api/projects/{projectId}/crews/daily/{crewDailyId}/batches` — Creación atómica e idempotente (`closure_batch_uuid`).
- `PUT /api/projects/{projectId}/crews/daily/{crewDailyId}/batches/{batchUuid}` — Actualización en estado `DRAFT` o `REJECTED` (requiere `row_version`).
- `DELETE /api/projects/{projectId}/crews/daily/{crewDailyId}/batches/{batchUuid}?row_version=<int>` — Eliminación autorizada únicamente en estado `DRAFT` o `REJECTED`.

Todos los endpoints usan el wrapper estándar `{ "error": bool, "message": String?, "data": ... }` a través de `ApiClient`.

---

## 2. Enums por Contexto

### 2.1. `lib/core/models/tasks/task_log_enums.dart`

Añadir `TaskLogBillingSource` siguiendo el mismo patrón estricto de `TaskLogStatus` (sin fallbacks silenciosos). Reutilizar `TaskLogStatus` (`DRAFT`, `PENDING_VALIDATION`, `VALIDATED`, `REJECTED`) y `TaskLogSyncStatus` ya existentes en este archivo:

```dart
enum TaskLogBillingSource {
  ownWorker('OWN_WORKER'),
  ettWorker('ETT_WORKER'),
  externalMachinery('EXTERNAL_MACHINERY');

  final String apiValue;
  const TaskLogBillingSource(this.apiValue);

  static TaskLogBillingSource fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ??
      (throw FormatException('Invalid TaskLogBillingSource: $v'));
}
```

### 2.2. `lib/core/models/crews/crew_diary_enums.dart`

Enums propios del contexto de **Diario de Cuadrillas**:

```dart
enum CrewCalendarDayStatus {
  red('RED'),
  orange('ORANGE'),
  green('GREEN'),
  validated('VALIDATED');

  final String apiValue;
  const CrewCalendarDayStatus(this.apiValue);

  static CrewCalendarDayStatus fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ??
      (throw FormatException('Invalid CrewCalendarDayStatus: $v'));
}

enum CrewDayCompletionStatus {
  unstarted('UNSTARTED'),
  partial('PARTIAL'),
  complete('COMPLETE'),
  validated('VALIDATED');

  final String apiValue;
  const CrewDayCompletionStatus(this.apiValue);

  static CrewDayCompletionStatus fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ??
      (throw FormatException('Invalid CrewDayCompletionStatus: $v'));
}
```

---

## 3. DTOs Inmutables (`lib/core/models/crews/`)

Todos los DTOs usan tipado fuerte (`Map<String, Object?>`, `List<Object?>`, **cero `dynamic`**), constructores `const`, `fromJson(Map<String, Object?>)` y `toJson()` alineados 1:1 con `swagger_es.yml`.

### 3.1. `crew_diary_calendar_dto.dart` (`CrewDailyCalendarItemDto`)

```dart
import 'crew_diary_enums.dart';

class CrewDailyCalendarItemDto {
  final String date; // YYYY-MM-DD
  final CrewCalendarDayStatus status;
  final int crewsCount;

  const CrewDailyCalendarItemDto({
    required this.date,
    required this.status,
    required this.crewsCount,
  });

  factory CrewDailyCalendarItemDto.fromJson(Map<String, Object?> json) =>
      CrewDailyCalendarItemDto(
        date: json['date'] as String,
        status: CrewCalendarDayStatus.fromApi(json['status'] as String?),
        crewsCount: json['crews_count'] as int? ?? 0,
      );

  Map<String, Object?> toJson() => {
    'date': date,
    'status': status.apiValue,
    'crews_count': crewsCount,
  };
}
```

### 3.2. `crew_daily_batch_summary_dto.dart` (`CrewDailyBatchSummaryDto`)

DTO de bloque resumido para `GET .../batches` y `batches[]` en `by-date/{date}` (con `rejectionReason` opcional alineado con ClickUp 3.3 y SQLite local):

```dart
import '../tasks/task_log_enums.dart';

class CrewDailyBatchSummaryDto {
  final String closureBatchUuid;
  final int campaignId;
  final int layerParcelCropId;
  final String parcelName;
  final TaskLogStatus status;
  final String? rejectionReason;
  final int rowVersion;
  final int? treesCount;
  final double? workedAreaHa;

  const CrewDailyBatchSummaryDto({
    required this.closureBatchUuid,
    required this.campaignId,
    required this.layerParcelCropId,
    required this.parcelName,
    required this.status,
    this.rejectionReason,
    required this.rowVersion,
    this.treesCount,
    this.workedAreaHa,
  });

  factory CrewDailyBatchSummaryDto.fromJson(Map<String, Object?> json) =>
      CrewDailyBatchSummaryDto(
        closureBatchUuid: json['closure_batch_uuid'] as String,
        campaignId: json['campaign_id'] as int,
        layerParcelCropId: json['layer_parcel_crop_id'] as int,
        parcelName: json['parcel_name'] as String? ?? '',
        status: TaskLogStatus.fromApi(json['status'] as String?),
        rejectionReason: json['rejection_reason'] as String?,
        rowVersion: json['row_version'] as int? ?? 1,
        treesCount: json['trees_count'] as int?,
        workedAreaHa: (json['worked_area_ha'] as num?)?.toDouble(),
      );

  Map<String, Object?> toJson() => {
    'closure_batch_uuid': closureBatchUuid,
    'campaign_id': campaignId,
    'layer_parcel_crop_id': layerParcelCropId,
    'parcel_name': parcelName,
    'status': status.apiValue,
    'rejection_reason': rejectionReason,
    'row_version': rowVersion,
    'trees_count': treesCount,
    'worked_area_ha': workedAreaHa,
  };
}
```

### 3.3. `crew_diary_day_summary_dto.dart` (`CrewDailyByDateItemDto`)

```dart
import 'crew_daily_batch_summary_dto.dart';
import 'crew_diary_enums.dart';

class PendingEventualWorkerDto {
  final int subjectId;
  final String fullName;
  final double pendingHours;

  const PendingEventualWorkerDto({
    required this.subjectId,
    required this.fullName,
    required this.pendingHours,
  });

  factory PendingEventualWorkerDto.fromJson(Map<String, Object?> json) =>
      PendingEventualWorkerDto(
        subjectId: json['subject_id'] as int,
        fullName: json['full_name'] as String? ?? '',
        pendingHours: (json['pending_hours'] as num?)?.toDouble() ?? 0.0,
      );

  Map<String, Object?> toJson() => {
    'subject_id': subjectId,
    'full_name': fullName,
    'pending_hours': pendingHours,
  };
}

class PendingEttProviderDto {
  final int providerSubjectId;
  final String providerName;
  final int rollCallWorkersCount;
  final double pendingHours;

  const PendingEttProviderDto({
    required this.providerSubjectId,
    required this.providerName,
    required this.rollCallWorkersCount,
    required this.pendingHours,
  });

  factory PendingEttProviderDto.fromJson(Map<String, Object?> json) =>
      PendingEttProviderDto(
        providerSubjectId: json['provider_subject_id'] as int,
        providerName: json['provider_name'] as String? ?? '',
        rollCallWorkersCount: json['roll_call_workers_count'] as int? ?? 0,
        pendingHours: (json['pending_hours'] as num?)?.toDouble() ?? 0.0,
      );

  Map<String, Object?> toJson() => {
    'provider_subject_id': providerSubjectId,
    'provider_name': providerName,
    'roll_call_workers_count': rollCallWorkersCount,
    'pending_hours': pendingHours,
  };
}

class CrewDailyByDateItemDto {
  final int crewDailyId;
  final int? crewDailyLocalId; // Solo local (SQLite); no forma parte del contrato API
  final int crewId;
  final String crewCode;
  final String crewName;
  final int workersCount;
  final CrewDayCompletionStatus completionStatus;
  final List<PendingEventualWorkerDto> pendingEventuals;
  final List<PendingEttProviderDto> pendingEtt;
  final List<CrewDailyBatchSummaryDto> batches;

  const CrewDailyByDateItemDto({
    required this.crewDailyId,
    this.crewDailyLocalId,
    required this.crewId,
    required this.crewCode,
    required this.crewName,
    required this.workersCount,
    required this.completionStatus,
    this.pendingEventuals = const [],
    this.pendingEtt = const [],
    this.batches = const [],
  });

  factory CrewDailyByDateItemDto.fromJson(Map<String, Object?> json) =>
      CrewDailyByDateItemDto(
        crewDailyId: json['crew_daily_id'] as int,
        crewId: json['crew_id'] as int,
        crewCode: json['crew_code'] as String? ?? '',
        crewName: json['crew_name'] as String? ?? '',
        workersCount: json['workers_count'] as int? ?? 0,
        completionStatus: CrewDayCompletionStatus.fromApi(
          json['completion_status'] as String?,
        ),
        pendingEventuals:
            (json['pending_eventuals'] as List<Object?>? ?? const [])
                .map(
                  (e) => PendingEventualWorkerDto.fromJson(
                    Map<String, Object?>.from(e! as Map),
                  ),
                )
                .toList(growable: false),
        pendingEtt: (json['pending_ett'] as List<Object?>? ?? const [])
            .map(
              (e) => PendingEttProviderDto.fromJson(
                Map<String, Object?>.from(e! as Map),
              ),
            )
            .toList(growable: false),
        batches: (json['batches'] as List<Object?>? ?? const [])
            .map(
              (e) => CrewDailyBatchSummaryDto.fromJson(
                Map<String, Object?>.from(e! as Map),
              ),
            )
            .toList(growable: false),
      );

  Map<String, Object?> toJson() => {
    'crew_daily_id': crewDailyId,
    'crew_id': crewId,
    'crew_code': crewCode,
    'crew_name': crewName,
    'workers_count': workersCount,
    'completion_status': completionStatus.apiValue,
    'pending_eventuals': pendingEventuals.map((e) => e.toJson()).toList(),
    'pending_ett': pendingEtt.map((e) => e.toJson()).toList(),
    'batches': batches.map((e) => e.toJson()).toList(),
  };
}
```

### 3.4. `crew_batch_task_log_item_dto.dart` (`CrewBatchTaskLogItemDto`)

```dart
import '../tasks/task_log_enums.dart';

class CrewBatchTaskLogItemDto {
  final int? id; // Presente en lectura CrewDailyBatchDetailDto
  final String clientUuid;
  final TaskLogBillingSource billingSource;
  final int? subjectId; // Obligatorio en OWN_WORKER/ETT_WORKER; nullable en EXTERNAL_MACHINERY
  final int? providerSubjectId; // Obligatorio en ETT_WORKER y EXTERNAL_MACHINERY
  final int? vehicleAssetId; // Obligatorio en EXTERNAL_MACHINERY
  final int taskId;
  final double regularHours; // Cero horas extra
  final double? fuelLiters; // Solo si asset.category == VEHICLE
  final bool fuelFromOwnWarehouse;
  final int? fuelTankId;
  final String? fileId;
  final String? fileName; // Presente en lectura para visor de albarán

  const CrewBatchTaskLogItemDto({
    this.id,
    required this.clientUuid,
    required this.billingSource,
    this.subjectId,
    this.providerSubjectId,
    this.vehicleAssetId,
    required this.taskId,
    required this.regularHours,
    this.fuelLiters,
    this.fuelFromOwnWarehouse = false,
    this.fuelTankId,
    this.fileId,
    this.fileName,
  });

  factory CrewBatchTaskLogItemDto.fromJson(Map<String, Object?> json) =>
      CrewBatchTaskLogItemDto(
        id: json['id'] as int?,
        clientUuid: json['client_uuid'] as String,
        billingSource: TaskLogBillingSource.fromApi(
          json['billing_source'] as String?,
        ),
        subjectId: json['subject_id'] as int?,
        providerSubjectId: json['provider_subject_id'] as int?,
        vehicleAssetId: json['vehicle_asset_id'] as int?,
        taskId: json['task_id'] as int,
        regularHours: (json['regular_hours'] as num?)?.toDouble() ?? 0.0,
        fuelLiters: (json['fuel_liters'] as num?)?.toDouble(),
        fuelFromOwnWarehouse:
            json['fuel_from_own_warehouse'] as bool? ?? false,
        fuelTankId: json['fuel_tank_id'] as int?,
        fileId: json['file_id'] as String?,
        fileName: json['file_name'] as String?,
      );

  Map<String, Object?> toJson() => {
    'client_uuid': clientUuid,
    'billing_source': billingSource.apiValue,
    'subject_id': subjectId,
    'provider_subject_id': providerSubjectId,
    'vehicle_asset_id': vehicleAssetId,
    'task_id': taskId,
    'regular_hours': regularHours,
    'fuel_liters': fuelLiters,
    'fuel_from_own_warehouse': fuelFromOwnWarehouse,
    'fuel_tank_id': fuelTankId,
    'file_id': fileId,
  };
}
```

### 3.5. `upsert_crew_daily_batch_request_dto.dart` (`UpsertCrewDailyBatchRequestDto`)

```dart
import '../tasks/task_log_enums.dart';
import 'crew_batch_task_log_item_dto.dart';

class UpsertCrewDailyBatchRequestDto {
  final String closureBatchUuid;
  final int? rowVersion;
  final int campaignId;
  final int layerParcelCropId;
  final TaskLogStatus status; // DRAFT o PENDING_VALIDATION
  final int? treesCount;
  final double? workedAreaHa;
  final List<CrewBatchTaskLogItemDto> taskLogs;

  const UpsertCrewDailyBatchRequestDto({
    required this.closureBatchUuid,
    this.rowVersion,
    required this.campaignId,
    required this.layerParcelCropId,
    required this.status,
    this.treesCount,
    this.workedAreaHa,
    required this.taskLogs,
  });

  Map<String, Object?> toJson() => {
    'closure_batch_uuid': closureBatchUuid,
    'row_version': rowVersion,
    'campaign_id': campaignId,
    'layer_parcel_crop_id': layerParcelCropId,
    'status': status.apiValue,
    'trees_count': treesCount,
    'worked_area_ha': workedAreaHa,
    'task_logs': taskLogs.map((e) => e.toJson()).toList(growable: false),
  };
}
```

### 3.6. `crew_daily_batch_detail_dto.dart` (`CrewDailyBatchDetailDto`)

```dart
import '../tasks/task_log_enums.dart';
import 'crew_batch_task_log_item_dto.dart';

class CrewDailyBatchDetailDto {
  final int crewDailyId;
  final String closureBatchUuid;
  final int rowVersion;
  final int campaignId;
  final int layerParcelCropId;
  final TaskLogStatus status;
  final String? rejectionReason;
  final int? treesCount;
  final double? workedAreaHa;
  final List<CrewBatchTaskLogItemDto> taskLogs;

  const CrewDailyBatchDetailDto({
    required this.crewDailyId,
    required this.closureBatchUuid,
    required this.rowVersion,
    required this.campaignId,
    required this.layerParcelCropId,
    required this.status,
    this.rejectionReason,
    this.treesCount,
    this.workedAreaHa,
    this.taskLogs = const [],
  });

  factory CrewDailyBatchDetailDto.fromJson(Map<String, Object?> json) =>
      CrewDailyBatchDetailDto(
        crewDailyId: json['crew_daily_id'] as int,
        closureBatchUuid: json['closure_batch_uuid'] as String,
        rowVersion: json['row_version'] as int? ?? 1,
        campaignId: json['campaign_id'] as int,
        layerParcelCropId: json['layer_parcel_crop_id'] as int,
        status: TaskLogStatus.fromApi(json['status'] as String?),
        rejectionReason: json['rejection_reason'] as String?,
        treesCount: json['trees_count'] as int?,
        workedAreaHa: (json['worked_area_ha'] as num?)?.toDouble(),
        taskLogs: (json['task_logs'] as List<Object?>? ?? const [])
            .map(
              (e) => CrewBatchTaskLogItemDto.fromJson(
                Map<String, Object?>.from(e! as Map),
              ),
            )
            .toList(growable: false),
      );

  Map<String, Object?> toJson() => {
    'crew_daily_id': crewDailyId,
    'closure_batch_uuid': closureBatchUuid,
    'row_version': rowVersion,
    'campaign_id': campaignId,
    'layer_parcel_crop_id': layerParcelCropId,
    'status': status.apiValue,
    'rejection_reason': rejectionReason,
    'trees_count': treesCount,
    'worked_area_ha': workedAreaHa,
    'task_logs': taskLogs.map((e) => e.toJson()).toList(growable: false),
  };
}
```

---

## 4. Mocks Temporales (`lib/core/network/mock_definitions.dart`)

> **Nota sobre `SyncEngine`:** `SyncEngine._dispatchPending()` rechaza respuestas con `apiClient.rejectsMock(response)` (`MOCK_RESPONSE_NOT_SYNCED`) para no borrar mutaciones del Outbox sin confirmación real del servidor. Estos mocks permiten desarrollar y probar UI/`ApiClient`; el flujo completo `prepare → onSuccess → onFailure` se verifica en tests unitarios con `ApiClient` stubbeado (`isMock: false`).
> **Orden obligatorio:** Registrar las rutas fijas (`crewsDailyCalendar`, `crewsDailyByDate`, `crewDailyBatches`) **antes** que `crewDailyBatchDetail` para evitar capturas ambiguas de parámetros de ruta.

```dart
  // --- Fase 6: Mocks temporales /api/projects/{projectId}/crews/daily/* ---
  MockEntry(
    method: 'GET',
    module: ApiMockModule.crews,
    endpointTemplate: ApiEndpoints.crewsDailyCalendar,
    handler: (ctx) => [
      {'date': '2026-10-08', 'status': 'VALIDATED', 'crews_count': 2},
      {'date': '2026-10-09', 'status': 'ORANGE', 'crews_count': 3},
      {'date': '2026-10-10', 'status': 'RED', 'crews_count': 2},
      {'date': '2026-10-11', 'status': 'GREEN', 'crews_count': 1},
    ],
  ),
  MockEntry(
    method: 'GET',
    module: ApiMockModule.crews,
    endpointTemplate: ApiEndpoints.crewsDailyByDate,
    handler: (ctx) => [
      {
        'crew_daily_id': 84,
        'crew_id': 1,
        'crew_code': 'CUA-01',
        'crew_name': 'Cuadrilla Olivar General',
        'workers_count': 6,
        'completion_status': 'PARTIAL',
        'pending_eventuals': [
          {
            'subject_id': 204,
            'full_name': 'Mohamed Benali',
            'pending_hours': 4.0,
          },
        ],
        'pending_ett': [
          {
            'provider_subject_id': 40,
            'provider_name': 'ETT AgroSur',
            'roll_call_workers_count': 3,
            'pending_hours': 24.0,
          },
        ],
        'batches': [
          {
            'closure_batch_uuid': '8a7c1234-1111-4222-8333-444455556666',
            'campaign_id': 3,
            'layer_parcel_crop_id': 18,
            'parcel_name': 'Parcela Norte A',
            'status': 'REJECTED',
            'rejection_reason': 'Falta adjuntar el albarán firmado de la cuba.',
            'row_version': 2,
            'trees_count': 420,
            'worked_area_ha': 3.5,
          },
        ],
      },
    ],
  ),
  MockEntry(
    method: 'GET',
    module: ApiMockModule.crews,
    endpointTemplate: ApiEndpoints.crewDailyBatches,
    handler: (ctx) => [
      {
        'closure_batch_uuid': '8a7c1234-1111-4222-8333-444455556666',
        'campaign_id': 3,
        'layer_parcel_crop_id': 18,
        'parcel_name': 'Parcela Norte A',
        'status': 'REJECTED',
        'rejection_reason': 'Falta adjuntar el albarán firmado de la cuba.',
        'row_version': 2,
        'trees_count': 420,
        'worked_area_ha': 3.5,
      },
    ],
  ),
  MockEntry(
    method: 'GET',
    module: ApiMockModule.crews,
    endpointTemplate: ApiEndpoints.crewDailyBatchDetail,
    handler: (ctx) => {
      'crew_daily_id': int.tryParse(ctx.routeParams['crewDailyId'] ?? '') ?? 84,
      'closure_batch_uuid':
          ctx.routeParams['batchUuid'] ??
          '8a7c1234-1111-4222-8333-444455556666',
      'row_version': 2,
      'campaign_id': 3,
      'layer_parcel_crop_id': 18,
      'status': 'REJECTED',
      'rejection_reason': 'Falta adjuntar el albarán firmado de la cuba.',
      'trees_count': 420,
      'worked_area_ha': 3.5,
      'task_logs': [
        {
          'id': 910,
          'client_uuid': '550e8400-e29b-41d4-a765-446655440100',
          'billing_source': 'OWN_WORKER',
          'subject_id': 204,
          'provider_subject_id': null,
          'vehicle_asset_id': null,
          'task_id': 201,
          'regular_hours': 4.0,
          'fuel_liters': null,
          'fuel_from_own_warehouse': false,
          'fuel_tank_id': null,
          'file_id': null,
          'file_name': null,
        },
      ],
    },
  ),
  MockEntry(
    method: 'POST',
    module: ApiMockModule.crews,
    endpointTemplate: ApiEndpoints.crewDailyBatches,
    handler: (ctx) {
      final body =
          ctx.body is Map
              ? Map<String, Object?>.from(ctx.body as Map)
              : const <String, Object?>{};
      final parcelId = body['layer_parcel_crop_id'] as int?;
      if (parcelId == 9999) {
        return const MockReply(
          statusCode: 409,
          error: true,
          message: 'DUPLICATE_PARCEL_BATCH',
        );
      }
      final rawLogs = (body['task_logs'] as List<Object?>? ?? const []);
      final ettCount = rawLogs
          .whereType<Map>()
          .where((m) => m['billing_source'] == 'ETT_WORKER')
          .length;
      if (ettCount > 99) {
        return const MockReply(
          statusCode: 422,
          error: true,
          message: 'ETT_WORKERS_EXCEED_ROLL_CALL',
        );
      }
      final currentVersion = (body['row_version'] as num?)?.toInt() ?? 0;
      return MockReply(
        statusCode: 201,
        message: 'CREW_BATCH_SAVED',
        data: {
          'crew_daily_id':
              int.tryParse(ctx.routeParams['crewDailyId'] ?? '') ?? 84,
          'closure_batch_uuid': body['closure_batch_uuid'],
          'row_version': currentVersion + 1,
          'campaign_id': body['campaign_id'] ?? 3,
          'layer_parcel_crop_id': parcelId ?? 18,
          'status': body['status'] ?? 'DRAFT',
          'rejection_reason': null,
          'trees_count': body['trees_count'],
          'worked_area_ha': body['worked_area_ha'] ?? 3.5,
          'task_logs': rawLogs.asMap().entries.map((entry) {
            final item = Map<String, Object?>.from(entry.value! as Map);
            item['id'] = 950 + entry.key;
            item['file_name'] =
                item['file_id'] != null ? 'albaran_${entry.key + 1}.jpg' : null;
            return item;
          }).toList(growable: false),
        },
      );
    },
  ),
  MockEntry(
    method: 'PUT',
    module: ApiMockModule.crews,
    endpointTemplate: ApiEndpoints.crewDailyBatchDetail,
    handler: (ctx) {
      final body =
          ctx.body is Map
              ? Map<String, Object?>.from(ctx.body as Map)
              : const <String, Object?>{};
      final batchUuid = ctx.routeParams['batchUuid'] ?? '';
      if (batchUuid == '00000000-0000-4000-8000-000000000409') {
        return const MockReply(
          statusCode: 409,
          error: true,
          message: 'TASK_LOG_LOCKED_BY_ADMIN',
        );
      }
      final rawLogs = (body['task_logs'] as List<Object?>? ?? const []);
      final currentVersion = (body['row_version'] as num?)?.toInt() ?? 1;
      return {
        'crew_daily_id':
            int.tryParse(ctx.routeParams['crewDailyId'] ?? '') ?? 84,
        'closure_batch_uuid': batchUuid,
        'row_version': currentVersion + 1,
        'campaign_id': body['campaign_id'] ?? 3,
        'layer_parcel_crop_id': body['layer_parcel_crop_id'] ?? 18,
        'status': body['status'] ?? 'DRAFT',
        'rejection_reason': null,
        'trees_count': body['trees_count'],
        'worked_area_ha': body['worked_area_ha'] ?? 3.5,
        'task_logs': rawLogs.asMap().entries.map((entry) {
          final item = Map<String, Object?>.from(entry.value! as Map);
          item['id'] = 950 + entry.key;
          item['file_name'] =
              item['file_id'] != null ? 'albaran_${entry.key + 1}.jpg' : null;
          return item;
        }).toList(growable: false),
      };
    },
  ),
  MockEntry(
    method: 'DELETE',
    module: ApiMockModule.crews,
    endpointTemplate: ApiEndpoints.crewDailyBatchDetail,
    handler: (ctx) {
      final batchUuid = ctx.routeParams['batchUuid'] ?? '';
      if (batchUuid == '00000000-0000-4000-8000-000000000409') {
        return const MockReply(
          statusCode: 409,
          error: true,
          message: 'TASK_LOG_LOCKED_BY_ADMIN',
        );
      }
      return const MockReply(
        statusCode: 200,
        message: 'CREW_BATCH_DELETED',
        data: null,
      );
    },
  ),
```
