# Fase 3bis: Desacople de `campaign_id` en `crew_daily` (Ámbito por Proyecto y Fecha)

**Objetivo:** Adaptar `agrogenil-app` al cambio de modelo de `api_2026` ([`clickup_crew_daily_sin_campana.md`](../../backend/cuadrillas/clickup_crew_daily_sin_campana.md)) donde `crew_daily` deja de pertenecer a una `campaign_id` concreta y pasa a identificarse únicamente por `(crew_id, date)` dentro del proyecto (`project_id`).

> [!IMPORTANT]
> Este documento cubre **exclusivamente** los cambios en `agrogenil-app`. Cada bloque incluye el código completo de sustitución por archivo y método/propiedad.

---

## Resumen de Archivos Afectados

| Capa | Archivo | Métodos / Propiedades |
| :--- | :--- | :--- |
| **Red** | `lib/core/network/api_endpoints.dart` | `crewDailyRead`, `crewDailySave` |
| **BD Local** | `lib/core/database/tables/crews_tables.dart` | `CrewDailiesTable` (`campaignId`, `uniqueKeys`) |
| **BD Local** | `lib/core/database/app_database.dart` | `schemaVersion`, `migration.onUpgrade` (`from < 6`) |
| **DTO** | `lib/core/models/crews/crew_daily_dto.dart` | `CrewDailyDto` (`campaignId`, `copyWith`, `fromJson`) |
| **DTO** | `lib/core/models/crews/worker_quick_create_dto.dart` | `WorkerQuickCreateRequestDto.withContext` |
| **Repositorio** | `lib/core/repositories/crews_repository.dart` | `dailyRow`, `daily`, `dailyDto`, `putDaily`, `parseDaily`, `watchCrewWorkerCount` |
| **Sync** | `lib/core/sync/crews_sync_handler.dart` | `prepare`, `confirmResponse`, helper `_projectIdForCrew` |
| **Estado** | `lib/core/store_cubits/crews_diary/crews_diary_state.dart` | `CrewsDiaryState` (eliminar `campaigns` y `campaignId`) |
| **Cubit** | `lib/core/store_cubits/crews_diary/crews_diary_cubit.dart` | `loadContext`, `_refresh`, eliminar `selectCampaign`, `loadCrews`, `openCrew`, `loadDaily`, `registerAssistance`, `_saveDaily`, `quickCreateWorker`, `useServerDaily`, `watchCrewWorkerCount` |
| **Vista** | `lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/crews_list/views/crews_list_component.dart` | `CrewsListComponent.build` (eliminar selector de campaña y bloqueo en `onTap`) |
| **Vista** | `lib/screens/pages/manager/roll_call_crew_diary_main/widgets/crew_summary_card.dart` | `CrewSummaryCard.build` (delegar contador a `cubit.watchCrewWorkerCount(crew)`) |
| **Vista** | `lib/views/components/tabs/assistance_report_tabs/assistance_report_component.dart` | `_load`, `_register`, `build` (incluyendo botón `Continuar`) |

---

## 1. Red: `lib/core/network/api_endpoints.dart`

**Propiedades a modificar:** `crewDailyRead` y `crewDailySave` (sustituir `{campaignId}` por `{projectId}`).

```dart
  static const crewDailyRead =
      '/api/projects/{projectId}/crews/{crewId}/daily/{date}';
  static const crewDailySave =
      '/api/projects/{projectId}/crews/{crewId}/daily';
```

---

## 2. Base de Datos Local (Drift / SQLite)

### 2.1. `lib/core/database/tables/crews_tables.dart`

**Clase a modificar:** `CrewDailiesTable` — eliminar la columna `campaignId` y actualizar `uniqueKeys` a `{crewId, date}`.

```dart
@DataClassName('LocalCrewDaily')
class CrewDailiesTable extends Table {
  @override
  String get tableName => 'crew_dailies';

  IntColumn get localId => integer().autoIncrement()();
  IntColumn get serverId => integer().nullable().unique()();
  TextColumn get clientUuid => text().nullable().unique()();
  IntColumn get crewId => integer()();
  TextColumn get date => text()(); // YYYY-MM-DD
  @override
  List<Set<Column>> get uniqueKeys => [
    {crewId, date},
  ];
  IntColumn get foremanSubjectId => integer().nullable()();
  TextColumn get status => text().withDefault(const Constant('OPEN'))();
  TextColumn get notes => text().nullable()();
  IntColumn get rowVersion => integer().withDefault(const Constant(1))();
  DateTimeColumn get updatedAt => dateTime().withDefault(currentDateAndTime)();
}
```

### 2.2. `lib/core/database/app_database.dart`

**Propiedad y método a modificar:**
- `schemaVersion`: subir de `5` a `6`.
- `migration.onUpgrade`: añadir bloque `if (from < 6)` recreando `crew_dailies` sin `campaign_id` y consolidando posibles duplicados previos por `(crew_id, date)` (conservando la fila más reciente y reasignando/limpiando sus hijos).

```dart
  @override
  int get schemaVersion => 6;
```

Dentro de `onUpgrade: (m, from, to) => transaction(() async { ... })`, añadir al final:

