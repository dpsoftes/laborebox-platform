# Mocks y Registro de Simulación — Módulo de Activos (LaboreBox CMS)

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
// 1. DATOS SIMULADOS EN MEMORIA: ACTIVOS
// ============================================================================

export let mockAssets: any[] = [
  {
    id: 1,
    project_id: 1,
    code: 'V.01',
    name: 'Tractor John Deere 6120M',
    technical_id: '1234-LMN',
    activity: 'PRODUCTION',
    nature: 'FIXED',
    subject_id: 1,
    subject: {
      id: 1,
      name: 'Agroindustrias del Sur S.L.',
      tax_code: 'B12345678',
      role: 'ADMINISTRATIVE_ENTITY',
    },
    start_date: '2023-01-15',
    end_date: null,
    amortization_years: 10,
    acquisition_value: 85000.00,
    residual_value: 5000.00,
    estimated_annual_hours: 800,
    hourly_amortization_rate: 10.00,
    pyg_account: '6810001',
    is_active: true,
    notes: 'Tractor principal asignado a labores pesadas de arada y atomizado.',
    created_at: '2023-01-15T08:30:00Z',
    updated_at: '2026-01-10T10:00:00Z',
  },
  {
    id: 2,
    project_id: 1,
    code: 'V.02',
    name: 'Camión Cisterna Volvo FMX 4x4',
    technical_id: '5678-PKR',
    activity: 'SALES',
    nature: 'FIXED',
    subject_id: 1,
    subject: {
      id: 1,
      name: 'Agroindustrias del Sur S.L.',
      tax_code: 'B12345678',
      role: 'ADMINISTRATIVE_ENTITY',
    },
    start_date: '2024-03-01',
    end_date: null,
    amortization_years: 8,
    acquisition_value: 120000.00,
    residual_value: 15000.00,
    estimated_annual_hours: 1200,
    hourly_amortization_rate: 10.94,
    pyg_account: '6810002',
    is_active: true,
    notes: 'Transporte y distribución de cosecha a compradores industriales.',
    created_at: '2024-03-01T09:00:00Z',
    updated_at: '2026-02-15T11:20:00Z',
  },
  {
    id: 3,
    project_id: 1,
    code: 'EV.01',
    name: 'Cosechadora Vibradora Pellenc 5680 (Alquiler)',
    technical_id: 'RENT-PELLENC-09',
    activity: 'PRODUCTION',
    nature: 'EVENTUAL',
    subject_id: 3,
    subject: {
      id: 3,
      name: 'Maquinaria y Cuadrillas Levantinas S.A.',
      tax_code: 'A87654321',
      role: 'PROVIDER',
    },
    start_date: '2025-11-01',
    end_date: '2026-03-31',
    amortization_years: null,
    acquisition_value: null,
    residual_value: 0.00,
    estimated_annual_hours: 400,
    hourly_amortization_rate: null,
    pyg_account: null,
    is_active: true,
    notes: 'Alquiler con cargo a albaranes de subcontrata.',
    created_at: '2025-11-01T08:00:00Z',
    updated_at: '2026-01-05T09:15:00Z',
  },
  {
    id: 4,
    project_id: null,
    code: 'GEN.00',
    name: 'Báscula Puente Central 60T Finca Matriz',
    technical_id: 'BASC-PTE-60',
    activity: 'GENERAL',
    nature: 'FIXED',
    subject_id: 1,
    subject: {
      id: 1,
      name: 'Agroindustrias del Sur S.L.',
      tax_code: 'B12345678',
      role: 'ADMINISTRATIVE_ENTITY',
    },
    start_date: '2021-06-01',
    end_date: null,
    amortization_years: 15,
    acquisition_value: 45000.00,
    residual_value: 0.00,
    estimated_annual_hours: 2000,
    hourly_amortization_rate: 1.50,
    pyg_account: '6810099',
    is_active: true,
    notes: 'Báscula de pesaje oficial compartida entre todos los proyectos y tickets de cosecha.',
    created_at: '2021-06-01T12:00:00Z',
    updated_at: '2025-12-01T10:00:00Z',
  },
];

