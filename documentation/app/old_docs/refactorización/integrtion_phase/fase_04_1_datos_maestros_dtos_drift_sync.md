# Fase 4.1: Datos Maestros — DTOs, Tablas Drift y `ContextSyncService`

**Objetivo:** Definir los 9 DTOs inmutables, añadir las 7 tablas maestras faltantes en Drift SQLite (con sus `@TableIndex` espejo de backend, sin prefijo `Local*`) y ampliar `ContextSyncService.pull(...)` para poblarlas en `syncBootstrap` (login) y `syncDelta` (reconexión y Laravel Reverb).

> **Siguiente paso:** [Fase 4.2: `MasterCubit` y Adaptación de Vistas](fase_04_2_master_cubit_y_vistas.md)

---

## 1. Endpoints Involucrados (100% Operativos en Backend 2026)

- `POST /api/projects/list`
- `GET /api/projects/{id}/campaigns/simple-list`
- `GET /api/campaigns/{id}/crop-parcels`
- `GET /api/campaigns/{id}/sigpac-plots`
- `POST /api/projects/{id}/assets/list`
- `GET /api/task-types/simple-list`
- `GET /api/tasks/simple-list/project/{id}`
- `GET /api/job-positions/simple-list`
- `GET /api/contracts/simple-list`
- `POST /api/projects/{id}/providers/list`

---

## 2. DTOs Inmutables (`lib/core/models/master/`)

### `lib/core/models/master/project_dto.dart`
```dart
class ProjectDto {
  final int id;
  final String name;
  final String? code;
  final bool active;

  const ProjectDto({
    required this.id,
    required this.name,
    this.code,
    this.active = true,
  });

  factory ProjectDto.fromJson(Map<String, dynamic> json) => ProjectDto(
        id: json['id'] as int? ?? 0,
        name: json['name']?.toString() ?? '',
        code: json['code']?.toString(),
        active: json['active'] == true,
      );

  Map<String, dynamic> toJson() => {'id': id, 'name': name, 'code': code, 'active': active};
}
```

### `lib/core/models/master/campaign_dto.dart`
```dart
class CampaignDto {
  final int id;
  final int projectId;
  final String name;
  final String? startDate;
  final String? endDate;
  final bool active;

  const CampaignDto({
    required this.id,
    required this.projectId,
    required this.name,
    this.startDate,
    this.endDate,
    this.active = true,
  });

  factory CampaignDto.fromJson(Map<String, dynamic> json) => CampaignDto(
        id: json['id'] as int? ?? 0,
        projectId: json['project_id'] as int? ?? 0,
        name: json['name']?.toString() ?? '',
        startDate: json['start_date']?.toString(),
        endDate: json['end_date']?.toString(),
        active: json['active'] ?? true,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'project_id': projectId,
        'name': name,
        'start_date': startDate,
        'end_date': endDate,
        'active': active,
      };
}
```

### `lib/core/models/master/crop_parcel_dto.dart`
```dart
class CropParcelDto {
  final int id;
  final int projectId;
  final String name;
  final String? sigpacCode;
  final double? areaHectares;
  final String? geojsonGeometry;

  const CropParcelDto({
    required this.id,
    required this.projectId,
    required this.name,
    this.sigpacCode,
    this.areaHectares,
    this.geojsonGeometry,
  });

  factory CropParcelDto.fromJson(Map<String, dynamic> json) => CropParcelDto(
        id: json['id'] as int? ?? 0,
        projectId: json['project_id'] as int? ?? 0,
        name: json['name']?.toString() ?? '',
        sigpacCode: json['sigpac_code']?.toString(),
        areaHectares: (json['area_hectares'] as num?)?.toDouble(),
        geojsonGeometry: json['geojson_geometry']?.toString(),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'project_id': projectId,
        'name': name,
        'sigpac_code': sigpacCode,
        'area_hectares': areaHectares,
        'geojson_geometry': geojsonGeometry,
      };
}
```

### `lib/core/models/master/asset_dto.dart`
```dart
class AssetDto {
  final int id;
  final int projectId;
  final String name;
  final String? code;
  final String? type;
  final bool active;

  const AssetDto({
    required this.id,
    required this.projectId,
    required this.name,
    this.code,
    this.type,
    this.active = true,
  });

  factory AssetDto.fromJson(Map<String, dynamic> json) => AssetDto(
        id: json['id'] as int? ?? 0,
        projectId: json['project_id'] as int? ?? 0,
        name: json['name']?.toString() ?? '',
        code: json['code']?.toString(),
        type: json['type']?.toString(),
        active: json['active'] ?? true,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'project_id': projectId,
        'name': name,
        'code': code,
        'type': type,
        'active': active,
      };
}
```

