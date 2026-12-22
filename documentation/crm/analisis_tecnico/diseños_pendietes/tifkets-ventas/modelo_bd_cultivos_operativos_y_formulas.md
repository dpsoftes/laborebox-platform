# Modelo de Base de Datos — Cultivos Operativos y Motor de Fórmulas

> **Estado:** Especificación de esquema lista para incorporar a [`database_schema.dbml`](../../../../contratos/database_schema.dbml) y migraciones de `api_2026`.  
> **Alcance:** Exclusivamente **Capa 2 (Cultivos Operativos + Motor de Fórmulas Reutilizables)**. La **Capa 1 Oficial** (`crop_types` y `crop_varieties`, incluyendo `crop_types.is_official` de [`2026_09_28_000001_add_country_and_official_to_crop_types.php`](../../../../../api_2026/database/migrations/2026_09_28_000001_add_country_and_official_to_crop_types.php)) permanece inmutable.

---

## 1. Diagrama de Relaciones

```mermaid
flowchart TD
    CT["crop_types (Capa 1 Oficial)"] --> CV["crop_varieties (Capa 1 Oficial)"]
    CF["calculation_formulas"] --> CFS["calculation_formula_steps"]

    CT -. "official_crop_type_id (inmutable)" .-> AC["app_crops"]
    CF -->|"liquidation_formula_id"| AC
    AC --> ACV["app_crop_varieties"]
    CV -. "official_crop_variety_id (inmutable)" .-> ACV

    AC --> QF["app_crop_quality_fields"]
    ACV -. "nullable (NULL = común)" .-> QF
    CF -. "formula_id (si is_calculated)" .-> QF

    AC --> LC["app_crop_liquidation_categories"]
    ACV -. "nullable (NULL = común)" .-> LC

    AC --> SC["app_crop_service_concepts"]
    CF -. "formula_id (target_scope = SERVICE)" .-> SC
```

---

## 2. Los 6 Enums (DBML)

```dbml
Enum FormulaTargetScope {
  LIQUIDATION   // Fórmula de liquidación económica del fruto (app_crops)
  SERVICE       // Fórmula de un concepto de servicio (app_crop_service_concepts)
  TICKET_KPI    // Campo autocalculado del ticket previo a liquidar (app_crop_quality_fields)
}

Enum FormulaStepScope {
  TICKET        // Se evalúa por cada ticket individual
  CATEGORY      // Itera por cada categoría liquidable activa (cruce por category_id)
  LIQUIDATION   // Agregación sobre el lote completo de tickets (ej. acidez media ponderada)
}

Enum FormulaOutputRole {
  INTERMEDIATE       // Valor intermedio reutilizable por pasos posteriores
  TICKET_SUBTOTAL    // Importe económico del fruto para el ticket
  SERVICE_COST       // Coste o descuento de servicio de industria
  LIQUIDATION_TOTAL  // Total consolidado del lote de liquidación
  SUMMARY_KPI        // Indicador informativo / resumen (suciedad, rendimiento pepita, acidez media)
}

Enum KgTicketMode {
  MANUAL          // Introducido manualmente desde la báscula de industria
  SUM_CATEGORIES  // Autocalculado como suma de kilos de sus categorías (ej. Olivar Mesa)
}

Enum QualityFieldDataType {
  DECIMAL       // Número decimal (Peso Cáscara 6%, Acidez, Peso específico)
  PERCENTAGE    // Porcentaje (Humedad, Rendimiento Lab., Proteína)
  INTEGER       // Número entero (Índice Hagberg, Calibre)
  TEXT          // Texto libre (Calidad, Maculado)
}

Enum ServiceInputKind {
  NUMBER        // Valor numérico con N decimales en Tarifa Cliente (Descapotado, Secado, Maquila %)
  RANGES        // Tramos Desde-Hasta con clasificación en Tarifa Cliente (Rangos de Acidez)
  INFO          // Dato informativo en Tarifa Cliente sin impacto en cálculo (Calibre medio uds/kg)
}
```

---

## 3. Las 7 Tablas (DBML)

