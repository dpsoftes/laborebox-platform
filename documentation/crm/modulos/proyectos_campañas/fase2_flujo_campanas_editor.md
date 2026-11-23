# Fase 2: Especificación Funcional y Técnica del Flujo Proyecto -> Listado de Campañas -> Editor de Campaña

**Proyecto**: LaboreBox CMS / CRM (Angular 21)  
**Módulo**: Proyectos y Campañas  
**Fecha**: 15 de Agosto de 2026  
**Ubicación**: `documentation/proyectos_campañas/fase2_flujo_campanas_editor.md`  

---

## 1. Resumen Ejecutivo y Objetivos de la Fase 2

El objetivo central de la **Fase 2** es implementar y articular la experiencia de usuario completa para la gestión de Campañas dentro de la Ficha de Proyecto.

### Requisitos Funcionales Clave
1. **Pestaña Campañas en la Ficha de Proyecto**: Al guardar un Proyecto nuevo o al acceder en modo edición (`/projects/:id`), la Ficha de Proyecto (`ProjectDetailComponent`) presenta la pestaña **Campañas**.
2. **Listado Paginado de Campañas**: La pestaña Campañas renderiza la tabla `<app-campaign-list>`. Si el proyecto se acaba de crear, el listado estará vacío; si el proyecto ya tiene campañas registradas, se cargarán desde el backend.
3. **Navegación al Editor de Campaña (`CampaignEditorComponent`)**:
   - El botón **"Nueva Campaña"** o la acción **"Editar"** en una fila desplazan al usuario a una nueva pantalla dedicada que reemplaza la ficha del proyecto (`/projects/:id/campaigns/new` o `/projects/:id/campaigns/:campaignId`).
4. **Visibilidad Progresiva y Dinámica de Pestañas en el Editor**:
   - **Alta (`campaignId === 0` o `new`)**: Únicamente se muestra visible la pestaña **Información General** (`general`). Las pestañas Fincas y SIGPAC, Cultivo y Riego se mantienen deshabilitadas/ocultas hasta que la campaña raíz quede persistida en la base de datos.
   - **Edición (`campaignId > 0`)**: Se habilitan y muestran las pestañas: **Información General**, **Fincas y SIGPAC** (pestaña única para fincas y planos SIGPAC, cuyo comportamiento operativo se definirá en una fase posterior), **Capa Cultivo** y **Capa Riego**.
5. **Alcance Operativo de la Fase 2 y Reutilización de Código**:
   - Se reutiliza directamente la estructura preexistente en `src/app/pages/campaigns/editor/campaign-editor.component.ts` (con su señal `visibleTabs` y gestión de rutas) y `general/campaign-general.component.ts` (con `d-form` y autocompletado de base).
   - Se aprovecha la validación de fechas de `validators/campaign-validators.ts` (`validateDateOrder`).
   - Se desarrolla la pestaña **Información General de la Campaña** (`CampaignGeneralComponent`) con formulario funcional `d-form`, validación de fechas y persistencia en tiempo real.
   - Las pestañas secundarias (Fincas y SIGPAC, Cultivo, Riego) se mantienen preparadas a nivel de componente cascarón sin operativa compleja hasta sus respectivas fases.

---

## 2. Arquitectura de Rutas y Navegación (`projects.routes.ts`)

Las rutas del módulo de proyectos y campañas quedan estructuradas de la siguiente manera:

```typescript
import { Routes } from '@angular/router';
import { AppModule } from '../../dtos/core/enums';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./projects-list/projects-list.component').then(m => m.ProjectsListComponent),
    data: { module: AppModule.PROJECTS }
  },
  {
    path: 'new',
    loadComponent: () => import('./project-wizard/project-wizard.component').then(m => m.ProjectWizardComponent),
    data: { module: AppModule.PROJECTS }
  },
  {
    path: ':id',
    loadComponent: () => import('./project-detail/project-detail.component').then(m => m.ProjectDetailComponent),
    data: { module: AppModule.PROJECTS }
  },
  {
    path: ':id/campaigns/new',
    loadComponent: () => import('../campaigns/editor/campaign-editor.component').then(m => m.CampaignEditorComponent),
    data: { module: AppModule.CAMPAIGNS }
  },
  {
    path: ':id/campaigns/:campaignId',
    loadComponent: () => import('../campaigns/editor/campaign-editor.component').then(m => m.CampaignEditorComponent),
    data: { module: AppModule.CAMPAIGNS }
  }
];
```