```dart
          if (from < 6) {
            await customStatement('''
              DELETE FROM crew_daily_workers
              WHERE crew_daily_local_id IN (
                SELECT d1.local_id
                FROM crew_dailies d1
                WHERE EXISTS (
                  SELECT 1
                  FROM crew_dailies d2
                  WHERE d2.crew_id = d1.crew_id
                    AND d2.date = d1.date
                    AND (
                      (d2.server_id IS NOT NULL AND d1.server_id IS NULL)
                      OR (
                        (d2.server_id IS NOT NULL) = (d1.server_id IS NOT NULL)
                        AND d2.local_id > d1.local_id
                      )
                    )
                )
              )
            ''');
            await customStatement('''
              DELETE FROM crew_dailies
              WHERE EXISTS (
                SELECT 1
                FROM crew_dailies d2
                WHERE d2.crew_id = crew_dailies.crew_id
                  AND d2.date = crew_dailies.date
                  AND (
                    (d2.server_id IS NOT NULL AND crew_dailies.server_id IS NULL)
                    OR (
                      (d2.server_id IS NOT NULL) = (crew_dailies.server_id IS NOT NULL)
                      AND d2.local_id > crew_dailies.local_id
                    )
                  )
              )
            ''');
            await customStatement('''
              CREATE TABLE crew_dailies_v6 (
                local_id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
                server_id INTEGER NULL UNIQUE,
                client_uuid TEXT NULL UNIQUE,
                crew_id INTEGER NOT NULL,
                date TEXT NOT NULL,
                foreman_subject_id INTEGER NULL,
                status TEXT NOT NULL DEFAULT 'OPEN',
                notes TEXT NULL,
                row_version INTEGER NOT NULL DEFAULT 1,
                updated_at INTEGER NOT NULL DEFAULT (strftime('%s', CURRENT_TIMESTAMP)),
                UNIQUE(crew_id, date)
              )
            ''');
            await customStatement('''
              INSERT INTO crew_dailies_v6 (
                local_id, server_id, client_uuid, crew_id, date,
                foreman_subject_id, status, notes, row_version, updated_at
              )
              SELECT
                local_id, server_id, client_uuid, crew_id, date,
                foreman_subject_id, status, notes, row_version, updated_at
              FROM crew_dailies
            ''');
            await customStatement('PRAGMA foreign_keys = OFF');
            try {
              await customStatement('DROP TABLE crew_dailies');
              await customStatement(
                'ALTER TABLE crew_dailies_v6 RENAME TO crew_dailies',
              );
            } finally {
              await customStatement('PRAGMA foreign_keys = ON');
            }
          }
```

> **Paso obligatorio tras editar Drift:** ejecutar `dart run build_runner build --delete-conflicting-outputs` para regenerar `lib/core/database/app_database.g.dart`.

---

## 3. DTOs Inmutables

### 3.1. `lib/core/models/crews/crew_daily_dto.dart`

**Clase a modificar:** `CrewDailyDto` — eliminar `campaignId` de campos, constructor, `copyWith` y `fromJson`.

```dart
import 'crew_daily_worker_dto.dart';
import '../mutation_dto.dart';

class CrewDailyDto implements MutationDto {
  final int? localId;
  final int? id;
  final String? clientUuid;
  final int crewId;
  final String date; // YYYY-MM-DD
  final int? foremanSubjectId;
  final String status; // OPEN, CLOSED, VALIDATED
  final String? notes;
  final int rowVersion;
  final List<CrewDailyWorkerDto> workers;

  CrewDailyDto({
    this.localId,
    this.id,
    this.clientUuid,
    required this.crewId,
    required this.date,
    this.foremanSubjectId,
    this.status = 'OPEN',
    this.notes,
    this.rowVersion = 1,
    List<CrewDailyWorkerDto> workers = const [],
  }) : workers = List.unmodifiable(workers);

  CrewDailyDto copyWith({
    int? localId,
    int? id,
    String? clientUuid,
    int? crewId,
    String? date,
    int? foremanSubjectId,
    String? status,
    String? notes,
    int? rowVersion,
    List<CrewDailyWorkerDto>? workers,
  }) {
    return CrewDailyDto(
      localId: localId ?? this.localId,
      id: id ?? this.id,
      clientUuid: clientUuid ?? this.clientUuid,
      crewId: crewId ?? this.crewId,
      date: date ?? this.date,
      foremanSubjectId: foremanSubjectId ?? this.foremanSubjectId,
      status: status ?? this.status,
      notes: notes ?? this.notes,
      rowVersion: rowVersion ?? this.rowVersion,
      workers: workers ?? this.workers,
    );
  }

  factory CrewDailyDto.fromJson(Map<String, dynamic> json) {
    return CrewDailyDto(
      id: json['id'] as int?,
      clientUuid: json['client_uuid'] as String?,
      crewId: json['crew_id'] as int,
      date: json['date'] as String? ?? '',
      foremanSubjectId: json['foreman_subject_id'] as int?,
      status: json['status'] as String? ?? 'OPEN',
      notes: json['notes'] as String?,
      rowVersion: json['row_version'] as int? ?? 1,
      workers:
          (json['workers'] as List<dynamic>? ?? const [])
              .map(
                (w) => CrewDailyWorkerDto.fromJson(w as Map<String, dynamic>),
              )
              .toList(),
    );
  }

  @override
  Map<String, dynamic> toJson() => toSyncJson(includeRowVersion: id != null);

  Map<String, dynamic> toSyncJson({bool includeRowVersion = false}) => {
    'date': date,
    if (clientUuid != null) 'client_uuid': clientUuid,
    if (foremanSubjectId != null) 'foreman_subject_id': foremanSubjectId,
    'status': status,
    if (notes != null) 'notes': notes,
    if (includeRowVersion) 'row_version': rowVersion,
    'workers':
        workers
            .map((w) => w.toJson(includeRowVersion: includeRowVersion))
            .toList(),
  };
}
```

### 3.2. `lib/core/models/crews/worker_quick_create_dto.dart`

