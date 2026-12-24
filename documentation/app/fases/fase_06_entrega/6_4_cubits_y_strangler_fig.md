# Fase 6.4: `CrewDailyBatchesCubit` (`store_cubits/crews_diary/`), Loader/Validator y Strangler Fig

> **Anterior:** [6.3 Repositorio y SyncHandler](./6_3_repositorio_y_sync_handler.md) | [Índice](./00_indice.md) | **Siguiente:** [6.5 Vistas UI y Verificación](./6_5_vistas_ui_cierre_legacy_y_verificacion.md)

---

## 1. Arquitectura Strangler Fig y Segregación SRP

- `CrewDailyBatchDraft`, `CrewDailyBatchesState` y `CrewDailyBatchesCubit` viven en `lib/core/store_cubits/crews_diary/` y se exportan en `lib/core/store_cubits.dart`.
- **Principio Rector Innegociable (Modelo Único `TaskLogs`):** `CrewDailyBatchDraft` es únicamente una proyección de edición directa sobre los `TaskLogs` de un `closureBatchUuid` (tanto en creación como en edición), nunca un modelo paralelo desacoplado de los partes.
- **SSoT = Drift SQLite y Cubit delgado:** el Cubit **no** inyecta ni consulta `AppDatabase` ni `ApiClient` directamente; delega lecturas/reconstrucción en `CrewDailyBatchDraftLoader` y `CrewDailyBatchesRepository`, y validaciones contra BD en `CrewDailyBatchValidator`.
- **Convivencia Strangler Fig:** se conserva intacto `CrewsDiaryCubit` (Fase 3: Pase de Lista) y se registra `CrewDailyBatchesCubit` en DI / `MultiBlocProvider`.

---

## 2. Modelos de Borrador (`lib/core/store_cubits/crews_diary/crew_daily_batch_draft.dart`)

```dart
import '../../models/tasks/task_log_enums.dart';

class EventualLineDraft {
  final String? clientUuid;
  final int subjectId;
  final String fullName;
  final int? taskId;
  final double regularHours;
  final double maxPendingHours;

  const EventualLineDraft({
    this.clientUuid,
    required this.subjectId,
    required this.fullName,
    this.taskId,
    required this.regularHours,
    this.maxPendingHours = 0.0,
  });

  EventualLineDraft copyWith({
    String? clientUuid,
    int? taskId,
    double? regularHours,
  }) => EventualLineDraft(
    clientUuid: clientUuid ?? this.clientUuid,
    subjectId: subjectId,
    fullName: fullName,
    taskId: taskId ?? this.taskId,
    regularHours: regularHours ?? this.regularHours,
    maxPendingHours: maxPendingHours,
  );
}

class EttLineDraft {
  final String lineId;
  final int providerSubjectId;
  final String providerName;
  final int maxRollCallWorkers;
  final int workersCount;
  final double nominalHours;
  final int? taskId;
  final bool hasInvalidDefaultTaskWarning;
  final String? fileId;
  final String? fileName;
  final String? localFilePath;

  const EttLineDraft({
    required this.lineId,
    required this.providerSubjectId,
    required this.providerName,
    required this.maxRollCallWorkers,
    required this.workersCount,
    required this.nominalHours,
    this.taskId,
    this.hasInvalidDefaultTaskWarning = false,
    this.fileId,
    this.fileName,
    this.localFilePath,
  });

  bool get hasAttachment =>
      (fileId != null && fileId!.isNotEmpty) ||
      (localFilePath != null && localFilePath!.isNotEmpty);

  EttLineDraft copyWith({
    int? workersCount,
    double? nominalHours,
    int? taskId,
    bool clearTaskId = false,
    bool? hasInvalidDefaultTaskWarning,
    String? fileId,
    String? fileName,
    String? localFilePath,
  }) => EttLineDraft(
    lineId: lineId,
    providerSubjectId: providerSubjectId,
    providerName: providerName,
    maxRollCallWorkers: maxRollCallWorkers,
    workersCount: workersCount ?? this.workersCount,
    nominalHours: nominalHours ?? this.nominalHours,
    taskId: clearTaskId ? null : (taskId ?? this.taskId),
    hasInvalidDefaultTaskWarning:
        hasInvalidDefaultTaskWarning ?? this.hasInvalidDefaultTaskWarning,
    fileId: fileId ?? this.fileId,
    fileName: fileName ?? this.fileName,
    localFilePath: localFilePath ?? this.localFilePath,
  );
}

class ExternalMachineryTaskLineDraft {
  final String? clientUuid;
  final int taskId;
  final double regularHours;

  const ExternalMachineryTaskLineDraft({
    this.clientUuid,
    required this.taskId,
    required this.regularHours,
  });
}

class ExternalMachineryAssetDraft {
  final int providerSubjectId;
  final String providerName;
  final int vehicleAssetId;
  final String assetName;
  final bool isVehicle; // AssetCategory.vehicle
  final int? subjectId; // Opcional (MACHINERY_OPERATOR o null en aperos)
  final String? driverName;
  final bool fuelFromOwnWarehouse;
  final int? fuelTankId;
  final double? totalFuelLiters;
  final String? fileId;
  final String? fileName;
  final String? localFilePath;
  final List<ExternalMachineryTaskLineDraft> taskLines;

  const ExternalMachineryAssetDraft({
    required this.providerSubjectId,
    required this.providerName,
    required this.vehicleAssetId,
    required this.assetName,
    required this.isVehicle,
    this.subjectId,
    this.driverName,
    this.fuelFromOwnWarehouse = false,
    this.fuelTankId,
    this.totalFuelLiters,
    this.fileId,
    this.fileName,
    this.localFilePath,
    this.taskLines = const [],
  });

  bool get hasAttachment =>
      (fileId != null && fileId!.isNotEmpty) ||
      (localFilePath != null && localFilePath!.isNotEmpty);

  double get totalHours =>
      taskLines.fold<double>(0.0, (acc, l) => acc + l.regularHours);
}

class CrewDailyBatchDraft {
  final String closureBatchUuid;
  final bool isNew;
  final int projectId;
  final int crewDailyLocalId;
  final int? crewDailyServerId;
  final String workDate;
  final int? campaignId;
  final int? layerParcelCropId;
  final double? workedAreaHa;
  final int? defaultTaskId;
  final int? treesCount;
  final TaskLogStatus status;
  final String? rejectionReason;
  final int rowVersion;
  final List<EventualLineDraft> eventuals;
  final List<EttLineDraft> ettItems;
  final List<ExternalMachineryAssetDraft> machineryItems;

  const CrewDailyBatchDraft({
    required this.closureBatchUuid,
    required this.isNew,
    required this.projectId,
    required this.crewDailyLocalId,
    this.crewDailyServerId,
    required this.workDate,
    this.campaignId,
    this.layerParcelCropId,
    this.workedAreaHa,
    this.defaultTaskId,
    this.treesCount,
    this.status = TaskLogStatus.draft,
    this.rejectionReason,
    this.rowVersion = 1,
    this.eventuals = const [],
    this.ettItems = const [],
    this.machineryItems = const [],
  });

  bool get isReadOnly =>
      status == TaskLogStatus.pendingValidation ||
      status == TaskLogStatus.validated;

  bool get canDelete =>
      !isNew &&
      (status == TaskLogStatus.draft || status == TaskLogStatus.rejected);

  CrewDailyBatchDraft copyWith({
    int? campaignId,
    int? layerParcelCropId,
    double? workedAreaHa,
    int? defaultTaskId,
    int? treesCount,
    bool clearTreesCount = false,
    TaskLogStatus? status,
    String? rejectionReason,
    List<EventualLineDraft>? eventuals,
    List<EttLineDraft>? ettItems,
    List<ExternalMachineryAssetDraft>? machineryItems,
  }) => CrewDailyBatchDraft(
    closureBatchUuid: closureBatchUuid,
    isNew: isNew,
    projectId: projectId,
    crewDailyLocalId: crewDailyLocalId,
    crewDailyServerId: crewDailyServerId,
    workDate: workDate,
    campaignId: campaignId ?? this.campaignId,
    layerParcelCropId: layerParcelCropId ?? this.layerParcelCropId,
    workedAreaHa: workedAreaHa ?? this.workedAreaHa,
    defaultTaskId: defaultTaskId ?? this.defaultTaskId,
    treesCount: clearTreesCount ? null : (treesCount ?? this.treesCount),
    status: status ?? this.status,
    rejectionReason: rejectionReason ?? this.rejectionReason,
    rowVersion: rowVersion,
    eventuals: eventuals ?? this.eventuals,
    ettItems: ettItems ?? this.ettItems,
    machineryItems: machineryItems ?? this.machineryItems,
  );
}
```

