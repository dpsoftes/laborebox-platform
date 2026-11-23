# Store Reactivo — Proveedores en Proyecto (LaboreBox CMS)

Este documento contiene la propuesta técnica completa y la implementación en TypeScript de **`ProjectProvidersStore`** (`src/app/core/store/project-providers.store.ts`), desarrollado con **`@ngrx/signals` (SignalStore)**, integración con Redux DevTools (`withDevtools`), clases puras `BaseDto` / `BaseSignal` y dirty checking reactivo.

---

## 1. Diseño de Estado e Interfaz (`ProjectProvidersState`)

El store administra:
1. **Listado de Proveedores:** Colección paginada de proveedores del proyecto activo con conteo computado de tarifas.
2. **Candidatos Disponibles:** Sujetos con rol `PROVIDER` disponibles para el modal de vinculación.
3. **Editor de Proveedor y Tarifas:** Selección reactiva (`ProjectProviderSignal`), desglose histórico de tarifas (`ProjectProviderRateSignal[]`) y catálogo de tareas con sus unidades de coste admitidas (`TaskWithCostsDto[]`).

---

## 2. Código Fuente Completo (`src/app/core/store/project-providers.store.ts`)

```typescript
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { ApiService } from '@services/api.service';
import { EndPoints, buildUrl } from '@services/EndPoints';
import { LoadDataEvent } from '@sharedComponents/as-data-table';
import { ProjectProvider, ProjectProviderSignal } from '@dtos/projects/project-provider';
import { ProjectProviderRate, ProjectProviderRateSignal } from '@dtos/projects/project-provider-rate';
import {
  AvailableProviderSubjectDto,
  TaskWithCostsDto,
  ProjectProviderCreateRequest,
  ProjectProviderRateCreateRequest,
  ProjectProviderRateUpdateRequest,
} from '@dtos/projects/project-provider-dtos';
import { withDevtools } from './features/devtools.feature';

export interface ProjectProvidersState {
  providersList: ProjectProvider[];
  totalProviders: number;
  selectedProvider: ProjectProvider | null;
  editorProvider: ProjectProviderSignal;
  availableSubjects: AvailableProviderSubjectDto[];
  tasksWithCosts: TaskWithCostsDto[];
  editorRates: ProjectProviderRate[];
  selectedRate: ProjectProviderRate | null;
  editorRate: ProjectProviderRateSignal;
  isLoading: boolean;
  isSaving: boolean;
}

const initialState: ProjectProvidersState = {
  providersList: [],
  totalProviders: 0,
  selectedProvider: null,
  editorProvider: new ProjectProviderSignal(),
  availableSubjects: [],
  tasksWithCosts: [],
  editorRates: [],
  selectedRate: null,
  editorRate: new ProjectProviderRateSignal(),
  isLoading: false,
  isSaving: false,
};

export const ProjectProvidersStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withDevtools('ProjectProvidersStore'),
  withMethods((store, api = inject(ApiService)) => ({

    // =========================================================================
    // 1. CATÁLOGOS AUXILIARES Y SUJETOS DISPONIBLES
    // =========================================================================

    /**
     * Carga el catálogo de tareas con sus unidades de coste (withCosts=true).
     * [Subtarea 2.1 ClickUp]
     */
    async loadTasksWithCosts(): Promise<TaskWithCostsDto[]> {
      try {
        const url = `${EndPoints.tasksSimpleList}?withCosts=true`;
        const response = await api.get<TaskWithCostsDto[]>({ url }, TaskWithCostsDto);
        if (response && !response.error && response.data) {
          patchState(store, { tasksWithCosts: response.data });
          return response.data;
        }
        return [];
      } catch (error) {
        console.error('Error cargando tareas con unidades de coste:', error);
        return [];
      }
    },

    /**
     * Carga el catálogo de sujetos con rol PROVIDER aún no vinculados al proyecto.
     * [Subtarea 2.3 ClickUp]
     */
    async loadAvailableSubjects(projectId: number): Promise<AvailableProviderSubjectDto[]> {
      try {
        const url = buildUrl(EndPoints.projectProvidersAvailableSubjects, { projectId });
        const response = await api.get<AvailableProviderSubjectDto[]>({ url }, AvailableProviderSubjectDto);
        if (response && !response.error && response.data) {
          patchState(store, { availableSubjects: response.data });
          return response.data;
        }
        return [];
      } catch (error) {
        console.error('Error cargando sujetos proveedores disponibles:', error);
        return [];
      }
    },

    // =========================================================================
    // 2. LISTADO Y CRUD DE VINCULACIONES DE PROVEEDOR
    // =========================================================================

    /**
     * Carga la lista paginada y filtrable de proveedores del proyecto.
     * [Subtarea 2.2 ClickUp]
     */
    async loadProviders(projectId: number, event?: LoadDataEvent): Promise<void> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.projectProvidersList, { projectId });
        const isFirstPageOrFilter = !event || event.page === 0;

        const response = await api.postList<ProjectProvider[]>(
          { url },
          { ...event, withTotals: isFirstPageOrFilter },
          ProjectProvider
        );

        if (response && !response.error) {
          patchState(store, {
            providersList: response.data || [],
            totalProviders: response.totalRegs ?? response.total ?? store.totalProviders(),
            isLoading: false,
          });
        } else {
          patchState(store, { isLoading: false });
        }
      } catch (error) {
        console.error('Error cargando proveedores del proyecto:', error);
        patchState(store, { isLoading: false });
      }
    },

    /**
     * Vincula un nuevo proveedor al proyecto.
     * [Subtarea 2.4 ClickUp]
     */
    async linkProvider(projectId: number, request: ProjectProviderCreateRequest): Promise<ProjectProvider | null> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.projectProviders, { projectId });
        const response = await api.post<ProjectProvider>(
          { url, body: request.toDto() },
          ProjectProvider
        );

        if (response && !response.error && response.data) {
          const created = response.data;
          patchState(store, {
            providersList: [created, ...store.providersList()],
            totalProviders: store.totalProviders() + 1,
            isSaving: false,
          });
          return created;
        }
        patchState(store, { isSaving: false });
        return null;
      } catch (error) {
        console.error('Error vinculando proveedor al proyecto:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },

    /**
     * Carga el detalle del proveedor y su histórico de tarifas.
     * [Subtarea 2.5 ClickUp]
     */
    async loadProviderDetail(projectId: number, id: number): Promise<ProjectProvider | null> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.projectProviderDetail, { projectId, id });
        const response = await api.get<ProjectProvider>({ url }, ProjectProvider);

        if (response && !response.error && response.data) {
          const provider = response.data;
          const editorSignal = provider.toSignal();
          editorSignal.persist();

          patchState(store, {
            selectedProvider: provider,
            editorProvider: editorSignal,
            editorRates: provider.rates || [],
            isLoading: false,
          });
          return provider;
        }
        patchState(store, { isLoading: false });
        return null;
      } catch (error) {
        console.error('Error cargando detalle del proveedor:', error);
        patchState(store, { isLoading: false });
        return null;
      }
    },

    /**
     * Actualiza el estado operativo (is_active) de un proveedor en el proyecto.
     * [Subtarea 2.6 ClickUp]
     */
    async toggleProviderStatus(projectId: number, id: number, isActive: boolean): Promise<boolean> {
      try {
        const url = buildUrl(EndPoints.projectProviderDetail, { projectId, id });
        const response = await api.put<ProjectProvider>({ url, body: { is_active: isActive } }, ProjectProvider);

        if (response && !response.error && response.data) {
          patchState(store, {
            providersList: store.providersList().map(p => p.id === id ? { ...p, is_active: isActive } : p),
            selectedProvider: store.selectedProvider()?.id === id ? { ...store.selectedProvider()!, is_active: isActive } : store.selectedProvider(),
          });
          return true;
        }
        return false;
      } catch (error) {
        console.error('Error actualizando estado del proveedor:', error);
        return false;
      }
    },

    /**
     * Desvincula un proveedor del proyecto.
     * [Subtarea 2.7 ClickUp]
     */
    async unlinkProvider(projectId: number, id: number): Promise<boolean> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.projectProviderDetail, { projectId, id });
        const response = await api.delete<boolean>({ url });

        if (response && !response.error) {
          patchState(store, {
            providersList: store.providersList().filter(p => p.id !== id),
            totalProviders: Math.max(0, store.totalProviders() - 1),
            selectedProvider: store.selectedProvider()?.id === id ? null : store.selectedProvider(),
            isLoading: false,
          });
          return true;
        }
        patchState(store, { isLoading: false });
        return false;
      } catch (error) {
        console.error('Error desvinculando proveedor:', error);
        patchState(store, { isLoading: false });
        return false;
      }
    },

    // =========================================================================
    // 3. GESTIÓN DEL CATÁLOGO HISTÓRICO DE TARIFAS
    // =========================================================================

    /**
     * Crea una nueva tarifa para una labor pactada con el proveedor.
     * [Subtarea 2.8 ClickUp]
     */
    async createRate(
      projectId: number,
      providerId: number,
      request: ProjectProviderRateCreateRequest
    ): Promise<ProjectProviderRate | null> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.projectProviderRates, { projectId, providerId });
        const response = await api.post<ProjectProviderRate>(
          { url, body: request.toDto() },
          ProjectProviderRate
        );

        if (response && !response.error && response.data) {
          const createdRate = response.data;
          
          // Actualizar lista de tarifas cerrando vigencia anterior si aplica
          const updatedRates = store.editorRates().map(r => {
            if (r.task_id === createdRate.task_id && r.is_current && r.id !== createdRate.id) {
              return new ProjectProviderRate({ ...r, is_current: false, end_date: createdRate.start_date });
            }
            return r;
          });

          patchState(store, {
            editorRates: [createdRate, ...updatedRates],
            isSaving: false,
          });
          return createdRate;
        }
        patchState(store, { isSaving: false });
        return null;
      } catch (error) {
        console.error('Error creando tarifa de proveedor:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },

    /**
     * Actualiza las fechas o importes pactados de una tarifa.
     * [Subtarea 2.9 ClickUp]
     */
    async updateRate(
      projectId: number,
      providerId: number,
      rateId: number,
      request: ProjectProviderRateUpdateRequest
    ): Promise<ProjectProviderRate | null> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.projectProviderRateDetail, { projectId, providerId, rateId });
        const response = await api.put<ProjectProviderRate>(
          { url, body: request.toDto() },
          ProjectProviderRate
        );

        if (response && !response.error && response.data) {
          const updatedRate = response.data;
          patchState(store, {
            editorRates: store.editorRates().map(r => r.id === rateId ? updatedRate : r),
            isSaving: false,
          });
          return updatedRate;
        }
        patchState(store, { isSaving: false });
        return null;
      } catch (error) {
        console.error('Error modificando tarifa de proveedor:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },

    /**
     * Elimina una tarifa pactada del catálogo del proveedor.
     * [Subtarea 2.10 ClickUp]
     */
    async deleteRate(projectId: number, providerId: number, rateId: number): Promise<boolean> {
      try {
        const url = buildUrl(EndPoints.projectProviderRateDetail, { projectId, providerId, rateId });
        const response = await api.delete<boolean>({ url });

        if (response && !response.error) {
          patchState(store, {
            editorRates: store.editorRates().filter(r => r.id !== rateId),
          });
          return true;
        }
        return false;
      } catch (error) {
        console.error('Error eliminando tarifa:', error);
        return false;
      }
    },

  }))
);
```
