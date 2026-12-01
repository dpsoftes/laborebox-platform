# Fase 4.1: Datos Maestros — Enums, DTOs, Tablas Drift y `ContextSyncService`

**Objetivo:** Alinear los enums, DTOs inmutables (con `fromJson` 1:1 frente a `swagger_es.yml`), las tablas Drift SQLite (respetando las columnas ya existentes en `master_tables.dart` y `crews_tables.dart` de Fases 1–3bis y añadiendo solo las columnas/tablas nuevas en `schemaVersion => 7`) y `ContextSyncService` / `ContextSyncStore` para persistir todo lo entregado por `POST /api/app/sync/bootstrap` y `GET /api/app/sync/delta`.

> **Referencia de contrato:** [`swagger_es.yml`](../../contratos/swagger_es.yml) · [`database_schema.dbml`](../../contratos/database_schema.dbml) · [`clickup-publish.md`](../../backend/tasks/clickup-publish.md)
> **Siguiente paso:** [Fase 4.2: `MasterCubit` y Adaptación de Vistas](fase_04_2_master_cubit_y_vistas.md)

---

## 1. Endpoints de Sincronización (Única Fuente de Verdad)

- `POST /api/app/sync/bootstrap` (`{ "project_id": <int>, "campaign_id": <int?> }`) — Carga inicial completa de datos maestros del proyecto y catálogos globales (`project_id = null`).
- `GET /api/app/sync/delta?project_id=<int>&since_id=<int>` — Sincronización incremental (`changes.<entidad>.{upsert, delete_ids}`).
- `GET /api/app/sync/catalogs` — Consulta auxiliar de catálogos globales si se requiere refresco puntual.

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

enum AssetCategory {
  vehicle('VEHICLE'),
  implement('IMPLEMENT'),
  other('OTHER');

  final String apiValue;
  const AssetCategory(this.apiValue);
  static AssetCategory fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? vehicle;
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
  gasoil('GASOIL'),
  water('WATER'),
  fertilizerLiquid('FERTILIZER_LIQUID'),
  phytosanitaryMix('PHYTOSANITARY_MIX'),
  otherBulk('OTHER_BULK');

  final String apiValue;
  const TankProductType(this.apiValue);
  static TankProductType fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull ?? otherBulk;
}
```

---

## 3. DTOs Inmutables (`lib/core/models/master/`)

> Convención del proyecto (`lib/core/models/auth/`, `crews/`, `sync/`, `master/`): **1 clase DTO por archivo**, ordenados por dominio (Estructura de Proyecto/Campo → RRHH → Activos → Tareas → Almacenes/Productos) y exportados en el barrel `master_models.dart`.

### 3.1 `lib/core/models/master/project_dto.dart`

```dart
class ProjectDto {
  final int id;
  final String name;
  final String timezone;
  final String? logo;
  final bool isActive;

  const ProjectDto({
    required this.id,
    required this.name,
    this.timezone = 'Europe/Madrid',
    this.logo,
    this.isActive = true,
  });

