# 03. `CrewsDiaryCubit`, Doble Barrel y Sincronización Outbox

## 1. Ubicación y Doble Barrel

- Crear `lib/core/store_cubits/crews_diary/crews_diary_cubit.dart` y `crews_diary_state.dart`.
- Exportar en **`lib/core/store_cubits.dart`** (`export 'store_cubits/crews_diary/crews_diary_cubit.dart';`).

## 2. Estado (`crews_diary_state.dart`)

```dart
part of 'crews_diary_cubit.dart';

class CrewsDiaryState extends Equatable {
  final bool isLoading;
  final List<CrewDto> crews;
  final CrewDailyDto? currentDaily;
  final String? errorMessage;
  final String? conflictErrorCode;

  const CrewsDiaryState({
    this.isLoading = false,
    this.crews = const [],
    this.currentDaily,
    this.errorMessage,
    this.conflictErrorCode,
  });

  CrewsDiaryState copyWith({
    bool? isLoading,
    List<CrewDto>? crews,
    CrewDailyDto? currentDaily,
    String? errorMessage,
    String? conflictErrorCode,
  }) {
    return CrewsDiaryState(
      isLoading: isLoading ?? this.isLoading,
      crews: crews ?? this.crews,
      currentDaily: currentDaily ?? this.currentDaily,
      errorMessage: errorMessage,
      conflictErrorCode: conflictErrorCode,
    );
  }

  @override
  List<Object?> get props => [
    isLoading,
    crews,
    currentDaily,
    errorMessage,
    conflictErrorCode,
  ];
}
```

## 3. Cubit Completo (`crews_diary_cubit.dart`)

```dart
import 'dart:async';

import 'package:bloc/bloc.dart';
import 'package:drift/drift.dart' show Value;
import 'package:equatable/equatable.dart';
import 'package:uuid/uuid.dart';

import '../../database/app_database.dart';
import '../../models/crews/crew_daily_dto.dart';
import '../../models/crews/crew_daily_worker_dto.dart';
import '../../models/crews/crew_dto.dart';
import '../../network/http_client.dart';
import '../../sync/sync_engine.dart';

part 'crews_diary_state.dart';

class CrewsDiaryCubit extends Cubit<CrewsDiaryState> {
  final AppDatabase db;
  final ApiClient apiClient;
  final SyncEngine syncEngine;
  final _uuid = const Uuid();

  CrewsDiaryCubit({
    required this.db,
    required this.apiClient,
    required this.syncEngine,
  }) : super(const CrewsDiaryState());

  Future<void> loadCrews(int projectId, {bool hasNet = false}) async {
    emit(state.copyWith(isLoading: true));
    final local = await (db.select(db.crewsTable)
          ..where((t) => t.projectId.equals(projectId)))
        .get();
    emit(
      state.copyWith(
        isLoading: false,
        crews: local
            .map(
              (r) => CrewDto(
                id: r.serverId,
                clientUuid: r.clientUuid,
                projectId: r.projectId,
                code: r.code,
                name: r.name,
                description: r.description,
                isActive: r.isActive,
                rowVersion: r.rowVersion,
              ),
            )
            .toList(),
      ),
    );

    if (hasNet) {
      final res = await apiClient.get<List<dynamic>>(
        '/api/projects/$projectId/crews',
      );
      if (res.isSuccess && res.data != null) {
        final remote = res.data!
            .map((e) => CrewDto.fromJson(e as Map<String, dynamic>))
            .toList();
        for (final crew in remote) {
          await db.into(db.crewsTable).insertOnConflictUpdate(
            CrewsTableCompanion.insert(
              serverId: Value(crew.id),
              clientUuid: Value(crew.clientUuid),
              projectId: crew.projectId,
              code: crew.code,
              name: crew.name,
              description: Value(crew.description),
              isActive: Value(crew.isActive),
              rowVersion: Value(crew.rowVersion),
            ),
          );
        }
        emit(state.copyWith(crews: remote));
      }
    }
  }

  Future<void> createCrew({
    required int projectId,
    required String name,
    String? description,
    bool hasNet = false,
  }) async {
    final clientUuid = _uuid.v4();
    await db.into(db.crewsTable).insert(
      CrewsTableCompanion.insert(
        clientUuid: Value(clientUuid),
        projectId: projectId,
        code: 'TMP-${clientUuid.substring(0, 4).toUpperCase()}',
        name: name,
        description: Value(description),
      ),
    );

    final dto = CrewDto(
      clientUuid: clientUuid,
      projectId: projectId,
      code: '',
      name: name,
      description: description,
    );
    await syncEngine.enqueueMutation(
      endpoint: '/api/projects/$projectId/crews',
      method: 'POST',
      payload: dto.toCreateJson(),
      clientUuid: clientUuid,
    );
    if (hasNet) {
      await syncEngine.dispatchPending();
    }
    await loadCrews(projectId, hasNet: hasNet);
  }

  Future<void> saveDaily({
    required CrewDailyDto daily,
    bool hasNet = false,
  }) async {
    final clientUuid = daily.clientUuid ?? _uuid.v4();
    final updated = daily.copyWith(clientUuid: clientUuid);

    await db.into(db.crewDailiesTable).insertOnConflictUpdate(
      CrewDailiesTableCompanion.insert(
        serverId: Value(updated.id),
        clientUuid: Value(clientUuid),
        crewId: updated.crewId,
        campaignId: updated.campaignId,
        date: updated.date,
        foremanSubjectId: Value(updated.foremanSubjectId),
        status: Value(updated.status),
        notes: Value(updated.notes),
        rowVersion: Value(updated.rowVersion),
      ),
    );

    await syncEngine.enqueueMutation(
      endpoint:
          '/api/campaigns/${updated.campaignId}/crews/${updated.crewId}/daily',
      method: 'POST',
      payload: updated.toSyncJson(includeRowVersion: updated.id != null),
      clientUuid: clientUuid,
    );
    if (hasNet) unawaited(syncEngine.dispatchPending());
    emit(state.copyWith(currentDaily: updated));
  }

  Future<void> unassignWorker({
    int? workerId,
    required String clientUuid,
    required int rowVersion,
    bool hasNet = false,
  }) async {
    if (workerId == null) {
      await (db.delete(db.crewDailyWorkersTable)
            ..where((t) => t.clientUuid.equals(clientUuid)))
          .go();
      await (db.delete(db.syncOutboxTable)
            ..where((t) => t.clientUuid.equals(clientUuid)))
          .go();
      return;
    }

    await (db.delete(db.crewDailyWorkersTable)
          ..where((t) => t.serverId.equals(workerId)))
        .go();

    await syncEngine.enqueueMutation(
      endpoint: '/api/crews/daily-workers/$workerId',
      method: 'DELETE',
      payload: {'row_version': rowVersion},
      clientUuid: _uuid.v4(),
    );
    if (hasNet) unawaited(syncEngine.dispatchPending());
  }

  Future<void> quickCreateWorker({
    required Map<String, dynamic> payload,
    bool hasNet = false,
  }) async {
    final clientUuid = _uuid.v4();
    await syncEngine.enqueueMutation(
      endpoint: '/api/workers/quick-create',
      method: 'POST',
      payload: payload,
      clientUuid: clientUuid,
    );
    if (hasNet) unawaited(syncEngine.dispatchPending());
  }
}
```
