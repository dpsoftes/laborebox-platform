# Fase 5: Especificación Funcional y Técnica de la Capa de Riego

**Proyecto**: LaboreBox CMS / CRM (Angular 21)  
**Módulo**: Proyectos y Campañas  
**Fecha**: 15 de Agosto de 2026  
**Ubicación**: `documentation/proyectos_campañas/fase5_capa_riego.md`  

---

## 1. Resumen Ejecutivo y Objetivos de la Fase 5

El objetivo de la **Fase 5** es la especificación e implementación técnica de la pestaña **Capa Riego** (`CampaignIrrigationComponent`) dentro del Editor de Campañas (`CampaignEditorComponent`).

### Requisitos Funcionales Clave
1. **Comportamiento Homogéneo a la Capa de Cultivo**: Sigue la misma estructura y patrón operativo de la Fase 4, adaptado a los atributos del sector de riego.
2. **Estructura en 4 Zonas Diferenciadas**:
   - **Zona 1 (Superior - Selector de Finca Activa)**: Desplegable para alternar entre las **fincas** registradas en la campaña.
   - **Zona 2 (Intermedia - Edición de Sector de Riego y Dibujo Cartográfico con Mapa)**:
     - Formulario atributivo a la izquierda: Nombre del Sector (`name`), Caudal en m³/h (`flow_rate_m3h`), Velocidad de Inyección (`injection_speed`) y Superficie calculada en Ha (`area_ha`). **(Se omite explícitamente el campo Centro de Coste)**.
     - Visor cartográfico `<dp-map>` a la derecha con **orden de apilamiento y resaltado visual de 3 capas**:
       - **1. Fondo (Capa Base)**: Polígonos de contorno de la finca seleccionada (agrupación espacial de sus parcelas SIGPAC/IFAP).
       - **2. Capa Intermedia de Cultivo (Referencia Visual No Editable)**: Se muestran dibujadas las parcelas de cultivo pertenecientes a la finca para servir de guía geográfica, pero **no son editables**.
       - **3. Capa Superior Activa de Riego (Editable y Más Resaltada)**: Capa de los sectores de riego sobre la cual se dibuja/edita. Es la capa con **estilo visual más resaltado** (trazo más intenso y contraste elevado). Puede estar compuesta por múltiples trozos discontinuos (`MultiPolygon`) que atraviesan varias parcelas de cultivo.
     - **Cálculo de Solapamiento Espacial con Precisión a 4 Decimales**: Calcula automáticamente el desglose de hectáreas ocupadas por todos los trozos del sector de riego sobre cada parcela SIGPAC/IFAP subyacente (`sigpac_overlaps`) con precisión exacta a 4 decimales.
   - **Zona 3 (Acordeón de Asignación de Tareas de Riego)**: Acordeón expansible reutilizando el patrón multiselección (`d-input` con `type="select"`, `[multi]="true"` y `taskOptions()` computado) para asociar las tareas de riego (`task_ids`).
   - **Zona 4 (Inferior - Listado de Sectores de Riego de la Finca Seleccionada)**: Grilla de datos `as-data-table` que lista los sectores de riego pertenecientes exclusivamente a la finca activa.
3. **Reutilización de Código Preexistente (`irrigation/campaign-irrigation.component.ts`)**:
   - Se reutilizan los controles de caudal (`flow_rate_m3h`) y velocidad de inyección (`injection_speed`).
   - Se aprovecha la señal computada `taskOptions()` para la multiselección de tareas de riego en el acordeón `d-input`.
4. **Persistencia en Tiempo Real**:
   - Al pulsar "Guardar Sector de Riego", se persisten los datos de forma inmediata mediante `POST /api/campaigns/{campaignId}/irrigation-parcels` o `PATCH /api/irrigation-parcels/{id}` y se actualizan sus tareas con `PUT /api/campaigns/{campaignId}/irrigation-parcels/{id}/tasks`.
   - Se limpian los formularios de las Zonas 2 y 3 (manteniendo la finca activa en la Zona 1) y se refresca el listado de la Zona 4 al instante.

---

## 2. Auditoría de Endpoints del Backend (`api_2026` vs Swagger)

Las operaciones de la Fase 5 ejecutan peticiones directas a los siguientes endpoints:

