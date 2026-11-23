# DTOs y EntitySignals — Módulo de Activos Desacoplado (LaboreBox CMS)

Este documento contiene la especificación formal y el código TypeScript de los **Enums, DTOs y Clases Reactivas Espejo (EntitySignals)** para el **Módulo de Activos y Maquinaria**, totalmente adaptados a la arquitectura desacoplada de la base de datos y la especificación OpenAPI (`swagger_es.yml`).

> [!IMPORTANT]
> **Convención Arquitectónica:** Todos los contratos de datos (entidades principales, sub-objetos, listas ligeras, resúmenes y peticiones de acción) están formalizados exclusivamente como **clases puras** (`class`) que heredan de `BaseDto` y `BaseSignal`, garantizando soporte para prototipos en tiempo de ejecución, `copyFrom()`, `toDto()`, `toPatch()`, `persist()` y `clear()`.

---

## 1. Enums de Dominio y Traducciones (`src/app/dtos/core/enums.ts`)

```typescript
// ================================================================
// ENUMS DE ACTIVOS Y MAQUINARIA (ASSETS)
// ================================================================

export enum AssetNature {
  FIXED = 'FIXED',       // Activo fijo patrimonial (propiedad de Ente Administrativo)
  EVENTUAL = 'EVENTUAL', // Activo temporal / alquilado (propiedad de Proveedor)
}

export const AssetNatureDescription: Record<AssetNature, string> = {
  [AssetNature.FIXED]: 'enums.asset_nature.fixed',
  [AssetNature.EVENTUAL]: 'enums.asset_nature.eventual',
};

export enum AssetActivity {
  PRODUCTION = 'PRODUCTION', // Explotación directa / Labores de campo (PyG: 60x/62x)
  SALES = 'SALES',           // Comercialización / Logística y Ventas (PyG: 70x/71x)
  GENERAL = 'GENERAL',       // Gastos generales / Infraestructura compartida
}

export const AssetActivityDescription: Record<AssetActivity, string> = {
  [AssetActivity.PRODUCTION]: 'enums.asset_activity.production',
  [AssetActivity.SALES]: 'enums.asset_activity.sales',
  [AssetActivity.GENERAL]: 'enums.asset_activity.general',
};

export enum InsurancePaymentFrequency {
  ANNUAL = 'ANNUAL',
  SEMIANNUAL = 'SEMIANNUAL',
  QUARTERLY = 'QUARTERLY',
  MONTHLY = 'MONTHLY',
}

export const InsurancePaymentFrequencyDescription: Record<InsurancePaymentFrequency, string> = {
  [InsurancePaymentFrequency.ANNUAL]: 'enums.insurance_frequency.annual',
  [InsurancePaymentFrequency.SEMIANNUAL]: 'enums.insurance_frequency.semiannual',
  [InsurancePaymentFrequency.QUARTERLY]: 'enums.insurance_frequency.quarterly',
  [InsurancePaymentFrequency.MONTHLY]: 'enums.insurance_frequency.monthly',
};

export enum AmortizationPeriodType {
  ANNUAL = 'ANNUAL',
  MONTHLY = 'MONTHLY',
  CAMPAIGN = 'CAMPAIGN',
  QUARTERLY = 'QUARTERLY',
  CUSTOM = 'CUSTOM',
}

export const AmortizationPeriodTypeDescription: Record<AmortizationPeriodType, string> = {
  [AmortizationPeriodType.ANNUAL]: 'enums.amortization_period.annual',
  [AmortizationPeriodType.MONTHLY]: 'enums.amortization_period.monthly',
  [AmortizationPeriodType.CAMPAIGN]: 'enums.amortization_period.campaign',
  [AmortizationPeriodType.QUARTERLY]: 'enums.amortization_period.quarterly',
  [AmortizationPeriodType.CUSTOM]: 'enums.amortization_period.custom',
};

export enum AmortizationStatus {
  PENDING = 'PENDING',
  POSTED = 'POSTED',
  CANCELLED = 'CANCELLED',
}

export const AmortizationStatusDescription: Record<AmortizationStatus, string> = {
  [AmortizationStatus.PENDING]: 'enums.amortization_status.pending',
  [AmortizationStatus.POSTED]: 'enums.amortization_status.posted',
  [AmortizationStatus.CANCELLED]: 'enums.amortization_status.cancelled',
};
```

---

## 2. Clases: Titular del Activo (`src/app/dtos/assets/asset-subject-info.ts`)

Representa la información resumida del Sujeto titular (`ADMINISTRATIVE_ENTITY` para activos fijos o `PROVIDER` para activos eventuales).

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';

export class AssetSubjectInfo extends BaseDto<AssetSubjectInfo, AssetSubjectInfoSignal> {
  id: number = 0;
  tax_name: string = '';
  tax_code: string = '';
  role: string = '';
  commercial_name?: string | null = null;

  constructor(data?: Partial<AssetSubjectInfo> | AssetSubjectInfoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AssetSubjectInfo> | AssetSubjectInfoSignal): AssetSubjectInfo {
    return new AssetSubjectInfo(data);
  }

  override toSignal(): AssetSubjectInfoSignal {
    return new AssetSubjectInfoSignal(this);
  }
}

export class AssetSubjectInfoSignal extends BaseSignal<AssetSubjectInfo, AssetSubjectInfoSignal> {
  id: WritableSignal<number> = signal(0);
  tax_name: WritableSignal<string> = signal('');
  tax_code: WritableSignal<string> = signal('');
  role: WritableSignal<string> = signal('');
  commercial_name: WritableSignal<string | null | undefined> = signal(null);