### `lib/core/models/master/task_type_dto.dart`
```dart
class TaskTypeDto {
  final int id;
  final String name;
  final String? code;

  const TaskTypeDto({
    required this.id,
    required this.name,
    this.code,
  });

  factory TaskTypeDto.fromJson(Map<String, dynamic> json) => TaskTypeDto(
        id: json['id'] as int? ?? 0,
        name: json['name']?.toString() ?? '',
        code: json['code']?.toString(),
      );

  Map<String, dynamic> toJson() => {'id': id, 'name': name, 'code': code};
}
```

### `lib/core/models/master/task_dto.dart`
```dart
class TaskDto {
  final int id;
  final int projectId;
  final int? taskTypeId;
  final String name;
  final String? unit;

  const TaskDto({
    required this.id,
    required this.projectId,
    this.taskTypeId,
    required this.name,
    this.unit,
  });

  factory TaskDto.fromJson(Map<String, dynamic> json) => TaskDto(
        id: json['id'] as int? ?? 0,
        projectId: json['project_id'] as int? ?? 0,
        taskTypeId: json['task_type_id'] as int?,
        name: json['name']?.toString() ?? '',
        unit: json['unit']?.toString(),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'project_id': projectId,
        'task_type_id': taskTypeId,
        'name': name,
        'unit': unit,
      };
}
```

### `lib/core/models/master/job_position_dto.dart`
```dart
class JobPositionDto {
  final int id;
  final String name;
  final String? code;

  const JobPositionDto({
    required this.id,
    required this.name,
    this.code,
  });

  factory JobPositionDto.fromJson(Map<String, dynamic> json) => JobPositionDto(
        id: json['id'] as int? ?? 0,
        name: json['name']?.toString() ?? '',
        code: json['code']?.toString(),
      );

  Map<String, dynamic> toJson() => {'id': id, 'name': name, 'code': code};
}
```

### `lib/core/models/master/contract_dto.dart`
```dart
class ContractDto {
  final int id;
  final String name;
  final String? code;
  final bool active;

  const ContractDto({
    required this.id,
    required this.name,
    this.code,
    this.active = true,
  });

  factory ContractDto.fromJson(Map<String, dynamic> json) => ContractDto(
        id: json['id'] as int? ?? 0,
        name: json['name']?.toString() ?? '',
        code: json['code']?.toString(),
        active: json['active'] ?? true,
      );

  Map<String, dynamic> toJson() => {'id': id, 'name': name, 'code': code, 'active': active};
}
```

### `lib/core/models/master/provider_dto.dart`
```dart
class ProviderDto {
  final int id;
  final int projectId;
  final String name;
  final String? taxId;

  const ProviderDto({
    required this.id,
    required this.projectId,
    required this.name,
    this.taxId,
  });

  factory ProviderDto.fromJson(Map<String, dynamic> json) => ProviderDto(
        id: json['id'] as int? ?? 0,
        projectId: json['project_id'] as int? ?? 0,
        name: json['name']?.toString() ?? '',
        taxId: json['tax_id']?.toString(),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'project_id': projectId,
        'name': name,
        'tax_id': taxId,
      };
}
```

### `lib/core/models/master/master_models.dart` *(Barrel)*
```dart
export 'asset_dto.dart';
export 'campaign_dto.dart';
export 'contract_dto.dart';
export 'crop_parcel_dto.dart';
export 'job_position_dto.dart';
export 'project_dto.dart';
export 'provider_dto.dart';
export 'task_dto.dart';
export 'task_type_dto.dart';
```

---

## 3. Tablas Drift (`lib/core/database/tables/master_tables.dart`)

```dart
@TableIndex(name: 'idx_sigpac_plots_project', columns: {#projectId})
class SigpacPlots extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer()();
  TextColumn get name => text()();
  TextColumn get sigpacCode => text().nullable()();
  RealColumn get areaHectares => real().nullable()();
  TextColumn get geojsonGeometry => text().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_assets_project', columns: {#projectId})
class Assets extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer()();
  TextColumn get name => text()();
  TextColumn get code => text().nullable()();
  TextColumn get type => text().nullable()();
  BoolColumn get active => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

class TaskTypes extends Table {
  IntColumn get id => integer()();
  TextColumn get name => text()();
  TextColumn get code => text().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_tasks_project', columns: {#projectId})
@TableIndex(name: 'idx_tasks_task_type', columns: {#taskTypeId})
class Tasks extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer()();
  IntColumn get taskTypeId => integer().nullable()();
  TextColumn get name => text()();
  TextColumn get unit => text().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}

class JobPositions extends Table {
  IntColumn get id => integer()();
  TextColumn get name => text()();
  TextColumn get code => text().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}

class Contracts extends Table {
  IntColumn get id => integer()();
  TextColumn get name => text()();
  TextColumn get code => text().nullable()();
  BoolColumn get active => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_providers_project', columns: {#projectId})
class Providers extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer()();
  TextColumn get name => text()();
  TextColumn get taxId => text().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}
```

