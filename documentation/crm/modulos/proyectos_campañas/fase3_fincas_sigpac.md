# Fase 3: Especificación Funcional y Técnica de la Pestaña Fincas y Parcelas SIGPAC / IFAP

**Proyecto**: LaboreBox CMS / CRM (Angular 21)  
**Módulo**: Proyectos y Campañas  
**Fecha**: 15 de Agosto de 2026  
**Ubicación**: `documentation/proyectos_campañas/fase3_fincas_sigpac.md`  

---

## 1. Resumen Ejecutivo y Objetivos de la Fase 3

El objetivo de la **Fase 3** es la especificación e implementación completa de la pestaña **Fincas y SIGPAC** (`CampaignFarmsComponent`) dentro del Editor de Campañas (`CampaignEditorComponent`).

### Requisitos Funcionales Clave
1. **Estructura en 3 Zonas Diferenciadas**:
   - **Zona 1 (Superior - Selector y Alta de Finca)**: Selector dinámico de fincas asociadas a la campaña actual, con la opción integrada de `"Crear nueva finca"`.
   - **Zona 2 (Intermedia - Edición SIGPAC / IFAP con Mapa a la Derecha)**: Formulario a la izquierda para los datos atributivos de la parcela SIGPAC y visor cartográfico interactivo `<dp-map>` a la derecha con capa SIGPAC/IFAP activa.
   - **Zona 3 (Inferior - Listado de Parcelas SIGPAC de la Finca Seleccionada)**: Grilla de datos `as-data-table` que muestra únicamente las parcelas SIGPAC pertencientes a la finca actualmente seleccionada en la Zona 1.
2. **Aprovechamiento y Reutilización de Código Existente (`farms/campaign-farms.component.ts`)**:
   - Se reutiliza la captura del handler catastral `onParcelSelected(parcel: MapSelectedParcel)` del visor `<dp-map>`.
   - Se aprovecha la función utilitaria `extractPlotCode(plot)` y el formateo de polígonos de referencia `referencePolygons` (inversión de coordenadas `[lng, lat]` a `[lat, lng]`).
   - Se mantiene la señal de advertencia por duplicados `duplicatePlotWarning`.
3. **Persistencia en Tiempo Real (Real-Time Server Sync)**:
   - Se refactoriza la interacción con el store para enviar peticiones inmediatas contra la API (`POST /api/campaigns/{campaignId}/farms`, `POST /api/sigpac-plots`) al guardar en cada una de las 3 zonas.

---

## 2. Auditoría de Endpoints del Backend (`api_2026` vs Swagger)

Las operaciones de la Fase 3 ejecutan peticiones directas a los siguientes endpoints:

| Operación | Método HTTP y Endpoint | Descripción / Contrato |
|---|---|---|
| **Crear Finca** | `POST /api/campaigns/{campaignId}/farms` | Crea una finca asociada a la campaña activa. Body: `{ campaign_id, name, address }` |
| **Listar Fincas** | `GET /api/campaigns/{campaignId}/farms` | Obtiene el listado de fincas vinculadas a la campaña. |
| **Crear Parcela SIGPAC** | `POST /api/sigpac-plots` | Crea una parcela SIGPAC vinculada a la finca seleccionada. Body: `{ farm_id, code, name, sigpac_type, area_ha, geometry, entity_id }` |
| **Listar SIGPAC por Campaña** | `GET /api/campaigns/{campaignId}/sigpac-plots` | Recupera todas las parcelas SIGPAC creadas en la campaña. |
| **Editar Parcela SIGPAC** | `PATCH /api/sigpac-plots/{id}` | Modifica una parcela SIGPAC existente. |
| **Eliminar Parcela SIGPAC** | `DELETE /api/sigpac-plots/{id}` | Elimina físicamente la parcela SIGPAC. |

---

## 3. DTOs y EntitySignals Involucrados

### 3.1 DTO de Finca (`Farm` & `FarmSignal`)
Contrato de datos de la finca: `id`, `campaign_id`, `name`, `address`, `created_at`.