**Clase a modificar:** `WorkerQuickCreateRequestDto` — eliminar `campaignId` de campos, constructor, `withContext` y `toJson` (solo es necesario `projectId`).

```dart
class WorkerQuickCreateRequestDto implements MutationDto {
  final String name;
  final String lastNames;
  final String nationalId;
  final String? phone;
  final int? supplierId;
  final int? positionId;
  final String? localPhotoPath;
  final String workerType;
  final double standardHours;
  final String? clientUuid;
  final int? projectId;
  final String? contractStartDate;

  const WorkerQuickCreateRequestDto({
    required this.name,
    required this.lastNames,
    required this.nationalId,
    this.phone,
    this.supplierId,
    this.positionId,
    this.localPhotoPath,
    this.workerType = 'EVENTUAL',
    this.standardHours = 8.0,
    this.clientUuid,
    this.projectId,
    this.contractStartDate,
  });

  WorkerQuickCreateRequestDto withContext({
    required String clientUuid,
    required int projectId,
    required String contractStartDate,
  }) => WorkerQuickCreateRequestDto(
    name: name.trim(),
    lastNames: lastNames.trim(),
    nationalId: nationalId.trim().toUpperCase(),
    phone: phone?.trim(),
    supplierId: supplierId,
    positionId: positionId,
    localPhotoPath: localPhotoPath,
    workerType: workerType,
    standardHours: standardHours,
    clientUuid: clientUuid,
    projectId: projectId,
    contractStartDate: contractStartDate,
  );

  @override
  Map<String, dynamic> toJson() => {
    'name': name,
    'last_names': lastNames,
    'national_id': nationalId,
    if (phone != null && phone!.isNotEmpty) 'phone': phone,
    if (supplierId != null) 'supplier_id': supplierId,
    if (positionId != null) 'position_id': positionId,
    'worker_type': workerType,
    'standard_hours': standardHours,
    if (clientUuid != null) 'client_uuid': clientUuid,
    if (projectId != null) 'project_id': projectId,
    if (contractStartDate != null) 'contract_start_date': contractStartDate,
  };
}
```

---

## 4. Repositorio: `lib/core/repositories/crews_repository.dart`

**Métodos a modificar/añadir:** `dailyRow`, `daily`, `dailyDto`, `putDaily`, `parseDaily`, `watchCrewWorkerCount`.

```dart
  Stream<int> watchCrewWorkerCount(int crewId, String date) => db
      .customSelect(
        'SELECT COUNT(*) AS total FROM crew_daily_workers WHERE is_deleted = 0 AND crew_daily_local_id = (SELECT local_id FROM crew_dailies WHERE crew_id = ? AND date <= ? ORDER BY date DESC, local_id DESC LIMIT 1)',
        variables: [Variable<int>(crewId), Variable<String>(date)],
        readsFrom: {db.crewDailiesTable, db.crewDailyWorkersTable},
      )
      .watchSingle()
      .map((row) => row.read<int>('total'));
```

```dart
  Future<LocalCrewDaily?> dailyRow(int crewId, String date) =>
      (db.select(db.crewDailiesTable)
        ..where((t) => t.crewId.equals(crewId) & t.date.equals(date)))
          .getSingleOrNull();

  Future<CrewDailyDto?> daily(int crewId, String date) async {
    final r = await dailyRow(crewId, date);
    return r == null ? null : dailyDto(r);
  }

  Future<CrewDailyDto> dailyDto(LocalCrewDaily r) async {
    final workers =
        await (db.select(db.crewDailyWorkersTable)..where(
          (t) =>
              t.crewDailyLocalId.equals(r.localId) & t.isDeleted.equals(false),
        )).get();
    return CrewDailyDto(
      localId: r.localId,
      id: r.serverId,
      clientUuid: r.clientUuid,
      crewId: r.crewId,
      date: r.date,
      foremanSubjectId: r.foremanSubjectId,
      status: r.status,
      notes: r.notes,
      rowVersion: r.rowVersion,
      workers: workers.map(workerDto).toList(),
    );
  }
```

```dart
  Future<int> putDaily(CrewDailyDto dto) async {
    final old =
        dto.localId == null
            ? await dailyRow(dto.crewId, dto.date)
            : await (db.select(db.crewDailiesTable)
              ..where((t) => t.localId.equals(dto.localId!))).getSingleOrNull();
    final localId =
        old?.localId ??
        await db
            .into(db.crewDailiesTable)
            .insert(
              CrewDailiesTableCompanion.insert(
                crewId: dto.crewId,
                date: dto.date,
              ),
            );
    await (db.update(db.crewDailiesTable)
      ..where((t) => t.localId.equals(localId))).write(
      CrewDailiesTableCompanion(
        serverId: Value(dto.id),
        clientUuid: Value(dto.clientUuid),
        crewId: Value(dto.crewId),
        date: Value(dto.date),
        foremanSubjectId: Value(dto.foremanSubjectId),
        status: Value(dto.status),
        notes: Value(dto.notes),
        rowVersion: Value(dto.rowVersion),
        updatedAt: Value(DateTime.now()),
      ),
    );
    // Tombstones preserve the server version until DELETE is acknowledged.
    await (db.update(db.crewDailyWorkersTable)..where(
      (t) => t.crewDailyLocalId.equals(localId),
    )).write(const CrewDailyWorkersTableCompanion(isDeleted: Value(true)));
    for (final w in dto.workers) {
      await putWorker(localId, dto.id, w);
    }
    return localId;
  }
```

