# Fase 4.1: Datos Maestros — Enums, DTOs, Tablas Drift y `ContextSyncService`

**Objetivo:** Alinear los DTOs inmutables, las tablas Drift SQLite (respetando los nombres existentes en `master_tables.dart` y `crews_tables.dart`, añadiendo únicamente columnas y tablas faltantes) y `ContextSyncService._commit()` para persistir en SQLite todo lo entregado por `POST /api/app/sync/bootstrap` y `GET /api/app/sync/delta`.

> **Referencia de contrato:** [`analisis_carga_inicial_y_delta.md`](../arquitectura/analisis_carga_inicial_y_delta.md) · [`swagger_es.yml`](../../contratos/swagger_es.yml)
> **Siguiente paso:** [Fase 4.2: `MasterCubit` y Adaptación de Vistas](fase_04_2_master_cubit_y_vistas.md)

---

## 1. Endpoints de Sincronización (Única Fuente de Verdad)

- `POST /api/app/sync/bootstrap` (`{ "project_id": <int> }`) — Carga inicial completa de datos maestros del proyecto y activos universales (`project_id = null`).
- `GET /api/app/sync/delta?project_id=<int>&since_id=<int>` — Sincronización incremental de todas las entidades maestras (`changes.<entidad>.{upsert, delete_ids}`).

---

## 2. Enums Tipados (`lib/core/models/master/master_enums.dart`)

```dart
enum SupplierType {
  ett('ETT'),
  subcontract('SUBCONTRACT');

  final String apiValue;
  const SupplierType(this.apiValue);
  static SupplierType? fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull;
}

enum ContractType {
  fixed('FIXED'),
  eventual('EVENTUAL'),
  external('EXTERNAL');

  final String apiValue;
  const ContractType(this.apiValue);
  static ContractType? fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull;
}

enum ProviderRelationType {
  ett('ETT'),
  subcontract('SUBCONTRACT');

  final String apiValue;
  const ProviderRelationType(this.apiValue);
  static ProviderRelationType? fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull;
}

enum SocialSecurityRegime {
  seta('SETA'),
  general('GENERAL');

  final String apiValue;
  const SocialSecurityRegime(this.apiValue);
  static SocialSecurityRegime fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? seta;
}

enum AssetActivity {
  production('PRODUCTION'),
  sales('SALES'),
  general('GENERAL'),
  productionGeneral('PRODUCTION_GENERAL'),
  notApplicable('NOT_APPLICABLE');

  final String apiValue;
  const AssetActivity(this.apiValue);
  static AssetActivity fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? production;
}

enum AssetNature {
  fixed('FIXED'),
  eventual('EVENTUAL');

  final String apiValue;
  const AssetNature(this.apiValue);
  static AssetNature fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? fixed;
}

enum CostUnit {
  hour('HOUR'),
  kg('KG'),
  unit('UNIT'),
  trees('TREES'),
  hectare('HECTARE'),
  meter('METER');

  final String apiValue;
  const CostUnit(this.apiValue);
  static CostUnit? fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull;
}

enum TankProductType {
  fuel('FUEL'),
  water('WATER'),
  fertilizer('FERTILIZER'),
  other('OTHER');

  final String apiValue;
  const TankProductType(this.apiValue);
  static TankProductType fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? other;
}
```

---

## 3. DTOs Inmutables (`lib/core/models/master/`)