---

## 3. Estado Inmutable (`lib/core/store_cubits/crews_diary/crew_daily_batches_state.dart`)

```dart
import '../../models/crews/crew_diary_calendar_dto.dart';
import '../../models/crews/crew_diary_day_summary_dto.dart';
import 'crew_daily_batch_draft.dart';

export 'crew_daily_batch_draft.dart';

class CrewDailyBatchesState {
  final bool isLoading;
  final bool isSaving;
  final String selectedYearMonth; // YYYY-MM
  final String selectedDate; // YYYY-MM-DD
  final List<CrewDailyCalendarItemDto> calendarDays;
  final List<CrewDailyByDateItemDto> crewsOfDay;
  final CrewDailyBatchDraft? activeBatch;
  final Set<int> blockedParcelIds;
  final String? validationError;

  const CrewDailyBatchesState({
    this.isLoading = false,
    this.isSaving = false,
    this.selectedYearMonth = '',
    this.selectedDate = '',
    this.calendarDays = const [],
    this.crewsOfDay = const [],
    this.activeBatch,
    this.blockedParcelIds = const {},
    this.validationError,
  });

  CrewDailyBatchesState copyWith({
    bool? isLoading,
    bool? isSaving,
    String? selectedYearMonth,
    String? selectedDate,
    List<CrewDailyCalendarItemDto>? calendarDays,
    List<CrewDailyByDateItemDto>? crewsOfDay,
    CrewDailyBatchDraft? activeBatch,
    Set<int>? blockedParcelIds,
    String? validationError,
  }) => CrewDailyBatchesState(
    isLoading: isLoading ?? this.isLoading,
    isSaving: isSaving ?? this.isSaving,
    selectedYearMonth: selectedYearMonth ?? this.selectedYearMonth,
    selectedDate: selectedDate ?? this.selectedDate,
    calendarDays: calendarDays ?? this.calendarDays,
    crewsOfDay: crewsOfDay ?? this.crewsOfDay,
    activeBatch: activeBatch ?? this.activeBatch,
    blockedParcelIds: blockedParcelIds ?? this.blockedParcelIds,
    validationError: validationError,
  );
}
```

---

## 4. Loader de Borradores (`lib/core/repositories/crews_diary/crew_daily_batch_draft_loader.dart`)

Encapsula toda la reconstrucción desde Drift (`TaskLogs`, `TaskLogPlots`, `CrewDailyWorkersTable`, `Suppliers`, `Assets`, `Workers`):

