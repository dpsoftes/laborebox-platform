# Fase 1 — Dominio, Contratos, Mocks y Stores (Base sin UI)

Especificación técnica 1:1 para implementar la base de **Cultivos Operativos** y **Fórmulas de Cálculo** en `laborebox-crm`, alineada literalmente con [`swagger_es.yml`](../../../contratos/swagger_es.yml) y [`contrato_endpoints_cultivos_operativos.md`](../../analisis_tecnico/dise%C3%B1os_pendietes/tifkets-ventas/contrato_endpoints_cultivos_operativos.md).

> **Regla de Fase 1:** No se crea ningún componente ni ruta UI en esta fase. Todo queda listo y compilando (`npm run build`) para que las Fases 2, 3 y 4 consuman directamente los DTOs, Signals y Stores.

---

## 1. Árbol de Archivos `.ts` e i18n de Fase 1

| Acción | Archivo en `laborebox-crm/` | Responsabilidad |
| :---: | :--- | :--- |
| **Editar** | `src/app/dtos/core/enums.ts` | `AppModule.OPERATIONAL_CROPS` + 6 enums del dominio + `*Description` |
| **Editar** | `public/assets/i18n/es.json` | Claves `enums.*` para el módulo y los 6 enums |
| **Editar** | `public/assets/i18n/en.json` | Equivalentes en inglés |
| **Editar** | `src/app/dtos/master-data/crops/crop-type.ts` | Añadir `is_official: boolean = true` a `CropType` y `CropTypeSignal` |
| **Crear** | `src/app/dtos/calculation-formulas/formula-token.ts` | Unión discriminada `FormulaToken` |
| **Crear** | `src/app/dtos/calculation-formulas/calculation-formula-step.ts` | `CalculationFormulaStep` + `CalculationFormulaStepSignal` |
| **Crear** | `src/app/dtos/calculation-formulas/calculation-formula.ts` | `CalculationFormula` + `CalculationFormulaSignal` + Requests + `CalculationFormulaSimpleItem` |
| **Crear** | `src/app/dtos/calculation-formulas/formula-system-fields.ts` | `FormulaSystemFieldItem` + `FormulaSystemFieldsCatalog` |
| **Crear** | `src/app/dtos/calculation-formulas/formula-simulation.ts` | `CalculationFormulaSimulateRequest` + `FormulaSimulationStepResult` + `CalculationFormulaSimulateResponse` |
| **Crear** | `src/app/dtos/operational-crops/app-crop-quality-field.ts` | `AppCropQualityField` + `AppCropQualityFieldSignal` + Requests |
| **Crear** | `src/app/dtos/operational-crops/app-crop-liquidation-category.ts` | `AppCropLiquidationCategory` + `AppCropLiquidationCategorySignal` + Requests |
| **Crear** | `src/app/dtos/operational-crops/app-crop-service-concept.ts` | `AppCropServiceConcept` + `AppCropServiceConceptSignal` + Requests |
| **Crear** | `src/app/dtos/operational-crops/app-crop-variety.ts` | `AppCropVariety` + `AppCropVarietySignal` + Requests |
| **Crear** | `src/app/dtos/operational-crops/app-crop.ts` | `AppCrop` + `AppCropSignal` + `AppCropCounts` + Requests + `AppCropSimpleItem` + `ReorderIdsRequest` |
| **Crear** | `src/app/dtos/operational-crops/app-crop-effective-schema.ts` | `AppCropEffectiveSchema` y tipos de origen (`'CROP' \| 'VARIETY'`) |
| **Editar** | `src/app/services/EndPoints.ts` | 23 nuevos endpoints bajo `/api/calculation-formulas/*` y `/api/app-crops/*` |
| **Crear** | `src/app/mockData/calculation-formulas.mock.ts` | Seed de fórmulas, evaluador `simulate`, `clone`, `simple-list` con compatibilidad |
| **Crear** | `src/app/mockData/operational-crops.mock.ts` | Seed de 4 cultivos operativos, filtros `postList`, invariantes `422`, `reorder`, `effective-schema` |
| **Editar** | `src/app/mockData/mock-registry.ts` | Registrar `...CALCULATION_FORMULAS_MOCKS` y `...OPERATIONAL_CROPS_MOCKS` |
| **Crear** | `src/app/core/store/calculation-formulas.store.ts` | `CalculationFormulasStore` (`@ngrx/signals`) |
| **Crear** | `src/app/core/store/operational-crops.store.ts` | `OperationalCropsStore` (`@ngrx/signals`) |