---

## 3. DTOs y EntitySignals Involucrados

Esta fase utiliza los DTOs y EntitySignals diseñados en la Fase 1:

- **`Project` & `ProjectSignal`**: Entidad raíz del proyecto (`id`, `name`, `address`, `is_active`).
- **`Campaign` & `CampaignSignal`**: Entidad raíz de la campaña (`id`, `project_id`, `name`, `campaign_base`, `start_date`, `end_date`, `is_active`).

---

## 4. Stores Intervinientes (`ProjectsStore` & `CampaignsStore`)

### 4.1 `ProjectsStore`
Administra el proyecto activo seleccionado (`selectedProject`) y su persistencia.

### 4.2 `CampaignsStore`
Expone los métodos necesarios para la Fase 2:
- `loadCampaigns(projectId: number)`: Carga el listado de campañas del proyecto desde `POST /api/projects/{projectId}/campaigns/list`.
- `loadCampaignBases(projectId: number)`: Obtiene las bases de campaña previas (`GET /api/projects/{projectId}/campaign-bases`).
- `createCampaign(projectId: number, campaign: Campaign)`: Envía `POST /api/campaigns`.
- `updateCampaign(campaign: Campaign)`: Envía `PATCH /api/campaigns/{id}`.
- `setEditorCampaign(campaign: Campaign)`: Sincroniza la campaña en edición en el store.
- `resetEditor()`: Limpia el estado del editor al salir.

---

## 5. Especificación de Componentes UI y Código Fuente

### 5.1 Ficha de Proyecto (`ProjectDetailComponent`)

Consolida la vista del proyecto eliminando las pestañas maquetadas antiguas y dejando únicamente **Ficha General**, **Campañas** y **Recursos / Activos**.

#### `project-detail.component.html`
```html
<div class="page-container">
  <!-- Header -->
  <div class="page-header">
    <div class="header-content">
      <div class="text-group">
        <h1>Ficha de Proyecto: {{ project().name() }}</h1>
      </div>
      <div class="actions-section">
        <dp-button variant="secondary" icon="arrow_back" (onClick)="onBack()">
          Volver
        </dp-button>
        @if (activeTab() === 'ficha') {
          <dp-button variant="primary" icon="save" (onClick)="onSave()">
            {{ lang.translate('APP.SAVE') }}
          </dp-button>
        }
      </div>
    </div>
  </div>

  <!-- Tabs Navigation -->
  <d-tabs [activeTab]="activeTab()" (activeTabChange)="onTabChange($event)">
    <d-tab id="ficha" label="Ficha General" />
    @if (projectId()) {
      <d-tab id="campanas" label="Campañas" />
    }
    <d-tab id="recursos" label="Recursos / Activos" />
  </d-tabs>

  <!-- Tab Content -->
  <div class="page-body card">
    @if (isLoading()) {
      <div class="loading-overlay">
        <span class="material-icons rotating">sync</span>
        Cargando...
      </div>
    } @else {
      @switch (activeTab()) {
        @case ('ficha') {
          <div class="tab-pane">
            <d-form>
              <div class="form-grid">
                <div class="form-section">
                  <h3>Datos Principales</h3>
                  <d-input
                    label="Nombre del Proyecto"
                    type="text"
                    [field]="project().name"
                    [required]="true"
                    id="project-name"
                  />
                </div>

                <div class="form-section">
                  <h3>Localización</h3>
                  <d-input
                    label="Dirección"
                    type="text"
                    [field]="project().address().address"
                    [required]="true"
                    id="project-address-street"
                  />
                  <div class="form-row">
                    <d-input
                      label="Código Postal"
                      type="text"
                      [field]="project().address().postal_code"
                      [required]="true"
                      id="project-address-zip"
                    />
                    <d-input
                      label="Ciudad"
                      type="text"
                      [field]="project().address().city"
                      [required]="true"
                      id="project-address-city"
                    />
                  </div>
                </div>
              </div>
            </d-form>
          </div>
        }

        @case ('campanas') {
          <app-campaign-list />
        }

        @case ('recursos') {
          <div class="tab-pane mock-pane">
            <h3>Recursos Asignados al Proyecto</h3>
            <p>Sección de recursos globales del proyecto.</p>
          </div>
        }
      }
    }
  </div>
</div>
```

