---
description: Conclusiones de la revisión de 00 CARGA DE CONFIGURACIONES.xlsx sobre tareas, propuesta final de task_types y tasks, y cambios propuestos en database_schema.dbml
---

# 04. Análisis de Configuraciones (Excel), Propuesta de `task_types` / `tasks` y Cambios en Esquema

Documento consolidado a partir de la revisión cruzada de [`configuraciones/`](../historico_2024_2025/configuraciones/00_indice_configuraciones.md), [`08_tareas_cuadrillas.md`](../../crm/af/08_tareas_cuadrillas.md) y [`database_schema.dbml`](../../contratos/database_schema.dbml).

---

## 1. Conclusiones extraídas de `00 CARGA DE CONFIGURACIONES.xlsx`

1. **Catálogos por país ([`10_proyecto.md`](../historico_2024_2025/configuraciones/10_proyecto.md)):**
   - En `PROYECTO` (`COD TAREAS`), los catálogos están separados por país: **`ES.T01`** (España) y **`PT.T01`** (Portugal). Esto confirma la necesidad de `country_code` en `task_types` y `tasks` y obliga a revisar la unicidad de `tasks.code`.
2. **Duplicados de código en la pestaña `TAREAS` ([`02_tareas.md`](../historico_2024_2025/configuraciones/02_tareas.md)):**
   - `404` aparece en `404. CARGA DE REMOLQUES PLANTACION` y en `405. LIMPIEZA PREVIA REPLANTAR` *(errata en `Nº`, debe ser `405`)*.
   - `504` aparece en `504. CARGA DE REMOLQUES APLICAC` y en `504. ABONAR (SOLIDO)`.
   - `604` aparece en `604. CARGA DE REMOLQUES RIEGO` y en `604. TIRAR GOMAS`.
   - Deben desambiguarse antes de cargar en BD.
3. **Centros de coste `GENERAL/IMPRODUCTIVO` y reparto por `%` de Riego ([`11_parcelario_centro_de_coste.md`](../historico_2024_2025/configuraciones/11_parcelario_centro_de_coste.md) y [`12_sectores_de_riego.md`](../historico_2024_2025/configuraciones/12_sectores_de_riego.md)):**
   - Además de las parcelas de cultivo (`PRODUCTIVO`), existen centros de coste `GENERAL/IMPRODUCTIVO` correspondientes a **Sectores de Riego** y zonas sin cultivo (`RO4`).
   - Las parcelas productivas incluyen `SECTOR RIEGO %` (ej. `40% BG / 60% BP`, `70% SR2 / 30% SR1`) para repercutir los costes de `G6. Riego` y `G7. Varios`.
4. **Dimensión contable `ACTIVIDAD` ([`05_actividad.md`](../historico_2024_2025/configuraciones/05_actividad.md), [`13_activos_fijos.md`](../historico_2024_2025/configuraciones/13_activos_fijos.md), [`14_rrhh_personas.md`](../historico_2024_2025/configuraciones/14_rrhh_personas.md)):**
   - Activos y personas llevan `Actividad` (`VENTAS`, `PRODUCCION`, `GENERAL`, `PRODUCC|GENERAL`, `NO PROCEDE`) y cuenta PyG.
5. **Capacidad de aperos para tratamientos ([`13_activos_fijos.md`](../historico_2024_2025/configuraciones/13_activos_fijos.md)):**
   - Los aperos (`A-1` Atomizador 3500 L, `A-2` 4000 L, `A-3` 1000 LTS) incorporan su capacidad en litros, necesaria para calcular automáticamente tanques y último tanque en `G5`.
6. **Cuadrilla especial y vínculo con insumos ([`15_rrhh_cuadrillas.md`](../historico_2024_2025/configuraciones/15_rrhh_cuadrillas.md) y [`19_productos_insumos.md`](../historico_2024_2025/configuraciones/19_productos_insumos.md)):**
   - La fila `ENCARGADO REC.` (`CÓDIGO = ??`) era una cuadrilla ficticia del Excel de 2020 para asociar al encargado a una explotación/campaña; **no aplica en el modelo actual** (cubierto por roles `MANAGER` / `LIMITED_MANAGER` y `foreman_subject_id` en `crew_daily`).
   - En `PRODUCTOS-INSUMOS` se prevé la columna `TAREA` para asociar familias de productos a tareas de `G5`.

---

