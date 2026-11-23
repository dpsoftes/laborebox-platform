# Fase 1: Especificación Funcional y Técnica de DTOs, EntitySignals y Stores

**Proyecto**: LaboreBox CMS / CRM (Angular 21)  
**Módulo**: Proyectos y Campañas  
**Fecha**: 15 de Agosto de 2026  
**Ubicación**: `documentation/proyectos_campañas/fase1_dtos_signals_store.md`  

---

## 1. Introducción y Análisis de Dominio

### 1.1 Objetivo de la Fase 1
Esta fase establece la base formal del modelo de datos y la arquitectura de gestión de estado para el desacoplamiento estricto entre **Proyectos** y **Campañas**.

- **Proyecto (`Project`)**: Representa la entidad organizativa de alto nivel (cliente, ubicación geográfica principal, datos de contacto). Un Proyecto NO contiene capas agronómicas directas (fincas, cultivos, riego).
- **Campaña (`Campaign`)**: Representa el ciclo productivo/agronómico acotado en el tiempo (ej. "Campaña Olivar 2025/2026"). Toda la información operativa de terreno (**Fincas**, **Parcelas SIGPAC**, **Capa de Cultivo** y **Sectores de Riego**) pertenece de forma exclusiva a una Campaña.

---

## 2. Auditoría e Integración de Endpoints (Swagger vs Backend `api_2026`)

Basado en el análisis de `documentation/swagger.yml` y el informe de auditoría `documentation/proyectos_campañas/investigacion_refactor_proyectos_campanas.md`, se definen los siguientes contratos HTTP que soportan nuestros DTOs y Stores:

### 2.1 Endpoints de Proyectos (`ProjectsStore`)
| Método | Endpoint Backend | Descripción | DTO / Respuesta |
|---|---|---|---|
| `POST` | `/api/projects/list` | Listado paginado y filtrado de proyectos | `Project[]` + Totales |
| `POST` | `/api/projects` | Crear nuevo proyecto | `Project` |
| `GET` | `/api/projects/{id}` | Obtener detalle completo de un proyecto | `Project` |
| `PATCH` | `/api/projects/{id}` | Actualización parcial del proyecto | `Project` |
| `DELETE` | `/api/projects/{id}` | Eliminar proyecto por ID | `boolean` |

### 2.2 Endpoints de Campañas y Sub-recursos (`CampaignsStore`)
| Método | Endpoint Backend | Descripción | DTO / Respuesta |
|---|---|---|---|
| `POST` | `/api/projects/{projectId}/campaigns/list` | Listado paginado de campañas del proyecto | `Campaign[]` |
| `GET` | `/api/projects/{projectId}/campaigns/simple-list` | Desplegable simplificado de campañas | `{ id: number, name: string }[]` |
| `GET` | `/api/projects/{projectId}/campaign-bases` | Autocompletado de bases de campaña | `string[]` |
| `POST` | `/api/campaigns` | Crear entidad campaña raíz | `Campaign` |
| `GET` | `/api/campaigns/{id}` | Obtener detalle completo de campaña | `Campaign` |
| `PATCH` | `/api/campaigns/{id}` | Editar campaña | `Campaign` |
| `DELETE` | `/api/campaigns/{id}` | Eliminar campaña | `boolean` |
| `POST` | `/api/campaigns/{campaignId}/farms` | Crear finca asociada a una campaña | `Farm` |
| `GET` | `/api/campaigns/{campaignId}/farms` | Listar fincas de una campaña | `Farm[]` |
| `POST` | `/api/sigpac-plots` | Crear/registrar parcela SIGPAC | `SigpacPlot` |
| `GET` | `/api/campaigns/{campaignId}/sigpac-plots` | Listar parcelas SIGPAC de la campaña | `SigpacPlot[]` |
| `POST` | `/api/campaigns/{campaignId}/crop-parcels` | Crear parcela de cultivo | `LayerParcelCrop` |
| `PATCH` | `/api/crop-parcels/{id}` | Actualizar parcela de cultivo | `LayerParcelCrop` |
| `PUT` | `/api/campaigns/{campaignId}/crop-parcels/{id}/tasks` | Asignar tareas a parcela de cultivo | `LayerParcelCrop` |
| `POST` | `/api/campaigns/{campaignId}/irrigation-parcels` | Crear sector de riego | `LayerParcelIrrigation` |
| `PATCH` | `/api/irrigation-parcels/{id}` | Actualizar sector de riego | `LayerParcelIrrigation` |
| `PUT` | `/api/campaigns/{campaignId}/irrigation-parcels/{id}/tasks` | Asignar tareas a sector de riego | `LayerParcelIrrigation` |