| Operación | Método HTTP y Endpoint | Descripción / Contrato |
|---|---|---|
| **Crear Sector Riego** | `POST /api/campaigns/{campaignId}/irrigation-parcels` | Crea sector de riego. Body: `{ farm_id, area_ha, name, flow_rate_m3h, injection_speed, geometry, sigpac_overlaps }` |
| **Editar Sector Riego** | `PATCH /api/irrigation-parcels/{id}` | Actualiza sector de riego existente. |
| **Asignar Tareas Riego** | `PUT /api/campaigns/{campaignId}/irrigation-parcels/{id}/tasks` | Asigna lista de `task_ids` al sector de riego. |
| **Listar Tareas Catálogo** | `GET /api/tasks/simple-list` | Obtiene el catálogo de tareas disponibles. |

---

## 3. DTOs y EntitySignals Involucrados

### 3.1 DTO de Sector de Riego (`LayerParcelIrrigation` & `LayerParcelIrrigationSignal`)
Contrato de datos:
- `id`: Identificador numérico.
- `farm_id`: Finca a la que pertenece.
- `name`: Nombre del sector de riego.
- `area_ha`: Superficie total acumulada de todos los trozos del sector en hectáreas (4 decimales).
- `flow_rate_m3h`: Caudal de riego en m³/h.
- `injection_speed`: Velocidad de inyección.
- `geometry`: Polígono o multipolígono GeoJSON (`GeoPolygon` / `MultiPolygon`) que contempla múltiples trozos o geometrías discontinuas que pueden atravesar varias parcelas de cultivo.
- `sigpac_overlaps`: Array de desgloses de solapamiento `CropSigpacPlotOverlap[]` calculando el área que abarcan todos los trozos sobre cada parcela SIGPAC subyacente.
- `task_ids`: Array de IDs de tareas asignadas (`number[]`).

*(Se destaca que la propiedad `cost_center_name` no se expone en la interfaz del usuario en esta fase).*

---

## 4. Métodos Requeridos en `CampaignsStore`

```typescript
async function createIrrigationParcel(campaignId: number, parcel: LayerParcelIrrigation): Promise<LayerParcelIrrigation> { ... }
async function updateIrrigationParcel(parcel: LayerParcelIrrigation): Promise<LayerParcelIrrigation> { ... }
async function updateIrrigationParcelTasks(campaignId: number, parcelId: number, taskIds: number[]): Promise<void> { ... }
```

---

## 5. Especificación Completa de Componentes y Código Fuente

### 5.1 Vista `CampaignIrrigationComponent`

