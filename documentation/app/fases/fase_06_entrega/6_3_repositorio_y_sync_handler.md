# Fase 6.3: Repositorio Modular (`lib/core/repositories/crews_diary/`), Outbox FIFO y `CrewDailyBatchesSyncHandler`

> **Anterior:** [6.2 Persistencia Drift v11](./6_2_persistencia_drift_sqlite_v11.md) | [Índice](./00_indice.md) | **Siguiente:** [6.4 Cubits y Strangler Fig](./6_4_cubits_y_strangler_fig.md)

---

## 1. Repositorio Modular Offline-First (`lib/core/repositories/crews_diary/`)

> **Principio SSoT SQLite y SRP:** todas las lecturas de calendario, lista de cuadrillas del día y adjuntos reconstruyen la información desde `AppDatabase` (`CrewDailiesTable`, `CrewDailyWorkersTable`, `TaskLogs`, `TaskLogPlots`, `Assets`, `Suppliers`, `CropParcels`). Las escrituras persisten primero en SQLite dentro de `db.transaction(...)` y encolan mutaciones en `SyncOutboxTable` en orden FIFO estricto (`UPLOAD_FILE` → `UPSERT_CREW_BATCH`).
>
> Para evitar un único archivo monolítico, el repositorio se segrega en 4 módulos con responsabilidad única bajo `lib/core/repositories/crews_diary/`:
> 1. `crew_batch_commands.dart` — Value objects inmutables de entrada.
> 2. `crew_batch_calculators.dart` — Funciones puras de cálculo (sin BD, testeables en aislamiento).
> 3. `crew_daily_batches_read_service.dart` — Consultas SSoT al vuelo y resolución de adjuntos.
> 4. `crew_daily_batches_repository.dart` — Fachada pública única (escritura transaccional + Outbox FIFO + delegación de lecturas).

### 1.1. `crew_batch_commands.dart`

```dart
import '../../models/tasks/task_log_enums.dart';

class EttBatchGroupInput {
  final int providerSubjectId;
  final int workersCount;
  final double nominalHours;
  final int taskId;
  final String? fileId;
  final String? localFilePath;

  const EttBatchGroupInput({
    required this.providerSubjectId,
    required this.workersCount,
    required this.nominalHours,
    required this.taskId,
    this.fileId,
    this.localFilePath,
  });
}

class ExternalMachineryTaskInput {
  final String? clientUuid;
  final int taskId;
  final double regularHours;

  const ExternalMachineryTaskInput({
    this.clientUuid,
    required this.taskId,
    required this.regularHours,
  });
}

class ExternalMachineryAssetInput {
  final int providerSubjectId;
  final int vehicleAssetId;
  final int? subjectId; // Null permitido en aperos/remolques sin conductor
  final bool fuelFromOwnWarehouse;
  final int? fuelTankId;
  final double? totalFuelLiters;
  final String? fileId;
  final String? localFilePath;
  final List<ExternalMachineryTaskInput> taskLines;

  const ExternalMachineryAssetInput({
    required this.providerSubjectId,
    required this.vehicleAssetId,
    this.subjectId,
    this.fuelFromOwnWarehouse = false,
    this.fuelTankId,
    this.totalFuelLiters,
    this.fileId,
    this.localFilePath,
    required this.taskLines,
  });
}

class EventualBatchLineInput {
  final String? clientUuid;
  final int subjectId;
  final int taskId;
  final double regularHours;

  const EventualBatchLineInput({
    this.clientUuid,
    required this.subjectId,
    required this.taskId,
    required this.regularHours,
  });
}

class SaveCrewBatchCommand {
  final int projectId;
  final int crewDailyLocalId;
  final int? crewDailyServerId;
  final String workDate;
  final String closureBatchUuid;
  final int campaignId;
  final int layerParcelCropId;
  final int? treesCount;
  final TaskLogStatus targetStatus; // DRAFT | PENDING_VALIDATION
  final List<EventualBatchLineInput> eventuals;
  final List<EttBatchGroupInput> ettGroups;
  final List<ExternalMachineryAssetInput> machineryAssets;

  const SaveCrewBatchCommand({
    required this.projectId,
    required this.crewDailyLocalId,
    this.crewDailyServerId,
    required this.workDate,
    required this.closureBatchUuid,
    required this.campaignId,
    required this.layerParcelCropId,
    this.treesCount,
    required this.targetStatus,
    this.eventuals = const [],
    this.ettGroups = const [],
    this.machineryAssets = const [],
  });
}
```

### 1.2. `crew_batch_calculators.dart`

```dart
import '../../models/crews/crew_daily_batch_summary_dto.dart';
import '../../models/crews/crew_diary_day_summary_dto.dart';
import '../../models/crews/crew_diary_enums.dart';
import '../../models/tasks/task_log_enums.dart';
import 'crew_batch_commands.dart';

abstract final class CrewBatchCalculators {
  /// Reparto proporcional exacto de `fuelLiters` por `regularHours` (cuadra redondeo en última línea).
  static List<double?> distributeFuelProportionally({
    required bool isVehicle,
    required double? totalFuel,
    required List<ExternalMachineryTaskInput> taskLines,
  }) {
    if (!isVehicle || totalFuel == null || totalFuel <= 0 || taskLines.isEmpty) {
      return List<double?>.filled(taskLines.length, null);
    }
    final totalHours =
        taskLines.fold<double>(0.0, (acc, l) => acc + l.regularHours);
    if (totalHours <= 0) {
      return List<double?>.filled(taskLines.length, null);
    }
    final out = <double?>[];
    var accumulated = 0.0;
    for (var i = 0; i < taskLines.length; i++) {
      if (i == taskLines.length - 1) {
        final remainder =
            double.parse((totalFuel - accumulated).toStringAsFixed(2));
        out.add(remainder);
      } else {
        final part = double.parse(
          (totalFuel * (taskLines[i].regularHours / totalHours))
              .toStringAsFixed(2),
        );
        accumulated += part;
        out.add(part);
      }
    }
    return out;
  }

  static CrewDayCompletionStatus resolveCrewCompletionStatus({
    required List<CrewDailyBatchSummaryDto> batches,
    required bool hasPendingPersonal,
  }) {
    if (batches.isEmpty) return CrewDayCompletionStatus.unstarted;
    if (!hasPendingPersonal &&
        batches.every((b) => b.status == TaskLogStatus.validated)) {
      return CrewDayCompletionStatus.validated;
    }
    return hasPendingPersonal
        ? CrewDayCompletionStatus.partial
        : CrewDayCompletionStatus.complete;
  }

  static CrewCalendarDayStatus resolveCalendarDayStatus(
    List<CrewDailyByDateItemDto> summaries,
  ) {
    final statuses = summaries.map((s) => s.completionStatus).toSet();
    if (statuses.any((s) => s == CrewDayCompletionStatus.unstarted)) {
      return CrewCalendarDayStatus.red;
    }
    final noPending = summaries.every(
      (s) => s.pendingEventuals.isEmpty && s.pendingEtt.isEmpty,
    );
    if (noPending &&
        statuses.every((s) => s == CrewDayCompletionStatus.validated)) {
      return CrewCalendarDayStatus.validated;
    }
    final hasDraftOrRejected = summaries
        .expand((s) => s.batches)
        .any(
          (b) =>
              b.status == TaskLogStatus.draft ||
              b.status == TaskLogStatus.rejected,
        );
    if (!hasDraftOrRejected &&
        noPending &&
        summaries.every((s) => s.batches.isNotEmpty)) {
      return CrewCalendarDayStatus.green;
    }
    return CrewCalendarDayStatus.orange;
  }
}
```