---

## 2. Enums e i18n (`src/app/dtos/core/enums.ts`)

### 2.1. `AppModule`
Añadir `OPERATIONAL_CROPS = 'OPERATIONAL_CROPS'` y en `AppModuleDescription`:
`[AppModule.OPERATIONAL_CROPS]: 'enums.app_module.operational_crops'`.

### 2.2. Los 6 Enums del Dominio
Todos siguen el patrón `Record<Enum, string>` apuntando a claves `enums.<nombre>.<valor>` en `es.json` y `en.json`:

| Enum | Valores exactos | Claves i18n (`*Description`) |
| :--- | :--- | :--- |
| `FormulaTargetScope` | `LIQUIDATION`, `SERVICE`, `TICKET_KPI` | `enums.formula_target_scope.*` |
| `FormulaStepScope` | `TICKET`, `CATEGORY`, `LIQUIDATION` | `enums.formula_step_scope.*` |
| `FormulaOutputRole` | `INTERMEDIATE`, `TICKET_SUBTOTAL`, `SERVICE_COST`, `LIQUIDATION_TOTAL`, `SUMMARY_KPI` | `enums.formula_output_role.*` |
| `KgTicketMode` | `MANUAL`, `SUM_CATEGORIES` | `enums.kg_ticket_mode.*` |
| `QualityFieldDataType` | `DECIMAL`, `PERCENTAGE`, `INTEGER`, `TEXT` | `enums.quality_field_data_type.*` |
| `ServiceInputKind` | `NUMBER`, `RANGES`, `INFO` | `enums.service_input_kind.*` |

---

## 3. DTOs y EntitySignals (`BaseDto` / `BaseSignal`)

Todos los DTOs de entidad extienden `BaseDto<T, TSignal>` y sus pares reactivos extienden `BaseSignal<T, TSignal>`, implementando `copyFrom`, `toSignal`, `toDto` y `_mappings` donde haya arrays anidados (siguiendo [`crop-type.ts`](../../../../laborebox-crm/src/app/dtos/master-data/crops/crop-type.ts) y `dtos-and-models.md`).

### 3.1. Ajuste mínimo en Capa 1 existente
- **`src/app/dtos/master-data/crops/crop-type.ts`:** añadir `is_official: boolean = true` en `CropType` y `CropTypeSignal` (con coerción `Boolean(this.is_official)` en `copyFrom`).
- **`src/app/dtos/master-data/crops/crop-variety.ts`:** se reutiliza tal cual sin cambios.

### 3.2. Bloque Fórmulas (`src/app/dtos/calculation-formulas/`)

#### `formula-token.ts`
```ts
export type FormulaFieldGroup = 'system' | 'quality' | 'service';

export type FormulaToken =
  | { kind: 'field'; group: FormulaFieldGroup; key: string }
  | { kind: 'step'; stepKey: string }
  | { kind: 'op'; value: string }
  | { kind: 'const'; value: number };
```

#### `calculation-formula-step.ts` (`CalculationFormulaStep` / `CalculationFormulaStepSignal`)
Campos 1:1 con `CalculationFormulaStepDto`:
- `id: number = 0`
- `step_order: number = 1`
- `result_key: string = ''`
- `label: string = ''`
- `scope: FormulaStepScope = FormulaStepScope.TICKET`
- `output_role: FormulaOutputRole = FormulaOutputRole.INTERMEDIATE`
- `expression_tokens: FormulaToken[] = []`

Interfaz auxiliar de envío en el mismo archivo:
```ts
export interface CalculationFormulaStepPayload {
  step_order: number;
  result_key: string;
  label: string;
  scope: FormulaStepScope;
  output_role: FormulaOutputRole;
  expression_tokens: FormulaToken[];
}
```