- `project_dto.dart` (`ProjectDto`: `id`, `name`, `code`, `timezone`, `logo`, `isActive`)
- `campaign_dto.dart` (`CampaignDto`: `id`, `projectId`, `name`, `campaignBase`, `startDate`, `endDate`, `isActive`)
- `farm_dto.dart` (`FarmDto`: `id`, `campaignId`, `name`, `address`)
- `crop_parcel_dto.dart` (`CropParcelDto`: `id`, `projectId`, `farmId`, `name`, `sigpacCode`, `areaHectares`, `cropTypeName`, `varietyId`, `varietyName`, `nature`, `system`, `irrigationType`, `numTrees`, `plantingFramework`, `plantingYear`, `geojsonGeometry`)
- `layer_parcel_irrigation_dto.dart` (`LayerParcelIrrigationDto`: `id`, `farmId`, `name`, `costCenterName`, `areaHa`, `flowRateM3h`, `injectionSpeed`, `geometry`)
- `supplier_dto.dart` (`SupplierDto`: `id`, `name`, `commercialName`, `taxId`, `supplierType` (`SupplierType?`), `isActive`)
- `job_position_dto.dart` (`JobPositionDto`: `id`, `cnoCode`, `jobTitle`, `contributionGroup`, `professionalCategory`, `requiresPhytosanitaryLicense`, `socialSecurityRegime` (`SocialSecurityRegime`), `isActive`)
- `worker_dto.dart` (`WorkerDto`: `id`, `subjectId`, `entitySubjectId`, `projectId`, `supplierId`, `positionId`, `layerParcelCropId`, `contractType` (`ContractType?`), `relationshipType` (`ProviderRelationType?`), `name`, `surname`, `nationalId`, `avatarUrl`, `positionName`, `supplierName`, `contractStartDate`, `contractEndDate`, `isActive`)
- `asset_dto.dart` (`AssetDto`: `id`, `projectId` nullable, `subjectId`, `code`, `name`, `technicalId`, `activity` (`AssetActivity`), `nature` (`AssetNature`), `category` (`AssetCategory`: `VEHICLE` | `IMPLEMENT` | `OTHER`), `capacityLiters` (`double?`), `taskIds` (`List<int>`), `isActive`)
- `task_type_dto.dart` (`TaskTypeDto`: `id`, `countryCode`, `name`, `isHarvest`, `isPruning`, `isAccounting`, `isActive`)
- `task_dto.dart` (`TaskDto`: `id`, `countryCode`, `code`, `concept`, `taskTypeId`, `isUnproductive`, `requiresVehicle`, `requiresImplement`, `requiresFuel`, `isTreatment`, `isExternal`, `generatesDeliveryNote`, `requiresCrew`, `splitByCrews`, `nextCampaign`, `splitByPlots`, `isFillings`, `costUnits` (`List<CostUnit>`), `notes`, `isActive`)
- `warehouse_dto.dart` (`WarehouseDto`: `id`, `projectId`, `addressId`, `farmId`, `name`, `capacityM2`, `address`, `lat`, `lng`, `isActive`)
- `tank_dto.dart` (`TankDto`: `id`, `projectId`, `addressId`, `farmId`, `name`, `productType` (`TankProductType`), `capacityLiters`, `currentStockLiters`, `averageUnitCost`, `address`, `lat`, `lng`, `isActive`)
- `phytosanitary_product_dto.dart`, `fertilizer_product_dto.dart`, `general_product_dto.dart`
- `master_models.dart` *(barrel que exporta `master_enums.dart` y todos los DTOs anteriores)*

---

## 4. Tablas Drift (`lib/core/database/tables/master_tables.dart`)

> Se mantienen intactos los nombres de tablas y columnas existentes en `master_tables.dart` (`Projects`, `Campaigns`, `CropParcels`, `Suppliers`, `Workers`) y `crews_tables.dart` (`CrewsTable`), añadiendo solo las columnas y tablas nuevas.

### 4.1 Columnas a añadir en tablas existentes

- **`Projects`:** añadir `TextColumn get timezone => text().withDefault(const Constant('Europe/Madrid'))();` y `TextColumn get logo => text().nullable()();`.
- **`CropParcels`:** añadir `IntColumn get farmId => integer().nullable()();`, `IntColumn get varietyId => integer().nullable()();`, `TextColumn get cropTypeName => text().nullable()();`, `TextColumn get varietyName => text().nullable()();`, `TextColumn get nature => text().withDefault(const Constant('PRODUCTIVE'))();`, `TextColumn get system => text().withDefault(const Constant('INTENSIVE'))();`, `TextColumn get irrigationType => text().withDefault(const Constant('IRRIGATED'))();`, `IntColumn get numTrees => integer().nullable()();`, `TextColumn get plantingFramework => text().nullable()();`, `IntColumn get plantingYear => integer().nullable()();`.
- **`Suppliers`:** añadir `TextColumn get commercialName => text().nullable()();`.
- **`Workers`:** añadir `IntColumn get subjectId => integer().withDefault(const Constant(0))();`, `IntColumn get entitySubjectId => integer().nullable()();`, `IntColumn get positionId => integer().nullable()();`, `IntColumn get layerParcelCropId => integer().nullable()();`, `TextColumn get contractType => text().nullable()();`, `TextColumn get relationshipType => text().nullable()();`, `TextColumn get supplierName => text().nullable()();`, `BoolColumn get isActive => boolean().withDefault(const Constant(true))();` (e índice `idx_workers_subject`).

