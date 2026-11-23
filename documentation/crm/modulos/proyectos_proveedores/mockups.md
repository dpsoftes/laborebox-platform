# Mocks y Registro de Simulación — Proveedores en Proyecto (LaboreBox CMS)

Este documento contiene la propuesta técnica limpia y definitiva de **Datos Simulados en Memoria** y su registro en **`src/app/mockData/mock-registry.ts`** (`MOCK_DATA_REGISTRY`), el archivo que carga e intercepta dinámicamente `ApiService` (`src/app/services/api.service.ts`).

---

## 1. Integración en `src/app/mockData/mock-registry.ts`

```typescript
import { EndPoints } from '../services/EndPoints';

export type MockHandler = (options: {
  body?: any;
  queryParams?: Record<string, any>;
  routeParams?: Record<string, string | number>;
  method?: string;
}) => any;

// ============================================================================
// 1. DATOS SIMULADOS EN MEMORIA: PROVEEDORES DE PROYECTO Y TARIFAS
// ============================================================================

export let mockProjectProviders: any[] = [
  {
    id: 1,
    project_id: 1,
    subject_id: 3,
    name: 'Maquinaria y Cuadrillas Levantinas S.A.',
    tradename: 'Levante Agro Servicios',
    tax_id: 'A87654321',
    supplier_type: 'SUBCONTRACT',
    is_active: true,
    assigned_at: '2026-01-10T08:00:00Z',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-01-10T08:00:00Z',
    rates_count: 2,
    subject_info: {
      name: 'Maquinaria y Cuadrillas Levantinas S.A.',
      tradename: 'Levante Agro Servicios',
      tax_id: 'A87654321',
      email: 'operaciones@levanteagro.es',
      phone: '+34 968 123 456',
    },
  },
  {
    id: 2,
    project_id: 1,
    subject_id: 4,
    name: 'AgroServicios y Cuadrillas del Guadalquivir ETT S.L.',
    tradename: 'Guadalquivir ETT',
    tax_id: 'B99887766',
    supplier_type: 'ETT',
    is_active: true,
    assigned_at: '2026-02-01T09:30:00Z',
    created_at: '2026-02-01T09:30:00Z',
    updated_at: '2026-02-01T09:30:00Z',
    rates_count: 1,
    subject_info: {
      name: 'AgroServicios y Cuadrillas del Guadalquivir ETT S.L.',
      tradename: 'Guadalquivir ETT',
      tax_id: 'B99887766',
      email: 'administracion@guadalquivirett.com',
      phone: '+34 954 999 888',
    },
  },
];

export let mockProjectProviderRates: any[] = [
  {
    id: 1,
    project_provider_id: 1,
    task_id: 1,
    task_code: '101',
    task_name: 'Poda de Olivar',
    start_date: '2026-01-01',
    end_date: null,
    prices: {
      HOUR: 13.50,
      TREES: 1.80,
    },
    is_current: true,
    created_at: '2026-01-10T08:30:00Z',
    updated_at: '2026-01-10T08:30:00Z',
  },
  {
    id: 2,
    project_provider_id: 1,
    task_id: 2,
    task_code: '102',
    task_name: 'Recolección con Vibrador y Cubas',
    start_date: '2026-01-01',
    end_date: null,
    prices: {
      HOUR: 15.00,
      KG: 0.16,
    },
    is_current: true,
    created_at: '2026-01-10T08:30:00Z',
    updated_at: '2026-01-10T08:30:00Z',
  },
  {
    id: 3,
    project_provider_id: 2,
    task_id: 3,
    task_code: '103',
    task_name: 'Tratamiento Fitosanitario y Deschuponado',
    start_date: '2026-02-01',
    end_date: null,
    prices: {
      HOUR: 12.00,
      HECTARE: 45.00,
    },
    is_current: true,
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-02-01T10:00:00Z',
  },
];

export let mockCandidateSubjects: any[] = [
  {
    id: 5,
    name: 'Tratamientos Agrícolas La Mancha S.L.',
    tradename: 'ManchaAgro Servicios',
    tax_id: 'B44556677',
    supplier_type: 'SUBCONTRACT',
  },
  {
    id: 6,
    name: 'Recolecciones y Jornales del Sur ETT',
    tradename: 'SurJornal ETT',
    tax_id: 'B11223344',
    supplier_type: 'ETT',
  },
];

// ============================================================================
// 2. HANDLERS REGISTRADOS EN MOCK_DATA_REGISTRY
// ============================================================================

export const MOCK_DATA_REGISTRY: Partial<Record<EndPoints, MockHandler>> = {

  // --- Subtarea 2.1: GET /api/tasks/simple-list?withCosts=true ---
  [EndPoints.tasksSimpleList]: ({ queryParams }) => {
    const withCosts = queryParams?.withCosts === 'true' || queryParams?.withCosts === true;

    if (withCosts) {
      return {
        error: false,
        message: 'SUCCESS',
        data: [
          { id: 1, code: '101', name: 'Poda de Olivar', type: 'Poda', cost_units: ['HOUR', 'TREES'] },
          { id: 2, code: '102', name: 'Recolección con Vibrador y Cubas', type: 'Recolección', cost_units: ['HOUR', 'KG'] },
          { id: 3, code: '103', name: 'Tratamiento Fitosanitario y Deschuponado', type: 'Tratamiento', cost_units: ['HOUR', 'HECTARE'] },
          { id: 4, code: '104', name: 'Riego y Mantenimiento de Sectores', type: 'Riego', cost_units: ['HOUR', 'METER'] },
          { id: 5, code: '105', name: 'Arada y Preparación de Terreno', type: 'Suelo', cost_units: ['HOUR', 'HECTARE'] },
        ],
      };
    }

    return {
      error: false,
      message: 'SUCCESS',
      data: [
        { id: 1, name: '101 - Poda de Olivar', type: 'Poda' },
        { id: 2, name: '102 - Recolección con Vibrador', type: 'Recolección' },
        { id: 3, name: '103 - Tratamiento Fitosanitario', type: 'Tratamiento' },
      ],
    };
  },

  // --- Subtarea 2.2: POST /api/projects/{projectId}/providers/list (Paginado) ---
  [EndPoints.projectProvidersList]: ({ routeParams, body }) => {
    const projectId = Number(routeParams?.['projectId']);
    const page = body?.page ?? 0;
    const rows = body?.rows ?? body?.pageSize ?? 10;
    const search = (body?.search || '').toLowerCase().trim();

    let filtered = mockProjectProviders.filter(p => p.project_id === projectId);

    if (search) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(search) ||
        (p.tradename && p.tradename.toLowerCase().includes(search)) ||
        p.tax_id.toLowerCase().includes(search)
      );
    }

    if (body?.is_active !== undefined) {
      filtered = filtered.filter(p => p.is_active === body.is_active);
    }

    const enriched = filtered.map(p => {
      const activeRates = mockProjectProviderRates.filter(r => r.project_provider_id === p.id && r.is_current);
      return {
        ...p,
        rates_count: activeRates.length,
      };
    });

    const start = page * rows;
    const paged = enriched.slice(start, start + rows);

    return {
      error: false,
      message: 'SUCCESS',
      totalRegs: enriched.length,
      total: enriched.length,
      data: paged,
    };
  },

  // --- Subtarea 2.3: GET /api/projects/{projectId}/providers/available-subjects ---
  [EndPoints.projectProvidersAvailableSubjects]: ({ routeParams }) => {
    const projectId = Number(routeParams?.['projectId']);
    const assignedSubjectIds = mockProjectProviders
      .filter(p => p.project_id === projectId)
      .map(p => p.subject_id);

    const available = mockCandidateSubjects.filter(s => !assignedSubjectIds.includes(s.id));

    return {
      error: false,
      message: 'SUCCESS',
      data: available,
    };
  },

  // --- Subtarea 2.4: POST /api/projects/{projectId}/providers (Vincular) ---
  [EndPoints.projectProviders]: ({ routeParams, body }) => {
    const projectId = Number(routeParams?.['projectId']);
    const subjectId = Number(body?.subject_id);

    const candidate = mockCandidateSubjects.find(s => s.id === subjectId) || {
      id: subjectId,
      name: `Proveedor Sujeto #${subjectId}`,
      tradename: `Agro #${subjectId}`,
      tax_id: `B${subjectId}887766`,
      supplier_type: 'SUBCONTRACT',
    };

    const newId = Math.max(...mockProjectProviders.map(p => p.id), 0) + 1;
    const newProjectProvider = {
      id: newId,
      project_id: projectId,
      subject_id: subjectId,
      name: candidate.name,
      tradename: candidate.tradename,
      tax_id: candidate.tax_id,
      supplier_type: candidate.supplier_type,
      is_active: body?.is_active ?? true,
      assigned_at: body?.assigned_at ?? new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      rates_count: 0,
      subject_info: {
        name: candidate.name,
        tradename: candidate.tradename,
        tax_id: candidate.tax_id,
        email: `contacto@proveedor${subjectId}.com`,
        phone: '+34 900 000 000',
      },
    };

    mockProjectProviders.unshift(newProjectProvider);

    return {
      error: false,
      message: 'PROVIDER_ASSIGNED_SUCCESSFULLY',
      data: newProjectProvider,
    };
  },

  // --- Subtareas 2.5, 2.6, 2.7: /api/projects/{projectId}/providers/{id} (GET / PUT / DELETE) ---
  [EndPoints.projectProviderDetail]: ({ routeParams, method, body }) => {
    const id = Number(routeParams?.['id']);
    const index = mockProjectProviders.findIndex(p => p.id === id);

    if (index === -1) {
      return { error: true, message: 'PROJECT_PROVIDER_NOT_FOUND', statusCode: 404 };
    }

    // Subtarea 2.7: DELETE (Desvincular)
    if (method === 'DELETE') {
      mockProjectProviders.splice(index, 1);
      const remainingRates = mockProjectProviderRates.filter(r => r.project_provider_id !== id);
      mockProjectProviderRates.length = 0;
      mockProjectProviderRates.push(...remainingRates);

      return { error: false, message: 'PROVIDER_UNLINKED_SUCCESSFULLY', data: true };
    }

    // Subtarea 2.6: PUT (Actualizar is_active)
    if (method === 'PUT') {
      if (body?.is_active !== undefined) {
        mockProjectProviders[index].is_active = body.is_active;
      }
      mockProjectProviders[index].updated_at = new Date().toISOString();

      return {
        error: false,
        message: 'PROVIDER_UPDATED_SUCCESSFULLY',
        data: mockProjectProviders[index],
      };
    }

    // Subtarea 2.5: GET (Detalle con tarifas anidadas)
    const provider = mockProjectProviders[index];
    const rates = mockProjectProviderRates.filter(r => r.project_provider_id === id);

    return {
      error: false,
      message: 'SUCCESS',
      data: {
        ...provider,
        rates: rates,
      },
    };
  },

  // --- Subtarea 2.8: POST /api/projects/{projectId}/providers/{providerId}/rates ---
  [EndPoints.projectProviderRates]: ({ routeParams, body }) => {
    const providerId = Number(routeParams?.['providerId']);
    const taskId = Number(body?.task_id);
    const startDate = body?.start_date || new Date().toISOString().split('T')[0];

    // Cerrar tarifa previa activa para la misma labor
    mockProjectProviderRates.forEach(r => {
      if (r.project_provider_id === providerId && r.task_id === taskId && r.is_current) {
        r.is_current = false;
        r.end_date = startDate;
      }
    });

    const newRateId = Math.max(...mockProjectProviderRates.map(r => r.id), 0) + 1;
    const taskNames: Record<number, { code: string; name: string }> = {
      1: { code: '101', name: 'Poda de Olivar' },
      2: { code: '102', name: 'Recolección con Vibrador y Cubas' },
      3: { code: '103', name: 'Tratamiento Fitosanitario y Deschuponado' },
      4: { code: '104', name: 'Riego y Mantenimiento de Sectores' },
      5: { code: '105', name: 'Arada y Preparación de Terreno' },
    };

    const taskInfo = taskNames[taskId] || { code: `T.${taskId}`, name: `Labor Agrícola #${taskId}` };

    const newRate = {
      id: newRateId,
      project_provider_id: providerId,
      task_id: taskId,
      task_code: taskInfo.code,
      task_name: taskInfo.name,
      start_date: startDate,
      end_date: body?.end_date ?? null,
      prices: body?.prices ?? {},
      is_current: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    mockProjectProviderRates.unshift(newRate);

    return {
      error: false,
      message: 'RATE_CREATED_SUCCESSFULLY',
      data: newRate,
    };
  },

  // --- Subtareas 2.9, 2.10: /api/projects/{projectId}/providers/{providerId}/rates/{rateId} (PUT / DELETE) ---
  [EndPoints.projectProviderRateDetail]: ({ routeParams, method, body }) => {
    const rateId = Number(routeParams?.['rateId']);
    const index = mockProjectProviderRates.findIndex(r => r.id === rateId);

    if (index === -1) {
      return { error: true, message: 'RATE_NOT_FOUND', statusCode: 404 };
    }

    // Subtarea 2.10: DELETE
    if (method === 'DELETE') {
      mockProjectProviderRates.splice(index, 1);
      return { error: false, message: 'RATE_DELETED_SUCCESSFULLY', data: true };
    }

    // Subtarea 2.9: PUT
    if (method === 'PUT') {
      mockProjectProviderRates[index] = {
        ...mockProjectProviderRates[index],
        ...body,
        updated_at: new Date().toISOString(),
      };

      return {
        error: false,
        message: 'RATE_UPDATED_SUCCESSFULLY',
        data: mockProjectProviderRates[index],
      };
    }

    return { error: false, message: 'SUCCESS', data: mockProjectProviderRates[index] };
  },

};
```