### 3.2 DTO de Parcela SIGPAC (`SigpacPlot` & `SigpacPlotSignal`)
Contrato de datos de la parcela catastral:
- `id`: Identificador numérico.
- `farm_id`: ID de la finca a la que pertenece (clave foránea).
- `code`: Código alfanumérico catastral SIGPAC o IFAP (ej. `"04038A00100012"`).
- `name`: Denominación descriptiva.
- `sigpac_type`: Tipo de cartografía (`"ES"` para SIGPAC España, `"PT"` para IFAP Portugal).
- `area_ha`: Superficie oficial en hectáreas.
- `geometry`: Polígono GeoJSON (`GeoPolygon`) en coordenadas geográficas WGS84 `[longitud, latitud]`.
- `entity_id`: Identificador de entidad cliente.

---

## 4. Métodos Requeridos en `CampaignsStore`

El store de campañas (`CampaignsStore`) proporciona las siguientes funciones de persistencia y filtrado reactivo:

```typescript
// Métodos de Fincas
async function createFarm(campaignId: number, farm: Farm): Promise<Farm> { ... }
async function loadFarms(campaignId: number): Promise<void> { ... }

// Métodos de Parcelas SIGPAC
async function createSigpacPlot(plot: SigpacPlot): Promise<SigpacPlot> { ... }
async function updateSigpacPlot(plot: SigpacPlot): Promise<SigpacPlot> { ... }
async function deleteSigpacPlot(plotId: number): Promise<boolean> { ... }
async function loadSigpacPlots(campaignId: number): Promise<void> { ... }
```

---

## 5. Especificación Completa de Componentes y Código Fuente

### 5.1 Vista `CampaignFarmsComponent`

El componente se organiza horizontal y verticalmente en tres zonas estrictamente delimitadas:

#### `campaign-farms.component.html`
```html
<div class="farms-container">
  
  <!-- ══════════════════════════════════════════════════════════════════════ -->
  <!-- ZONA 1: Selector y Alta de Fincas                                     -->
  <!-- ══════════════════════════════════════════════════════════════════════ -->
  <div class="zone-card farm-selector-zone">
    <div class="zone-header">
      <span class="material-icons zone-icon">domain</span>
      <h2>1. Finca Seleccionada</h2>
    </div>

    <div class="farm-selector-grid">
      <div class="field-container">
        <label for="farm-select" class="form-label">Seleccionar Finca *</label>
        <select
          id="farm-select"
          class="form-control-select"
          [value]="selectedFarmId() || ''"
          (change)="onFarmSelectChange($event)"
        >
          <option value="" disabled>-- Seleccione una finca --</option>
          @for (farm of farms(); track farm.id) {
            <option [value]="farm.id">{{ farm.name }} ({{ farm.address }})</option>
          }
          <option value="__new__" class="option-create">+ Crear nueva finca</option>
        </select>
      </div>
    </div>

    <!-- Formulario Desplegable para Alta de Nueva Finca -->
    @if (showAddFarmForm()) {
      <div class="new-farm-form card-sub">
        <h3>Alta de Nueva Finca</h3>
        <div class="form-grid-2col">
          <d-input
            label="Nombre de la Finca"
            type="text"
            [field]="newFarmName"
            [required]="true"
            id="new-farm-name"
          />
          <d-input
            label="Dirección / Ubicación"
            type="text"
            [field]="newFarmAddress"
            [required]="true"
            id="new-farm-address"
          />
        </div>
        <div class="form-actions-right">
          <dp-button variant="secondary" icon="close" (onClick)="cancelAddFarm()">
            Cancelar
          </dp-button>
          <dp-button variant="primary" icon="check" [loading]="isSavingFarm()" (onClick)="saveNewFarm()">
            Guardar Finca
          </dp-button>
        </div>
      </div>
    }
  </div>

  <!-- ══════════════════════════════════════════════════════════════════════ -->
  <!-- ZONA 2: Edición de Parcela SIGPAC / IFAP con Mapa a la Derecha         -->
  <!-- ══════════════════════════════════════════════════════════════════════ -->
  @if (selectedFarmId() && selectedFarmId()! > 0) {
    <div class="zone-card sigpac-editor-zone">
      <div class="zone-header">
        <span class="material-icons zone-icon">map</span>
        <h2>2. Edición de Parcela SIGPAC / IFAP</h2>
      </div>

      <div class="editor-split-layout">
        <!-- Columna Izquierda: Formulario de la Parcela -->
        <div class="editor-form-col">
          <d-form>
            <div class="form-grid-single">
              <d-input
                label="Código SIGPAC / IFAP"
                type="text"
                [field]="plotCode"
                [required]="true"
                id="sigpac-code"
              />
              <d-input
                label="Nombre de la Parcela"
                type="text"
                [field]="plotName"
                [required]="true"
                id="sigpac-name"
              />
              <div class="form-row-2col">
                <div class="field-container">
                  <label for="sigpac-type" class="form-label">Tipo Sistema</label>
                  <select
                    id="sigpac-type"
                    class="form-control-select"
                    [value]="plotType()"
                    (change)="plotType.set($any($event.target).value)"
                  >
                    <option value="ES">ES - SIGPAC España</option>
                    <option value="PT">PT - IFAP Portugal</option>
                  </select>
                </div>
                <d-input
                  label="Superficie (HA)"
                  type="number"
                  [field]="plotAreaHa"
                  [required]="true"
                  id="sigpac-area"
                />
              </div>
            </div>

            <!-- Aviso de Duplicado -->
            @if (duplicatePlotWarning()) {
              <div class="alert-warning">
                <span class="material-icons">warning</span>
                La parcela seleccionada ya se encuentra registrada en esta finca.
              </div>
            }

            <div class="form-actions-right mt-3">
              @if (editingPlotId()) {
                <dp-button variant="secondary" icon="clear" (onClick)="resetPlotForm()">
                  Cancelar Edición
                </dp-button>
              }
              <dp-button
                variant="primary"
                icon="save"
                [loading]="isSavingPlot()"
                (onClick)="saveSigpacPlot()"
              >
                {{ editingPlotId() ? 'Actualizar Parcela' : 'Guardar Parcela' }}
              </dp-button>
            </div>
          </d-form>
        </div>

        <!-- Columna Derecha: Mapa Interactivo Cartográfico -->
        <div class="editor-map-col">
          <dp-map
            [latitude]="mapLatitude()"
            [longitude]="mapLongitude()"
            [zoom]="mapZoom()"
            [identifyParcels]="true"
            [polygons]="referencePolygons()"
            (parcelSelected)="onParcelSelectedFromMap($event)"
          />
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- ZONA 3: Listado de Parcelas SIGPAC de la Finca Seleccionada            -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div class="zone-card sigpac-table-zone">
      <div class="zone-header">
        <span class="material-icons zone-icon">format_list_bulleted</span>
        <h2>3. Parcelas SIGPAC de la Finca: {{ activeFarmName() }}</h2>
      </div>

      <ast-data-table [data]="farmSigpacPlots()" [loading]="store.isLoading()">
        <ast-data-column field="code" header="Código SIGPAC" sortable />
        <ast-data-column field="name" header="Nombre Parcela" sortable />
        <ast-data-column field="sigpac_type" header="Sistema" sortable />
        <ast-data-column field="area_ha" header="Superficie (ha)" sortable />

        <ast-data-column header="Acciones">
          <ng-template #cell let-row>
            <div class="action-buttons">
              <dp-button variant="secondary" icon="edit" (onClick)="onEditPlot(row)" title="Editar Parcela" />
              <dp-button variant="danger" icon="delete" (onClick)="onDeletePlot(row)" title="Eliminar Parcela" />
            </div>
          </ng-template>
        </ast-data-column>
      </ast-data-table>

      <ast-table-totals [totalRecords]="farmSigpacPlots().length" />
    </div>
  } @else {
    <div class="empty-state-card">
      <span class="material-icons icon-large">info</span>
      <p>Seleccione o cree una finca en la Zona 1 para gestionar sus parcelas SIGPAC / IFAP.</p>
    </div>
  }
</div>
```