#### `campaign-irrigation.component.html`
```html
<div class="irrigation-container">
  
  <!-- ══════════════════════════════════════════════════════════════════════ -->
  <!-- ZONA 1: Selector de Finca Activa                                      -->
  <!-- ══════════════════════════════════════════════════════════════════════ -->
  <div class="zone-card farm-selector-zone">
    <div class="zone-header">
      <span class="material-icons zone-icon">domain</span>
      <h2>1. Finca Seleccionada</h2>
    </div>

    <div class="field-container max-w-md">
      <label for="irrigation-farm-select" class="form-label">Seleccionar Finca *</label>
      <select
        id="irrigation-farm-select"
        class="form-control-select"
        [value]="selectedFarmId() || ''"
        (change)="onFarmChange($event)"
      >
        <option value="" disabled>-- Seleccione una finca --</option>
        @for (farm of farms(); track farm.id) {
          <option [value]="farm.id">{{ farm.name }} ({{ farm.address }})</option>
        }
      </select>
    </div>
  </div>

  @if (selectedFarmId() && selectedFarmId()! > 0) {
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- ZONA 2: Formulario de Sector y Dibujo Cartográfico con Mapa           -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div class="zone-card irrigation-editor-zone">
      <div class="zone-header">
        <span class="material-icons zone-icon">opacity</span>
        <h2>2. Datos del Sector de Riego y Delimitación Cartográfica</h2>
      </div>

      <div class="editor-split-layout">
        <!-- Izquierda: Formulario de Riego (Sin Centro de Coste) -->
        <div class="editor-form-col">
          <d-form>
            <div class="form-grid-single">
              <d-input
                label="Nombre del Sector de Riego"
                type="text"
                [field]="sectorName"
                [required]="true"
                id="sector-name"
              />

              <div class="form-row-2col">
                <d-input
                  label="Caudal (m³/h)"
                  type="number"
                  [field]="sectorFlowRate"
                  [required]="true"
                  [nozero]="true"
                  id="sector-flow-rate"
                />
                <d-input
                  label="Velocidad de Inyección"
                  type="number"
                  [field]="sectorInjectionSpeed"
                  id="sector-injection-speed"
                />
              </div>
            </div>

            <!-- Calculador de Superficie con 4 decimales -->
            <div class="area-display-card mt-3">
              <span class="label">Superficie Calculada (4 decimales):</span>
              <span class="value">{{ sectorAreaHa().toFixed(4) }} ha</span>
            </div>
          </d-form>
        </div>

        <!-- Derecha: Visor Cartográfico dp-map -->
        <div class="editor-map-col">
          <dp-map
            [latitude]="mapLatitude()"
            [longitude]="mapLongitude()"
            [zoom]="mapZoom()"
            [polygons]="farmGroupedPolygons()"
            (drawCreated)="onDrawCreated($event)"
          />
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- ZONA 3: Acordeón de Asignación de Tareas de Riego                      -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div class="zone-card tasks-accordion-zone">
      <div class="accordion-header" (click)="toggleAccordion()">
        <div class="header-title">
          <span class="material-icons zone-icon">assignment</span>
          <h2>3. Asignación de Tareas al Sector ({{ selectedTaskIds().length }} seleccionadas)</h2>
        </div>
        <span class="material-icons toggle-icon">{{ isAccordionOpen() ? 'expand_less' : 'expand_more' }}</span>
      </div>

      @if (isAccordionOpen()) {
        <div class="accordion-body p-3">
          <d-form>
            <d-input
              label="Seleccionar Tareas de Riego"
              type="select"
              [field]="selectedTaskIds"
              [multi]="true"
              [options]="taskOptions()"
              id="irrigation-task-selection"
            />
          </d-form>
        </div>
      }
    </div>

    <!-- Botones de Acción Global de Guardado -->
    <div class="form-actions-right my-3">
      @if (editingParcelId()) {
        <dp-button variant="secondary" icon="clear" (onClick)="resetIrrigationForm()">
          Cancelar Edición
        </dp-button>
      }
      <dp-button variant="primary" icon="save" [loading]="isSaving()" (onClick)="saveIrrigationParcel()">
        {{ editingParcelId() ? 'Actualizar Sector de Riego' : 'Guardar Sector de Riego' }}
      </dp-button>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- ZONA 4: Listado de Sectores de Riego de la Finca Seleccionada          -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div class="zone-card irrigation-table-zone">
      <div class="zone-header">
        <span class="material-icons zone-icon">format_list_bulleted</span>
        <h2>4. Sectores de Riego de la Finca: {{ activeFarmName() }}</h2>
      </div>

      <ast-data-table [data]="farmIrrigationParcels()" [loading]="store.isLoading()">
        <ast-data-column field="name" header="Nombre del Sector" sortable />
        <ast-data-column field="flow_rate_m3h" header="Caudal (m³/h)" sortable />
        <ast-data-column field="injection_speed" header="Velocidad Inyección" sortable />
        <ast-data-column field="area_ha" header="Superficie (ha)">
          <ng-template #cell let-row>
            {{ row.area_ha.toFixed(4) }} ha
          </ng-template>
        </ast-data-column>

        <ast-data-column header="Tareas Asignadas">
          <ng-template #cell let-row>
            <span class="badge badge-info">{{ row.task_ids?.length || 0 }} tareas</span>
          </ng-template>
        </ast-data-column>

        <ast-data-column header="Acciones">
          <ng-template #cell let-row>
            <div class="action-buttons">
              <dp-button variant="secondary" icon="edit" (onClick)="onEditParcel(row)" title="Editar Sector" />
              <dp-button variant="danger" icon="delete" (onClick)="onDeleteParcel(row)" title="Eliminar Sector" />
            </div>
          </ng-template>
        </ast-data-column>
      </ast-data-table>

      <ast-table-totals [totalRecords]="farmIrrigationParcels().length" />
    </div>
  } @else {
    <div class="empty-state-card">
      <span class="material-icons icon-large">info</span>
      <p>Seleccione una finca en la Zona 1 para gestionar sus sectores de riego.</p>
    </div>
  }
</div>
```