```dart
  /// The read API wraps its header and workers; suggestions must not reuse IDs.
  CrewDailyDto parseDaily(
    Map<String, dynamic> data, {
    required int crewId,
    required String date,
  }) {
    final header = Map<String, dynamic>.from(
      data['daily_crew'] as Map? ?? data,
    );
    final cloned = data['is_cloned_suggestion'] == true;
    final workers =
        (data['workers'] as List? ?? header['workers'] as List? ?? [])
            .map((w) => Map<String, dynamic>.from(w as Map))
            .toList();
    if (cloned) {
      header.remove('id');
      header.remove('client_uuid');
      header['row_version'] = 1;
      header['status'] = 'OPEN';
      for (final w in workers) {
        w.remove('id');
        w.remove('client_uuid');
        w.remove('crew_daily_id');
        w['row_version'] = 1;
      }
    }
    return CrewDailyDto.fromJson({
      ...header,
      'crew_id': crewId,
      'date': date,
      'workers': workers,
    });
  }
```

---

## 5. Sync Handler: `lib/core/sync/crews_sync_handler.dart`

**Métodos a modificar:** añadir helper `_projectIdForCrew`, actualizar `prepare` (bloque `item.entityType == 'daily'`) y `confirmResponse` (bloque `item.entityType == 'daily' && data['workers'] == null`).

```dart
  Future<int?> _projectIdForCrew(int crewId) async {
    final crew =
        await (db.select(db.crewsTable)..where(
          (t) =>
              crewId > 0
                  ? t.serverId.equals(crewId)
                  : t.localId.equals(-crewId),
        )).getSingleOrNull();
    return crew?.projectId;
  }
```

En `prepare(SyncOutboxItem item)` (reemplazar el bloque `if (item.entityType == 'daily')`):

```dart
    if (item.entityType == 'daily') {
      final daily =
          await (db.select(db.crewDailiesTable)
            ..where((t) => t.localId.equals(item.entityLocalId!))).getSingle();
      if (daily.crewId < 0) return null;
      final projectId = await _projectIdForCrew(daily.crewId);
      if (projectId == null) return null;
      endpoint = ApiEndpoints.resolve(ApiEndpoints.crewDailySave, {
        'projectId': projectId,
        'crewId': daily.crewId,
      });
      if (daily.serverId != null && payload['row_version'] == null) {
        payload['row_version'] = daily.rowVersion;
      }
      final rows =
          await (db.select(db.crewDailyWorkersTable)
            ..where((t) => t.crewDailyLocalId.equals(daily.localId))).get();
      for (final raw in payload['workers'] as List? ?? []) {
        final w = raw as Map<String, dynamic>;
        final subjectUuid = w['subject_client_uuid'];
        if (subjectUuid != null &&
            (w['subject_id'] is! int || (w['subject_id'] as int) <= 0)) {
          final subject =
              await (db.select(db.workers)..where(
                (t) => t.clientUuid.equals(subjectUuid as String),
              )).getSingleOrNull();
          if (subject == null || subject.id < 0) return null;
          w['subject_id'] = subject.id;
          w['contract_id'] ??= subject.contractId;
        }
        if (w['subject_id'] is! int || (w['subject_id'] as int) <= 0) {
          return null;
        }
        final matching = rows.where((r) => r.clientUuid == w['client_uuid']);
        if (matching.isNotEmpty && matching.first.serverId != null) {
          w['row_version'] ??= matching.first.rowVersion;
        }
      }
    }
```

En `confirmResponse(SyncOutboxItem item, Object? responseData)` (reemplazar el bloque `if (item.entityType == 'daily' && data['workers'] == null)`):

```dart
    if (item.entityType == 'daily' && data['workers'] == null) {
      final daily =
          await (db.select(db.crewDailiesTable)
            ..where((t) => t.localId.equals(item.entityLocalId!))).getSingle();
      final projectId = await _projectIdForCrew(daily.crewId);
      if (projectId == null) {
        throw StateError(
          'No se pudo resolver el proyecto de la cuadrilla. Se conserva la mutación.',
        );
      }
      final res = await api.get<Map<String, dynamic>>(
        ApiEndpoints.resolve(ApiEndpoints.crewDailyRead, {
          'projectId': projectId,
          'crewId': daily.crewId,
          'date': daily.date,
        }),
      );
      if (!res.isSuccess ||
          res.data == null ||
          res.data!['is_cloned_suggestion'] == true) {
        throw StateError(
          'No se pudo confirmar el diario guardado. Se conserva en la cola.',
        );
      }
      final read = res.data!;
      final header = Map<String, dynamic>.from(
        read['daily_crew'] as Map? ?? read,
      );
      if (header['row_version'] != data['row_version']) {
        throw StateError(
          'La jornada cambió antes de confirmar sus líneas. Se conserva la mutación.',
        );
      }
      data = {
        ...data,
        ...Map<String, dynamic>.from(read['daily_crew'] as Map? ?? read),
        'workers': read['workers'] ?? read['daily_crew']?['workers'],
      };
    }
```

---

## 6. Estado y Cubit

### 6.0. `lib/core/store_cubits/crews_diary/crews_diary_state.dart`

**Propiedades a eliminar:** `campaigns` y `campaignId` (de campos, constructor, `copyWith` y `props`).