  constructor(data?: AssetSubjectInfo | AssetSubjectInfoSignal | Partial<AssetSubjectInfo>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AssetSubjectInfo | AssetSubjectInfoSignal | Partial<AssetSubjectInfo>): AssetSubjectInfoSignal {
    return new AssetSubjectInfoSignal(data);
  }

  override toDto(): AssetSubjectInfo {
    return new AssetSubjectInfo(this);
  }

  override toSignal(): AssetSubjectInfoSignal {
    return new AssetSubjectInfoSignal(this);
  }
}
```

---

## 3. Clases: Pólizas de Seguro (`src/app/dtos/assets/asset-insurance-policy.ts`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { InsurancePaymentFrequency } from '@core/enums';

export class AssetInsurancePolicy extends BaseDto<AssetInsurancePolicy, AssetInsurancePolicySignal> {
  id: number = 0;
  asset_id: number = 0;
  fiscal_year: number = new Date().getFullYear();
  insurance_company: string = '';
  policy_number: string = '';
  start_date: string = '';
  expiration_date: string = '';
  premium_amount: number = 0;
  payment_frequency: InsurancePaymentFrequency = InsurancePaymentFrequency.ANNUAL;
  is_current: boolean = true;
  notes: string | null = null;
  created_at: string = '';
  updated_at: string = '';

  // Atributos computados
  is_expired?: boolean = false;
  days_to_expire?: number = 0;

  constructor(data?: Partial<AssetInsurancePolicy> | AssetInsurancePolicySignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AssetInsurancePolicy> | AssetInsurancePolicySignal): AssetInsurancePolicy {
    return new AssetInsurancePolicy(data);
  }

  override toSignal(): AssetInsurancePolicySignal {
    return new AssetInsurancePolicySignal(this);
  }
}

export class AssetInsurancePolicySignal extends BaseSignal<AssetInsurancePolicy, AssetInsurancePolicySignal> {
  id: WritableSignal<number> = signal(0);
  asset_id: WritableSignal<number> = signal(0);
  fiscal_year: WritableSignal<number> = signal(new Date().getFullYear());
  insurance_company: WritableSignal<string> = signal('');
  policy_number: WritableSignal<string> = signal('');
  start_date: WritableSignal<string> = signal('');
  expiration_date: WritableSignal<string> = signal('');
  premium_amount: WritableSignal<number> = signal(0);
  payment_frequency: WritableSignal<InsurancePaymentFrequency> = signal(InsurancePaymentFrequency.ANNUAL);
  is_current: WritableSignal<boolean> = signal(true);
  notes: WritableSignal<string | null> = signal(null);
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');

  is_expired: WritableSignal<boolean | undefined> = signal(false);
  days_to_expire: WritableSignal<number | undefined> = signal(0);

  constructor(data?: AssetInsurancePolicy | AssetInsurancePolicySignal | Partial<AssetInsurancePolicy>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AssetInsurancePolicy | AssetInsurancePolicySignal | Partial<AssetInsurancePolicy>): AssetInsurancePolicySignal {
    return new AssetInsurancePolicySignal(data);
  }

  override toDto(): AssetInsurancePolicy {
    return new AssetInsurancePolicy(this);
  }

  override toPatch(): Partial<AssetInsurancePolicy> {
    const patch = super.toPatch();
    delete (patch as any).created_at;
    delete (patch as any).updated_at;
    delete (patch as any).is_expired;
    delete (patch as any).days_to_expire;
    return patch;
  }

  override toSignal(): AssetInsurancePolicySignal {
    return new AssetInsurancePolicySignal(this);
  }
}
```

---

## 4. Clases: Cuotas y Amortizaciones (`src/app/dtos/assets/asset-amortization.ts`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { AmortizationPeriodType } from '@core/enums';

export class AssetAmortization extends BaseDto<AssetAmortization, AssetAmortizationSignal> {
  id: number = 0;
  asset_id: number = 0;
  fiscal_year: number = new Date().getFullYear();
  period_type: AmortizationPeriodType = AmortizationPeriodType.ANNUAL;
  period_number: number = 1;
  campaign_id: number | null = null;
  period_start_date: string = '';
  period_end_date: string = '';
  period_depreciation_quota: number = 0;
  operational_absorbed_amount: number = 0;
  idle_capacity_amount: number = 0;
  accumulated_amount: number = 0;
  net_book_value: number = 0;
  is_posted: boolean = false;
  posted_at: string | null = null;
  notes: string | null = null;
  created_at: string = '';
  updated_at: string = '';

  constructor(data?: Partial<AssetAmortization> | AssetAmortizationSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AssetAmortization> | AssetAmortizationSignal): AssetAmortization {
    return new AssetAmortization(data);
  }

  override toSignal(): AssetAmortizationSignal {
    return new AssetAmortizationSignal(this);
  }
}

export class AssetAmortizationSignal extends BaseSignal<AssetAmortization, AssetAmortizationSignal> {
  id: WritableSignal<number> = signal(0);
  asset_id: WritableSignal<number> = signal(0);
  fiscal_year: WritableSignal<number> = signal(new Date().getFullYear());
  period_type: WritableSignal<AmortizationPeriodType> = signal(AmortizationPeriodType.ANNUAL);
  period_number: WritableSignal<number> = signal(1);
  campaign_id: WritableSignal<number | null> = signal(null);
  period_start_date: WritableSignal<string> = signal('');
  period_end_date: WritableSignal<string> = signal('');
  period_depreciation_quota: WritableSignal<number> = signal(0);
  operational_absorbed_amount: WritableSignal<number> = signal(0);
  idle_capacity_amount: WritableSignal<number> = signal(0);
  accumulated_amount: WritableSignal<number> = signal(0);
  net_book_value: WritableSignal<number> = signal(0);
  is_posted: WritableSignal<boolean> = signal(false);
  posted_at: WritableSignal<string | null> = signal(null);
  notes: WritableSignal<string | null> = signal(null);
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');