#### `campaign-farms.component.ts`
```typescript
import { Component, inject, signal, computed, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CampaignsStore } from '@store/campaigns.store';
import { LanguageStore } from '@store/language.store';
import { DpFormComponent } from '@sharedComponents/dp-form/dp-form.component';
import { DpInputComponent } from '@sharedComponents/dp-form/dp-input.component';
import { DpButtonComponent } from '@components/dp-button/dp-button.component';
import { DpMapComponent } from '@sharedComponents/dp-map/dp-map.component';
import { MapSelectedParcel } from '@sharedComponents/dp-map/types';
import {
  AstDataTableComponent,
  AstDataColumnComponent,
  AstTableTotalsComponent
} from '@sharedComponents/as-data-table';
import { DpDialogService } from '@sharedComponents/dp-dialog/dp-dialog.service';
import { Farm } from '@dtos/projects/farm';
import { SigpacPlot } from '@dtos/projects/sigpac-plot';
import { GeoPolygon } from '@dtos/shared/geo-polygon';

@Component({
  selector: 'app-campaign-farms',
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
  templateUrl: './campaign-farms.component.html',
  styleUrl: './campaign-farms.component.css'
})
export class CampaignFarmsComponent implements OnInit {
  readonly store = inject(CampaignsStore);
  readonly lang = inject(LanguageStore);
  private readonly dialogService = inject(DpDialogService);

  @ViewChild(DpFormComponent) formComponent!: DpFormComponent;

  // ── Estado de Zona 1: Fincas ──
  farms = this.store.editorFarms;
  selectedFarmId = signal<number | null>(null);
  showAddFarmForm = signal<boolean>(false);
  isSavingFarm = signal<boolean>(false);

  newFarmName = signal<string>('');
  newFarmAddress = signal<string>('');

  // ── Estado de Zona 2: Formulario SIGPAC ──
  editingPlotId = signal<number | null>(null);
  plotCode = signal<string>('');
  plotName = signal<string>('');
  plotType = signal<string>('ES');
  plotAreaHa = signal<number>(0);
  plotGeometry = signal<[number, number][]>([]);
  duplicatePlotWarning = signal<boolean>(false);
  isSavingPlot = signal<boolean>(false);

  // ── Estado de Mapa Cartográfico ──
  mapLatitude = signal<number>(40.416775);
  mapLongitude = signal<number>(-3.703790);
  mapZoom = signal<number>(14);

  // ── Computados de Filtrado ──
  activeFarmName = computed(() => {
    const id = this.selectedFarmId();
    const farm = this.farms().find(f => f.id === id);
    return farm ? farm.name : '';
  });

  // Parcelas SIGPAC de la Finca Seleccionada (Zona 3)
  farmSigpacPlots = computed(() => {
    const farmId = this.selectedFarmId();
    if (!farmId) return [];
    return this.store.editorSigpacPlots().filter(p => p.farm_id === farmId);
  });

  // Polígonos formateados para renderizar en <dp-map>
  referencePolygons = computed(() => {
    return this.farmSigpacPlots()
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
      await this.store.loadFarms(campaignId);
      await this.store.loadSigpacPlots(campaignId);
    }
    const currentFarms = this.farms();
    if (currentFarms.length > 0) {
      this.selectedFarmId.set(currentFarms[0].id);
    }
  }

  // ── Operaciones Zona 1: Fincas ──

  onFarmSelectChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === '__new__') {
      this.showAddFarmForm.set(true);
    } else {
      this.showAddFarmForm.set(false);
      this.selectedFarmId.set(Number(value));
      this.resetPlotForm();
    }
  }

  cancelAddFarm(): void {
    this.showAddFarmForm.set(false);
    this.newFarmName.set('');
    this.newFarmAddress.set('');
  }

  async saveNewFarm(): Promise<void> {
    const name = this.newFarmName().trim();
    if (!name) return;

    this.isSavingFarm.set(true);
    try {
      const campaignId = this.store.editorCampaign().id;
      const farmDto = new Farm({
        campaign_id: campaignId,
        name,
        address: this.newFarmAddress().trim()
      });

      const created = await this.store.createFarm(campaignId, farmDto);
      if (created && created.id > 0) {
        this.selectedFarmId.set(created.id);
        this.cancelAddFarm();
      }
    } finally {
      this.isSavingFarm.set(false);
    }
  }

  // ── Operaciones Zona 2: Selección y Edición SIGPAC ──

  onParcelSelectedFromMap(parcel: MapSelectedParcel): void {
    if (!parcel) return;

    const code = parcel.id || '';
    const exists = this.farmSigpacPlots().some(p => p.code === code && p.id !== this.editingPlotId());

    if (exists) {
      this.duplicatePlotWarning.set(true);
      return;
    }

    this.duplicatePlotWarning.set(false);
    this.plotCode.set(code);
    this.plotName.set(`Parcela ${this.farmSigpacPlots().length + 1} (${code})`);
    this.plotAreaHa.set(parcel.hareas || 1.0);
    this.plotGeometry.set(parcel.poligon || []);
  }

  async saveSigpacPlot(): Promise<void> {
    const farmId = this.selectedFarmId();
    if (!farmId) return;

    const code = this.plotCode().trim();
    if (!code) return;

    this.isSavingPlot.set(true);
    try {
      const geom = new GeoPolygon({
        type: 'Polygon',
        coordinates: this.plotGeometry(),
        source: 'sigpac',
        area_ha: this.plotAreaHa()
      });

      if (this.editingPlotId()) {
        const plotDto = new SigpacPlot({
          id: this.editingPlotId()!,
          farm_id: farmId,
          code,
          name: this.plotName().trim(),
          sigpac_type: this.plotType(),
          area_ha: this.plotAreaHa(),
          geometry: geom
        });
        await this.store.updateSigpacPlot(plotDto);
      } else {
        const plotDto = new SigpacPlot({
          farm_id: farmId,
          code,
          name: this.plotName().trim(),
          sigpac_type: this.plotType(),
          area_ha: this.plotAreaHa(),
          geometry: geom
        });
        await this.store.createSigpacPlot(plotDto);
      }

      this.resetPlotForm();
    } finally {
      this.isSavingPlot.set(false);
    }
  }

  onEditPlot(plot: SigpacPlot): void {
    this.editingPlotId.set(plot.id);
    this.plotCode.set(plot.code);
    this.plotName.set(plot.name);
    this.plotType.set(plot.sigpac_type || 'ES');
    this.plotAreaHa.set(plot.area_ha);
    this.plotGeometry.set(plot.geometry?.coordinates as any || []);
  }

  async onDeletePlot(plot: SigpacPlot): Promise<void> {
    const confirmRef = this.dialogService.showConfirm(
      'Eliminar Parcela SIGPAC',
      `¿Desea eliminar la parcela "${plot.name}" (${plot.code})?`,
      'Eliminar',
      'Cancelar'
    );

    confirmRef.onClose$.subscribe(async (confirmed: boolean) => {
      if (confirmed) {
        await this.store.deleteSigpacPlot(plot.id);
        if (this.editingPlotId() === plot.id) {
          this.resetPlotForm();
        }
      }
    });
  }

  resetPlotForm(): void {
    this.editingPlotId.set(null);
    this.plotCode.set('');
    this.plotName.set('');
    this.plotType.set('ES');
    this.plotAreaHa.set(0);
    this.plotGeometry.set([]);
    this.duplicatePlotWarning.set(false);
  }
}
```