```dart
part of 'crews_diary_cubit.dart';

class CrewsDiaryState extends Equatable {
  final int? userId;
  final List<AssistanceTaskReference> availableTasks;
  final List<({int id, String name})> jobPositions;
  final List<Project> projects;
  final bool isLoading;
  final int? projectId;
  final int? selectedCrewLocalId;
  final String date;
  final List<CrewDto> crews;
  final CrewDailyDto? currentDaily;
  final List<CrewDailyWorkerDto> availableWorkers;
  final List<SyncOutboxItem> syncIssues;
  final String? errorMessage;
  final String? conflictErrorCode;

  const CrewsDiaryState({
    this.userId,
    this.availableTasks = const [],
    this.jobPositions = const [],
    this.projects = const [],
    this.isLoading = false,
    this.projectId,
    this.selectedCrewLocalId,
    this.date = '',
    this.crews = const [],
    this.currentDaily,
    this.availableWorkers = const [],
    this.syncIssues = const [],
    this.errorMessage,
    this.conflictErrorCode,
  });

  CrewsDiaryState copyWith({
    List<AssistanceTaskReference>? availableTasks,
    List<({int id, String name})>? jobPositions,
    List<Project>? projects,
    bool? isLoading,
    int? projectId,
    int? selectedCrewLocalId,
    String? date,
    List<CrewDto>? crews,
    CrewDailyDto? currentDaily,
    bool clearDaily = false,
    List<CrewDailyWorkerDto>? availableWorkers,
    List<SyncOutboxItem>? syncIssues,
    String? errorMessage,
    String? conflictErrorCode,
  }) => CrewsDiaryState(
    userId: userId,
    availableTasks: availableTasks ?? this.availableTasks,
    jobPositions: jobPositions ?? this.jobPositions,
    projects: projects ?? this.projects,
    isLoading: isLoading ?? this.isLoading,
    projectId: projectId ?? this.projectId,
    selectedCrewLocalId:
        clearDaily ? null : selectedCrewLocalId ?? this.selectedCrewLocalId,
    date: date ?? this.date,
    crews: crews ?? this.crews,
    currentDaily: clearDaily ? null : currentDaily ?? this.currentDaily,
    availableWorkers: availableWorkers ?? this.availableWorkers,
    syncIssues: syncIssues ?? this.syncIssues,
    errorMessage: errorMessage,
    conflictErrorCode: conflictErrorCode,
  );

  @override
  List<Object?> get props => [
    userId,
    availableTasks,
    jobPositions,
    projects,
    isLoading,
    projectId,
    selectedCrewLocalId,
    date,
    crews,
    currentDaily,
    availableWorkers,
    syncIssues,
    errorMessage,
    conflictErrorCode,
  ];
}
```

---

### 6.1. `lib/core/store_cubits/crews_diary/crews_diary_cubit.dart` — `loadContext(...)` y `_refresh()`

- En `loadContext`: eliminar el parámetro `int? campaignId`, la consulta a `db.campaigns` y el paso de `campaignId` a `loadCrews`.
- En `_refresh`: eliminar la consulta a `db.campaigns`, `campaigns:` del `emit` y `state.campaignId != null` en `repository.daily(...)`.
- Eliminar por completo el método `selectCampaign(int? campaignId)`.
- Añadir `Stream<int> watchCrewWorkerCount(CrewDto crew) => repository.watchCrewWorkerCount(crew.id ?? -crew.localId!, state.date);`.

```dart
  Stream<int> watchCrewWorkerCount(CrewDto crew) =>
      repository.watchCrewWorkerCount(crew.id ?? -crew.localId!, state.date);
```

```dart
  Future<void> loadContext({
    int? userId,
    int? projectId,
    required String date,
    bool hasNet = false,
  }) async {
    final generation = ++_contextGeneration;
    final projects =
        await (db.select(db.projects)
          ..where((t) => t.active.equals(true))).get();
    if (isClosed || generation != _contextGeneration) return;
    emit(
      CrewsDiaryState(
        userId: userId,
        projects: List.unmodifiable(projects),
        date: date,
      ),
    );
    final selectedProjectId =
        projectId ?? (projects.length == 1 ? projects.single.id : null);
    if (selectedProjectId == null) return;
    if (userId != null) {
      final snapshot = await ContextSyncStore(
        db,
      ).restoreWorkers(userId, selectedProjectId);
      if (snapshot != null) {
        final positions = <({int id, String name})>[];
        for (final row
            in snapshot.entities['job_positions']?.values ??
                <Map<String, dynamic>>[]) {
          final id = row['id'];
          final name = row['job_title'];
          if (id is int &&
              id > 0 &&
              name is String &&
              name.trim().isNotEmpty &&
              row['is_active'] != false) {
            positions.add((id: id, name: name));
          }
        }
        if (isClosed || generation != _contextGeneration) return;
        emit(state.copyWith(jobPositions: List.unmodifiable(positions)));
      }
      if (isClosed || generation != _contextGeneration) return;
    }
    await loadCrews(selectedProjectId, date: date, hasNet: hasNet);
  }
```

```dart
      final crews = await repository.crews(project);
      CrewDailyDto? daily;
      if (state.selectedCrewLocalId != null) {
        final crew = await repository.crew(state.selectedCrewLocalId!);
        daily = await repository.daily(
          crew.serverId ?? -crew.localId,
          state.date,
        );
      }
      final workers =
          state.date.isEmpty
              ? <CrewDailyWorkerDto>[]
              : await repository.availableWorkers(project, state.date);
      final issues = await repository.issues(project);
      final tasks =
          state.userId == null
              ? <AssistanceTaskReference>[]
              : await repository.assistanceTasks(state.userId!, project);
      if (isClosed || context != _contextGeneration) return;
      final conflicts = issues.where(
        (i) => i.status == 'CONFLICT' || i.status == 'REJECTED',
      );
      emit(
        state.copyWith(
          projects: projects,
          availableTasks: tasks,
          crews: List.unmodifiable(crews),
          currentDaily: daily,
          availableWorkers: List.unmodifiable(workers),
          syncIssues: List.unmodifiable(issues),
          errorMessage: state.errorMessage,
          conflictErrorCode:
              conflicts.isEmpty
                  ? null
                  : conflicts.first.errorCode ?? conflicts.first.status,
        ),
      );
```