  constructor(data?: AssetAmortization | AssetAmortizationSignal | Partial<AssetAmortization>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AssetAmortization | AssetAmortizationSignal | Partial<AssetAmortization>): AssetAmortizationSignal {
    return new AssetAmortizationSignal(data);
  }

  override toDto(): AssetAmortization {
    return new AssetAmortization(this);
  }

  override toPatch(): Partial<AssetAmortization> {
    const patch = super.toPatch();
    delete (patch as any).created_at;
    delete (patch as any).updated_at;
    delete (patch as any).posted_at;
    return patch;
  }

  override toSignal(): AssetAmortizationSignal {
    return new AssetAmortizationSignal(this);
  }
}
```

---

## 5. Clases: Detalle y Catálogo Maestro Global de Activo (`src/app/dtos/assets/asset.ts`)

Representa la entidad completa de activo en el catálogo global maestro (`GET /api/assets/{id}` - `AssetDetailDto`). **No contiene `project_id` directo**, sino el historial de proyectos asignados (`assigned_projects`).

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { AssetActivity, AssetNature } from '@core/enums';
import { AssetSubjectInfo, AssetSubjectInfoSignal } from './asset-subject-info';
import { AssetInsurancePolicy, AssetInsurancePolicySignal } from './asset-insurance-policy';
import { AssetAmortization, AssetAmortizationSignal } from './asset-amortization';

export interface AssignedProjectItem {
  project_id: number;
  project_name: string;
  assigned_at: string;
  is_active: boolean;
}

export class Asset extends BaseDto<Asset, AssetSignal> {
  id: number = 0;
  code: string = '';
  name: string = '';
  technical_id: string | null = null;
  activity: AssetActivity = AssetActivity.PRODUCTION;
  nature: AssetNature = AssetNature.FIXED;
  subject_id: number = 0;
  subject: AssetSubjectInfo | null = null;

  // Parámetros contables (solo FIXED):
  start_date: string | null = null;
  end_date: string | null = null;
  amortization_years: number | null = null;
  acquisition_value: number | null = null;
  residual_value: number = 0.00;
  estimated_annual_hours: number = 800;
  hourly_amortization_rate: number | null = null;
  pyg_account: string | null = null;

  // Cálculos contables agregados
  annual_amortization: number | null = null;
  accumulated_amortization: number | null = null;
  net_book_value: number | null = null;
  last_amortization_date: string | null = null;

  notes: string | null = null;
  is_active: boolean = true;
  created_at: string = '';
  updated_at: string = '';

  // Relaciones y agregados
  current_policy: AssetInsurancePolicy | null = null;
  insurance_policies: AssetInsurancePolicy[] = [];
  amortizations: AssetAmortization[] = [];
  assigned_projects: AssignedProjectItem[] = [];

  constructor(data?: Partial<Asset> | AssetSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return {
      subject: AssetSubjectInfo,
      current_policy: AssetInsurancePolicy,
      insurance_policies: [AssetInsurancePolicy],
      amortizations: [AssetAmortization],
    };
  }

  static fromDto(data: Partial<Asset> | AssetSignal): Asset {
    return new Asset(data);
  }

  override toSignal(): AssetSignal {
    return new AssetSignal(this);
  }
}

export class AssetSignal extends BaseSignal<Asset, AssetSignal> {
  id: WritableSignal<number> = signal(0);
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');
  technical_id: WritableSignal<string | null> = signal(null);
  activity: WritableSignal<AssetActivity> = signal(AssetActivity.PRODUCTION);
  nature: WritableSignal<AssetNature> = signal(AssetNature.FIXED);
  subject_id: WritableSignal<number> = signal(0);
  subject: WritableSignal<AssetSubjectInfoSignal | null> = signal(null);

  start_date: WritableSignal<string | null> = signal(null);
  end_date: WritableSignal<string | null> = signal(null);
  amortization_years: WritableSignal<number | null> = signal(null);
  acquisition_value: WritableSignal<number | null> = signal(null);
  residual_value: WritableSignal<number> = signal(0.00);
  estimated_annual_hours: WritableSignal<number> = signal(800);
  hourly_amortization_rate: WritableSignal<number | null> = signal(null);
  pyg_account: WritableSignal<string | null> = signal(null);

  annual_amortization: WritableSignal<number | null> = signal(null);
  accumulated_amortization: WritableSignal<number | null> = signal(null);
  net_book_value: WritableSignal<number | null> = signal(null);
  last_amortization_date: WritableSignal<string | null> = signal(null);

  notes: WritableSignal<string | null> = signal(null);
  is_active: WritableSignal<boolean> = signal(true);
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');

  current_policy: WritableSignal<AssetInsurancePolicySignal | null> = signal(null);
  insurance_policies: WritableSignal<AssetInsurancePolicySignal[]> = signal([]);
  amortizations: WritableSignal<AssetAmortizationSignal[]> = signal([]);
  assigned_projects: WritableSignal<AssignedProjectItem[]> = signal([]);

  constructor(data?: Asset | AssetSignal | Partial<Asset>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return {
      subject: AssetSubjectInfoSignal,
      current_policy: AssetInsurancePolicySignal,
      insurance_policies: [AssetInsurancePolicySignal],
      amortizations: [AssetAmortizationSignal],
    };
  }

  static fromDto(data: Asset | AssetSignal | Partial<Asset>): AssetSignal {
    return new AssetSignal(data);
  }

  override toDto(): Asset {
    return new Asset(this);
  }

  override toPatch(): Partial<Asset> {
    const patch = super.toPatch();
    delete (patch as any).created_at;
    delete (patch as any).updated_at;
    delete (patch as any).subject;
    delete (patch as any).current_policy;
    delete (patch as any).insurance_policies;
    delete (patch as any).amortizations;
    delete (patch as any).assigned_projects;
    delete (patch as any).annual_amortization;
    delete (patch as any).accumulated_amortization;
    delete (patch as any).net_book_value;
    delete (patch as any).last_amortization_date;
    return patch;
  }

  override toSignal(): AssetSignal {
    return new AssetSignal(this);
  }
}
```