### 1.3. `crew_daily_batches_read_service.dart`

```dart
import 'dart:math' as math;

import 'package:drift/drift.dart';

import '../../database/app_database.dart';
import '../../models/crews/crew_daily_batch_summary_dto.dart';
import '../../models/crews/crew_diary_calendar_dto.dart';
import '../../models/crews/crew_diary_day_summary_dto.dart';
import '../../models/master/master_enums.dart';
import '../../models/tasks/task_log_enums.dart';
import '../../network/api_endpoints.dart';
import '../../network/http_client.dart';
import 'crew_batch_calculators.dart';

class CrewDailyBatchesReadService {
  final AppDatabase db;
  final ApiClient api;

  const CrewDailyBatchesReadService({required this.db, required this.api});

  /// Calendario mensual calculado desde SQLite (`CrewDailiesTable` + `TaskLogs`).
  Future<List<CrewDailyCalendarItemDto>> loadCalendarDays({
    required int projectId,
    required String yearMonth, // YYYY-MM
  }) async {
    final crews = await (db.select(db.crewsTable)
          ..where((c) => c.projectId.equals(projectId)))
        .get();
    final crewIds = crews.map((c) => c.serverId ?? -c.localId).toSet();
    if (crewIds.isEmpty) return const [];

    final dailies = await (db.select(db.crewDailiesTable)
          ..where((d) => d.date.like('$yearMonth-%')))
        .get();
    final dates =
        dailies
            .where((d) => crewIds.contains(d.crewId))
            .map((d) => d.date)
            .toSet()
            .toList()
          ..sort();

    final result = <CrewDailyCalendarItemDto>[];
    for (final date in dates) {
      final summaries = await loadCrewsByDate(
        projectId: projectId,
        workDate: date,
      );
      if (summaries.isEmpty) continue;
      result.add(
        CrewDailyCalendarItemDto(
          date: date,
          status: CrewBatchCalculators.resolveCalendarDayStatus(summaries),
          crewsCount: summaries.length,
        ),
      );
    }
    return result;
  }

  /// Lista cuadrillas del día con saldos al vuelo y bloques agrupados por `closureBatchUuid`.
  Future<List<CrewDailyByDateItemDto>> loadCrewsByDate({
    required int projectId,
    required String workDate,
  }) async {
    final crews = await (db.select(db.crewsTable)
          ..where((c) => c.projectId.equals(projectId) & c.isActive.equals(true)))
        .get();
    if (crews.isEmpty) return const [];

    final crewByKey = <int, LocalCrew>{
      for (final c in crews) (c.serverId ?? -c.localId): c,
    };
    final dailies = await (db.select(db.crewDailiesTable)
          ..where((d) => d.date.equals(workDate)))
        .get();
    final suppliers = await db.select(db.suppliers).get();
    final supplierNameById = <int, String>{
      for (final s in suppliers)
        s.id: s.commercialName ?? s.name ?? 'Proveedor ${s.id}',
    };
    final parcels = await (db.select(db.cropParcels)
          ..where((p) => p.projectId.equals(projectId)))
        .get();
    final parcelNameById = <int, String>{
      for (final p in parcels) p.id: p.name ?? 'Parcela ${p.id}',
    };

    final out = <CrewDailyByDateItemDto>[];
    for (final daily in dailies) {
      final crew = crewByKey[daily.crewId];
      if (crew == null) continue;

      final rollCall = await (db.select(db.crewDailyWorkersTable)
            ..where(
              (w) =>
                  w.crewDailyLocalId.equals(daily.localId) &
                  w.isDeleted.equals(false) &
                  w.attendanceStatus.equals('PRESENT'),
            ))
          .get();

      final batchLogs = await _loadLogsForCrewDaily(daily);
      final assignedBySubject = await _computeAssignedHoursBySubject(
        workDate: workDate,
        rollCall: rollCall,
        batchLogs: batchLogs,
      );

      final pendingEventuals = <PendingEventualWorkerDto>[];
      final ettRollCallHours = <int, double>{};
      final ettAssignedByProvider = <int, double>{};
      final ettRollCallCount = <int, int>{};

      for (final w in rollCall) {
        if (w.relationshipType ==
            ProviderRelationType.machineryOperator.apiValue) {
          continue; // Excluido del cálculo de horas pendientes
        }
        if (w.relationshipType == ProviderRelationType.ett.apiValue &&
            w.providerSubjectId != null) {
          final pId = w.providerSubjectId!;
          final subjectAssigned = assignedBySubject[w.subjectId] ?? 0.0;
          ettRollCallHours.update(
            pId,
            (v) => v + w.standardHours,
            ifAbsent: () => w.standardHours,
          );
          ettAssignedByProvider.update(
            pId,
            (v) => v + subjectAssigned,
            ifAbsent: () => subjectAssigned,
          );
          ettRollCallCount.update(pId, (v) => v + 1, ifAbsent: () => 1);
          continue;
        }
        if (w.workerType == 'EVENTUAL') {
          final pending =
              math.max(0.0, w.standardHours - (assignedBySubject[w.subjectId] ?? 0.0));
          if (pending > 0.001) {
            pendingEventuals.add(
              PendingEventualWorkerDto(
                subjectId: w.subjectId,
                fullName: w.displayName,
                pendingHours: pending,
              ),
            );
          }
        }
      }

      final pendingEtt = <PendingEttProviderDto>[];
      for (final entry in ettRollCallHours.entries) {
        final pending =
            math.max(0.0, entry.value - (ettAssignedByProvider[entry.key] ?? 0.0));
        if (pending > 0.001) {
          pendingEtt.add(
            PendingEttProviderDto(
              providerSubjectId: entry.key,
              providerName: supplierNameById[entry.key] ?? 'ETT ${entry.key}',
              rollCallWorkersCount: ettRollCallCount[entry.key] ?? 0,
              pendingHours: pending,
            ),
          );
        }
      }

      final batches = await _buildBatchSummaries(
        batchLogs.where((l) => l.closureBatchUuid != null).toList(),
        parcelNameById,
      );
      final completionStatus = CrewBatchCalculators.resolveCrewCompletionStatus(
        batches: batches,
        hasPendingPersonal:
            pendingEventuals.isNotEmpty || pendingEtt.isNotEmpty,
      );

      out.add(
        CrewDailyByDateItemDto(
          crewDailyId: daily.serverId ?? -daily.localId,
          crewDailyLocalId: daily.localId,
          crewId: crew.serverId ?? -crew.localId,
          crewCode: crew.code,
          crewName: crew.name,
          workersCount: rollCall.length,
          completionStatus: completionStatus,
          pendingEventuals: pendingEventuals,
          pendingEtt: pendingEtt,
          batches: batches,
        ),
      );
    }
    return out;
  }

  /// Resuelve el albarán: ruta local directa o metadatos (`name`, `url`) vía `GET /api/files/{id}`.
  Future<({String? localPath, String? url, String? fileName})?> resolveAttachment({
    String? fileId,
    String? localFilePath,
    String? fileName,
  }) async {
    if (localFilePath != null && localFilePath.isNotEmpty) {
      return (localPath: localFilePath, url: null, fileName: fileName);
    }
    if (fileId == null || fileId.isEmpty) return null;
    try {
      final res = await api.get<Map<String, Object?>>(
        ApiEndpoints.resolve(ApiEndpoints.fileRead, {'id': fileId}),
      );
      if (res.isSuccess && res.data != null) {
        return (
          localPath: null,
          url: res.data!['url'] as String?,
          fileName: res.data!['name'] as String? ?? fileName,
        );
      }
    } catch (_) {}
    return (localPath: null, url: null, fileName: fileName);
  }

  Future<Map<int, double>> _computeAssignedHoursBySubject({
    required String workDate,
    required List<LocalCrewDailyWorker> rollCall,
    required List<TaskLog> batchLogs,
  }) async {
    final assignedBySubject = <int, double>{};
    for (final log in batchLogs) {
      final isPersonal =
          log.billingSource == TaskLogBillingSource.ownWorker.apiValue ||
          log.billingSource == TaskLogBillingSource.ettWorker.apiValue;
      if (!isPersonal || log.subjectId == null) continue;
      assignedBySubject.update(
        log.subjectId!,
        (v) => v + log.regularHours,
        ifAbsent: () => log.regularHours,
      );
    }

    // Cruce opcional para FIXED que hayan pasado lista ese día (solo partes individuales)
    final fixedWorkers = rollCall
        .where((w) => w.workerType == 'FIXED')
        .map((w) => w.subjectId)
        .toSet();
    if (fixedWorkers.isNotEmpty) {
      final fixedLogs = await (db.select(db.taskLogs)
            ..where(
              (t) =>
                  t.isDeleted.equals(false) &
                  t.workDate.equals(workDate) &
                  t.crewDailyId.isNull() &
                  t.crewDailyLocalId.isNull() &
                  t.subjectId.isIn(fixedWorkers.toList()),
            ))
          .get();
      for (final fl in fixedLogs) {
        if (fl.subjectId != null) {
          assignedBySubject.update(
            fl.subjectId!,
            (v) => v + fl.regularHours,
            ifAbsent: () => fl.regularHours,
          );
        }
      }
    }
    return assignedBySubject;
  }

  Future<List<TaskLog>> _loadLogsForCrewDaily(LocalCrewDaily daily) =>
      (db.select(db.taskLogs)
            ..where(
              (t) =>
                  t.isDeleted.equals(false) &
                  (t.crewDailyLocalId.equals(daily.localId) |
                      (daily.serverId != null
                          ? t.crewDailyId.equals(daily.serverId!)
                          : const Constant(false))),
            ))
          .get();

  Future<List<CrewDailyBatchSummaryDto>> _buildBatchSummaries(
    List<TaskLog> logs,
    Map<int, String> parcelNameById,
  ) async {
    final grouped = <String, List<TaskLog>>{};
    for (final l in logs) {
      if (l.closureBatchUuid != null) {
        grouped.putIfAbsent(l.closureBatchUuid!, () => []).add(l);
      }
    }
    final result = <CrewDailyBatchSummaryDto>[];
    for (final entry in grouped.entries) {
      final first = entry.value.first;
      // Regla H1: leer treesCount y workedAreaHa con MAX agrupado por lote y parcela
      final statsRow = await db.customSelect(
        '''
        SELECT
          tlp.layer_parcel_crop_id AS parcel_id,
          MAX(tlp.trees_count) AS trees_count,
          MAX(tlp.worked_area_ha) AS worked_area_ha
        FROM task_logs tl
        INNER JOIN task_log_plots tlp ON tlp.task_log_id = tl.id
        WHERE tl.is_deleted = 0
          AND tl.closure_batch_uuid = ?
        GROUP BY tlp.layer_parcel_crop_id
        LIMIT 1
        ''',
        variables: [Variable.withString(entry.key)],
      ).getSingleOrNull();
      final parcelId = statsRow?.readNullable<int>('parcel_id') ?? 0;
      result.add(
        CrewDailyBatchSummaryDto(
          closureBatchUuid: entry.key,
          campaignId: first.campaignId,
          layerParcelCropId: parcelId,
          parcelName: parcelNameById[parcelId] ?? 'Parcela $parcelId',
          status: TaskLogStatus.fromApi(first.status),
          rejectionReason: first.rejectionReason,
          rowVersion: first.rowVersion,
          treesCount: statsRow?.readNullable<int>('trees_count'),
          workedAreaHa: statsRow?.readNullable<double>('worked_area_ha'),
        ),
      );
    }
    return result;
  }
}
```