#### `project-detail.component.ts`
```typescript
import { Component, inject, signal, OnInit, viewChild, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DpFormComponent } from '@sharedComponents/dp-form/dp-form.component';
import { DpInputComponent } from '@sharedComponents/dp-form/dp-input.component';
import { TabsComponent, TabComponent } from '@sharedComponents/tabs';
import { DpButtonComponent } from '@components/dp-button/dp-button.component';
import { ProjectsStore } from '@store/projects.store';
import { LanguageStore } from '@store/language.store';
import { ProjectSignal } from '@dtos/projects/project';
import { CampaignListComponent } from '../../campaigns/list/campaign-list.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [
    CommonModule,
    DpFormComponent,
    DpInputComponent,
    TabsComponent,
    TabComponent,
    DpButtonComponent,
    CampaignListComponent
  ],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.css'
})
export class ProjectDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(ProjectsStore);
  readonly lang = inject(LanguageStore);

  form = viewChild(DpFormComponent);

  projectId = signal<number | null>(null);
  activeTab = signal<string>('ficha');
  project = signal<ProjectSignal>(new ProjectSignal());
  isLoading = computed(() => this.store.isLoading());

  constructor() {
    effect(() => {
      const selected = this.store.selectedProject();
      if (selected && selected.id === this.projectId()) {
        const pSignal = selected.toSignal();
        pSignal.persist();
        this.project.set(pSignal);
      }
    });
  }

  async ngOnInit(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.projectId.set(id);
      await this.store.loadProjectById(id);
    }
  }

  onTabChange(tabId: string): void {
    this.activeTab.set(tabId);
  }

  async onSave(): Promise<void> {
    const form = this.form();
    if (form && !form.validate()) return;

    const id = this.projectId();
    if (!id) return;

    const success = await this.store.saveWizardProjectBase(this.project().toDto());
    if (success) {
      this.onBack();
    }
  }

  onBack(): void {
    this.router.navigate(['/projects']);
  }
}
```

---

### 5.2 Listado de Campañas (`CampaignListComponent`)

Componente incrustado dentro de la pestaña "Campañas" del proyecto. Utiliza `as-data-table` y `dp-button`.

#### `campaign-list.component.html`
```html
<div class="campaign-list-container">
  <ast-toolbar>
    <ast-toolbar-row>
      <ast-table-search placeholder="Buscar campaña por nombre..." />
      <div class="spacer"></div>
      <dp-button variant="primary" icon="add" (onClick)="onCreate()">
        Nueva Campaña
      </dp-button>
    </ast-toolbar-row>
  </ast-toolbar>

  <ast-data-table [data]="store.campaignsList()" [loading]="store.isLoading()">
    <ast-data-column field="name" header="Nombre de Campaña" sortable />
    <ast-data-column field="campaign_base" header="Base" sortable />
    <ast-data-column field="start_date" header="Fecha Inicio" sortable />
    <ast-data-column field="end_date" header="Fecha Fin" sortable />
    
    <ast-data-column header="Estado">
      <ng-template #cell let-row>
        <span class="badge" [class.badge-active]="row.is_active" [class.badge-inactive]="!row.is_active">
          {{ row.is_active ? 'Activa' : 'Inactiva' }}
        </span>
      </ng-template>
    </ast-data-column>

    <ast-data-column header="Acciones">
      <ng-template #cell let-row>
        <div class="action-buttons">
          <dp-button variant="secondary" icon="edit" (onClick)="onEdit(row)" title="Editar Campaña" />
          <dp-button variant="danger" icon="delete" (onClick)="onDelete(row)" title="Eliminar Campaña" />
        </div>
      </ng-template>
    </ast-data-column>
  </ast-data-table>

  <ast-table-totals [totalRecords]="store.totalCampaigns()" />
</div>
```