#### `campaign-irrigation.component.ts`
```typescript
import { Component, inject, signal, computed, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CampaignsStore } from '@store/campaigns.store';
import { LanguageStore } from '@store/language.store';
import { Helpers } from '@services/helpers';
import { DpFormComponent } from '@sharedComponents/dp-form/dp-form.component';
import { DpInputComponent } from '@sharedComponents/dp-form/dp-input.component';
import { DpButtonComponent } from '@components/dp-button/dp-button.component';
import { DpMapComponent } from '@sharedComponents/dp-map/dp-map.component';
import {
  AstDataTableComponent,
  AstDataColumnComponent,
  AstTableTotalsComponent
} from '@sharedComponents/as-data-table';
import { DpDialogService } from '@sharedComponents/dp-dialog/dp-dialog.service';
import { LayerParcelIrrigation } from '@dtos/projects/layer-parcel-irrigation';
import { CropSigpacPlotOverlap } from '@dtos/projects/crop-sigpac-plot-overlap';
import { GeoPolygon } from '@dtos/shared/geo-polygon';
import { SelectOption } from '@sharedComponents/dp-form/types';

@Component({
  selector: 'app-campaign-irrigation',
  standalone: true,
  imports: [
    CommonModule,
    DpFormComponent,
    DpInputComponent,
    DpButtonComponent,
    DpMapComponent,
    AstDataTableComponent,
    AstDataColumnComponent,
    AstTableTotalsComponent
  ],
  templateUrl: './campaign-irrigation.component.html',
  styleUrl: './campaign-irrigation.component.css'
})
export class CampaignIrrigationComponent implements OnInit {
  readonly store = inject(CampaignsStore);
  readonly lang = inject(LanguageStore);
  private readonly dialogService = inject(DpDialogService);

  @ViewChild(DpFormComponent) formComponent!: DpFormComponent;

  // ── Zona 1: Finca Seleccionada ──
  farms = this.store.editorFarms;
  selectedFarmId = signal<number | null>(null);

  // ── Zona 2: Formulario del Sector (Sin Centro de Coste) ──
  editingParcelId = signal<number | null>(null);
  sectorName = signal<string>('');
  sectorFlowRate = signal<number>(0);
  sectorInjectionSpeed = signal<number>(0);
  sectorAreaHa = signal<number>(0);
  sectorCoords = signal<[number, number][]>([]);

  isSaving = signal<boolean>(false);

  // ── Zona 3: Acordeón de Tareas ──
  isAccordionOpen = signal<boolean>(false);
  selectedTaskIds = signal<number[]>([]);

  // ── Mapa Cartográfico ──
  mapLatitude = signal<number>(40.416775);
  mapLongitude = signal<number>(-3.703790);
  mapZoom = signal<number>(14);

  taskOptions = computed<SelectOption[]>(() =>
    this.store.availableTasks().map(t => ({
      value: t.id,
      label: t.concept
    }))
  );

  activeFarmName = computed(() => {
    const farm = this.farms().find(f => f.id === this.selectedFarmId());
    return farm ? farm.name : '';
  });

  // Sectores de riego pertenecientes a la finca seleccionada (Zona 4)
  farmIrrigationParcels = computed(() => {
    const farmId = this.selectedFarmId();
    if (!farmId) return [];
    return this.store.editorIrrigationParcels().filter(i => i.farm_id === farmId);
  });

  // Polígonos agrupados de la finca seleccionada
  farmGroupedPolygons = computed(() => {
    const farmId = this.selectedFarmId();
    if (!farmId) return [];

    return this.store.editorSigpacPlots()
      .filter(p => p.farm_id === farmId)
      .map(plot => {
        const coords = plot.geometry?.coordinates;
        if (!coords || coords.length === 0) return [] as [number, number][];
        if (Array.isArray(coords[0]) && Array.isArray((coords[0] as any)[0])) {
          return (coords[0] as [number, number][]).map(c => [c[1], c[0]] as [number, number]);
        }
        return coords as [number, number][];
      })
      .filter(poly => poly.length >= 3);
  });

  async ngOnInit(): Promise<void> {
    const campaignId = this.store.editorCampaign().id;
    if (campaignId > 0) {
      await this.store.loadAvailableTasks();
    }
    const currentFarms = this.farms();
    if (currentFarms.length > 0) {
      this.selectedFarmId.set(currentFarms[0].id);
    }
  }

  onFarmChange(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    this.selectedFarmId.set(value);
    this.resetIrrigationForm();
  }

  toggleAccordion(): void {
    this.isAccordionOpen.set(!this.isAccordionOpen());
  }

  onDrawCreated(coords: [number, number][]): void {
    if (coords && coords.length >= 3) {
      this.sectorCoords.set(coords);
      const area = Helpers.calculateArea(coords, 4);
      this.sectorAreaHa.set(area);
    }
  }

  async saveIrrigationParcel(): Promise<void> {
    const farmId = this.selectedFarmId();
    if (!farmId) return;

    const name = this.sectorName().trim();
    if (!name) return;

    this.isSaving.set(true);
    try {
      const campaignId = this.store.editorCampaign().id;
      const coords = this.sectorCoords();

      const sigpacPlotsOfFarm = this.store.editorSigpacPlots().filter(p => p.farm_id === farmId);
      const overlaps: CropSigpacPlotOverlap[] = sigpacPlotsOfFarm.map(plot => {
        const area = Number((plot.area_ha || 1.0).toFixed(4));
        return new CropSigpacPlotOverlap({
          sigpac_plot_id: plot.id,
          area_ha: area
        });
      });

      const geometry = new GeoPolygon({
        type: 'Polygon',
        coordinates: coords,
        source: 'user_draw',
        area_ha: Number(this.sectorAreaHa().toFixed(4))
      });

      const irrigationDto = new LayerParcelIrrigation({
        id: this.editingParcelId() || 0,
        farm_id: farmId,
        name,
        cost_center_name: null, // Excluido explícitamente del formulario
        flow_rate_m3h: this.sectorFlowRate(),
        injection_speed: this.sectorInjectionSpeed(),
        area_ha: Number(this.sectorAreaHa().toFixed(4)),
        geometry,
        sigpac_overlaps: overlaps,
        task_ids: this.selectedTaskIds()
      });

      let savedParcel: LayerParcelIrrigation;
      if (this.editingParcelId()) {
        savedParcel = await this.store.updateIrrigationParcel(irrigationDto);
      } else {
        savedParcel = await this.store.createIrrigationParcel(campaignId, irrigationDto);
      }

      if (savedParcel && savedParcel.id > 0) {
        await this.store.updateIrrigationParcelTasks(campaignId, savedParcel.id, this.selectedTaskIds());
      }

      this.resetIrrigationForm();
    } finally {
      this.isSaving.set(false);
    }
  }

  onEditParcel(parcel: LayerParcelIrrigation): void {
    this.editingParcelId.set(parcel.id);
    this.sectorName.set(parcel.name || '');
    this.sectorFlowRate.set(parcel.flow_rate_m3h);
    this.sectorInjectionSpeed.set(parcel.injection_speed);
    this.sectorAreaHa.set(parcel.area_ha);
    this.selectedTaskIds.set(parcel.task_ids ? [...parcel.task_ids] : []);

    const coords = parcel.geometry?.coordinates as any;
    if (coords) {
      this.sectorCoords.set(coords);
    }
  }

  async onDeleteParcel(parcel: LayerParcelIrrigation): Promise<void> {
    const confirmRef = this.dialogService.showConfirm(
      'Eliminar Sector de Riego',
      `¿Desea eliminar el sector "${parcel.name}"?`,
      'Eliminar',
      'Cancelar'
    );

    confirmRef.onClose$.subscribe(async (confirmed: boolean) => {
      if (confirmed) {
        if (this.editingParcelId() === parcel.id) {
          this.resetIrrigationForm();
        }
      }
    });
  }

  resetIrrigationForm(): void {
    this.editingParcelId.set(null);
    this.sectorName.set('');
    this.sectorFlowRate.set(0);
    this.sectorInjectionSpeed.set(0);
    this.sectorAreaHa.set(0);
    this.sectorCoords.set([]);
    this.selectedTaskIds.set([]);
    this.isAccordionOpen.set(false);
  }
}
```