---

## 6. Clases: Asignación M:N a Proyecto y DTOs Auxiliares (`src/app/dtos/assets/asset-dtos.ts`)

### 6.1 Item de Lista Global (`AssetListItemDto`)
Utilizado en el catálogo global de flota (`POST /api/assets/list`).

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { AssetActivity, AssetNature, AmortizationPeriodType, InsurancePaymentFrequency } from '@core/enums';
import { AssetSubjectInfo, AssetSubjectInfoSignal } from './asset-subject-info';

export class AssetListItemDto extends BaseDto<AssetListItemDto, AssetListItemDtoSignal> {
  id: number = 0;
  code: string = '';
  name: string = '';
  technical_id: string | null = null;
  activity: AssetActivity = AssetActivity.PRODUCTION;
  nature: AssetNature = AssetNature.FIXED;
  subject: AssetSubjectInfo | null = null;
  is_active: boolean = true;
  assigned_projects_count?: number = 0;

  constructor(data?: Partial<AssetListItemDto> | AssetListItemDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { subject: AssetSubjectInfo };
  }

  static fromDto(data: Partial<AssetListItemDto> | AssetListItemDtoSignal): AssetListItemDto {
    return new AssetListItemDto(data);
  }

  override toSignal(): AssetListItemDtoSignal {
    return new AssetListItemDtoSignal(this);
  }
}

export class AssetListItemDtoSignal extends BaseSignal<AssetListItemDto, AssetListItemDtoSignal> {
  id: WritableSignal<number> = signal(0);
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');
  technical_id: WritableSignal<string | null> = signal(null);
  activity: WritableSignal<AssetActivity> = signal(AssetActivity.PRODUCTION);
  nature: WritableSignal<AssetNature> = signal(AssetNature.FIXED);
  subject: WritableSignal<AssetSubjectInfoSignal | null> = signal(null);
  is_active: WritableSignal<boolean> = signal(true);
  assigned_projects_count: WritableSignal<number | undefined> = signal(0);

  constructor(data?: AssetListItemDto | AssetListItemDtoSignal | Partial<AssetListItemDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { subject: AssetSubjectInfoSignal };
  }

  static fromDto(data: AssetListItemDto | AssetListItemDtoSignal | Partial<AssetListItemDto>): AssetListItemDtoSignal {
    return new AssetListItemDtoSignal(data);
  }

  override toDto(): AssetListItemDto {
    return new AssetListItemDto(this);
  }

  override toSignal(): AssetListItemDtoSignal {
    return new AssetListItemDtoSignal(this);
  }
}
```

---

### 6.2 Item de Activo Asignado a Proyecto (`ProjectAssetListItemDto`)
Utilizado en la pestaña de recursos del proyecto (`POST /api/projects/{projectId}/assets/list`).

```typescript
export class ProjectAssetListItemDto extends BaseDto<ProjectAssetListItemDto, ProjectAssetListItemDtoSignal> {
  id: number = 0; // ID en la tabla intermedia project_assets
  project_id: number = 0;
  asset_id: number = 0;
  is_active: boolean = true;
  assigned_at: string = '';
  unassigned_at: string | null = null;
  notes: string | null = null;
  asset: AssetListItemDto | null = null;

  constructor(data?: Partial<ProjectAssetListItemDto> | ProjectAssetListItemDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { asset: AssetListItemDto };
  }

  static fromDto(data: Partial<ProjectAssetListItemDto> | ProjectAssetListItemDtoSignal): ProjectAssetListItemDto {
    return new ProjectAssetListItemDto(data);
  }

  override toSignal(): ProjectAssetListItemDtoSignal {
    return new ProjectAssetListItemDtoSignal(this);
  }
}

export class ProjectAssetListItemDtoSignal extends BaseSignal<ProjectAssetListItemDto, ProjectAssetListItemDtoSignal> {
  id: WritableSignal<number> = signal(0);
  project_id: WritableSignal<number> = signal(0);
  asset_id: WritableSignal<number> = signal(0);
  is_active: WritableSignal<boolean> = signal(true);
  assigned_at: WritableSignal<string> = signal('');
  unassigned_at: WritableSignal<string | null> = signal(null);
  notes: WritableSignal<string | null> = signal(null);
  asset: WritableSignal<AssetListItemDtoSignal | null> = signal(null);

  constructor(data?: ProjectAssetListItemDto | ProjectAssetListItemDtoSignal | Partial<ProjectAssetListItemDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { asset: AssetListItemDtoSignal };
  }

