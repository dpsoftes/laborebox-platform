# DTOs y EntitySignals — Proveedores en Proyecto (LaboreBox CMS)

Este documento contiene la propuesta técnica completa y el código fuente de los **DTOs y Clases Reactivas Espejo (EntitySignals)** para el submódulo de **Proveedores en Proyecto y Catálogo Histórico de Tarifas** en LaboreBox CMS.

> [!IMPORTANT]
> **Convención Arquitectónica:** Todos los contratos de datos (entidades principales, sub-objetos, listas de candidatos, selectores de tareas y peticiones de acción) están formalizados exclusivamente como **clases puras** (`class`) que heredan de `BaseDto` y `BaseSignal`.

---

## 1. Clases: `ProviderSubjectContactInfo` (`src/app/dtos/projects/provider-subject-contact-info.ts`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';

export class ProviderSubjectContactInfo extends BaseDto<ProviderSubjectContactInfo, ProviderSubjectContactInfoSignal> {
  name: string = '';
  tradename: string = '';
  tax_id: string = '';
  email: string = '';
  phone: string = '';

  constructor(data?: Partial<ProviderSubjectContactInfo> | ProviderSubjectContactInfoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProviderSubjectContactInfo> | ProviderSubjectContactInfoSignal): ProviderSubjectContactInfo {
    return new ProviderSubjectContactInfo(data);
  }

  override toSignal(): ProviderSubjectContactInfoSignal {
    return new ProviderSubjectContactInfoSignal(this);
  }
}

export class ProviderSubjectContactInfoSignal extends BaseSignal<ProviderSubjectContactInfo, ProviderSubjectContactInfoSignal> {
  name: WritableSignal<string> = signal('');
  tradename: WritableSignal<string> = signal('');
  tax_id: WritableSignal<string> = signal('');
  email: WritableSignal<string> = signal('');
  phone: WritableSignal<string> = signal('');

  constructor(data?: ProviderSubjectContactInfo | ProviderSubjectContactInfoSignal | Partial<ProviderSubjectContactInfo>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProviderSubjectContactInfo | ProviderSubjectContactInfoSignal | Partial<ProviderSubjectContactInfo>): ProviderSubjectContactInfoSignal {
    return new ProviderSubjectContactInfoSignal(data);
  }

  override toDto(): ProviderSubjectContactInfo {
    return new ProviderSubjectContactInfo(this);
  }

  override toSignal(): ProviderSubjectContactInfoSignal {
    return new ProviderSubjectContactInfoSignal(this);
  }
}
```

---

## 2. Clases: `ProjectProviderRate` (`src/app/dtos/projects/project-provider-rate.ts`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { CostUnit } from '@core/enums';

export class ProjectProviderRate extends BaseDto<ProjectProviderRate, ProjectProviderRateSignal> {
  id: number = 0;
  project_provider_id: number = 0;
  task_id: number = 0;
  task_code: string = '';
  task_name: string = '';
  start_date: string = '';
  end_date: string | null = null;
  prices: Partial<Record<CostUnit, number>> = {};
  is_current: boolean = true;
  created_at: string = '';
  updated_at: string = '';

  constructor(data?: Partial<ProjectProviderRate> | ProjectProviderRateSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectProviderRate> | ProjectProviderRateSignal): ProjectProviderRate {
    return new ProjectProviderRate(data);
  }

  override toSignal(): ProjectProviderRateSignal {
    return new ProjectProviderRateSignal(this);
  }
}

export class ProjectProviderRateSignal extends BaseSignal<ProjectProviderRate, ProjectProviderRateSignal> {
  id: WritableSignal<number> = signal(0);
  project_provider_id: WritableSignal<number> = signal(0);
  task_id: WritableSignal<number> = signal(0);
  task_code: WritableSignal<string> = signal('');
  task_name: WritableSignal<string> = signal('');
  start_date: WritableSignal<string> = signal('');
  end_date: WritableSignal<string | null> = signal(null);
  prices: WritableSignal<Partial<Record<CostUnit, number>>> = signal({});
  is_current: WritableSignal<boolean> = signal(true);
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');

  constructor(data?: ProjectProviderRate | ProjectProviderRateSignal | Partial<ProjectProviderRate>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectProviderRate | ProjectProviderRateSignal | Partial<ProjectProviderRate>): ProjectProviderRateSignal {
    return new ProjectProviderRateSignal(data);
  }

  override toDto(): ProjectProviderRate {
    return new ProjectProviderRate(this);
  }

  override toPatch(): Partial<ProjectProviderRate> {
    const patch = super.toPatch();
    delete (patch as any).created_at;
    delete (patch as any).updated_at;
    delete (patch as any).task_code;
    delete (patch as any).task_name;
    delete (patch as any).is_current;
    return patch;
  }

  override toSignal(): ProjectProviderRateSignal {
    return new ProjectProviderRateSignal(this);
  }
}
```