#### `calculation-formula.ts` (`CalculationFormula` / `CalculationFormulaSignal`)
Campos 1:1 con `CalculationFormulaDto`:
- `id: number = 0`
- `name: string = ''`
- `target_scope: FormulaTargetScope = FormulaTargetScope.LIQUIDATION`
- `description: string | null = null`
- `supports_categories: boolean = false`
- `is_active: boolean = true`
- `steps: CalculationFormulaStep[] = []` (`_mappings = { steps: CalculationFormulaStep }`)
- `usage_summary: CalculationFormulaUsageSummary = { crops: [], services: [], quality_fields: [] }`

Interfaces auxiliares en el mismo archivo:
- `CalculationFormulaUsageSummary`: `{ crops: string[]; services: string[]; quality_fields: string[] }`
- `CalculationFormulaCreateRequest`: `{ name: string; target_scope: FormulaTargetScope; description?: string | null; supports_categories?: boolean; steps: CalculationFormulaStepPayload[] }`
- `CalculationFormulaPatchRequest`: `{ name?: string; description?: string | null; supports_categories?: boolean; is_active?: boolean; steps?: CalculationFormulaStepPayload[] }`
- `CalculationFormulaSimpleItem`: `{ id: number; name: string; target_scope: FormulaTargetScope; supports_categories: boolean; compatible: boolean; missing_fields: string[]; missing_categories: boolean }`

#### `formula-system-fields.ts`
- `FormulaSystemFieldItem`: `{ key: string; label: string; group: 'system' | string }`
- `FormulaSystemFieldsCatalog`: `{ system_fields: FormulaSystemFieldItem[]; operators: string[] }`

#### `formula-simulation.ts`
- `CalculationFormulaSimulateRequest`: `{ steps: CalculationFormulaStepPayload[]; sample_values: Record<string, number> }`
- `FormulaSimulationStepResult`: `{ step_order: number; result_key: string; ok: boolean; value: number | null; error?: string }`
- `CalculationFormulaSimulateResponse`: `{ results: FormulaSimulationStepResult[] }`

---

### 3.3. Bloque Cultivos Operativos (`src/app/dtos/operational-crops/`)

#### `app-crop-quality-field.ts` (`AppCropQualityField` / `AppCropQualityFieldSignal`)
- Campos: `id: number = 0`, `app_crop_id: number = 0`, `app_crop_variety_id: number | null = null`, `field_key: string = ''`, `label: string = ''`, `data_type: QualityFieldDataType = QualityFieldDataType.DECIMAL`, `unit: string | null = null`, `is_calculated: boolean = false`, `formula_id: number | null = null`, `required_for_liquidation: boolean = false`, `show_in_table_by_default: boolean = true`, `sort_order: number = 0`, `is_active: boolean = true`.
- Requests: `AppCropQualityFieldCreateRequest` (alineado con `AppCropQualityFieldCreateRequest` de `swagger_es.yml`) y `AppCropQualityFieldPatchRequest` (`Partial<AppCropQualityFieldCreateRequest> & { is_active?: boolean }`).

#### `app-crop-liquidation-category.ts` (`AppCropLiquidationCategory` / `AppCropLiquidationCategorySignal`)
- Campos: `id: number = 0`, `app_crop_id: number = 0`, `app_crop_variety_id: number | null = null`, `category_key: string = ''`, `label: string = ''`, `is_rejected_bucket: boolean = false`, `sort_order: number = 0`, `is_active: boolean = true`.
- Requests: `AppCropLiquidationCategoryCreateRequest` y `AppCropLiquidationCategoryPatchRequest`.

#### `app-crop-service-concept.ts` (`AppCropServiceConcept` / `AppCropServiceConceptSignal`)
- Campos: `id: number = 0`, `app_crop_id: number = 0`, `concept_key: string = ''`, `label: string = ''`, `input_kind: ServiceInputKind = ServiceInputKind.NUMBER`, `decimals: number = 2`, `formula_id: number | null = null`, `sort_order: number = 0`, `is_active: boolean = true`, `formula: CalculationFormula | null = null` (`_mappings = { formula: CalculationFormula }`).
- Requests: `AppCropServiceConceptCreateRequest` y `AppCropServiceConceptPatchRequest`.

