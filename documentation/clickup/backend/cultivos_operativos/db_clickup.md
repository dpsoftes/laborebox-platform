## **TAREA 1: MOTOR DE FÓRMULAS REUTILIZABLES (CALCULATION ENGINE)**

**Descripción General:**
Implementar las 2 tablas relacionales en MySQL 8 (`api_2026`) que soportan el catálogo reutilizable de fórmulas de cálculo (`calculation_formulas`) y sus pasos ordenados (`calculation_formula_steps`). Este motor permite configurar fórmulas de liquidación de fruto, servicios de industria e indicadores KPI del ticket sin hardcodear cultivos ni usar `eval()`.

---

## **SUBTAREA 1.1: TABLA `calculation_formulas` (CATÁLOGO DE FÓRMULAS)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El CRM debe ser autosuficiente para dar de alta nuevos cultivos y servicios sin desplegar cambios en código ni repetir la misma fórmula en cultivos equivalentes (ej. varios cereales).
- **¿Para qué?** Almacena la cabecera de cada fórmula reutilizable con su ámbito de aplicación (`LIQUIDATION`, `SERVICE` o `TICKET_KPI`) y si habilita desglose por categorías.

| **Campo**         | **Tipo MySQL**                             | **Nulo** | **Default**                                 | **Descripción**                                               |
| :---------------------- | :----------------------------------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------------------------- |
| `id`                  | `BIGINT UNSIGNED`                              | NO             | `AUTO_INCREMENT`                                | Clave primaria de la fórmula                                        |
| `name`                | `VARCHAR(150)`                                 | NO             | -                                                 | Nombre único legible en UI (ej. `Por Rendimiento Industrial (%)`) |
| `target_scope`        | `ENUM('LIQUIDATION', 'SERVICE', 'TICKET_KPI')` | NO             | `'LIQUIDATION'`                                 | Ámbito de aplicación de la fórmula                                |
| `description`         | `TEXT`                                         | SÍ            | `NULL`                                          | Descripción funcional de cuándo aplica la fórmula                 |
| `supports_categories` | `TINYINT(1)`                                   | NO             | `0`                                             | `1` si la fórmula itera por categorías liquidables               |
| `is_active`           | `TINYINT(1)`                                   | NO             | `1`                                             | Estado activo/inactivo (borrado lógico)                             |
| `created_at`          | `TIMESTAMP`                                    | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                   |
| `updated_at`          | `TIMESTAMP`                                    | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                       |