---

## 3. Clases: `ProjectProvider` (`src/app/dtos/projects/project-provider.ts`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { ProviderRelationType } from '@core/enums';
import { ProviderSubjectContactInfo, ProviderSubjectContactInfoSignal } from './provider-subject-contact-info';
import { ProjectProviderRate, ProjectProviderRateSignal } from './project-provider-rate';

export class ProjectProvider extends BaseDto<ProjectProvider, ProjectProviderSignal> {
  id: number = 0;
  project_id: number = 0;
  subject_id: number = 0;
  name: string = '';
  tradename: string | null = null;
  tax_id: string = '';
  supplier_type: ProviderRelationType | string = ProviderRelationType.ETT;
  is_active: boolean = true;
  assigned_at: string = '';
  rates_count: number = 0;
  created_at: string = '';
  updated_at: string = '';

  // Objetos anidados:
  subject_info: ProviderSubjectContactInfo | null = null;
  rates: ProjectProviderRate[] = [];

  protected override get _mappings(): Record<string, any> {
    return {
      subject_info: ProviderSubjectContactInfo,
      rates: [ProjectProviderRate],
    };
  }

  constructor(data?: Partial<ProjectProvider> | ProjectProviderSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectProvider> | ProjectProviderSignal): ProjectProvider {
    return new ProjectProvider(data);
  }

  override toSignal(): ProjectProviderSignal {
    return new ProjectProviderSignal(this);
  }
}

export class ProjectProviderSignal extends BaseSignal<ProjectProvider, ProjectProviderSignal> {
  id: WritableSignal<number> = signal(0);
  project_id: WritableSignal<number> = signal(0);
  subject_id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  tradename: WritableSignal<string | null> = signal(null);
  tax_id: WritableSignal<string> = signal('');
  supplier_type: WritableSignal<ProviderRelationType | string> = signal(ProviderRelationType.ETT);
  is_active: WritableSignal<boolean> = signal(true);
  assigned_at: WritableSignal<string> = signal('');
  rates_count: WritableSignal<number> = signal(0);
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');

  subject_info: WritableSignal<ProviderSubjectContactInfoSignal | null> = signal(null);
  rates: WritableSignal<ProjectProviderRateSignal[]> = signal([]);

  protected override get _mappings(): Record<string, any> {
    return {
      subject_info: ProviderSubjectContactInfoSignal,
      rates: [ProjectProviderRateSignal],
    };
  }

  constructor(data?: ProjectProvider | ProjectProviderSignal | Partial<ProjectProvider>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectProvider | ProjectProviderSignal | Partial<ProjectProvider>): ProjectProviderSignal {
    return new ProjectProviderSignal(data);
  }

  override toDto(): ProjectProvider {
    return new ProjectProvider(this);
  }

  override toPatch(): Partial<ProjectProvider> {
    const patch = super.toPatch();
    delete (patch as any).created_at;
    delete (patch as any).updated_at;
    delete (patch as any).subject_info;
    delete (patch as any).rates;
    delete (patch as any).rates_count;
    delete (patch as any).name;
    delete (patch as any).tradename;
    delete (patch as any).tax_id;
    return patch;
  }

