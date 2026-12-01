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

```dart
import 'dart:convert';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../database/app_database.dart';
import '../../models/master/master_models.dart';
import 'master_state.dart';

class MasterCubit extends Cubit<MasterState> {
  final AppDatabase db;

  MasterCubit({required this.db}) : super(const MasterState());

  Future<void> loadProjects() async {
    emit(state.copyWith(isLoading: true, errorMessage: null));
    try {
      final rows = await (db.select(db.projects)..where((t) => t.active.equals(true))).get();
      final projects = rows
          .map((r) => ProjectDto(
                id: r.id,
                name: r.name,
                timezone: r.timezone,
                logo: r.logo,
                isActive: r.active,
              ))
          .toList();
      emit(state.copyWith(isLoading: false, projects: projects));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  Future<void> selectProject(int projectId) async {
    emit(state.copyWith(isLoading: true, selectedProjectId: projectId, errorMessage: null));
    try {
      final rows = await (db.select(db.campaigns)
            ..where((t) => t.projectId.equals(projectId) & t.active.equals(true)))
          .get();
      final campaigns = rows
          .map((r) => CampaignDto(
                id: r.id,
                projectId: r.projectId,
                name: r.name,
                campaignBase: r.campaignBase ?? '',
                startDate: r.startDate,
                endDate: r.endDate ?? r.startDate,
                isActive: r.active,
              ))
          .toList();
      final nextCampaignId = campaigns.isNotEmpty ? campaigns.first.id : null;
      emit(state.copyWith(
        isLoading: false,
        selectedProjectId: projectId,
        selectedCampaignId: nextCampaignId,
        campaigns: campaigns,
      ));
      if (nextCampaignId != null) {
        await loadMasterData(projectId, nextCampaignId);
      }
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  Future<void> selectCampaign(int campaignId) async {
    final projectId = state.selectedProjectId;
    if (projectId == null) return;
    await loadMasterData(projectId, campaignId);
  }

  Future<void> loadMasterData(int projectId, int campaignId) async {
    emit(state.copyWith(
      isLoading: true,
      selectedProjectId: projectId,
      selectedCampaignId: campaignId,
      errorMessage: null,
    ));
    try {
      final farmRows = await (db.select(db.farms)
            ..where((t) => t.campaignId.equals(campaignId)))
          .get();
      final farmIds = farmRows.map((f) => f.id).toList();

      final parcelRows = farmIds.isEmpty
          ? <CropParcel>[]
          : await (db.select(db.cropParcels)..where((t) => t.farmId.isIn(farmIds))).get();

      final irrigationRows = farmIds.isEmpty
          ? <LayerParcelIrrigation>[]
          : await (db.select(db.layerParcelIrrigations)
                ..where((t) => t.farmId.isIn(farmIds)))
              .get();

      final irrigationIds = irrigationRows.map((i) => i.id).toList();
      final overlapRows = irrigationIds.isEmpty
          ? <LayerParcelCropIrrigation>[]
          : await (db.select(db.layerParcelCropIrrigations)
                ..where((t) => t.layerParcelIrrigationId.isIn(irrigationIds)))
              .get();

      final supplierRows =
          await (db.select(db.suppliers)..where((t) => t.active.equals(true))).get();
      final jobPosRows =
          await (db.select(db.jobPositions)..where((t) => t.isActive.equals(true))).get();
      final workerRows = await (db.select(db.workers)
            ..where((t) => t.projectId.equals(projectId) & t.isActive.equals(true)))
          .get();

      final assetRows = await (db.select(db.assets)
            ..where((t) =>
                (t.projectId.equals(projectId) | t.projectId.isNull()) &
                t.isActive.equals(true)))
          .get();
      final patRows = await (db.select(db.projectAssetTasks)
            ..where((t) => t.projectId.equals(projectId)))
          .get();

      final taskTypeRows =
          await (db.select(db.taskTypes)..where((t) => t.isActive.equals(true))).get();
      final taskRows =
          await (db.select(db.tasks)..where((t) => t.isActive.equals(true))).get();
      final warehouseRows = await (db.select(db.warehouses)
            ..where((t) => t.projectId.equals(projectId) & t.isActive.equals(true)))
          .get();
      final tankRows = await (db.select(db.tanks)
            ..where((t) => t.projectId.equals(projectId) & t.isActive.equals(true)))
          .get();
      final phytoRows = await (db.select(db.phytosanitaryProducts)
            ..where((t) => t.isActive.equals(true)))
          .get();
      final fertRows = await (db.select(db.fertilizerProducts)
            ..where((t) => t.isActive.equals(true)))
          .get();
      final genRows =
          await (db.select(db.generalProducts)..where((t) => t.isActive.equals(true))).get();

      final taskIdsByAsset = <int, List<int>>{};
      for (final pat in patRows) {
        taskIdsByAsset.putIfAbsent(pat.assetId, () => []).add(pat.taskId);
      }

      final overlapsByIrr = <int, List<LayerParcelCropOverlapDto>>{};
      for (final ov in overlapRows) {
        overlapsByIrr.putIfAbsent(ov.layerParcelIrrigationId, () => []).add(
              LayerParcelCropOverlapDto(
                layerParcelCropId: ov.layerParcelCropId,
                overlapAreaHa: ov.overlapAreaHa,
                percentage: ov.percentage,
              ),
            );
      }

      emit(state.copyWith(
        isLoading: false,
        farms: farmRows
            .map((f) => FarmDto(id: f.id, campaignId: f.campaignId, name: f.name, address: f.address))
            .toList(),
        cropParcels: parcelRows
            .map((p) => CropParcelDto(
                  id: p.id,
                  farmId: p.farmId ?? 0,
                  costCenterName: p.name,
                  sigpacCode: p.sigpacCode,
                  areaHa: p.areaHectares,
                  cropTypeName: p.cropTypeName,
                  varietyId: p.varietyId,
                  varietyName: p.varietyName,
                  nature: p.nature,
                  system: p.system,
                  irrigationType: p.irrigationType,
                  numTrees: p.numTrees,
                  plantingFramework: p.plantingFramework,
                  plantingYear: p.plantingYear,
                  geometry: p.geojsonGeometry ?? '',
                ))
            .toList(),
        layerParcelIrrigations: irrigationRows
            .map((i) => LayerParcelIrrigationDto(
                  id: i.id,
                  farmId: i.farmId,
                  name: i.name,
                  costCenterName: i.costCenterName,
                  areaHa: i.areaHa,
                  flowRateM3h: i.flowRateM3h,
                  injectionSpeed: i.injectionSpeed,
                  geometry: i.geometry,
                  cropOverlaps: overlapsByIrr[i.id] ?? const [],
                ))
            .toList(),
        suppliers: supplierRows
            .map((s) => SupplierDto(
                  id: s.id,
                  taxName: s.name,
                  commercialName: s.commercialName,
                  taxCode: s.taxId ?? '',
                  supplierType: SupplierType.fromApi(s.supplierType),
                  isActive: s.active,
                ))
            .toList(),
        jobPositions: jobPosRows
            .map((j) => JobPositionDto(
                  id: j.id,
                  cnoCode: j.cnoCode,
                  jobTitle: j.jobTitle,
                  contributionGroup: j.contributionGroup,
                  professionalCategory: j.professionalCategory,
                  requiresPhytosanitaryLicense: j.requiresPhytosanitaryLicense,
                  socialSecurityRegime: SocialSecurityRegime.fromApi(j.socialSecurityRegime),
                  isActive: j.isActive,
                ))
            .toList(),
        workers: workerRows
            .map((w) => WorkerDto(
                  id: w.id,
                  subjectId: w.subjectId,
                  entitySubjectId: w.entitySubjectId ?? 0,
                  projectId: w.projectId,
                  providerSubjectId: w.supplierId,
                  positionId: w.positionId,
                  layerParcelCropId: w.layerParcelCropId,
                  contractType: ContractType.fromApi(w.workerType),
                  relationshipType: ProviderRelationType.fromApi(w.relationshipType),
                  taxName: w.surname.isEmpty ? w.name : '${w.name} ${w.surname}',
                  taxCode: w.nationalId ?? '',
                  avatarUrl: w.avatarUrl,
                  positionName: w.positionName,
                  supplierName: w.supplierName,
                  startDate: w.contractStartDate,
                  terminationDate: w.contractEndDate,
                  isActive: w.isActive,
                ))
            .toList(),
        assets: assetRows
            .map((a) => AssetDto(
                  id: a.id,
                  projectId: a.projectId,
                  subjectId: a.subjectId,
                  code: a.code,
                  name: a.name,
                  technicalId: a.technicalId,
                  activity: AssetActivity.fromApi(a.activity),
                  nature: AssetNature.fromApi(a.nature),
                  category: AssetCategory.fromApi(a.category),
                  capacityLiters: a.capacityLiters,
                  taskIds: taskIdsByAsset[a.id] ?? const [],
                  isActive: a.isActive,
                ))
            .toList(),
        taskTypes: taskTypeRows
            .map((tt) => TaskTypeDto(
                  id: tt.id,
                  countryCode: tt.countryCode,
                  name: tt.name,
                  isHarvest: tt.isHarvest,
                  isPruning: tt.isPruning,
                  isAccounting: tt.isAccounting,
                  isActive: tt.isActive,
                ))
            .toList(),
        tasks: taskRows
            .map((t) => TaskDto(
                  id: t.id,
                  countryCode: t.countryCode,
                  code: t.code,
                  concept: t.concept,
                  taskTypeId: t.taskTypeId,
                  isUnproductive: t.isUnproductive,
                  requiresVehicle: t.requiresVehicle,
                  requiresImplement: t.requiresImplement,
                  requiresFuel: t.requiresFuel,
                  isTreatment: t.isTreatment,
                  isExternal: t.isExternal,
                  generatesDeliveryNote: t.generatesDeliveryNote,
                  requiresCrew: t.requiresCrew,
                  splitByCrews: t.splitByCrews,
                  nextCampaign: t.nextCampaign,
                  splitByPlots: t.splitByPlots,
                  isFillings: t.isFillings,
                  costUnits: (jsonDecode(t.costUnits) as List<dynamic>)
                      .map((u) => CostUnit.fromApi(u as String?))
                      .whereType<CostUnit>()
                      .toList(),
                  notes: t.notes,
                  isActive: t.isActive,
                ))
            .toList(),
        warehouses: warehouseRows
            .map((w) => WarehouseDto(
                  id: w.id,
                  projectId: w.projectId,
                  addressId: w.addressId,
                  farmId: w.farmId,
                  name: w.name,
                  capacityM2: w.capacityM2,
                  address: w.address,
                  lat: w.lat,
                  lng: w.lng,
                  isActive: w.isActive,
                ))
            .toList(),
        tanks: tankRows
            .map((tk) => TankDto(
                  id: tk.id,
                  projectId: tk.projectId,
                  addressId: tk.addressId,
                  farmId: tk.farmId,
                  name: tk.name,
                  productType: TankProductType.fromApi(tk.productType),
                  capacityLiters: tk.capacityLiters,
                  currentStockLiters: tk.currentStockLiters,
                  averageUnitCost: tk.averageUnitCost,
                  address: tk.address,
                  lat: tk.lat,
                  lng: tk.lng,
                  isActive: tk.isActive,
                ))
            .toList(),
        phytosanitaryProducts: phytoRows
            .map((p) => PhytosanitaryProductDto(
                  id: p.id,
                  countryCode: p.countryCode,
                  officialRegisterNumber: p.officialRegisterNumber,
                  commercialName: p.commercialName,
                  productTypeId: p.productTypeId,
                  holder: p.holder,
                  activeSubstances: p.activeSubstances,
                  formulationType: p.formulationType,
                  baseUnit: p.baseUnit,
                  isOfficial: p.isOfficial,
                  isActive: p.isActive,
                  registrationExpiryDate: p.registrationExpiryDate,
                ))
            .toList(),
        fertilizerProducts: fertRows
            .map((f) => FertilizerProductDto(
                  id: f.id,
                  countryCode: f.countryCode,
                  isOfficial: f.isOfficial,
                  siexCode: f.siexCode,
                  commercialName: f.commercialName,
                  manufacturer: f.manufacturer,
                  fertilizerType: f.fertilizerType,
                  physicalState: f.physicalState,
                  baseUnit: f.baseUnit,
                  nitrogenPct: f.nitrogenPct,
                  phosphorusPct: f.phosphorusPct,
                  potassiumPct: f.potassiumPct,
                  organicMatterPct: f.organicMatterPct,
                  isActive: f.isActive,
                ))
            .toList(),
        generalProducts: genRows
            .map((g) => GeneralProductDto(
                  id: g.id,
                  category: g.category,
                  code: g.code,
                  name: g.name,
                  brand: g.brand,
                  baseUnit: g.baseUnit,
                  description: g.description,
                  isActive: g.isActive,
                ))
            .toList(),
      ));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  /// Activos válidos para una tarea en el proyecto actual (por category opcional).
  List<AssetDto> assetsForTask(int taskId, {AssetCategory? category}) {
    return state.assets.where((a) {
      if (category != null && a.category != category) return false;
      if (a.taskIds.isEmpty) return true; // sin restricción en project_asset_tasks
      return a.taskIds.contains(taskId);
    }).toList();
  }
}
```