### 4.2 Tablas nuevas

```dart
@TableIndex(name: 'idx_farms_campaign', columns: {#campaignId})
class Farms extends Table {
  IntColumn get id => integer()();
  IntColumn get campaignId => integer().references(Campaigns, #id)();
  TextColumn get name => text()();
  TextColumn get address => text().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_irrigations_farm', columns: {#farmId})
class LayerParcelIrrigations extends Table {
  IntColumn get id => integer()();
  IntColumn get farmId => integer().references(Farms, #id, onDelete: KeyAction.cascade)();
  TextColumn get geometry => text()();
  RealColumn get areaHa => real().nullable()();
  TextColumn get name => text()();
  TextColumn get costCenterName => text().nullable()();
  RealColumn get flowRateM3h => real().nullable()();
  RealColumn get injectionSpeed => real().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}

class JobPositions extends Table {
  IntColumn get id => integer()();
  TextColumn get cnoCode => text()();
  TextColumn get jobTitle => text()();
  IntColumn get contributionGroup => integer()();
  TextColumn get professionalCategory => text()();
  BoolColumn get requiresPhytosanitaryLicense => boolean().withDefault(const Constant(false))();
  TextColumn get socialSecurityRegime => text().withDefault(const Constant('SETA'))();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_assets_project', columns: {#projectId})
@TableIndex(name: 'idx_assets_subject', columns: {#subjectId})
@TableIndex(name: 'idx_assets_category', columns: {#category})
class Assets extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer().nullable()(); // NULL para activos universales
  IntColumn get subjectId => integer()();
  TextColumn get code => text()();
  TextColumn get name => text()();
  TextColumn get technicalId => text().nullable()();
  TextColumn get activity => text().withDefault(const Constant('PRODUCTION'))();
  TextColumn get nature => text().withDefault(const Constant('FIXED'))();
  TextColumn get category => text().withDefault(const Constant('VEHICLE'))(); // VEHICLE | IMPLEMENT | OTHER
  RealColumn get capacityLiters => real().nullable()();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_pat_task', columns: {#taskId})
class ProjectAssetTasks extends Table {
  IntColumn get projectId => integer()();
  IntColumn get assetId => integer().references(Assets, #id)();
  IntColumn get taskId => integer().references(Tasks, #id)();

  @override
  Set<Column> get primaryKey => {projectId, assetId, taskId};
}

class TaskTypes extends Table {
  IntColumn get id => integer()();
  TextColumn get countryCode => text()();
  TextColumn get name => text()();
  BoolColumn get isHarvest => boolean().withDefault(const Constant(false))();
  BoolColumn get isPruning => boolean().withDefault(const Constant(false))();
  BoolColumn get isAccounting => boolean().withDefault(const Constant(false))();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_tasks_task_type', columns: {#taskTypeId})
@TableIndex(name: 'idx_tasks_country_code', columns: {#countryCode, #code}, unique: true)
class Tasks extends Table {
  IntColumn get id => integer()();
  TextColumn get countryCode => text()();
  TextColumn get code => text()();
  TextColumn get concept => text()();
  IntColumn get taskTypeId => integer().references(TaskTypes, #id)();
  BoolColumn get isUnproductive => boolean().withDefault(const Constant(false))();
  BoolColumn get requiresVehicle => boolean().withDefault(const Constant(false))();
  BoolColumn get requiresImplement => boolean().withDefault(const Constant(false))();
  BoolColumn get requiresFuel => boolean().withDefault(const Constant(false))();
  BoolColumn get isTreatment => boolean().withDefault(const Constant(false))();
  BoolColumn get isExternal => boolean().withDefault(const Constant(false))();
  BoolColumn get generatesDeliveryNote => boolean().withDefault(const Constant(false))();
  BoolColumn get requiresCrew => boolean().withDefault(const Constant(false))();
  BoolColumn get splitByCrews => boolean().withDefault(const Constant(false))();
  BoolColumn get nextCampaign => boolean().withDefault(const Constant(false))();
  BoolColumn get splitByPlots => boolean().withDefault(const Constant(false))();
  BoolColumn get isFillings => boolean().withDefault(const Constant(false))();
  TextColumn get costUnits => text().withDefault(const Constant('[]'))();
  TextColumn get notes => text().nullable()();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_warehouses_project', columns: {#projectId})
class Warehouses extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer().references(Projects, #id)();
  IntColumn get addressId => integer()();
  IntColumn get farmId => integer().nullable()();
  TextColumn get name => text()();
  RealColumn get capacityM2 => real().nullable()();
  TextColumn get address => text().nullable()();
  RealColumn get lat => real().nullable()();
  RealColumn get lng => real().nullable()();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_tanks_project', columns: {#projectId})
class Tanks extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer().references(Projects, #id)();
  IntColumn get addressId => integer()();
  IntColumn get farmId => integer().nullable()();
  TextColumn get name => text()();
  TextColumn get productType => text()();
  RealColumn get capacityLiters => real()();
  RealColumn get currentStockLiters => real().withDefault(const Constant(0.0))();
  RealColumn get averageUnitCost => real().withDefault(const Constant(0.0))();
  TextColumn get address => text().nullable()();
  RealColumn get lat => real().nullable()();
  RealColumn get lng => real().nullable()();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

class PhytosanitaryProducts extends Table {
  IntColumn get id => integer()();
  TextColumn get countryCode => text()();
  TextColumn get officialRegisterNumber => text()();
  TextColumn get commercialName => text()();
  IntColumn get productTypeId => integer().nullable()();
  TextColumn get holder => text().nullable()();
  TextColumn get activeSubstances => text().nullable()();
  TextColumn get formulationType => text().nullable()();
  TextColumn get baseUnit => text()();
  BoolColumn get isOfficial => boolean().withDefault(const Constant(true))();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();
  TextColumn get registrationExpiryDate => text().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}

class FertilizerProducts extends Table {
  IntColumn get id => integer()();
  TextColumn get countryCode => text()();
  BoolColumn get isOfficial => boolean().withDefault(const Constant(false))();
  TextColumn get siexCode => text().nullable()();
  TextColumn get commercialName => text()();
  TextColumn get manufacturer => text().nullable()();
  TextColumn get fertilizerType => text().nullable()();
  TextColumn get physicalState => text().nullable()();
  TextColumn get baseUnit => text()();
  RealColumn get nitrogenPct => real().withDefault(const Constant(0.0))();
  RealColumn get phosphorusPct => real().withDefault(const Constant(0.0))();
  RealColumn get potassiumPct => real().withDefault(const Constant(0.0))();
  RealColumn get organicMatterPct => real().withDefault(const Constant(0.0))();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

class GeneralProducts extends Table {
  IntColumn get id => integer()();
  TextColumn get category => text()();
  TextColumn get code => text().nullable()();
  TextColumn get name => text()();
  TextColumn get brand => text().nullable()();
  TextColumn get baseUnit => text()();
  TextColumn get description => text().nullable()();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}
```