  factory ProjectDto.fromJson(Map<String, dynamic> json) => ProjectDto(
        id: json['id'] as int,
        name: json['name'] as String,
        timezone: json['timezone'] as String? ?? 'Europe/Madrid',
        logo: json['logo'] as String?,
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.2 `lib/core/models/master/campaign_dto.dart`

```dart
class CampaignDto {
  final int id;
  final int projectId;
  final String name;
  final String campaignBase;
  final DateTime startDate;
  final DateTime endDate;
  final bool isActive;

  const CampaignDto({
    required this.id,
    required this.projectId,
    required this.name,
    required this.campaignBase,
    required this.startDate,
    required this.endDate,
    this.isActive = true,
  });

  factory CampaignDto.fromJson(Map<String, dynamic> json) => CampaignDto(
        id: json['id'] as int,
        projectId: json['project_id'] as int,
        name: json['name'] as String,
        campaignBase: json['campaign_base'] as String,
        startDate: DateTime.parse(json['start_date'] as String),
        endDate: DateTime.parse(json['end_date'] as String),
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.3 `lib/core/models/master/crop_parcel_dto.dart`

```dart
class CropParcelDto {
  final int id;
  final int farmId;
  final String costCenterName;
  final String? sigpacCode;
  final double? areaHa;
  final String? cropTypeName;
  final int? varietyId;
  final String? varietyName;
  final String nature;
  final String system;
  final String irrigationType;
  final int? numTrees;
  final String? plantingFramework;
  final int? plantingYear;
  final String geometry;

  const CropParcelDto({
    required this.id,
    required this.farmId,
    required this.costCenterName,
    this.sigpacCode,
    this.areaHa,
    this.cropTypeName,
    this.varietyId,
    this.varietyName,
    this.nature = 'PRODUCTIVE',
    this.system = 'INTENSIVE',
    this.irrigationType = 'IRRIGATED',
    this.numTrees,
    this.plantingFramework,
    this.plantingYear,
    required this.geometry,
  });

  factory CropParcelDto.fromJson(Map<String, dynamic> json) => CropParcelDto(
        id: json['id'] as int,
        farmId: json['farm_id'] as int,
        costCenterName: json['cost_center_name'] as String? ?? '',
        sigpacCode: json['sigpac_code'] as String?,
        areaHa: (json['area_ha'] as num?)?.toDouble(),
        cropTypeName: json['crop_type_name'] as String?,
        varietyId: json['variety_id'] as int?,
        varietyName: json['variety_name'] as String?,
        nature: json['nature'] as String? ?? 'PRODUCTIVE',
        system: json['system'] as String? ?? 'INTENSIVE',
        irrigationType: json['irrigation_type'] as String? ?? 'IRRIGATED',
        numTrees: json['num_trees'] as int?,
        plantingFramework: json['planting_framework'] as String?,
        plantingYear: json['planting_year'] as int?,
        geometry: json['geometry'] as String? ?? '',
      );
}
```

### 3.4 `lib/core/models/master/layer_parcel_crop_overlap_dto.dart`

```dart
class LayerParcelCropOverlapDto {
  final int layerParcelCropId;
  final double overlapAreaHa;
  final double percentage;

  const LayerParcelCropOverlapDto({
    required this.layerParcelCropId,
    required this.overlapAreaHa,
    required this.percentage,
  });

  factory LayerParcelCropOverlapDto.fromJson(Map<String, dynamic> json) =>
      LayerParcelCropOverlapDto(
        layerParcelCropId: json['layer_parcel_crop_id'] as int,
        overlapAreaHa: (json['overlap_area_ha'] as num).toDouble(),
        percentage: (json['percentage'] as num).toDouble(),
      );
}
```

### 3.5 `lib/core/models/master/layer_parcel_irrigation_dto.dart`

```dart
import 'layer_parcel_crop_overlap_dto.dart';

class LayerParcelIrrigationDto {
  final int id;
  final int farmId;
  final String name;
  final String? costCenterName;
  final double? areaHa;
  final double? flowRateM3h;
  final double? injectionSpeed;
  final String geometry;
  final List<LayerParcelCropOverlapDto> cropOverlaps;

  const LayerParcelIrrigationDto({
    required this.id,
    required this.farmId,
    required this.name,
    this.costCenterName,
    this.areaHa,
    this.flowRateM3h,
    this.injectionSpeed,
    required this.geometry,
    this.cropOverlaps = const [],
  });

  factory LayerParcelIrrigationDto.fromJson(Map<String, dynamic> json) =>
      LayerParcelIrrigationDto(
        id: json['id'] as int,
        farmId: json['farm_id'] as int,
        name: json['name'] as String,
        costCenterName: json['cost_center_name'] as String?,
        areaHa: (json['area_ha'] as num?)?.toDouble(),
        flowRateM3h: (json['flow_rate_m3h'] as num?)?.toDouble(),
        injectionSpeed: (json['injection_speed'] as num?)?.toDouble(),
        geometry: json['geometry'] as String? ?? '',
        cropOverlaps: (json['crop_overlaps'] as List<dynamic>? ?? const [])
            .map((e) => LayerParcelCropOverlapDto.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}
```

### 3.6 `lib/core/models/master/farm_dto.dart`

```dart
import 'crop_parcel_dto.dart';
import 'layer_parcel_irrigation_dto.dart';

class FarmDto {
  final int id;
  final int campaignId;
  final String name;
  final String? address;
  final List<CropParcelDto> layerParcelCrops;
  final List<LayerParcelIrrigationDto> layerParcelIrrigations;

  const FarmDto({
    required this.id,
    required this.campaignId,
    required this.name,
    this.address,
    this.layerParcelCrops = const [],
    this.layerParcelIrrigations = const [],
  });

  factory FarmDto.fromJson(Map<String, dynamic> json) => FarmDto(
        id: json['id'] as int,
        campaignId: json['campaign_id'] as int,
        name: json['name'] as String,
        address: json['address'] as String?,
        layerParcelCrops: (json['layer_parcel_crops'] as List<dynamic>? ?? const [])
            .map((e) => CropParcelDto.fromJson(e as Map<String, dynamic>))
            .toList(),
        layerParcelIrrigations:
            (json['layer_parcel_irrigations'] as List<dynamic>? ?? const [])
                .map((e) => LayerParcelIrrigationDto.fromJson(e as Map<String, dynamic>))
                .toList(),
      );
}
```

### 3.7 `lib/core/models/master/supplier_dto.dart`

```dart
import 'master_enums.dart';

class SupplierDto {
  final int id;
  final String taxName;
  final String? commercialName;
  final String taxCode;
  final SupplierType? supplierType;
  final bool isActive;

  const SupplierDto({
    required this.id,
    required this.taxName,
    this.commercialName,
    required this.taxCode,
    this.supplierType,
    this.isActive = true,
  });

  factory SupplierDto.fromJson(Map<String, dynamic> json) => SupplierDto(
        id: json['id'] as int,
        taxName: json['tax_name'] as String,
        commercialName: json['commercial_name'] as String?,
        taxCode: json['tax_code'] as String,
        supplierType: SupplierType.fromApi(json['supplier_type'] as String?),
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.8 `lib/core/models/master/job_position_dto.dart`

```dart
import 'master_enums.dart';

class JobPositionDto {
  final int id;
  final String cnoCode;
  final String jobTitle;
  final int contributionGroup;
  final String professionalCategory;
  final bool requiresPhytosanitaryLicense;
  final SocialSecurityRegime socialSecurityRegime;
  final bool isActive;

  const JobPositionDto({
    required this.id,
    required this.cnoCode,
    required this.jobTitle,
    required this.contributionGroup,
    required this.professionalCategory,
    this.requiresPhytosanitaryLicense = false,
    this.socialSecurityRegime = SocialSecurityRegime.seta,
    this.isActive = true,
  });

  factory JobPositionDto.fromJson(Map<String, dynamic> json) => JobPositionDto(
        id: json['id'] as int,
        cnoCode: json['cno_code'] as String,
        jobTitle: json['job_title'] as String,
        contributionGroup: json['contribution_group'] as int,
        professionalCategory: json['professional_category'] as String,
        requiresPhytosanitaryLicense:
            json['requires_phytosanitary_license'] as bool? ?? false,
        socialSecurityRegime:
            SocialSecurityRegime.fromApi(json['social_security_regime'] as String?),
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.9 `lib/core/models/master/worker_dto.dart`

```dart
import 'master_enums.dart';

class WorkerDto {
  final int id;
  final int subjectId;
  final int entitySubjectId;
  final int? projectId;
  final int? providerSubjectId;
  final int? positionId;
  final int? layerParcelCropId;
  final ContractType? contractType;
  final ProviderRelationType? relationshipType;
  final String taxName;
  final String taxCode;
  final String? avatarUrl;
  final String? positionName;
  final String? supplierName;
  final DateTime startDate;
  final DateTime? terminationDate;
  final bool isActive;

  const WorkerDto({
    required this.id,
    required this.subjectId,
    required this.entitySubjectId,
    this.projectId,
    this.providerSubjectId,
    this.positionId,
    this.layerParcelCropId,
    this.contractType,
    this.relationshipType,
    required this.taxName,
    required this.taxCode,
    this.avatarUrl,
    this.positionName,
    this.supplierName,
    required this.startDate,
    this.terminationDate,
    this.isActive = true,
  });

  factory WorkerDto.fromJson(Map<String, dynamic> json) => WorkerDto(
        id: json['id'] as int,
        subjectId: json['subject_id'] as int,
        entitySubjectId: json['entity_subject_id'] as int,
        projectId: json['project_id'] as int?,
        providerSubjectId: json['provider_subject_id'] as int?,
        positionId: json['position_id'] as int?,
        layerParcelCropId: json['layer_parcel_crop_id'] as int?,
        contractType: ContractType.fromApi(json['contract_type'] as String?),
        relationshipType:
            ProviderRelationType.fromApi(json['relationship_type'] as String?),
        taxName: json['tax_name'] as String,
        taxCode: json['tax_code'] as String,
        avatarUrl: json['avatar_url'] as String?,
        positionName: json['position_name'] as String?,
        supplierName: json['supplier_name'] as String?,
        startDate: DateTime.parse(json['start_date'] as String),
        terminationDate: json['termination_date'] != null
            ? DateTime.parse(json['termination_date'] as String)
            : null,
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.10 `lib/core/models/master/asset_dto.dart`

```dart
import 'master_enums.dart';

class AssetDto {
  final int id;
  final int? projectId;
  final int subjectId;
  final String code;
  final String name;
  final String? technicalId;
  final AssetActivity activity;
  final AssetNature nature;
  final AssetCategory category;
  final double? capacityLiters;
  final List<int> taskIds;
  final bool isActive;

  const AssetDto({
    required this.id,
    this.projectId,
    required this.subjectId,
    required this.code,
    required this.name,
    this.technicalId,
    this.activity = AssetActivity.production,
    this.nature = AssetNature.fixed,
    this.category = AssetCategory.vehicle,
    this.capacityLiters,
    this.taskIds = const [],
    this.isActive = true,
  });

  factory AssetDto.fromJson(Map<String, dynamic> json) => AssetDto(
        id: json['id'] as int,
        projectId: json['project_id'] as int?,
        subjectId: json['subject_id'] as int,
        code: json['code'] as String,
        name: json['name'] as String,
        technicalId: json['technical_id'] as String?,
        activity: AssetActivity.fromApi(json['activity'] as String?),
        nature: AssetNature.fromApi(json['nature'] as String?),
        category: AssetCategory.fromApi(json['category'] as String?),
        capacityLiters: (json['capacity_liters'] as num?)?.toDouble(),
        taskIds: (json['task_ids'] as List<dynamic>? ?? const [])
            .map((e) => e as int)
            .toList(),
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.11 `lib/core/models/master/task_type_dto.dart`

```dart
class TaskTypeDto {
  final int id;
  final String countryCode;
  final String name;
  final bool isHarvest;
  final bool isPruning;
  final bool isAccounting;
  final bool isActive;

  const TaskTypeDto({
    required this.id,
    required this.countryCode,
    required this.name,
    this.isHarvest = false,
    this.isPruning = false,
    this.isAccounting = false,
    this.isActive = true,
  });

  factory TaskTypeDto.fromJson(Map<String, dynamic> json) => TaskTypeDto(
        id: json['id'] as int,
        countryCode: json['country_code'] as String,
        name: json['name'] as String,
        isHarvest: json['is_harvest'] as bool? ?? false,
        isPruning: json['is_pruning'] as bool? ?? false,
        isAccounting: json['is_accounting'] as bool? ?? false,
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.12 `lib/core/models/master/task_dto.dart`

```dart
import 'master_enums.dart';

class TaskDto {
  final int id;
  final String countryCode;
  final String code;
  final String concept;
  final int taskTypeId;
  final bool isUnproductive;
  final bool requiresVehicle;
  final bool requiresImplement;
  final bool requiresFuel;
  final bool isTreatment;
  final bool isExternal;
  final bool generatesDeliveryNote;
  final bool requiresCrew;
  final bool splitByCrews;
  final bool nextCampaign;
  final bool splitByPlots;
  final bool isFillings;
  final List<CostUnit> costUnits;
  final String? notes;
  final bool isActive;

  const TaskDto({
    required this.id,
    required this.countryCode,
    required this.code,
    required this.concept,
    required this.taskTypeId,
    this.isUnproductive = false,
    this.requiresVehicle = false,
    this.requiresImplement = false,
    this.requiresFuel = false,
    this.isTreatment = false,
    this.isExternal = false,
    this.generatesDeliveryNote = false,
    this.requiresCrew = false,
    this.splitByCrews = false,
    this.nextCampaign = false,
    this.splitByPlots = false,
    this.isFillings = false,
    this.costUnits = const [],
    this.notes,
    this.isActive = true,
  });

  factory TaskDto.fromJson(Map<String, dynamic> json) => TaskDto(
        id: json['id'] as int,
        countryCode: json['country_code'] as String,
        code: json['code'] as String,
        concept: json['concept'] as String,
        taskTypeId: json['task_type_id'] as int,
        isUnproductive: json['is_unproductive'] as bool? ?? false,
        requiresVehicle: json['requires_vehicle'] as bool? ?? false,
        requiresImplement: json['requires_implement'] as bool? ?? false,
        requiresFuel: json['requires_fuel'] as bool? ?? false,
        isTreatment: json['is_treatment'] as bool? ?? false,
        isExternal: json['is_external'] as bool? ?? false,
        generatesDeliveryNote: json['generates_delivery_note'] as bool? ?? false,
        requiresCrew: json['requires_crew'] as bool? ?? false,
        splitByCrews: json['split_by_crews'] as bool? ?? false,
        nextCampaign: json['next_campaign'] as bool? ?? false,
        splitByPlots: json['split_by_plots'] as bool? ?? false,
        isFillings: json['is_fillings'] as bool? ?? false,
        costUnits: (json['cost_units'] as List<dynamic>? ?? const [])
            .map((e) => CostUnit.fromApi(e as String?))
            .whereType<CostUnit>()
            .toList(),
        notes: json['notes'] as String?,
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.13 `lib/core/models/master/warehouse_dto.dart`

```dart
class WarehouseDto {
  final int id;
  final int projectId;
  final int addressId;
  final int? farmId;
  final String name;
  final double? capacityM2;
  final String? address;
  final double? lat;
  final double? lng;
  final bool isActive;

  const WarehouseDto({
    required this.id,
    required this.projectId,
    required this.addressId,
    this.farmId,
    required this.name,
    this.capacityM2,
    this.address,
    this.lat,
    this.lng,
    this.isActive = true,
  });

  factory WarehouseDto.fromJson(Map<String, dynamic> json) => WarehouseDto(
        id: json['id'] as int,
        projectId: json['project_id'] as int,
        addressId: json['address_id'] as int,
        farmId: json['farm_id'] as int?,
        name: json['name'] as String,
        capacityM2: (json['capacity_m2'] as num?)?.toDouble(),
        address: json['address'] as String?,
        lat: (json['lat'] as num?)?.toDouble(),
        lng: (json['lng'] as num?)?.toDouble(),
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.14 `lib/core/models/master/tank_dto.dart`

```dart
import 'master_enums.dart';

class TankDto {
  final int id;
  final int projectId;
  final int addressId;
  final int? farmId;
  final String name;
  final TankProductType productType;
  final double capacityLiters;
  final double currentStockLiters;
  final double averageUnitCost;
  final String? address;
  final double? lat;
  final double? lng;
  final bool isActive;

  const TankDto({
    required this.id,
    required this.projectId,
    required this.addressId,
    this.farmId,
    required this.name,
    required this.productType,
    required this.capacityLiters,
    this.currentStockLiters = 0.0,
    this.averageUnitCost = 0.0,
    this.address,
    this.lat,
    this.lng,
    this.isActive = true,
  });

  factory TankDto.fromJson(Map<String, dynamic> json) => TankDto(
        id: json['id'] as int,
        projectId: json['project_id'] as int,
        addressId: json['address_id'] as int,
        farmId: json['farm_id'] as int?,
        name: json['name'] as String,
        productType: TankProductType.fromApi(json['product_type'] as String?),
        capacityLiters: (json['capacity_liters'] as num).toDouble(),
        currentStockLiters: (json['current_stock_liters'] as num?)?.toDouble() ?? 0.0,
        averageUnitCost: (json['average_unit_cost'] as num?)?.toDouble() ?? 0.0,
        address: json['address'] as String?,
        lat: (json['lat'] as num?)?.toDouble(),
        lng: (json['lng'] as num?)?.toDouble(),
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.15 `lib/core/models/master/phytosanitary_product_dto.dart`

```dart
class PhytosanitaryProductDto {
  final int id;
  final String countryCode;
  final String officialRegisterNumber;
  final String commercialName;
  final int? productTypeId;
  final String? holder;
  final String? activeSubstances;
  final String? formulationType;
  final String baseUnit;
  final bool isOfficial;
  final bool isActive;
  final String? registrationExpiryDate;

  const PhytosanitaryProductDto({
    required this.id,
    required this.countryCode,
    required this.officialRegisterNumber,
    required this.commercialName,
    this.productTypeId,
    this.holder,
    this.activeSubstances,
    this.formulationType,
    required this.baseUnit,
    this.isOfficial = true,
    this.isActive = true,
    this.registrationExpiryDate,
  });

  factory PhytosanitaryProductDto.fromJson(Map<String, dynamic> json) =>
      PhytosanitaryProductDto(
        id: json['id'] as int,
        countryCode: json['country_code'] as String,
        officialRegisterNumber: json['official_register_number'] as String,
        commercialName: json['commercial_name'] as String,
        productTypeId: json['product_type_id'] as int?,
        holder: json['holder'] as String?,
        activeSubstances: json['active_substances'] as String?,
        formulationType: json['formulation_type'] as String?,
        baseUnit: json['base_unit'] as String,
        isOfficial: json['is_official'] as bool? ?? true,
        isActive: json['is_active'] as bool? ?? true,
        registrationExpiryDate: json['registration_expiry_date'] as String?,
      );
}
```

### 3.16 `lib/core/models/master/fertilizer_product_dto.dart`

```dart
class FertilizerProductDto {
  final int id;
  final String countryCode;
  final bool isOfficial;
  final String? siexCode;
  final String commercialName;
  final String? manufacturer;
  final String? fertilizerType;
  final String? physicalState;
  final String baseUnit;
  final double nitrogenPct;
  final double phosphorusPct;
  final double potassiumPct;
  final double organicMatterPct;
  final bool isActive;

  const FertilizerProductDto({
    required this.id,
    required this.countryCode,
    this.isOfficial = false,
    this.siexCode,
    required this.commercialName,
    this.manufacturer,
    this.fertilizerType,
    this.physicalState,
    required this.baseUnit,
    this.nitrogenPct = 0.0,
    this.phosphorusPct = 0.0,
    this.potassiumPct = 0.0,
    this.organicMatterPct = 0.0,
    this.isActive = true,
  });

  factory FertilizerProductDto.fromJson(Map<String, dynamic> json) =>
      FertilizerProductDto(
        id: json['id'] as int,
        countryCode: json['country_code'] as String,
        isOfficial: json['is_official'] as bool? ?? false,
        siexCode: json['siex_code'] as String?,
        commercialName: json['commercial_name'] as String,
        manufacturer: json['manufacturer'] as String?,
        fertilizerType: json['fertilizer_type'] as String?,
        physicalState: json['physical_state'] as String?,
        baseUnit: json['base_unit'] as String,
        nitrogenPct: (json['nitrogen_pct'] as num?)?.toDouble() ?? 0.0,
        phosphorusPct: (json['phosphorus_pct'] as num?)?.toDouble() ?? 0.0,
        potassiumPct: (json['potassium_pct'] as num?)?.toDouble() ?? 0.0,
        organicMatterPct: (json['organic_matter_pct'] as num?)?.toDouble() ?? 0.0,
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.17 `lib/core/models/master/general_product_dto.dart`

```dart
class GeneralProductDto {
  final int id;
  final String category;
  final String? code;
  final String name;
  final String? brand;
  final String baseUnit;
  final String? description;
  final bool isActive;

  const GeneralProductDto({
    required this.id,
    required this.category,
    this.code,
    required this.name,
    this.brand,
    required this.baseUnit,
    this.description,
    this.isActive = true,
  });

  factory GeneralProductDto.fromJson(Map<String, dynamic> json) =>
      GeneralProductDto(
        id: json['id'] as int,
        category: json['category'] as String,
        code: json['code'] as String?,
        name: json['name'] as String,
        brand: json['brand'] as String?,
        baseUnit: json['base_unit'] as String,
        description: json['description'] as String?,
        isActive: json['is_active'] as bool? ?? true,
      );
}
```

### 3.18 `lib/core/models/master/master_models.dart`

```dart
export 'master_enums.dart';
export 'project_dto.dart';
export 'campaign_dto.dart';
export 'crop_parcel_dto.dart';
export 'layer_parcel_crop_overlap_dto.dart';
export 'layer_parcel_irrigation_dto.dart';
export 'farm_dto.dart';
export 'supplier_dto.dart';
export 'job_position_dto.dart';
export 'worker_dto.dart';
export 'asset_dto.dart';
export 'task_type_dto.dart';
export 'task_dto.dart';
export 'warehouse_dto.dart';
export 'tank_dto.dart';
export 'phytosanitary_product_dto.dart';
export 'fertilizer_product_dto.dart';
export 'general_product_dto.dart';
export '../crews/crew_dto.dart';
```

---

## 4. Tablas Drift (`lib/core/database/tables/master_tables.dart`)

> Se mantienen intactos los nombres de tablas y columnas ya usados en Fases 1–3bis (`Projects`, `Campaigns`, `CropParcels`, `Suppliers`, `Workers`, `CrewsTable`), añadiendo solo las columnas y tablas nuevas para evitar roturas en `CrewsRepository` y `ContextSyncStore`.

### 4.1 Columnas a añadir en tablas existentes

- **`Projects`:** `TextColumn get timezone => text().withDefault(const Constant('Europe/Madrid'))();` y `TextColumn get logo => text().nullable()();`.
- **`CropParcels`:** `IntColumn get farmId => integer().nullable()();`, `IntColumn get varietyId => integer().nullable()();`, `TextColumn get cropTypeName => text().nullable()();`, `TextColumn get varietyName => text().nullable()();`, `TextColumn get nature => text().withDefault(const Constant('PRODUCTIVE'))();`, `TextColumn get system => text().withDefault(const Constant('INTENSIVE'))();`, `TextColumn get irrigationType => text().withDefault(const Constant('IRRIGATED'))();`, `IntColumn get numTrees => integer().nullable()();`, `TextColumn get plantingFramework => text().nullable()();`, `IntColumn get plantingYear => integer().nullable()();`.
- **`Suppliers`:** `TextColumn get commercialName => text().nullable()();`.
- **`Workers`:** `IntColumn get subjectId => integer().withDefault(const Constant(0))();`, `IntColumn get entitySubjectId => integer().nullable()();`, `IntColumn get positionId => integer().nullable()();`, `IntColumn get layerParcelCropId => integer().nullable()();`, `TextColumn get relationshipType => text().nullable()();`, `TextColumn get supplierName => text().nullable()();`, `BoolColumn get isActive => boolean().withDefault(const Constant(true))();` *(e índice `idx_workers_subject`)*.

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

@TableIndex(name: 'idx_lpci_irrigation', columns: {#layerParcelIrrigationId})
class LayerParcelCropIrrigations extends Table {
  IntColumn get layerParcelCropId =>
      integer().references(CropParcels, #id, onDelete: KeyAction.cascade)();
  IntColumn get layerParcelIrrigationId =>
      integer().references(LayerParcelIrrigations, #id, onDelete: KeyAction.cascade)();
  RealColumn get overlapAreaHa => real()();
  RealColumn get percentage => real()();

  @override
  Set<Column> get primaryKey => {layerParcelCropId, layerParcelIrrigationId};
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
  TextColumn get category => text().withDefault(const Constant('VEHICLE'))();
  RealColumn get capacityLiters => real().nullable()();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@TableIndex(name: 'idx_pat_task', columns: {#taskId})
class ProjectAssetTasks extends Table {
  IntColumn get projectId => integer()();
  IntColumn get assetId => integer().references(Assets, #id, onDelete: KeyAction.cascade)();
  IntColumn get taskId => integer().references(Tasks, #id, onDelete: KeyAction.cascade)();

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

### 4.3 Migración en `app_database.dart` (`schemaVersion => 7`)

```dart
// En @DriftDatabase(tables: [...]) añadir las 13 tablas anteriores.
// Subir schemaVersion => 7 (actualmente en 6 tras Fase 3bis).
if (from < 7) {
  await m.addColumn(projects, projects.timezone);
  await m.addColumn(projects, projects.logo);
  await m.addColumn(cropParcels, cropParcels.farmId);
  await m.addColumn(cropParcels, cropParcels.varietyId);
  await m.addColumn(cropParcels, cropParcels.cropTypeName);
  await m.addColumn(cropParcels, cropParcels.varietyName);
  await m.addColumn(cropParcels, cropParcels.nature);
  await m.addColumn(cropParcels, cropParcels.system);
  await m.addColumn(cropParcels, cropParcels.irrigationType);
  await m.addColumn(cropParcels, cropParcels.numTrees);
  await m.addColumn(cropParcels, cropParcels.plantingFramework);
  await m.addColumn(cropParcels, cropParcels.plantingYear);
  await m.addColumn(suppliers, suppliers.commercialName);
  await m.addColumn(workers, workers.subjectId);
  await m.addColumn(workers, workers.entitySubjectId);
  await m.addColumn(workers, workers.positionId);
  await m.addColumn(workers, workers.layerParcelCropId);
  await m.addColumn(workers, workers.relationshipType);
  await m.addColumn(workers, workers.supplierName);
  await m.addColumn(workers, workers.isActive);

  for (final table in [
    farms,
    layerParcelIrrigations,
    layerParcelCropIrrigations,
    jobPositions,
    assets,
    projectAssetTasks,
    taskTypes,
    tasks,
    warehouses,
    tanks,
    phytosanitaryProducts,
    fertilizerProducts,
    generalProducts,
  ]) {
    await m.createTable(table);
  }
}
```

*(Regenerar código Drift con `dart run build_runner build --delete-conflicting-outputs`.)*

---

## 5. Sincronización (`ContextSyncMapper` + `ContextSyncStore`)

- En `lib/core/mappers/context_sync_mapper.dart`:
  - Mapear `SyncSupplierItem` (`tax_name` → `Suppliers.name`, `tax_code` → `Suppliers.taxId`, `is_active` → `Suppliers.active`).
  - Mapear `SyncWorkerItem` (`tax_name` → `Workers.name` y `surname: ''`, `tax_code` → `Workers.nationalId`, `provider_subject_id` → `Workers.supplierId`, `start_date` → `Workers.contractStartDate`, `termination_date` → `Workers.contractEndDate`).
  - Mapear `farms[].layer_parcel_crops[]` (`cost_center_name` → `CropParcels.name`, `area_ha` → `CropParcels.areaHectares`, `geometry` → `CropParcels.geojsonGeometry`, derivando `projectId` desde el proyecto de la campaña padre).
  - Mapear `farms[].layer_parcel_irrigations[]` y sus `crop_overlaps[]` hacia `LayerParcelIrrigations` y `LayerParcelCropIrrigations` (reemplazando los solapes de ese `layerParcelIrrigationId` en cada upsert).
  - Mapear `assets[]` (`SyncAssetItem`) hacia `Assets` y sincronizar `asset.taskIds` en `ProjectAssetTasks` (`projectId = activeProjectId` si `asset.projectId != null`, borrando los antiguos de `(projectId, assetId)` antes de insertar los nuevos).
  - Mapear `task_types[]`, `tasks[]` (incluyendo `isFillings`), `warehouses[]`, `tanks[]`, `phytosanitary_products[]`, `fertilizer_products[]`, `general_products[]` y `crews[]` dentro de la misma transacción Drift en `ContextSyncStore`.
