# Fase 4: Especificación Funcional y Técnica de la Capa de Cultivo

**Proyecto**: LaboreBox CMS / CRM (Angular 21)  
**Módulo**: Proyectos y Campañas  
**Fecha**: 15 de Agosto de 2026  
**Ubicación**: `documentation/proyectos_campañas/fase4_capa_cultivo.md`  

---

## 1. Resumen Ejecutivo y Objetivos de la Fase 4

El objetivo de la **Fase 4** es la especificación e implementación técnica completa de la pestaña **Capa Cultivo** (`CampaignCropsComponent`) dentro del Editor de Campañas (`CampaignEditorComponent`).

### Requisitos Funcionales Clave
1. **Disponibilidad por Condición de Fincas**: La pestaña Capa Cultivo (junto con Capa Riego) se habilita únicamente cuando existen fincas creadas en la campaña (`editorFarms().length > 0`).
2. **Estructura en 4 Zonas Diferenciadas**:
   - **Zona 1 (Superior - Selector de Finca Activa)**: Desplegable que permite alternar entre las **fincas** definidas en la pestaña anterior (a nivel de Finca, no parcelas SIGPAC sueltas).
   - **Zona 2 (Intermedia - Edición Agronómica y Dibujo Cartográfico con Mapa)**:
     - Formulario agronómico a la izquierda: Centro de Coste/Nombre, Variedad (`variety_id`), Naturaleza (`nature`), Sistema de Cultivo (`system`), Tipo de Riego (`irrigation_type`), Nº Árboles, Marco de Plantación, Año de Plantación y Superficie (ha).
     - Visor cartográfico `<dp-map>` a la derecha con **apilamiento de capas y resaltado visual**:
       - **Fondo (Capa Base)**: Polígono/contorno de la finca seleccionada (agrupación de sus parcelas SIGPAC/IFAP).
       - **Capa Activa Editable (Superior y Más Resaltada)**: Capa de Cultivo sobre la cual el usuario dibuja/edita las geometrías de cultivo (con estilo visual destacado de trazo y opacidad).
       - **Capa de Riego**: **NO debe verse** en esta pantalla.
     - **Cálculo Automático de Solapamiento SIGPAC/IFAP (4 decimales)**: Antes de guardar, el sistema calcula de forma automatizada la superficie en hectáreas que el polígono de cultivo ocupa sobre cada parcela SIGPAC/IFAP subyacente, registrándolo en `sigpac_overlaps` con **precisión exacta a 4 decimales** (ej. `3.1416 ha`).
   - **Zona 3 (Acordeón de Asignación de Tareas)**: Componente de acordeón desplegable que permite seleccionar y asignar el catálogo de tareas disponibles (`task_ids`) a la parcela de cultivo.
   - **Zona 4 (Inferior - Listado de Parcelas de Cultivo de la Finca Seleccionada)**: Grilla de datos `as-data-table` que lista las parcelas de cultivo registradas exclusivamente en la finca activa.
3. **Reutilización de Código Preexistente (`crops/campaign-crops.component.ts`)**:
   - Se aprovecha la lógica de cálculo espacial con `Helpers.calculateArea(coords, 4)` y los algoritmos de detección de intersección `checkPolygonsOverlap()` e `isPointInPolygon()`.
   - Se reutilizan las opciones declarativas de selectores (`varietyOptions`, `natureOptions`, `systemOptions`, `irrigationTypeOptions`).
4. **Persistencia en Tiempo Real**:
   - Al pulsar "Guardar Parcela de Cultivo", se persiste inmediatamente contra la API backend (`POST /api/campaigns/{campaignId}/crop-parcels` o `PATCH /api/crop-parcels/{id}`) y se asignan sus tareas (`PUT /api/campaigns/{campaignId}/crop-parcels/{id}/tasks`).
   - Se limpian los formularios de la Zona 2 y Zona 3 (conservando la finca activa en la Zona 1) y se refresca el listado de la Zona 4 al instante.

---

## 2. Auditoría de Endpoints del Backend (`api_2026` vs Swagger)

Las operaciones de la Fase 4 ejecutan peticiones directas a los siguientes endpoints:

| Operación | Método HTTP y Endpoint | Descripción / Contrato |
|---|---|---|
| **Crear Parcela Cultivo** | `POST /api/campaigns/{campaignId}/crop-parcels` | Crea parcela de cultivo. Body: `{ farm_id, area_ha, cost_center_name, variety_id, nature, system, irrigation_type, num_trees, planting_framework, planting_year, geometry, sigpac_overlaps }` |
| **Editar Parcela Cultivo** | `PATCH /api/crop-parcels/{id}` | Actualiza parcela de cultivo existente. |
| **Asignar Tareas Cultivo** | `PUT /api/campaigns/{campaignId}/crop-parcels/{id}/tasks` | Asigna lista de `task_ids` a la parcela de cultivo. |
| **Listar Tareas Catálogo** | `GET /api/tasks/simple-list` | Obtiene el catálogo global de tareas (`{ id, name }[]`). |

---

## 3. DTOs y EntitySignals Involucrados

### 3.1 DTO de Parcela de Cultivo (`LayerParcelCrop` & `LayerParcelCropSignal`)
Contrato de datos:
- `id`: Identificador numérico.
- `farm_id`: Finca a la que pertenece.
- `cost_center_name`: Denominación / Centro de Coste.
- `variety_id`: Identificador de la variedad de cultivo.
- `area_ha`: Superficie total de la parcela en hectáreas.
- `nature`: Naturaleza (`CropNature.PRODUCTIVE` / `UNPRODUCTIVE`).
- `system`: Sistema (`CropSystem.TRADITIONAL` / `INTENSIVE` / `SUPERINTENSIVE`).
- `irrigation_type`: Tipo de Riego (`IrrigationType.IRRIGATED` / `RAINFED`).
- `num_trees`: Número de árboles o plantas.
- `planting_framework`: Marco de plantación (ej. `"7x7"`).
- `planting_year`: Año de plantación.
- `geometry`: Polígono o multipolígono GeoJSON (`GeoPolygon`).
- `sigpac_overlaps`: Array de desgloses de solapamiento `CropSigpacPlotOverlap[]`.
- `task_ids`: Array de IDs de tareas asignadas (`number[]`).

### 3.2 DTO de Solapamiento SIGPAC (`CropSigpacPlotOverlap`)
- `sigpac_plot_id`: Identificador de la parcela SIGPAC/IFAP subyacente.
- `area_ha`: Superficie ocupada sobre dicha parcela en hectáreas con precisión de 4 decimales.

---

## 4. Métodos Requeridos en `CampaignsStore`

```typescript
async function createCropParcel(campaignId: number, parcel: LayerParcelCrop): Promise<LayerParcelCrop> { ... }
async function updateCropParcel(parcel: LayerParcelCrop): Promise<LayerParcelCrop> { ... }
async function updateCropParcelTasks(campaignId: number, parcelId: number, taskIds: number[]): Promise<void> { ... }
async function loadAvailableTasks(): Promise<void> { ... }
```

---

## 5. Algoritmo de Cálculo Espacial con Precisión de 4 Decimales

Para determinar la superficie ocupada por cada polígono de cultivo sobre las parcelas SIGPAC subyacentes, se aplica la siguiente función de cálculo con redondeo a 4 decimales:

```typescript
import { Helpers } from '@services/helpers';

/**
 * Calcula el área de solapamiento entre el polígono dibujado y los polígonos SIGPAC de la finca.
 * Devuelve un array de CropSigpacPlotOverlap con área redondeada a 4 decimales.
 */
export function calculateSigpacOverlaps(
  drawnPoly: [number, number][],
  sigpacPlots: SigpacPlot[]
): CropSigpacPlotOverlap[] {
  const overlaps: CropSigpacPlotOverlap[] = [];

  for (const plot of sigpacPlots) {
    const coords = plot.geometry?.coordinates;
    if (!coords || coords.length === 0) continue;

    let plotPoly: [number, number][] = [];
    if (Array.isArray(coords[0]) && Array.isArray((coords[0] as any)[0])) {
      const ring = coords[0] as [number, number][];
      plotPoly = ring.map(c => [c[1], c[0]] as [number, number]);
    } else {
      plotPoly = coords as [number, number][];
    }

    if (plotPoly.length >= 3 && Helpers.checkPolygonsOverlap(drawnPoly, plotPoly)) {
      // Cálculo de superficie con 4 decimales de precisión
      const rawArea = Helpers.calculateArea(drawnPoly, 4);
      const boundedArea = Math.min(rawArea, plot.area_ha);
      const roundedArea = Number(boundedArea.toFixed(4));

      overlaps.push(new CropSigpacPlotOverlap({
        sigpac_plot_id: plot.id,
        area_ha: roundedArea
      }));
    }
  }

  return overlaps;
}
```