---

## 6. Diagrama de Flujo del Guardado en Tiempo Real

```mermaid
sequenceDiagram
    autonumber
    actor User as Usuario
    participant View as CampaignFarmsComponent
    participant Store as CampaignsStore
    participant API as API Backend

    rect rgb(240, 248, 255)
    note over User,API: 1. Alta de Finca en Tiempo Real (Zona 1)
    User->>View: Selecciona "+ Crear nueva finca" en el selector
    User->>View: Ingresa nombre y dirección, hace clic en "Guardar Finca"
    View->>Store: createFarm(campaignId, farmDto)
    Store->>API: POST /api/campaigns/{campaignId}/farms
    API-->>Store: Retorna Farm creada con ID real
    Store-->>View: Actualiza editorFarms y auto-selecciona la nueva finca
    end

    rect rgb(245, 255, 245)
    note over User,API: 2. Alta / Edición de Parcela SIGPAC en Tiempo Real (Zona 2 y 3)
    User->>View: Selecciona parcela en mapa cartográfico <dp-map>
    View->>View: Auto-completa código, nombre y geometría en formulario
    User->>View: Hace clic en "Guardar Parcela"
    View->>Store: createSigpacPlot(plotDto)
    Store->>API: POST /api/sigpac-plots
    API-->>Store: Retorna SigpacPlot persistida
    Store-->>View: Actualiza listado de Zona 3 y limpia campos (mantiene finca activa)
    end
```

---

## 7. Conclusión de la Fase 3

El presente documento especifica funcional y técnicamente la **Fase 3**:
- Queda estructurada la pestaña en **3 zonas bien delimitadas**: Selector de Finca, Edición SIGPAC con Mapa, y Listado de Parcelas de la Finca Seleccionada.
- Se implementa la **persistencia en tiempo real** directamente contra el backend y el store en cada acción.
- Toda la arquitectura, componentes compartidos (`<dp-map>`, `as-data-table`, `d-form`, `dp-button`) y código fuente HTML/TS quedan completamente asentados sin modificar el código fuente del proyecto.
