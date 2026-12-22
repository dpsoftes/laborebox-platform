# Fase 5.3: Repositorio Offline-First (`TasksRepository`) y `TasksSyncHandler`

> **Anterior:** [5.2 Persistencia Drift SQLite v9](./5_2_persistencia_drift_sqlite_v9.md) | [Índice](./00_indice.md) | **Siguiente:** [5.4 TasksCubit y Strangler Fig](./5_4_tasks_cubit_y_strangler_fig.md)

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

---

> **Anterior:** [5.2 Persistencia Drift SQLite v9](./5_2_persistencia_drift_sqlite_v9.md) | [Índice](./00_indice.md) | **Siguiente:** [5.4 TasksCubit y Strangler Fig](./5_4_tasks_cubit_y_strangler_fig.md)