  static fromDto(data: ProjectAssetListItemDto | ProjectAssetListItemDtoSignal | Partial<ProjectAssetListItemDto>): ProjectAssetListItemDtoSignal {
    return new ProjectAssetListItemDtoSignal(data);
  }

  override toDto(): ProjectAssetListItemDto {
    return new ProjectAssetListItemDto(this);
  }

  override toSignal(): ProjectAssetListItemDtoSignal {
    return new ProjectAssetListItemDtoSignal(this);
  }
}
```

---

### 6.3 Activos Disponibles para Asignar a Proyecto (`AvailableAssetDto`)
Utilizado por el selector/modal de asignación (`GET /api/projects/{projectId}/assets/available-assets`).

```typescript
export class AvailableAssetDto extends BaseDto<AvailableAssetDto, AvailableAssetDtoSignal> {
  id: number = 0;
  code: string = '';
  name: string = '';
  technical_id: string | null = null;
  nature: AssetNature = AssetNature.FIXED;
  activity: AssetActivity = AssetActivity.PRODUCTION;
  owner_id: number = 0;
  owner_name: string = '';
  owner_tax_id: string = '';
  owner_tradename: string | null = null;
  owner_type: 'ADMINISTRATIVE_ENTITY' | 'PROVIDER' = 'ADMINISTRATIVE_ENTITY';

  constructor(data?: Partial<AvailableAssetDto> | AvailableAssetDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AvailableAssetDto> | AvailableAssetDtoSignal): AvailableAssetDto {
    return new AvailableAssetDto(data);
  }

  override toSignal(): AvailableAssetDtoSignal {
    return new AvailableAssetDtoSignal(this);
  }
}

export class AvailableAssetDtoSignal extends BaseSignal<AvailableAssetDto, AvailableAssetDtoSignal> {
  id: WritableSignal<number> = signal(0);
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');
  technical_id: WritableSignal<string | null> = signal(null);
  nature: WritableSignal<AssetNature> = signal(AssetNature.FIXED);
  activity: WritableSignal<AssetActivity> = signal(AssetActivity.PRODUCTION);
  owner_id: WritableSignal<number> = signal(0);
  owner_name: WritableSignal<string> = signal('');
  owner_tax_id: WritableSignal<string> = signal('');
  owner_tradename: WritableSignal<string | null> = signal(null);
  owner_type: WritableSignal<'ADMINISTRATIVE_ENTITY' | 'PROVIDER'> = signal('ADMINISTRATIVE_ENTITY');

  constructor(data?: AvailableAssetDto | AvailableAssetDtoSignal | Partial<AvailableAssetDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AvailableAssetDto | AvailableAssetDtoSignal | Partial<AvailableAssetDto>): AvailableAssetDtoSignal {
    return new AvailableAssetDtoSignal(data);
  }

  override toDto(): AvailableAssetDto {
    return new AvailableAssetDto(this);
  }

  override toSignal(): AvailableAssetDtoSignal {
    return new AvailableAssetDtoSignal(this);
  }
}
```

---

### 6.4 Petición y Respuesta de Asignación a Proyecto

```typescript
export class AssignProjectAssetRequest extends BaseDto<AssignProjectAssetRequest, AssignProjectAssetRequestSignal> {
  asset_id: number = 0;
  is_active: boolean = true;
  assigned_at: string = new Date().toISOString();
  notes: string | null = null;

  constructor(data?: Partial<AssignProjectAssetRequest> | AssignProjectAssetRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AssignProjectAssetRequest> | AssignProjectAssetRequestSignal): AssignProjectAssetRequest {
    return new AssignProjectAssetRequest(data);
  }

  override toSignal(): AssignProjectAssetRequestSignal {
    return new AssignProjectAssetRequestSignal(this);
  }
}

export class AssignProjectAssetRequestSignal extends BaseSignal<AssignProjectAssetRequest, AssignProjectAssetRequestSignal> {
  asset_id: WritableSignal<number> = signal(0);
  is_active: WritableSignal<boolean> = signal(true);
  assigned_at: WritableSignal<string> = signal(new Date().toISOString());
  notes: WritableSignal<string | null> = signal(null);

  constructor(data?: AssignProjectAssetRequest | AssignProjectAssetRequestSignal | Partial<AssignProjectAssetRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AssignProjectAssetRequest | AssignProjectAssetRequestSignal | Partial<AssignProjectAssetRequest>): AssignProjectAssetRequestSignal {
    return new AssignProjectAssetRequestSignal(data);
  }

  override toDto(): AssignProjectAssetRequest {
    return new AssignProjectAssetRequest(this);
  }

  override toSignal(): AssignProjectAssetRequestSignal {
    return new AssignProjectAssetRequestSignal(this);
  }
}

export class AssignProjectAssetResponseDto extends BaseDto<AssignProjectAssetResponseDto, AssignProjectAssetResponseDtoSignal> {
  id: number = 0;
  project_id: number = 0;
  asset_id: number = 0;
  is_active: boolean = true;
  assigned_at: string = '';
  notes: string | null = null;
  created_at: string = '';

  constructor(data?: Partial<AssignProjectAssetResponseDto> | AssignProjectAssetResponseDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AssignProjectAssetResponseDto> | AssignProjectAssetResponseDtoSignal): AssignProjectAssetResponseDto {
    return new AssignProjectAssetResponseDto(data);
  }

  override toSignal(): AssignProjectAssetResponseDtoSignal {
    return new AssignProjectAssetResponseDtoSignal(this);
  }
}