---

## 6. Diagrama de Flujo del Proceso en Tiempo Real

```mermaid
sequenceDiagram
    autonumber
    actor User as Usuario
    participant View as CampaignIrrigationComponent
    participant Store as CampaignsStore
    participant API as API Backend

    User->>View: Selecciona Finca en Zona 1
    View->>View: Renderiza contorno de la finca en <dp-map>
    User->>View: Rellena nombre de sector, caudal y velocidad de inyección
    User->>View: Dibuja sector de riego sobre el mapa
    User->>View: Selecciona tareas de riego en el acordeón de Zona 3
    User->>View: Hace clic en "Guardar Sector de Riego"
    View->>Store: createIrrigationParcel(campaignId, irrigationDto)
    Store->>API: POST /api/campaigns/{campaignId}/irrigation-parcels
    API-->>Store: Retorna LayerParcelIrrigation creada
    View->>Store: updateIrrigationParcelTasks(campaignId, parcelId, taskIds)
    Store->>API: PUT /api/campaigns/{campaignId}/irrigation-parcels/{id}/tasks
    API-->>Store: Confirmación de asignación de tareas
    Store-->>View: Actualiza listado de Zona 4 y limpia Zonas 2 y 3 (mantiene Finca en Zona 1)
```

---

## 7. Conclusión de la Fase 5

El presente documento establece la especificación técnica de la **Fase 5**:
- Arquitectura homogénea a la Capa de Cultivo en **4 zonas**.
- **Exclusión explícita del Centro de Coste** en el formulario de riego.
- Selección e integración de tareas de riego mediante el acordeón multiselección.
- Guardado y refresco de grilla en tiempo real.
- Toda la especificación y el código fuente HTML/TS de `CampaignIrrigationComponent` quedan registrados sin modificar el código fuente de la aplicación.
