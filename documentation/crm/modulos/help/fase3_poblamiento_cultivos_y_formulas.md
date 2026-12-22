# Fase 3 — Poblamiento de Ayuda: Cultivos Operativos y Motor de Fórmulas

Especificación técnica 1:1 para poblar el contenido bilingüe (`es` / `en`) de los dos primeros módulos en `public/assets/help/` (**`operational-crops`** y **`formulas`**) y conectar `<app-help-btn helpKey="..." />` en todas sus pantallas, pestañas y modales de `laborebox-crm`.

> **Prerrequisitos completados:** Fases 1 y 2 aprobadas y auditadas ([`fase1_core_y_contextual.md`](fase1_core_y_contextual.md), [`fase2_centro_ayuda_ui.md`](fase2_centro_ayuda_ui.md)).  
> **Estándares obligatorios:** [`index.md` §2](index.md#2-est%C3%A1ndares-obligatorios-de-calidad-arquitectura-y-enlaces-todas-las-fases) (cero `any`, cero `effect()`, `.ts/.html/.css` separados, `OnPush`, 100% simetría `es`/`en`, sin modificar `src/app/components/shareds/`).

---

## 1. Árbol de Archivos de Fase 3

### 1.1. Assets de Ayuda (`public/assets/help/`)

| Acción | Archivo en `laborebox-crm/` | Responsabilidad |
| :---: | :--- | :--- |
| **Editar** | `public/assets/help/es/manifest.json` | Registrar módulos `operational-crops` (11 temas) y `formulas` (6 temas) con `version: 1` y `keywords[]` |
| **Editar** | `public/assets/help/en/manifest.json` | Equivalente simétrico en inglés |
| **Crear** | `public/assets/help/es/operational-crops.json` | Artículos completos (11 claves) en español (`desc`, `source`, `impacts`, `steps`, `tips`, `relatedKeys`) |
| **Crear** | `public/assets/help/en/operational-crops.json` | Equivalente simétrico en inglés |
| **Crear** | `public/assets/help/es/formulas.json` | Artículos completos (6 claves) en español |
| **Crear** | `public/assets/help/en/formulas.json` | Equivalente simétrico en inglés |

### 1.2. Conexión de `<app-help-btn>` en `src/app/pages/operational-crops/`

> **Regla de integración con `<d-input>`:** `DpInputComponent` (`src/app/components/shareds/dp-form/`) recibe `[label]` como `string` plano y **no debe modificarse** para esta fase. Para campos con `<d-input>`, colocar `<app-help-btn>` junto al título de cabecera, en una cabecera de bloque `.field-label-row` o en el título de sección/modal; en bloques de solo lectura (como Pestaña 1) va directo dentro de `<span class="readonly-label">`.

| Componente en `src/app/pages/operational-crops/` | `helpKey` a enlazar | Ubicación exacta en el `.html` |
| :--- | :--- | :--- |
| `operational-crops-list/operational-crops-list.component.{ts,html}` | `operational-crops.screen` | Junto al `<h2>` del listado |
| `create-operational-crop-modal/create-operational-crop-modal.component.{ts,html,css}` | `operational-crops.screen`, `operational-crops.country_code`, `operational-crops.official_crop_type`, `operational-crops.liquidation_formula`, `operational-crops.kg_ticket_mode`, `operational-crops.pyg_account_code` | Cabecera del modal + fila/label de cada campo clave |
| `detail/operational-crop-detail.component.{ts,html}` | `operational-crops.screen` | Junto al `<h2>` de la ficha |
| `detail/tab-general/crop-general-tab.component.{ts,html}` | `operational-crops.name`, `operational-crops.country_code`, `operational-crops.official_crop_type`, `operational-crops.pyg_account_code`, `operational-crops.kg_ticket_mode` | Junto al título editable y en los 4 `.readonly-label` 🔒 |
| `detail/tab-quality-fields/crop-quality-fields-tab.component.{ts,html}` | `operational-crops.quality_fields` | Junto al `<h3>` de la pestaña 2 |
| `detail/tab-quality-fields/quality-field-form-modal/quality-field-form-modal.component.{ts,html}` | `operational-crops.quality_fields` | Junto al `<h2 class="modal-title">` |
| `detail/tab-categories/crop-categories-tab.component.{ts,html}` | `operational-crops.categories` | Junto al `<h3>` de la pestaña 3 |
| `detail/tab-categories/category-form-modal/category-form-modal.component.{ts,html}` | `operational-crops.categories` | Junto al `<h2 class="modal-title">` |
| `detail/tab-service-concepts/crop-service-concepts-tab.component.{ts,html}` | `operational-crops.service_concepts` | Junto al `<h3>` de la pestaña 4 |
| `detail/tab-service-concepts/service-concept-form-modal/service-concept-form-modal.component.{ts,html}` | `operational-crops.service_concepts` | Junto al `<h2 class="modal-title">` |
| `detail/tab-liquidation-formula/crop-liquidation-formula-tab.component.{ts,html}` | `operational-crops.liquidation_formula` | Junto al `<h3>` de la pestaña 5 |
| `detail/tab-varieties/crop-varieties-tab.component.{ts,html}` | `operational-crops.varieties` | Junto al `<h3>` de la pestaña 6 y cabecera de esquema efectivo |
| `detail/tab-varieties/activate-variety-modal/activate-variety-modal.component.{ts,html}` | `operational-crops.varieties` | Junto al `<h2 class="modal-title">` |
| `formulas/formulas-list/formulas-list.component.{ts,html}` | `formulas.screen` | Junto al `<h2>` de la biblioteca |
| `formulas/formula-builder-modal/formula-builder-modal.component.{ts,html}` | `formulas.screen`, `formulas.target_scope`, `formulas.supports_categories`, `formulas.step_order` | Cabecera del modal + sección metadatos + barra de pasos |
| `formulas/formula-builder-modal/formula-step-editor/formula-step-editor.component.{ts,html}` | `formulas.expression_tokens` | Junto a `.expression-label` |
| `formulas/formula-builder-modal/formula-simulator/formula-simulator.component.{ts,html}` | `formulas.simulator` | Junto a `.sim-heading` |

---

## 2. Catálogo Exacto de Claves (`manifest.json` + JSONs de Módulo)

### 2.1. Módulo `operational-crops` (`icon: "eco"`, `version: 1` — 11 claves)

| `topicId` (`operational-crops.*`) | Título ES | Título EN | Origen e Impactos clave a documentar |
| :--- | :--- | :--- | :--- |
| `screen` | Cultivos Operativos (Capa 2) | Operational Crops (Layer 2) | Herencia de `crop_types`/`crop_varieties` (Capa 1 `api_2026`); alimenta Tickets, Liquidaciones, CUE/SIEX y PyG |
| `country_code` | País del Cultivo (ES / PT) | Crop Country (ES / PT) | Inmutable tras alta; filtra catálogo oficial (SIEX vs IFAP) y cuentas PyG (`700/701` vs `712/711`) |
| `name` | Nombre Operativo | Operational Name | Etiqueta comercial en CRM/App (ej. *Almendro*, *Olivar Aceite*) |
| `official_crop_type` | Especie Oficial Heredada (Capa 1) | Inherited Official Species (Layer 1) | Inmutable; aporta código SIEX/IFAP y código EPPO al Cuaderno de Campo |
| `pyg_account_code` | Cuenta PyG | P&L Account | Inmutable (`700`/`701` ES, `712`/`711` PT); imputación contable automática de ingresos en PyG Global |
| `kg_ticket_mode` | Modo de Cálculo Kg Ticket | Ticket Kg Calculation Mode | Inmutable (`MANUAL` vs `SUM_CATEGORIES`); determina si el peso limpio del ticket se introduce o se suma de categorías |
| `liquidation_formula` | Fórmula de Liquidación | Liquidation Formula | Fórmula `LIQUIDATION` asignada; valida compatibilidad contra campos 24h, servicios y categorías |
| `quality_fields` | Análisis 24h y KPIs Calculados | 24h Quality Analysis & KPIs | Campos dinámicos del ticket (`app_crop_variety_id = null`) y KPIs con fórmula `TICKET_KPI`; alimenta tabla y validación de tickets |
| `categories` | Categorías de Liquidación Comunes | Common Liquidation Categories | Calibres/calidades liquidables y cubeta de destrío (`is_rejected_bucket`); habilita precios en detalle |
| `service_concepts` | Conceptos de Servicio e Industria | Service & Industry Concepts | Servicios facturables/descontables (`NUMBER`, `RANGES`, `INFO`) con fórmula `SERVICE`; consumidos en tarifas de cliente y liquidaciones |
| `varieties` | Variedades Operativas y Esquema Efectivo | Operational Varieties & Effective Schema | Enlace con `crop_varieties` oficiales, rendimiento de referencia, override PyG, extras por variedad y fusión `effective-schema` (`CROP` vs `VARIETY`) |

### 2.2. Módulo `formulas` (`icon: "functions"`, `version: 1` — 6 claves)

| `topicId` (`formulas.*`) | Título ES | Título EN | Origen e Impactos clave a documentar |
| :--- | :--- | :--- | :--- |
| `screen` | Biblioteca de Fórmulas de Cálculo | Calculation Formulas Library | Motor transversal reutilizable por cultivos, servicios y KPIs; protege usos activos con `409 Conflict` |
| `target_scope` | Ámbito Objetivo de la Fórmula | Formula Target Scope | `LIQUIDATION` (liquidación de fruto), `SERVICE` (coste/descuento de servicio) o `TICKET_KPI` (indicador 24h) |
| `supports_categories` | Soporte de Desglose por Categorías | Category Breakdown Support | Exige que el cultivo tenga categorías activas y habilita `cat_kg` / `cat_price` y pasos de ámbito `CATEGORY` |
| `step_order` | Pasos Encadenados (`step_order`) | Chained Steps (`step_order`) | Evaluación secuencial; un paso solo puede referenciar `result_key` de pasos anteriores (`step_order < actual`) |
| `expression_tokens` | Constructor Visual de Expresiones | Visual Expression Builder | Piezas tipadas (`system`, `quality`, `service`, `step`, `const`, operadores y agregados `SUM`, `MEDIA_POND`, `TRAMO`) |
| `simulator` | Simulador en Vivo | Live Simulator | Evalúa los pasos contra el motor real (`POST /calculation-formulas/simulate`) antes de guardar cambios |

---

## 3. Reglas de Consistencia y Enlaces Cruzados (`relatedKeys`)

1. Todo `relatedKey` usado en `operational-crops.json` o `formulas.json` **debe existir** tanto en `manifest.json` como en el JSON del módulo correspondiente (`es` y `en`).
2. Todos los `helpKey="..."` colocados en plantillas `.html` de `src/app/pages/operational-crops/` **deben existir** exactamente en ambos idiomas (`es` y `en`).
3. Cada entrada debe incluir todos los campos requeridos por `HelpTopic` (`moduleLabel`, `title`, `desc`, `source`, `impacts[]`) más `steps[]`, `tips[]` y `relatedKeys[]` útiles para el usuario final en `/help`.

---

## 4. Criterios de Aceptación de Fase 3

1. `public/assets/help/{es,en}/manifest.json`, `operational-crops.json` y `formulas.json` son JSON válidos, 100% simétricos en claves y estructura.
2. Todos los componentes listados en §1.2 muestran `<app-help-btn helpKey="..." />` funcionando sin cerrar modales ni disparar submits (`stopPropagation` / `z-index > DpDialog`).
3. Cero `any`, cero `effect()`, cero cambios en `src/app/components/shareds/`, `OnPush` intacto.
4. `npm run build` en `laborebox-crm/` finaliza con exit code `0`.