#### `app-crop-variety.ts` (`AppCropVariety` / `AppCropVarietySignal`)
- Campos: `id: number = 0`, `app_crop_id: number = 0`, `official_crop_variety_id: number = 0`, `display_name: string = ''`, `reference_yield_pct: number | null = null`, `pyg_account_override: string | null = null`, `is_active: boolean = true`, `official_variety: CropVariety | null = null`, `extra_quality_fields: AppCropQualityField[] = []`, `extra_categories: AppCropLiquidationCategory[] = []`.
- `_mappings = { official_variety: CropVariety, extra_quality_fields: AppCropQualityField, extra_categories: AppCropLiquidationCategory }`.
- Requests: `AppCropVarietyCreateRequest` (`official_crop_variety_id`, `display_name?`, `reference_yield_pct?`, `pyg_account_override?`) y `AppCropVarietyPatchRequest`.

#### `app-crop.ts` (`AppCrop` / `AppCropSignal`)
- Campos cabecera: `id: number = 0`, `country_code: string = 'es'`, `official_crop_type_id: number = 0`, `name: string = ''`, `code_internal: string | null = null`, `pyg_account_code: string = ''`, `kg_ticket_mode: KgTicketMode = KgTicketMode.MANUAL`, `liquidation_formula_id: number = 0`, `is_active: boolean = true`.
- Relaciones y resumen (listado / detalle): `official_crop_type: CropType | null = null`, `liquidation_formula: CalculationFormula | null = null`, `counts: AppCropCounts | null = null`, `quality_fields: AppCropQualityField[] = []`, `liquidation_categories: AppCropLiquidationCategory[] = []`, `service_concepts: AppCropServiceConcept[] = []`, `varieties: AppCropVariety[] = []`.
- `_mappings = { official_crop_type: CropType, liquidation_formula: CalculationFormula, quality_fields: AppCropQualityField, liquidation_categories: AppCropLiquidationCategory, service_concepts: AppCropServiceConcept, varieties: AppCropVariety }`.
- Interfaces auxiliares:
  - `AppCropCounts`: `{ varieties_active: number; varieties_total: number; quality_fields_active: number; categories_active: number; services_active: number }`
  - `AppCropCreateRequest`: `{ country_code: string; official_crop_type_id: number; name: string; code_internal?: string | null; pyg_account_code: string; kg_ticket_mode: KgTicketMode; liquidation_formula_id: number }`
  - `AppCropPatchRequest`: `{ name?: string; code_internal?: string | null; liquidation_formula_id?: number; is_active?: boolean }` *(solo campos mutables tras el alta)*
  - `AppCropSimpleItem`: `{ id: number; country_code: string; name: string; code_internal: string | null; kg_ticket_mode: KgTicketMode; is_active: boolean }`
  - `ReorderIdsRequest`: `{ ordered_ids: number[] }`

#### `app-crop-effective-schema.ts`
- `EffectiveQualityField` = campos de `AppCropQualityField` + `origin: 'CROP' | 'VARIETY'`
- `EffectiveLiquidationCategory` = campos de `AppCropLiquidationCategory` + `origin: 'CROP' | 'VARIETY'`
- `AppCropEffectiveSchema`: `{ app_crop_id: number; app_crop_name: string; app_crop_variety_id: number; variety_display_name: string; country_code: string; kg_ticket_mode: KgTicketMode; pyg_account_effective: string; liquidation_formula: CalculationFormula; quality_fields: EffectiveQualityField[]; liquidation_categories: EffectiveLiquidationCategory[]; service_concepts: AppCropServiceConcept[] }`

---

## 4. Matriz de `EndPoints` (`src/app/services/EndPoints.ts`)

### 4.1. Reutilizados de Capa 1 (ya existen en `EndPoints.ts`)
- `EndPoints.cropTypesSimpleList` → `GET /api/crops/type/simple-list` (`CropType[]`)
- `EndPoints.cropVarietiesSimpleListByCrop` → `GET /api/crops/variety/simple-list/{cropId}` (`CropVariety[]`)

### 4.2. Nuevas claves a añadir (23)