  override toSignal(): ProjectProviderSignal {
    return new ProjectProviderSignal(this);
  }
}
```

---

## 4. Clases Auxiliares: Selectores, Candidatos y Requests (`src/app/dtos/projects/project-provider-dtos.ts`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { CostUnit } from '@core/enums';

// ---------------------------------------------------------------------------
// 4.1 Sujetos con rol PROVIDER Disponibles para Vinculación
// ---------------------------------------------------------------------------
export class AvailableProviderSubjectDto extends BaseDto<AvailableProviderSubjectDto, AvailableProviderSubjectDtoSignal> {
  id: number = 0;
  name: string = '';
  tradename: string = '';
  tax_id: string = '';
  supplier_type: string = '';

  constructor(data?: Partial<AvailableProviderSubjectDto> | AvailableProviderSubjectDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AvailableProviderSubjectDto> | AvailableProviderSubjectDtoSignal): AvailableProviderSubjectDto {
    return new AvailableProviderSubjectDto(data);
  }

  override toSignal(): AvailableProviderSubjectDtoSignal {
    return new AvailableProviderSubjectDtoSignal(this);
  }
}

export class AvailableProviderSubjectDtoSignal extends BaseSignal<AvailableProviderSubjectDto, AvailableProviderSubjectDtoSignal> {
  id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  tradename: WritableSignal<string> = signal('');
  tax_id: WritableSignal<string> = signal('');
  supplier_type: WritableSignal<string> = signal('');

  constructor(data?: AvailableProviderSubjectDto | AvailableProviderSubjectDtoSignal | Partial<AvailableProviderSubjectDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AvailableProviderSubjectDto | AvailableProviderSubjectDtoSignal | Partial<AvailableProviderSubjectDto>): AvailableProviderSubjectDtoSignal {
    return new AvailableProviderSubjectDtoSignal(data);
  }

  override toDto(): AvailableProviderSubjectDto {
    return new AvailableProviderSubjectDto(this);
  }

  override toSignal(): AvailableProviderSubjectDtoSignal {
    return new AvailableProviderSubjectDtoSignal(this);
  }
}

// ---------------------------------------------------------------------------
// 4.2 Tarea con Unidades de Coste (withCosts=true)
// ---------------------------------------------------------------------------
export class TaskWithCostsDto extends BaseDto<TaskWithCostsDto, TaskWithCostsDtoSignal> {
  id: number = 0;
  name: string = '';
  code: string = '';
  type: string = '';
  cost_units: CostUnit[] = [];

  constructor(data?: Partial<TaskWithCostsDto> | TaskWithCostsDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<TaskWithCostsDto> | TaskWithCostsDtoSignal): TaskWithCostsDto {
    return new TaskWithCostsDto(data);
  }

  override toSignal(): TaskWithCostsDtoSignal {
    return new TaskWithCostsDtoSignal(this);
  }
}

export class TaskWithCostsDtoSignal extends BaseSignal<TaskWithCostsDto, TaskWithCostsDtoSignal> {
  id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  code: WritableSignal<string> = signal('');
  type: WritableSignal<string> = signal('');
  cost_units: WritableSignal<CostUnit[]> = signal([]);

  constructor(data?: TaskWithCostsDto | TaskWithCostsDtoSignal | Partial<TaskWithCostsDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: TaskWithCostsDto | TaskWithCostsDtoSignal | Partial<TaskWithCostsDto>): TaskWithCostsDtoSignal {
    return new TaskWithCostsDtoSignal(data);
  }

  override toDto(): TaskWithCostsDto {
    return new TaskWithCostsDto(this);
  }

  override toSignal(): TaskWithCostsDtoSignal {
    return new TaskWithCostsDtoSignal(this);
  }
}

// ---------------------------------------------------------------------------
// 4.3 Petición de Vinculación de Proveedor
// ---------------------------------------------------------------------------
export class ProjectProviderCreateRequest extends BaseDto<ProjectProviderCreateRequest, ProjectProviderCreateRequestSignal> {
  subject_id: number = 0;
  is_active: boolean = true;
  assigned_at: string = '';

  constructor(data?: Partial<ProjectProviderCreateRequest> | ProjectProviderCreateRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectProviderCreateRequest> | ProjectProviderCreateRequestSignal): ProjectProviderCreateRequest {
    return new ProjectProviderCreateRequest(data);
  }

  override toSignal(): ProjectProviderCreateRequestSignal {
    return new ProjectProviderCreateRequestSignal(this);
  }
}

export class ProjectProviderCreateRequestSignal extends BaseSignal<ProjectProviderCreateRequest, ProjectProviderCreateRequestSignal> {
  subject_id: WritableSignal<number> = signal(0);
  is_active: WritableSignal<boolean> = signal(true);
  assigned_at: WritableSignal<string> = signal('');

  constructor(data?: ProjectProviderCreateRequest | ProjectProviderCreateRequestSignal | Partial<ProjectProviderCreateRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectProviderCreateRequest | ProjectProviderCreateRequestSignal | Partial<ProjectProviderCreateRequest>): ProjectProviderCreateRequestSignal {
    return new ProjectProviderCreateRequestSignal(data);
  }

  override toDto(): ProjectProviderCreateRequest {
    return new ProjectProviderCreateRequest(this);
  }

  override toSignal(): ProjectProviderCreateRequestSignal {
    return new ProjectProviderCreateRequestSignal(this);
  }
}

// ---------------------------------------------------------------------------
// 4.4 Petición de Creación de Tarifa
// ---------------------------------------------------------------------------
export class ProjectProviderRateCreateRequest extends BaseDto<ProjectProviderRateCreateRequest, ProjectProviderRateCreateRequestSignal> {
  task_id: number = 0;
  start_date: string = '';
  end_date: string | null = null;
  prices: Partial<Record<CostUnit, number>> = {};

  constructor(data?: Partial<ProjectProviderRateCreateRequest> | ProjectProviderRateCreateRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectProviderRateCreateRequest> | ProjectProviderRateCreateRequestSignal): ProjectProviderRateCreateRequest {
    return new ProjectProviderRateCreateRequest(data);
  }

  override toSignal(): ProjectProviderRateCreateRequestSignal {
    return new ProjectProviderRateCreateRequestSignal(this);
  }
}

export class ProjectProviderRateCreateRequestSignal extends BaseSignal<ProjectProviderRateCreateRequest, ProjectProviderRateCreateRequestSignal> {
  task_id: WritableSignal<number> = signal(0);
  start_date: WritableSignal<string> = signal('');
  end_date: WritableSignal<string | null> = signal(null);
  prices: WritableSignal<Partial<Record<CostUnit, number>>> = signal({});

  constructor(data?: ProjectProviderRateCreateRequest | ProjectProviderRateCreateRequestSignal | Partial<ProjectProviderRateCreateRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectProviderRateCreateRequest | ProjectProviderRateCreateRequestSignal | Partial<ProjectProviderRateCreateRequest>): ProjectProviderRateCreateRequestSignal {
    return new ProjectProviderRateCreateRequestSignal(data);
  }

  override toDto(): ProjectProviderRateCreateRequest {
    return new ProjectProviderRateCreateRequest(this);
  }

  override toSignal(): ProjectProviderRateCreateRequestSignal {
    return new ProjectProviderRateCreateRequestSignal(this);
  }
}

// ---------------------------------------------------------------------------
// 4.5 Petición de Actualización de Tarifa
// ---------------------------------------------------------------------------
export class ProjectProviderRateUpdateRequest extends BaseDto<ProjectProviderRateUpdateRequest, ProjectProviderRateUpdateRequestSignal> {
  start_date: string = '';
  end_date: string | null = null;
  prices: Partial<Record<CostUnit, number>> = {};

  constructor(data?: Partial<ProjectProviderRateUpdateRequest> | ProjectProviderRateUpdateRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectProviderRateUpdateRequest> | ProjectProviderRateUpdateRequestSignal): ProjectProviderRateUpdateRequest {
    return new ProjectProviderRateUpdateRequest(data);
  }

  override toSignal(): ProjectProviderRateUpdateRequestSignal {
    return new ProjectProviderRateUpdateRequestSignal(this);
  }
}

export class ProjectProviderRateUpdateRequestSignal extends BaseSignal<ProjectProviderRateUpdateRequest, ProjectProviderRateUpdateRequestSignal> {
  start_date: WritableSignal<string> = signal('');
  end_date: WritableSignal<string | null> = signal(null);
  prices: WritableSignal<Partial<Record<CostUnit, number>>> = signal({});

  constructor(data?: ProjectProviderRateUpdateRequest | ProjectProviderRateUpdateRequestSignal | Partial<ProjectProviderRateUpdateRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectProviderRateUpdateRequest | ProjectProviderRateUpdateRequestSignal | Partial<ProjectProviderRateUpdateRequest>): ProjectProviderRateUpdateRequestSignal {
    return new ProjectProviderRateUpdateRequestSignal(data);
  }

  override toDto(): ProjectProviderRateUpdateRequest {
    return new ProjectProviderRateUpdateRequest(this);
  }

  override toSignal(): ProjectProviderRateUpdateRequestSignal {
    return new ProjectProviderRateUpdateRequestSignal(this);
  }
}
```