---

## 3. Especificación Técnica de DTOs y EntitySignals

Todos los DTOs extienden de `BaseDto<T, S>` y sus espejos reactivos extienden de `BaseSignal<T, S>`. Esto garantiza las siguientes capacidades:
- **Dirty Checking**: Generación de objeto parcial mediante `toPatch()` conteniendo únicamente las propiedades modificadas respecto al snapshot inicial fijado con `persist()`.
- **Inmutabilidad & Reactividad**: Uso exclusivo de `WritableSignal<T>` en las propiedades de la clase Signal.
- **Limpieza de strings**: `trim()` automático de valores string al convertir hacia DTO.

### 3.1 Proyecto (`Project` & `ProjectSignal`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { Address, AddressSignal } from '@dtos/shared/address';

export class Project extends BaseDto<Project, ProjectSignal> {
  id: number = 0;
  name: string = '';
  address: Address = new Address();
  is_active: boolean = true;
  created_at: string = '';
  updated_at: string = '';

  constructor(data?: Partial<Project> | ProjectSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<Project> | ProjectSignal): Project {
    return new Project(data);
  }

  override toSignal(): ProjectSignal {
    return new ProjectSignal(this);
  }
}

export class ProjectSignal extends BaseSignal<Project, ProjectSignal> {
  id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  address: AddressSignal = new AddressSignal();
  is_active: WritableSignal<boolean> = signal(true);
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');

  constructor(data?: Project | ProjectSignal | Partial<Project>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Project | ProjectSignal | Partial<Project>): ProjectSignal {
    return new ProjectSignal(data);
  }

  override toDto(): Project {
    return new Project(this);
  }

  override toPatch(): Partial<Project> {
    const patch = super.toPatch();
    delete (patch as any).created_at;
    delete (patch as any).updated_at;
    return patch;
  }

  override toSignal(): ProjectSignal {
    return new ProjectSignal(this);
  }
}
```

### 3.2 Campaña (`Campaign` & `CampaignSignal`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';

export class Campaign extends BaseDto<Campaign, CampaignSignal> {
  id: number = 0;
  project_id: number = 0;
  name: string = '';
  campaign_base: string = '';
  start_date: string = '';
  end_date: string = '';
  is_active: boolean = true;
  created_at: string = '';
  updated_at: string = '';

  constructor(data?: Partial<Campaign> | CampaignSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<Campaign> | CampaignSignal): Campaign {
    return new Campaign(data);
  }

  override toSignal(): CampaignSignal {
    return new CampaignSignal(this);
  }
}

export class CampaignSignal extends BaseSignal<Campaign, CampaignSignal> {
  id: WritableSignal<number> = signal(0);
  project_id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  campaign_base: WritableSignal<string> = signal('');
  start_date: WritableSignal<string> = signal('');
  end_date: WritableSignal<string> = signal('');
  is_active: WritableSignal<boolean> = signal(true);
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');

  constructor(data?: Campaign | CampaignSignal | Partial<Campaign>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Campaign | CampaignSignal | Partial<Campaign>): CampaignSignal {
    return new CampaignSignal(data);
  }

  override toDto(): Campaign {
    return new Campaign(this);
  }

  override toPatch(): Partial<Campaign> {
    const patch = super.toPatch();
    delete (patch as any).created_at;
    delete (patch as any).updated_at;
    return patch;
  }

  override toSignal(): CampaignSignal {
    return new CampaignSignal(this);
  }
}
```

### 3.3 Finca (`Farm` & `FarmSignal`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';

export class Farm extends BaseDto<Farm, FarmSignal> {
  id: number = 0;
  campaign_id: number = 0;
  name: string = '';
  address: string = '';
  created_at: string = '';