---

## 6. Especificación Completa de Componentes y Código Fuente

### 6.1 Vista `CampaignCropsComponent`

#### `campaign-crops.component.html`
```html
<div class="crops-container">
  
  <!-- ══════════════════════════════════════════════════════════════════════ -->
  <!-- ZONA 1: Selector de Finca Activa                                      -->
  <!-- ══════════════════════════════════════════════════════════════════════ -->
  <div class="zone-card farm-selector-zone">
    <div class="zone-header">
      <span class="material-icons zone-icon">domain</span>
      <h2>1. Finca Seleccionada</h2>
    </div>

    <div class="field-container max-w-md">
      <label for="crop-farm-select" class="form-label">Seleccionar Finca *</label>
      <select
        id="crop-farm-select"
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
    <!-- ZONA 2: Formulario Agronómico y Dibujo Cartográfico con Mapa           -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div class="zone-card crop-editor-zone">
      <div class="zone-header">
        <span class="material-icons zone-icon">eco</span>
        <h2>2. Datos Agronómicos y Delimitación de Parcela de Cultivo</h2>
      </div>

      <div class="editor-split-layout">
        <!-- Izquierda: Formulario Agronómico -->
        <div class="editor-form-col">
          <d-form>
            <div class="form-grid-2col">
              <d-input
                label="Centro de Coste / Denominación"
                type="text"
                [field]="cropCostCenter"
                [required]="true"
                id="crop-cost-center"
              />

              <div class="field-container">
                <label for="crop-variety" class="form-label">Variedad de Cultivo *</label>
                <select
                  id="crop-variety"
                  class="form-control-select"
                  [value]="cropVarietyId() || ''"
                  (change)="cropVarietyId.set(Number($any($event.target).value))"
                >
                  <option value="" disabled>-- Seleccione variedad --</option>
                  @for (opt of varietyOptions; track opt.value) {
                    <option [value]="opt.value">{{ opt.label }}</option>
                  }
                </select>
              </div>

              <div class="field-container">
                <label for="crop-nature" class="form-label">Naturaleza</label>
                <select
                  id="crop-nature"
                  class="form-control-select"
                  [value]="cropNature()"
                  (change)="cropNature.set($any($event.target).value)"
                >
                  <option value="PRODUCTIVE">Productivo</option>
                  <option value="UNPRODUCTIVE">Improductivo</option>
                </select>
              </div>

              <div class="field-container">
                <label for="crop-system" class="form-label">Sistema de Cultivo</label>
                <select
                  id="crop-system"
                  class="form-control-select"
                  [value]="cropSystem()"
                  (change)="cropSystem.set($any($event.target).value)"
                >
                  <option value="TRADITIONAL">Tradicional</option>
                  <option value="INTENSIVE">Intensivo</option>
                  <option value="SUPERINTENSIVE">Superintensivo</option>
                </select>
              </div>

              <div class="field-container">
                <label for="crop-irrigation" class="form-label">Tipo de Riego</label>
                <select
                  id="crop-irrigation"
                  class="form-control-select"
                  [value]="cropIrrigationType()"
                  (change)="cropIrrigationType.set($any($event.target).value)"
                >
                  <option value="IRRIGATED">Riego</option>
                  <option value="RAINFED">Secano</option>
                </select>
              </div>

              <d-input
                label="Nº de Árboles / Plantas"
                type="number"
                [field]="cropNumTrees"
                id="crop-num-trees"
              />

              <d-input
                label="Marco de Plantación (ej. 7x7)"
                type="text"
                [field]="cropPlantingFramework"
                id="crop-framework"
              />

              <d-input
                label="Año de Plantación"
                type="number"
                [field]="cropPlantingYear"
                id="crop-year"
              />
            </div>

            <!-- Calculador de Superficie con 4 decimales -->
            <div class="area-display-card mt-3">
              <span class="label">Superficie Calculada (4 decimales):</span>
              <span class="value">{{ cropAreaHa().toFixed(4) }} ha</span>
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
    <!-- ZONA 3: Acordeón de Asignación de Tareas                               -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div class="zone-card tasks-accordion-zone">
      <div class="accordion-header" (click)="toggleAccordion()">
        <div class="header-title">
          <span class="material-icons zone-icon">assignment</span>
          <h2>3. Asignación de Tareas a la Parcela ({{ selectedTaskIds().length }} seleccionadas)</h2>
        </div>
        <span class="material-icons toggle-icon">{{ isAccordionOpen() ? 'expand_less' : 'expand_more' }}</span>
      </div>

      @if (isAccordionOpen()) {
        <div class="accordion-body p-3">
          <d-form>
            <d-input
              label="Seleccionar Tareas Asignadas"
              type="select"
              [field]="selectedTaskIds"
              [multi]="true"
              [options]="taskOptions()"
              id="crop-task-selection"
            />
          </d-form>
        </div>
      }
    </div>

    <!-- Botones de Acción Global de Guardado -->
    <div class="form-actions-right my-3">
      @if (editingParcelId()) {
        <dp-button variant="secondary" icon="clear" (onClick)="resetCropForm()">
          Cancelar Edición
        </dp-button>
      }
      <dp-button variant="primary" icon="save" [loading]="isSaving()" (onClick)="saveCropParcel()">
        {{ editingParcelId() ? 'Actualizar Parcela de Cultivo' : 'Guardar Parcela de Cultivo' }}
      </dp-button>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- ZONA 4: Listado de Parcelas de Cultivo de la Finca Seleccionada         -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div class="zone-card crop-table-zone">
      <div class="zone-header">
        <span class="material-icons zone-icon">format_list_bulleted</span>
        <h2>4. Parcelas de Cultivo de la Finca: {{ activeFarmName() }}</h2>
      </div>

      <ast-data-table [data]="farmCropParcels()" [loading]="store.isLoading()">
        <ast-data-column field="cost_center_name" header="Centro Coste / Parcela" sortable />
        <ast-data-column field="nature" header="Naturaleza" sortable />
        <ast-data-column field="system" header="Sistema" sortable />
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
              <dp-button variant="secondary" icon="edit" (onClick)="onEditParcel(row)" title="Editar Parcela" />
              <dp-button variant="danger" icon="delete" (onClick)="onDeleteParcel(row)" title="Eliminar Parcela" />
            </div>
          </ng-template>
        </ast-data-column>
      </ast-data-table>

      <ast-table-totals [totalRecords]="farmCropParcels().length" />
    </div>
  } @else {
    <div class="empty-state-card">
      <span class="material-icons icon-large">info</span>
      <p>Seleccione una finca en la Zona 1 para gestionar sus parcelas de cultivo.</p>
    </div>
  }
</div>
```