| Bloque | Clave `EndPoints` | Método y Ruta | Request | Response `data` |
| :--- | :--- | :--- | :--- | :--- |
| **Fórmulas** | `calculationFormulasSystemFields` | `GET /api/calculation-formulas/system-fields` | — | `FormulaSystemFieldsCatalog` |
| | `calculationFormulasList` | `POST /api/calculation-formulas/list` | `LoadDataEvent` (`ApiService.postList`) | `CalculationFormula[]` (`{ totalRegs, data }`) |
| | `calculationFormulasSimpleList` | `GET /api/calculation-formulas/simple-list` | Query `target_scope`, `app_crop_id?` | `CalculationFormulaSimpleItem[]` |
| | `calculationFormulas` | `POST /api/calculation-formulas` | `CalculationFormulaCreateRequest` | `CalculationFormula` |
| | `calculationFormulaDetail` | `GET` / `PATCH /api/calculation-formulas/{id}` | `CalculationFormulaPatchRequest` | `CalculationFormula` |
| | `calculationFormulaClone` | `POST /api/calculation-formulas/{id}/clone` | `{ name?: string }` | `CalculationFormula` |
| | `calculationFormulaSimulate` | `POST /api/calculation-formulas/simulate` | `CalculationFormulaSimulateRequest` | `CalculationFormulaSimulateResponse` |
| **Cultivos Cabecera** | `appCropsList` | `POST /api/app-crops/list` | `LoadDataEvent` (`ApiService.postList`) | `AppCrop[]` (`{ totalRegs, data }`) |
| | `appCropsSimpleList` | `GET /api/app-crops/simple-list` | Query `country_code?`, `only_active?` | `AppCropSimpleItem[]` |
| | `appCrops` | `POST /api/app-crops` | `AppCropCreateRequest` | `AppCrop` |
| | `appCropDetail` | `GET` / `PATCH /api/app-crops/{id}` | `AppCropPatchRequest` | `AppCrop` |
| | `appCropEffectiveSchema` | `GET /api/app-crops/{cropId}/varieties/{varietyId}/effective-schema` | — | `AppCropEffectiveSchema` |
| **Análisis 24h / KPI** | `appCropQualityFields` | `POST /api/app-crops/{cropId}/quality-fields` | `AppCropQualityFieldCreateRequest` | `AppCropQualityField` |
| | `appCropQualityFieldDetail` | `PATCH /api/app-crops/{cropId}/quality-fields/{id}` | `AppCropQualityFieldPatchRequest` | `AppCropQualityField` |
| | `appCropQualityFieldsReorder` | `PATCH /api/app-crops/{cropId}/quality-fields/reorder` | `ReorderIdsRequest` | `BaseResponse` |
| **Categorías** | `appCropLiquidationCategories` | `POST /api/app-crops/{cropId}/liquidation-categories` | `AppCropLiquidationCategoryCreateRequest` | `AppCropLiquidationCategory` |
| | `appCropLiquidationCategoryDetail` | `PATCH /api/app-crops/{cropId}/liquidation-categories/{id}` | `AppCropLiquidationCategoryPatchRequest` | `AppCropLiquidationCategory` |
| | `appCropLiquidationCategoriesReorder` | `PATCH /api/app-crops/{cropId}/liquidation-categories/reorder` | `ReorderIdsRequest` | `BaseResponse` |
| **Servicios** | `appCropServiceConcepts` | `POST /api/app-crops/{cropId}/service-concepts` | `AppCropServiceConceptCreateRequest` | `AppCropServiceConcept` |
| | `appCropServiceConceptDetail` | `PATCH /api/app-crops/{cropId}/service-concepts/{id}` | `AppCropServiceConceptPatchRequest` | `AppCropServiceConcept` |
| | `appCropServiceConceptsReorder` | `PATCH /api/app-crops/{cropId}/service-concepts/reorder` | `ReorderIdsRequest` | `BaseResponse` |
| **Variedades** | `appCropVarieties` | `POST /api/app-crops/{cropId}/varieties` | `AppCropVarietyCreateRequest` | `AppCropVariety` |
| | `appCropVarietyDetail` | `PATCH /api/app-crops/{cropId}/varieties/{id}` | `AppCropVarietyPatchRequest` | `AppCropVariety` |

---

## 5. MockData Modular (`src/app/mockData/`)