```dart
import 'dart:convert';

import 'package:drift/drift.dart';
import 'package:uuid/uuid.dart';

import '../../database/app_database.dart';
import '../../models/crews/crew_diary_day_summary_dto.dart';
import '../../models/master/master_enums.dart';
import '../../models/tasks/task_log_enums.dart';
import '../../store_cubits/crews_diary/crew_daily_batch_draft.dart';

class CrewDailyBatchDraftLoader {
  final AppDatabase db;
  final Uuid _uuid;

  const CrewDailyBatchDraftLoader({
    required this.db,
    Uuid uuid = const Uuid(),
  }) : _uuid = uuid;

  Future<bool> isTaskAllowedForSupplier({
    required int providerSubjectId,
    required int taskId,
  }) async {
    final supplier = await (db.select(db.suppliers)
          ..where((s) => s.id.equals(providerSubjectId)))
        .getSingleOrNull();
    if (supplier == null) return false;
    final allowedIds = (jsonDecode(supplier.taskIds) as List<Object?>)
        .map((e) => e as int)
        .toList(growable: false);
    return allowedIds.contains(taskId);
  }

  /// Creación: precarga eventuales con horas pendientes y proveedores ETT de la cuadrilla.
  Future<CrewDailyBatchDraft> buildNewDraft({
    required int projectId,
    required CrewDailyByDateItemDto crewSummary,
    required String workDate,
    int? defaultTaskId,
  }) async {
    final crewDailyLocalId = crewSummary.crewDailyLocalId ?? 0;
    final eventuals = crewSummary.pendingEventuals
        .map(
          (e) => EventualLineDraft(
            subjectId: e.subjectId,
            fullName: e.fullName,
            taskId: defaultTaskId,
            regularHours: e.pendingHours,
            maxPendingHours: e.pendingHours,
          ),
        )
        .toList();

    final ettItems = <EttLineDraft>[];
    for (final ett in crewSummary.pendingEtt) {
      final defaultAllowed = defaultTaskId != null &&
          await isTaskAllowedForSupplier(
            providerSubjectId: ett.providerSubjectId,
            taskId: defaultTaskId,
          );
      final pendingWorkersCount = await _countPendingEttWorkers(
        crewDailyLocalId: crewDailyLocalId,
        crewDailyServerId: crewSummary.crewDailyId,
        providerSubjectId: ett.providerSubjectId,
      );
      final initialWorkersCount =
          pendingWorkersCount > 0 ? pendingWorkersCount : ett.rollCallWorkersCount;
      final nominal = initialWorkersCount > 0
          ? double.parse((ett.pendingHours / initialWorkersCount).toStringAsFixed(2))
          : 0.0;

      ettItems.add(
        EttLineDraft(
          lineId: _uuid.v4(),
          providerSubjectId: ett.providerSubjectId,
          providerName: ett.providerName,
          maxRollCallWorkers: ett.rollCallWorkersCount,
          workersCount: initialWorkersCount,
          nominalHours: nominal,
          taskId: defaultAllowed ? defaultTaskId : null,
          hasInvalidDefaultTaskWarning: defaultTaskId != null && !defaultAllowed,
        ),
      );
    }

    return CrewDailyBatchDraft(
      closureBatchUuid: _uuid.v4(),
      isNew: true,
      projectId: projectId,
      crewDailyLocalId: crewDailyLocalId,
      crewDailyServerId: crewSummary.crewDailyId > 0 ? crewSummary.crewDailyId : null,
      workDate: workDate,
      defaultTaskId: defaultTaskId,
      eventuals: eventuals,
      ettItems: ettItems,
      machineryItems: const [],
    );
  }

  /// Edición: reconstruye el borrador exclusivamente desde los `TaskLogs` guardados en el lote.
  Future<CrewDailyBatchDraft?> loadExistingDraft({
    required int projectId,
    required CrewDailyByDateItemDto crewSummary,
    required String workDate,
    required String closureBatchUuid,
  }) async {
    final logs = await (db.select(db.taskLogs)
          ..where(
            (t) =>
                t.isDeleted.equals(false) &
                t.closureBatchUuid.equals(closureBatchUuid),
          ))
        .get();
    if (logs.isEmpty) return null;

    final first = logs.first;
    // Regla H1: leer treesCount y workedAreaHa con MAX agrupado por lote y parcela
    final plotStats = await db.customSelect(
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
      variables: [Variable.withString(closureBatchUuid)],
    ).getSingleOrNull();

    final eventuals = <EventualLineDraft>[];
    final ettByGroup = <({int providerId, int taskId}), List<TaskLog>>{};
    final machByAsset = <int, List<TaskLog>>{};

    for (final l in logs) {
      final source = TaskLogBillingSource.fromApi(l.billingSource);
      if (source == TaskLogBillingSource.ownWorker && l.subjectId != null) {
        final w = await (db.select(db.workers)
              ..where((wk) => wk.subjectId.equals(l.subjectId!))
              ..limit(1))
            .getSingleOrNull();
        eventuals.add(
          EventualLineDraft(
            clientUuid: l.clientUuid,
            subjectId: l.subjectId!,
            fullName: '${w?.name ?? ''} ${w?.surname ?? ''}'.trim(),
            taskId: l.taskId,
            regularHours: l.regularHours,
          ),
        );
      } else if (source == TaskLogBillingSource.ettWorker &&
          l.providerSubjectId != null) {
        ettByGroup
            .putIfAbsent((providerId: l.providerSubjectId!, taskId: l.taskId), () => [])
            .add(l);
      } else if (source == TaskLogBillingSource.externalMachinery &&
          l.vehicleAssetId != null) {
        machByAsset.putIfAbsent(l.vehicleAssetId!, () => []).add(l);
      }
    }

    final crewDailyLocalId = crewSummary.crewDailyLocalId ?? 0;
    final ettItems = await _buildExistingEttItems(crewDailyLocalId, ettByGroup);
    final machineryItems = await _buildExistingMachineryItems(crewDailyLocalId, machByAsset);

    return CrewDailyBatchDraft(
      closureBatchUuid: closureBatchUuid,
      isNew: false,
      projectId: projectId,
      crewDailyLocalId: crewDailyLocalId,
      crewDailyServerId: crewSummary.crewDailyId > 0 ? crewSummary.crewDailyId : null,
      workDate: workDate,
      campaignId: first.campaignId,
      layerParcelCropId: plotStats?.readNullable<int>('parcel_id'),
      workedAreaHa: plotStats?.readNullable<double>('worked_area_ha'),
      treesCount: plotStats?.readNullable<int>('trees_count'),
      status: TaskLogStatus.fromApi(first.status),
      rejectionReason: first.rejectionReason,
      rowVersion: first.rowVersion,
      eventuals: eventuals,
      ettItems: ettItems,
      machineryItems: machineryItems,
    );
  }

  /// Lista eventuales de la cuadrilla no presentes en el bloque actual (botón `+`).
  Future<List<EventualLineDraft>> loadRestorableEventuals(
    CrewDailyBatchDraft batch,
  ) async {
    final currentSubjects = batch.eventuals.map((e) => e.subjectId).toSet();
    final attendees = await (db.select(db.crewDailyWorkersTable)
          ..where(
            (w) =>
                w.crewDailyLocalId.equals(batch.crewDailyLocalId) &
                w.isDeleted.equals(false) &
                w.attendanceStatus.equals('PRESENT') &
                w.workerType.equals('EVENTUAL') &
                w.relationshipType.isNull(),
          ))
        .get();

    final candidates =
        attendees.where((a) => !currentSubjects.contains(a.subjectId)).toList();
    if (candidates.isEmpty) return const [];

    final candidateIds = candidates.map((c) => c.subjectId).toList();
    final otherLogs = await (db.select(db.taskLogs)
          ..where(
            (t) =>
                t.isDeleted.equals(false) &
                t.billingSource.isIn([
                  TaskLogBillingSource.ownWorker.apiValue,
                  TaskLogBillingSource.ettWorker.apiValue,
                ]) &
                t.subjectId.isIn(candidateIds) &
                (t.crewDailyLocalId.equals(batch.crewDailyLocalId) |
                    (batch.crewDailyServerId != null
                        ? t.crewDailyId.equals(batch.crewDailyServerId!)
                        : const Constant(false))),
          ))
        .get();

    final assignedBySubject = <int, double>{};
    for (final l in otherLogs) {
      if (l.closureBatchUuid == batch.closureBatchUuid || l.subjectId == null) {
        continue;
      }
      assignedBySubject.update(
        l.subjectId!,
        (v) => v + l.regularHours,
        ifAbsent: () => l.regularHours,
      );
    }

    return candidates
        .map((w) {
          final pending = (w.standardHours - (assignedBySubject[w.subjectId] ?? 0.0))
              .clamp(0.0, w.standardHours)
              .toDouble();
          return EventualLineDraft(
            subjectId: w.subjectId,
            fullName: w.displayName,
            taskId: batch.defaultTaskId,
            regularHours: pending,
            maxPendingHours: pending,
          );
        })
        .toList(growable: false);
  }

  /// Lista conductores `MACHINERY_OPERATOR` del proveedor y determina el precargado.
  Future<({List<LocalCrewDailyWorker> operators, int? preselectedSubjectId})>
      loadExternalMachineryOperators({
    required int crewDailyLocalId,
    required int providerSubjectId,
    int? assetEmployeeSubjectId,
  }) async {
    final operators = await (db.select(db.crewDailyWorkersTable)
          ..where(
            (w) =>
                w.crewDailyLocalId.equals(crewDailyLocalId) &
                w.isDeleted.equals(false) &
                w.attendanceStatus.equals('PRESENT') &
                w.providerSubjectId.equals(providerSubjectId) &
                w.relationshipType.equals(
                  ProviderRelationType.machineryOperator.apiValue,
                ),
          ))
        .get();
    final hasPreselected =
        assetEmployeeSubjectId != null &&
        operators.any((o) => o.subjectId == assetEmployeeSubjectId);
    return (
      operators: operators,
      preselectedSubjectId: hasPreselected ? assetEmployeeSubjectId : null,
    );
  }

  Future<int> _countPendingEttWorkers({
    required int crewDailyLocalId,
    required int crewDailyServerId,
    required int providerSubjectId,
  }) async {
    final ettAttendees = await (db.select(db.crewDailyWorkersTable)
          ..where(
            (w) =>
                w.crewDailyLocalId.equals(crewDailyLocalId) &
                w.isDeleted.equals(false) &
                w.attendanceStatus.equals('PRESENT') &
                w.relationshipType.equals(ProviderRelationType.ett.apiValue) &
                w.providerSubjectId.equals(providerSubjectId),
          ))
        .get();
    final ettSubjectIds = ettAttendees.map((a) => a.subjectId).toList();
    if (ettSubjectIds.isEmpty) return 0;

    final ettLogs = await (db.select(db.taskLogs)
          ..where(
            (t) =>
                t.isDeleted.equals(false) &
                t.billingSource.isIn([
                  TaskLogBillingSource.ownWorker.apiValue,
                  TaskLogBillingSource.ettWorker.apiValue,
                ]) &
                t.subjectId.isIn(ettSubjectIds) &
                (t.crewDailyLocalId.equals(crewDailyLocalId) |
                    (crewDailyServerId > 0
                        ? t.crewDailyId.equals(crewDailyServerId)
                        : const Constant(false))),
          ))
        .get();
    final assignedBySubject = <int, double>{};
    for (final log in ettLogs) {
      if (log.subjectId != null) {
        assignedBySubject.update(
          log.subjectId!,
          (v) => v + log.regularHours,
          ifAbsent: () => log.regularHours,
        );
      }
    }
    return ettAttendees
        .where((a) => (assignedBySubject[a.subjectId] ?? 0.0) < a.standardHours - 0.001)
        .length;
  }

  Future<List<EttLineDraft>> _buildExistingEttItems(
    int crewDailyLocalId,
    Map<({int providerId, int taskId}), List<TaskLog>> ettByGroup,
  ) async {
    final items = <EttLineDraft>[];
    for (final entry in ettByGroup.entries) {
      final sample = entry.value.first;
      final supplier = await (db.select(db.suppliers)
            ..where((s) => s.id.equals(entry.key.providerId)))
          .getSingleOrNull();
      final ettAttendees = await (db.select(db.crewDailyWorkersTable)
            ..where(
              (w) =>
                  w.crewDailyLocalId.equals(crewDailyLocalId) &
                  w.isDeleted.equals(false) &
                  w.attendanceStatus.equals('PRESENT') &
                  w.relationshipType.equals(ProviderRelationType.ett.apiValue) &
                  w.providerSubjectId.equals(entry.key.providerId),
            ))
          .get();
      items.add(
        EttLineDraft(
          lineId: _uuid.v4(),
          providerSubjectId: entry.key.providerId,
          providerName: supplier?.commercialName ?? supplier?.name ?? 'ETT',
          maxRollCallWorkers: ettAttendees.length,
          workersCount: entry.value.length,
          nominalHours: sample.regularHours,
          taskId: entry.key.taskId,
          fileId: sample.fileId,
          fileName: sample.fileName,
          localFilePath: sample.localFilePath,
        ),
      );
    }
    return items;
  }

  Future<List<ExternalMachineryAssetDraft>> _buildExistingMachineryItems(
    int crewDailyLocalId,
    Map<int, List<TaskLog>> machByAsset,
  ) async {
    final items = <ExternalMachineryAssetDraft>[];
    for (final entry in machByAsset.entries) {
      final sample = entry.value.first;
      final asset = await (db.select(db.assets)
            ..where((a) => a.id.equals(entry.key)))
          .getSingleOrNull();
      final supplier = sample.providerSubjectId == null
          ? null
          : await (db.select(db.suppliers)
                ..where((s) => s.id.equals(sample.providerSubjectId!)))
              .getSingleOrNull();
      final totalFuel = entry.value.fold<double>(
        0.0,
        (acc, l) => acc + (l.fuelLiters ?? 0.0),
      );
      final driverName = sample.subjectId == null
          ? null
          : await _resolveDriverName(crewDailyLocalId, sample.subjectId!);
      items.add(
        ExternalMachineryAssetDraft(
          providerSubjectId: sample.providerSubjectId ?? 0,
          providerName: supplier?.commercialName ?? supplier?.name ?? 'Proveedor',
          vehicleAssetId: entry.key,
          assetName: asset?.name ?? 'Activo ${entry.key}',
          isVehicle: asset?.category == AssetCategory.vehicle.apiValue,
          subjectId: sample.subjectId,
          driverName: driverName,
          fuelFromOwnWarehouse: sample.fuelFromOwnWarehouse,
          fuelTankId: sample.fuelTankId,
          totalFuelLiters: totalFuel > 0 ? totalFuel : null,
          fileId: sample.fileId,
          fileName: sample.fileName,
          localFilePath: sample.localFilePath,
          taskLines: entry.value
              .map(
                (l) => ExternalMachineryTaskLineDraft(
                  clientUuid: l.clientUuid,
                  taskId: l.taskId,
                  regularHours: l.regularHours,
                ),
              )
              .toList(growable: false),
        ),
      );
    }
    return items;
  }

  Future<String?> _resolveDriverName(int crewDailyLocalId, int subjectId) async {
    final rollCallDriver = await (db.select(db.crewDailyWorkersTable)
          ..where(
            (w) =>
                w.crewDailyLocalId.equals(crewDailyLocalId) &
                w.subjectId.equals(subjectId),
          )
          ..limit(1))
        .getSingleOrNull();
    if (rollCallDriver != null && rollCallDriver.displayName.isNotEmpty) {
      return rollCallDriver.displayName;
    }
    final worker = await (db.select(db.workers)
          ..where((wk) => wk.subjectId.equals(subjectId))
          ..limit(1))
        .getSingleOrNull();
    final full = '${worker?.name ?? ''} ${worker?.surname ?? ''}'.trim();
    return full.isNotEmpty ? full : null;
  }
}
```