## 2. Propuesta de carga final: `task_types` y `tasks`

### 2.1. Tabla `task_types` (`country_code = 'es'`, `is_active = true`; replicable para `'pt'`)

| `id` | `name` | `is_harvest` | `is_pruning` | `is_accounting` | `is_irrigation` | Notas |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | `G1. Recolección` | `true` | `false` | `false` | `false` | Agrupa `101`–`108` |
| 2 | `G2. Poda y Desvareto` | `false` | `true` | `false` | `false` | Agrupa `201`–`212` |
| 3 | `G3. Labores de suelo` | `false` | `false` | `false` | `false` | Agrupa `301`–`313` |
| 4 | `G4. Plantación y Rep.` | `false` | `false` | `false` | `false` | Agrupa `401`–`405` |
| 5 | `G5. Aplicación Fito y Ferti` | `false` | `false` | `false` | `false` | Agrupa `501`–`505` |
| 6 | `G6. Riego` | `false` | `false` | `false` | `true` | Agrupa `601`–`605` (imputa a sectores de riego) |
| 7 | `G7. Varios` | `false` | `false` | `true` | `false` | Agrupa `701`–`797` (estructura / improductivas) |
| 8 | `G8. Transporte` | `false` | `false` | `false` | `false` | Agrupa `801` |
| 9 | `G9. Maquila (Industria)` | `false` | `false` | `true` | `false` | Agrupa `901` |
| 10 | `G10. Ir a otra explotación` | `false` | `false` | `false` | `false` | Sin subtareas en el Excel |

### 2.2. Tabla `tasks` (propuesta de registros tras desambiguar duplicados)

| `code` | `concept` | `task_type_id` | `cost_units` | Flags activos (`true`) — resto en `false` |
| :--- | :--- | :---: | :--- | :--- |
| `101` | `101. RECOLECCION CUADRILLA` | 1 | `["HOUR", "KG"]` | `requires_crew` |
| `102` | `102. MAQ. VIBRO/BUGGY/COSECHADORA` | 1 | `["HOUR", "KG"]` | `requires_vehicle`, `requires_implement`, `requires_fuel` |
| `103` | `103. LIMPIADORA Y TOLVA` | 1 | `["HOUR"]` | `split_by_crews` |
| `104` | `104. CARGA DE REMOLQUES RECOLECCION` | 1 | `["HOUR", "KG"]` | `requires_vehicle`, `requires_implement`, `requires_fuel`, `requires_crew`, `split_by_crews`, **`is_fillings`** |
| `106` | `106. RECOLECCIÓN CUAD. SUELO` | 1 | `["HOUR", "KG"]` | — |
| `107` | `107. CAMBIAR FARDOS/LIENZOS` | 1 | `["HOUR"]` | — |
| `108` | `108. ENCARGADO/MANIJERO RECOLEC.` | 1 | `["HOUR"]` | — |
| `201`, `202`, `205`, `208`, `210`, `211` | Poda manual / motosierra / encarrar / desvareto / manijero | 2 | `["HOUR"]` | `next_campaign` |
| `203`, `206`, `207`, `209`, `212` | Poda mecánica / picar poda / recoger leña / picado vareta / bajeras | 2 | `["HOUR"]` | `requires_vehicle`, `requires_implement`, `requires_fuel`, `next_campaign` |
| `204` | `204. CARGA DE REMOLQUES PODA` | 2 | `["HOUR"]` | `requires_vehicle`, `requires_implement`, `requires_fuel`, `split_by_crews`, `next_campaign` |
| `301`–`313` | Labores de suelo (`301. ARAR CALLES` … `313. QUEMAR/QUITAR HIERBAS`) | 3 | `["HOUR", "HECTARE"]` | `requires_vehicle`, `requires_implement`, `requires_fuel` |
| `401`, `402`, `403`, `405` *(404 en Excel)* | Plantación / arrancar / soltar-amarrar / limpieza previa | 4 | `["HOUR", "TREES"]` | `next_campaign` |
| `404` | `404. CARGA DE REMOLQUES PLANTACION` | 4 | `["HOUR"]` | `requires_vehicle`, `requires_implement`, `requires_fuel`, `split_by_crews` |
| `501`, `502`, `503`, `504-B` *(504 Abonar en Excel)* | Tratamiento foliar / suelo / pistola / abonar sólido | 5 | `["HOUR", "HECTARE"]` | `requires_vehicle`, `requires_implement`, `requires_fuel`, **`is_treatment`** |
| `504` *(Carga)* | `504. CARGA DE REMOLQUES APLICAC` | 5 | `["HOUR"]` | `requires_vehicle`, `requires_implement`, `requires_fuel` |
| `505` | `505. FERTIRRIGACION (LIQUIDO)` | 5 | `["HOUR", "HECTARE"]` | **`is_treatment`** |
| `601`, `602`, `603`, `604-B` *(Tirar gomas)*, `605` | Riego / repaso gomas / pipa / tirar gomas / mantenimiento balsa | 6 | `["HOUR"]` | *(Imputa a sectores de riego)* |
| `604` *(Carga)* | `604. CARGA DE REMOLQUES RIEGO` | 6 | `["HOUR"]` | `requires_vehicle`, `requires_implement`, `requires_fuel` |
| `702` | `702. LIMPIEZA MAQUINAS/APEROS Y VEHICULOS` | 7 | `["HOUR"]` | `requires_vehicle`, `requires_implement`, `is_unproductive` |
| `701`, `703`–`716`, `751`, `752`, `797` | Varios (`701` … `797. FESTIVO NO TRABAJADO`) | 7 | `["HOUR"]` | `is_unproductive` *(salvo `706` entre explotaciones)* |
| `717` | `717. ENCARGADO` | 7 | `["HOUR"]` | `is_unproductive`, `notes = "Si rellena diario trabajador se anula"` |
| `801` | `801. PORTE CAMIÓN A FÁBRICA/INDUSTRIA` | 8 | `["HOUR", "KG"]` | `requires_vehicle`, `requires_implement`, `requires_fuel`, `generates_delivery_note` |
| `901` | `901. MAQUILA` | 9 | `["KG", "HOUR"]` | — |