Para no seguir engordando [`mock-registry.ts`](../../../../laborebox-crm/src/app/mockData/mock-registry.ts), ambos módulos se implementan en archivos dedicados usando el tipo `MockHandler` de `mock-registry.ts`:

```ts
export type MockHandler = (options: {
  body?: any;
  queryParams?: Record<string, any>;
  routeParams?: Record<string, string | number>;
  method?: string;
}) => any;
```

y se registran con spread (`...CALCULATION_FORMULAS_MOCKS`, `...OPERATIONAL_CROPS_MOCKS`) dentro de `MOCK_DATA_REGISTRY`.

> **Convención obligatoria de `ApiService.postList`:** `ApiService.postList<T>(..., event: LoadDataEvent, Ctor)` envía en `body` `{ page, rows, search, order, withTotals, filters: { [campo]: { value, full } } }` y espera `{ error: false, message: 'SUCCESS', totalRegs: number, total: number, data: T[] }`. Los mocks de `.../list` deben leer los filtros con tolerancia a ambos formatos (p. ej. `body?.filters?.country_code?.value ?? body?.country_code`, `body?.search`) y devolver `data` como array plano + `totalRegs`.

> **Fuente de verdad del seed inicial:** extraer las fórmulas, `expression_tokens` y los 4 cultivos operativos de [`prototipo_tickets_liquidaciones.html`](../../analisis_tecnico/dise%C3%B1os_pendietes/tifkets-ventas/prototipo_tickets_liquidaciones.html).

### 5.1. `src/app/mockData/calculation-formulas.mock.ts`
- **Seed inicial:** fórmulas del prototipo (`Desglose por Categorías`, `Por Rendimiento Industrial (%)`, `Peso Directo (Kg × €/Kg)`, fórmulas `SERVICE` para Descapotado/Secado/Molturación y fórmulas `TICKET_KPI` como `Rendimiento Pepita (%)`).
- **Reglas simuladas en el mock:**
  - `calculationFormulasSystemFields`: devuelve los 8 `system_fields` y operadores del contrato.
  - `calculationFormulasSimpleList`: si llega `app_crop_id`, calcula `compatible`, `missing_fields` y `missing_categories` cruzando los tokens `field` (`quality`/`service`) y `supports_categories` contra el cultivo en memoria.
  - `calculationFormulaSimulate`: evalúa paso a paso en orden (`step_order < N`), soportando `+`, `-`, `*`, `/` y funciones agregadas básicas (`SUM`, `MEDIA_POND`, `TRAMO`).
  - `calculationFormulaDetail` (`PATCH` con `is_active: false`): devuelve `409` si algún cultivo o servicio activo usa la fórmula.
  - `calculationFormulaClone`: duplica fórmula y pasos generando nombre `... (Copia)`.

### 5.2. `src/app/mockData/operational-crops.mock.ts`
- **Seed inicial:** los 4 cultivos operativos del prototipo (**Almendro**, **Olivar Aceite**, **Olivar Mesa**, **Cereal**) con sus variedades, campos 24h, categorías comunes/override y conceptos de servicio.
- **Reglas simuladas en el mock:**
  - `appCropsList`: filtra por `country_code`, `is_active` y `search`, y calcula `counts`.
  - `appCropDetail` (`PATCH`): rechaza con `422` si el payload intenta modificar `country_code`, `official_crop_type_id`, `pyg_account_code` o `kg_ticket_mode`.
  - Sub-recursos (`POST`/`PATCH`/`reorder`): autogenera `field_key`/`category_key`/`concept_key` por slug si no se envía, valida unicidad (`409`) y actualiza `sort_order`.
  - `appCropEffectiveSchema`: fusiona reglas `origin: 'CROP'` (`app_crop_variety_id === null`) + `origin: 'VARIETY'` (`app_crop_variety_id === varietyId`) y resuelve `pyg_account_effective`.

---

## 6. Stores `@ngrx/signals` (`src/app/core/store/`)

Ambos stores siguen el patrón de [`tasks.store.ts`](../../../../laborebox-crm/src/app/core/store/tasks.store.ts): `providedIn: 'root'`, `withState`, `withDevtools(...)`, `withMethods`, manejo de `isLoading`/`isSaving` y persistencia selectiva en `StorageService` (IndexedDB).