```dbml
// =========================================================
// MOTOR DE FÓRMULAS REUTILIZABLES
// =========================================================

Table calculation_formulas {
  id integer [primary key, increment]
  name varchar(150) [not null, unique]
  target_scope FormulaTargetScope [not null, default: 'LIQUIDATION']
  description text [null]
  supports_categories boolean [not null, default: false]
  is_active boolean [not null, default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (target_scope, is_active) [name: 'idx_cf_scope_active']
  }
  note: 'Catálogo reutilizable de fórmulas de liquidación, servicios de cliente y KPIs de ticket'
}

Table calculation_formula_steps {
  id integer [primary key, increment]
  formula_id integer [ref: > calculation_formulas.id, not null]
  step_order integer [not null]
  result_key varchar(60) [not null]
  label varchar(150) [not null]
  scope FormulaStepScope [not null, default: 'TICKET']
  output_role FormulaOutputRole [not null, default: 'INTERMEDIATE']
  expression_tokens json [not null, note: 'Array ordenado de tokens tipados: field, step, op, const']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (formula_id, step_order) [name: 'idx_cfs_formula_order', unique]
    (formula_id, result_key) [name: 'idx_cfs_formula_key', unique]
  }
  note: 'Pasos ordenados que componen cada fórmula ejecutable sin eval()'
}

// =========================================================
// CULTIVOS OPERATIVOS (CAPA 2)
// =========================================================

Table app_crops {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Inmutable tras alta; debe coincidir con crop_types.country_code']
  official_crop_type_id integer [ref: > crop_types.id, not null, note: 'Inmutable tras alta; enlace oficial SIEX/IFAP/EPPO']
  name varchar(150) [not null, note: 'Nombre operativo comercial editable (ej: Olivar Aceite, Trigo Duro)']
  code_internal varchar(30) [null, note: 'Código interno opcional para filtros/ERP']
  pyg_account_code varchar(20) [not null, note: 'Inmutable tras alta; subcuenta PYG por país (700 ES, 712 PT)']
  kg_ticket_mode KgTicketMode [not null, default: 'MANUAL', note: 'Inmutable tras alta']
  liquidation_formula_id integer [ref: > calculation_formulas.id, not null, note: 'Fórmula de cálculo (target_scope = LIQUIDATION)']
  is_active boolean [not null, default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (country_code, name) [name: 'idx_app_crop_country_name', unique]
    official_crop_type_id [name: 'idx_app_crop_official']
    liquidation_formula_id [name: 'idx_app_crop_formula']
    (country_code, is_active) [name: 'idx_app_crop_active']
  }
  note: 'Cultivos operativos comerciales de la solución (1 especie oficial puede desdoblarse en varios perfiles)'
}

Table app_crop_varieties {
  id integer [primary key, increment]
  app_crop_id integer [ref: > app_crops.id, not null]
  official_crop_variety_id integer [ref: > crop_varieties.id, not null, note: 'Inmutable; crop_varieties.crop_type_id debe coincidir con app_crops.official_crop_type_id']
  display_name varchar(150) [not null, note: 'Alias comercial editable (por defecto copia crop_varieties.name)']
  reference_yield_pct "decimal(5, 2)" [null, note: 'Rendimiento graso/pepita de referencia (%)']
  pyg_account_override varchar(20) [null, note: 'Subcuenta PYG específica si difiere de app_crops.pyg_account_code']
  is_active boolean [not null, default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (app_crop_id, official_crop_variety_id) [name: 'idx_acv_crop_official', unique]
    (app_crop_id, is_active) [name: 'idx_acv_crop_active']
  }
  note: 'Subconjunto de variedades oficiales activadas para cada cultivo operativo'
}

Table app_crop_quality_fields {
  id integer [primary key, increment]
  app_crop_id integer [ref: > app_crops.id, not null]
  app_crop_variety_id integer [ref: > app_crop_varieties.id, null, note: 'NULL = común a todo el cultivo; ID = propio de la variedad']
  variety_scope_id integer [not null, note: 'MySQL 8 generated column: COALESCE(app_crop_variety_id, 0) STORED para unicidad con NULL']
  field_key varchar(60) [not null]
  label varchar(150) [not null]
  data_type QualityFieldDataType [not null, default: 'DECIMAL']
  unit varchar(20) [null]
  is_calculated boolean [not null, default: false, note: 'Si true, se autocalcula con formula_id y required_for_liquidation = false']
  formula_id integer [ref: > calculation_formulas.id, null, note: 'Obligatoria si is_calculated = true (target_scope = TICKET_KPI)']
  required_for_liquidation boolean [not null, default: false]
  show_in_table_by_default boolean [not null, default: true]
  sort_order integer [not null, default: 0]
  is_active boolean [not null, default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (app_crop_id, variety_scope_id, field_key) [name: 'idx_acqf_unique_key', unique]
    (app_crop_id, app_crop_variety_id, is_active, sort_order) [name: 'idx_acqf_lookup']
  }
  note: 'Campos de análisis 24h y KPIs autocalculados del ticket (comunes y overrides por variedad)'
}

Table app_crop_liquidation_categories {
  id integer [primary key, increment]
  app_crop_id integer [ref: > app_crops.id, not null]
  app_crop_variety_id integer [ref: > app_crop_varieties.id, null, note: 'NULL = común a todo el cultivo; ID = propia de la variedad']
  variety_scope_id integer [not null, note: 'MySQL 8 generated column: COALESCE(app_crop_variety_id, 0) STORED para unicidad con NULL']
  category_key varchar(60) [not null]
  label varchar(150) [not null]
  is_rejected_bucket boolean [not null, default: false, note: 'Si true, habilita €/Kg Rechazadas en liquidación']
  sort_order integer [not null, default: 0]
  is_active boolean [not null, default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (app_crop_id, variety_scope_id, category_key) [name: 'idx_aclc_unique_key', unique]
    (app_crop_id, app_crop_variety_id, is_active, sort_order) [name: 'idx_aclc_lookup']
  }
  note: 'Categorías liquidables (calibres, calidades, destrío) emparejadas siempre por ID único'
}

Table app_crop_service_concepts {
  id integer [primary key, increment]
  app_crop_id integer [ref: > app_crops.id, not null]
  concept_key varchar(60) [not null]
  label varchar(150) [not null]
  input_kind ServiceInputKind [not null, default: 'NUMBER']
  decimals integer [not null, default: 2]
  formula_id integer [ref: > calculation_formulas.id, null, note: 'Obligatoria si input_kind != INFO (target_scope = SERVICE)']
  sort_order integer [not null, default: 0]
  is_active boolean [not null, default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (app_crop_id, concept_key) [name: 'idx_acsc_unique_key', unique]
    (app_crop_id, is_active, sort_order) [name: 'idx_acsc_lookup']
  }
  note: 'Catálogo de conceptos de servicio del cultivo que luego cobran vigencia y tarifa en Proyecto -> Clientes'
}
```