---

## 3. Propuesta de cambios en `database_schema.dbml`

### 3.0. Tabla `task_types` (Modificada)

| Estado | Campo / Índice | Tipo / Definición | Razón del cambio |
| :---: | :--- | :--- | :--- |
| `🆕 AÑADIDO` | `is_irrigation` | `boolean [default: false]` | Identificar tipos de tarea (`G6. Riego`) que imputan sobre la capa de sectores de riego (`layer_parcel_irrigations`) en lugar de parcelas de cultivo. |

### 3.1. Tabla `tasks` (Modificada)

| Estado | Campo / Índice | Tipo / Definición | Razón del cambio |
| :---: | :--- | :--- | :--- |
| — | `id` | `integer [pk, increment]` | — |
| — | `country_code` | `varchar(2) [not null]` | — |
| `✏️ MODIFICADO` | `code` | `varchar [not null]` *(antes `[unique, not null]`)* | Quitar `unique` global para permitir mismos códigos (`101`, `104`...) en `es` (`ES.T01`) y `pt` (`PT.T01`). |
| — | `concept` | `varchar [not null]` | — |
| — | `task_type_id` | `integer [ref: > task_types.id, not null]` | — |
| — | `is_unproductive` | `boolean [default: false]` | — |
| — | `requires_vehicle` | `boolean [default: false]` | — |
| — | `requires_implement` | `boolean [default: false]` | — |
| — | `requires_fuel` | `boolean [default: false]` | — |
| — | `is_treatment` | `boolean [default: false]` | — |
| — | `is_external` | `boolean [default: false]` | — |
| — | `generates_delivery_note` | `boolean [default: false]` | — |
| — | `requires_crew` | `boolean [default: false]` | — |
| — | `split_by_crews` | `boolean [default: false]` | — |
| — | `next_campaign` | `boolean [default: false]` | — |
| — | `split_by_plots` | `boolean [default: false]` | — |
| — | `is_fillings` | `boolean [default: false]` *(añadido previamente)* | Identificar tareas con bucle de portes/llenado y prorrateo de horas. |
| — | `cost_units` | `json` | — |
| — | `notes` | `varchar` | — |
| — | `is_active` | `boolean [default: true]` | — |
| — | `created_at` | `timestamp` | — |
| — | `updated_at` | `timestamp` | — |
| `❌ ELIMINADO` | *(Índice)* `idx_task_code` | `code` | Reemplazado por índice único compuesto por país. |
| `🆕 AÑADIDO` | *(Índice)* `idx_task_country_code` | `(country_code, code) [unique]` | Garantiza unicidad por país (`ES` / `PT`), igual que `crop_types`. |