### 6.2. `loadCrews(...)`

```dart
  Future<void> loadCrews(
    int projectId, {
    bool hasNet = false,
    String? date,
  }) async {
    final generation = ++_contextGeneration;
    final changed =
        state.projectId != projectId ||
        (date != null && state.date != date);
    emit(
      state.copyWith(
        projectId: projectId,
        date: date ?? state.date,
        clearDaily: changed,
        isLoading: true,
        crews: changed ? [] : null,
      ),
    );
    try {
      await _refresh();
    } finally {
      if (!isClosed && generation == _contextGeneration) {
        emit(
          state.copyWith(isLoading: false, errorMessage: state.errorMessage),
        );
        await _refresh();
      }
    }
  }
```

### 6.3. `openCrew(...)`

```dart
  Future<bool> openCrew({
    required CrewDto crew,
    required String date,
    bool hasNet = false,
  }) async {
    final generation = ++_contextGeneration;
    emit(state.copyWith(clearDaily: true, isLoading: true));
    try {
      final localId = crew.localId;
      if (localId == null) {
        throw ArgumentError('Selecciona una cuadrilla guardada.');
      }
      final persisted = await repository.crew(localId);
      if (!persisted.isActive || persisted.projectId != state.projectId) {
        throw StateError('La cuadrilla no pertenece al proyecto de la sesión.');
      }
      if (isClosed || generation != _contextGeneration) return false;
      await loadDaily(
        crew: crew,
        date: date,
        hasNet: hasNet,
      );
      return state.selectedCrewLocalId == localId &&
          state.currentDaily?.date == date;
    } catch (error) {
      if (!isClosed && generation == _contextGeneration) {
        emit(state.copyWith(errorMessage: error.toString()));
      }
      return false;
    } finally {
      if (!isClosed && generation == _contextGeneration) {
        emit(
          state.copyWith(isLoading: false, errorMessage: state.errorMessage),
        );
      }
    }
  }
```

### 6.4. `loadDaily(...)`

```dart
  Future<void> loadDaily({
    required CrewDto crew,
    required String date,
    bool hasNet = false,
  }) async {
    if (crew.localId == null) throw ArgumentError('Select a persisted crew');
    final generation = ++_contextGeneration;
    emit(state.copyWith(clearDaily: true));
    emit(
      state.copyWith(
        projectId: crew.projectId,
        selectedCrewLocalId: crew.localId,
        date: date,
        isLoading: true,
      ),
    );
    try {
      final currentCrew = await repository.crew(crew.localId!);
      final crewId = currentCrew.serverId ?? -currentCrew.localId;
      var local = await repository.daily(crewId, date);
      if (local == null && hasNet && crewId > 0) {
        final response = await apiClient.get<Map<String, dynamic>>(
          ApiEndpoints.resolve(ApiEndpoints.crewDailyRead, {
            'projectId': currentCrew.projectId,
            'crewId': crewId,
            'date': date,
          }),
        );
        if (isClosed || generation != _contextGeneration) return;
        final data = response.data;
        if (response.isSuccess &&
            data != null &&
            data['is_cloned_suggestion'] != true) {
          final header =
              data.containsKey('daily_crew') ? data['daily_crew'] : data;
          if (header is Map &&
              header['id'] is int &&
              header['row_version'] is int) {
            final remote = repository.parseDaily(
              data,
              crewId: crewId,
              date: date,
            );
            await db.transaction(() async {
              // Another action may have saved the day while the request was in flight.
              if (await repository.dailyRow(crewId, date) == null) {
                await repository.putDaily(remote);
              }
            });
          }
        }
        local = await repository.daily(crewId, date);
      }
      if (local == null) {
        // Smart Clone can also work offline, using the latest cached day.
        final previous =
            await (db.select(db.crewDailiesTable)
                  ..where(
                    (t) =>
                        t.crewId.equals(crewId) &
                        t.date.isSmallerThanValue(date),
                  )
                  ..orderBy([
                    (t) => OrderingTerm(
                      expression: t.date,
                      mode: OrderingMode.desc,
                    ),
                  ])
                  ..limit(1))
                .getSingleOrNull();
        final source =
            previous == null ? null : await repository.dailyDto(previous);
        local = CrewDailyDto(
          crewId: crewId,
          date: date,
          workers: [
            for (final w in source?.workers ?? <CrewDailyWorkerDto>[])
              CrewDailyWorkerDto(
                subjectId: w.subjectId,
                subjectClientUuid: w.subjectClientUuid,
                displayName: w.displayName,
                contractId: w.contractId,
                workerType: w.workerType,
                standardHours: w.standardHours,
                actualHours: w.standardHours,
              ),
          ],
        );
        await db.transaction(() => repository.putDaily(local!));
      }
      await _refresh();
    } catch (e) {
      if (!isClosed && generation == _contextGeneration) {
        emit(state.copyWith(errorMessage: e.toString()));
      }
    } finally {
      if (!isClosed && generation == _contextGeneration) {
        emit(
          state.copyWith(isLoading: false, errorMessage: state.errorMessage),
        );
        await _refresh();
      }
    }
  }
```

### 6.5. `registerAssistance(...)`

