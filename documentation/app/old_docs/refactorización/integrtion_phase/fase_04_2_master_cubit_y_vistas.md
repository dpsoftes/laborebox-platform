# Fase 4.2: `MasterCubit`, Vistas y Verificación

**Objetivo:** Implementar `MasterCubit` en `lib/core/store_cubits/master/` leyendo 100% desde SQLite (`AppDatabase`), adaptar in-place las vistas de selección de proyecto/campaña, mapas y partes de asistencia, y verificar la Fase 4.

> **Requisito previo:** [Fase 4.1: Datos Maestros — DTOs, Tablas Drift y `ContextSyncService`](fase_04_1_datos_maestros_dtos_drift_sync.md)

---

## 1. `MasterCubit` (`lib/core/store_cubits/master/`)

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

---

## 2. Adaptación In-Place de Pantallas y Componentes

- 📄 [`lib/views/pages/choose_project_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/choose_project_page.dart)
- 📄 [`lib/views/components/dropdowns/campaing_drop_down.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/dropdowns/campaing_drop_down.dart)
- 📄 [`lib/views/components/maps/plots_maps_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/maps/plots_maps_component.dart)
- 📄 [`lib/views/components/tabs/assistance_report_tabs/ar_step_4.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/assistance_report_tabs/ar_step_4.dart)
- 📄 [`lib/views/components/tabs/assistance_report_tabs/ar_step_5.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/assistance_report_tabs/ar_step_5.dart)
- 📄 [`lib/views/components/tabs/assistance_report_tabs/ar_step_6.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/tabs/assistance_report_tabs/ar_step_6.dart)
- 📄 Pantallas Home de Encargado, Operario y Técnico.

---

## 3. Traslado a `app-2025/` *(Pospuesto / Condicional)*

> [!WARNING]
> **No mover a `app-2025/` en Fase 4** ningún archivo que siga referenciado por vistas o cubits pendientes de migrar en Fases 5–6 (ej. `unloading_tab_104.dart` sigue usando `project_services.dart` / `campaign_services.dart`). Solo se traslada lo que quede con **0 referencias en `lib/`**; el resto se mueve en Fase 5 / Fase 7 para no romper la compilación.

---

## 4. Criterio de Verificación

- [ ] `MasterCubit` ubicado en `lib/core/store_cubits/master/` y exportado en `lib/core/store_cubits.dart`.
- [ ] Selección reactiva de proyecto y campaña leyendo 100% desde SQLite.
- [ ] `ContextSyncService.pull(...)` sincronizando los 10 endpoints en `syncBootstrap` y `syncDelta`.
- [ ] Renderizado de polígonos GeoJSON en el mapa SIGPAC interactivo.

