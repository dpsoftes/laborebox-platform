# Fase 4.2: `MasterCubit`, Vistas y Verificación

**Objetivo:** Implementar `MasterCubit` en `lib/core/store_cubits/master/` leyendo 100% desde SQLite (`AppDatabase` SSoT), adaptar in-place las vistas de selección de proyecto/campaña, mapa de parcelas de cultivo/riego y partes de asistencia, y verificar la Fase 4.

> **Requisito previo:** [Fase 4.1: Datos Maestros — Enums, DTOs, Tablas Drift y `ContextSyncService`](fase_04_1_datos_maestros_dtos_drift_sync.md)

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
  final List<FarmDto> farms;
  final List<CropParcelDto> cropParcels;
  final List<LayerParcelIrrigationDto> layerParcelIrrigations;
  final List<SupplierDto> suppliers;
  final List<JobPositionDto> jobPositions;
  final List<WorkerDto> workers;
  final List<AssetDto> assets;
  final List<TaskTypeDto> taskTypes;
  final List<TaskDto> tasks;
  final List<WarehouseDto> warehouses;
  final List<TankDto> tanks;
  final List<PhytosanitaryProductDto> phytosanitaryProducts;
  final List<FertilizerProductDto> fertilizerProducts;
  final List<GeneralProductDto> generalProducts;
  final String? errorMessage;

  const MasterState({
    this.isLoading = false,
    this.selectedProjectId,
    this.selectedCampaignId,
    this.projects = const [],
    this.campaigns = const [],
    this.farms = const [],
    this.cropParcels = const [],
    this.layerParcelIrrigations = const [],
    this.suppliers = const [],
    this.jobPositions = const [],
    this.workers = const [],
    this.assets = const [],
    this.taskTypes = const [],
    this.tasks = const [],
    this.warehouses = const [],
    this.tanks = const [],
    this.phytosanitaryProducts = const [],
    this.fertilizerProducts = const [],
    this.generalProducts = const [],
    this.errorMessage,
  });

  MasterState copyWith({
    bool? isLoading,
    int? selectedProjectId,
    int? selectedCampaignId,
    List<ProjectDto>? projects,
    List<CampaignDto>? campaigns,
    List<FarmDto>? farms,
    List<CropParcelDto>? cropParcels,
    List<LayerParcelIrrigationDto>? layerParcelIrrigations,
    List<SupplierDto>? suppliers,
    List<JobPositionDto>? jobPositions,
    List<WorkerDto>? workers,
    List<AssetDto>? assets,
    List<TaskTypeDto>? taskTypes,
    List<TaskDto>? tasks,
    List<WarehouseDto>? warehouses,
    List<TankDto>? tanks,
    List<PhytosanitaryProductDto>? phytosanitaryProducts,
    List<FertilizerProductDto>? fertilizerProducts,
    List<GeneralProductDto>? generalProducts,
    String? errorMessage,
  }) {
    return MasterState(
      isLoading: isLoading ?? this.isLoading,
      selectedProjectId: selectedProjectId ?? this.selectedProjectId,
      selectedCampaignId: selectedCampaignId ?? this.selectedCampaignId,
      projects: projects ?? this.projects,
      campaigns: campaigns ?? this.campaigns,
      farms: farms ?? this.farms,
      cropParcels: cropParcels ?? this.cropParcels,
      layerParcelIrrigations: layerParcelIrrigations ?? this.layerParcelIrrigations,
      suppliers: suppliers ?? this.suppliers,
      jobPositions: jobPositions ?? this.jobPositions,
      workers: workers ?? this.workers,
      assets: assets ?? this.assets,
      taskTypes: taskTypes ?? this.taskTypes,
      tasks: tasks ?? this.tasks,
      warehouses: warehouses ?? this.warehouses,
      tanks: tanks ?? this.tanks,
      phytosanitaryProducts: phytosanitaryProducts ?? this.phytosanitaryProducts,
      fertilizerProducts: fertilizerProducts ?? this.fertilizerProducts,
      generalProducts: generalProducts ?? this.generalProducts,
      errorMessage: errorMessage,
    );
  }
}
```

### `master_cubit.dart` *(SSoT = SQLite, sin llamadas HTTP directas desde UI)*

- `loadProjects()` → consulta `db.projects` (activos).
- `selectProject(int projectId)` / `loadCampaigns(int projectId)` → consulta `db.campaigns` por `projectId`.
- `selectCampaign(int campaignId)` / `loadMasterData(int projectId, int campaignId)`:
  - `db.farms` filtrando `campaignId` → obtiene `farmIds`.
  - `db.cropParcels` filtrando `farmId.isIn(farmIds)` (o `projectId`).
  - `db.layerParcelIrrigations` filtrando `farmId.isIn(farmIds)`.
  - `db.suppliers` (activos) y `db.workers` filtrando `projectId` + `isActive`.
  - `db.assets` filtrando `(t.projectId.equals(projectId) | t.projectId.isNull()) & t.isActive.equals(true)` *(incluye activos asignados + universales)* + helper `assetsForTask(int projectId, int taskId, {String? category})` cruzando `db.projectAssetTasks` y filtrando por `category` (`VEHICLE` | `IMPLEMENT` | `OTHER`).
  - `db.taskTypes`, `db.tasks`, `db.jobPositions` *(catálogos globales activos)*.
  - `db.warehouses` y `db.tanks` filtrando `projectId` + `isActive`.
  - `db.phytosanitaryProducts`, `db.fertilizerProducts`, `db.generalProducts` *(activos)*.

---

## 2. Adaptación In-Place de Pantallas y Componentes

- 📄 `lib/views/pages/choose_project_page.dart`
- 📄 `lib/views/components/dropdowns/campaing_drop_down.dart`
- 📄 `lib/views/components/maps/plots_maps_component.dart` *(pintar `cropParcels` y `layerParcelIrrigations`)*
- 📄 `lib/views/components/tabs/assistance_report_tabs/ar_step_4.dart`
- 📄 `lib/views/components/tabs/assistance_report_tabs/ar_step_5.dart`
- 📄 `lib/views/components/tabs/assistance_report_tabs/ar_step_6.dart`
- 📄 Pantallas Home de Encargado, Operario y Técnico.

---

## 3. Traslado a `app-2025/` *(Pospuesto / Condicional)*

> [!WARNING]
> **No mover a `app-2025/` en Fase 4** ningún archivo que siga referenciado por vistas o cubits pendientes de migrar en Fases 5–6 (ej. `unloading_tab_104.dart` sigue usando `project_services.dart` / `campaign_services.dart`). Solo se traslada lo que quede con **0 referencias en `lib/`**; el resto se mueve en Fase 5 / Fase 7 para no romper la compilación.

---

## 4. Criterio de Verificación

- [ ] `MasterCubit` ubicado en `lib/core/store_cubits/master/` y exportado en `lib/core/store_cubits.dart`.
- [ ] Selección reactiva de proyecto y campaña leyendo 100% desde SQLite.
- [ ] `ContextSyncService` persistiendo en Drift todas las tablas maestras desde `bootstrap` y `delta` (incluyendo `CrewsTable` y activos universales `projectId == null`).
- [ ] Renderizado de parcelas de cultivo (`CropParcels`) y parcelas de riego (`LayerParcelIrrigations`) en el mapa offline.
