# Fase 4: Contexto Operativo y Datos Maestros (`MasterCubit`)

**Objetivo:** Adaptar in-place toda la infraestructura de datos base (Fincas, Campañas, Parcelas GeoJSON SIGPAC, Activos, Tareas, Tipos de Tarea, Puestos, Contratos y Proveedores) consumiendo los 10 endpoints 100% operativos de Backend 2026 y almacenándolos como Fuente Única de Verdad (SSoT) en **Drift SQLite**.

> **Convención de ubicación (Fase 2bis):**
>
> - **Store Cubits:** `lib/core/store_cubits/master/` (`master_state.dart`, `master_cubit.dart`), exportados en `lib/core/store_cubits.dart`.
> - **DTOs Inmutables:** `lib/core/models/master/`.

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

## 3. Tablas Drift y Sincronización (`master_tables.dart` + `ContextSyncService`)

### `lib/core/database/tables/master_tables.dart` *(Tablas nuevas sin prefijo `Local*`)*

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

### `lib/core/sync/context_sync_service.dart` *(Ampliación de `pull(...)`)*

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

---

## 4. `MasterCubit` con Persistencia SQLite (`lib/core/store_cubits/master/`)

> Exportar `master_cubit.dart` y `master_state.dart` en `lib/core/store_cubits.dart`.

### `master_state.dart`

```dart
import '../../models/master/master_models.dart';

class MasterState {
  final bool isLoading;
  final int? selectedProjectId;
  final int? selectedCampaignId;
  final List<ProjectDto> projects;
  final List<CampaignDto> campaigns;
  final List<CropParcelDto> cropParcels;
  final List<CropParcelDto> sigpacPlots;
  final List<AssetDto> assets;
  final List<TaskTypeDto> taskTypes;
  final List<TaskDto> tasks;
  final List<JobPositionDto> jobPositions;
  final List<ContractDto> contracts;
  final List<ProviderDto> providers;
  final String? errorMessage;

  const MasterState({
    this.isLoading = false,
    this.selectedProjectId,
    this.selectedCampaignId,
    this.projects = const [],
    this.campaigns = const [],
    this.cropParcels = const [],
    this.sigpacPlots = const [],
    this.assets = const [],
    this.taskTypes = const [],
    this.tasks = const [],
    this.jobPositions = const [],
    this.contracts = const [],
    this.providers = const [],
    this.errorMessage,
  });

  MasterState copyWith({
    bool? isLoading,
    int? selectedProjectId,
    int? selectedCampaignId,
    List<ProjectDto>? projects,
    List<CampaignDto>? campaigns,
    List<CropParcelDto>? cropParcels,
    List<CropParcelDto>? sigpacPlots,
    List<AssetDto>? assets,
    List<TaskTypeDto>? taskTypes,
    List<TaskDto>? tasks,
    List<JobPositionDto>? jobPositions,
    List<ContractDto>? contracts,
    List<ProviderDto>? providers,
    String? errorMessage,
  }) {
    return MasterState(
      isLoading: isLoading ?? this.isLoading,
      selectedProjectId: selectedProjectId ?? this.selectedProjectId,
      selectedCampaignId: selectedCampaignId ?? this.selectedCampaignId,
      projects: projects ?? this.projects,
      campaigns: campaigns ?? this.campaigns,
      cropParcels: cropParcels ?? this.cropParcels,
      sigpacPlots: sigpacPlots ?? this.sigpacPlots,
      assets: assets ?? this.assets,
      taskTypes: taskTypes ?? this.taskTypes,
      tasks: tasks ?? this.tasks,
      jobPositions: jobPositions ?? this.jobPositions,
      contracts: contracts ?? this.contracts,
      providers: providers ?? this.providers,
      errorMessage: errorMessage,
    );
  }
}
```

### `master_cubit.dart` *(SSoT = SQLite, sin llamadas HTTP directas desde UI)*