*(Registrar las 7 tablas en `@DriftDatabase(tables: [...])` en `app_database.dart` y ejecutar `dart run build_runner build --delete-conflicting-outputs`).*

---

## 4. Sincronización (`lib/core/sync/context_sync_service.dart`)

```dart
Future<void> syncMasterCatalogs({
  required int projectId,
  required int campaignId,
}) async {
  final sigpacRes = await apiClient.client.get('/api/campaigns/$campaignId/sigpac-plots');
  final assetsRes = await apiClient.client.post('/api/projects/$projectId/assets/list', data: {'page': 1, 'per_page': 200});
  final taskTypesRes = await apiClient.client.get('/api/task-types/simple-list');
  final tasksRes = await apiClient.client.get('/api/tasks/simple-list/project/$projectId');
  final jobPositionsRes = await apiClient.client.get('/api/job-positions/simple-list');
  final contractsRes = await apiClient.client.get('/api/contracts/simple-list');
  final providersRes = await apiClient.client.post('/api/projects/$projectId/providers/list', data: {'page': 1, 'per_page': 200});

  final sigpacPlots = _parseList(sigpacRes.data['data'], CropParcelDto.fromJson);
  final assets = _parseList(assetsRes.data['data']['data'], AssetDto.fromJson);
  final taskTypes = _parseList(taskTypesRes.data['data'], TaskTypeDto.fromJson);
  final tasks = _parseList(tasksRes.data['data'], TaskDto.fromJson);
  final jobPositions = _parseList(jobPositionsRes.data['data'], JobPositionDto.fromJson);
  final contracts = _parseList(contractsRes.data['data'], ContractDto.fromJson);
  final providers = _parseList(providersRes.data['data']['data'], ProviderDto.fromJson);

  await db.batch((batch) {
    batch.insertAllOnConflictUpdate(
      db.sigpacPlots,
      sigpacPlots.map((p) => SigpacPlotsCompanion.insert(
            id: Value(p.id),
            projectId: p.projectId,
            name: p.name,
            sigpacCode: Value(p.sigpacCode),
            areaHectares: Value(p.areaHectares),
            geojsonGeometry: Value(p.geojsonGeometry),
          )),
    );
    batch.insertAllOnConflictUpdate(
      db.assets,
      assets.map((a) => AssetsCompanion.insert(
            id: Value(a.id),
            projectId: a.projectId,
            name: a.name,
            code: Value(a.code),
            type: Value(a.type),
            active: Value(a.active),
          )),
    );
    batch.insertAllOnConflictUpdate(
      db.taskTypes,
      taskTypes.map((t) => TaskTypesCompanion.insert(
            id: Value(t.id),
            name: t.name,
            code: Value(t.code),
          )),
    );
    batch.insertAllOnConflictUpdate(
      db.tasks,
      tasks.map((t) => TasksCompanion.insert(
            id: Value(t.id),
            projectId: t.projectId,
            taskTypeId: Value(t.taskTypeId),
            name: t.name,
            unit: Value(t.unit),
          )),
    );
    batch.insertAllOnConflictUpdate(
      db.jobPositions,
      jobPositions.map((j) => JobPositionsCompanion.insert(
            id: Value(j.id),
            name: j.name,
            code: Value(j.code),
          )),
    );
    batch.insertAllOnConflictUpdate(
      db.contracts,
      contracts.map((c) => ContractsCompanion.insert(
            id: Value(c.id),
            name: c.name,
            code: Value(c.code),
            active: Value(c.active),
          )),
    );
    batch.insertAllOnConflictUpdate(
      db.providers,
      providers.map((p) => ProvidersCompanion.insert(
            id: Value(p.id),
            projectId: p.projectId,
            name: p.name,
            taxId: Value(p.taxId),
          )),
    );
  });
}

List<T> _parseList<T>(dynamic raw, T Function(Map<String, dynamic>) fromJson) {
  final items = raw as List<dynamic>? ?? const [];
  return items.whereType<Map<String, dynamic>>().map(fromJson).toList();
}
```

