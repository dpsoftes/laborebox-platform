# Fase 6.1: Contratos API, DTOs Inmutables y Mocks

> **Anterior:** [6.0 Delta Maestros y Sync](./6_0_delta_fase5_y_sync_bootstrap.md) | [Índice](./00_indice.md) | **Siguiente:** [6.2 Persistencia Drift v11](./6_2_persistencia_drift_sqlite_v11.md)

---

## 1. Endpoints en `lib/core/network/api_endpoints.dart`

Añadir las constantes correspondientes a `A1`–`A4` de `swagger_es.yml` (manteniendo `uploadFile = '/api/files/upload'` ya existente):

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

Todos los endpoints usan el wrapper estándar `{ "error": bool, "message": String?, "data": ... }` a través de `ApiClient`.

---

## 2. Enums (`lib/core/models/tasks/task_log_enums.dart`)

Añadir `TaskLogBillingSource` respetando el enum `TaskLogBillingSource` de `database_schema.dbml` y `swagger_es.yml`:

```dart
enum TaskLogBillingSource {
  ownWorker('OWN_WORKER'),
  ettWorker('ETT_WORKER'),
  externalMachinery('EXTERNAL_MACHINERY');

  final String apiValue;
  const TaskLogBillingSource(this.apiValue);

  static TaskLogBillingSource fromApi(String? value) {
    return TaskLogBillingSource.values.firstWhere(
      (e) => e.apiValue == value,
      orElse: () => TaskLogBillingSource.ownWorker,
    );
  }
}
```

Reutilizar `TaskLogStatus` (`DRAFT`, `PENDING_VALIDATION`, `REJECTED`, `VALIDATED`) ya existente en `task_log_enums.dart`.

---

## 3. DTOs Inmutables (`lib/core/models/crews/`)

Todos los DTOs deben usar tipado fuerte (prohibido `dynamic` o `List`/`Map` sin tipo genérico), propiedades `final`, `const` constructor, `fromJson(Map<String, Object?>)` y `toJson()`.

### 3.1. `crew_diary_calendar_dto.dart` (`GET .../calendar?month=YYYY-MM`)
- `CrewDiaryCalendarDayDto`:
  - `final String date;` (`YYYY-MM-DD`)
  - `final String status;` (`RED | ORANGE | GREEN | VALIDATED`)
  - `final int crewsCount;`
  - `final int pendingBatchesCount;`

### 3.2. `crew_diary_day_summary_dto.dart` (`GET .../by-date/{date}`)
- `CrewDiaryDaySummaryDto`:
  - `final int crewDailyId;`
  - `final int crewId;`
  - `final String crewCode;`
  - `final String crewName;`
  - `final String? foremanName;`
  - `final int rollCallCount;`
  - `final String completionStatus;` (`UNSTARTED | PARTIAL | COMPLETE | VALIDATED`)
  - `final List<CrewDailyBatchSummaryDto> batches;`
  - `final List<PendingWorkerHoursDto> pendingEventuals;`
  - `final List<PendingEttHoursDto> pendingEttProviders;`
- `CrewDailyBatchSummaryDto`:
  - `final String closureBatchUuid;`
  - `final int campaignId;`
  - `final int layerParcelCropId;`
  - `final String? parcelName;`
  - `final int? mainTaskId;`
  - `final String? mainTaskName;`
  - `final TaskLogStatus status;`
  - `final String? rejectionReason;`
  - `final int rowVersion;`

### 3.3. `crew_daily_batch_dto.dart` (`GET/POST/PUT .../batches`)
- `CrewDailyBatchUpsertRequestDto`:
  - `final String closureBatchUuid;` (UUID v4 generado por cliente)
  - `final int campaignId;` (explícito; validado contra `layerParcelCropId`)
  - `final int layerParcelCropId;`
  - `final TaskLogStatus status;` (`DRAFT` o `PENDING_VALIDATION`)
  - `final int? treesCount;` (estadístico; solo cultivos de árboles/plantas)
  - `final double? workedAreaHa;` (estadístico; superintensivo)
  - `final String? notes;`
  - `final int rowVersion;`
  - `final List<CrewBatchEventualItemDto> eventuals;` (`subjectId`, `taskId`, `regularHours` — **sin `extraHours`**)
  - `final List<CrewBatchEttItemDto> ett;` (`providerSubjectId`, `taskId`, `nominalHours`, `workersCount`, `fileId`)
  - `final List<CrewBatchExternalMachineryItemDto> externalMachinery;` (`providerSubjectId`, `vehicleAssetId`, `taskId`, `regularHours`, `subjectId` nullable, `fuelLiters`, `fuelFromOwnWarehouse`, `fuelTankId`, `fileId`)

---

## 4. Mocks Temporales (`lib/core/network/mock_definitions.dart`)

Registrar en `MockInterceptor` respuestas deterministas para desarrollo sin backend:
1. `GET /api/projects/{id}/crews/daily/calendar`: devuelve días del mes con mezcla `RED`, `ORANGE`, `GREEN`, `VALIDATED`.
2. `GET /api/projects/{id}/crews/daily/by-date/{date}`: devuelve cuadrillas activas, bloques de ejemplo (incluyendo un `REJECTED` con `rejection_reason` para probar reapertura en app) y saldo pendiente.
3. `POST/PUT/DELETE .../batches`:
   - Simula éxito `200/201` incrementando `row_version` y devolviendo los `task_logs` expandidos (incluyendo expansión de `ett[]`).
   - Si el payload recibe un marcador de prueba (p. ej. `workers_count > 99`), devuelve `422` con `error_code: "ETT_WORKERS_EXCEED_ROLL_CALL"`.
   - Si se intenta `PUT`/`DELETE` sobre un bloque `VALIDATED`, devuelve `409` con `error_code: "TASK_LOG_LOCKED_BY_ADMIN"`.
4. `POST /api/files/upload`: acepta multipart con `file_id` (UUID v4) y devuelve `{ "error": false, "data": { "id": "<file_id>" } }`.