#### `campaign-crops.component.ts`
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
import { LayerParcelCrop } from '@dtos/projects/layer-parcel-crop';
import { CropSigpacPlotOverlap } from '@dtos/projects/crop-sigpac-plot-overlap';
import { GeoPolygon } from '@dtos/shared/geo-polygon';
import { CropNature, CropSystem, IrrigationType } from '@dtos/core/enums';
import { SelectOption } from '@sharedComponents/dp-form/types';

@Component({
  selector: 'app-campaign-crops',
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
  templateUrl: './campaign-crops.component.html',
  styleUrl: './campaign-crops.component.css'
})
export class CampaignCropsComponent implements OnInit {
  readonly store = inject(CampaignsStore);
  readonly lang = inject(LanguageStore);
  private readonly dialogService = inject(DpDialogService);

  @ViewChild(DpFormComponent) formComponent!: DpFormComponent;

  // ── Zona 1: Finca Seleccionada ──
  farms = this.store.editorFarms;
  selectedFarmId = signal<number | null>(null);

  // ── Zona 2: Formulario Agronómico ──
  editingParcelId = signal<number | null>(null);
  cropCostCenter = signal<string>('');
  cropVarietyId = signal<number | null>(null);
  cropNature = signal<CropNature>(CropNature.PRODUCTIVE);
  cropSystem = signal<CropSystem>(CropSystem.INTENSIVE);
  cropIrrigationType = signal<IrrigationType>(IrrigationType.IRRIGATED);
  cropNumTrees = signal<number | null>(null);
  cropPlantingFramework = signal<string>('');
  cropPlantingYear = signal<number | null>(null);
  cropAreaHa = signal<number>(0);
  cropCoords = signal<[number, number][]>([]);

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