### 6.1. `CalculationFormulasStore` (`src/app/core/store/calculation-formulas.store.ts`)
- **State (`CalculationFormulasState`):**
  - `formulasList: CalculationFormula[]`
  - `totalFormulas: number`
  - `formulasSimple: CalculationFormulaSimpleItem[]`
  - `selectedFormula: CalculationFormula | null`
  - `systemFieldsCatalog: FormulaSystemFieldsCatalog | null`
  - `simulationResult: CalculationFormulaSimulateResponse | null`
  - `isLoading: boolean`
  - `isSaving: boolean`
- **IndexedDB (`StorageService`):** `LABOREBOX_CALCULATION_FORMULAS_SIMPLE` y `LABOREBOX_FORMULA_SYSTEM_FIELDS`.
- **Métodos:**
  - `loadFormulas(event: LoadDataEvent)`
  - `loadSimpleFormulas(targetScope?: FormulaTargetScope, appCropId?: number)`
  - `loadFormulaDetail(id: number)`
  - `createFormula(payload: CalculationFormulaCreateRequest)`
  - `updateFormula(id: number, payload: CalculationFormulaPatchRequest)`
  - `toggleFormulaActive(id: number, isActive: boolean)`
  - `cloneFormula(id: number, name?: string)`
  - `simulateFormula(payload: CalculationFormulaSimulateRequest)`
  - `loadSystemFields(forceRefresh = false)`
  - `clearSimulation()` / `clearSelectedFormula()`

### 6.2. `OperationalCropsStore` (`src/app/core/store/operational-crops.store.ts`)
- **State (`OperationalCropsState`):**
  - `appCropsList: AppCrop[]`
  - `totalAppCrops: number`
  - `appCropsSimple: AppCropSimpleItem[]`
  - `selectedAppCrop: AppCrop | null`
  - `officialCropTypes: CropType[]`
  - `officialCropVarieties: CropVariety[]`
  - `effectiveSchema: AppCropEffectiveSchema | null`
  - `isLoading: boolean`
  - `isSaving: boolean`
- **IndexedDB (`StorageService`):** `LABOREBOX_APP_CROPS_SIMPLE`.
- **Métodos:**
  - *Listado, detalle y cabecera:* `loadAppCrops(event: LoadDataEvent)`, `loadSimpleAppCrops(countryCode?: string, onlyActive = true)`, `loadAppCropDetail(id: number)`, `createAppCrop(payload: AppCropCreateRequest)`, `updateAppCrop(id: number, payload: AppCropPatchRequest)`, `toggleAppCropActive(id: number, isActive: boolean)`.
  - *Catálogo oficial Capa 1:* `loadOfficialCropTypes(countryCode?: string)`, `loadOfficialCropVarieties(cropTypeId: number)`, `clearOfficialCropVarieties()`.
  - *Análisis 24h / KPIs:* `createQualityField(cropId, payload)`, `updateQualityField(cropId, id, payload)`, `reorderQualityFields(cropId, orderedIds)`.
  - *Categorías:* `createLiquidationCategory(cropId, payload)`, `updateLiquidationCategory(cropId, id, payload)`, `reorderLiquidationCategories(cropId, orderedIds)`.
  - *Conceptos de Servicio:* `createServiceConcept(cropId, payload)`, `updateServiceConcept(cropId, id, payload)`, `reorderServiceConcepts(cropId, orderedIds)`.
  - *Variedades operativas:* `createVariety(cropId, payload)`, `updateVariety(cropId, id, payload)`.
  - *Esquema efectivo:* `loadEffectiveSchema(cropId: number, varietyId: number)`.
  - Tras cada mutación de sub-recursos, el store refresca `selectedAppCrop` (o actualiza su colección en memoria de forma inmutable) para mantener sincronizadas las 6 pestañas.

---

## 7. Criterios de Aceptación de Fase 1

1. Todos los DTOs coinciden 1:1 en nombres, tipos y nulabilidad con `swagger_es.yml`.
2. Ningún componente UI nuevo todavía; ningún cambio en `api_2026/`.
3. `npm run build` en `laborebox-crm/` finaliza con exit code `0` sin errores de TypeScript (`strict: true`).
