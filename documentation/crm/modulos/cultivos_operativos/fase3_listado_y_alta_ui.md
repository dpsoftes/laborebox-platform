# Fase 3 — Listado y Alta de Cultivos Operativos (UI)

Especificación técnica 1:1 para implementar el **Listado de Cultivos Operativos** (`/operational-crops`) y el **Modal de Alta de Cultivo Operativo** en `laborebox-crm`, consumiendo [`OperationalCropsStore`](../../../../laborebox-crm/src/app/core/store/operational-crops.store.ts) y [`CalculationFormulasStore`](../../../../laborebox-crm/src/app/core/store/calculation-formulas.store.ts) (Fase 1) y reutilizando el `FormulaBuilderModalComponent` de Fase 2.

> **Prerrequisitos completados:** Fase 1 y Fase 2 aprobadas y auditadas.  
> **Estándares obligatorios:** cumplir íntegramente la sección §2 de [`index.md`](index.md#2-est%C3%A1ndares-obligatorios-de-calidad-arquitectura-y-enlaces-todas-las-fases).

---

## 1. Coherencia con el Proyecto, SRP y `shareds/`

1. **Cohesión de dominio:**
   - Todo vive dentro de `src/app/pages/operational-crops/` y del único `operational-crops.routes.ts`.
   - Se sustituye el redirect temporal de `path: ''` (puesto en Fase 2) por `OperationalCropsListComponent`, dejando `formulas` en `/operational-crops/formulas` accesible desde la cabecera del listado.
2. **Reutilización entre fases:**
   - Desde el modal de alta (`CreateOperationalCropModalComponent`), el botón `+ Nueva` junto al selector de Fórmula de Liquidación abre directamente [`FormulaBuilderModalComponent`](../../../../laborebox-crm/src/app/pages/operational-crops/formulas/formula-builder-modal/formula-builder-modal.component.ts) mediante `DpDialogService.open(...)` con `{ lockedTargetScope: FormulaTargetScope.LIQUIDATION }`.
3. **Uso completo de `shareds/` y `EntitySignals`:**
   - **Listado:** `<as-data-table>` + `<a-datacolumn>` con tipos nativos `chip`, `boolean`, `actions` y filtros declarativos (`ChipConfig`, `BooleanConfig`, `ActionConfig`, `FilterOption`, `ActionClickEvent<AppCrop>`, `LoadDataEvent`), más `<a-toolbar>` (`ast-table-search`, `ast-table-totals`, `ast-table-column-picker`, `ast-table-export`).
   - **Formulario del modal:** `<d-form>` + `<d-input>` enlazados directamente a `AppCropSignal` (`toDto()` para `POST /api/app-crops`).
   - **Diálogos y avisos:** `DpDialogService`, `DpDialogRef<AppCrop | null>`, `DpPopoverService`.
4. **Invariantes estrictos:** `.ts`, `.html` y `.css` separados, `standalone: true`, `ChangeDetectionStrategy.OnPush`, `input()`/`output()`, `@if`/`@for`, `strict: true` (**cero `any`**), cero texto hardcoded (`LanguageStore.translate`).

---

## 2. Árbol de Archivos `.ts / .html / .css` de Fase 3

| Acción | Archivo en `laborebox-crm/` | Responsabilidad |
| :---: | :--- | :--- |
| **Editar** | `src/app/core/store/operational-crops.store.ts` | Añadir `lastLoadEvent` + recarga automática tras mutaciones, `getPygAccountsForCountry(countryCode)` y `createAppCropFromSignal(cropSignal)` |
| **Editar** | `src/app/pages/operational-crops/operational-crops.routes.ts` | Conectar `path: ''` a `OperationalCropsListComponent` manteniendo `formulas` antes del futuro `:id` |
| **Editar** | `public/assets/i18n/es.json` | Claves `OPERATIONAL_CROPS.LIST.*` y `OPERATIONAL_CROPS.CREATE_MODAL.*` |
| **Editar** | `public/assets/i18n/en.json` | Equivalentes en inglés |
| **Crear** | `src/app/pages/operational-crops/operational-crops-list/operational-crops-list.component.{ts,html,css}` | Listado paginado con `<as-data-table>`, filtros y acciones |
| **Crear** | `src/app/pages/operational-crops/create-operational-crop-modal/create-operational-crop-modal.component.{ts,html,css}` | Modal de alta enlazado a `AppCropSignal` |

---

## 3. Actualización de Rutas (`operational-crops.routes.ts`)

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
  // IMPORTANTE: 'formulas' debe declararse SIEMPRE antes que ':id' (Fase 4).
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

---

## 4. Pantalla — Listado de Cultivos Operativos (`OperationalCropsListComponent`)

- **Inyecciones:** `OperationalCropsStore`, `LanguageStore`, `DpDialogService`, `DpPopoverService` (y `Router` listo para Fase 4).
- **Code-behind mínimo:** el componente NO guarda `lastLoadEvent` ni recarga manualmente tras crear/activar; simplemente delega en `store.loadAppCrops(event)` y `store.toggleAppCropActive(id, nextState)` (el Store refresca el listado automáticamente).
- **Cabecera:**
  - Título `OPERATIONAL_CROPS.LIST.TITLE` + subtítulo `OPERATIONAL_CROPS.LIST.SUBTITLE`.
  - Botón secundario con `routerLink="/operational-crops/formulas"`: `OPERATIONAL_CROPS.LIST.GO_TO_FORMULAS`.
  - Botón primario `+ Nuevo Cultivo Operativo` (`OPERATIONAL_CROPS.LIST.NEW`) que abre `CreateOperationalCropModalComponent` vía `DpDialogService.open(..., {}, { disableClose: true })` (en Fase 4 navegará a `['/operational-crops', created.id]` si devuelve `created`).
- **`<as-data-table>` enlazado a `OperationalCropsStore`:**
  ```html
  <as-data-table
    [data]="store.appCropsList()"
    [totalRecords]="store.totalAppCrops()"
    [localData]="false"
    [selectBy]="'id'"
    (loadData)="onLoadData($event)"
    (actionClick)="onTableAction($event)"
  >
  ```
- **Columnas `<a-datacolumn>` (aprovechando tipos nativos):**
  1. `key="country_code"` — `type="chip"`, `[chipConfig]="countryChipConfig()"`, `filterType="select"`, `[filterOptions]="countryFilterOptions()"` (`es` / `pt`).
  2. `key="name"` — `type="custom"`, `[sortable]="true"`, `[filterable]="true"`, `[pinned]="true"` (muestra `row.name` + `row.code_internal` si existe).
  3. `key="official_crop_type"` — `type="custom"` (muestra `row.official_crop_type?.name` + badge `SIEX/IFAP: code · EPPO: eppo_code`).
  4. `key="liquidation_formula"` — `type="custom"` (badge con `row.liquidation_formula?.name`).
  5. `key="pyg_account_code"` — texto (`sortable`).
  6. `key="varieties"` — `type="custom"`, `align="center"` (`row.counts?.varieties_active / row.counts?.varieties_total`).
  7. `key="quality_fields_active"` — `type="custom"`, `align="center"` (`row.counts?.quality_fields_active ?? 0`).
  8. `key="categories_active"` — `type="custom"`, `align="center"` (`row.counts?.categories_active ?? 0`).
  9. `key="services_active"` — `type="custom"`, `align="center"` (`row.counts?.services_active ?? 0`).
  10. `key="is_active"` — `type="boolean"`, `[booleanConfig]="statusBadgeConfig()"`, `filterType="boolean"`.
  11. `key="actions"` — `type="actions"`, `[actionConfig]="rowActionsConfig()"` (`configure`, `toggleActive`), manejado en `onTableAction(event: ActionClickEvent<AppCrop>)`:
      - `configure`: en Fase 3 muestra `DpPopoverService.showWarning(lang.translate('OPERATIONAL_CROPS.LIST.DETAIL_PENDING'))` *(en Fase 4 se sustituye por `router.navigate(['/operational-crops', event.row.id])`)*.
      - `toggleActive`: confirma con `DpDialogService.showConfirm(...)` y llama a `store.toggleAppCropActive(event.row.id, !event.row.is_active)` + recarga.

---

## 5. Modal — Alta de Cultivo Operativo (`CreateOperationalCropModalComponent`)

- **Inyecciones:** `OperationalCropsStore`, `CalculationFormulasStore`, `LanguageStore`, `DpDialogService`, `DpDialogRef<AppCrop | null>`, `DpPopoverService`.
- **Enlace directo con `EntitySignal` y Store (code-behind mínimo):**
  - `readonly cropSignal = new AppCropSignal();` y `readonly form = viewChild<DpFormComponent>('cropForm');`.
  - El Store aporta `getPygAccountsForCountry(countryCode)` y `createAppCropFromSignal(this.cropSignal)` (el componente no construye el payload DTO ni define listas hardcodeadas de cuentas PyG).
- **Inicialización (`ngOnInit`):**
  - `cropSignal.country_code.set('es')`, `cropSignal.pyg_account_code.set(store.getPygAccountsForCountry('es')[0])`, `cropSignal.kg_ticket_mode.set(KgTicketMode.MANUAL)`.
  - Cargar en paralelo `store.loadOfficialCropTypes('es')` y `formulasStore.loadSimpleFormulas(FormulaTargetScope.LIQUIDATION)`.
  - Si hay fórmulas disponibles y `cropSignal.liquidation_formula_id() === 0`, preseleccionar la primera compatible.
- **Campos en `<d-form #cropForm>` (1:1 con `AppCropCreateRequest`):**
  1. `cropSignal.country_code` (`type="select"`, opciones `es` / `pt`, `required`): al cambiar (`onCountryChange`), llama a `store.loadOfficialCropTypes(country)`, resetea `cropSignal.official_crop_type_id.set(0)` y asigna `store.getPygAccountsForCountry(country)[0]`.
  2. `cropSignal.code_internal` (texto, opcional, `maxSize="30"`).
  3. `cropSignal.name` (texto, `required`, `maxSize="150"`).
  4. `cropSignal.official_crop_type_id` (`type="select"`, `searchable`, `required`, opciones de `store.officialCropTypes()`, etiqueta con aviso de campo inmutable 🔒).
  5. `cropSignal.liquidation_formula_id` (`type="select"`, `required`, opciones de `formulasStore.formulasSimple()` filtradas a `LIQUIDATION`), acompañado de botón `+ Nueva` que abre `FormulaBuilderModalComponent` con `{ lockedTargetScope: FormulaTargetScope.LIQUIDATION }` y, si devuelve una fórmula creada, recarga `loadSimpleFormulas(FormulaTargetScope.LIQUIDATION)` y la selecciona en `cropSignal.liquidation_formula_id`.
  6. `cropSignal.kg_ticket_mode` (`type="select"`, `required`, opciones de `KgTicketMode` + `KgTicketModeDescription`, etiqueta con aviso de campo inmutable 🔒).
  7. `cropSignal.pyg_account_code` (`type="select"`, `required`, opciones de `store.getPygAccountsForCountry(cropSignal.country_code())`, etiqueta con aviso de campo inmutable 🔒).
- **Guardado (`onSave`):**
  - Validar `<d-form>` (`form()?.validate()`).
  - Llamar a `const created = await this.store.createAppCropFromSignal(this.cropSignal);` (el Store valida IDs obligatorios, construye `AppCropCreateRequest` desde `toDto()`, crea y refresca la lista).
  - Si `created`: `popoverService.showSuccess(...)` y `dialogRef.close(created)`. Si falla: `popoverService.showError(...)`.

---

## 6. Claves i18n (`es.json` y `en.json`)

Añadir de forma simétrica en ambos archivos:
- `OPERATIONAL_CROPS.LIST.*`: `TITLE`, `SUBTITLE`, `GO_TO_FORMULAS`, `NEW`, `COL_COUNTRY`, `COL_NAME`, `COL_CODE_PREFIX`, `COL_OFFICIAL_CROP`, `COL_FORMULA`, `COL_PYG`, `COL_VARIETIES`, `COL_QUALITY_FIELDS`, `COL_CATEGORIES`, `COL_SERVICES`, `CONFIGURE`, `TOGGLE_ACTIVE`, `COUNTRY_ES`, `COUNTRY_PT`, `CONFIRM_DEACTIVATE_TITLE`, `CONFIRM_DEACTIVATE_MSG`, `CONFIRM_ACTIVATE_TITLE`, `CONFIRM_ACTIVATE_MSG`, `STATUS_SUCCESS`, `DETAIL_PENDING`
- `OPERATIONAL_CROPS.CREATE_MODAL.*`: `TITLE`, `COUNTRY`, `CODE_INTERNAL`, `NAME`, `OFFICIAL_CROP`, `IMMUTABLE_HINT`, `LIQUIDATION_FORMULA`, `NEW_FORMULA_BTN`, `KG_TICKET_MODE`, `PYG_ACCOUNT`, `SAVE_SUCCESS`, `VALIDATION_REQUIRED_SELECTS`

---

## 7. Estrategia de Conversión del HTML Plano (`prototipo_tickets_liquidaciones.html`)

Referencia: `renderCropsConfig()` (líneas 1198–1286) y modal `newCrop` (líneas 2565–2598) en [`prototipo_tickets_liquidaciones.html`](../../analisis_tecnico/dise%C3%B1os_pendietes/tifkets-ventas/prototipo_tickets_liquidaciones.html).

| Bloque en el Prototipo HTML | Implementación Obligatoria en `laborebox-crm` |
| :--- | :--- |
| **Cabecera `Cultivos Operativos`** + botones `Fórmulas de Cálculo` y `+ Nuevo Cultivo Operativo` | Cabecera de página en `operational-crops-list.component.html` con `routerLink="/operational-crops/formulas"` y `DpDialogService.open(CreateOperationalCropModalComponent)` |
| **`.filters-bar` + `<table>` plana de cultivos** | `<as-data-table>` + `<a-toolbar>` (`ast-table-search`, `ast-table-totals`, `ast-table-column-picker`, `ast-table-export`) y filtros declarativos en `<a-datacolumn>` |
| **Badge de país (`ES`/`PT`) y Estado (`Activo`/`Inactivo`)** | `<a-datacolumn type="chip" filterType="select">` para `country_code` y `<a-datacolumn type="boolean" filterType="boolean">` para `is_active` |
| **Botones `Configurar` / `Desactivar`** | `<a-datacolumn type="actions" [actionConfig]="rowActionsConfig()">` + `(actionClick)` + `DpDialogService.showConfirm(...)` |
| **Modal `newCrop` con inputs/selects HTML planos** | `CreateOperationalCropModalComponent` con `<d-form>` + `<d-input>` enlazados a `AppCropSignal` |
| **Botón `+ Nueva` fórmula dentro del modal** | `DpDialogService.open(FormulaBuilderModalComponent, { lockedTargetScope: FormulaTargetScope.LIQUIDATION })` |

---

## 8. Criterios de Aceptación de Fase 3

1. Ruta `/operational-crops` operativa desde el menú principal (`AppModule.OPERATIONAL_CROPS`) y enlace bidireccional con `/operational-crops/formulas`.
2. Listado implementado con `<as-data-table>` y tipos de columna nativos (`chip`, `boolean`, `actions`), sin tablas HTML artesanales.
3. Modal de alta enlazado a `AppCropSignal` (`toDto()`), reutilizando `FormulaBuilderModalComponent` y cargando especies oficiales de Capa 1.
4. Todos los componentes con `.ts`, `.html` y `.css` separados, `OnPush`, `input()`/`output()`, `@if`/`@for`, cero `any` y 100% i18n en `es.json` / `en.json`.
5. `npm run build` en `laborebox-crm/` finaliza con exit code `0`.