### 1.4. `crew_daily_batches_repository.dart` (Fachada + Escritura Atómica)

```dart
import 'package:drift/drift.dart';
import 'package:uuid/uuid.dart';

import '../../database/app_database.dart';
import '../../models/crews/crew_batch_task_log_item_dto.dart';
import '../../models/crews/crew_diary_calendar_dto.dart';
import '../../models/crews/crew_diary_day_summary_dto.dart';
import '../../models/crews/upsert_crew_daily_batch_request_dto.dart';
import '../../models/master/master_enums.dart';
import '../../models/tasks/task_log_enums.dart';
import '../../network/api_endpoints.dart';
import '../../network/http_client.dart';
import '../../sync/sync_engine.dart';
import 'crew_batch_calculators.dart';
import 'crew_batch_commands.dart';
import 'crew_daily_batches_read_service.dart';

export 'crew_batch_commands.dart';

class CrewDailyBatchesRepository {
  final AppDatabase db;
  final SyncEngine syncEngine;
  final CrewDailyBatchesReadService _readService;
  final Uuid _uuid;

  CrewDailyBatchesRepository({
    required this.db,
    required ApiClient api,
    required this.syncEngine,
    CrewDailyBatchesReadService? readService,
    Uuid uuid = const Uuid(),
  }) : _readService =
           readService ?? CrewDailyBatchesReadService(db: db, api: api),
       _uuid = uuid;

  Future<List<CrewDailyCalendarItemDto>> loadCalendarDays({
    required int projectId,
    required String yearMonth,
  }) => _readService.loadCalendarDays(projectId: projectId, yearMonth: yearMonth);

  Future<List<CrewDailyByDateItemDto>> loadCrewsByDate({
    required int projectId,
    required String workDate,
  }) => _readService.loadCrewsByDate(projectId: projectId, workDate: workDate);

  Future<({String? localPath, String? url, String? fileName})?> resolveAttachment({
    String? fileId,
    String? localFilePath,
    String? fileName,
  }) => _readService.resolveAttachment(
    fileId: fileId,
    localFilePath: localFilePath,
    fileName: fileName,
  );

  /// Guarda (`DRAFT`) o envía (`PENDING_VALIDATION`) un bloque atómicamente en SQLite + Outbox FIFO.
  Future<void> saveOrSubmitBatch(SaveCrewBatchCommand cmd) async {
    await db.transaction(() async {
      final existingBatchLogs = await (db.select(db.taskLogs)
            ..where(
              (t) =>
                  t.isDeleted.equals(false) &
                  t.closureBatchUuid.equals(cmd.closureBatchUuid),
            ))
          .get();

      if (existingBatchLogs.isNotEmpty) {
        final currentStatus =
            TaskLogStatus.fromApi(existingBatchLogs.first.status);
        if (currentStatus == TaskLogStatus.validated ||
            currentStatus == TaskLogStatus.pendingValidation) {
          throw StateError('TASK_LOG_LOCKED_BY_ADMIN');
        }
      }

      // Unicidad de parcela por (crew_daily, layer_parcel_crop_id)
      final duplicatePlotRows = await db.customSelect(
        '''
        SELECT tl.closure_batch_uuid
        FROM task_logs tl
        INNER JOIN task_log_plots tlp ON tlp.task_log_id = tl.id
        WHERE tl.is_deleted = 0
          AND (tl.crew_daily_local_id = ? OR (? IS NOT NULL AND tl.crew_daily_id = ?))
          AND tlp.layer_parcel_crop_id = ?
          AND tl.closure_batch_uuid != ?
        LIMIT 1
        ''',
        variables: [
          Variable.withInt(cmd.crewDailyLocalId),
          Variable(cmd.crewDailyServerId),
          Variable(cmd.crewDailyServerId),
          Variable.withInt(cmd.layerParcelCropId),
          Variable.withString(cmd.closureBatchUuid),
        ],
      ).get();
      if (duplicatePlotRows.isNotEmpty) {
        throw StateError('DUPLICATE_PARCEL_BATCH');
      }

      final parcel = await (db.select(db.cropParcels)
            ..where((p) => p.id.equals(cmd.layerParcelCropId)))
          .getSingle();
      final workedAreaHa = parcel.areaHectares;
      final currentRowVersion =
          existingBatchLogs.isEmpty ? 1 : existingBatchLogs.first.rowVersion;
      final previousServerIdByClientUuid = <String, int?>{
        for (final l in existingBatchLogs) l.clientUuid: l.serverId,
      };
      final previousEttByKey = <
          ({int providerId, int taskId, int subjectId}),
          ({String clientUuid, int? serverId})>{
        for (final l in existingBatchLogs)
          if (l.billingSource == TaskLogBillingSource.ettWorker.apiValue &&
              l.providerSubjectId != null &&
              l.subjectId != null)
            (
              providerId: l.providerSubjectId!,
              taskId: l.taskId,
              subjectId: l.subjectId!,
            ): (clientUuid: l.clientUuid, serverId: l.serverId),
      };
      final bool isUpdateOnServer =
          existingBatchLogs.any((l) => l.serverId != null);

      for (final old in existingBatchLogs) {
        await (db.delete(db.taskLogs)..where((t) => t.id.equals(old.id))).go();
      }

      final uploadQueue = <({String fileId, String localPath})>[];
      final dtoItems = <CrewBatchTaskLogItemDto>[];
      int? firstInsertedLocalId;

      // 1) Eventuales (OWN_WORKER)
      for (final ev in cmd.eventuals) {
        if (ev.regularHours <= 0) continue;
        final itemUuid = ev.clientUuid ?? _uuid.v4();
        final id = await _insertBatchTaskLog(
          cmd: cmd,
          serverId: previousServerIdByClientUuid[itemUuid],
          clientUuid: itemUuid,
          billingSource: TaskLogBillingSource.ownWorker,
          subjectId: ev.subjectId,
          taskId: ev.taskId,
          regularHours: ev.regularHours,
          workedAreaHa: workedAreaHa,
          rowVersion: currentRowVersion,
        );
        firstInsertedLocalId ??= id;
        dtoItems.add(
          CrewBatchTaskLogItemDto(
            clientUuid: itemUuid,
            billingSource: TaskLogBillingSource.ownWorker,
            subjectId: ev.subjectId,
            taskId: ev.taskId,
            regularHours: ev.regularHours,
          ),
        );
      }

      // 2) ETT (ETT_WORKER — Regla H2: tope agregado y asignación determinista)
      final ettRequestedByProvider = <int, int>{};
      for (final ett in cmd.ettGroups) {
        ettRequestedByProvider.update(
          ett.providerSubjectId,
          (v) => v + ett.workersCount,
          ifAbsent: () => ett.workersCount,
        );
      }
      final excludedEttByProvider = <int, Set<int>>{};
      for (final ett in cmd.ettGroups) {
        final resolvedFileId = _resolveFileId(
          ett.fileId,
          ett.localFilePath,
          uploadQueue,
        );
        final excluded =
            excludedEttByProvider.putIfAbsent(ett.providerSubjectId, () => {});
        final assignedSubjects = await _pickEttSubjectsDeterministically(
          crewDailyLocalId: cmd.crewDailyLocalId,
          crewDailyServerId: cmd.crewDailyServerId,
          providerSubjectId: ett.providerSubjectId,
          workersCount: ett.workersCount,
          totalRequestedForProvider:
              ettRequestedByProvider[ett.providerSubjectId] ?? ett.workersCount,
          excludedSubjectIds: excluded,
        );
        excluded.addAll(assignedSubjects);
        for (final subjectId in assignedSubjects) {
          final prev = previousEttByKey[(
            providerId: ett.providerSubjectId,
            taskId: ett.taskId,
            subjectId: subjectId,
          )];
          final itemUuid = prev?.clientUuid ?? _uuid.v4();
          final id = await _insertBatchTaskLog(
            cmd: cmd,
            serverId: prev?.serverId,
            clientUuid: itemUuid,
            billingSource: TaskLogBillingSource.ettWorker,
            subjectId: subjectId,
            providerSubjectId: ett.providerSubjectId,
            taskId: ett.taskId,
            regularHours: ett.nominalHours,
            fileId: resolvedFileId,
            localFilePath: ett.localFilePath,
            workedAreaHa: workedAreaHa,
            rowVersion: currentRowVersion,
          );
          firstInsertedLocalId ??= id;
          dtoItems.add(
            CrewBatchTaskLogItemDto(
              clientUuid: itemUuid,
              billingSource: TaskLogBillingSource.ettWorker,
              subjectId: subjectId,
              providerSubjectId: ett.providerSubjectId,
              taskId: ett.taskId,
              regularHours: ett.nominalHours,
              fileId: resolvedFileId,
            ),
          );
        }
      }

      // 3) Maquinaria externa (EXTERNAL_MACHINERY — Reglas H3 y H5)
      for (final mach in cmd.machineryAssets) {
        final asset = await (db.select(db.assets)
              ..where((a) => a.id.equals(mach.vehicleAssetId)))
            .getSingle();
        final isVehicle = asset.category == AssetCategory.vehicle.apiValue;
        final resolvedFileId = _resolveFileId(
          mach.fileId,
          mach.localFilePath,
          uploadQueue,
        );
        final fuelDistribution = CrewBatchCalculators.distributeFuelProportionally(
          isVehicle: isVehicle,
          totalFuel: mach.totalFuelLiters,
          taskLines: mach.taskLines,
        );

        for (var i = 0; i < mach.taskLines.length; i++) {
          final line = mach.taskLines[i];
          if (line.regularHours <= 0) continue;
          final itemUuid = line.clientUuid ?? _uuid.v4();
          final lineFuel = fuelDistribution[i];
          final id = await _insertBatchTaskLog(
            cmd: cmd,
            serverId: previousServerIdByClientUuid[itemUuid],
            clientUuid: itemUuid,
            billingSource: TaskLogBillingSource.externalMachinery,
            subjectId: mach.subjectId,
            providerSubjectId: mach.providerSubjectId,
            vehicleAssetId: mach.vehicleAssetId,
            taskId: line.taskId,
            regularHours: line.regularHours,
            fuelLiters: lineFuel,
            fuelFromOwnWarehouse: isVehicle && mach.fuelFromOwnWarehouse,
            fuelTankId:
                (isVehicle && mach.fuelFromOwnWarehouse) ? mach.fuelTankId : null,
            fileId: resolvedFileId,
            localFilePath: mach.localFilePath,
            workedAreaHa: workedAreaHa,
            rowVersion: currentRowVersion,
          );
          firstInsertedLocalId ??= id;
          dtoItems.add(
            CrewBatchTaskLogItemDto(
              clientUuid: itemUuid,
              billingSource: TaskLogBillingSource.externalMachinery,
              subjectId: mach.subjectId,
              providerSubjectId: mach.providerSubjectId,
              vehicleAssetId: mach.vehicleAssetId,
              taskId: line.taskId,
              regularHours: line.regularHours,
              fuelLiters: lineFuel,
              fuelFromOwnWarehouse: isVehicle && mach.fuelFromOwnWarehouse,
              fuelTankId:
                  (isVehicle && mach.fuelFromOwnWarehouse) ? mach.fuelTankId : null,
              fileId: resolvedFileId,
            ),
          );
        }
      }

      // 4) Encolado FIFO estricto (Regla H7): UPLOAD_FILE antes de UPSERT_CREW_BATCH
      await _enqueueBatchOutbox(
        cmd: cmd,
        workedAreaHa: workedAreaHa,
        currentRowVersion: currentRowVersion,
        isUpdateOnServer: isUpdateOnServer,
        firstInsertedLocalId: firstInsertedLocalId,
        uploadQueue: uploadQueue,
        dtoItems: dtoItems,
      );
    });
  }

  /// Anula un bloque en `DRAFT` o `REJECTED`.
  Future<void> deleteBatch({
    required int projectId,
    required int crewDailyLocalId,
    int? crewDailyServerId,
    required String closureBatchUuid,
  }) async {
    await db.transaction(() async {
      final rows = await (db.select(db.taskLogs)
            ..where(
              (t) =>
                  t.isDeleted.equals(false) &
                  t.closureBatchUuid.equals(closureBatchUuid),
            ))
          .get();
      if (rows.isEmpty) return;
      final status = TaskLogStatus.fromApi(rows.first.status);
      if (status == TaskLogStatus.validated ||
          status == TaskLogStatus.pendingValidation) {
        throw StateError('TASK_LOG_LOCKED_BY_ADMIN');
      }

      final hasSynced = rows.any((r) => r.serverId != null);
      final scopeKey = 'crew_daily:$crewDailyLocalId';
      final batchFileIds = rows.map((r) => r.fileId).whereType<String>().toSet();

      await (db.delete(db.syncOutboxTable)
            ..where(
              (o) =>
                  o.scopeKey.equals(scopeKey) &
                  (o.clientUuid.equals(closureBatchUuid) |
                      (batchFileIds.isNotEmpty
                          ? (o.entityType.equals('crew_batch_file') &
                              o.clientUuid.isIn(batchFileIds.toList()) &
                              o.status.isIn(['PENDING', 'FAILED']))
                          : const Constant(false))),
            ))
          .go();

      if (!hasSynced) {
        await (db.delete(db.taskLogs)
              ..where((t) => t.closureBatchUuid.equals(closureBatchUuid)))
            .go();
        return;
      }

      await (db.update(db.taskLogs)
            ..where((t) => t.closureBatchUuid.equals(closureBatchUuid)))
          .write(const TaskLogsCompanion(isDeleted: Value(true)));

      await syncEngine.enqueueMutation(
        endpoint: ApiEndpoints.resolve(ApiEndpoints.crewDailyBatchDetail, {
          'projectId': projectId,
          'crewDailyId': crewDailyServerId ?? 0,
          'batchUuid': closureBatchUuid,
        }),
        method: 'DELETE',
        entityType: 'crew_daily_batch_delete',
        entityLocalId: crewDailyLocalId,
        clientUuid: closureBatchUuid,
        scopeKey: scopeKey,
        payload: {
          'project_id': projectId,
          'crew_daily_local_id': crewDailyLocalId,
          'row_version': rows.first.rowVersion,
        },
      );
    });
  }

  Future<void> _enqueueBatchOutbox({
    required SaveCrewBatchCommand cmd,
    required double? workedAreaHa,
    required int currentRowVersion,
    required bool isUpdateOnServer,
    required int? firstInsertedLocalId,
    required List<({String fileId, String localPath})> uploadQueue,
    required List<CrewBatchTaskLogItemDto> dtoItems,
  }) async {
    final scopeKey = 'crew_daily:${cmd.crewDailyLocalId}';
    await (db.delete(db.syncOutboxTable)
          ..where(
            (o) =>
                o.scopeKey.equals(scopeKey) &
                o.entityType.equals('crew_daily_batch') &
                o.clientUuid.equals(cmd.closureBatchUuid) &
                o.status.isIn(['PENDING', 'FAILED']),
          ))
        .go();

    for (final file in uploadQueue) {
      await syncEngine.enqueueMutation(
        endpoint: ApiEndpoints.uploadFile,
        method: 'POST',
        entityType: 'crew_batch_file',
        entityLocalId: firstInsertedLocalId,
        clientUuid: file.fileId,
        scopeKey: scopeKey,
        payload: {
          'file_id': file.fileId,
          'local_file_path': file.localPath,
        },
      );
    }

    final requestDto = UpsertCrewDailyBatchRequestDto(
      closureBatchUuid: cmd.closureBatchUuid,
      rowVersion: isUpdateOnServer ? currentRowVersion : null,
      campaignId: cmd.campaignId,
      layerParcelCropId: cmd.layerParcelCropId,
      status: cmd.targetStatus,
      treesCount: cmd.treesCount,
      workedAreaHa: workedAreaHa,
      taskLogs: dtoItems,
    );

    final endpoint = isUpdateOnServer
        ? ApiEndpoints.resolve(ApiEndpoints.crewDailyBatchDetail, {
            'projectId': cmd.projectId,
            'crewDailyId': cmd.crewDailyServerId ?? 0,
            'batchUuid': cmd.closureBatchUuid,
          })
        : ApiEndpoints.resolve(ApiEndpoints.crewDailyBatches, {
            'projectId': cmd.projectId,
            'crewDailyId': cmd.crewDailyServerId ?? 0,
          });

    await syncEngine.enqueueMutation(
      endpoint: endpoint,
      method: isUpdateOnServer ? 'PUT' : 'POST',
      entityType: 'crew_daily_batch',
      entityLocalId: cmd.crewDailyLocalId,
      clientUuid: cmd.closureBatchUuid,
      scopeKey: scopeKey,
      payload: {
        ...requestDto.toJson(),
        'project_id': cmd.projectId,
        'crew_daily_local_id': cmd.crewDailyLocalId,
      },
    );
  }

  Future<List<int>> _pickEttSubjectsDeterministically({
    required int crewDailyLocalId,
    int? crewDailyServerId,
    required int providerSubjectId,
    required int workersCount,
    int? totalRequestedForProvider,
    Set<int> excludedSubjectIds = const {},
  }) async {
    final attendees = await (db.select(db.crewDailyWorkersTable)
          ..where(
            (w) =>
                w.crewDailyLocalId.equals(crewDailyLocalId) &
                w.isDeleted.equals(false) &
                w.attendanceStatus.equals('PRESENT') &
                w.relationshipType.equals(ProviderRelationType.ett.apiValue) &
                w.providerSubjectId.equals(providerSubjectId),
          ))
        .get();

    if ((totalRequestedForProvider ?? workersCount) > attendees.length) {
      throw StateError('ETT_WORKERS_EXCEED_ROLL_CALL');
    }

    final available = attendees
        .where((a) => !excludedSubjectIds.contains(a.subjectId))
        .toList();
    if (workersCount > available.length) {
      throw StateError('ETT_WORKERS_EXCEED_ROLL_CALL');
    }

    final existingLogs = await (db.select(db.taskLogs)
          ..where(
            (t) =>
                t.isDeleted.equals(false) &
                (t.crewDailyLocalId.equals(crewDailyLocalId) |
                    (crewDailyServerId != null
                        ? t.crewDailyId.equals(crewDailyServerId)
                        : const Constant(false))),
          ))
        .get();

    final hoursBySubject = <int, double>{};
    for (final log in existingLogs) {
      if (log.subjectId != null) {
        hoursBySubject.update(
          log.subjectId!,
          (v) => v + log.regularHours,
          ifAbsent: () => log.regularHours,
        );
      }
    }

    final sorted = available.map((a) => a.subjectId).toList()
      ..sort((a, b) {
        final cmp = (hoursBySubject[a] ?? 0.0).compareTo(hoursBySubject[b] ?? 0.0);
        return cmp != 0 ? cmp : a.compareTo(b);
      });
    return sorted.take(workersCount).toList(growable: false);
  }

  String? _resolveFileId(
    String? currentFileId,
    String? localFilePath,
    List<({String fileId, String localPath})> uploadQueue,
  ) {
    if (localFilePath != null && localFilePath.isNotEmpty) {
      final id = currentFileId ?? _uuid.v4();
      if (!uploadQueue.any((e) => e.fileId == id)) {
        uploadQueue.add((fileId: id, localPath: localFilePath));
      }
      return id;
    }
    return currentFileId;
  }

  Future<int> _insertBatchTaskLog({
    required SaveCrewBatchCommand cmd,
    int? serverId,
    required String clientUuid,
    required TaskLogBillingSource billingSource,
    required int? subjectId,
    int? providerSubjectId,
    int? vehicleAssetId,
    required int taskId,
    required double regularHours,
    double? fuelLiters,
    bool fuelFromOwnWarehouse = false,
    int? fuelTankId,
    String? fileId,
    String? localFilePath,
    required double? workedAreaHa,
    required int rowVersion,
  }) async {
    final localId = await db.into(db.taskLogs).insert(
          TaskLogsCompanion.insert(
            serverId: Value(serverId),
            clientUuid: clientUuid,
            campaignId: cmd.campaignId,
            workDate: cmd.workDate,
            subjectId: Value(subjectId),
            taskId: taskId,
            providerSubjectId: Value(providerSubjectId),
            vehicleAssetId: Value(vehicleAssetId),
            fuelTankId: Value(fuelTankId),
            fuelLiters: Value(fuelLiters),
            fuelFromOwnWarehouse: Value(fuelFromOwnWarehouse),
            regularHours: Value(regularHours),
            extraHours: const Value(0.0),
            crewDailyId: Value(cmd.crewDailyServerId),
            crewDailyLocalId: Value(cmd.crewDailyLocalId),
            closureBatchUuid: Value(cmd.closureBatchUuid),
            billingSource: Value(billingSource.apiValue),
            fileId: Value(fileId),
            localFilePath: Value(localFilePath),
            status: Value(cmd.targetStatus.apiValue),
            syncStatus: const Value('PENDING_SYNC'),
            rowVersion: Value(rowVersion),
          ),
        );

    await db.into(db.taskLogPlots).insert(
          TaskLogPlotsCompanion.insert(
            clientUuid: _uuid.v4(),
            taskLogId: localId,
            layerParcelCropId: Value(cmd.layerParcelCropId),
            crewDailyId: Value(cmd.crewDailyServerId),
            crewDailyLocalId: Value(cmd.crewDailyLocalId),
            workedAreaHa: Value(workedAreaHa),
            treesCount: Value(cmd.treesCount),
          ),
        );
    return localId;
  }
}
```