*(Registrar las 12 tablas nuevas en `@DriftDatabase(tables: [...])` en `app_database.dart`, subir `schemaVersion => 3` con su `onUpgrade`, y ejecutar `dart run build_runner build --delete-conflicting-outputs`.)*

---

## 5. Sincronización (`lib/core/sync/context_sync_service.dart`)

- Ampliar `_extractNested()` / `_normalize()` para extraer `farms[].layer_parcel_crops` (y compatibilidad `farms[].parcels`) y `farms[].layer_parcel_irrigations`.
- Ampliar `_commit()` dentro de la transacción Drift para persistir todas las entidades que llegan de `bootstrap` y `delta`:
  1. `Projects` (con `timezone`, `logo`, `active`).
  2. `Campaigns` (`is_active` → `active`).
  3. `Farms`, `CropParcels` (con `farmId`, `cropTypeName`, `varietyName`, `nature`, `system`, `irrigationType`, etc.) y `LayerParcelIrrigations`.
  4. `Suppliers` (con `supplierType`, `commercialName`, `active`).
  5. `JobPositions` y `Workers` (con `subjectId`, `contractType`, `relationshipType`, `positionId`, `isActive`).
  6. `CrewsTable` (upsert por `serverId` / `clientUuid`, respetando registros pendientes locales).
  7. `Assets` (asignados al proyecto + universales `projectId == null`, con `category` y `capacityLiters`) y `ProjectAssetTasks` (`projectId`, `assetId`, `taskId`).
  8. `TaskTypes` y `Tasks` (todos los 13 booleanos incluyendo `isFillings` + `cost_units` + índice único `(countryCode, code)`).
  9. `Warehouses` y `Tanks` (con `address`, `lat`, `lng`).
  10. `PhytosanitaryProducts`, `FertilizerProducts` y `GeneralProducts`.