```sql
CREATE TABLE `calculation_formulas` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `target_scope` ENUM('LIQUIDATION', 'SERVICE', 'TICKET_KPI') NOT NULL DEFAULT 'LIQUIDATION',
  `description` TEXT NULL DEFAULT NULL,
  `supports_categories` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_cf_name_unique` (`name`),
  KEY `idx_cf_scope_active` (`target_scope`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.2: TABLA `calculation_formula_steps` (PASOS DE CÁLCULO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Una fórmula de liquidación requiere encadenar cálculos intermedios (ej. descontar maquila antes de multiplicar por kilos y por precio, y calcular una media ponderada del lote).
- **¿Para qué?** Guarda cada paso en orden estricto (`step_order`), su clave de salida (`result_key`) para ser referenciado por pasos posteriores, su ámbito de ejecución (`scope`), su rol de salida (`output_role`) y la expresión tipada en JSON (`expression_tokens`).

| **Campo**       | **Tipo MySQL**                                                                            | **Nulo** | **Default**                                 | **Descripción**                                                    |
| :-------------------- | :---------------------------------------------------------------------------------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------------------------------ |
| `id`                | `BIGINT UNSIGNED`                                                                             | NO             | `AUTO_INCREMENT`                                | Clave primaria del paso                                                   |
| `formula_id`        | `BIGINT UNSIGNED`                                                                             | NO             | -                                                 | FK -> `calculation_formulas.id`                                         |
| `step_order`        | `INT UNSIGNED`                                                                                | NO             | -                                                 | Orden de ejecución (`1, 2, 3...`)                                      |
| `result_key`        | `VARCHAR(60)`                                                                                 | NO             | -                                                 | Clave única del paso dentro de la fórmula (ej. `rend_ind`)            |
| `label`             | `VARCHAR(150)`                                                                                | NO             | -                                                 | Nombre visible del paso                                                   |
| `scope`             | `ENUM('TICKET', 'CATEGORY', 'LIQUIDATION')`                                                   | NO             | `'TICKET'`                                      | Nivel de iteración del paso                                              |
| `output_role`       | `ENUM('INTERMEDIATE', 'TICKET_SUBTOTAL', 'SERVICE_COST', 'LIQUIDATION_TOTAL', 'SUMMARY_KPI')` | NO             | `'INTERMEDIATE'`                                | Destino o impacto del resultado                                           |
| `expression_tokens` | `JSON`                                                                                        | NO             | -                                                 | Array ordenado de tokens tipados (`field`, `step`, `op`, `const`) |
| `created_at`        | `TIMESTAMP`                                                                                   | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                        |
| `updated_at`        | `TIMESTAMP`                                                                                   | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                            |

```sql
CREATE TABLE `calculation_formula_steps` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `formula_id` BIGINT UNSIGNED NOT NULL,
  `step_order` INT UNSIGNED NOT NULL,
  `result_key` VARCHAR(60) NOT NULL,
  `label` VARCHAR(150) NOT NULL,
  `scope` ENUM('TICKET', 'CATEGORY', 'LIQUIDATION') NOT NULL DEFAULT 'TICKET',
  `output_role` ENUM('INTERMEDIATE', 'TICKET_SUBTOTAL', 'SERVICE_COST', 'LIQUIDATION_TOTAL', 'SUMMARY_KPI') NOT NULL DEFAULT 'INTERMEDIATE',
  `expression_tokens` JSON NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_cfs_formula_order` (`formula_id`, `step_order`),
  UNIQUE KEY `idx_cfs_formula_key` (`formula_id`, `result_key`),
  CONSTRAINT `fk_cfs_formula` FOREIGN KEY (`formula_id`) REFERENCES `calculation_formulas` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Ejemplo de `expression_tokens` (`Rendimiento Lab. - Maquila`):**

```json
[
  { "kind": "field", "group": "quality", "key": "rend_lab" },
  { "kind": "op", "value": "-" },
  { "kind": "field", "group": "service", "key": "maquila_pct" }
]
```

**Criterios de Aceptación (Tarea 1):**

1. Migración ejecutada en `api_2026` creando `calculation_formulas` y `calculation_formula_steps` con rollback limpio (`down()`).
2. Índices únicos `idx_cf_name_unique`, `idx_cfs_formula_order` y `idx_cfs_formula_key` activos en MySQL 8.
3. Seeder idempotente que carga las fórmulas base: `LIQUIDATION` (*Peso Directo*, *Por Rendimiento Industrial (%)*, *Desglose por Categorías*), `SERVICE` (*Servicio sobre Kg Entrada Sucia*, *Servicio sobre Peso Cáscara 6%*, *Descuento Maquila (%)*, *Clasificación por Rangos de Acidez*, *Dato Informativo*) y `TICKET_KPI` (*Rendimiento Pepita (%)*, *Suciedad en Finca (kg)*).

---

---

## **TAREA 2: CULTIVOS OPERATIVOS Y VARIEDADES ACTIVAS (CAPA 2)**

**Descripción General:**
Implementar la capa operativa de cultivos (`app_crops`) y variedades (`app_crop_varieties`) separada del catálogo oficial normativo (`crop_types` y `crop_varieties`), manteniendo herencia inmutable hacia Capa 1 para Cuaderno de Campo y Fitosanitarios, y soporte multi-país (`es`, `pt`).

---

## **SUBTAREA 2.1: TABLA `app_crops` (PERFIL COMERCIAL DEL CULTIVO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Un mismo cultivo oficial (`crop_types`, ej. Olivar) puede operarse comercialmente de formas distintas (`Olivar Aceite` vs `Olivar Mesa`), y cada país tiene su propio catálogo oficial y plan contable (`700` ES vs `712` PT).
- **¿Para qué?** Define cada cultivo operativo con su país, enlace oficial inmutable, cuenta PYG, origen de `Kg Ticket` y fórmula de liquidación asignada.

| **Campo**            | **Tipo MySQL**                 | **Nulo** | **Default**                                 | **Descripción**                                                                     |
| :------------------------- | :----------------------------------- | :------------- | :------------------------------------------------ | :----------------------------------------------------------------------------------------- |
| `id`                     | `BIGINT UNSIGNED`                  | NO             | `AUTO_INCREMENT`                                | Clave primaria del cultivo operativo                                                       |
| `country_code`           | `CHAR(2)`                          | NO             | `'es'`                                          | Código ISO de país (inmutable tras alta; debe coincidir con `crop_types.country_code`) |
| `official_crop_type_id`  | `BIGINT UNSIGNED`                  | NO             | -                                                 | FK -> `crop_types.id` (inmutable tras alta)                                              |
| `name`                   | `VARCHAR(150)`                     | NO             | -                                                 | Nombre operativo comercial editable (ej. `Olivar Aceite`)                                |
| `code_internal`          | `VARCHAR(30)`                      | SÍ            | `NULL`                                          | Código interno corto opcional para filtros/ERP                                            |
| `pyg_account_code`       | `VARCHAR(20)`                      | NO             | -                                                 | Subcuenta PYG por defecto (inmutable tras alta: `700` ES, `712` PT)                    |
| `kg_ticket_mode`         | `ENUM('MANUAL', 'SUM_CATEGORIES')` | NO             | `'MANUAL'`                                      | Origen de `Kg Ticket` (inmutable tras alta)                                              |
| `liquidation_formula_id` | `BIGINT UNSIGNED`                  | NO             | -                                                 | FK -> `calculation_formulas.id` (`target_scope = 'LIQUIDATION'`)                       |
| `is_active`              | `TINYINT(1)`                       | NO             | `1`                                             | Estado activo/inactivo                                                                     |
| `created_at`             | `TIMESTAMP`                        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                                         |
| `updated_at`             | `TIMESTAMP`                        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                                             |

```sql
CREATE TABLE `app_crops` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `country_code` CHAR(2) NOT NULL DEFAULT 'es',
  `official_crop_type_id` BIGINT UNSIGNED NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `code_internal` VARCHAR(30) NULL DEFAULT NULL,
  `pyg_account_code` VARCHAR(20) NOT NULL,
  `kg_ticket_mode` ENUM('MANUAL', 'SUM_CATEGORIES') NOT NULL DEFAULT 'MANUAL',
  `liquidation_formula_id` BIGINT UNSIGNED NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_app_crop_country_name` (`country_code`, `name`),
  KEY `idx_app_crop_official` (`official_crop_type_id`),
  KEY `idx_app_crop_formula` (`liquidation_formula_id`),
  KEY `idx_app_crop_active` (`country_code`, `is_active`),
  CONSTRAINT `fk_app_crops_official` FOREIGN KEY (`official_crop_type_id`) REFERENCES `crop_types` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_app_crops_formula` FOREIGN KEY (`liquidation_formula_id`) REFERENCES `calculation_formulas` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 2.2: TABLA `app_crop_varieties` (VARIEDADES ACTIVADAS DEL CULTIVO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El catálogo oficial `crop_varieties` contiene miles de registros inviables para desplegables operativos.
- **¿Para qué?** Filtra únicamente las variedades reales que opera la empresa bajo cada `app_crop`, conservando la trazabilidad hacia `crop_varieties.id` y permitiendo alias comercial, rendimiento de referencia y override de cuenta PYG.

| **Campo**              | **Tipo MySQL** | **Nulo** | **Default**                                 | **Descripción**                                                                         |
| :--------------------------- | :------------------- | :------------- | :------------------------------------------------ | :--------------------------------------------------------------------------------------------- |
| `id`                       | `BIGINT UNSIGNED`  | NO             | `AUTO_INCREMENT`                                | Clave primaria de la variedad operativa                                                        |
| `app_crop_id`              | `BIGINT UNSIGNED`  | NO             | -                                                 | FK -> `app_crops.id`                                                                         |
| `official_crop_variety_id` | `BIGINT UNSIGNED`  | NO             | -                                                 | FK -> `crop_varieties.id` (inmutable; debe pertenecer a `app_crops.official_crop_type_id`) |
| `display_name`             | `VARCHAR(150)`     | NO             | -                                                 | Nombre visible editable (copia inicial de `crop_varieties.name`)                             |
| `reference_yield_pct`      | `DECIMAL(5,2)`     | SÍ            | `NULL`                                          | Rendimiento graso o pepita de referencia (%)                                                   |
| `pyg_account_override`     | `VARCHAR(20)`      | SÍ            | `NULL`                                          | Subcuenta PYG específica si difiere de `app_crops.pyg_account_code`                         |
| `is_active`                | `TINYINT(1)`       | NO             | `1`                                             | Estado activo/inactivo                                                                         |
| `created_at`               | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                                             |
| `updated_at`               | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                                                 |

```sql
CREATE TABLE `app_crop_varieties` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `app_crop_id` BIGINT UNSIGNED NOT NULL,
  `official_crop_variety_id` BIGINT UNSIGNED NOT NULL,
  `display_name` VARCHAR(150) NOT NULL,
  `reference_yield_pct` DECIMAL(5,2) NULL DEFAULT NULL,
  `pyg_account_override` VARCHAR(20) NULL DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_acv_crop_official` (`app_crop_id`, `official_crop_variety_id`),
  KEY `idx_acv_crop_active` (`app_crop_id`, `is_active`),
  KEY `idx_acv_official` (`official_crop_variety_id`),
  CONSTRAINT `fk_acv_app_crop` FOREIGN KEY (`app_crop_id`) REFERENCES `app_crops` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_acv_official_variety` FOREIGN KEY (`official_crop_variety_id`) REFERENCES `crop_varieties` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Criterios de Aceptación (Tarea 2):**

1. Migración ejecutada creando `app_crops` y `app_crop_varieties` tras las tablas de la Tarea 1, con rollback limpio (`down()`).
2. Claves únicas `idx_app_crop_country_name` (`country_code`, `name`) e `idx_acv_crop_official` (`app_crop_id`, `official_crop_variety_id`) activas.
3. Todas las FKs hacia `crop_types`, `crop_varieties`, `calculation_formulas` y `app_crops` configuradas con `ON DELETE RESTRICT`.

---

---

## **TAREA 3: PARAMETRIZACIÓN DINÁMICA DEL CULTIVO (ANÁLISIS, CATEGORÍAS Y SERVICIOS)**

**Descripción General:**
Implementar las 3 tablas hijas de `app_crops` que parametrizan dinámicamente los campos de análisis 24h y KPIs calculados (`app_crop_quality_fields`), las categorías liquidables (`app_crop_liquidation_categories`) y los conceptos de servicio de industria (`app_crop_service_concepts`).

---

## **SUBTAREA 3.1: TABLA `app_crop_quality_fields` (ANÁLISIS 24H Y KPIS DEL TICKET)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cada cultivo (y en normativas como `RD 1615/2010`, cada variedad) exige parámetros de laboratorio propios o indicadores autocalculados en el ticket (`Rendimiento Pepita %`, `Suciedad kg`).
- **¿Para qué?** Unifica en una sola tabla los campos comunes (`app_crop_variety_id IS NULL`) y los propios de variedad (`app_crop_variety_id = ID`). Incluye la columna generada `variety_scope_id` para garantizar unicidad real en MySQL 8 cuando `app_crop_variety_id` es `NULL`.

| **Campo**              | **Tipo MySQL**                                 | **Nulo** | **Default**                                 | **Descripción**                                                                       |
| :--------------------------- | :--------------------------------------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------------------------------------------------- |
| `id`                       | `BIGINT UNSIGNED`                                  | NO             | `AUTO_INCREMENT`                                | Clave primaria del campo                                                                     |
| `app_crop_id`              | `BIGINT UNSIGNED`                                  | NO             | -                                                 | FK -> `app_crops.id`                                                                       |
| `app_crop_variety_id`      | `BIGINT UNSIGNED`                                  | SÍ            | `NULL`                                          | FK -> `app_crop_varieties.id` (`NULL` = común; `ID` = propio de variedad)             |
| `variety_scope_id`         | `BIGINT UNSIGNED`                                  | NO             | `GENERATED`                                     | Columna generada `COALESCE(app_crop_variety_id, 0) STORED` para índice único             |
| `field_key`                | `VARCHAR(60)`                                      | NO             | -                                                 | Slug técnico estable referenciado por las fórmulas (ej. `rend_lab`)                      |
| `label`                    | `VARCHAR(150)`                                     | NO             | -                                                 | Etiqueta visible en formulario y tabla                                                       |
| `data_type`                | `ENUM('DECIMAL', 'PERCENTAGE', 'INTEGER', 'TEXT')` | NO             | `'DECIMAL'`                                     | Tipo de dato del campo                                                                       |
| `unit`                     | `VARCHAR(20)`                                      | SÍ            | `NULL`                                          | Unidad física (`%`, `kg`, `°`, `kg/hl`, etc.)                                      |
| `is_calculated`            | `TINYINT(1)`                                       | NO             | `0`                                             | `1` si es KPI autocalculado con `formula_id` (`required_for_liquidation = 0`)          |
| `formula_id`               | `BIGINT UNSIGNED`                                  | SÍ            | `NULL`                                          | FK -> `calculation_formulas.id` (`target_scope = 'TICKET_KPI'` si `is_calculated = 1`) |
| `required_for_liquidation` | `TINYINT(1)`                                       | NO             | `0`                                             | `1` si bloquea el paso del ticket a `LISTO PARA LIQUIDAR`                                |
| `show_in_table_by_default` | `TINYINT(1)`                                       | NO             | `1`                                             | Visibilidad por defecto en el listado de tickets                                             |
| `sort_order`               | `INT UNSIGNED`                                     | NO             | `0`                                             | Orden de presentación                                                                       |
| `is_active`                | `TINYINT(1)`                                       | NO             | `1`                                             | Estado activo/inactivo                                                                       |
| `created_at`               | `TIMESTAMP`                                        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                                           |
| `updated_at`               | `TIMESTAMP`                                        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                                               |

```sql
CREATE TABLE `app_crop_quality_fields` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `app_crop_id` BIGINT UNSIGNED NOT NULL,
  `app_crop_variety_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `variety_scope_id` BIGINT UNSIGNED GENERATED ALWAYS AS (COALESCE(`app_crop_variety_id`, 0)) STORED,
  `field_key` VARCHAR(60) NOT NULL,
  `label` VARCHAR(150) NOT NULL,
  `data_type` ENUM('DECIMAL', 'PERCENTAGE', 'INTEGER', 'TEXT') NOT NULL DEFAULT 'DECIMAL',
  `unit` VARCHAR(20) NULL DEFAULT NULL,
  `is_calculated` TINYINT(1) NOT NULL DEFAULT 0,
  `formula_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `required_for_liquidation` TINYINT(1) NOT NULL DEFAULT 0,
  `show_in_table_by_default` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_acqf_unique_key` (`app_crop_id`, `variety_scope_id`, `field_key`),
  KEY `idx_acqf_lookup` (`app_crop_id`, `app_crop_variety_id`, `is_active`, `sort_order`),
  KEY `idx_acqf_formula` (`formula_id`),
  CONSTRAINT `fk_acqf_app_crop` FOREIGN KEY (`app_crop_id`) REFERENCES `app_crops` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_acqf_variety` FOREIGN KEY (`app_crop_variety_id`) REFERENCES `app_crop_varieties` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_acqf_formula` FOREIGN KEY (`formula_id`) REFERENCES `calculation_formulas` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 3.2: TABLA `app_crop_liquidation_categories` (CATEGORÍAS LIQUIDABLES)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cultivos como Almendro u Olivar Mesa desglosan su peso y liquidan por calibres o calidades, emparejando siempre kilos y precios por el `id` único de cada categoría (sin depender del orden).
- **¿Para qué?** Define las categorías comunes (`app_crop_variety_id IS NULL`) o específicas de variedad, indicando con `is_rejected_bucket` si habilitan el bloque de destrío/rechazadas.

| **Campo**         | **Tipo MySQL** | **Nulo** | **Default**                                 | **Descripción**                                                           |
| :---------------------- | :------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------------------------------------- |
| `id`                  | `BIGINT UNSIGNED`  | NO             | `AUTO_INCREMENT`                                | Clave primaria de la categoría                                                  |
| `app_crop_id`         | `BIGINT UNSIGNED`  | NO             | -                                                 | FK -> `app_crops.id`                                                           |
| `app_crop_variety_id` | `BIGINT UNSIGNED`  | SÍ            | `NULL`                                          | FK -> `app_crop_varieties.id` (`NULL` = común; `ID` = propia de variedad) |
| `variety_scope_id`    | `BIGINT UNSIGNED`  | NO             | `GENERATED`                                     | Columna generada `COALESCE(app_crop_variety_id, 0) STORED` para índice único |
| `category_key`        | `VARCHAR(60)`      | NO             | -                                                 | Slug técnico estable de la categoría (ej. `cal_gt_16`)                       |
| `label`               | `VARCHAR(150)`     | NO             | -                                                 | Etiqueta visible en tickets y liquidaciones                                      |
| `is_rejected_bucket`  | `TINYINT(1)`       | NO             | `0`                                             | `1` si corresponde a destrío/rechazadas (habilita `€/Kg Rechazadas`)       |
| `sort_order`          | `INT UNSIGNED`     | NO             | `0`                                             | Orden de presentación                                                           |
| `is_active`           | `TINYINT(1)`       | NO             | `1`                                             | Estado activo/inactivo                                                           |
| `created_at`          | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                               |
| `updated_at`          | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                                   |

```sql
CREATE TABLE `app_crop_liquidation_categories` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `app_crop_id` BIGINT UNSIGNED NOT NULL,
  `app_crop_variety_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `variety_scope_id` BIGINT UNSIGNED GENERATED ALWAYS AS (COALESCE(`app_crop_variety_id`, 0)) STORED,
  `category_key` VARCHAR(60) NOT NULL,
  `label` VARCHAR(150) NOT NULL,
  `is_rejected_bucket` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_aclc_unique_key` (`app_crop_id`, `variety_scope_id`, `category_key`),
  KEY `idx_aclc_lookup` (`app_crop_id`, `app_crop_variety_id`, `is_active`, `sort_order`),
  CONSTRAINT `fk_aclc_app_crop` FOREIGN KEY (`app_crop_id`) REFERENCES `app_crops` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_aclc_variety` FOREIGN KEY (`app_crop_variety_id`) REFERENCES `app_crop_varieties` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 3.3: TABLA `app_crop_service_concepts` (CONCEPTOS DE SERVICIO DE INDUSTRIA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cada cultivo admite servicios distintos (`Descapotado`, `Secado`, `Maquila %`, `Rangos de Acidez`, `Calibre medio`), cuyos importes y vigencias se pactan luego por proyecto y cliente (`AF 03`).
- **¿Para qué?** Declara el catálogo de servicios posibles del cultivo, qué tipo de input debe renderizar en Tarifas Cliente (`NUMBER`, `RANGES`, `INFO`) y qué fórmula de cálculo (`target_scope = 'SERVICE'`) ejecuta.

| **Campo** | **Tipo MySQL**                 | **Nulo** | **Default**                                 | **Descripción**                                                                       |
| :-------------- | :----------------------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------------------------------------------------- |
| `id`          | `BIGINT UNSIGNED`                  | NO             | `AUTO_INCREMENT`                                | Clave primaria del concepto de servicio                                                      |
| `app_crop_id` | `BIGINT UNSIGNED`                  | NO             | -                                                 | FK -> `app_crops.id`                                                                       |
| `concept_key` | `VARCHAR(60)`                      | NO             | -                                                 | Slug técnico estable referenciado por fórmulas (ej. `maquila_pct`)                       |
| `label`       | `VARCHAR(150)`                     | NO             | -                                                 | Etiqueta visible en Tarifas Cliente y Liquidaciones                                          |
| `input_kind`  | `ENUM('NUMBER', 'RANGES', 'INFO')` | NO             | `'NUMBER'`                                      | Tipo de entrada en Tarifas Cliente (`Proyecto -> Clientes`)                                |
| `decimals`    | `TINYINT UNSIGNED`                 | NO             | `2`                                             | Precisión decimal para el input numérico                                                   |
| `formula_id`  | `BIGINT UNSIGNED`                  | SÍ            | `NULL`                                          | FK -> `calculation_formulas.id` (`target_scope = 'SERVICE'` si `input_kind != 'INFO'`) |
| `sort_order`  | `INT UNSIGNED`                     | NO             | `0`                                             | Orden de presentación                                                                       |
| `is_active`   | `TINYINT(1)`                       | NO             | `1`                                             | Estado activo/inactivo                                                                       |
| `created_at`  | `TIMESTAMP`                        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                                           |
| `updated_at`  | `TIMESTAMP`                        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                                               |

```sql
CREATE TABLE `app_crop_service_concepts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `app_crop_id` BIGINT UNSIGNED NOT NULL,
  `concept_key` VARCHAR(60) NOT NULL,
  `label` VARCHAR(150) NOT NULL,
  `input_kind` ENUM('NUMBER', 'RANGES', 'INFO') NOT NULL DEFAULT 'NUMBER',
  `decimals` TINYINT UNSIGNED NOT NULL DEFAULT 2,
  `formula_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_acsc_unique_key` (`app_crop_id`, `concept_key`),
  KEY `idx_acsc_lookup` (`app_crop_id`, `is_active`, `sort_order`),
  KEY `idx_acsc_formula` (`formula_id`),
  CONSTRAINT `fk_acsc_app_crop` FOREIGN KEY (`app_crop_id`) REFERENCES `app_crops` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_acsc_formula` FOREIGN KEY (`formula_id`) REFERENCES `calculation_formulas` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Criterios de Aceptación (Tarea 3):**

1. Migración ejecutada creando `app_crop_quality_fields`, `app_crop_liquidation_categories` y `app_crop_service_concepts` con rollback limpio (`down()`).
2. Verificado en MySQL 8 que la columna generada `variety_scope_id` (`COALESCE(app_crop_variety_id, 0)`) impide insertar duplicados cuando `app_crop_variety_id IS NULL`.
3. Todas las FKs hacia `app_crops`, `app_crop_varieties` y `calculation_formulas` configuradas con `ON DELETE RESTRICT`.