  constructor(data?: Partial<Farm> | FarmSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  override toSignal(): FarmSignal {
    return new FarmSignal(this);
  }
}

export class FarmSignal extends BaseSignal<Farm, FarmSignal> {
  id: WritableSignal<number> = signal(0);
  campaign_id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  address: WritableSignal<string> = signal('');
  created_at: WritableSignal<string> = signal('');

  constructor(data?: Farm | FarmSignal | Partial<Farm>) {
    super();
    if (data) this.copyFrom(data);
  }

  override toDto(): Farm {
    return new Farm(this);
  }

  override toSignal(): FarmSignal {
    return new FarmSignal(this);
  }
}
```

### 3.4 Parcela SIGPAC (`SigpacPlot` & `SigpacPlotSignal`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { GeoPolygon, GeoPolygonSignal } from '@dtos/shared/geo-polygon';

export class SigpacPlot extends BaseDto<SigpacPlot, SigpacPlotSignal> {
  id: number = 0;
  farm_id: number = 0;
  code: string = '';
  name: string = '';
  sigpac_type: string = 'ES';
  area_ha: number = 0;
  geometry: GeoPolygon | null = null;
  entity_id: number = 1;
  created_at: string = '';

  constructor(data?: Partial<SigpacPlot> | SigpacPlotSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  override toSignal(): SigpacPlotSignal {
    return new SigpacPlotSignal(this);
  }
}

export class SigpacPlotSignal extends BaseSignal<SigpacPlot, SigpacPlotSignal> {
  id: WritableSignal<number> = signal(0);
  farm_id: WritableSignal<number> = signal(0);
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');
  sigpac_type: WritableSignal<string> = signal('ES');
  area_ha: WritableSignal<number> = signal(0);
  geometry: GeoPolygonSignal = new GeoPolygonSignal();
  entity_id: WritableSignal<number> = signal(1);
  created_at: WritableSignal<string> = signal('');

  constructor(data?: SigpacPlot | SigpacPlotSignal | Partial<SigpacPlot>) {
    super();
    if (data) this.copyFrom(data);
  }

  override toDto(): SigpacPlot {
    return new SigpacPlot(this);
  }

  override toSignal(): SigpacPlotSignal {
    return new SigpacPlotSignal(this);
  }
}
```

### 3.5 Capa de Cultivo (`LayerParcelCrop` & `LayerParcelCropSignal`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { GeoPolygon, GeoPolygonSignal } from '@dtos/shared/geo-polygon';
import { CropSigpacPlotOverlap, CropSigpacPlotOverlapSignal } from './crop-sigpac-plot-overlap';
import { CropNature, CropSystem, IrrigationType } from '@dtos/core/enums';

export class LayerParcelCrop extends BaseDto<LayerParcelCrop, LayerParcelCropSignal> {
  id: number = 0;
  farm_id: number = 0;
  cost_center_name: string = '';
  variety_id: number | null = null;
  area_ha: number = 0;
  nature: CropNature = CropNature.PRODUCTIVE;
  system: CropSystem = CropSystem.INTENSIVE;
  irrigation_type: IrrigationType = IrrigationType.IRRIGATED;
  num_trees: number | null = null;
  planting_framework: string | null = null;
  planting_year: number | null = null;
  geometry: GeoPolygon | null = null;
  sigpac_overlaps: CropSigpacPlotOverlap[] = [];
  task_ids: number[] = [];

  constructor(data?: Partial<LayerParcelCrop> | LayerParcelCropSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  override toSignal(): LayerParcelCropSignal {
    return new LayerParcelCropSignal(this);
  }
}

export class LayerParcelCropSignal extends BaseSignal<LayerParcelCrop, LayerParcelCropSignal> {
  id: WritableSignal<number> = signal(0);
  farm_id: WritableSignal<number> = signal(0);
  cost_center_name: WritableSignal<string> = signal('');
  variety_id: WritableSignal<number | null> = signal(null);
  area_ha: WritableSignal<number> = signal(0);
  nature: WritableSignal<CropNature> = signal(CropNature.PRODUCTIVE);
  system: WritableSignal<CropSystem> = signal(CropSystem.INTENSIVE);
  irrigation_type: WritableSignal<IrrigationType> = signal(IrrigationType.IRRIGATED);
  num_trees: WritableSignal<number | null> = signal(null);
  planting_framework: WritableSignal<string | null> = signal(null);
  planting_year: WritableSignal<number | null> = signal(null);
  geometry: GeoPolygonSignal = new GeoPolygonSignal();
  sigpac_overlaps: WritableSignal<CropSigpacPlotOverlap[]> = signal([]);
  task_ids: WritableSignal<number[]> = signal([]);