```dart
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../database/app_database.dart';
import '../../models/master/master_models.dart';
import 'master_state.dart';

class MasterCubit extends Cubit<MasterState> {
  final AppDatabase db;

  MasterCubit({required this.db}) : super(const MasterState());

  Future<void> selectProject(int projectId) async {
    emit(state.copyWith(selectedProjectId: projectId, selectedCampaignId: null, campaigns: const []));
    await loadCampaigns(projectId);
  }

  Future<void> selectCampaign(int campaignId) async {
    final projectId = state.selectedProjectId;
    if (projectId == null) return;
    emit(state.copyWith(selectedCampaignId: campaignId));
    await loadMasterData(projectId, campaignId);
  }

  void clearError() => emit(state.copyWith(errorMessage: null));

  void reset() => emit(const MasterState());

  Future<void> loadProjects() async {
    emit(state.copyWith(isLoading: true, errorMessage: null));
    try {
      final localProj = await db.select(db.projects).get();
      emit(state.copyWith(
        isLoading: false,
        projects: localProj.map((p) => ProjectDto(id: p.id, name: p.name, code: p.code, active: p.active)).toList(),
      ));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  Future<void> loadCampaigns(int projectId) async {
    emit(state.copyWith(isLoading: true, selectedProjectId: projectId, errorMessage: null));
    try {
      final localCampaigns = await (db.select(db.campaigns)..where((t) => t.projectId.equals(projectId))).get();
      emit(state.copyWith(
        isLoading: false,
        campaigns: localCampaigns
            .map((c) => CampaignDto(
                  id: c.id,
                  projectId: c.projectId,
                  name: c.name,
                  startDate: c.startDate,
                  endDate: c.endDate,
                  active: c.active,
                ))
            .toList(),
      ));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  Future<void> loadMasterData(int projectId, int campaignId) async {
    emit(state.copyWith(
      isLoading: true,
      selectedProjectId: projectId,
      selectedCampaignId: campaignId,
      errorMessage: null,
    ));
    try {
      final localParcels = await (db.select(db.cropParcels)..where((t) => t.projectId.equals(projectId))).get();
      final localSigpac = await (db.select(db.sigpacPlots)..where((t) => t.projectId.equals(projectId))).get();
      final localAssets = await (db.select(db.assets)..where((t) => t.projectId.equals(projectId))).get();
      final localTaskTypes = await db.select(db.taskTypes).get();
      final localTasks = await (db.select(db.tasks)..where((t) => t.projectId.equals(projectId))).get();
      final localJobPositions = await db.select(db.jobPositions).get();
      final localContracts = await db.select(db.contracts).get();
      final localProviders = await (db.select(db.providers)..where((t) => t.projectId.equals(projectId))).get();

      emit(state.copyWith(
        isLoading: false,
        cropParcels: localParcels
            .map((p) => CropParcelDto(
                  id: p.id,
                  projectId: p.projectId,
                  name: p.name,
                  sigpacCode: p.sigpacCode,
                  areaHectares: p.areaHectares,
                  geojsonGeometry: p.geojsonGeometry,
                ))
            .toList(),
        sigpacPlots: localSigpac
            .map((p) => CropParcelDto(
                  id: p.id,
                  projectId: p.projectId,
                  name: p.name,
                  sigpacCode: p.sigpacCode,
                  areaHectares: p.areaHectares,
                  geojsonGeometry: p.geojsonGeometry,
                ))
            .toList(),
        assets: localAssets
            .map((a) => AssetDto(id: a.id, projectId: a.projectId, name: a.name, code: a.code, type: a.type, active: a.active))
            .toList(),
        taskTypes: localTaskTypes
            .map((t) => TaskTypeDto(id: t.id, name: t.name, code: t.code))
            .toList(),
        tasks: localTasks
            .map((t) => TaskDto(id: t.id, projectId: t.projectId, taskTypeId: t.taskTypeId, name: t.name, unit: t.unit))
            .toList(),
        jobPositions: localJobPositions
            .map((j) => JobPositionDto(id: j.id, name: j.name, code: j.code))
            .toList(),
        contracts: localContracts
            .map((c) => ContractDto(id: c.id, name: c.name, code: c.code, active: c.active))
            .toList(),
        providers: localProviders
            .map((p) => ProviderDto(id: p.id, projectId: p.projectId, name: p.name, taxId: p.taxId))
            .toList(),
      ));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }
}
```

> **Sincronización desacoplada (`ContextSyncService`):**
> En esta fase hay que completar dos piezas previas a `MasterCubit`:
>
> 1. **Tablas Drift (`lib/core/database/tables/master_tables.dart`):** Añadir `SigpacPlots`, `Assets`, `TaskTypes`, `Tasks`, `JobPositions`, `Contracts` y `Providers` (sin prefijo `Local*`) y regenerar `app_database.g.dart`.
> 2. **Ampliar `ContextSyncService.pull(...)` (`lib/core/sync/context_sync_service.dart`):** Actualmente solo puebla `projects`, `campaigns` y `cropParcels`. Hay que añadir la descarga y persistencia en SQLite de los 7 maestros restantes para que queden cubiertos tanto en `syncBootstrap` (login) como en `syncDelta` (reconexión y Laravel Reverb). Tras sincronizar, `MasterCubit` refresca la UI desde SQLite.

---

## 4. Adaptación In-Place de Pantallas y Componentes

- 📄 [`lib/views/pages/choose_project_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/choose_project_page.dart)
- 📄 [`lib/views/components/dropdowns/campaing_drop_down.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dropdowns/campaing_drop_down.dart)
- 📄 [`lib/views/components/maps/plots_maps_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/maps/plots_maps_component.dart)
- 📄 [`lib/views/components/tabs/assistance_report_tabs/ar_step_4.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/assistance_report_tabs/ar_step_4.dart)
- 📄 [`lib/views/components/tabs/assistance_report_tabs/ar_step_5.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/assistance_report_tabs/ar_step_5.dart)
- 📄 [`lib/views/components/tabs/assistance_report_tabs/ar_step_6.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/assistance_report_tabs/ar_step_6.dart)
- 📄 Pantallas Home de Encargado, Operario y Técnico.

---

## 5. Traslado a `app-2025/` *(Pospuesto / Condicional)*

> [!WARNING]
> **No mover a `app-2025/` en Fase 4** ningún archivo que siga referenciado por vistas o cubits pendientes de migrar en Fases 5–6 (ej. `unloading_tab_104.dart` sigue usando `project_services.dart` / `campaign_services.dart`). Solo se traslada lo que quede con **0 referencias en `lib/`**; el resto se mueve en Fase 5 / Fase 7 para no romper la compilación.

---

## 6. Criterio de Verificación

- [ ] `MasterCubit` ubicado en `lib/core/store_cubits/master/` y exportado en `lib/core/store_cubits.dart`.
- [ ] Selección reactiva de proyecto y campaña cargando los 10 endpoints reales desde Backend 2026.
- [ ] Persistencia automática de proyectos y parcelas en SQLite con fallback offline.
- [ ] Renderizado de polígonos GeoJSON en el mapa SIGPAC interactivo.
- [ ] `project_services.dart`, `campaign_services.dart` y entidades legacy movidos a `app-2025/`.