### 3.2. Tabla `layer_parcel_crop_irrigations` (Nueva tabla pivote M:N)

| Estado | Campo / Índice | Tipo / Definición | Razón del cambio |
| :---: | :--- | :--- | :--- |
| `🆕 AÑADIDO` | `layer_parcel_crop_id` | `integer [ref: > layer_parcel_crops.id, not null]` | Vincula la parcela de cultivo productiva con sus sectores de riego. |
| `🆕 AÑADIDO` | `layer_parcel_irrigation_id` | `integer [ref: > layer_parcel_irrigations.id, not null]` | Referencia al sector de riego (`GENERAL/IMPRODUCTIVO`). |
| `🆕 AÑADIDO` | `overlap_area_ha` | `decimal(10, 4) [not null]` | Superficie (ha) de intersección geométrica entre el polígono de riego y el de cultivo. |
| `🆕 AÑADIDO` | `percentage` | `decimal(5, 2) [not null]` | Porcentaje precalculado desde `overlap_area_ha` para repercutir costes de `G6. Riego` sin recalcular GeoJSONs en cada informe. |
| `🆕 AÑADIDO` | *(PK)* | `(layer_parcel_crop_id, layer_parcel_irrigation_id) [pk]` | Evita duplicar la misma relación parcela-sector en una campaña. |

### 3.3. Tabla `assets` (Modificada)

| Estado | Campo / Índice | Tipo / Definición | Razón del cambio |
| :---: | :--- | :--- | :--- |
| — | `id` | `integer [pk, increment]` | — |
| — | `code` | `varchar(50) [unique, not null]` | — |
| — | `name` | `varchar(150) [not null]` | — |
| — | `technical_id` | `varchar(100)` | — |
| — | `activity` | `AssetActivity [not null, default: 'PRODUCTION']` | — |
| — | `nature` | `AssetNature [not null]` | — |
| `🆕 AÑADIDO` | `category` | `AssetCategory [not null, default: 'VEHICLE']` | Distinguir `VEHICLE`, `IMPLEMENT` (apero) y `OTHER` para filtrar desplegables en App/CRM. |
| — | `subject_id` | `integer [ref: > subjects.id, not null]` | — |
| `🆕 AÑADIDO` | `capacity_liters` | `decimal(10, 2) [null]` | Capacidad del apero/cuba/remolque (ej. `3500 L`, `4000 L`) para calcular nº de tanques y último tanque en `G5`. |
| — | `start_date` | `date` | — |
| — | `end_date` | `date` | — |
| — | `amortization_years` | `integer` | — |
| — | `acquisition_value` | `decimal(12, 2)` | — |
| — | `residual_value` | `decimal(12, 2) [default: 0.00]` | — |
| — | `estimated_annual_hours` | `integer [default: 800]` | — |
| — | `hourly_amortization_rate` | `decimal(10, 2)` | — |
| — | `pyg_account` | `varchar(50)` | — |
| — | `notes` | `text` | — |
| — | `is_active` | `boolean [default: true]` | — |
| — | `created_at` | `timestamp` | — |
| — | `updated_at` | `timestamp` | — |

### 3.4. Tabla `project_asset_tasks` (Nueva tabla pivote M:N — Opción A)

| Estado | Campo / Índice | Tipo / Definición | Razón del cambio |
| :---: | :--- | :--- | :--- |
| `🆕 AÑADIDO` | `project_asset_id` | `integer [ref: > project_assets.id, not null]` | Referencia al activo asignado a un proyecto concreto. |
| `🆕 AÑADIDO` | `task_id` | `integer [ref: > tasks.id, not null]` | Asocia las tareas permitidas para ese activo dentro de ese proyecto específico. |
| `🆕 AÑADIDO` | *(PK)* | `(project_asset_id, task_id) [pk]` | Evita duplicados en la asignación activo-proyecto-tarea. |

---

> [!IMPORTANT]
> **Pendiente de análisis de impacto:** Antes de implementar estos cambios en código, queda pendiente realizar un análisis de impacto detallado sobre lo ya desarrollado en `laborebox-crm` (módulos de `tasks`, `assets`, `projects`, `campaigns`/capas) y sobre lo ya preparado en las fases ejecutadas de `agrogenil-app` (tablas Drift, `SyncBootstrap`, DTOs y pantallas de campo).