#### `campaign-list.component.ts`
```typescript
import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CampaignsStore } from '@store/campaigns.store';
import { LanguageStore } from '@store/language.store';
import { DpDialogService } from '@sharedComponents/dp-dialog/dp-dialog.service';
import {
  AstDataTableComponent,
  AstDataColumnComponent,
  AstToolbarComponent,
  AstToolbarRowComponent,
  AstTableSearchComponent,
  AstTableTotalsComponent,
  LoadDataEvent
} from '@sharedComponents/as-data-table';
import { DpButtonComponent } from '@components/dp-button/dp-button.component';

@Component({
  selector: 'app-campaign-list',
  standalone: true,
  imports: [
    CommonModule,
    AstDataTableComponent,
    AstDataColumnComponent,
    AstToolbarComponent,
    AstToolbarRowComponent,
    AstTableSearchComponent,
    AstTableTotalsComponent,
    DpButtonComponent
  ],
  templateUrl: './campaign-list.component.html',
  styleUrl: './campaign-list.component.css'
})
export class CampaignListComponent implements OnInit {
  readonly store = inject(CampaignsStore);
  readonly lang = inject(LanguageStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialogService = inject(DpDialogService);

  projectId = computed(() => {
    const parentId = this.route.parent?.snapshot.paramMap.get('id');
    const selfId = this.route.snapshot.paramMap.get('id');
    const id = parentId || selfId;
    return id ? Number(id) : 0;
  });

  ngOnInit(): void {
    const pid = this.projectId();
    if (pid > 0) {
      this.store.loadCampaigns(pid);
    }
  }

  onLoadData(event: LoadDataEvent): void {
    const pid = this.projectId();
    if (pid > 0) {
      this.store.loadCampaigns(pid);
    }
  }

  onCreate(): void {
    this.router.navigate(['/projects', this.projectId(), 'campaigns', 'new']);
  }

  onEdit(campaign: any): void {
    this.router.navigate(['/projects', this.projectId(), 'campaigns', campaign.id]);
  }

  onDelete(campaign: any): void {
    const confirmRef = this.dialogService.showConfirm(
      'Eliminar Campaña',
      `¿Está seguro de que desea eliminar la campaña "${campaign.name}"?`,
      'Eliminar',
      'Cancelar'
    );
    confirmRef.onClose$.subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.store.deleteCampaign(campaign.id);
      }
    });
  }
}
```

---

### 5.3 Editor de Campaña (`CampaignEditorComponent`)

Pantalla contenedora del editor con pestañas dinámicas según si se trata de un Alta (`campaignId === 0`) o Edición (`campaignId > 0`).

#### `campaign-editor.component.html`
```html
<div class="page-container">
  <!-- Header -->
  <div class="page-header">
    <div class="header-content">
      <div class="text-group">
        <h1>{{ isEditing() ? 'Editar Campaña: ' + store.editorCampaign().name : 'Nueva Campaña' }}</h1>
      </div>
      <div class="actions-section">
        <dp-button variant="secondary" icon="arrow_back" (onClick)="onBack()">
          Volver al Proyecto
        </dp-button>
        <dp-button variant="primary" icon="save" [loading]="store.isLoading()" (onClick)="onSave()">
          Guardar Campaña
        </dp-button>
      </div>
    </div>
  </div>

  <!-- Tabs Navigation con Visibilidad Dinámica -->
  <d-tabs [activeTab]="activeTab()" (activeTabChange)="onTabChange($event)">
    <d-tab id="general" label="Información General" />
    @if (isEditing()) {
      <d-tab id="farms" label="Fincas y SIGPAC" />
      <d-tab id="crops" label="Capa Cultivo" />
      <d-tab id="irrigation" label="Capa Riego" />
    }
  </d-tabs>

  <!-- Tab Content Body -->
  <div class="page-body card">
    @if (store.isLoading()) {
      <div class="loading-overlay">
        <span class="material-icons rotating">sync</span>
        Guardando campaña...
      </div>
    } @else {
      @switch (activeTab()) {
        @case ('general') {
          <app-campaign-general />
        }
        @case ('farms') {
          <app-campaign-farms />
        }
        @case ('crops') {
          <app-campaign-crops />
        }
        @case ('irrigation') {
          <app-campaign-irrigation />
        }
      }
    }
  </div>
</div>
```