---

## 2. `CrewDailyBatchesSyncHandler` (`lib/core/sync/crew_daily_batches_sync_handler.dart`)

Implementa `SyncEntityHandler` respetando su firma exacta en `agrogenil-app` (`onSuccess` de 3 parámetros, `onFailure` leyendo `item.errorCode`):

```dart
import 'dart:convert';

import 'package:agrogenil/core/platform/io.dart';
import 'package:drift/drift.dart';

import '../database/app_database.dart';
import '../models/crews/crew_daily_batch_detail_dto.dart';
import '../network/api_endpoints.dart';
import '../network/http_client.dart';
import 'sync_entity_handler.dart';

class CrewDailyBatchesSyncHandler extends SyncEntityHandler {
  final AppDatabase db;
  final ApiClient api;

  CrewDailyBatchesSyncHandler({required this.db, required this.api});

  @override
  Set<String?> get supportedEntityTypes => const {
    'crew_batch_file',
    'crew_daily_batch',
    'crew_daily_batch_delete',
  };

  @override
  Future<PreparedSyncRequest?> prepare(SyncOutboxItem item) async {
    final payload = Map<String, Object?>.from(
      jsonDecode(item.payloadJson) as Map,
    );

    if (item.entityType == 'crew_batch_file') {
      final path = payload['local_file_path'];
      if (path is! String || path.isEmpty) {
        throw const FormatException('Missing local batch attachment');
      }
      final file = File(path);
      if (!await file.exists()) {
        throw FormatException('Batch attachment not found: $path');
      }
      final fileName = path.split(RegExp(r'[/\\]')).last;
      return PreparedSyncRequest(
        endpoint: ApiEndpoints.uploadFile,
        method: 'POST',
        payload: {
          'owner_type': 'crew',
          'owner_id': null,
          'name': fileName,
          'custom_type': 'DELIVERY_NOTE',
          'file': base64Encode(await file.readAsBytes()),
        },
      );
    }

    final crewDailyLocalId = payload['crew_daily_local_id'] as int?;
    final projectId = payload['project_id'] as int?;
    final daily = crewDailyLocalId == null
        ? null
        : await (db.select(db.crewDailiesTable)
              ..where((d) => d.localId.equals(crewDailyLocalId)))
            .getSingleOrNull();
    final crewDailyServerId = daily?.serverId;
    if (crewDailyServerId == null || projectId == null) {
      return null; // Espera a que el pase de lista tenga serverId en FIFO
    }

    if (item.entityType == 'crew_daily_batch_delete') {
      return PreparedSyncRequest(
        endpoint: ApiEndpoints.resolve(ApiEndpoints.crewDailyBatchDetail, {
          'projectId': projectId,
          'crewDailyId': crewDailyServerId,
          'batchUuid': item.clientUuid,
        }),
        method: 'DELETE',
        queryParameters: {'row_version': payload['row_version'] ?? 1},
      );
    }

    final requestBody = Map<String, Object?>.from(payload)
      ..remove('project_id')
      ..remove('crew_daily_local_id')
      ..remove('client_uuid');

    final isUpdate = item.method == 'PUT';
    return PreparedSyncRequest(
      endpoint: isUpdate
          ? ApiEndpoints.resolve(ApiEndpoints.crewDailyBatchDetail, {
              'projectId': projectId,
              'crewDailyId': crewDailyServerId,
              'batchUuid': item.clientUuid,
            })
          : ApiEndpoints.resolve(ApiEndpoints.crewDailyBatches, {
              'projectId': projectId,
              'crewDailyId': crewDailyServerId,
            }),
      method: item.method,
      payload: requestBody,
    );
  }

  @override
  Future<void> onSuccess(
    SyncOutboxItem item,
    Object? data,
    PreparedSyncRequest request,
  ) async {
    if (item.entityType == 'crew_batch_file') {
      if (data is Map) {
        final map = Map<String, Object?>.from(data);
        final tempFileId = item.clientUuid;
        final serverFileId = map['id'] as String? ?? tempFileId;
        final fileName = map['file_name'] as String? ?? map['name'] as String?;
        await (db.update(db.taskLogs)
              ..where((t) => t.fileId.equals(tempFileId)))
            .write(
          TaskLogsCompanion(
            fileId: Value(serverFileId),
            fileName: Value(fileName),
            localFilePath: const Value(null),
          ),
        );
        if (serverFileId != tempFileId && item.scopeKey != null) {
          final pendingBatches = await (db.select(db.syncOutboxTable)
                ..where(
                  (o) =>
                      o.scopeKey.equals(item.scopeKey!) &
                      o.entityType.equals('crew_daily_batch') &
                      o.status.isIn(['PENDING', 'FAILED']),
                ))
              .get();
          for (final batchItem in pendingBatches) {
            if (!batchItem.payloadJson.contains(tempFileId)) continue;
            await (db.update(db.syncOutboxTable)
                  ..where((o) => o.id.equals(batchItem.id)))
                .write(
              SyncOutboxTableCompanion(
                payloadJson: Value(
                  batchItem.payloadJson.replaceAll(tempFileId, serverFileId),
                ),
              ),
            );
          }
        }
      }
      return;
    }

    if (item.entityType == 'crew_daily_batch_delete') {
      await (db.delete(db.taskLogs)
            ..where((t) => t.closureBatchUuid.equals(item.clientUuid)))
          .go();
      return;
    }

    if (data is! Map) return;
    final detail = CrewDailyBatchDetailDto.fromJson(
      Map<String, Object?>.from(data),
    );
    for (final serverLog in detail.taskLogs) {
      await (db.update(db.taskLogs)
            ..where((t) => t.clientUuid.equals(serverLog.clientUuid)))
          .write(
        TaskLogsCompanion(
          serverId: Value(serverLog.id),
          crewDailyId: Value(detail.crewDailyId),
          rowVersion: Value(detail.rowVersion),
          status: Value(detail.status.apiValue),
          fileName: Value(serverLog.fileName),
          rejectionReason: Value(detail.rejectionReason),
          syncStatus: const Value('SYNCED'),
        ),
      );
    }
  }

  @override
  Future<void> onFailure(SyncOutboxItem item, String status) async {
    if (item.entityType != 'crew_daily_batch' &&
        item.entityType != 'crew_daily_batch_delete') {
      return;
    }

    switch (item.errorCode) {
      case 'TASK_LOG_LOCKED_BY_ADMIN':
        final payload = Map<String, Object?>.from(
          jsonDecode(item.payloadJson) as Map,
        );
        final projectId = payload['project_id'] as int?;
        final crewDailyLocalId = payload['crew_daily_local_id'] as int?;
        final daily = crewDailyLocalId == null
            ? null
            : await (db.select(db.crewDailiesTable)
                  ..where((d) => d.localId.equals(crewDailyLocalId)))
                .getSingleOrNull();
        String resolvedStatus = 'PENDING_VALIDATION';
        int? resolvedRowVersion;
        if (projectId != null && daily?.serverId != null) {
          try {
            final res = await api.get<Map<String, Object?>>(
              ApiEndpoints.resolve(ApiEndpoints.crewDailyBatchDetail, {
                'projectId': projectId,
                'crewDailyId': daily!.serverId!,
                'batchUuid': item.clientUuid,
              }),
            );
            if (res.isSuccess && res.data != null) {
              final detail = CrewDailyBatchDetailDto.fromJson(res.data!);
              resolvedStatus = detail.status.apiValue;
              resolvedRowVersion = detail.rowVersion;
            }
          } catch (_) {}
        }
        await (db.update(db.taskLogs)
              ..where((t) => t.closureBatchUuid.equals(item.clientUuid)))
            .write(
          TaskLogsCompanion(
            status: Value(resolvedStatus),
            rowVersion: resolvedRowVersion != null
                ? Value(resolvedRowVersion)
                : const Value.absent(),
            syncStatus: const Value('SYNCED'),
          ),
        );
        break;
      case 'DUPLICATE_PARCEL_BATCH':
      case 'ETT_WORKERS_EXCEED_ROLL_CALL':
        await (db.update(db.taskLogs)
              ..where((t) => t.closureBatchUuid.equals(item.clientUuid)))
            .write(
          TaskLogsCompanion(
            syncStatus: const Value('FAILED'),
            rejectionReason: Value(item.lastError ?? item.errorCode),
          ),
        );
        break;
      case 'ROW_VERSION_CONFLICT':
        await (db.update(db.taskLogs)
              ..where((t) => t.closureBatchUuid.equals(item.clientUuid)))
            .write(const TaskLogsCompanion(syncStatus: Value('CONFLICT')));
        break;
    }
  }
}
```

> **Registro en `SyncEngine` (`lib/core/sync/sync_engine.dart`):** Añadir `registerHandler(CrewDailyBatchesSyncHandler(db: db, api: apiClient));` en el constructor de `SyncEngine` junto a `CrewsSyncHandler` y `TasksSyncHandler`.

---

## 3. Sincronización en Tiempo Real (Reverb WS)

Cuando `ReverbSocketClient` reciba eventos de actualización, validación o rechazo sobre `task_logs` o `crew_daily` del proyecto activo, disparar `ContextSyncService.syncDelta()` (o refresco de `GET .../batches/{batchUuid}`) para que un bloque pasado a **`REJECTED`** en el CRM quede reabierto inmediatamente en el móvil con su `rejectionReason`.