export class AssignProjectAssetResponseDtoSignal extends BaseSignal<AssignProjectAssetResponseDto, AssignProjectAssetResponseDtoSignal> {
  id: WritableSignal<number> = signal(0);
  project_id: WritableSignal<number> = signal(0);
  asset_id: WritableSignal<number> = signal(0);
  is_active: WritableSignal<boolean> = signal(true);
  assigned_at: WritableSignal<string> = signal('');
  notes: WritableSignal<string | null> = signal(null);
  created_at: WritableSignal<string> = signal('');

  constructor(data?: AssignProjectAssetResponseDto | AssignProjectAssetResponseDtoSignal | Partial<AssignProjectAssetResponseDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AssignProjectAssetResponseDto | AssignProjectAssetResponseDtoSignal | Partial<AssignProjectAssetResponseDto>): AssignProjectAssetResponseDtoSignal {
    return new AssignProjectAssetResponseDtoSignal(data);
  }

  override toDto(): AssignProjectAssetResponseDto {
    return new AssignProjectAssetResponseDto(this);
  }

  override toSignal(): AssignProjectAssetResponseDtoSignal {
    return new AssignProjectAssetResponseDtoSignal(this);
  }
}
```

---

### 6.5 Catálogo Simple, Requests de Creación y Edición Global

```typescript
// Selector ligero de activos (AssetSimpleDto)
export class AssetSimpleDto extends BaseDto<AssetSimpleDto, AssetSimpleDtoSignal> {
  id: number = 0;
  code: string = '';
  name: string = '';

  constructor(data?: Partial<AssetSimpleDto> | AssetSimpleDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AssetSimpleDto> | AssetSimpleDtoSignal): AssetSimpleDto {
    return new AssetSimpleDto(data);
  }

  override toSignal(): AssetSimpleDtoSignal {
    return new AssetSimpleDtoSignal(this);
  }
}

export class AssetSimpleDtoSignal extends BaseSignal<AssetSimpleDto, AssetSimpleDtoSignal> {
  id: WritableSignal<number> = signal(0);
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');

  constructor(data?: AssetSimpleDto | AssetSimpleDtoSignal | Partial<AssetSimpleDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AssetSimpleDto | AssetSimpleDtoSignal | Partial<AssetSimpleDto>): AssetSimpleDtoSignal {
    return new AssetSimpleDtoSignal(data);
  }

  override toDto(): AssetSimpleDto {
    return new AssetSimpleDto(this);
  }

  override toSignal(): AssetSimpleDtoSignal {
    return new AssetSimpleDtoSignal(this);
  }
}

// Request de creación de seguro
export class CreateAssetInsurancePolicyRequest extends BaseDto<CreateAssetInsurancePolicyRequest, CreateAssetInsurancePolicyRequestSignal> {
  fiscal_year: number = new Date().getFullYear();
  insurance_company: string = '';
  policy_number: string = '';
  start_date: string = '';
  expiration_date: string = '';
  premium_amount: number = 0;
  payment_frequency: InsurancePaymentFrequency = InsurancePaymentFrequency.ANNUAL;
  notes?: string | null = null;

  constructor(data?: Partial<CreateAssetInsurancePolicyRequest> | CreateAssetInsurancePolicyRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<CreateAssetInsurancePolicyRequest> | CreateAssetInsurancePolicyRequestSignal): CreateAssetInsurancePolicyRequest {
    return new CreateAssetInsurancePolicyRequest(data);
  }

  override toSignal(): CreateAssetInsurancePolicyRequestSignal {
    return new CreateAssetInsurancePolicyRequestSignal(this);
  }
}

export class CreateAssetInsurancePolicyRequestSignal extends BaseSignal<CreateAssetInsurancePolicyRequest, CreateAssetInsurancePolicyRequestSignal> {
  fiscal_year: WritableSignal<number> = signal(new Date().getFullYear());
  insurance_company: WritableSignal<string> = signal('');
  policy_number: WritableSignal<string> = signal('');
  start_date: WritableSignal<string> = signal('');
  expiration_date: WritableSignal<string> = signal('');
  premium_amount: WritableSignal<number> = signal(0);
  payment_frequency: WritableSignal<InsurancePaymentFrequency> = signal(InsurancePaymentFrequency.ANNUAL);
  notes: WritableSignal<string | null | undefined> = signal(null);

  constructor(data?: CreateAssetInsurancePolicyRequest | CreateAssetInsurancePolicyRequestSignal | Partial<CreateAssetInsurancePolicyRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: CreateAssetInsurancePolicyRequest | CreateAssetInsurancePolicyRequestSignal | Partial<CreateAssetInsurancePolicyRequest>): CreateAssetInsurancePolicyRequestSignal {
    return new CreateAssetInsurancePolicyRequestSignal(data);
  }

  override toDto(): CreateAssetInsurancePolicyRequest {
    return new CreateAssetInsurancePolicyRequest(this);
  }

  override toSignal(): CreateAssetInsurancePolicyRequestSignal {
    return new CreateAssetInsurancePolicyRequestSignal(this);
  }
}

// Request de creación de Activo Global
export class CreateAssetRequest extends BaseDto<CreateAssetRequest, CreateAssetRequestSignal> {
  code: string = '';
  name: string = '';
  technical_id?: string | null = null;
  activity: AssetActivity = AssetActivity.PRODUCTION;
  nature: AssetNature = AssetNature.FIXED;
  subject_id: number = 0;
  start_date?: string | null = null;
  end_date?: string | null = null;
  amortization_years?: number | null = null;
  acquisition_value?: number | null = null;
  residual_value?: number | null = 0;
  estimated_annual_hours?: number | null = 800;
  hourly_amortization_rate?: number | null = null;
  pyg_account?: string | null = null;
  notes?: string | null = null;
  initial_policy?: CreateAssetInsurancePolicyRequest | null = null;