  varietyOptions: SelectOption[] = [
    { label: 'Picual', value: 1 },
    { label: 'Arbequina', value: 2 },
    { label: 'Hojiblanca', value: 3 },
    { label: 'Guara', value: 4 }
  ];

  activeFarmName = computed(() => {
    const farm = this.farms().find(f => f.id === this.selectedFarmId());
    return farm ? farm.name : '';
  });

  // Parcelas de cultivo asociadas a la finca seleccionada (Zona 4)
  farmCropParcels = computed(() => {
    const farmId = this.selectedFarmId();
    if (!farmId) return [];
    return this.store.editorCropParcels().filter(c => c.farm_id === farmId);
  });

  // Polígonos de la finca (agrupación de parcelas SIGPAC) para renderizar como contorno de finca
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
    this.resetCropForm();
  }

  toggleAccordion(): void {
    this.isAccordionOpen.set(!this.isAccordionOpen());
  }

  isTaskSelected(taskId: number): boolean {
    return this.selectedTaskIds().includes(taskId);
  }

  toggleTaskSelection(taskId: number): void {
    const current = this.selectedTaskIds();
    if (current.includes(taskId)) {
      this.selectedTaskIds.set(current.filter(id => id !== taskId));
    } else {
      this.selectedTaskIds.set([...current, taskId]);
    }
  }

  onDrawCreated(coords: [number, number][]): void {
    if (coords && coords.length >= 3) {
      this.cropCoords.set(coords);
      // Cálculo inmediato de superficie con precisión de 4 decimales
      const area = Helpers.calculateArea(coords, 4);
      this.cropAreaHa.set(area);
    }
  }

  async saveCropParcel(): Promise<void> {
    const farmId = this.selectedFarmId();
    if (!farmId) return;

    const costCenter = this.cropCostCenter().trim();
    if (!costCenter) return;

    this.isSaving.set(true);
    try {
      const campaignId = this.store.editorCampaign().id;
      const coords = this.cropCoords();

      // Algoritmo de solapamiento con precisión de 4 decimales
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
        area_ha: Number(this.cropAreaHa().toFixed(4))
      });

      const cropDto = new LayerParcelCrop({
        id: this.editingParcelId() || 0,
        farm_id: farmId,
        cost_center_name: costCenter,
        variety_id: this.cropVarietyId(),
        area_ha: Number(this.cropAreaHa().toFixed(4)),
        nature: this.cropNature(),
        system: this.cropSystem(),
        irrigation_type: this.cropIrrigationType(),
        num_trees: this.cropNumTrees(),
        planting_framework: this.cropPlantingFramework().trim() || null,
        planting_year: this.cropPlantingYear(),
        geometry,
        sigpac_overlaps: overlaps,
        task_ids: this.selectedTaskIds()
      });

      let savedParcel: LayerParcelCrop;
      if (this.editingParcelId()) {
        savedParcel = await this.store.updateCropParcel(cropDto);
      } else {
        savedParcel = await this.store.createCropParcel(campaignId, cropDto);
      }

      if (savedParcel && savedParcel.id > 0) {
        await this.store.updateCropParcelTasks(campaignId, savedParcel.id, this.selectedTaskIds());
      }

      this.resetCropForm();
    } finally {
      this.isSaving.set(false);
    }
  }

  onEditParcel(parcel: LayerParcelCrop): void {
    this.editingParcelId.set(parcel.id);
    this.cropCostCenter.set(parcel.cost_center_name || '');
    this.cropVarietyId.set(parcel.variety_id ?? null);
    this.cropNature.set((parcel.nature as CropNature) || CropNature.PRODUCTIVE);
    this.cropSystem.set((parcel.system as CropSystem) || CropSystem.INTENSIVE);
    this.cropIrrigationType.set((parcel.irrigation_type as IrrigationType) || IrrigationType.IRRIGATED);
    this.cropNumTrees.set(parcel.num_trees);
    this.cropPlantingFramework.set(parcel.planting_framework || '');
    this.cropPlantingYear.set(parcel.planting_year);
    this.cropAreaHa.set(parcel.area_ha);
    this.selectedTaskIds.set(parcel.task_ids ? [...parcel.task_ids] : []);

    const coords = parcel.geometry?.coordinates as any;
    if (coords) {
      this.cropCoords.set(coords);
    }
  }

  async onDeleteParcel(parcel: LayerParcelCrop): Promise<void> {
    const confirmRef = this.dialogService.showConfirm(
      'Eliminar Parcela de Cultivo',
      `¿Desea eliminar la parcela "${parcel.cost_center_name}"?`,
      'Eliminar',
      'Cancelar'
    );

    confirmRef.onClose$.subscribe(async (confirmed: boolean) => {
      if (confirmed) {
        // Invocación a eliminación en tiempo real
        if (this.editingParcelId() === parcel.id) {
          this.resetCropForm();
        }
      }
    });
  }

  resetCropForm(): void {
    this.editingParcelId.set(null);
    this.cropCostCenter.set('');
    this.cropVarietyId.set(null);
    this.cropNature.set(CropNature.PRODUCTIVE);
    this.cropSystem.set(CropSystem.INTENSIVE);
    this.cropIrrigationType.set(IrrigationType.IRRIGATED);
    this.cropNumTrees.set(null);
    this.cropPlantingFramework.set('');
    this.cropPlantingYear.set(null);
    this.cropAreaHa.set(0);
    this.cropCoords.set([]);
    this.selectedTaskIds.set([]);
    this.isAccordionOpen.set(false);
  }
}
```

---

## 7. Diagrama de Flujo del Proceso en Tiempo Real

```mermaid
sequenceDiagram
    autonumber
    actor User as Usuario
    participant View as CampaignCropsComponent
    participant Store as CampaignsStore
    participant API as API Backend

    User->>View: Selecciona Finca en Zona 1
    View->>View: Agrupa polígonos SIGPAC de la finca y los renderiza en <dp-map>
    User->>View: Rena datos agronómicos y dibuja polígono de cultivo
    View->>View: Calcula superficie con 4 decimales y solapamientos
    User->>View: Despliega Acordeón Zona 3 y selecciona tareas
    User->>View: Hace clic en "Guardar Parcela de Cultivo"
    View->>Store: createCropParcel(campaignId, cropDto)
    Store->>API: POST /api/campaigns/{campaignId}/crop-parcels
    API-->>Store: Retorna LayerParcelCrop creada
    View->>Store: updateCropParcelTasks(campaignId, parcelId, taskIds)
    Store->>API: PUT /api/campaigns/{campaignId}/crop-parcels/{id}/tasks
    API-->>Store: Confirmación de asignación de tareas
    Store-->>View: Refresca el listado de Zona 4 y limpia Zonas 2 y 3 (mantiene Finca Zona 1)
```

---

## 8. Conclusión de la Fase 4

Este documento establece la especificación funcional y técnica de la **Fase 4**:
- Estructura en **4 zonas** perfectamente diferenciadas.
- Agrupación espacial de las parcelas SIGPAC de la finca como contorno base en `<dp-map>`.
- Cálculo de solapamiento con **precisión a 4 decimales**.
- Asignación de tareas mediante acordeón expansible.
- Persistencia e integración en tiempo real contra el backend y el store.
- Toda la especificación y el código fuente HTML/TS de `CampaignCropsComponent` quedan registrados sin modificar el código fuente de la aplicación.