---

## 2. Adaptación In-Place de Pantallas y Componentes

- `lib/views/pages/choose_project_page.dart`
- `lib/views/components/dropdowns/campaing_drop_down.dart`
- `lib/views/components/maps/plots_maps_component.dart` *(pintar `cropParcels` y `layerParcelIrrigations`)*
- `lib/views/components/tabs/assistance_report_tabs/ar_step_4.dart`
- `lib/views/components/tabs/assistance_report_tabs/ar_step_5.dart`
- `lib/views/components/tabs/assistance_report_tabs/ar_step_6.dart`
- Pantallas Home de Encargado, Operario y Técnico.

---

## 3. Traslado a `app-2025/` *(Pospuesto / Condicional)*

> [!WARNING]
> **No mover a `app-2025/` en Fase 4** ningún archivo que siga referenciado por vistas o cubits pendientes de migrar en Fases 5–6 (ej. `refilling_tab_five.dart` o `impute_task_page.dart` mientras sigan usando `project_services.dart` / `campaign_services.dart`). Solo se traslada lo que quede con **0 referencias en `lib/`**; el resto se mueve en Fase 5 / Fase 7 para no romper la compilación.

---

## 4. Criterio de Verificación

- [ ] `MasterCubit` ubicado en `lib/core/store_cubits/master/` y exportado en `lib/core/store_cubits.dart`.
- [ ] Selección reactiva de proyecto y campaña leyendo 100% desde SQLite.
- [ ] `ContextSyncService` / `ContextSyncStore` persistiendo en Drift todas las tablas maestras desde `bootstrap` y `delta` (incluyendo `CrewsTable`, `LayerParcelCropIrrigations`, `ProjectAssetTasks` y activos universales `projectId == null`).
- [ ] Renderizado de parcelas de cultivo (`CropParcels`) y parcelas de riego (`LayerParcelIrrigations`) en el mapa offline.