#### `campaign-editor.component.ts`
```typescript
import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CampaignsStore } from '@store/campaigns.store';
import { LanguageStore } from '@store/language.store';
import { TabsComponent, TabComponent } from '@sharedComponents/tabs';
import { DpButtonComponent } from '@components/dp-button/dp-button.component';
import { CampaignGeneralComponent } from './general/campaign-general.component';
import { CampaignFarmsComponent } from './farms/campaign-farms.component';
import { CampaignCropsComponent } from './crops/campaign-crops.component';
import { CampaignIrrigationComponent } from './irrigation/campaign-irrigation.component';
import { Campaign } from '@dtos/projects/campaign';

@Component({
  selector: 'app-campaign-editor',
  standalone: true,
  imports: [
    CommonModule,
    TabsComponent,
    TabComponent,
    DpButtonComponent,
    CampaignGeneralComponent,
    CampaignFarmsComponent,
    CampaignCropsComponent,
    CampaignIrrigationComponent
  ],
  templateUrl: './campaign-editor.component.html',
  styleUrl: './campaign-editor.component.css'
})
export class CampaignEditorComponent implements OnInit {
  readonly store = inject(CampaignsStore);
  readonly lang = inject(LanguageStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  projectId = signal<number>(0);
  campaignId = signal<number>(0);
  activeTab = signal<string>('general');

  isEditing = computed(() => this.campaignId() > 0);

  async ngOnInit(): Promise<void> {
    const pId = Number(this.route.snapshot.paramMap.get('id') || 0);
    const cIdParam = this.route.snapshot.paramMap.get('campaignId');
    const cId = cIdParam && cIdParam !== 'new' ? Number(cIdParam) : 0;

    this.projectId.set(pId);
    this.campaignId.set(cId);

    if (cId > 0) {
      await this.store.loadCampaignById(cId);
      if (this.store.selectedCampaign()) {
        this.store.setEditorCampaign(this.store.selectedCampaign()!);
      }
    } else {
      this.store.resetEditor();
      this.store.setEditorCampaign(new Campaign({ project_id: pId }));
    }
  }

  onTabChange(tabId: string): void {
    if (!this.isEditing() && tabId !== 'general') {
      return;
    }
    this.activeTab.set(tabId);
  }

  async onSave(): Promise<void> {
    const current = this.store.editorCampaign();
    if (!current.name || !current.name.trim()) {
      alert('El nombre de la campaña es obligatorio');
      return;
    }

    let savedCampaign: Campaign;
    if (this.campaignId() > 0) {
      savedCampaign = await this.store.updateCampaign(current);
    } else {
      savedCampaign = await this.store.createCampaign(this.projectId(), current);
    }

    if (savedCampaign && savedCampaign.id > 0) {
      this.campaignId.set(savedCampaign.id);
      this.store.setEditorCampaign(savedCampaign);
      // Tras guardar el alta, se habilitan automáticamente las pestañas secundarias
    }
  }

  onBack(): void {
    this.router.navigate(['/projects', this.projectId()]);
  }
}
```

---

### 5.4 Formulario Información General de la Campaña (`CampaignGeneralComponent`)