export let mockInsurancePolicies: any[] = [
  {
    id: 1,
    asset_id: 1,
    fiscal_year: 2026,
    insurance_company: 'Mapfre Agro',
    policy_number: 'POL-AGRO-2026-001',
    start_date: '2026-01-01',
    expiration_date: '2026-12-31',
    premium_amount: 850.00,
    payment_frequency: 'ANNUAL',
    is_current: true,
    notes: 'Cobertura a todo riesgo con franquicia de 300€ e incendio agrícola.',
    created_at: '2025-12-15T10:00:00Z',
    updated_at: '2025-12-15T10:00:00Z',
  },
  {
    id: 2,
    asset_id: 1,
    fiscal_year: 2025,
    insurance_company: 'Mapfre Agro',
    policy_number: 'POL-AGRO-2025-001',
    start_date: '2025-01-01',
    expiration_date: '2025-12-31',
    premium_amount: 820.00,
    payment_frequency: 'ANNUAL',
    is_current: false,
    notes: 'Póliza del ejercicio anterior cerrada.',
    created_at: '2024-12-10T11:00:00Z',
    updated_at: '2025-12-15T10:00:00Z',
  },
  {
    id: 3,
    asset_id: 2,
    fiscal_year: 2026,
    insurance_company: 'Allianz Empresas',
    policy_number: 'ALL-TRUCK-8899',
    start_date: '2026-03-01',
    expiration_date: '2027-02-28',
    premium_amount: 1450.00,
    payment_frequency: 'ANNUAL',
    is_current: true,
    notes: 'Seguro de transporte de mercancías y responsabilidad civil ampliada.',
    created_at: '2026-02-20T10:00:00Z',
    updated_at: '2026-02-20T10:00:00Z',
  },
];

export let mockAmortizations: any[] = [
  {
    id: 1,
    project_id: 1,
    asset_id: 1,
    fiscal_year: 2025,
    period_type: 'ANNUAL',
    period_number: 1,
    campaign_id: 1,
    period_start_date: '2025-01-01',
    period_end_date: '2025-12-31',
    period_depreciation_quota: 8000.00,
    operational_absorbed_amount: 7200.00,
    idle_capacity_amount: 800.00,
    accumulated_amount: 24000.00,
    net_book_value: 61000.00,
    is_posted: true,
    posted_at: '2025-12-31T23:59:59Z',
    notes: 'Cierre anual 2025 liquidado en PyG.',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-12-31T23:59:59Z',
  },
  {
    id: 2,
    project_id: 1,
    asset_id: 1,
    fiscal_year: 2026,
    period_type: 'ANNUAL',
    period_number: 1,
    campaign_id: 2,
    period_start_date: '2026-01-01',
    period_end_date: '2026-12-31',
    period_depreciation_quota: 8000.00,
    operational_absorbed_amount: 4500.00,
    idle_capacity_amount: 3500.00,
    accumulated_amount: 32000.00,
    net_book_value: 53000.00,
    is_posted: false,
    posted_at: null,
    notes: 'Periodo abierto en curso.',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-06-30T12:00:00Z',
  },
];

// ============================================================================
// 2. HANDLERS REGISTRADOS EN MOCK_DATA_REGISTRY
// ============================================================================

