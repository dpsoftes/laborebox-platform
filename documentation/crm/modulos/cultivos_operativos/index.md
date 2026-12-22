# Módulo Cultivos Operativos y Motor de Fórmulas (`laborebox-crm`)

Plan de trabajo técnico y funcional para implementar la gestión de **Cultivos Operativos (Capa 2)** y su **Motor de Fórmulas Reutilizables** en `laborebox-crm` (Angular 21 Signals, `@ngrx/signals`, IndexedDB).

> **Alcance desacoplado:** Este bloque cubre únicamente la configuración global de `app_crops` y `calculation_formulas` a nivel universo. El impacto de migrar `layer_parcel_crops` (Capa Cultivo) desde `crop_varieties.id` hacia `app_crop_varieties.id` se abordará en una iteración posterior independiente.

---

## 1. Fuentes de Verdad y Contratos

| Documento | Propósito |
| :--- | :--- |
| [`database_schema.dbml`](../../../contratos/database_schema.dbml) | Esquema relacional MySQL 8 (6 Enums + 7 Tablas + `crop_types.is_official`) |
| [`swagger_es.yml`](../../../contratos/swagger_es.yml) | Contrato OpenAPI 3 con los 23 endpoints y esquemas Request/DTO |
| [`modelo_bd_cultivos_operativos_y_formulas.md`](../../analisis_tecnico/dise%C3%B1os_pendietes/tifkets-ventas/modelo_bd_cultivos_operativos_y_formulas.md) | Diseño de tablas, invariantes, tokens y prevención de ciclos |
| [`contrato_endpoints_cultivos_operativos.md`](../../analisis_tecnico/dise%C3%B1os_pendietes/tifkets-ventas/contrato_endpoints_cultivos_operativos.md) | Especificación funcional de los endpoints REST y matriz de errores |
| [`prototipo_tickets_liquidaciones.html`](../../analisis_tecnico/dise%C3%B1os_pendietes/tifkets-ventas/prototipo_tickets_liquidaciones.html) | Prototipo visual aprobado (listado, ficha de 6 pestañas y modal de fórmulas) |
| [`db_clickup.md`](../../../clickup/backend/cultivos_operativos/db_clickup.md) | Tareas de base de datos entregadas a backend |
| [`endpoints_clickup.md`](../../../clickup/backend/cultivos_operativos/endpoints_clickup.md) | Tareas de endpoints REST entregadas a backend |

---

## 2. Estándares Obligatorios de Calidad, Arquitectura y Enlaces (Todas las Fases)

Cualquier sesión que implemente o audite una fase de este módulo **debe cumplir sin excepción** estas reglas:

1. **Cohesión de dominio y rutas (Screaming Architecture):**
   - Todo el módulo vive bajo `src/app/pages/operational-crops/` con un único `operational-crops.routes.ts` y una sola entrada en `sidebar-menu.config.ts` (`/operational-crops`, `AppModule.OPERATIONAL_CROPS`).
   - Prohibido crear rutas top-level huérfanas (como `/calculation-formulas`). `formulas` cuelga de `/operational-crops/formulas` y debe declararse **siempre antes** que `:id` en `OPERATIONAL_CROPS_ROUTES`.
2. **Responsabilidad Única (SRP) y patrón *container-presentational*:**
   - Ningún componente o modal concentra varias responsabilidades. Dividir pantallas y modales complejos en un **contenedor delgado** (inyecta Store / `DpDialogRef`) y **subcomponentes presentacionales puros** (`input()`/`output()`, sin inyectar stores).
3. **Separación estricta de archivos:**
   - Todo componente tiene `.ts`, `.html` y `.css` independientes. Prohibido `template:` o `styles:` inline en `.ts`.
4. **Tipado estricto y Angular 21:**
   - `strict: true` y **cero `any`**.
   - `standalone: true`, `ChangeDetectionStrategy.OnPush`, `input()` / `output()`, `@if` / `@for` / `@switch` (prohibido `*ngIf`, `*ngFor`, `@Input`, `@Output`).
   - Cero texto hardcoded: 100% vía `LanguageStore.translate('KEY')` con claves simétricas en `public/assets/i18n/es.json` y `en.json`.
5. **Enlace nativo con `EntitySignals` y Stores:**
   - Enlazar `<d-form>` / `<d-input>` directamente contra los `WritableSignal` de los `BaseSignal` (`CalculationFormulaSignal`, `AppCropSignal`, etc.), no duplicar signals sueltos para campos que ya existen en el `EntitySignal`.
   - En edición: `copyFrom(detail)` → `persist()` al cargar; `toPatch()` para `PATCH`; `toDto()` para `POST`.