---

## 5. Validador de Negocio (`lib/core/repositories/crews_diary/crew_daily_batch_validator.dart`)

```dart
import 'dart:convert';

import '../../database/app_database.dart';
import '../../models/master/master_enums.dart';
import '../../models/tasks/task_log_enums.dart';
import '../../store_cubits/crews_diary/crew_daily_batch_draft.dart';

class CrewDailyBatchValidator {
  final AppDatabase db;

  const CrewDailyBatchValidator({required this.db});

  Future<String?> validateDraft({
    required CrewDailyBatchDraft batch,
    required Set<int> blockedParcelIds,
    required TaskLogStatus target,
  }) async {
    if (batch.layerParcelCropId == null || batch.campaignId == null) {
      return 'PARCEL_REQUIRED';
    }
    if (blockedParcelIds.contains(batch.layerParcelCropId)) {
      return 'DUPLICATE_PARCEL_BATCH';
    }
    if ((batch.treesCount ?? 0) < 0) {
      return 'INVALID_TREES_COUNT';
    }
    final hasAnyLine =
        batch.eventuals.any((e) => e.regularHours > 0) ||
        batch.ettItems.isNotEmpty ||
        batch.machineryItems.isNotEmpty;
    if (!hasAnyLine) {
      return 'BATCH_EMPTY_TASK_LOGS';
    }

    for (final ev in batch.eventuals) {
      if (ev.regularHours > 0) {
        if (ev.taskId == null) return 'EVENTUAL_TASK_REQUIRED';
        if (!await _isCrewManualTask(ev.taskId!)) {
          return 'EVENTUAL_TASK_PRL_INVALID';
        }
      }
    }

    final ettError = await _validateEttItems(batch.ettItems, target);
    if (ettError != null) return ettError;

    return _validateMachineryItems(batch, target);
  }

  Future<String?> _validateEttItems(
    List<EttLineDraft> ettItems,
    TaskLogStatus target,
  ) async {
    final ettCountByProvider = <int, int>{};
    for (final ett in ettItems) {
      final totalForProvider = ettCountByProvider.update(
        ett.providerSubjectId,
        (v) => v + ett.workersCount,
        ifAbsent: () => ett.workersCount,
      );
      if (totalForProvider > ett.maxRollCallWorkers) {
        return 'ETT_WORKERS_EXCEED_ROLL_CALL';
      }
      if (ett.workersCount <= 0 || ett.nominalHours <= 0 || ett.taskId == null) {
        return 'ETT_INVALID_FIELDS';
      }
      if (!await _isCrewManualTask(ett.taskId!)) {
        return 'ETT_TASK_PRL_INVALID';
      }
      final allowedTaskIds = await _supplierTaskIds(ett.providerSubjectId);
      if (!allowedTaskIds.contains(ett.taskId)) {
        return 'ETT_TASK_NOT_ALLOWED_FOR_SUPPLIER';
      }
      if (target == TaskLogStatus.pendingValidation && !ett.hasAttachment) {
        return 'ETT_ATTACHMENT_REQUIRED';
      }
    }
    return null;
  }

  Future<String?> _validateMachineryItems(
    CrewDailyBatchDraft batch,
    TaskLogStatus target,
  ) async {
    for (final mach in batch.machineryItems) {
      if (mach.taskLines.isEmpty) return 'MACHINERY_TASKS_REQUIRED';
      final allowedTaskIds = await _supplierTaskIds(mach.providerSubjectId);
      final assetTasks = await (db.select(db.projectAssetTasks)
            ..where(
              (pat) =>
                  pat.projectId.equals(batch.projectId) &
                  pat.assetId.equals(mach.vehicleAssetId),
            ))
          .get();
      final assetAllowedTaskIds = assetTasks.map((e) => e.taskId).toSet();
      for (final line in mach.taskLines) {
        if (line.regularHours <= 0) {
          return 'MACHINERY_INVALID_HOURS';
        }
        final allowedByAsset =
            assetAllowedTaskIds.isEmpty || assetAllowedTaskIds.contains(line.taskId);
        if (!allowedTaskIds.contains(line.taskId) || !allowedByAsset) {
          return 'MACHINERY_TASK_NOT_ALLOWED_FOR_SUPPLIER';
        }
      }
      if (mach.subjectId != null) {
        final driver = await (db.select(db.crewDailyWorkersTable)
              ..where(
                (w) =>
                    w.crewDailyLocalId.equals(batch.crewDailyLocalId) &
                    w.isDeleted.equals(false) &
                    w.subjectId.equals(mach.subjectId!) &
                    w.providerSubjectId.equals(mach.providerSubjectId) &
                    w.relationshipType.equals(
                      ProviderRelationType.machineryOperator.apiValue,
                    ),
              ))
            .getSingleOrNull();
        if (driver == null) return 'MACHINERY_INVALID_OPERATOR';
      }
      if (mach.isVehicle &&
          mach.fuelFromOwnWarehouse &&
          (mach.fuelTankId == null || (mach.totalFuelLiters ?? 0) <= 0)) {
        return 'MACHINERY_FUEL_TANK_REQUIRED';
      }
      if (target == TaskLogStatus.pendingValidation && !mach.hasAttachment) {
        return 'MACHINERY_ATTACHMENT_REQUIRED';
      }
    }
    return null;
  }

  Future<List<int>> _supplierTaskIds(int providerSubjectId) async {
    final supplier = await (db.select(db.suppliers)
          ..where((s) => s.id.equals(providerSubjectId)))
        .getSingleOrNull();
    if (supplier == null) return const [];
    return (jsonDecode(supplier.taskIds) as List<Object?>)
        .map((e) => e as int)
        .toList(growable: false);
  }

  Future<bool> _isCrewManualTask(int taskId) async {
    final task = await (db.select(db.tasks)
          ..where((t) => t.id.equals(taskId)))
        .getSingleOrNull();
    if (task == null) return false;
    return (task.requiresCrew ?? false) &&
        !(task.requiresVehicle ?? false) &&
        !(task.requiresImplement ?? false);
  }
}
```

