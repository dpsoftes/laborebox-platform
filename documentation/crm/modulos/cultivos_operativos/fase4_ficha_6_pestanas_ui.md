# Fase 4 — Ficha de Cultivo Operativo (6 Pestañas)

Especificación técnica 1:1 para implementar la **Ficha de Configuración de Cultivo Operativo** (`/operational-crops/:id`) en `laborebox-crm`, consumiendo [`OperationalCropsStore`](../../../../laborebox-crm/src/app/core/store/operational-crops.store.ts) y [`CalculationFormulasStore`](../../../../laborebox-crm/src/app/core/store/calculation-formulas.store.ts), y reutilizando [`FormulaBuilderModalComponent`](../../../../laborebox-crm/src/app/pages/operational-crops/formulas/formula-builder-modal/formula-builder-modal.component.ts) desde las pestañas 2, 4 y 5.

> **Prerrequisitos completados:** Fases 1, 2, 2 bis y 3 aprobadas y auditadas.  
> **Estándares obligatorios:** cumplir íntegramente la sección §2 de [`index.md`](index.md#2-est%C3%A1ndares-obligatorios-de-calidad-arquitectura-y-enlaces-todas-las-fases) (especialmente **SRP**, **Thin Components / Fat Store**, **EntitySignals** y uso de `shareds/`).

---

## 1. Arquitectura SRP, *Thin Components / Fat Store* y `shareds/`

1. **Contenedor de ficha + 6 pestañas desacopladas:**
   - `OperationalCropDetailComponent` carga `store.loadAppCropDetail(id)` al entrar y aloja `<d-tabs>` + `<d-tab>` (`@sharedComponents/tabs`), delegando cada pestaña a un subcomponente propio.
2. **Modales reutilizables (sin duplicar código):**
   - `QualityFieldFormModalComponent` y `CategoryFormModalComponent` aceptan `varietyId = input<number | null>(null)` para servir tanto en las pestañas comunes (2 y 3, `varietyId = null`) como en los overrides de la pestaña 6 (`varietyId = variety.id`).
   - `FormulaBuilderModalComponent` (Fase 2) se abre vía `DpDialogService.open(...)` desde:
     - Pestaña 2 (`TICKET_KPI`): `{ lockedTargetScope: FormulaTargetScope.TICKET_KPI, availableQualityFields }`
     - Pestaña 4 (`SERVICE`): `{ lockedTargetScope: FormulaTargetScope.SERVICE, availableQualityFields, availableServiceConcepts }`
     - Pestaña 5 (`LIQUIDATION`): `{ lockedTargetScope: FormulaTargetScope.LIQUIDATION, availableQualityFields, availableServiceConcepts }`
3. **Componentes de `shareds/` y `EntitySignals`:**
   - `<d-tabs>` / `<d-tab>` para la navegación de las 6 pestañas.
   - `<dv-card>` (`DV_CARD`) para tarjetas de cabecera, fórmula asignada y esquema efectivo.
   - `<dv-simpletable>` (`DV_SIMPLETABLE`) para las tablas internas de campos 24h, categorías, servicios, pasos de fórmula, variedades y esquema efectivo.
   - `<d-form>` / `<d-input>` enlazados directamente a `AppCropSignal`, `AppCropQualityFieldSignal`, `AppCropLiquidationCategorySignal`, `AppCropServiceConceptSignal` y `AppCropVarietySignal` (`copyFrom`, `persist()`, `toPatch()`, `toDto()`).
   - `DpDialogService` (`showConfirm`) y `DpPopoverService`.
4. **Invariantes:** `.ts`, `.html` y `.css` separados, `standalone: true`, `ChangeDetectionStrategy.OnPush`, `input()`/`output()`, `@if`/`@for`, `strict: true` (cero `any`), 100% i18n (`es.json` / `en.json`).

---

## 2. Árbol de Archivos `.ts / .html / .css` de Fase 4

| Acción | Archivo en `laborebox-crm/` | Responsabilidad |
| :---: | :--- | :--- |
| **Editar** | `src/app/core/store/operational-crops.store.ts` | Añadir `*FromSignal` (cabecera y 4 sub-recursos) + `moveItemOrder` |
| **Editar** | `src/app/pages/operational-crops/operational-crops.routes.ts` | Añadir `path: ':id'` **DESPUÉS** de `path: 'formulas'` |
| **Editar** | `src/app/pages/operational-crops/operational-crops-list/operational-crops-list.component.ts` | Navegar a `/operational-crops/:id` en `configure` y tras crear un cultivo |
| **Editar** | `public/assets/i18n/es.json` | Claves `OPERATIONAL_CROPS.DETAIL.*` |
| **Editar** | `public/assets/i18n/en.json` | Equivalentes en inglés |
| **Crear** | `src/app/pages/operational-crops/detail/operational-crop-detail.component.{ts,html,css}` | Contenedor de ficha + `<d-tabs>` |
| **Crear** | `src/app/pages/operational-crops/detail/tab-general/crop-general-tab.component.{ts,html,css}` | Pestaña 1: General y Herencia |
| **Crear** | `src/app/pages/operational-crops/detail/tab-quality-fields/crop-quality-fields-tab.component.{ts,html,css}` | Pestaña 2: Análisis 24h Común y KPIs |
| **Crear** | `src/app/pages/operational-crops/detail/tab-quality-fields/quality-field-form-modal/quality-field-form-modal.component.{ts,html,css}` | Modal alta/edición campo 24h (común o variedad) |
| **Crear** | `src/app/pages/operational-crops/detail/tab-categories/crop-categories-tab.component.{ts,html,css}` | Pestaña 3: Categorías Comunes |
| **Crear** | `src/app/pages/operational-crops/detail/tab-categories/category-form-modal/category-form-modal.component.{ts,html,css}` | Modal alta/edición categoría (común o variedad) |
| **Crear** | `src/app/pages/operational-crops/detail/tab-service-concepts/crop-service-concepts-tab.component.{ts,html,css}` | Pestaña 4: Conceptos de Servicio |
| **Crear** | `src/app/pages/operational-crops/detail/tab-service-concepts/service-concept-form-modal/service-concept-form-modal.component.{ts,html,css}` | Modal alta/edición concepto de servicio |
| **Crear** | `src/app/pages/operational-crops/detail/tab-liquidation-formula/crop-liquidation-formula-tab.component.{ts,html,css}` | Pestaña 5: Fórmula de Liquidación |
| **Crear** | `src/app/pages/operational-crops/detail/tab-varieties/crop-varieties-tab.component.{ts,html,css}` | Pestaña 6: Detalle por Variedad + Esquema Efectivo |
| **Crear** | `src/app/pages/operational-crops/detail/tab-varieties/activate-variety-modal/activate-variety-modal.component.{ts,html,css}` | Modal activar variedad oficial Capa 1 |

---

## 3. Rutas y Navegación desde Listado

### 3.1. `src/app/pages/operational-crops/operational-crops.routes.ts`
```ts
export const OPERATIONAL_CROPS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./operational-crops-list/operational-crops-list.component').then(
        (m) => m.OperationalCropsListComponent
      ),
    data: { module: AppModule.OPERATIONAL_CROPS },
  },
  // IMPORTANTE: 'formulas' SIEMPRE antes de ':id'.
  {
    path: 'formulas',
    loadComponent: () =>
      import('./formulas/formulas-list/formulas-list.component').then(
        (m) => m.FormulasListComponent
      ),
    data: { module: AppModule.OPERATIONAL_CROPS },
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./detail/operational-crop-detail.component').then(
        (m) => m.OperationalCropDetailComponent
      ),
    data: { module: AppModule.OPERATIONAL_CROPS },
  },
];
```

### 3.2. `OperationalCropsListComponent`
- Inyectar `Router`.
- En `onTableAction` (`case 'configure'`): `void this.router.navigate(['/operational-crops', event.row.id]);` (sustituyendo el popover `DETAIL_PENDING`).
- En `onCreate()`: suscribirse a `ref.onClose$` y, si devuelve `created: AppCrop`, navegar a `['/operational-crops', created.id]`.

---

## 4. Ampliación de `OperationalCropsStore` (§2.8 *Fat Store*)

Para mantener las 6 pestañas y sus modales con **code-behind mínimo**, añadir al Store:

1. **`updateAppCropFromSignal(id: number, cropSignal: AppCropSignal): Promise<AppCrop | null>`**
   - Extrae `toPatch()` limitando estrictamente a los 4 campos mutables (`name`, `code_internal`, `liquidation_formula_id`, `is_active`) y llama a `updateAppCrop(id, patch)`.
2. **`saveQualityFieldFromSignal(cropId: number, fieldSignal: AppCropQualityFieldSignal, varietyId: number | null): Promise<{ item: AppCropQualityField | null; validationErrorKey: string | null }>`**
   - Si `is_calculated` es `true` y `formula_id` es `null`/0, devuelve `{ item: null, validationErrorKey: 'OPERATIONAL_CROPS.DETAIL.VALIDATION_KPI_FORMULA_REQUIRED' }`.
   - En creación usa `toDto()` (`app_crop_variety_id: varietyId`); en edición usa `toPatch()`.
3. **`saveLiquidationCategoryFromSignal(cropId: number, catSignal: AppCropLiquidationCategorySignal, varietyId: number | null): Promise<AppCropLiquidationCategory | null>`**
   - En creación usa `toDto()` (`app_crop_variety_id: varietyId`); en edición usa `toPatch()`.
4. **`saveServiceConceptFromSignal(cropId: number, srvSignal: AppCropServiceConceptSignal): Promise<{ item: AppCropServiceConcept | null; validationErrorKey: string | null }>`**
   - Si `input_kind !== ServiceInputKind.INFO` y `formula_id` es `null`/0, devuelve `{ item: null, validationErrorKey: 'OPERATIONAL_CROPS.DETAIL.VALIDATION_SERVICE_FORMULA_REQUIRED' }`.
   - En creación usa `toDto()`; en edición usa `toPatch()`.
5. **`saveVarietyFromSignal(cropId: number, varietySignal: AppCropVarietySignal): Promise<AppCropVariety | null>`**
   - En creación valida `official_crop_variety_id > 0` y llama a `createVariety`; en edición usa `toPatch()` y llama a `updateVariety`.
6. **`moveItemOrder(ids: number[], index: number, delta: -1 | 1): number[]`**
   - Helper puro reutilizado por las pestañas 2, 3 y 4 para calcular `ordered_ids` antes de llamar a `reorderQualityFields` / `reorderLiquidationCategories` / `reorderServiceConcepts`.

---

## 5. Especificación del Contenedor y las 6 Pestañas

### 5.0. Contenedor (`OperationalCropDetailComponent`)
- Lee `:id` desde `ActivatedRoute` (`Number(route.snapshot.paramMap.get('id'))`), ejecuta `store.loadAppCropDetail(id)` en `ngOnInit` y `store.clearSelectedAppCrop()` en `ngOnDestroy`.
- Cabecera con botón `← Volver` (`routerLink="/operational-crops"`), nombre del cultivo, badge `ES/PT`, especie oficial (`SIEX/IFAP · EPPO`) y estado `Activo/Inactivo`.
- `<d-tabs [activeTab]="activeTab()" (activeTabChange)="activeTab.set($event)">` con 6 `<d-tab>`:
  - `general`, `quality`, `categories`, `services`, `formula`, `varieties`.
  - Escucha `(switchTab)="activeTab.set($event)"` emitido desde Pestaña 3 o Pestaña 5 para saltos directos entre pestañas.

### 5.1. Pestaña 1 — General y Herencia (`CropGeneralTabComponent`)
- **Input:** `crop = input.required<AppCrop>()`.
- **Estado:** `cropSignal = new AppCropSignal()`, sincronizado en `effect()` con `copyFrom(crop)` + `persist()`.
- **Vista:** `<dv-card>` + `<d-form>` con `<d-input>` editables para `cropSignal.name`, `cropSignal.code_internal`, `cropSignal.is_active` (`boolean`), y bloque de solo lectura 🔒 para `country_code`, `official_crop_type` (SIEX/IFAP + EPPO), `pyg_account_code` y `kg_ticket_mode`.
- **Guardado:** llama a `store.updateAppCropFromSignal(crop().id, this.cropSignal)` + `DpPopoverService`.

### 5.2. Pestaña 2 — Análisis 24h y KPIs (`CropQualityFieldsTabComponent` + `QualityFieldFormModalComponent`)
- **Input:** `crop = input.required<AppCrop>()`.
- **Tabla (`<dv-simpletable>`):** lista `crop().quality_fields` con etiqueta, `field_key`, `data_type`, `unit`, badge `Manual / KPI calculado`, `required_for_liquidation`, estado y acciones (`↑`, `↓`, `Editar`, `Activar/Desactivar`).
- **Modal (`QualityFieldFormModalComponent`):** inputs `cropId`, `fieldItem` (`AppCropQualityField | null`), `varietyId` (`number | null`), `contextQualityFields`. Enlaza `fieldSignal = new AppCropQualityFieldSignal()` con `<d-form>`: `label`, `data_type`, `unit`, `required_for_liquidation`, `show_in_table_by_default`, `is_calculated` (`boolean`) y, si `is_calculated`, selector de fórmula `TICKET_KPI` + botón `+ Nueva` que abre `FormulaBuilderModalComponent`. Guarda vía `store.saveQualityFieldFromSignal(...)`.

### 5.3. Pestaña 3 — Categorías Comunes (`CropCategoriesTabComponent` + `CategoryFormModalComponent`)
- **Inputs/Outputs:** `crop = input.required<AppCrop>()`, `switchTab = output<string>()`.
- **Banner contextual:** indica si la fórmula asignada usa categorías (`supports_categories`) y botón acceso directo `switchTab.emit('formula')`.
- **Tabla (`<dv-simpletable>`):** lista `crop().liquidation_categories` (`label`, `category_key`, badge `is_rejected_bucket`, estado y acciones `↑`, `↓`, `Editar`, `Activar/Desactivar`).
- **Modal (`CategoryFormModalComponent`):** inputs `cropId`, `categoryItem`, `varietyId`. Enlaza `categorySignal = new AppCropLiquidationCategorySignal()` (`label`, `is_rejected_bucket`). Guarda vía `store.saveLiquidationCategoryFromSignal(...)`.

### 5.4. Pestaña 4 — Conceptos de Servicio (`CropServiceConceptsTabComponent` + `ServiceConceptFormModalComponent`)
- **Input:** `crop = input.required<AppCrop>()`.
- **Tabla (`<dv-simpletable>`):** lista `crop().service_concepts` (`label`, `concept_key`, `input_kind`, `decimals`, fórmula asociada, estado y acciones `↑`, `↓`, `Editar`, `Activar/Desactivar`).
- **Modal (`ServiceConceptFormModalComponent`):** inputs `cropId`, `serviceItem`, `contextQualityFields`, `contextServiceConcepts`. Enlaza `serviceSignal = new AppCropServiceConceptSignal()` (`label`, `input_kind`, `decimals`, `formula_id` filtrado a `FormulaTargetScope.SERVICE` + botón `+ Nueva` abriendo `FormulaBuilderModalComponent`). Guarda vía `store.saveServiceConceptFromSignal(...)`.

### 5.5. Pestaña 5 — Fórmula de Liquidación (`CropLiquidationFormulaTabComponent`)
- **Inputs/Outputs:** `crop = input.required<AppCrop>()`, `switchTab = output<string>()`.
- En `ngOnInit` / cambio de cultivo carga `formulasStore.loadSimpleFormulas(FormulaTargetScope.LIQUIDATION, crop().id)` para obtener `compatible`, `missing_fields` y `missing_categories`.
- **Vista:** `<dv-card>` con selector de fórmula (mostrando aviso claro si una fórmula no es compatible y qué campos/categorías faltan, más acceso directo `switchTab.emit('categories')`), botones `Editar fórmula` y `+ Nueva fórmula` (abriendo `FormulaBuilderModalComponent` con contexto del cultivo y reasignando si se crea una nueva) y `<dv-simpletable>` con los pasos de `crop().liquidation_formula?.steps`.

### 5.6. Pestaña 6 — Detalle por Variedad (`CropVarietiesTabComponent` + `ActivateVarietyModalComponent`)
- **Input:** `crop = input.required<AppCrop>()`.
- **Panel superior / lateral:** lista de `crop().varieties` + botón `+ Activar Variedad` que abre `ActivateVarietyModalComponent` (carga `store.loadOfficialCropVarieties(crop().official_crop_type_id)`, filtra las ya activadas, permite elegir variedad oficial, `display_name`, `reference_yield_pct`, `pyg_account_override` y guarda vía `store.saveVarietyFromSignal`).
- **Detalle de variedad seleccionada:**
  - Edición de `AppCropVarietySignal` (`display_name`, `reference_yield_pct`, `pyg_account_override`, `is_active`).
  - Overrides propios de la variedad (`extra_quality_fields` y `extra_categories`) reutilizando `QualityFieldFormModalComponent` y `CategoryFormModalComponent` pasando `[varietyId]="selectedVariety.id"`.
  - Previsualización de **Esquema Efectivo** (`store.loadEffectiveSchema(crop().id, selectedVariety.id)`) en `<dv-card>` + `<dv-simpletable>` con badge de origen `CROP` vs `VARIETY`.

---

## 6. Claves i18n (`es.json` y `en.json`)

Añadir bajo `OPERATIONAL_CROPS.DETAIL.*`:
- `BACK_TO_LIST`, `NOT_FOUND`, `TABS` (`GENERAL`, `QUALITY`, `CATEGORIES`, `SERVICES`, `FORMULA`, `VARIETIES`)
- `GENERAL.*` (`TITLE`, `SUBTITLE`, `SAVE`, `SAVE_SUCCESS`, `IMMUTABLE_SECTION`, `MUTABLE_SECTION`)
- `QUALITY.*` (`TITLE`, `NEW`, `EDIT`, `EMPTY`, `COL_LABEL`, `COL_KEY`, `COL_TYPE`, `COL_UNIT`, `COL_ORIGIN`, `COL_REQUIRED`, `TYPE_MANUAL`, `TYPE_KPI`, `IS_CALCULATED`, `FORMULA`, `SHOW_IN_TABLE`, `SAVE_SUCCESS`, `VALIDATION_KPI_FORMULA_REQUIRED`)
- `CATEGORIES.*` (`TITLE`, `NEW`, `EDIT`, `EMPTY`, `COMPAT_USES`, `COMPAT_NO_USES`, `GO_TO_FORMULA`, `IS_REJECTED_BUCKET`, `SAVE_SUCCESS`)
- `SERVICES.*` (`TITLE`, `NEW`, `EDIT`, `EMPTY`, `INPUT_KIND`, `DECIMALS`, `FORMULA`, `SAVE_SUCCESS`, `VALIDATION_SERVICE_FORMULA_REQUIRED`)
- `FORMULA.*` (`TITLE`, `ASSIGNED`, `COMPATIBLE_BADGE`, `INCOMPATIBLE_BADGE`, `MISSING_FIELDS`, `MISSING_CATEGORIES`, `CHANGE_BTN`, `EDIT_BTN`, `NEW_BTN`, `STEPS_TITLE`, `CHANGE_SUCCESS`)
- `VARIETIES.*` (`TITLE`, `ACTIVATE_BTN`, `EMPTY`, `OFFICIAL_VARIETY`, `DISPLAY_NAME`, `REFERENCE_YIELD`, `PYG_OVERRIDE`, `EXTRA_QUALITY_TITLE`, `EXTRA_CATEGORIES_TITLE`, `EFFECTIVE_SCHEMA_TITLE`, `LOAD_SCHEMA_BTN`, `ORIGIN_CROP`, `ORIGIN_VARIETY`, `SAVE_SUCCESS`)

---

## 7. Estrategia de Conversión del HTML Plano (`prototipo_tickets_liquidaciones.html`, L1318–1600)

| Bloque en el Prototipo HTML | Implementación Obligatoria en `laborebox-crm` |
| :--- | :--- |
| Botones `.tab-btn` manuales (`general`..`varieties`) | `<d-tabs>` + 6 `<d-tab>` en `OperationalCropDetailComponent` |
| Pestaña 1 (`general`): `<input>` / `<select>` planos | `CropGeneralTabComponent` con `<dv-card>` + `<d-form>`/`<d-input>` sobre `AppCropSignal` |
| Pestaña 2 (`quality`): `<table>` manual + modal genérico | `CropQualityFieldsTabComponent` con `<dv-simpletable>` + `QualityFieldFormModalComponent` (`AppCropQualityFieldSignal`) |
| Pestaña 3 (`categories`): `<table>` manual + banner | `CropCategoriesTabComponent` con `<dv-card>` + `<dv-simpletable>` + `CategoryFormModalComponent` |
| Pestaña 4 (`services`): `<table>` manual | `CropServiceConceptsTabComponent` con `<dv-simpletable>` + `ServiceConceptFormModalComponent` |
| Pestaña 5 (`formula`): caja manual + preview | `CropLiquidationFormulaTabComponent` con `<dv-card>`, selector de compatibilidad, `FormulaBuilderModalComponent` y `<dv-simpletable>` |
| Pestaña 6 (`varieties`): selector + listas + esquema efectivo | `CropVarietiesTabComponent` + `ActivateVarietyModalComponent`, reutilización de modales de 24h/categorías con `varietyId`, y `<dv-simpletable>` de esquema efectivo |

---

## 8. Criterios de Aceptación de Fase 4

1. Ruta `/operational-crops/:id` declarada **después** de `formulas` en `operational-crops.routes.ts` y navegación completa desde `OperationalCropsListComponent`.
2. 6 pestañas modulares + 4 modales pequeños siguiendo SRP y *Thin Components / Fat Store* (validaciones y armado de payloads en `OperationalCropsStore`).
3. Reutilización real de `FormulaBuilderModalComponent` (Fase 2), `QualityFieldFormModalComponent` y `CategoryFormModalComponent`.
4. Todos los componentes con `.ts`, `.html` y `.css` separados, `OnPush`, `input()`/`output()`, `@if`/`@for`, cero `any`, `EntitySignals` (`persist()`, `toPatch()`, `toDto()`) y 100% i18n en `es.json` / `en.json`.
5. `npm run build` en `laborebox-crm/` finaliza con exit code `0`.