6. **Aprovechamiento completo de `src/app/components/shareds/`:**
   - **`as-data-table`:** `<as-data-table>` + `<a-datacolumn>` usando sus tipos nativos (`chip`, `boolean`, `actions`, `filterType`, `filterOptions`, `ActionClickEvent<T>`, `LoadDataEvent`). No usar `type="custom"` cuando exista tipo nativo.
   - **`dp-form`:** `<d-form>` + `<d-input>`.
   - **`tabs`:** `<d-tabs>` + `<d-tab>` (`activeTab`, `activeTabChange`).
   - **`dv-simpletable` (`DV_SIMPLETABLE`):** para tablas internas ligeras o con filas desplegables (`detailRows`).
   - **`dv-card` (`DV_CARD`):** para tarjetas estructuradas (`dv-card-header`, `dv-card-body`, `dv-card-footer`).
   - **`dp-dialog`:** `DpDialogService`, `DpDialogRef`, `DpPopoverService`.
   - Prohibido colocar componentes de dominio en `src/app/components/` o `src/app/components/shareds/` (reservadas a primitivas genéricas sincronizadas con `dp-component`).
7. **Reglas de `EndPoints`, Mocks y Verificación:**
   - En `EndPoints.ts`, rutas literales (p. ej. `.../reorder`) **siempre antes** que dinámicas (`.../{id}`) para evitar colisiones en `ApiService.getMockEndpoint`.
   - Mocks de `postList` deben aceptar `LoadDataEvent` (`filters[k].value`, `search`, `page`, `rows`) y devolver `{ error: false, message, totalRegs, total, data: T[] }`.
   - Gate obligatorio al final de cada fase: `npm run build` en `laborebox-crm/` con `exit code 0`.
8. **Code-behind mínimo (*Thin Components / Fat Store*):**
   - El `.ts` del componente debe limitarse a inyectar el Store, invocar sus acciones (`load*`, `save*`, `toggle*`) y gestionar comportamiento puramente visual (abrir/cerrar modales, pestaña activa, formato de badges/etiquetas).
   - Toda lógica de negocio, validaciones de dominio (orden de pasos, claves duplicadas, cuentas PyG por país, compatibilidad), construcción de payloads (`CreateRequest`/`PatchRequest`), valores por defecto y recargas de tabla (`lastLoadEvent`, `reload`) **debe residir en el Store** (o en el `EntitySignal`), nunca en el code-behind del componente.

---

## 3. Roadmap por Fases

| Fase | Nombre | Alcance | Documento / Estado |
| :---: | :--- | :--- | :--- |
| **Fase 1** | **Dominio, Contratos, Mocks y Stores** | Enums, i18n base, DTOs + EntitySignals (`BaseDto`/`BaseSignal`), `EndPoints.ts`, mocks modulares y `@ngrx/signals` stores sin UI | **Completada y auditada** · [`fase1_dominio_contratos_mocks_stores.md`](fase1_dominio_contratos_mocks_stores.md) |
| **Fase 2** | **Biblioteca y Modal Constructor de Fórmulas** | Ruta `/operational-crops/formulas` bajo `operational-crops.routes.ts`, listado `<as-data-table>` y modal constructor SRP (1 contenedor + 3 presentacionales) reutilizable | **Completada y auditada** · [`fase2_formulas_ui.md`](fase2_formulas_ui.md) |
| **Fase 2 bis** | **Adelgazamiento de Code-Behind (Fase 2)** | Mover recarga automática, validaciones de pasos, armado de payloads y defaults de simulación a `CalculationFormulasStore` | **Completada y auditada** · [`fase2_formulas_ui_bis.md`](fase2_formulas_ui_bis.md) |
| **Fase 3** | **Listado y Alta de Cultivos Operativos** | Ruta `/operational-crops` (`OperationalCropsListComponent`), filtros por país/estado/texto, botón acceso a `/operational-crops/formulas` y modal de alta | **Completada y auditada** · [`fase3_listado_y_alta_ui.md`](fase3_listado_y_alta_ui.md) |
| **Fase 4** | **Ficha de Cultivo Operativo (6 pestañas)** | Ruta `/operational-crops/:id` con 6 componentes modulares: General, Análisis 24h y KPIs, Categorías Comunes, Conceptos de Servicio, Fórmula de Liquidación y Detalle por Variedad | **Completada** · [`fase4_ficha_6_pestanas_ui.md`](fase4_ficha_6_pestanas_ui.md) |
| **Fase 5** | **Auditoría y Verificación Final** | Revisión de invariantes Angular 21 (`@if`/`@for`, `input()`/`output()`, cero HTML/CSS inline, 100% i18n `es`/`en`) y `npm run build` | Pendiente |
| **Fase 6** | **Refactorización sin `effect()`** | Eliminar los 4 `effect()` de `pages/operational-crops/` sustituyéndolos por `linkedSignal`, `computed` y `ngOnInit` | [`fase6_eliminacion_effects.md`](fase6_eliminacion_effects.md) |

---

## 4. Desglose de Fases 2 a 6