```dart
  Future<bool> registerAssistance({
    required int projectId,
    required String date,
    required CrewDailyWorkerDto worker,
    CrewDto? crew,
    String? newCrewName,
    String? newCrewCode,
    AssistanceTaskReference? task,
    bool hasNet = false,
  }) async {
    CrewDto? selected;
    final saved = await _mutate(() async {
      if (projectId != state.projectId || date != state.date) {
        throw StateError(
          'El contexto ha cambiado. Vuelve a seleccionar los datos.',
        );
      }
      final available = await repository.availableWorkers(projectId, date);
      final subject =
          available.where((w) => w.subjectId == worker.subjectId).firstOrNull;
      if (subject == null) {
        throw StateError(
          'El trabajador no tiene un contrato disponible para esta fecha y proyecto.',
        );
      }
      if ((crew == null) == (newCrewName == null)) {
        throw ArgumentError('Selecciona una cuadrilla o crea una nueva.');
      }
      if (crew == null) {
        final name = newCrewName!.trim();
        final code = newCrewCode?.trim();
        if (name.isEmpty ||
            name.length > 100 ||
            (code != null && code.length > 20)) {
          throw ArgumentError('Nombre o código de cuadrilla no válidos.');
        }
        final uuid = _uuid.v4();
        final dto = CrewDto(
          clientUuid: uuid,
          projectId: projectId,
          code:
              code == null || code.isEmpty
                  ? 'TMP-${uuid.substring(0, 4).toUpperCase()}'
                  : code,
          name: name,
        );
        final id = await repository.putCrew(dto);
        selected = dto.copyWith(localId: id);
        await syncEngine.enqueueDtoMutation(
          endpoint: ApiEndpoints.resolve(ApiEndpoints.projectCrews, {
            'projectId': projectId,
          }),
          method: 'POST',
          dto: CrewCreateRequestDto(clientUuid: uuid, name: name, code: code),
          clientUuid: uuid,
          entityType: 'crew',
          entityLocalId: id,
          scopeKey: 'crews:$projectId:crew:$id',
        );
      } else {
        final id = crew.localId;
        if (id == null) {
          throw ArgumentError('La cuadrilla no está guardada en SQLite.');
        }
        final current = await repository.crew(id);
        if (current.projectId != projectId || !current.isActive) {
          throw StateError('La cuadrilla no está disponible en este proyecto.');
        }
        selected = repository.crewDto(current);
      }
      final crewId = selected!.id ?? -selected!.localId!;
      final daily =
          await repository.daily(crewId, date) ??
          CrewDailyDto(crewId: crewId, date: date);
      final existing =
          daily.workers
              .where((w) => w.subjectId == subject.subjectId)
              .firstOrNull;
      final present = (existing ?? subject).copyWith(
        attendanceStatus: 'PRESENT',
      );
      await _saveDaily(
        daily.copyWith(
          workers: [
            ...daily.workers.where((w) => w.subjectId != subject.subjectId),
            present,
          ],
        ),
      );
      if (task != null) {
        final row = await repository.dailyRow(crewId, date);
        final line =
            await (db.select(db.crewDailyWorkersTable)..where(
              (t) =>
                  t.crewDailyLocalId.equals(row!.localId) &
                  t.subjectId.equals(subject.subjectId),
            )).getSingle();
        await LocalStorage(db).write(
          'assistance.task:${row!.localId}:${line.localId}',
          task.toJson(),
        );
      }
    }, hasNet);
    if (saved) {
      await loadDaily(crew: selected!, date: date);
    }
    return saved;
  }
```

### 6.6. `_saveDaily(...)`

```dart
    final id = await repository.putDaily(updated);
    await syncEngine.enqueueDtoMutation(
      endpoint: ApiEndpoints.resolve(ApiEndpoints.crewDailySave, {
        'projectId': state.projectId!,
        'crewId': daily.crewId,
      }),
      method: 'POST',
      dto: updated,
      clientUuid: _uuid.v4(),
      entityType: 'daily',
      entityLocalId: id,
      scopeKey: dailyScope(state.projectId!, id),
    );
```

### 6.7. `quickCreateWorker(...)`

En `quickCreateWorker`, eliminar `campaignId: daily.campaignId` (solo se pasa `projectId`):

```dart
      final uuid = _uuid.v4();
      final dto = worker.withContext(
        clientUuid: uuid,
        projectId: state.projectId!,
        contractStartDate: daily.date,
      );
```

### 6.8. `useServerDaily(...)`

```dart
  Future<bool> useServerDaily({required bool hasNet}) async {
    final daily = state.currentDaily;
    if (!hasNet || daily == null || daily.crewId <= 0) return false;
    return _mutate(() async {
      final res = await apiClient.get<Map<String, dynamic>>(
        ApiEndpoints.resolve(ApiEndpoints.crewDailyRead, {
          'projectId': state.projectId!,
          'crewId': daily.crewId,
          'date': daily.date,
        }),
      );
      if (!res.isSuccess || res.data == null) {
        throw StateError('No se pudo descargar la versión del servidor.');
      }
      final server = repository.parseDaily(
        res.data!,
        crewId: daily.crewId,
        date: daily.date,
      );
      await (db.delete(db.syncOutboxTable)..where(
        (t) => t.scopeKey.equals(dailyScope(state.projectId!, daily.localId!)),
      )).go();
      await repository.putDaily(server.copyWith(localId: daily.localId));
    }, false);
  }
```

---

## 7. Vistas

### 7.1. `lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/crews_list/views/crews_list_component.dart`

**Método a modificar:** `CrewsListComponent.build` — eliminar las variables `campaigns` y `selectedCampaign`, el `DropdownButtonFormField<int>` de `Campaña`, el parámetro `campaignId` en `loadCrews` y la condición `selectedCampaign == null` en `onTap` de `CrewSummaryCard`.