export const MOCK_DATA_REGISTRY: Partial<Record<EndPoints, MockHandler>> = {

  // --- 1. Listado paginado de activos de proyecto ---
  [EndPoints.projectAssetsList]: ({ routeParams, body }) => {
    const projectId = Number(routeParams?.['projectId']);
    const page = body?.page ?? 0;
    const rows = body?.rows ?? body?.pageSize ?? 10;
    const search = (body?.search || '').toLowerCase().trim();
    const filters = body?.filters || {};

    let filtered = mockAssets.filter(a => a.project_id === projectId || a.project_id === null);

    if (search) {
      filtered = filtered.filter(a => 
        a.code.toLowerCase().includes(search) ||
        a.name.toLowerCase().includes(search) ||
        (a.technical_id && a.technical_id.toLowerCase().includes(search))
      );
    }

    if (filters.nature?.value) {
      filtered = filtered.filter(a => a.nature === filters.nature.value);
    }
    if (filters.activity?.value) {
      filtered = filtered.filter(a => a.activity === filters.activity.value);
    }
    if (filters.is_active?.value !== undefined) {
      filtered = filtered.filter(a => a.is_active === filters.is_active.value);
    }

    const today = new Date();
    const enriched = filtered.map(a => {
      const policy = mockInsurancePolicies.find(p => p.asset_id === a.id && p.is_current);
      let currentPolicyData: any = null;
      if (policy) {
        const expDate = new Date(policy.expiration_date);
        const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        currentPolicyData = {
          ...policy,
          is_expired: diffDays < 0,
          days_to_expire: Math.max(0, diffDays),
        };
      }
      return {
        ...a,
        current_policy: currentPolicyData,
        annual_amortization: a.amortization_years && a.acquisition_value 
          ? ((a.acquisition_value - (a.residual_value || 0)) / a.amortization_years) 
          : 0,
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

  // --- 2. Simple list para selectores ---
  [EndPoints.projectAssetsSimpleList]: ({ routeParams }) => {
    const projectId = Number(routeParams?.['projectId']);
    const list = mockAssets
      .filter(a => (a.project_id === projectId || a.project_id === null) && a.is_active)
      .map(a => ({
        id: a.id,
        code: a.code,
        name: a.name,
        nature: a.nature,
        activity: a.activity,
      }));
    return { error: false, message: 'SUCCESS', data: list };
  },

  // --- 3. Crear activo ---
  [EndPoints.projectAssets]: ({ routeParams, body }) => {
    const projectId = Number(routeParams?.['projectId']);
    const newId = Math.max(...mockAssets.map(a => a.id), 0) + 1;
    const newAsset = {
      ...body,
      id: newId,
      project_id: projectId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockAssets.unshift(newAsset);
    return { error: false, message: 'ASSET_CREATED_SUCCESSFULLY', data: newAsset };
  },

  // --- 4. Detalle, actualización y borrado de activo ---
  [EndPoints.assetDetail]: ({ routeParams, method, body }) => {
    const id = Number(routeParams?.['id']);
    const index = mockAssets.findIndex(a => a.id === id);

    if (method === 'PATCH' || method === 'PUT') {
      if (index === -1) return { error: true, message: 'ASSET_NOT_FOUND', statusCode: 404 };
      mockAssets[index] = {
        ...mockAssets[index],
        ...body,
        updated_at: new Date().toISOString(),
      };
      return { error: false, message: 'ASSET_UPDATED_SUCCESSFULLY', data: mockAssets[index] };
    }

    if (method === 'DELETE') {
      if (index === -1) return { error: true, message: 'ASSET_NOT_FOUND', statusCode: 404 };
      mockAssets[index].is_active = false;
      return { error: false, message: 'ASSET_DEACTIVATED_SUCCESSFULLY', data: true };
    }

    const asset = mockAssets[index];
    if (!asset) return { error: true, message: 'ASSET_NOT_FOUND', statusCode: 404 };

    const policies = mockInsurancePolicies.filter(p => p.asset_id === id);
    const amortizations = mockAmortizations.filter(a => a.asset_id === id);

    return {
      error: false,
      message: 'SUCCESS',
      data: {
        ...asset,
        insurance_policies: policies,
        amortizations: amortizations,
      },
    };
  },

  // --- 5. Pólizas de seguro: Listar y Crear ---
  [EndPoints.assetInsurancePolicies]: ({ routeParams, method, body }) => {
    const assetId = Number(routeParams?.['assetId']);

    if (method === 'POST') {
      const newId = Math.max(...mockInsurancePolicies.map(p => p.id), 0) + 1;
      const newPolicy = {
        ...body,
        id: newId,
        asset_id: assetId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      if (newPolicy.is_current) {
        mockInsurancePolicies.filter(p => p.asset_id === assetId).forEach(p => p.is_current = false);
      }
      mockInsurancePolicies.unshift(newPolicy);
      return { error: false, message: 'POLICY_CREATED_SUCCESSFULLY', data: newPolicy };
    }

    const policies = mockInsurancePolicies.filter(p => p.asset_id === assetId);
    return { error: false, message: 'SUCCESS', data: policies };
  },

  // --- 6. Detalle / Modificación / Borrado de Póliza ---
  [EndPoints.assetInsurancePolicyDetail]: ({ routeParams, method, body }) => {
    const policyId = Number(routeParams?.['policyId']);
    const index = mockInsurancePolicies.findIndex(p => p.id === policyId);
    if (index === -1) return { error: true, message: 'POLICY_NOT_FOUND', statusCode: 404 };

    if (method === 'DELETE') {
      mockInsurancePolicies.splice(index, 1);
      return { error: false, message: 'POLICY_DELETED_SUCCESSFULLY', data: true };
    }

    mockInsurancePolicies[index] = {
      ...mockInsurancePolicies[index],
      ...body,
      updated_at: new Date().toISOString(),
    };
    return { error: false, message: 'POLICY_UPDATED_SUCCESSFULLY', data: mockInsurancePolicies[index] };
  },

  // --- 7. Amortizaciones: Listado ---
  [EndPoints.assetAmortizations]: ({ routeParams }) => {
    const assetId = Number(routeParams?.['assetId']);
    const amortizations = mockAmortizations.filter(a => a.asset_id === assetId);
    return { error: false, message: 'SUCCESS', data: amortizations };
  },

  // --- 8. Generar / Simular Plan de Amortizaciones ---
  [EndPoints.assetAmortizationGeneratePlan]: ({ routeParams, body }) => {
    const assetId = Number(routeParams?.['assetId']);
    const asset = mockAssets.find(a => a.id === assetId);
    if (!asset) return { error: true, message: 'ASSET_NOT_FOUND', statusCode: 404 };

    const years = body?.amortization_years ?? asset.amortization_years ?? 10;
    const acqValue = body?.acquisition_value ?? asset.acquisition_value ?? 0;
    const resValue = body?.residual_value ?? asset.residual_value ?? 0;
    const annualQuota = (acqValue - resValue) / years;

    const startYear = body?.start_year ?? new Date().getFullYear();
    const generated: any[] = [];
    let accumulated = 0;

    for (let i = 0; i < years; i++) {
      const fiscalYear = startYear + i;
      accumulated += annualQuota;
      const nbv = Math.max(0, acqValue - accumulated);
      generated.push({
        id: 100 + i,
        project_id: asset.project_id,
        asset_id: assetId,
        fiscal_year: fiscalYear,
        period_type: body?.period_type ?? 'ANNUAL',
        period_number: 1,
        campaign_id: null,
        period_start_date: `${fiscalYear}-01-01`,
        period_end_date: `${fiscalYear}-12-31`,
        period_depreciation_quota: annualQuota,
        operational_absorbed_amount: 0,
        idle_capacity_amount: annualQuota,
        accumulated_amount: accumulated,
        net_book_value: nbv,
        is_posted: false,
        posted_at: null,
        notes: `Simulación calculada a ${years} años.`,
      });
    }

    return { error: false, message: 'PLAN_GENERATED_SUCCESSFULLY', data: generated };
  },

  // --- 9. Asentar periodo en PyG ---
  [EndPoints.assetAmortizationPost]: ({ routeParams, body }) => {
    const id = Number(routeParams?.['id']);
    const index = mockAmortizations.findIndex(a => a.id === id);
    if (index === -1) return { error: true, message: 'AMORTIZATION_NOT_FOUND', statusCode: 404 };

    mockAmortizations[index].is_posted = true;
    mockAmortizations[index].posted_at = new Date().toISOString();
    if (body?.notes) mockAmortizations[index].notes = body.notes;

    return { error: false, message: 'AMORTIZATION_POSTED_SUCCESSFULLY', data: mockAmortizations[index] };
  },

  // --- 10. Resumen de amortizaciones del proyecto ---
  [EndPoints.projectAmortizationSummary]: ({ routeParams, queryParams }) => {
    const projectId = Number(routeParams?.['projectId']);
    const year = Number(queryParams?.['fiscal_year'] ?? new Date().getFullYear());

    const summary = {
      fiscal_year: year,
      total_assets_count: 2,
      total_depreciation_quota: 16000.00,
      total_operational_absorbed: 11700.00,
      total_idle_capacity: 4300.00,
      total_accumulated_depreciation: 48000.00,
      total_net_book_value: 114000.00,
      assets_breakdown: [
        {
          asset_id: 1,
          code: 'V.01',
          name: 'Tractor John Deere 6120M',
          depreciation_quota: 8000.00,
          operational_absorbed: 7200.00,
          idle_capacity: 800.00,
          net_book_value: 53000.00,
          is_posted: false,
        },
        {
          asset_id: 2,
          code: 'V.02',
          name: 'Camión Cisterna Volvo FMX 4x4',
          depreciation_quota: 8000.00,
          operational_absorbed: 4500.00,
          idle_capacity: 3500.00,
          net_book_value: 61000.00,
          is_posted: false,
        },
      ],
    };

    return { error: false, message: 'SUCCESS', data: summary };
  },
};
```