### Fase 2 — Biblioteca y Modal Constructor de Fórmulas
- Registrar la ruta única `/operational-crops` en `src/app/app.routes.ts`, una sola entrada en `src/app/layout/main-layout/sidebar/sidebar-menu.config.ts` y `formulas` en `src/app/pages/operational-crops/operational-crops.routes.ts` (`/operational-crops/formulas`).
- Listado con `<as-data-table>` (filtros, clonar y desactivar respetando `409 Conflict` si está en uso).
- **Modal Constructor de Fórmulas (SRP):** 1 contenedor (`FormulaBuilderModalComponent` enlazado a `CalculationFormulaSignal`) + 3 presentacionales (`FormulaStepEditorComponent`, `FormulaTokenPaletteComponent`, `FormulaSimulatorComponent` con `<dv-simpletable>`).

### Fase 3 — Listado y Alta de Cultivos Operativos
- Completar `path: ''` en `src/app/pages/operational-crops/operational-crops.routes.ts` con `OperationalCropsListComponent` y botón de acceso a `/operational-crops/formulas`.
- Listado con filtros (`country_code` ES/PT, `is_active`, `search`) mostrando especie oficial (SIEX/EPPO), fórmula de liquidación, cuenta PyG y contadores (`varieties_active`, `quality_fields_active`, `categories_active`, `services_active`).
- Modal de alta (`country_code`, `official_crop_type_id` desde Capa 1, `name`, `code_internal`, `pyg_account_code`, `kg_ticket_mode`, `liquidation_formula_id` compatible) con redirección a `/operational-crops/:id`.

### Fase 4 — Ficha de Cultivo Operativo (6 Pestañas)
1. **General y Herencia:** edición de `name`, `code_internal`, `is_active`; campos inmutables (`country_code`, especie oficial, `pyg_account_code`, `kg_ticket_mode`) en solo lectura.
2. **Análisis 24h y KPIs:** CRUD + reordenación de campos comunes (`app_crop_variety_id = null`), soporte de campos calculados (`is_calculated`, `formula_id` `TICKET_KPI`) y apertura directa del modal constructor.
3. **Categorías Comunes:** CRUD + reordenación (`label`, `is_rejected_bucket`).
4. **Conceptos de Servicio:** CRUD + reordenación (`label`, `input_kind`, `decimals`, `formula_id` `SERVICE`) y apertura del modal constructor.
5. **Fórmula de Liquidación:** selector filtrado por compatibilidad (`/calculation-formulas/simple-list?target_scope=LIQUIDATION&app_crop_id={id}`), previsualización de pasos y botones Editar / + Nueva fórmula.
6. **Detalle por Variedad:** alta/edición de `app_crop_varieties` (enlazadas a Capa 1), overrides por variedad de campos 24h/categorías y previsualización del esquema efectivo (`effective-schema`).

### Fase 5 — Auditoría y Cierre
- Verificación de ausencia de texto hardcoded en plantillas (todo vía `LanguageStore.translate`), signals puros y compilación limpia con `npm run build`.

### Fase 6 — Refactorización sin `effect()`
- Eliminar los 4 `effect()` en `FormulaSimulatorComponent`, `CropGeneralTabComponent`, `CropLiquidationFormulaTabComponent` y `CropVarietiesTabComponent` usando `computed()`, `linkedSignal()` y `ngOnInit()` según [`fase6_eliminacion_effects.md`](fase6_eliminacion_effects.md).

---

## 5. Estructura Prevista en `laborebox-crm/src/app/`

```text
src/app/
├── core/store/
│   ├── calculation-formulas.store.ts        # Fase 1
│   └── operational-crops.store.ts           # Fase 1
├── dtos/
│   ├── core/enums.ts                        # Fase 1 (+ AppModule.OPERATIONAL_CROPS y 6 enums)
│   ├── master-data/crops/crop-type.ts       # Fase 1 (+ is_official)
│   ├── calculation-formulas/                # Fase 1
│   │   ├── formula-token.ts
│   │   ├── calculation-formula-step.ts
│   │   ├── calculation-formula.ts
│   │   ├── formula-system-fields.ts
│   │   └── formula-simulation.ts
│   └── operational-crops/                   # Fase 1
│       ├── app-crop.ts
│       ├── app-crop-variety.ts
│       ├── app-crop-quality-field.ts
│       ├── app-crop-liquidation-category.ts
│       ├── app-crop-service-concept.ts
│       └── app-crop-effective-schema.ts
├── mockData/
│   ├── calculation-formulas.mock.ts         # Fase 1
│   ├── operational-crops.mock.ts            # Fase 1
│   └── mock-registry.ts                     # Fase 1 (spread de ambos mocks)
├── services/EndPoints.ts                    # Fase 1 (+ 23 endpoints)
└── pages/
    └── operational-crops/                   # Fases 2, 3 y 4
        ├── operational-crops.routes.ts      # '' | 'formulas' | ':id'
        ├── formulas/                        # Fase 2 (/operational-crops/formulas)
        │   ├── formulas-list/
        │   └── formula-builder-modal/       # Contenedor + 3 presentacionales (SRP)
        │       ├── formula-step-editor/
        │       ├── formula-token-palette/
        │       └── formula-simulator/
        ├── operational-crops-list/          # Fase 3
        ├── create-operational-crop-modal/   # Fase 3
        └── detail/ (6 pestañas)             # Fase 4
```