```dart
      final cubit = context.read<CrewsDiaryCubit>();
      final hasProject = state.projectId != null;
      return Scaffold(
        appBar: AppBar(title: const Text('Asignar a cuadrilla')),
        body: SafeArea(
          child: RefreshIndicator(
            onRefresh: () async {
              if (hasProject) {
                await cubit.loadCrews(
                  state.projectId!,
                  date: state.date,
                  hasNet: context.read<GlobalCubit>().state.hasNet,
                );
              }
            },
```

En el selector de fecha (`OutlinedButton.icon` → `onPressed`):

```dart
                              if (day != state.date) {
                                await cubit.loadCrews(
                                  state.projectId!,
                                  date: day,
                                );
                              }
```

Eliminar el bloque completo `if (hasProject) ...[ DropdownButtonFormField<int>(...), ... ]` de campaña y en `CrewSummaryCard`:

```dart
                    CrewSummaryCard(
                      key: ValueKey(crew.localId),
                      crew: crew,
                      onTap:
                          state.isLoading
                              ? null
                              : () async {
                                final global =
                                    context.read<GlobalCubit>().state;
                                final opened = await cubit.openCrew(
                                  crew: crew,
                                  date: state.date,
                                  hasNet: global.hasNet,
                                );
                                if (context.mounted && opened) {
                                  Navigator.pushNamed(context, '/crew');
                                }
                              },
                    ),
```

### 7.2. `lib/screens/pages/manager/roll_call_crew_diary_main/widgets/crew_summary_card.dart`

**Método a modificar:** `CrewSummaryCard.build` — eliminar la consulta SQL directa de la vista y consumir `cubit.watchCrewWorkerCount(crew)` (la lógica de datos vive en `CrewsRepository`/`CrewsDiaryCubit`).

```dart
import 'package:agrogenil/core/models/crews/crew_dto.dart';
import 'package:agrogenil/core/store_cubits.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
```

```dart
                    StreamBuilder<int>(
                      stream: cubit.watchCrewWorkerCount(crew),
                      builder:
                          (context, snapshot) =>
                              snapshot.hasData
                                  ? Text(
                                    '${snapshot.data} ${snapshot.data == 1 ? 'persona' : 'personas'}',
                                    style: const TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.w500,
                                    ),
                                  )
                                  : const SizedBox(height: 20),
                    ),
```

### 7.3. `lib/views/components/tabs/assistance_report_tabs/assistance_report_component.dart`

**Métodos a modificar:** `_load`, `_register` y `build` (eliminar la exigencia de `state.campaignId != null` en `_register` y en el botón `Continuar`, y eliminar el `DropdownButtonFormField` de campaña).

```dart
  Future<void> _load(String date) async {
    final version = ++_loadVersion;
    _worker = null;
    _task = null;
    _step = _Step.worker;
    _contextError = null;
    try {
      await context.read<CrewsDiaryCubit>().loadContext(
        userId: widget.userId,
        projectId: widget.projectId,
        date: date,
      );
    } catch (error) {
      if (mounted && version == _loadVersion) {
        setState(() => _contextError = error.toString());
      }
    }
  }

  Future<void> _register({CrewDto? crew, String? name, String? code}) async {
    final cubit = context.read<CrewsDiaryCubit>();
    final state = cubit.state;
    final worker =
        state.availableWorkers
            .where(
              (w) =>
                  w.subjectId == _worker?.subjectId ||
                  (_worker?.subjectClientUuid != null &&
                      w.subjectClientUuid == _worker!.subjectClientUuid),
            )
            .firstOrNull;
    if (state.projectId == null || worker == null) return;
    final ok = await cubit.registerAssistance(
      projectId: state.projectId!,
      date: state.date,
      worker: worker,
      crew: crew,
      newCrewName: name,
      newCrewCode: code,
      task: _task,
      hasNet: widget.hasNet,
    );
    if (ok && mounted) {
      setState(() {
        _completedCrewName = crew?.name ?? name!;
        _step = _Step.completed;
      });
    }
  }
```

Y dentro de `build(BuildContext context)`:
- Eliminar las variables locales `campaigns` y `campaign`.
- En el `onPressed` del selector de fecha, llamar a `await _load(_date(selected));` sin `campaignId`.
- Eliminar el `DropdownButtonFormField<int>` de `Campaña`.
- En el `ElevatedButton` (`Continuar`), quitar `state.campaignId == null`:

```dart
              ElevatedButton(
                onPressed:
                    state.isLoading || selectedWorker == null
                        ? null
                        : () => setState(() => _step = _Step.crew),
                child: Text(
                  selectedTask == null
                      ? 'Continuar sin tarea de referencia'
                      : 'Continuar',
                ),
              ),
```

---

## 8. Tests y Verificación

1. Actualizar los tests en `agrogenil-app/test/` que instancian `CrewDailyDto`, llaman a `loadDaily`/`registerAssistance`, consultan `CrewDailiesTable` o verifican rutas `/api/campaigns/{id}/crews/...`:
   - `test/core/database/app_database_test.dart`
   - `test/core/store_cubits/crews_diary_test.dart`
   - `test/screens/pages/manager/roll_call_crew_diary_main/crew_flow_test.dart`
   - `test/views/components/tabs/assistance_report_tabs/assistance_registration_test.dart`
   - `test/views/components/tabs/assistance_report_tabs/assistance_report_test.dart`
2. Ejecutar verificación completa tras aplicar los cambios:
   - `dart run build_runner build --delete-conflicting-outputs`
   - `flutter analyze`
   - `flutter test`