---

## 6. Cubit (`lib/core/store_cubits/crews_diary/crew_daily_batches_cubit.dart`)

```dart
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../database/app_database.dart';
import '../../models/crews/crew_diary_day_summary_dto.dart';
import '../../models/tasks/task_log_enums.dart';
import '../../repositories/crews_diary/crew_daily_batch_draft_loader.dart';
import '../../repositories/crews_diary/crew_daily_batch_validator.dart';
import '../../repositories/crews_diary/crew_daily_batches_repository.dart';
import 'crew_daily_batches_state.dart';

class CrewDailyBatchesCubit extends Cubit<CrewDailyBatchesState> {
  final CrewDailyBatchesRepository repository;
  final CrewDailyBatchDraftLoader draftLoader;
  final CrewDailyBatchValidator validator;

  CrewDailyBatchesCubit({
    required this.repository,
    required this.draftLoader,
    required this.validator,
  }) : super(const CrewDailyBatchesState());

  Future<void> loadCalendarMonth({
    required int projectId,
    required String yearMonth,
  }) async {
    emit(state.copyWith(
      isLoading: true,
      selectedYearMonth: yearMonth,
      validationError: null,
    ));
    try {
      final days = await repository.loadCalendarDays(
        projectId: projectId,
        yearMonth: yearMonth,
      );
      emit(state.copyWith(isLoading: false, calendarDays: days));
    } catch (e) {
      emit(state.copyWith(isLoading: false, validationError: e.toString()));
    }
  }

  Future<void> loadDayCrews({
    required int projectId,
    required String workDate,
  }) async {
    emit(state.copyWith(
      isLoading: true,
      selectedDate: workDate,
      validationError: null,
    ));
    try {
      final crews = await repository.loadCrewsByDate(
        projectId: projectId,
        workDate: workDate,
      );
      emit(state.copyWith(isLoading: false, crewsOfDay: crews));
    } catch (e) {
      emit(state.copyWith(isLoading: false, validationError: e.toString()));
    }
  }

  Future<void> startNewBatch({
    required int projectId,
    required CrewDailyByDateItemDto crewSummary,
    required String workDate,
    int? defaultTaskId,
  }) async {
    final draft = await draftLoader.buildNewDraft(
      projectId: projectId,
      crewSummary: crewSummary,
      workDate: workDate,
      defaultTaskId: defaultTaskId,
    );
    emit(state.copyWith(
      blockedParcelIds:
          crewSummary.batches.map((b) => b.layerParcelCropId).toSet(),
      validationError: null,
      activeBatch: draft,
    ));
  }

  Future<void> openExistingBatch({
    required int projectId,
    required CrewDailyByDateItemDto crewSummary,
    required String workDate,
    required String closureBatchUuid,
  }) async {
    final draft = await draftLoader.loadExistingDraft(
      projectId: projectId,
      crewSummary: crewSummary,
      workDate: workDate,
      closureBatchUuid: closureBatchUuid,
    );
    if (draft == null) return;
    emit(state.copyWith(
      blockedParcelIds: crewSummary.batches
          .where((b) => b.closureBatchUuid != closureBatchUuid)
          .map((b) => b.layerParcelCropId)
          .toSet(),
      validationError: null,
      activeBatch: draft,
    ));
  }

  void selectParcel({
    required int layerParcelCropId,
    required int campaignId,
    double? areaHa,
  }) {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;
    if (state.blockedParcelIds.contains(layerParcelCropId)) {
      emit(state.copyWith(validationError: 'DUPLICATE_PARCEL_BATCH'));
      return;
    }
    emit(state.copyWith(
      validationError: null,
      activeBatch: batch.copyWith(
        layerParcelCropId: layerParcelCropId,
        campaignId: campaignId,
        workedAreaHa: areaHa,
      ),
    ));
  }

  Future<void> updateDefaultTask(int taskId) async {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;

    final updatedEventuals = batch.eventuals
        .map((e) => e.copyWith(taskId: e.taskId ?? taskId))
        .toList(growable: false);

    final updatedEtt = <EttLineDraft>[];
    for (final ett in batch.ettItems) {
      final isAllowed = await draftLoader.isTaskAllowedForSupplier(
        providerSubjectId: ett.providerSubjectId,
        taskId: taskId,
      );
      updatedEtt.add(
        ett.copyWith(
          taskId: isAllowed ? taskId : null,
          clearTaskId: !isAllowed,
          hasInvalidDefaultTaskWarning: !isAllowed,
        ),
      );
    }

    emit(state.copyWith(
      validationError: null,
      activeBatch: batch.copyWith(
        defaultTaskId: taskId,
        eventuals: updatedEventuals,
        ettItems: updatedEtt,
      ),
    ));
  }

  void updateTreesCount(int? treesCount) {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;
    emit(state.copyWith(
      activeBatch: batch.copyWith(
        treesCount: treesCount,
        clearTreesCount: treesCount == null,
      ),
    ));
  }

  Future<List<EventualLineDraft>> loadRestorableEventuals() {
    final batch = state.activeBatch;
    if (batch == null) return Future.value(const []);
    return draftLoader.loadRestorableEventuals(batch);
  }

  Future<({List<LocalCrewDailyWorker> operators, int? preselectedSubjectId})>
      loadExternalMachineryOperators({
    required int crewDailyLocalId,
    required int providerSubjectId,
    int? assetEmployeeSubjectId,
  }) => draftLoader.loadExternalMachineryOperators(
    crewDailyLocalId: crewDailyLocalId,
    providerSubjectId: providerSubjectId,
    assetEmployeeSubjectId: assetEmployeeSubjectId,
  );

  Future<({String? localPath, String? url, String? fileName})?> resolveAttachment({
    String? fileId,
    String? localFilePath,
    String? fileName,
  }) => repository.resolveAttachment(
    fileId: fileId,
    localFilePath: localFilePath,
    fileName: fileName,
  );

  void restoreOrAddEventual(EventualLineDraft item) {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;
    if (batch.eventuals.any((e) => e.subjectId == item.subjectId)) return;
    emit(state.copyWith(
      activeBatch: batch.copyWith(eventuals: [...batch.eventuals, item]),
    ));
  }

  void updateEventualLine({
    required int subjectId,
    int? taskId,
    double? regularHours,
  }) {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;
    emit(state.copyWith(
      activeBatch: batch.copyWith(
        eventuals: batch.eventuals
            .map(
              (e) => e.subjectId == subjectId
                  ? e.copyWith(taskId: taskId, regularHours: regularHours)
                  : e,
            )
            .toList(growable: false),
      ),
    ));
  }

  void removeEventualLine(int subjectId) {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;
    emit(state.copyWith(
      activeBatch: batch.copyWith(
        eventuals: batch.eventuals
            .where((e) => e.subjectId != subjectId)
            .toList(growable: false),
      ),
    ));
  }

  void upsertEttLine(EttLineDraft draft) {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;
    final updated = [
      ...batch.ettItems.where((e) => e.lineId != draft.lineId),
      draft,
    ];
    emit(state.copyWith(activeBatch: batch.copyWith(ettItems: updated)));
  }

  void removeEttLine(String lineId) {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;
    emit(state.copyWith(
      activeBatch: batch.copyWith(
        ettItems: batch.ettItems
            .where((e) => e.lineId != lineId)
            .toList(growable: false),
      ),
    ));
  }

  void upsertExternalMachineryAsset(ExternalMachineryAssetDraft draft) {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;
    final sanitized = draft.isVehicle
        ? draft
        : ExternalMachineryAssetDraft(
            providerSubjectId: draft.providerSubjectId,
            providerName: draft.providerName,
            vehicleAssetId: draft.vehicleAssetId,
            assetName: draft.assetName,
            isVehicle: false,
            subjectId: draft.subjectId,
            driverName: draft.driverName,
            fuelFromOwnWarehouse: false,
            fuelTankId: null,
            totalFuelLiters: null,
            fileId: draft.fileId,
            fileName: draft.fileName,
            localFilePath: draft.localFilePath,
            taskLines: draft.taskLines,
          );
    final updated = [
      ...batch.machineryItems.where((m) => m.vehicleAssetId != sanitized.vehicleAssetId),
      sanitized,
    ];
    emit(state.copyWith(activeBatch: batch.copyWith(machineryItems: updated)));
  }

  void removeExternalMachineryAsset(int vehicleAssetId) {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return;
    emit(state.copyWith(
      activeBatch: batch.copyWith(
        machineryItems: batch.machineryItems
            .where((m) => m.vehicleAssetId != vehicleAssetId)
            .toList(growable: false),
      ),
    ));
  }

  Future<bool> saveDraft() => _persist(TaskLogStatus.draft);

  Future<bool> submitForValidation() =>
      _persist(TaskLogStatus.pendingValidation);

  Future<bool> _persist(TaskLogStatus targetStatus) async {
    final batch = state.activeBatch;
    if (batch == null || batch.isReadOnly) return false;

    final error = await validator.validateDraft(
      batch: batch,
      blockedParcelIds: state.blockedParcelIds,
      target: targetStatus,
    );
    if (error != null) {
      emit(state.copyWith(validationError: error));
      return false;
    }

    emit(state.copyWith(isSaving: true, validationError: null));
    try {
      await repository.saveOrSubmitBatch(_toCommand(batch, targetStatus));
      await loadDayCrews(projectId: batch.projectId, workDate: batch.workDate);
      emit(state.copyWith(isSaving: false));
      return true;
    } catch (e) {
      emit(state.copyWith(isSaving: false, validationError: e.toString()));
      return false;
    }
  }

  Future<bool> deleteActiveBatch() async {
    final batch = state.activeBatch;
    if (batch == null || !batch.canDelete) return false;
    emit(state.copyWith(isSaving: true, validationError: null));
    try {
      await repository.deleteBatch(
        projectId: batch.projectId,
        crewDailyLocalId: batch.crewDailyLocalId,
        crewDailyServerId: batch.crewDailyServerId,
        closureBatchUuid: batch.closureBatchUuid,
      );
      await loadDayCrews(projectId: batch.projectId, workDate: batch.workDate);
      emit(state.copyWith(isSaving: false));
      return true;
    } catch (e) {
      emit(state.copyWith(isSaving: false, validationError: e.toString()));
      return false;
    }
  }

  SaveCrewBatchCommand _toCommand(
    CrewDailyBatchDraft batch,
    TaskLogStatus targetStatus,
  ) => SaveCrewBatchCommand(
    projectId: batch.projectId,
    crewDailyLocalId: batch.crewDailyLocalId,
    crewDailyServerId: batch.crewDailyServerId,
    workDate: batch.workDate,
    closureBatchUuid: batch.closureBatchUuid,
    campaignId: batch.campaignId!,
    layerParcelCropId: batch.layerParcelCropId!,
    treesCount: batch.treesCount,
    targetStatus: targetStatus,
    eventuals: batch.eventuals
        .where((e) => e.regularHours > 0)
        .map(
          (e) => EventualBatchLineInput(
            clientUuid: e.clientUuid,
            subjectId: e.subjectId,
            taskId: e.taskId!,
            regularHours: e.regularHours,
          ),
        )
        .toList(growable: false),
    ettGroups: batch.ettItems
        .map(
          (e) => EttBatchGroupInput(
            providerSubjectId: e.providerSubjectId,
            workersCount: e.workersCount,
            nominalHours: e.nominalHours,
            taskId: e.taskId!,
            fileId: e.fileId,
            localFilePath: e.localFilePath,
          ),
        )
        .toList(growable: false),
    machineryAssets: batch.machineryItems
        .map(
          (m) => ExternalMachineryAssetInput(
            providerSubjectId: m.providerSubjectId,
            vehicleAssetId: m.vehicleAssetId,
            subjectId: m.subjectId,
            fuelFromOwnWarehouse: m.fuelFromOwnWarehouse,
            fuelTankId: m.fuelTankId,
            totalFuelLiters: m.totalFuelLiters,
            fileId: m.fileId,
            localFilePath: m.localFilePath,
            taskLines: m.taskLines
                .map(
                  (t) => ExternalMachineryTaskInput(
                    clientUuid: t.clientUuid,
                    taskId: t.taskId,
                    regularHours: t.regularHours,
                  ),
                )
                .toList(growable: false),
          ),
        )
        .toList(growable: false),
  );
}
```
