# Fase 2 — Biblioteca y Modal Constructor de Fórmulas (UI Reutilizable)

Especificación técnica 1:1 para implementar la **Biblioteca de Fórmulas** (`/operational-crops/formulas`) y el **Modal Constructor de Fórmulas** dentro del módulo de **Cultivos Operativos** en `laborebox-crm`, siguiendo la distribución real de `src/app/pages/`, el principio de **Responsabilidad Única (SRP)**, las capacidades nativas de [`src/app/components/shareds/`](../../../../laborebox-crm/src/app/components/shareds/) y el enlace directo con `EntitySignals` (`BaseSignal`, `persist()`, `toPatch()`, `toDto()`) y [`CalculationFormulasStore`](../../../../laborebox-crm/src/app/core/store/calculation-formulas.store.ts).

> **Prerrequisito completado:** Fase 1 aprobada (`CalculationFormulasStore`, DTOs/Signals, `EndPoints.ts` y `calculation-formulas.mock.ts`).
> **Estándares obligatorios:** cumplir íntegramente la sección §2 de [`index.md`](index.md#2-est%C3%A1ndares-obligatorios-de-calidad-arquitectura-y-enlaces-todas-las-fases).

---

## 1. Coherencia con el Proyecto, SRP y `shareds/`

### 1.1. Cohesión de dominio (igual que `products/`, `projects/`, `assets/`)
- Las fórmulas de cálculo **no son un módulo huérfano**: solo existen para configurar cultivos operativos (liquidación, conceptos de servicio y KPIs 24h).
- Igual que `src/app/pages/products/` agrupa `phytosanitary-list/`, `fertilizer-list/` y `general-product-list/` bajo un único `products.routes.ts`, todo el dominio cuelga de **`src/app/pages/operational-crops/`** y de un único **`operational-crops.routes.ts`**:
  - `/operational-crops` → Listado de Cultivos Operativos (Fase 3; en Fase 2 redirige temporalmente a `formulas` hasta que exista el listado).
  - `/operational-crops/formulas` → Biblioteca de Fórmulas (`src/app/pages/operational-crops/formulas/formulas-list/`).
  - `/operational-crops/:id` → Ficha de Cultivo Operativo de 6 pestañas (Fase 4).
- En el menú lateral (`sidebar-menu.config.ts`) se añade **una única entrada** (`navigation.operational_crops` → `/operational-crops`); desde la cabecera de Cultivos Operativos se navegará a `/operational-crops/formulas`.

### 1.2. Responsabilidad Única (SRP) — Contenedor + Presentacionales
En lugar de un modal monolítico, `formula-builder-modal` se divide en **1 contenedor delgado + 3 subcomponentes presentacionales puros**:
1. **`FormulaBuilderModalComponent` (Contenedor):** coordina `DpDialogRef`, `CalculationFormulasStore`, `CalculationFormulaSignal` (`copyFrom`, `persist`, `toPatch`, `toDto`), metadatos de la fórmula, lista de pasos y guardado/simulación.
2. **`FormulaStepEditorComponent` (Presentacional puro):** edita el paso activo (`CalculationFormulaStepSignal`), genera el slug `result_key` y renderiza/manipula la tira visual de `expression_tokens`. No inyecta stores.
3. **`FormulaTokenPaletteComponent` (Presentacional puro):** muestra chips clicables de campos del sistema, campos de calidad/servicio (de contexto o manuales), pasos previos (`step_order < N`), operadores y constante numérica; emite el `FormulaToken` seleccionado. No inyecta stores.
4. **`FormulaSimulatorComponent` (Presentacional puro):** renderiza los inputs numéricos para `sample_values` y la tabla de resultados paso a paso con `<dv-simpletable>`; emite el evento `simulate`. No inyecta stores.

### 1.3. Uso completo de `shareds/` y reglas estrictas
- **`as-data-table`:** `<as-data-table>` + `<a-datacolumn>` con tipos nativos `chip`, `boolean`, `actions` y filtros declarativos (`ChipConfig`, `BooleanConfig`, `ActionConfig`, `FilterOption`, `ActionClickEvent<CalculationFormula>`, `LoadDataEvent`).
- **`dp-form`:** `<d-form>` + `<d-input>` enlazados directamente a `CalculationFormulaSignal` y `CalculationFormulaStepSignal`.
- **`tabs`:** `<d-tabs>` + `<d-tab>` en la columna derecha del modal (Paleta / Simulador).
- **`dv-simpletable` (`DV_SIMPLETABLE`):** tabla de resultados de simulación paso a paso.
- **`dv-card` (`DV_CARD`):** tarjetas para aviso de fórmula compartida y contenedor del paso activo.
- **`dp-dialog`:** `DpDialogService`, `DpDialogRef<CalculationFormula | null>` y `DpPopoverService`.
- **Invariantes obligatorios:** `.ts`, `.html` y `.css` **separados** en todos los componentes (cero `template:`/`styles:` inline), `standalone: true`, `ChangeDetectionStrategy.OnPush`, `input()`/`output()`, `@if`/`@for`/`@switch`, **tipado estricto (`strict: true`, cero `any`)** y cero texto hardcoded (`LanguageStore.translate`).

---

## 2. Árbol de Archivos `.ts / .html / .css` de Fase 2

| Acción | Archivo en `laborebox-crm/` | Responsabilidad |
| :---: | :--- | :--- |
| **Editar** | `src/app/app.routes.ts` | Ruta lazy única `operational-crops` |
| **Editar** | `src/app/layout/main-layout/sidebar/sidebar-menu.config.ts` | Entrada única `navigation.operational_crops` bajo `navigation.global_config` |
| **Editar** | `public/assets/i18n/es.json` | Claves `navigation.operational_crops` y `CALCULATION_FORMULAS.*` |
| **Editar** | `public/assets/i18n/en.json` | Equivalentes en inglés |
| **Crear** | `src/app/pages/operational-crops/operational-crops.routes.ts` | `OPERATIONAL_CROPS_ROUTES` (`formulas` declarado **antes** que futuro `:id`) |
| **Crear** | `src/app/pages/operational-crops/formulas/formulas-list/formulas-list.component.{ts,html,css}` | Biblioteca de fórmulas (`/operational-crops/formulas`) |
| **Crear** | `src/app/pages/operational-crops/formulas/formula-builder-modal/formula-builder-modal.component.{ts,html,css}` | Contenedor del modal 2 columnas |
| **Crear** | `src/app/pages/operational-crops/formulas/formula-builder-modal/formula-step-editor/formula-step-editor.component.{ts,html,css}` | Presentacional: edición del paso activo y tokens |
| **Crear** | `src/app/pages/operational-crops/formulas/formula-builder-modal/formula-token-palette/formula-token-palette.component.{ts,html,css}` | Presentacional: paleta de campos, pasos y operadores |
| **Crear** | `src/app/pages/operational-crops/formulas/formula-builder-modal/formula-simulator/formula-simulator.component.{ts,html,css}` | Presentacional: entradas de prueba y `<dv-simpletable>` |

---

## 3. Rutas y Menú Principal

- **`src/app/app.routes.ts`** (en `MainLayoutComponent.children`):
  ```ts
  {
    path: 'operational-crops',
    loadChildren: () =>
      import('./pages/operational-crops/operational-crops.routes').then(
        (m) => m.OPERATIONAL_CROPS_ROUTES
      ),
  },
  ```
- **`src/app/pages/operational-crops/operational-crops.routes.ts`**:
  ```ts
  export const OPERATIONAL_CROPS_ROUTES: Routes = [
    // En Fase 3, path: '' cargará OperationalCropsListComponent.
    // IMPORTANTE: 'formulas' debe declararse SIEMPRE antes que ':id' (Fase 4).
    {
      path: '',
      redirectTo: 'formulas',
      pathMatch: 'full',
    },
    {
      path: 'formulas',
      loadComponent: () =>
        import('./formulas/formulas-list/formulas-list.component').then(
          (m) => m.FormulasListComponent
        ),
      data: { module: AppModule.OPERATIONAL_CROPS },
    },
  ];
  ```
- **`src/app/layout/main-layout/sidebar/sidebar-menu.config.ts`** (en `navigation.global_config.submenus`):
  ```ts
  {
    icon: 'eco',
    label: 'navigation.operational_crops',
    route: '/operational-crops',
    module: AppModule.OPERATIONAL_CROPS,
  }
  ```

---

## 4. Pantalla — Biblioteca de Fórmulas (`FormulasListComponent`)

- **Inyecciones:** `CalculationFormulasStore`, `LanguageStore`, `DpDialogService`, `DpPopoverService`.
- **`<as-data-table>`** enlazado al Store:
  ```html
  <as-data-table
    [data]="store.formulasList()"
    [totalRecords]="store.totalFormulas()"
    [localData]="false"
    (loadData)="onLoadData($event)"
    (actionClick)="onTableAction($event)"
    [selectBy]="'id'"
  >
  ```
- **Columnas `<a-datacolumn>` con tipos nativos:**
  1. `key="name"` — texto (`sortable`, `filterable`, `pinned`).
  2. `key="target_scope"` — `type="chip"`, `[chipConfig]="targetScopeChipConfig()"`, `filterType="select"`, `[filterOptions]="targetScopeFilterOptions()"`.
  3. `key="supports_categories"` — `type="boolean"`, `[booleanConfig]="booleanBadgeConfig()"`, `filterType="boolean"`.
  4. `key="steps"` — `type="custom"` (nº de pasos + resumen legible de la última expresión).
  5. `key="usage_summary"` — `type="custom"` (chips de `crops`, `services` y `quality_fields`).
  6. `key="is_active"` — `type="boolean"`, `[booleanConfig]="statusBadgeConfig()"`, `filterType="boolean"`.
  7. `key="actions"` — `type="actions"`, `[actionConfig]="rowActionsConfig"` (`edit`, `clone`, `toggleActive`) procesado en `onTableAction(event: ActionClickEvent<CalculationFormula>)`:
     - `edit`: abre `FormulaBuilderModalComponent` con `{ formulaId: event.row.id }`.
     - `clone`: llama a `store.cloneFormula(event.row.id)`, muestra `DpPopoverService.showSuccess` y recarga.
     - `toggleActive`: confirma con `DpDialogService.showConfirm(...)` y llama a `store.toggleFormulaActive(event.row.id, !event.row.is_active)` (mostrando `DpPopoverService.showError` si responde `409`).

---

## 5. Desglose SRP del Modal Constructor de Fórmulas

```ts
export interface FormulaContextField {
  key: string;
  label: string;
}
```

### 5.1. `FormulaBuilderModalComponent` (Contenedor)
- **Inputs (`input()`):**
  - `formulaId = input<number | null>(null)`
  - `lockedTargetScope = input<FormulaTargetScope | null>(null)`
  - `initialSupportsCategories = input<boolean | null>(null)`
  - `availableQualityFields = input<FormulaContextField[]>([])`
  - `availableServiceConcepts = input<FormulaContextField[]>([])`
- **Estado y `EntitySignal`:**
  - `formulaSignal = new CalculationFormulaSignal()`
  - `activeStepIndex = signal<number>(0)`
  - `rightTab = signal<string>('palette')`
  - `sampleValues = signal<Record<string, number>>({})`
- **Ciclo de vida:**
  - En `ngOnInit`: carga `store.loadSystemFields()`. Si `formulaId() !== null`, ejecuta `store.loadFormulaDetail(id)` → `this.formulaSignal.copyFrom(detail)` → `this.formulaSignal.persist()`. Si es alta, aplica `lockedTargetScope()` / `initialSupportsCategories()` y crea un primer `CalculationFormulaStepSignal`.
  - Columna izquierda: `<dv-card>` de aviso si `usage_summary` tiene usos activos; `<d-form>` con `<d-input>` enlazados a `formulaSignal.name`, `formulaSignal.target_scope`, `formulaSignal.supports_categories`, `formulaSignal.description`; lista de pasos (añadir, subir, bajar, eliminar, seleccionar) y `<app-formula-step-editor>`.
  - Columna derecha: `<d-tabs>` con `<d-tab id="palette">` (`<app-formula-token-palette>`) y `<d-tab id="simulator">` (`<app-formula-simulator>`).
  - En `onSave()`: valida `<d-form>` y pasos (`steps.length > 0`, `result_key` único, `expression_tokens.length > 0`, orden `step_order < N`). En edición usa `this.formulaSignal.toPatch()` + `steps` mapeados a `CalculationFormulaStepPayload[]` para `store.updateFormula(id, patch)`; en alta usa `this.formulaSignal.toDto()` para `store.createFormula(payload)`. Cierra con `dialogRef.close(saved)`.

### 5.2. `FormulaStepEditorComponent` (Presentacional)
- **Responsabilidad:** editar los campos del paso activo y su tira de tokens.
- **Inputs:** `step = input.required<CalculationFormulaStepSignal>()`, `stepIndex = input.required<number>()`, `totalSteps = input.required<number>()`.
- **Outputs:** `moveUp = output<void>()`, `moveDown = output<void>()`, `removeStep = output<void>()`, `removeTokenAt = output<number>()`, `undoToken = output<void>()`, `clearTokens = output<void>()`.
- **Vista:** `<dv-card>` + `<d-input>` enlazados a `step().label`, `step().result_key` (auto-slug desde `label` si no fue editado manualmente), `step().scope`, `step().output_role`, y chips coloreados por `token.kind` con botón `×`.

### 5.3. `FormulaTokenPaletteComponent` (Presentacional)
- **Responsabilidad:** exponer las piezas insertables según el paso activo.
- **Inputs:** `systemFields = input<FormulaSystemFieldItem[]>([])`, `operators = input<string[]>([])`, `qualityFields = input<FormulaContextField[]>([])`, `serviceConcepts = input<FormulaContextField[]>([])`, `previousSteps = input<{ result_key: string; label: string }[]>([])`.
- **Outputs:** `insertToken = output<FormulaToken>()`.
- **Vista:** secciones con chips clicables (Campos del Sistema, Calidad, Servicios, Pasos Anteriores `step_order < N`, Operadores/Funciones), mini input para constante numérica `{ kind: 'const', value }` y mini input opcional para clave manual `quality`/`service` cuando se edita desde la biblioteca global.

### 5.4. `FormulaSimulatorComponent` (Presentacional)
- **Responsabilidad:** capturar valores de prueba y mostrar resultados de simulación.
- **Inputs:** `fieldKeys = input<string[]>([])`, `sampleValues = input<Record<string, number>>({})`, `results = input<FormulaSimulationStepResult[]>([])`, `isSimulating = input<boolean>(false)`.
- **Outputs:** `sampleValueChange = output<{ key: string; value: number }>()`, `simulate = output<void>()`.
- **Vista:** inputs numéricos `<d-input type="number" [field]="getSampleSignal(key)">` (donde el componente mantiene un mapa interno `Record<string, WritableSignal<number>>` sincronizado con `sampleValues()` para enlazar con `d-input` bajo tipado estricto), botón `Simular` y tabla `<dv-simpletable [data]="results()" trackKey="step_order">` (`DV_SIMPLETABLE`) con columnas Paso, Clave y Resultado/Error.

---

## 6. Claves i18n (`es.json` y `en.json`)

Añadir de forma simétrica en ambos archivos:
- `navigation.operational_crops`: `"Cultivos Operativos"` / `"Operational Crops"`
- `CALCULATION_FORMULAS.LIST.*`: `TITLE`, `NEW`, `COL_NAME`, `COL_SCOPE`, `COL_CATEGORIES`, `COL_STEPS`, `COL_USAGE`, `CLONE`, `CONFIRM_DEACTIVATE_TITLE`, `CONFIRM_DEACTIVATE_MSG`, `CONFIRM_ACTIVATE_MSG`, `CLONE_SUCCESS`, `STATUS_SUCCESS`, `IN_USE_ERROR`
- `CALCULATION_FORMULAS.MODAL.*`: `TITLE_NEW`, `TITLE_EDIT`, `SHARED_WARNING`, `NAME`, `TARGET_SCOPE`, `SUPPORTS_CATEGORIES`, `DESCRIPTION`, `STEPS_TITLE`, `ADD_STEP`, `STEP_LABEL`, `STEP_KEY`, `STEP_SCOPE`, `STEP_OUTPUT_ROLE`, `EXPRESSION`, `UNDO_TOKEN`, `CLEAR_EXPRESSION`, `TAB_PALETTE`, `TAB_SIMULATOR`, `SYSTEM_FIELDS`, `QUALITY_FIELDS`, `SERVICE_FIELDS`, `PREVIOUS_STEPS`, `OPERATORS`, `CONSTANT_VALUE`, `ADD_CONSTANT`, `ADD_CUSTOM_FIELD`, `SIMULATE_BTN`, `SIMULATION_RESULTS`, `SIM_COL_STEP`, `SIM_COL_KEY`, `SIM_COL_RESULT`, `SAVE_SUCCESS`, `VALIDATION_EMPTY_STEPS`, `VALIDATION_EMPTY_TOKENS`

---

## 7. Estrategia de Conversión del HTML Plano (`prototipo_tickets_liquidaciones.html`) a Componentes Angular

La referencia visual en [`prototipo_tickets_liquidaciones.html`](../../analisis_tecnico/dise%C3%B1os_pendietes/tifkets-ventas/prototipo_tickets_liquidaciones.html) (`renderFormulasConfig()` líneas 1135–1197 y Modal Constructor líneas 2950–3070) es HTML plano imperativo. Su conversión a `laborebox-crm` **no copia HTML/tablas artesanales**, sino que traduce cada bloque a su componente oficial del proyecto:

| Bloque en el Prototipo HTML | Implementación Obligatoria en `laborebox-crm` |
| :--- | :--- |
| **Cabecera `Configuración Global — Fórmulas`** + botones `← Ir a Cultivos Operativos` y `+ Nueva Fórmula` | Cabecera de página estándar en `formulas-list.component.html` con `RouterLink` a `/operational-crops` y botón que invoca `DpDialogService.open(FormulaBuilderModalComponent)` |
| **`<table>` plana de fórmulas** (`renderFormulasConfig()`) | `<as-data-table [data]="store.formulasList()" [totalRecords]="store.totalFormulas()" [localData]="false">` + `<a-datacolumn>` |
| Badge de ámbito (`LIQUIDATION` / `SERVICE` / `TICKET_KPI`) y filtros | `<a-datacolumn key="target_scope" type="chip" [chipConfig]="..." filterType="select" [filterOptions]="...">` |
| Columna `Categorías` y `Estado` | `<a-datacolumn type="boolean" [booleanConfig]="..." filterType="boolean">` |
| Columna `Acciones` (`Editar`, `Clonar`, `Activar/Desactivar`) | `<a-datacolumn key="actions" type="actions" [actionConfig]="...">` + `(actionClick)` + `DpDialogService.showConfirm(...)` + `DpPopoverService` |
| **Backdrop y caja `.modal-xl`** del Constructor | `DpDialogService.open(FormulaBuilderModalComponent)` + `DpDialogRef<CalculationFormula \| null>` |
| **Banner `.shared-banner` de fórmula compartida** | `<dv-card>` (`DV_CARD`) de aviso en `formula-builder-modal.component.html` |
| **`meta-strip`** (`name`, `description`, `targetScope`, `supportsCategories`) | `<d-form>` + `<d-input>` enlazados directamente a `formulaSignal.name`, `formulaSignal.description`, `formulaSignal.target_scope` y `formulaSignal.supports_categories` |
| **`.step-card` y `.expr-canvas`** (cabecera del paso, `scope`, `outputRole`, botones `↑`/`↓`/`✕` y tira de tokens) | Componente presentacional `FormulaStepEditorComponent` usando `<dv-card>` + `<d-input>` sobre `CalculationFormulaStepSignal` y `@for` de chips por `token.kind` |
| **Barra `.op-toolbar` + `.palette-body`** (buscador, campos sistema/calidad/servicio, pasos previos `step_order < N`, operadores y constante) | Pestaña `palette` dentro de `<d-tabs>`/`<d-tab>` alojando el presentacional `FormulaTokenPaletteComponent` |
| **`.sim-box`** (`sim-inputs` + `sim-results`) | Pestaña `simulator` dentro de `<d-tabs>`/`<d-tab>` alojando el presentacional `FormulaSimulatorComponent` con `<d-input type="number">` + `<dv-simpletable>` (`DV_SIMPLETABLE`) |

---

## 8. Criterios de Aceptación de Fase 2

1. Ruta única `/operational-crops` en `app.routes.ts` y `/operational-crops/formulas` en `operational-crops.routes.ts` (declarada antes que `:id`), con una sola entrada en `sidebar-menu.config.ts` (`AppModule.OPERATIONAL_CROPS`).
2. Desglose SRP estricto: los 3 subcomponentes presentacionales (`formula-step-editor`, `formula-token-palette`, `formula-simulator`) no inyectan stores ni `DpDialogRef`.
3. Todos los componentes con `.ts`, `.html` y `.css` separados, `OnPush`, `input()`/`output()`, `@if`/`@for`, cero `any` y enlace real con `CalculationFormulaSignal` (`persist()`, `toPatch()`, `toDto()`).
4. Uso nativo de `<as-data-table>` (`chip`, `boolean`, `actions`), `<d-form>` / `<d-input>`, `<d-tabs>` / `<d-tab>`, `<dv-card>`, `<dv-simpletable>`, `DpDialogService` y `DpPopoverService`.
5. Cero texto hardcoded; 100% de claves en `es.json` y `en.json`.
6. `npm run build` en `laborebox-crm/` finaliza con exit code `0`.