  constructor(data?: LayerParcelCrop | LayerParcelCropSignal | Partial<LayerParcelCrop>) {
    super();
    if (data) this.copyFrom(data);
  }

  override toDto(): LayerParcelCrop {
    return new LayerParcelCrop(this);
  }

  override toSignal(): LayerParcelCropSignal {
    return new LayerParcelCropSignal(this);
  }
}
```

### 3.6 Capa de Riego (`LayerParcelIrrigation` & `LayerParcelIrrigationSignal`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { GeoPolygon, GeoPolygonSignal } from '@dtos/shared/geo-polygon';
import { CropSigpacPlotOverlap } from './crop-sigpac-plot-overlap';

export class LayerParcelIrrigation extends BaseDto<LayerParcelIrrigation, LayerParcelIrrigationSignal> {
  id: number = 0;
  farm_id: number = 0;
  name: string = '';
  cost_center_name: string | null = null;
  area_ha: number = 0;
  flow_rate_m3h: number = 0;
  injection_speed: number = 0;
  geometry: GeoPolygon | null = null;
  sigpac_overlaps: CropSigpacPlotOverlap[] = [];
  task_ids: number[] = [];

  constructor(data?: Partial<LayerParcelIrrigation> | LayerParcelIrrigationSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  override toSignal(): LayerParcelIrrigationSignal {
    return new LayerParcelIrrigationSignal(this);
  }
}

export class LayerParcelIrrigationSignal extends BaseSignal<LayerParcelIrrigation, LayerParcelIrrigationSignal> {
  id: WritableSignal<number> = signal(0);
  farm_id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  cost_center_name: WritableSignal<string | null> = signal(null);
  area_ha: WritableSignal<number> = signal(0);
  flow_rate_m3h: WritableSignal<number> = signal(0);
  injection_speed: WritableSignal<number> = signal(0);
  geometry: GeoPolygonSignal = new GeoPolygonSignal();
  sigpac_overlaps: WritableSignal<CropSigpacPlotOverlap[]> = signal([]);
  task_ids: WritableSignal<number[]> = signal([]);

  constructor(data?: LayerParcelIrrigation | LayerParcelIrrigationSignal | Partial<LayerParcelIrrigation>) {
    super();
    if (data) this.copyFrom(data);
  }

  override toDto(): LayerParcelIrrigation {
    return new LayerParcelIrrigation(this);
  }

  override toSignal(): LayerParcelIrrigationSignal {
    return new LayerParcelIrrigationSignal(this);
  }
}
```

---

## 4. Diseño de la Arquitectura de Stores (`@ngrx/signals`)

Se adopta una separación clara entre los stores globales de negocio:

1. **`ProjectsStore`**: Encargado del ciclo de vida del **Proyecto Raíz** (CRUD y búsqueda paginada). No administra campañas ni fincas en su estado interno.
2. **`CampaignsStore`**: Encargado de administrar las **Campañas** y el **Editor de Campañas** (buffer reactivo, persistencia temporal en IndexedDB y mapeo relacional de IDs temporales a IDs definitivos generados por el Backend).

### 4.1 `ProjectsStore` (Estado y Firma)

```typescript
export interface ProjectsState {
  projectsList: Project[];
  totalProjects: number;
  selectedProject: Project | null;
  wizardProject: Project;
  isLoading: boolean;
}

export const ProjectsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, api = inject(ApiService)) => ({
    async loadProjects(event: LoadDataEvent): Promise<void> { ... },
    async loadProjectById(id: number): Promise<void> { ... },
    async saveWizardProjectBase(projectDto: Project): Promise<boolean> { ... },
    async deleteProject(id: number): Promise<boolean> { ... }
  })),
  withDevtools('ProjectsStore')
);
```

### 4.2 `CampaignsStore` (Estado, Persistencia IndexedDB y Envío Transaccional)

```typescript
export interface CampaignsState {
  campaignsList: Campaign[];
  totalCampaigns: number;
  selectedCampaign: Campaign | null;
  editorCampaign: Campaign;
  editorFarms: Farm[];
  editorSigpacPlots: SigpacPlot[];
  editorCropParcels: LayerParcelCrop[];
  editorIrrigationParcels: LayerParcelIrrigation[];
  availableTasks: { id: number; concept: string }[];
  campaignBases: string[];
  isLoading: boolean;
}

export interface CampaignEditorBuffer {
  campaign: Campaign;
  farms: Farm[];
  sigpacPlots: SigpacPlot[];
  cropParcels: LayerParcelCrop[];
  irrigationParcels: LayerParcelIrrigation[];
}
```

#### Estrategia del Mapeo Relacional de IDs Temporales (`submitCampaignEditor`)

Cuando el usuario crea fincas o parcelas en el Editor de Campañas antes de guardar en el servidor:
1. Se asignan IDs negativos temporales (ej. `-(Date.now())`).
2. Al pulsar **Guardar Campaña**:
   - `createCampaign` envía la campaña raíz al backend y recibe el `campaignId` real.
   - Para cada finca temporal, se hace `POST /api/campaigns/{campaignId}/farms`, registrando en una tabla `farmIdMap: Map<number, number>` el mapeo `id_temporal -> id_real`.
   - Para cada parcela SIGPAC, se reemplaza el `farm_id` por el ID real recuperado del mapa y se hace `POST /api/sigpac-plots`, guardando el `sigpacIdMap`.
   - Para cada parcela de cultivo y riego, se reemplazan los `farm_id` y los `sigpac_plot_id` en la lista de solapamientos (`sigpac_overlaps`) y se envían a sus respectivos endpoints.
3. Finalmente, se limpia el buffer en IndexedDB mediante `storage.remove('LABOREBOX_CAMPAIGN_EDITOR')`.

---

## 5. Matriz de Trazabilidad DTO <-> Endpoint <-> Store

| Entidad / DTO | Endpoint Swagger | Método del Store | Almacenamiento Persistente |
|---|---|---|---|
| `Project` | `POST /api/projects/list`, `POST /api/projects`, `PATCH /api/projects/{id}` | `ProjectsStore.loadProjects()`, `saveWizardProjectBase()` | Base de datos Backend / IndexedDB |
| `Campaign` | `POST /api/projects/{projectId}/campaigns/list`, `POST /api/campaigns`, `PATCH /api/campaigns/{id}` | `CampaignsStore.loadCampaigns()`, `createCampaign()`, `updateCampaign()` | Base de datos Backend |
| `Farm` | `POST /api/campaigns/{campaignId}/farms`, `GET /api/campaigns/{campaignId}/farms` | `CampaignsStore.addEditorFarm()`, `submitCampaignEditor()` | IndexedDB (`LABOREBOX_CAMPAIGN_EDITOR`) |
| `SigpacPlot` | `POST /api/sigpac-plots`, `GET /api/campaigns/{campaignId}/sigpac-plots` | `CampaignsStore.setEditorSigpacPlots()`, `submitCampaignEditor()` | IndexedDB (`LABOREBOX_CAMPAIGN_EDITOR`) |
| `LayerParcelCrop` | `POST /api/campaigns/{campaignId}/crop-parcels`, `PUT /api/campaigns/{campaignId}/crop-parcels/{id}/tasks` | `CampaignsStore.setEditorCropParcels()`, `setCropParcelTasks()` | IndexedDB (`LABOREBOX_CAMPAIGN_EDITOR`) |
| `LayerParcelIrrigation` | `POST /api/campaigns/{campaignId}/irrigation-parcels`, `PUT /api/campaigns/{campaignId}/irrigation-parcels/{id}/tasks` | `CampaignsStore.setEditorIrrigationParcels()`, `setIrrigationParcelTasks()` | IndexedDB (`LABOREBOX_CAMPAIGN_EDITOR`) |

---

## 6. Conclusión de la Fase 1

La especificación técnica de la **Fase 1** concluye con el diseño riguroso de los contratos de datos y la gestión de estado. Los DTOs y EntitySignals están 100% alineados con las normas del proyecto (Angular 21, Signals, `@ngrx/signals`, `BaseDto`, `BaseSignal`, `StorageService`).

Queda documentado el diseño sin haber realizado modificaciones en el código fuente de la aplicación en esta etapa.