#### `campaign-general.component.html`
```html
<div class="tab-pane">
  <d-form>
    <div class="form-grid">
      <div class="form-section">
        <h3>Datos Principales de la Campaña</h3>
        <d-input
          label="Nombre de la Campaña"
          type="text"
          [field]="store.editorCampaign().name"
          [required]="true"
          id="campaign-name"
        />

        <div class="form-row">
          <d-input
            label="Base de Campaña"
            type="text"
            [field]="store.editorCampaign().campaign_base"
            [required]="true"
            id="campaign-base"
          />
        </div>
      </div>

      <div class="form-section">
        <h3>Vigencia y Estado</h3>
        <div class="form-row">
          <d-input
            label="Fecha Inicio"
            type="date"
            [field]="store.editorCampaign().start_date"
            [required]="true"
            id="campaign-start-date"
          />
          <d-input
            label="Fecha Fin"
            type="date"
            [field]="store.editorCampaign().end_date"
            [required]="true"
            id="campaign-end-date"
          />
        </div>
      </div>
    </div>
  </d-form>
</div>
```

#### `campaign-general.component.ts`
```typescript
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CampaignsStore } from '@store/campaigns.store';
import { LanguageStore } from '@store/language.store';
import { DpFormComponent } from '@sharedComponents/dp-form/dp-form.component';
import { DpInputComponent } from '@sharedComponents/dp-form/dp-input.component';

@Component({
  selector: 'app-campaign-general',
  standalone: true,
  imports: [
    CommonModule,
    DpFormComponent,
    DpInputComponent
  ],
  templateUrl: './campaign-general.component.html',
  styleUrl: './campaign-general.component.css'
})
export class CampaignGeneralComponent implements OnInit {
  readonly store = inject(CampaignsStore);
  readonly lang = inject(LanguageStore);

  ngOnInit(): void {
    const pid = this.store.editorCampaign().project_id;
    if (pid > 0) {
      this.store.loadCampaignBases(pid);
    }
  }
}
```

---

## 6. Flujo de Trabajo y Sincronización Reactiva (Paso a Paso)

```mermaid
sequenceDiagram
    autonumber
    actor User as Usuario
    participant ProjectDetail as Ficha Proyecto (/projects/:id)
    participant List as Listado Campañas (<app-campaign-list>)
    participant Editor as Editor Campaña (/campaigns/new)
    participant Store as CampaignsStore
    participant API as API Backend

    User->>ProjectDetail: Accede a Ficha de Proyecto o guarda nuevo proyecto
    ProjectDetail->>List: Renderiza pestaña "Campañas"
    List->>Store: loadCampaigns(projectId)
    Store->>API: POST /api/projects/{projectId}/campaigns/list
    API-->>Store: Retorna Campaign[]
    Store-->>List: Muestra tabla con campañas registradas
    
    User->>List: Click en "Nueva Campaña"
    List->>Editor: Navega a /projects/:id/campaigns/new
    Editor->>Editor: Muestra SOLO pestaña "Información General"
    
    User->>Editor: Completa datos generales y hace clic en "Guardar Campaña"
    Editor->>Store: createCampaign(projectId, campaign)
    Store->>API: POST /api/campaigns
    API-->>Store: Retorna Campaign creada con id definitivo
    Store-->>Editor: Actualiza editorCampaign (id > 0)
    Editor->>Editor: Habilita pestañas Fincas, Cultivo y Riego
    
    User->>Editor: Hace clic en "Volver al Proyecto"
    Editor->>ProjectDetail: Navega a /projects/:id
    ProjectDetail->>List: Vuelve a mostrar pestaña "Campañas"
    List->>Store: loadCampaigns(projectId)
    Store-->>List: Actualiza reactivamente la tabla mostrando la nueva campaña
```

---

## 7. Conclusión de la Fase 2

Este documento funcional y técnico acota con precisión la **Fase 2**:
- Establece la integración limpia de la pestaña **Campañas** dentro de la Ficha del Proyecto.
- Controla la visibilidad dinámica de pestañas (Alta solo Información General; Edición habilita las 4 pestañas).
- Utiliza estrictamente los componentes base del sistema (`dp-button`, `@sharedComponents/tabs`, `as-data-table`, `d-form`, `d-input`).
- Garantiza la sincronización reactiva del listado de campañas tras la persistencia.

Se deja asentado el diseño en este archivo de documentación preparatorio sin haber realizado modificaciones en la base de código.