  constructor(data?: Partial<CreateAssetRequest> | CreateAssetRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { initial_policy: CreateAssetInsurancePolicyRequest };
  }

  static fromDto(data: Partial<CreateAssetRequest> | CreateAssetRequestSignal): CreateAssetRequest {
    return new CreateAssetRequest(data);
  }

  override toSignal(): CreateAssetRequestSignal {
    return new CreateAssetRequestSignal(this);
  }
}

export class CreateAssetRequestSignal extends BaseSignal<CreateAssetRequest, CreateAssetRequestSignal> {
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');
  technical_id: WritableSignal<string | null | undefined> = signal(null);
  activity: WritableSignal<AssetActivity> = signal(AssetActivity.PRODUCTION);
  nature: WritableSignal<AssetNature> = signal(AssetNature.FIXED);
  subject_id: WritableSignal<number> = signal(0);
  start_date: WritableSignal<string | null | undefined> = signal(null);
  end_date: WritableSignal<string | null | undefined> = signal(null);
  amortization_years: WritableSignal<number | null | undefined> = signal(null);
  acquisition_value: WritableSignal<number | null | undefined> = signal(null);
  residual_value: WritableSignal<number | null | undefined> = signal(0);
  estimated_annual_hours: WritableSignal<number | null | undefined> = signal(800);
  hourly_amortization_rate: WritableSignal<number | null | undefined> = signal(null);
  pyg_account: WritableSignal<string | null | undefined> = signal(null);
  notes: WritableSignal<string | null | undefined> = signal(null);
  initial_policy: WritableSignal<CreateAssetInsurancePolicyRequestSignal | null | undefined> = signal(null);

  constructor(data?: CreateAssetRequest | CreateAssetRequestSignal | Partial<CreateAssetRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { initial_policy: CreateAssetInsurancePolicyRequestSignal };
  }

  static fromDto(data: CreateAssetRequest | CreateAssetRequestSignal | Partial<CreateAssetRequest>): CreateAssetRequestSignal {
    return new CreateAssetRequestSignal(data);
  }

  override toDto(): CreateAssetRequest {
    return new CreateAssetRequest(this);
  }

  override toSignal(): CreateAssetRequestSignal {
    return new CreateAssetRequestSignal(this);
  }
}
```

---

### 6.6 Requests y DTOs del Plan de Amortización

```typescript
export class GenerateAmortizationPlanRequest extends BaseDto<GenerateAmortizationPlanRequest, GenerateAmortizationPlanRequestSignal> {
  acquisition_value: number = 0;
  amortization_years: number = 0;
  start_date: string = '';
  residual_value?: number = 0;
  estimated_annual_hours?: number | null = 800;
  period_type?: AmortizationPeriodType = AmortizationPeriodType.ANNUAL;

  constructor(data?: Partial<GenerateAmortizationPlanRequest> | GenerateAmortizationPlanRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<GenerateAmortizationPlanRequest> | GenerateAmortizationPlanRequestSignal): GenerateAmortizationPlanRequest {
    return new GenerateAmortizationPlanRequest(data);
  }

  override toSignal(): GenerateAmortizationPlanRequestSignal {
    return new GenerateAmortizationPlanRequestSignal(this);
  }
}

export class GenerateAmortizationPlanRequestSignal extends BaseSignal<GenerateAmortizationPlanRequest, GenerateAmortizationPlanRequestSignal> {
  acquisition_value: WritableSignal<number> = signal(0);
  amortization_years: WritableSignal<number> = signal(0);
  start_date: WritableSignal<string> = signal('');
  residual_value: WritableSignal<number | undefined> = signal(0);
  estimated_annual_hours: WritableSignal<number | null | undefined> = signal(800);
  period_type: WritableSignal<AmortizationPeriodType | undefined> = signal(AmortizationPeriodType.ANNUAL);

  constructor(data?: GenerateAmortizationPlanRequest | GenerateAmortizationPlanRequestSignal | Partial<GenerateAmortizationPlanRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: GenerateAmortizationPlanRequest | GenerateAmortizationPlanRequestSignal | Partial<GenerateAmortizationPlanRequest>): GenerateAmortizationPlanRequestSignal {
    return new GenerateAmortizationPlanRequestSignal(data);
  }

  override toDto(): GenerateAmortizationPlanRequest {
    return new GenerateAmortizationPlanRequest(this);
  }

  override toSignal(): GenerateAmortizationPlanRequestSignal {
    return new GenerateAmortizationPlanRequestSignal(this);
  }
}

export class AmortizationPlanItemDto extends BaseDto<AmortizationPlanItemDto, AmortizationPlanItemDtoSignal> {
  fiscal_year: number = 0;
  period_type: AmortizationPeriodType = AmortizationPeriodType.ANNUAL;
  period_number: number = 1;
  period_start_date: string = '';
  period_end_date: string = '';
  period_depreciation_quota: number = 0;
  accumulated_amount: number = 0;
  net_book_value: number = 0;

  constructor(data?: Partial<AmortizationPlanItemDto> | AmortizationPlanItemDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AmortizationPlanItemDto> | AmortizationPlanItemDtoSignal): AmortizationPlanItemDto {
    return new AmortizationPlanItemDto(data);
  }

  override toSignal(): AmortizationPlanItemDtoSignal {
    return new AmortizationPlanItemDtoSignal(this);
  }
}