---

## 4. Invariantes de Integridad y Reglas de Backend

1. **Coincidencia de país (`app_crops` ↔ `crop_types`):**
   - `app_crops.country_code` debe coincidir exactamente con `crop_types.country_code` del `official_crop_type_id` seleccionado.
2. **Inmutabilidad tras el alta (`app_crops` y `app_crop_varieties`):**
   - En `PUT/PATCH /app-crops/{id}` solo se permite editar `name`, `code_internal`, `liquidation_formula_id` y `is_active`. `country_code`, `official_crop_type_id`, `pyg_account_code` y `kg_ticket_mode` son inmutables.
   - En `app_crop_varieties`, `official_crop_variety_id` es inmutable y `crop_varieties.crop_type_id` debe coincidir con `app_crops.official_crop_type_id`.
3. **Unicidad con `NULL` en MySQL 8:**
   - En `app_crop_quality_fields` y `app_crop_liquidation_categories`, `app_crop_variety_id` es `NULL` para los registros comunes. Como MySQL permite múltiples `NULL` en un índice `UNIQUE`, la migración debe definir `variety_scope_id INT GENERATED ALWAYS AS (COALESCE(app_crop_variety_id, 0)) STORED` e indexar sobre `(app_crop_id, variety_scope_id, key)`.
4. **Compatibilidad estricta de fórmulas:**
   - `app_crops.liquidation_formula_id` debe apuntar a una fórmula con `target_scope = 'LIQUIDATION'` y todos los `field` referenciados en sus pasos (`quality` y `service`) deben existir activos en el cultivo.
   - Si `app_crop_quality_fields.is_calculated = true`, `formula_id` es obligatorio (`target_scope = 'TICKET_KPI'`) y `required_for_liquidation` se fuerza a `false`.
   - En `app_crop_service_concepts`, si `input_kind != 'INFO'`, `formula_id` es obligatorio (`target_scope = 'SERVICE'`).
5. **Integridad referencial (`ON DELETE RESTRICT`):**
   - Todas las FKs hacia `crop_types`, `crop_varieties` y `calculation_formulas` deben usar `ON DELETE RESTRICT`. Ningún registro en uso se borra físicamente; se desactiva con `is_active = false`.

---

## 5. Estructura de `expression_tokens` (JSON en `calculation_formula_steps`)

Cada paso guarda un array ordenado de tokens tipados de 4 clases posibles (`field`, `step`, `op`, `const`), evaluado por un parser seguro sin `eval()`. Operadores permitidos: `+`, `-`, `*`, `/`, `(`, `)`, `,`, `SUM(`, `MEDIA_POND(`, `TRAMO(`.

Ejemplo del Paso 1 de *Por Rendimiento Industrial (%)* (`Rendimiento Lab. − Maquila`):

```json
[
  { "kind": "field", "key": "rendLab", "label": "Rendimiento Lab.", "group": "quality" },
  { "kind": "op", "value": "-" },
  { "kind": "field", "key": "maquila_pct", "label": "Maquila (%)", "group": "service" }
]
```
