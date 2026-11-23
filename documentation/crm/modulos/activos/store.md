# Store Reactivo — Módulo de Activos (LaboreBox CMS)

Este documento contiene la propuesta técnica completa y la implementación en TypeScript de **`AssetsStore`** (`src/app/core/store/assets.store.ts`), desarrollado con **`@ngrx/signals` (SignalStore)**, integración con Redux DevTools (`withDevtools`), clases puras `BaseDto` / `BaseSignal` y persistencia reactiva.

---

## 1. Diseño de Estado e Interfaz (`AssetsState`)

El store centraliza:
1. **Listado Principal y Catálogo Rápido:** Paginación de activos por proyecto con soporte de filtros por naturaleza, actividad y estado operativo.
2. **Buffer de Edición:** Edición reactiva del activo activo mediante su clase espejo `AssetSignal`.
3. **Pólizas de Seguro:** Sub-colección histórica de pólizas asociadas al activo seleccionado.
4. **Cuadro Contable y Resumen de Amortización:** Gestión de periodos liquidables, generación automática de planes y resumen analítico del proyecto.

---

## 2. Código Fuente Completo (`src/app/core/store/assets.store.ts`)

```typescript
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { ApiService } from '@services/api.service';
import { EndPoints, buildUrl } from '@services/EndPoints';
import { LoadDataEvent } from '@sharedComponents/as-data-table';
import { Asset, AssetSignal } from '@dtos/assets/asset';
import { AssetInsurancePolicy } from '@dtos/assets/asset-insurance-policy';
import { AssetAmortization } from '@dtos/assets/asset-amortization';
import {
  AssetSimpleDto,
  AssetAmortizationSummaryDto,
  GenerateAmortizationPlanRequest,
} from '@dtos/assets/asset-dtos';
import { withDevtools } from './features/devtools.feature';

export interface AssetsState {
  assetsList: Asset[];
  totalAssets: number;
  simpleAssetsList: AssetSimpleDto[];
  selectedAsset: Asset | null;
  editorAsset: AssetSignal;
  insurancePolicies: AssetInsurancePolicy[];
  selectedPolicy: AssetInsurancePolicy | null;
  amortizations: AssetAmortization[];
  amortizationSummary: AssetAmortizationSummaryDto | null;
  isLoading: boolean;
  isSaving: boolean;
}

const initialState: AssetsState = {
  assetsList: [],
  totalAssets: 0,
  simpleAssetsList: [],
  selectedAsset: null,
  editorAsset: new AssetSignal(),
  insurancePolicies: [],
  selectedPolicy: null,
  amortizations: [],
  amortizationSummary: null,
  isLoading: false,
  isSaving: false,
};

export const AssetsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withDevtools('AssetsStore'),
  withMethods((store, api = inject(ApiService)) => ({

    // =========================================================================
    // 1. LISTADOS Y CONSULTAS DE ACTIVOS
    // =========================================================================

    /**
     * Carga el listado paginado y filtrado de activos de un proyecto.
     */
    async loadAssets(projectId: number, event?: LoadDataEvent): Promise<void> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.projectAssetsList, { projectId });
        const isFirstPageOrFilter = !event || event.page === 0;
        
        const response = await api.postList<Asset[]>(
          { url },
          { ...event, withTotals: isFirstPageOrFilter },
          Asset
        );

        if (response && !response.error) {
          patchState(store, {
            assetsList: response.data || [],
            totalAssets: response.totalRegs ?? response.total ?? store.totalAssets(),
            isLoading: false,
          });
        } else {
          patchState(store, { isLoading: false });
        }
      } catch (error) {
        console.error('Error cargando activos del proyecto:', error);
        patchState(store, { isLoading: false });
      }
    },

    /**
     * Carga el catálogo simple de activos para selectores y combos.
     */
    async loadSimpleList(projectId: number): Promise<AssetSimpleDto[]> {
      try {
        const url = buildUrl(EndPoints.projectAssetsSimpleList, { projectId });
        const response = await api.get<AssetSimpleDto[]>({ url }, AssetSimpleDto);
        if (response && !response.error && response.data) {
          patchState(store, { simpleAssetsList: response.data });
          return response.data;
        }
        return [];
      } catch (error) {
        console.error('Error cargando simple list de activos:', error);
        return [];
      }
    },

    /**
     * Carga el detalle completo de un activo y lo prepara en el editor.
     */
    async loadAssetDetail(id: number): Promise<Asset | null> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.assetDetail, { id });
        const response = await api.get<Asset>({ url }, Asset);

        if (response && !response.error && response.data) {
          const asset = response.data;
          const editorSignal = asset.toSignal();
          editorSignal.persist(); // Snapshot para dirty checking

          patchState(store, {
            selectedAsset: asset,
            editorAsset: editorSignal,
            insurancePolicies: asset.insurance_policies || [],
            amortizations: asset.amortizations || [],
            isLoading: false,
          });
          return asset;
        }
        patchState(store, { isLoading: false });
        return null;
      } catch (error) {
        console.error('Error cargando detalle de activo:', error);
        patchState(store, { isLoading: false });
        return null;
      }
    },

    /**
     * Inicializa un nuevo activo vacío en el editor.
     */
    initNewAsset(projectId?: number): void {
      const freshAsset = new Asset({
        project_id: projectId ?? null,
        is_active: true,
      });
      const editorSignal = freshAsset.toSignal();
      editorSignal.persist();

      patchState(store, {
        selectedAsset: null,
        editorAsset: editorSignal,
        insurancePolicies: [],
        amortizations: [],
      });
    },

    // =========================================================================
    // 2. CREACIÓN, ACTUALIZACIÓN Y BORRADO DE ACTIVOS
    // =========================================================================

    /**
     * Registra un nuevo activo en el proyecto.
     */
    async createAsset(projectId: number): Promise<Asset | null> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.projectAssets, { projectId });
        const payload = store.editorAsset().toDto();

        const response = await api.post<Asset>({ url, body: payload }, Asset);
        if (response && !response.error && response.data) {
          const created = response.data;
          patchState(store, {
            assetsList: [created, ...store.assetsList()],
            totalAssets: store.totalAssets() + 1,
            selectedAsset: created,
            isSaving: false,
          });
          return created;
        }
        patchState(store, { isSaving: false });
        return null;
      } catch (error) {
        console.error('Error creando activo:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },

    /**
     * Actualiza parcialmente el activo actual mediante PATCH (solo cambios detectados).
     */
    async updateAsset(id: number): Promise<Asset | null> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.assetDetail, { id });
        const patchPayload = store.editorAsset().toPatch();

        if (Object.keys(patchPayload).length === 0) {
          patchState(store, { isSaving: false });
          return store.selectedAsset();
        }

        const response = await api.patch<Asset>({ url, body: patchPayload }, Asset);
        if (response && !response.error && response.data) {
          const updated = response.data;
          store.editorAsset().persist();

          patchState(store, {
            selectedAsset: updated,
            assetsList: store.assetsList().map(a => a.id === id ? updated : a),
            isSaving: false,
          });
          return updated;
        }
        patchState(store, { isSaving: false });
        return null;
      } catch (error) {
        console.error('Error actualizando activo:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },

    /**
     * Da de baja lógica o elimina el activo.
     */
    async deleteAsset(id: number): Promise<boolean> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.assetDetail, { id });
        const response = await api.delete<boolean>({ url });

        if (response && !response.error) {
          patchState(store, {
            assetsList: store.assetsList().filter(a => a.id !== id),
            totalAssets: Math.max(0, store.totalAssets() - 1),
            selectedAsset: store.selectedAsset()?.id === id ? null : store.selectedAsset(),
            isLoading: false,
          });
          return true;
        }
        patchState(store, { isLoading: false });
        return false;
      } catch (error) {
        console.error('Error eliminando activo:', error);
        patchState(store, { isLoading: false });
        return false;
      }
    },

    // =========================================================================
    // 3. GESTIÓN DE PÓLIZAS DE SEGURO (INSURANCE POLICIES)
    // =========================================================================

    /**
     * Carga el histórico de pólizas del activo.
     */
    async loadInsurancePolicies(assetId: number): Promise<void> {
      try {
        const url = buildUrl(EndPoints.assetInsurancePolicies, { assetId });
        const response = await api.get<AssetInsurancePolicy[]>({ url }, AssetInsurancePolicy);
        if (response && !response.error && response.data) {
          patchState(store, { insurancePolicies: response.data });
        }
      } catch (error) {
        console.error('Error cargando pólizas de seguro:', error);
      }
    },

    /**
     * Registra una nueva póliza de seguro para el activo.
     */
    async addInsurancePolicy(assetId: number, policy: Partial<AssetInsurancePolicy>): Promise<AssetInsurancePolicy | null> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.assetInsurancePolicies, { assetId });
        const response = await api.post<AssetInsurancePolicy>({ url, body: policy }, AssetInsurancePolicy);

        if (response && !response.error && response.data) {
          const created = response.data;
          patchState(store, {
            insurancePolicies: [created, ...store.insurancePolicies()],
            isSaving: false,
          });
          return created;
        }
        patchState(store, { isSaving: false });
        return null;
      } catch (error) {
        console.error('Error registrando póliza de seguro:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },

    /**
     * Modifica parcialmente una póliza existente.
     */
    async updateInsurancePolicy(assetId: number, policyId: number, patch: Partial<AssetInsurancePolicy>): Promise<boolean> {
      try {
        const url = buildUrl(EndPoints.assetInsurancePolicyDetail, { assetId, policyId });
        const response = await api.patch<AssetInsurancePolicy>({ url, body: patch }, AssetInsurancePolicy);

        if (response && !response.error && response.data) {
          const updated = response.data;
          patchState(store, {
            insurancePolicies: store.insurancePolicies().map(p => p.id === policyId ? updated : p),
          });
          return true;
        }
        return false;
      } catch (error) {
        console.error('Error actualizando póliza:', error);
        return false;
      }
    },

    /**
     * Elimina una póliza del historial.
     */
    async deleteInsurancePolicy(assetId: number, policyId: number): Promise<boolean> {
      try {
        const url = buildUrl(EndPoints.assetInsurancePolicyDetail, { assetId, policyId });
        const response = await api.delete<boolean>({ url });

        if (response && !response.error) {
          patchState(store, {
            insurancePolicies: store.insurancePolicies().filter(p => p.id !== policyId),
          });
          return true;
        }
        return false;
      } catch (error) {
        console.error('Error eliminando póliza:', error);
        return false;
      }
    },

    // =========================================================================
    // 4. GESTIÓN DE AMORTIZACIONES Y CUADRO CONTABLE
    // =========================================================================

    /**
     * Carga el cuadro de amortizaciones del activo.
     */
    async loadAmortizations(assetId: number): Promise<void> {
      try {
        const url = buildUrl(EndPoints.assetAmortizations, { assetId });
        const response = await api.get<AssetAmortization[]>({ url }, AssetAmortization);
        if (response && !response.error && response.data) {
          patchState(store, { amortizations: response.data });
        }
      } catch (error) {
        console.error('Error cargando amortizaciones:', error);
      }
    },

    /**
     * Genera o simula el plan de amortizaciones para un activo patrimonial.
     */
    async generateAmortizationPlan(assetId: number, request: GenerateAmortizationPlanRequest): Promise<AssetAmortization[]> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.assetAmortizationGeneratePlan, { assetId });
        const response = await api.post<AssetAmortization[]>({ url, body: request.toDto() }, AssetAmortization);

        if (response && !response.error && response.data) {
          patchState(store, {
            amortizations: response.data,
            isSaving: false,
          });
          return response.data;
        }
        patchState(store, { isSaving: false });
        return [];
      } catch (error) {
        console.error('Error generando plan de amortización:', error);
        patchState(store, { isSaving: false });
        return [];
      }
    },

    /**
     * Cierra y asienta un periodo de amortización en PyG.
     */
    async postAmortizationPeriod(assetId: number, id: number, notes?: string): Promise<AssetAmortization | null> {
      try {
        const url = buildUrl(EndPoints.assetAmortizationPost, { assetId, id });
        const response = await api.post<AssetAmortization>({ url, body: { notes } }, AssetAmortization);

        if (response && !response.error && response.data) {
          const posted = response.data;
          patchState(store, {
            amortizations: store.amortizations().map(a => a.id === id ? posted : a),
          });
          return posted;
        }
        return null;
      } catch (error) {
        console.error('Error asentando periodo de amortización:', error);
        return null;
      }
    },

    /**
     * Consulta el resumen agregado de amortizaciones del proyecto por ejercicio fiscal.
     */
    async loadAmortizationSummary(projectId: number, fiscalYear?: number): Promise<AssetAmortizationSummaryDto | null> {
      try {
        const year = fiscalYear ?? new Date().getFullYear();
        const url = `${buildUrl(EndPoints.projectAmortizationSummary, { projectId })}?fiscal_year=${year}`;
        const response = await api.get<AssetAmortizationSummaryDto>({ url }, AssetAmortizationSummaryDto);

        if (response && !response.error && response.data) {
          patchState(store, { amortizationSummary: response.data });
          return response.data;
        }
        return null;
      } catch (error) {
        console.error('Error cargando resumen de amortizaciones:', error);
        return null;
      }
    },

  }))
);
```