export class AmortizationPlanItemDtoSignal extends BaseSignal<AmortizationPlanItemDto, AmortizationPlanItemDtoSignal> {
  fiscal_year: WritableSignal<number> = signal(0);
  period_type: WritableSignal<AmortizationPeriodType> = signal(AmortizationPeriodType.ANNUAL);
  period_number: WritableSignal<number> = signal(1);
  period_start_date: WritableSignal<string> = signal('');
  period_end_date: WritableSignal<string> = signal('');
  period_depreciation_quota: WritableSignal<number> = signal(0);
  accumulated_amount: WritableSignal<number> = signal(0);
  net_book_value: WritableSignal<number> = signal(0);

  constructor(data?: AmortizationPlanItemDto | AmortizationPlanItemDtoSignal | Partial<AmortizationPlanItemDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AmortizationPlanItemDto | AmortizationPlanItemDtoSignal | Partial<AmortizationPlanItemDto>): AmortizationPlanItemDtoSignal {
    return new AmortizationPlanItemDtoSignal(data);
  }

  override toDto(): AmortizationPlanItemDto {
    return new AmortizationPlanItemDto(this);
  }

  override toSignal(): AmortizationPlanItemDtoSignal {
    return new AmortizationPlanItemDtoSignal(this);
  }
}

export class AmortizationPlanResponse extends BaseDto<AmortizationPlanResponse, AmortizationPlanResponseSignal> {
  total_periods: number = 0;
  total_depreciation: number = 0;
  hourly_amortization_rate: number = 0;
  plan: AmortizationPlanItemDto[] = [];

  constructor(data?: Partial<AmortizationPlanResponse> | AmortizationPlanResponseSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { plan: [AmortizationPlanItemDto] };
  }

  static fromDto(data: Partial<AmortizationPlanResponse> | AmortizationPlanResponseSignal): AmortizationPlanResponse {
    return new AmortizationPlanResponse(data);
  }

  override toSignal(): AmortizationPlanResponseSignal {
    return new AmortizationPlanResponseSignal(this);
  }
}

export class AmortizationPlanResponseSignal extends BaseSignal<AmortizationPlanResponse, AmortizationPlanResponseSignal> {
  total_periods: WritableSignal<number> = signal(0);
  total_depreciation: WritableSignal<number> = signal(0);
  hourly_amortization_rate: WritableSignal<number> = signal(0);
  plan: WritableSignal<AmortizationPlanItemDtoSignal[]> = signal([]);

  constructor(data?: AmortizationPlanResponse | AmortizationPlanResponseSignal | Partial<AmortizationPlanResponse>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return { plan: [AmortizationPlanItemDtoSignal] };
  }

  static fromDto(data: AmortizationPlanResponse | AmortizationPlanResponseSignal | Partial<AmortizationPlanResponse>): AmortizationPlanResponseSignal {
    return new AmortizationPlanResponseSignal(data);
  }

  override toDto(): AmortizationPlanResponse {
    return new AmortizationPlanResponse(this);
  }

  override toSignal(): AmortizationPlanResponseSignal {
    return new AmortizationPlanResponseSignal(this);
  }
}

// Resumen del Proyecto
export class ProjectAmortizationSummaryDto extends BaseDto<ProjectAmortizationSummaryDto, ProjectAmortizationSummaryDtoSignal> {
  project_id: number = 0;
  fiscal_year: number = new Date().getFullYear();
  total_assets_count: number = 0;
  total_depreciation_quota: number = 0;
  total_operational_absorbed: number = 0;
  total_idle_capacity: number = 0;
  total_accumulated_depreciation: number = 0;
  total_net_book_value: number = 0;

  constructor(data?: Partial<ProjectAmortizationSummaryDto> | ProjectAmortizationSummaryDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectAmortizationSummaryDto> | ProjectAmortizationSummaryDtoSignal): ProjectAmortizationSummaryDto {
    return new ProjectAmortizationSummaryDto(data);
  }

  override toSignal(): ProjectAmortizationSummaryDtoSignal {
    return new ProjectAmortizationSummaryDtoSignal(this);
  }
}

export class ProjectAmortizationSummaryDtoSignal extends BaseSignal<ProjectAmortizationSummaryDto, ProjectAmortizationSummaryDtoSignal> {
  project_id: WritableSignal<number> = signal(0);
  fiscal_year: WritableSignal<number> = signal(new Date().getFullYear());
  total_assets_count: WritableSignal<number> = signal(0);
  total_depreciation_quota: WritableSignal<number> = signal(0);
  total_operational_absorbed: WritableSignal<number> = signal(0);
  total_idle_capacity: WritableSignal<number> = signal(0);
  total_accumulated_depreciation: WritableSignal<number> = signal(0);
  total_net_book_value: WritableSignal<number> = signal(0);

  constructor(data?: ProjectAmortizationSummaryDto | ProjectAmortizationSummaryDtoSignal | Partial<ProjectAmortizationSummaryDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectAmortizationSummaryDto | ProjectAmortizationSummaryDtoSignal | Partial<ProjectAmortizationSummaryDto>): ProjectAmortizationSummaryDtoSignal {
    return new ProjectAmortizationSummaryDtoSignal(data);
  }

  override toDto(): ProjectAmortizationSummaryDto {
    return new ProjectAmortizationSummaryDto(this);
  }

  override toSignal(): ProjectAmortizationSummaryDtoSignal {
    return new ProjectAmortizationSummaryDtoSignal(this);
  }
}
```
