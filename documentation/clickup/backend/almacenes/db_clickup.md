## **TAREA 1: CAMBIOS EN MODELO DE CULTIVOS Y AUTORIZACIONES FITOSANITARIAS (CROPS)**

**Descripción General:**
Adaptar las tablas del módulo agronómico (`crops`, `crop_types`, `crop_varieties`, `sigpac_uses`) para dar soporte a la estandarización comunitaria europea (Reglamento UE 2023/564), incorporando el catálogo oficial de plagas y enfermedades (`pests_and_diseases`) con códigos EPPO internacionales y la tabla de autorizaciones oficiales de aplicación (`phytosanitary_authorizations`) que vincula formulados fitosanitarios, cultivos diana y plagas autorizadas.

---

## **SUBTAREA 1.1: ADAPTACIÓN DE TABLA `crops` Y CATÁLOGOS BASE**

**Objetivo:** Añadir soporte multi-país mediante `country_code` y asegurar coherencia con las clasificaciones de cultivo europeas.

| **Campo**  | **Tipo MySQL** | **Nulo** | **Default** | **Descripción**                               |
| :--------------- | :------------------- | :------------- | :---------------- | :--------------------------------------------------- |
| `country_code` | `VARCHAR(2)`       | NO             | `'es'`          | Código ISO 3166-1 alpha-2 del país (es, pt, fr...) |
| `eppo_code`    | `VARCHAR(20)`      | SÍ            | `NULL`          | Código EPPO internacional de la especie vegetal     |
| `is_official`  | `TINYINT(1)`       | NO             | `1`             | 1 si procede del catálogo oficial nacional/europeo  |

```sql
ALTER TABLE `crop_types` 
  ADD COLUMN `country_code` VARCHAR(2) NOT NULL DEFAULT 'es' AFTER `id`,
  ADD COLUMN `eppo_code` VARCHAR(20) NULL DEFAULT NULL AFTER `name`,
  ADD COLUMN `is_official` TINYINT(1) NOT NULL DEFAULT 1 AFTER `eppo_code`,
  ADD KEY `idx_crop_types_country_eppo` (`country_code`, `eppo_code`);
```

---

## **SUBTAREA 1.2: TABLA `pests_and_diseases` (CATÁLOGO DE PLAGAS, ENFERMEDADES Y MALEZAS)**

**Objetivo:** Almacenar el catálogo taxonómico y normativo unificado de patógenos, insectos y malas hierbas con códigos EPPO y categorización oficial.

| **Campo**     | **Tipo MySQL**                     | **Nulo** | **Default**                                 | **Descripción**                                                    |
| :------------------ | :--------------------------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------------------------------ |
| `id`              | `BIGINT UNSIGNED`                      | NO             | AUTO_INCREMENT                                    | Clave primaria                                                            |
| `country_code`    | `VARCHAR(2)`                           | NO             | `'es'`                                          | Código ISO de país (es, pt, fr...)                                      |
| `pest_type`       | `ENUM('DISEASE', 'ARTHROPOD', 'WEED')` | NO             | -                                                 | Categoría biológica (Enfermedad/Hongo, Artrópodo/Insecto, Mala hierba) |
| `code`            | `VARCHAR(50)`                          | SÍ            | `NULL`                                          | Código oficial del ministerio / SIEX                                     |
| `scientific_name` | `VARCHAR(150)`                         | NO             | -                                                 | Nombre científico en latín                                              |
| `common_name`     | `VARCHAR(150)`                         | NO             | -                                                 | Nombre común en el idioma oficial                                        |
| `eppo_code`       | `VARCHAR(20)`                          | SÍ            | `NULL`                                          | Código EPPO internacional para interoperabilidad UE                      |
| `is_quarantine`   | `TINYINT(1)`                           | NO             | `0`                                             | 1 si es organismo de cuarentena reglamentado                              |
| `is_active`       | `TINYINT(1)`                           | NO             | `1`                                             | 1 = Activo, 0 = Baja en catálogo oficial                                 |
| `created_at`      | `TIMESTAMP`                            | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                        |
| `updated_at`      | `TIMESTAMP`                            | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                                                   |

```sql
CREATE TABLE `pests_and_diseases` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `country_code` VARCHAR(2) NOT NULL DEFAULT 'es',
  `pest_type` ENUM('DISEASE', 'ARTHROPOD', 'WEED') NOT NULL,
  `code` VARCHAR(50) NULL DEFAULT NULL,
  `scientific_name` VARCHAR(150) NOT NULL,
  `common_name` VARCHAR(150) NOT NULL,
  `eppo_code` VARCHAR(20) NULL DEFAULT NULL,
  `is_quarantine` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pest_type_scientific` (`country_code`, `pest_type`, `scientific_name`),
  KEY `idx_pest_common_name` (`country_code`, `common_name`),
  KEY `idx_pest_eppo` (`eppo_code`),
  KEY `idx_pest_status` (`country_code`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.3: TABLA `phytosanitary_authorizations` (AUTORIZACIONES OFICIALES MAPA/SIEX)**

**Objetivo:** Matriz oficial de autorizaciones que dictamina qué productos comerciales pueden aplicarse sobre qué cultivos y contra qué plagas, con dosis máximas y plazos de seguridad.

| **Campo**              | **Tipo MySQL** | **Nulo** | **Default**     | **Descripción**                                      |
| :--------------------------- | :------------------- | :------------- | :-------------------- | :---------------------------------------------------------- |
| `id`                       | `BIGINT UNSIGNED`  | NO             | AUTO_INCREMENT        | Clave primaria                                              |
| `phytosanitary_product_id` | `BIGINT UNSIGNED`  | NO             | -                     | FK ->`phytosanitary_products.id`                          |
| `crop_type_id`             | `BIGINT UNSIGNED`  | NO             | -                     | FK ->`crop_types.id`                                      |
| `pest_id`                  | `BIGINT UNSIGNED`  | SÍ            | `NULL`              | FK ->`pests_and_diseases.id` (NULL si es amplio espectro) |
| `max_dose`                 | `DECIMAL(10, 4)`   | SÍ            | `NULL`              | Dosis máxima legal autorizada                              |
| `dose_unit`                | `VARCHAR(20)`      | NO             | `'L/ha'`            | Unidad de dosificación (L/ha, kg/ha, % caldo)              |
| `withdrawal_period_days`   | `INT UNSIGNED`     | NO             | `0`                 | Plazo de seguridad reglamentario en días                   |
| `max_applications`         | `INT UNSIGNED`     | NO             | `1`                 | Nº máximo de tratamientos autorizados por campaña        |
| `created_at`               | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP` | Fecha de creación                                          |

```sql
CREATE TABLE `phytosanitary_authorizations` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `phytosanitary_product_id` BIGINT UNSIGNED NOT NULL,
  `crop_type_id` BIGINT UNSIGNED NOT NULL,
  `pest_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `max_dose` DECIMAL(10, 4) NULL DEFAULT NULL,
  `dose_unit` VARCHAR(20) NOT NULL DEFAULT 'L/ha',
  `withdrawal_period_days` INT UNSIGNED NOT NULL DEFAULT 0,
  `max_applications` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ps_auth_prod_crop` (`phytosanitary_product_id`, `crop_type_id`),
  KEY `idx_ps_auth_pest` (`pest_id`),
  CONSTRAINT `fk_ps_auth_product` FOREIGN KEY (`phytosanitary_product_id`) REFERENCES `phytosanitary_products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_ps_auth_crop` FOREIGN KEY (`crop_type_id`) REFERENCES `crop_types` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_ps_auth_pest` FOREIGN KEY (`pest_id`) REFERENCES `pests_and_diseases` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

---

## **TAREA 2: MODELO DE PERSISTENCIA PARA ALMACENES FÍSICOS (WAREHOUSES)**

**Descripción General:**
Implementar las instalaciones físicas de almacenamiento a nivel de Proyecto, con georreferenciación permanente mediante dirección física (`address_id`), y vinculación contextual a fincas de la campaña activa para garantizar la supervivencia del inventario durante la clonación de campañas agrícolas.

---

## **SUBTAREA 2.1: TABLA `warehouses` (ALMACENES DE PROYECTO)**

**Objetivo:** Crear la tabla de naves e instalaciones cerradas de almacenaje con control de superficie y ubicación inmutable.

| **Campo** | **Tipo MySQL** | **Nulo** | **Default**                                 | **Descripción**                                           |
| :-------------- | :------------------- | :------------- | :------------------------------------------------ | :--------------------------------------------------------------- |
| `id`          | `BIGINT UNSIGNED`  | NO             | AUTO_INCREMENT                                    | Clave primaria                                                   |
| `project_id`  | `BIGINT UNSIGNED`  | NO             | -                                                 | FK ->`projects.id` (Propietario del almacén)                  |
| `address_id`  | `BIGINT UNSIGNED`  | NO             | -                                                 | FK ->`addresses.id` (Ubicación física permanente y GPS)      |
| `farm_id`     | `BIGINT UNSIGNED`  | SÍ            | `NULL`                                          | FK ->`farms.id` (Puntero a finca activa de la campaña actual) |
| `name`        | `VARCHAR(150)`     | NO             | -                                                 | Nombre descriptivo (ej: Almacén Principal Nave Norte)           |
| `capacity_m2` | `DECIMAL(8, 2)`    | SÍ            | `NULL`                                          | Superficie útil en metros cuadrados                             |
| `is_active`   | `TINYINT(1)`       | NO             | `1`                                             | 1 = Operativo, 0 = Fuera de servicio                             |
| `created_at`  | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                               |
| `updated_at`  | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                                          |

```sql
CREATE TABLE `warehouses` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `address_id` BIGINT UNSIGNED NOT NULL,
  `farm_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `name` VARCHAR(150) NOT NULL,
  `capacity_m2` DECIMAL(8, 2) NULL DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_warehouse_project` (`project_id`),
  KEY `idx_warehouse_address` (`address_id`),
  KEY `idx_warehouse_farm` (`farm_id`),
  KEY `idx_warehouse_active` (`project_id`, `is_active`),
  CONSTRAINT `fk_warehouses_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_warehouses_address` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_warehouses_farm` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 2.2: LÓGICA DE PERSISTENCIA EN CLONACIÓN DE CAMPAÑA**

**Objetivo:** Documentar la regla de negocio para la clonación de campañas:

* Los almacenes **NO se duplican** al clonar una campaña (las instalaciones físicas son persistentes en el tiempo).
* El proceso de clonación reasigna el puntero `farm_id` del almacén hacia la nueva instancia clonada de la finca correspondiente.

---

---

## **TAREA 3: MODELO DE PERSISTENCIA PARA DEPÓSITOS Y TANQUES (TANKS)**

**Descripción General:**
Implementar el soporte para depósitos, tanques de combustible, cubas nodriza, silos y aljibes de fluidos a granel a nivel de Proyecto.

---

## **SUBTAREA 3.1: TABLA `tanks` (DEPÓSITOS DE FLUIDOS Y GRANEL)**

**Objetivo:** Controlar las existencias continuas en litros o kilos de depósitos fijos o móviles en cada proyecto.

| **Campo**          | **Tipo MySQL**                                                                | **Nulo** | **Default**                                 | **Descripción**                                     |
| :----------------------- | :---------------------------------------------------------------------------------- | :------------- | :------------------------------------------------ | :--------------------------------------------------------- |
| `id`                   | `BIGINT UNSIGNED`                                                                 | NO             | AUTO_INCREMENT                                    | Clave primaria                                             |
| `project_id`           | `BIGINT UNSIGNED`                                                                 | NO             | -                                                 | FK ->`projects.id`                                       |
| `address_id`           | `BIGINT UNSIGNED`                                                                 | NO             | -                                                 | FK ->`addresses.id` (Ubicación física permanente)      |
| `farm_id`              | `BIGINT UNSIGNED`                                                                 | SÍ            | `NULL`                                          | FK ->`farms.id` (Puntero a finca activa)                 |
| `name`                 | `VARCHAR(150)`                                                                    | NO             | -                                                 | Nombre descriptivo (ej: Depósito Gasoil B - Nave Central) |
| `product_type`         | `ENUM('GASOIL', 'WATER', 'FERTILIZER_LIQUID', 'PHYTOSANITARY_MIX', 'OTHER_BULK')` | NO             | -                                                 | Tipo de fluido almacenado                                  |
| `capacity_liters`      | `DECIMAL(12, 2)`                                                                  | NO             | -                                                 | Capacidad volumétrica máxima (L)                         |
| `current_stock_liters` | `DECIMAL(12, 2)`                                                                  | NO             | `0.00`                                          | Stock actual en tiempo real (L o Kg)                       |
| `average_unit_cost`    | `DECIMAL(10, 4)`                                                                  | NO             | `0.0000`                                        | Coste medio ponderado unitario (€/L)                      |
| `is_active`            | `TINYINT(1)`                                                                      | NO             | `1`                                             | 1 = Operativo, 0 = Inactivo                                |
| `created_at`           | `TIMESTAMP`                                                                       | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                         |
| `updated_at`           | `TIMESTAMP`                                                                       | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                                    |

```sql
CREATE TABLE `tanks` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `address_id` BIGINT UNSIGNED NOT NULL,
  `farm_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `name` VARCHAR(150) NOT NULL,
  `product_type` ENUM('GASOIL', 'WATER', 'FERTILIZER_LIQUID', 'PHYTOSANITARY_MIX', 'OTHER_BULK') NOT NULL,
  `capacity_liters` DECIMAL(12, 2) NOT NULL,
  `current_stock_liters` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `average_unit_cost` DECIMAL(10, 4) NOT NULL DEFAULT 0.0000,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tank_project` (`project_id`),
  KEY `idx_tank_address` (`address_id`),
  KEY `idx_tank_product_type` (`project_id`, `product_type`),
  KEY `idx_tank_farm` (`farm_id`),
  KEY `idx_tank_status` (`is_active`),
  CONSTRAINT `fk_tanks_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_tanks_address` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_tanks_farm` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

---

## **TAREA 4: CATÁLOGOS MAESTROS DE PRODUCTOS A NIVEL UNIVERSO (PRODUCTS)**

**Descripción General:**
Implementar las tablas maestras de productos para Fitosanitarios oficiales de MAPA/SIEX, Fertilizantes y Enmiendas con riqueza N-P-K, Catálogo de Productos Generales (repuestos, combustibles, EPIs, herramientas), Lookups oficiales y Prescripciones Técnicas (Recetas de tratamiento).

---

## **SUBTAREA 4.1: ENUM DE UNIDADES BASE Y TABLA `phytosanitary_lookups`**

**Objetivo:** Centralizar todas las listas cortas y clasificaciones reglamentarias del Ministerio / SIEX.

| **Campo**  | **Tipo MySQL**                                                                                                                                 | **Nulo** | **Default**     | **Descripción**                    |
| :--------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- | :------------- | :-------------------- | :---------------------------------------- |
| `id`           | `BIGINT UNSIGNED`                                                                                                                                  | NO             | AUTO_INCREMENT        | Clave primaria                            |
| `country_code` | `VARCHAR(2)`                                                                                                                                       | NO             | `'es'`              | Código ISO de país                      |
| `lookup_type`  | `ENUM('PRODUCT_TYPE', 'ACTION_JUSTIFICATION', 'TREATMENT_EFFICACY', 'MEASURE_TYPE', 'PHENOLOGICAL_STAGE', 'PREVENTIVE_MEASURE', 'AUXILIARY_TYPE')` | NO             | -                     | Categoría oficial del catálogo auxiliar |
| `lookup_code`  | `VARCHAR(50)`                                                                                                                                      | NO             | -                     | Código ministerial oficial               |
| `description`  | `VARCHAR(255)`                                                                                                                                     | NO             | -                     | Descripción reglamentaria                |
| `is_active`    | `TINYINT(1)`                                                                                                                                       | NO             | `1`                 | 1 = Vigente, 0 = Dado de baja             |
| `created_at`   | `TIMESTAMP`                                                                                                                                        | NO             | `CURRENT_TIMESTAMP` | Fecha de creación                        |

```sql
CREATE TABLE `phytosanitary_lookups` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `country_code` VARCHAR(2) NOT NULL DEFAULT 'es',
  `lookup_type` ENUM(
    'PRODUCT_TYPE',
    'ACTION_JUSTIFICATION',
    'TREATMENT_EFFICACY',
    'MEASURE_TYPE',
    'PHENOLOGICAL_STAGE',
    'PREVENTIVE_MEASURE',
    'AUXILIARY_TYPE'
  ) NOT NULL,
  `lookup_code` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_ps_lookups_code` (`country_code`, `lookup_type`, `lookup_code`),
  KEY `idx_ps_lookups_active` (`country_code`, `lookup_type`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 4.2: TABLA `phytosanitary_products` (CATÁLOGO OFICIAL FITOSANITARIOS)**

**Objetivo:** Catálogo maestro oficial de productos fitosanitarios autorizados con su número de registro, formulación y unidad base.

| **Campo**              | **Tipo MySQL**                                  | **Nulo** | **Default**                                 | **Descripción**                                    |
| :--------------------------- | :---------------------------------------------------- | :------------- | :------------------------------------------------ | :-------------------------------------------------------- |
| `id`                       | `BIGINT UNSIGNED`                                   | NO             | AUTO_INCREMENT                                    | Clave primaria                                            |
| `country_code`             | `VARCHAR(2)`                                        | NO             | `'es'`                                          | Código ISO de país (es, pt, fr...)                      |
| `official_register_number` | `VARCHAR(50)`                                       | NO             | -                                                 | Nº de Registro Oficial MAPA (ej: 25.432, EXC-00120)      |
| `commercial_name`          | `VARCHAR(255)`                                      | NO             | -                                                 | Nombre comercial oficial del formulado                    |
| `product_type_id`          | `BIGINT UNSIGNED`                                   | SÍ            | `NULL`                                          | FK ->`phytosanitary_lookups.id` (Tipo de fitosanitario) |
| `holder`                   | `VARCHAR(255)`                                      | SÍ            | `NULL`                                          | Empresa titular de la autorización                       |
| `active_substances`        | `TEXT`                                              | SÍ            | `NULL`                                          | Materias activas y concentraciones                        |
| `formulation_type`         | `VARCHAR(100)`                                      | SÍ            | `NULL`                                          | Tipo de formulado (EC, SC, WG, SL...)                     |
| `base_unit`                | `ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3')` | NO             | `'L'`                                           | Unidad base oficial de medida                             |
| `is_official`              | `TINYINT(1)`                                        | NO             | `1`                                             | 1 = Procedente de SIEX/MAPA, 0 = Registro propio          |
| `is_active`                | `TINYINT(1)`                                        | NO             | `1`                                             | 1 = Vigente para venta/uso, 0 = Caducado/Baja             |
| `registration_expiry_date` | `DATE`                                              | SÍ            | `NULL`                                          | Fecha de expiración de la autorización                  |
| `created_at`               | `TIMESTAMP`                                         | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                        |
| `updated_at`               | `TIMESTAMP`                                         | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                                   |

```sql
CREATE TABLE `phytosanitary_products` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `country_code` VARCHAR(2) NOT NULL DEFAULT 'es',
  `official_register_number` VARCHAR(50) NOT NULL,
  `commercial_name` VARCHAR(255) NOT NULL,
  `product_type_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `holder` VARCHAR(255) NULL DEFAULT NULL,
  `active_substances` TEXT NULL DEFAULT NULL,
  `formulation_type` VARCHAR(100) NULL DEFAULT NULL,
  `base_unit` ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3') NOT NULL DEFAULT 'L',
  `is_official` TINYINT(1) NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `registration_expiry_date` DATE NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_ps_product_reg_unique` (`country_code`, `official_register_number`),
  KEY `idx_ps_product_search` (`country_code`, `is_active`, `commercial_name`),
  KEY `idx_ps_product_holder` (`country_code`, `holder`),
  KEY `idx_ps_product_type` (`product_type_id`),
  KEY `idx_ps_product_official` (`is_official`),
  CONSTRAINT `fk_ps_product_lookup_type` FOREIGN KEY (`product_type_id`) REFERENCES `phytosanitary_lookups` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 4.3: TABLA `fertilizer_products` (CATÁLOGO DE FERTILIZANTES Y ENMIENDAS)**

**Objetivo:** Almacenar abonos minerales, orgánicos y enmiendas con balance analítico N-P-K para el cuaderno de campo.

| **Campo**        | **Tipo MySQL**                                                                      | **Nulo** | **Default**                                 | **Descripción**                     |
| :--------------------- | :---------------------------------------------------------------------------------------- | :------------- | :------------------------------------------------ | :----------------------------------------- |
| `id`                 | `BIGINT UNSIGNED`                                                                       | NO             | AUTO_INCREMENT                                    | Clave primaria                             |
| `country_code`       | `VARCHAR(2)`                                                                            | NO             | `'es'`                                          | Código ISO de país                       |
| `is_official`        | `TINYINT(1)`                                                                            | NO             | `0`                                             | 1 = Oficial SIEX, 0 = Formulación propia  |
| `siex_code`          | `VARCHAR(50)`                                                                           | SÍ            | `NULL`                                          | Código oficial SIEX si`is_official = 1` |
| `commercial_name`    | `VARCHAR(255)`                                                                          | NO             | -                                                 | Nombre del abono o enmienda                |
| `manufacturer`       | `VARCHAR(255)`                                                                          | SÍ            | `NULL`                                          | Fabricante comercial                       |
| `fertilizer_type`    | `ENUM('MINERAL', 'ORGANIC', 'ORGANOMINERAL', 'AMENDMENT', 'PURIN', 'COMPOST', 'OTHER')` | SÍ            | `NULL`                                          | Tipo de fertilizante                       |
| `physical_state`     | `ENUM('SOLID', 'LIQUID', 'GRANULAR', 'WATER_SOLUBLE')`                                  | SÍ            | `NULL`                                          | Estado de agregación                      |
| `base_unit`          | `ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3')`                                     | NO             | `'KG'`                                          | Unidad base                                |
| `nitrogen_pct`       | `DECIMAL(5, 2)`                                                                         | NO             | `0.00`                                          | % Nitrógeno total (N)                     |
| `phosphorus_pct`     | `DECIMAL(5, 2)`                                                                         | NO             | `0.00`                                          | % Fósforo (P2O5)                          |
| `potassium_pct`      | `DECIMAL(5, 2)`                                                                         | NO             | `0.00`                                          | % Potasio (K2O)                            |
| `organic_matter_pct` | `DECIMAL(5, 2)`                                                                         | NO             | `0.00`                                          | % Materia Orgánica                        |
| `is_active`          | `TINYINT(1)`                                                                            | NO             | `1`                                             | 1 = Activo, 0 = Inactivo                   |
| `created_at`         | `TIMESTAMP`                                                                             | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                         |
| `updated_at`         | `TIMESTAMP`                                                                             | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                    |

```sql
CREATE TABLE `fertilizer_products` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `country_code` VARCHAR(2) NOT NULL DEFAULT 'es',
  `is_official` TINYINT(1) NOT NULL DEFAULT 0,
  `siex_code` VARCHAR(50) NULL DEFAULT NULL,
  `commercial_name` VARCHAR(255) NOT NULL,
  `manufacturer` VARCHAR(255) NULL DEFAULT NULL,
  `fertilizer_type` ENUM('MINERAL', 'ORGANIC', 'ORGANOMINERAL', 'AMENDMENT', 'PURIN', 'COMPOST', 'OTHER') NULL DEFAULT NULL,
  `physical_state` ENUM('SOLID', 'LIQUID', 'GRANULAR', 'WATER_SOLUBLE') NULL DEFAULT NULL,
  `base_unit` ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3') NOT NULL DEFAULT 'KG',
  `nitrogen_pct` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  `phosphorus_pct` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  `potassium_pct` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  `organic_matter_pct` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_fert_siex_code` (`country_code`, `is_official`, `siex_code`),
  KEY `idx_fert_search` (`country_code`, `is_active`, `commercial_name`),
  KEY `idx_fert_type` (`fertilizer_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 4.4: TABLA `general_products` (REPUESTOS, HERRAMIENTAS, COMBUSTIBLES Y EPIS)**

**Objetivo:** Catálogo libre para consumibles, gasóleos, herramientas manuales, repuestos y material de riego.

| **Campo** | **Tipo MySQL**                                                                        | **Nulo** | **Default**                                 | **Descripción**                    |
| :-------------- | :------------------------------------------------------------------------------------------ | :------------- | :------------------------------------------------ | :---------------------------------------- |
| `id`          | `BIGINT UNSIGNED`                                                                         | NO             | AUTO_INCREMENT                                    | Clave primaria                            |
| `category`    | `ENUM('TOOL', 'FUEL', 'SPARE_PART', 'IRRIGATION_MATERIAL', 'PPE', 'CONSUMABLE', 'OTHER')` | NO             | -                                                 | Categoría de insumo                      |
| `code`        | `VARCHAR(50)`                                                                             | SÍ            | `NULL`                                          | Código interno / Referencia de proveedor |
| `name`        | `VARCHAR(255)`                                                                            | NO             | -                                                 | Nombre descriptivo del producto           |
| `brand`       | `VARCHAR(150)`                                                                            | SÍ            | `NULL`                                          | Marca o fabricante                        |
| `base_unit`   | `ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3')`                                       | NO             | `'UD'`                                          | Unidad base de conteo                     |
| `description` | `TEXT`                                                                                    | SÍ            | `NULL`                                          | Especificaciones técnicas                |
| `is_active`   | `TINYINT(1)`                                                                              | NO             | `1`                                             | 1 = Activo, 0 = Descatalogado             |
| `created_at`  | `TIMESTAMP`                                                                               | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                        |
| `updated_at`  | `TIMESTAMP`                                                                               | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                   |

```sql
CREATE TABLE `general_products` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category` ENUM(
    'TOOL',
    'FUEL',
    'SPARE_PART',
    'IRRIGATION_MATERIAL',
    'PPE',
    'CONSUMABLE',
    'OTHER'
  ) NOT NULL,
  `code` VARCHAR(50) NULL DEFAULT NULL,
  `name` VARCHAR(255) NOT NULL,
  `brand` VARCHAR(150) NULL DEFAULT NULL,
  `base_unit` ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3') NOT NULL DEFAULT 'UD',
  `description` TEXT NULL DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_gen_prod_category` (`category`),
  KEY `idx_gen_prod_search` (`category`, `is_active`, `name`),
  KEY `idx_gen_prod_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 4.5: TABLA `treatment_recipes` (PRESCRIPCIONES TÉCNICAS Y RECETAS)**

**Objetivo:** Prescripción técnica de mezclas y caldos fitosanitarios o fertilizantes foliares asociados a tareas agrícolas.

| **Campo**              | **Tipo MySQL** | **Nulo** | **Default**                                 | **Descripción**             |
| :--------------------------- | :------------------- | :------------- | :------------------------------------------------ | :--------------------------------- |
| `id`                       | `BIGINT UNSIGNED`  | NO             | AUTO_INCREMENT                                    | Clave primaria                     |
| `task_id`                  | `BIGINT UNSIGNED`  | NO             | -                                                 | FK ->`tasks.id`                  |
| `crop_type_id`             | `BIGINT UNSIGNED`  | SÍ            | `NULL`                                          | FK ->`crop_types.id`             |
| `phytosanitary_product_id` | `BIGINT UNSIGNED`  | SÍ            | `NULL`                                          | FK ->`phytosanitary_products.id` |
| `fertilizer_product_id`    | `BIGINT UNSIGNED`  | SÍ            | `NULL`                                          | FK ->`fertilizer_products.id`    |
| `pest_id`                  | `BIGINT UNSIGNED`  | SÍ            | `NULL`                                          | FK ->`pests_and_diseases.id`     |
| `action_justification_id`  | `BIGINT UNSIGNED`  | SÍ            | `NULL`                                          | FK ->`phytosanitary_lookups.id`  |
| `treatment_efficacy_id`    | `BIGINT UNSIGNED`  | SÍ            | `NULL`                                          | FK ->`phytosanitary_lookups.id`  |
| `phenological_stage_id`    | `BIGINT UNSIGNED`  | SÍ            | `NULL`                                          | FK ->`phytosanitary_lookups.id`  |
| `dose`                     | `DECIMAL(10, 4)`   | NO             | -                                                 | Dosis prescrita                    |
| `dose_unit`                | `VARCHAR(20)`      | NO             | `'L/ha'`                                        | Unidad (L/ha, kg/ha, % caldo)      |
| `water_volume_per_ha`      | `DECIMAL(10, 2)`   | SÍ            | `NULL`                                          | Volumen estimado de caldo (L/ha)   |
| `withdrawal_period_days`   | `INT UNSIGNED`     | NO             | `0`                                             | Plazo de seguridad en días        |
| `notes`                    | `TEXT`             | SÍ            | `NULL`                                          | Instrucciones de mezcla            |
| `created_at`               | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                 |
| `updated_at`               | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización            |

```sql
CREATE TABLE `treatment_recipes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `task_id` BIGINT UNSIGNED NOT NULL,
  `crop_type_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `phytosanitary_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `fertilizer_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `pest_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `action_justification_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `treatment_efficacy_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `phenological_stage_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `dose` DECIMAL(10, 4) NOT NULL,
  `dose_unit` VARCHAR(20) NOT NULL DEFAULT 'L/ha',
  `water_volume_per_ha` DECIMAL(10, 2) NULL DEFAULT NULL,
  `withdrawal_period_days` INT UNSIGNED NOT NULL DEFAULT 0,
  `notes` TEXT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_recipe_task` (`task_id`),
  KEY `idx_recipe_phytosanitary` (`phytosanitary_product_id`),
  KEY `idx_recipe_fertilizer` (`fertilizer_product_id`),
  KEY `idx_recipe_pest` (`pest_id`),
  CONSTRAINT `fk_recipe_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_recipe_crop` FOREIGN KEY (`crop_type_id`) REFERENCES `crop_types` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_recipe_phytosanitary` FOREIGN KEY (`phytosanitary_product_id`) REFERENCES `phytosanitary_products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_recipe_fertilizer` FOREIGN KEY (`fertilizer_product_id`) REFERENCES `fertilizer_products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_recipe_pest` FOREIGN KEY (`pest_id`) REFERENCES `pests_and_diseases` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_recipe_justification` FOREIGN KEY (`action_justification_id`) REFERENCES `phytosanitary_lookups` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_recipe_efficacy` FOREIGN KEY (`treatment_efficacy_id`) REFERENCES `phytosanitary_lookups` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_recipe_phenology` FOREIGN KEY (`phenological_stage_id`) REFERENCES `phytosanitary_lookups` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

---

## **TAREA 5: STOCKS, ALBARANES Y CONTROL DE MOVIMIENTOS (STOCKS)**

**Descripción General:**
Implementar el modelo transaccional de existencias físicas reales en almacenes, recepción de mercancías mediante albaranes técnicos de proveedor y registro inmutable de movimientos de stock con doble control de envase y cantidad neta.

---

## **SUBTAREA 5.1: TABLA `warehouse_stocks` (EXISTENCIAS REALES EN ALMACÉN)**

**Objetivo:** Almacenar el stock físico real disponible por producto en cada almacén, gestionando envase (`package_type`), capacidad unitaria (`unit_capacity`), envases disponibles (`units_available`) y volumen total neto (`total_stock_net`), con claves foráneas tipadas.

| **Campo**              | **Tipo MySQL**                                                          | **Nulo** | **Default**                                 | **Descripción**                         |
| :--------------------------- | :---------------------------------------------------------------------------- | :------------- | :------------------------------------------------ | :--------------------------------------------- |
| `id`                       | `BIGINT UNSIGNED`                                                           | NO             | AUTO_INCREMENT                                    | Clave primaria                                 |
| `warehouse_id`             | `BIGINT UNSIGNED`                                                           | NO             | -                                                 | FK ->`warehouses.id`                         |
| `product_type`             | `ENUM('PHYTOSANITARY', 'FERTILIZER', 'GENERAL')`                            | NO             | -                                                 | Tipo de catálogo maestro                      |
| `phytosanitary_product_id` | `BIGINT UNSIGNED`                                                           | SÍ            | `NULL`                                          | FK ->`phytosanitary_products.id`             |
| `fertilizer_product_id`    | `BIGINT UNSIGNED`                                                           | SÍ            | `NULL`                                          | FK ->`fertilizer_products.id`                |
| `general_product_id`       | `BIGINT UNSIGNED`                                                           | SÍ            | `NULL`                                          | FK ->`general_products.id`                   |
| `custom_name`              | `VARCHAR(255)`                                                              | SÍ            | `NULL`                                          | Nombre o alias visible en el almacén          |
| `package_type`             | `ENUM('BOTE', 'GARRAFA', 'BIDON', 'SACO', 'IBC', 'CAJA', 'PALLET', 'UNIT')` | NO             | `'GARRAFA'`                                     | Tipo de envase físico                         |
| `package_format`           | `VARCHAR(100)`                                                              | SÍ            | `NULL`                                          | Etiqueta UI informativa (ej: "Garrafa 5L")     |
| `unit_capacity`            | `DECIMAL(10, 4)`                                                            | NO             | `1.0000`                                        | Capacidad neta por envase (ej: 5.0000)         |
| `base_unit`                | `ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3')`                         | NO             | `'L'`                                           | Unidad base de medida                          |
| `units_available`          | `DECIMAL(10, 2)`                                                            | NO             | `0.00`                                          | Envases físicos disponibles (ej: 8.5)         |
| `total_stock_net`          | `DECIMAL(12, 4)`                                                            | NO             | `0.0000`                                        | Stock neto:`units_available * unit_capacity` |
| `batch_number`             | `VARCHAR(100)`                                                              | SÍ            | `NULL`                                          | Número de lote del fabricante                 |
| `expiry_date`              | `DATE`                                                                      | SÍ            | `NULL`                                          | Fecha de caducidad                             |
| `average_unit_cost`        | `DECIMAL(10, 4)`                                                            | NO             | `0.0000`                                        | Coste medio ponderado por envase (€)          |
| `created_at`               | `TIMESTAMP`                                                                 | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                             |
| `updated_at`               | `TIMESTAMP`                                                                 | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                        |

```sql
CREATE TABLE `warehouse_stocks` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `warehouse_id` BIGINT UNSIGNED NOT NULL,
  `product_type` ENUM('PHYTOSANITARY', 'FERTILIZER', 'GENERAL') NOT NULL,
  `phytosanitary_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `fertilizer_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `general_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `custom_name` VARCHAR(255) NULL DEFAULT NULL,
  `package_type` ENUM('BOTE', 'GARRAFA', 'BIDON', 'SACO', 'IBC', 'CAJA', 'PALLET', 'UNIT') NOT NULL DEFAULT 'GARRAFA',
  `package_format` VARCHAR(100) NULL DEFAULT NULL,
  `unit_capacity` DECIMAL(10, 4) NOT NULL DEFAULT 1.0000,
  `base_unit` ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3') NOT NULL DEFAULT 'L',
  `units_available` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_stock_net` DECIMAL(12, 4) NOT NULL DEFAULT 0.0000,
  `batch_number` VARCHAR(100) NULL DEFAULT NULL,
  `expiry_date` DATE NULL DEFAULT NULL,
  `average_unit_cost` DECIMAL(10, 4) NOT NULL DEFAULT 0.0000,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_stock_warehouse_type` (`warehouse_id`, `product_type`),
  KEY `idx_stock_warehouse` (`warehouse_id`),
  KEY `idx_stock_phytosanitary` (`phytosanitary_product_id`),
  KEY `idx_stock_fertilizer` (`fertilizer_product_id`),
  KEY `idx_stock_general` (`general_product_id`),
  KEY `idx_stock_expiry` (`warehouse_id`, `expiry_date`),
  KEY `idx_stock_batch` (`batch_number`),
  CONSTRAINT `fk_stock_warehouse` FOREIGN KEY (`warehouse_id`) REFERENCES `warehouses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_stock_phytosanitary` FOREIGN KEY (`phytosanitary_product_id`) REFERENCES `phytosanitary_products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_stock_fertilizer` FOREIGN KEY (`fertilizer_product_id`) REFERENCES `fertilizer_products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_stock_general` FOREIGN KEY (`general_product_id`) REFERENCES `general_products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 5.2: TABLA `delivery_notes` (ALBARANES TÉCNICOS DE ENTRADA)**

**Objetivo:** Cabecera de albaranes técnicos de aprovisionamiento suministrados por proveedores (rol `PROVIDER` en tabla `subjects`).

| **Campo**          | **Tipo MySQL**                     | **Nulo** | **Default**                                 | **Descripción**                            |
| :----------------------- | :--------------------------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------ |
| `id`                   | `BIGINT UNSIGNED`                      | NO             | AUTO_INCREMENT                                    | Clave primaria                                    |
| `project_id`           | `BIGINT UNSIGNED`                      | NO             | -                                                 | FK ->`projects.id`                              |
| `supplier_id`          | `BIGINT UNSIGNED`                      | NO             | -                                                 | FK ->`subjects.id` (Proveedor con rol PROVIDER) |
| `delivery_note_number` | `VARCHAR(100)`                         | NO             | -                                                 | Número de albarán físico del proveedor         |
| `reception_date`       | `DATE`                                 | NO             | -                                                 | Fecha de recepción en almacén/finca             |
| `billing_date`         | `DATE`                                 | SÍ            | `NULL`                                          | Fecha prevista o real de facturación             |
| `status`               | `ENUM('DRAFT', 'PROCESSED', 'BILLED')` | NO             | `'DRAFT'`                                       | Estado de tramitación                            |
| `total_amount`         | `DECIMAL(12, 2)`                       | NO             | `0.00`                                          | Importe total estimado (€)                       |
| `notes`                | `TEXT`                                 | SÍ            | `NULL`                                          | Observaciones técnicas                           |
| `created_at`           | `TIMESTAMP`                            | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                |
| `updated_at`           | `TIMESTAMP`                            | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                           |

```sql
CREATE TABLE `delivery_notes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `supplier_id` BIGINT UNSIGNED NOT NULL,
  `delivery_note_number` VARCHAR(100) NOT NULL,
  `reception_date` DATE NOT NULL,
  `billing_date` DATE NULL DEFAULT NULL,
  `status` ENUM('DRAFT', 'PROCESSED', 'BILLED') NOT NULL DEFAULT 'DRAFT',
  `total_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `notes` TEXT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_deliv_note_project` (`project_id`),
  KEY `idx_deliv_note_supplier` (`supplier_id`),
  KEY `idx_deliv_note_proj_status` (`project_id`, `status`),
  KEY `idx_deliv_note_proj_date` (`project_id`, `reception_date`),
  KEY `idx_deliv_note_number` (`delivery_note_number`),
  CONSTRAINT `fk_deliv_note_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_deliv_note_supplier` FOREIGN KEY (`supplier_id`) REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 5.3: TABLA `delivery_note_items` (LÍNEAS DE ALBARÁN TÉCNICO)**

**Objetivo:** Desglose de cada producto recepcionado, su destino (Almacén o Depósito/Tanque) y cálculo de stock neto.

| **Campo**              | **Tipo MySQL**                                                          | **Nulo** | **Default**     | **Descripción**                  |
| :--------------------------- | :---------------------------------------------------------------------------- | :------------- | :-------------------- | :-------------------------------------- |
| `id`                       | `BIGINT UNSIGNED`                                                           | NO             | AUTO_INCREMENT        | Clave primaria                          |
| `delivery_note_id`         | `BIGINT UNSIGNED`                                                           | NO             | -                     | FK ->`delivery_notes.id`              |
| `target_type`              | `ENUM('WAREHOUSE', 'TANK')`                                                 | NO             | -                     | Destino de la mercancía                |
| `target_id`                | `BIGINT UNSIGNED`                                                           | NO             | -                     | ID del almacén o tanque                |
| `product_type`             | `ENUM('PHYTOSANITARY', 'FERTILIZER', 'GENERAL')`                            | NO             | -                     | Tipo de producto                        |
| `phytosanitary_product_id` | `BIGINT UNSIGNED`                                                           | SÍ            | `NULL`              | FK ->`phytosanitary_products.id`      |
| `fertilizer_product_id`    | `BIGINT UNSIGNED`                                                           | SÍ            | `NULL`              | FK ->`fertilizer_products.id`         |
| `general_product_id`       | `BIGINT UNSIGNED`                                                           | SÍ            | `NULL`              | FK ->`general_products.id`            |
| `product_name`             | `VARCHAR(255)`                                                              | NO             | -                     | Nombre del producto recepcionado        |
| `package_type`             | `ENUM('BOTE', 'GARRAFA', 'BIDON', 'SACO', 'IBC', 'CAJA', 'PALLET', 'UNIT')` | NO             | `'GARRAFA'`         | Formato de envase                       |
| `package_format`           | `VARCHAR(100)`                                                              | SÍ            | `NULL`              | Etiqueta comercial (ej: "Garrafa 5L")   |
| `unit_capacity`            | `DECIMAL(10, 4)`                                                            | NO             | `1.0000`            | Capacidad por envase                    |
| `base_unit`                | `ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3')`                         | NO             | `'L'`               | Unidad base                             |
| `quantity`                 | `DECIMAL(12, 2)`                                                            | NO             | -                     | Cantidad de envases recepcionados       |
| `total_net_quantity`       | `DECIMAL(12, 4)`                                                            | NO             | -                     | Total neto:`quantity * unit_capacity` |
| `unit_price`               | `DECIMAL(10, 4)`                                                            | SÍ            | `NULL`              | Precio unitario por envase (€)         |
| `subtotal`                 | `DECIMAL(12, 2)`                                                            | SÍ            | `NULL`              | Importe subtotal (€)                   |
| `batch_number`             | `VARCHAR(100)`                                                              | SÍ            | `NULL`              | Lote de trazabilidad                    |
| `expiry_date`              | `DATE`                                                                      | SÍ            | `NULL`              | Fecha de caducidad                      |
| `created_at`               | `TIMESTAMP`                                                                 | NO             | `CURRENT_TIMESTAMP` | Fecha de creación                      |

```sql
CREATE TABLE `delivery_note_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `delivery_note_id` BIGINT UNSIGNED NOT NULL,
  `target_type` ENUM('WAREHOUSE', 'TANK') NOT NULL,
  `target_id` BIGINT UNSIGNED NOT NULL,
  `product_type` ENUM('PHYTOSANITARY', 'FERTILIZER', 'GENERAL') NOT NULL,
  `phytosanitary_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `fertilizer_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `general_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `package_type` ENUM('BOTE', 'GARRAFA', 'BIDON', 'SACO', 'IBC', 'CAJA', 'PALLET', 'UNIT') NOT NULL DEFAULT 'GARRAFA',
  `package_format` VARCHAR(100) NULL DEFAULT NULL,
  `unit_capacity` DECIMAL(10, 4) NOT NULL DEFAULT 1.0000,
  `base_unit` ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3') NOT NULL DEFAULT 'L',
  `quantity` DECIMAL(12, 2) NOT NULL,
  `total_net_quantity` DECIMAL(12, 4) NOT NULL,
  `unit_price` DECIMAL(10, 4) NULL DEFAULT NULL,
  `subtotal` DECIMAL(12, 2) NULL DEFAULT NULL,
  `batch_number` VARCHAR(100) NULL DEFAULT NULL,
  `expiry_date` DATE NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_dni_delivery_note` (`delivery_note_id`),
  KEY `idx_dni_target` (`target_type`, `target_id`),
  KEY `idx_dni_phytosanitary` (`phytosanitary_product_id`),
  KEY `idx_dni_fertilizer` (`fertilizer_product_id`),
  KEY `idx_dni_general` (`general_product_id`),
  KEY `idx_dni_batch` (`batch_number`),
  CONSTRAINT `fk_dni_delivery_note` FOREIGN KEY (`delivery_note_id`) REFERENCES `delivery_notes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_dni_phytosanitary` FOREIGN KEY (`phytosanitary_product_id`) REFERENCES `phytosanitary_products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_dni_fertilizer` FOREIGN KEY (`fertilizer_product_id`) REFERENCES `fertilizer_products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_dni_general` FOREIGN KEY (`general_product_id`) REFERENCES `general_products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 5.4: TABLA `stock_movements` (LIBRO MAYOR DE AUDITORÍA INMUTABLE)**

**Objetivo:** Registro inmutable de cada alteración de existencias en almacenes y depósitos (entradas por albarán, consumos en labores de campo, mermas y regularizaciones).

| **Campo**              | **Tipo MySQL**                                                         | **Nulo** | **Default**     | **Descripción**                     |
| :--------------------------- | :--------------------------------------------------------------------------- | :------------- | :-------------------- | :----------------------------------------- |
| `id`                       | `BIGINT UNSIGNED`                                                          | NO             | AUTO_INCREMENT        | Clave primaria                             |
| `project_id`               | `BIGINT UNSIGNED`                                                          | NO             | -                     | FK ->`projects.id`                       |
| `target_type`              | `ENUM('WAREHOUSE', 'TANK')`                                                | NO             | -                     | Destino del movimiento                     |
| `target_id`                | `BIGINT UNSIGNED`                                                          | NO             | -                     | ID del almacén o tanque                   |
| `phytosanitary_product_id` | `BIGINT UNSIGNED`                                                          | SÍ            | `NULL`              | FK ->`phytosanitary_products.id`         |
| `fertilizer_product_id`    | `BIGINT UNSIGNED`                                                          | SÍ            | `NULL`              | FK ->`fertilizer_products.id`            |
| `general_product_id`       | `BIGINT UNSIGNED`                                                          | SÍ            | `NULL`              | FK ->`general_products.id`               |
| `product_name`             | `VARCHAR(255)`                                                             | NO             | -                     | Nombre del producto                        |
| `movement_type`            | `ENUM('IN_DELIVERY', 'OUT_TASK', 'OUT_MANUAL', 'ADJUSTMENT')`              | NO             | -                     | Tipo de movimiento                         |
| `quantity`                 | `DECIMAL(12, 4)`                                                           | NO             | -                     | Cantidad alterada en unidad base (+/-)     |
| `unit_measure`             | `ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3')`                        | NO             | -                     | Unidad base                                |
| `previous_stock`           | `DECIMAL(12, 4)`                                                           | SÍ            | `NULL`              | Stock neto previo al movimiento            |
| `resulting_stock`          | `DECIMAL(12, 4)`                                                           | SÍ            | `NULL`              | Stock neto resultante tras el movimiento   |
| `origin_type`              | `ENUM('DELIVERY_NOTE', 'TASK_LOG', 'MANUAL_OPERATION', 'INVENTORY_AUDIT')` | NO             | -                     | Origen funcional                           |
| `origin_id`                | `BIGINT UNSIGNED`                                                          | SÍ            | `NULL`              | ID del documento origen                    |
| `user_id`                  | `BIGINT UNSIGNED`                                                          | NO             | -                     | FK ->`users.id` (Responsable del apunte) |
| `reason`                   | `TEXT`                                                                     | SÍ            | `NULL`              | Justificación del ajuste                  |
| `is_validated`             | `TINYINT(1)`                                                               | NO             | `1`                 | 1 = Validado, 0 = Pendiente de aprobación |
| `validated_by_user_id`     | `BIGINT UNSIGNED`                                                          | SÍ            | `NULL`              | FK ->`users.id` (Usuario que aprobó)    |
| `created_at`               | `TIMESTAMP`                                                                | NO             | `CURRENT_TIMESTAMP` | Fecha inmutable de auditoría              |

```sql
CREATE TABLE `stock_movements` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `target_type` ENUM('WAREHOUSE', 'TANK') NOT NULL,
  `target_id` BIGINT UNSIGNED NOT NULL,
  `phytosanitary_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `fertilizer_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `general_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `movement_type` ENUM('IN_DELIVERY', 'OUT_TASK', 'OUT_MANUAL', 'ADJUSTMENT') NOT NULL,
  `quantity` DECIMAL(12, 4) NOT NULL,
  `unit_measure` ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3') NOT NULL,
  `previous_stock` DECIMAL(12, 4) NULL DEFAULT NULL,
  `resulting_stock` DECIMAL(12, 4) NULL DEFAULT NULL,
  `origin_type` ENUM('DELIVERY_NOTE', 'TASK_LOG', 'MANUAL_OPERATION', 'INVENTORY_AUDIT') NOT NULL,
  `origin_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `reason` TEXT NULL DEFAULT NULL,
  `is_validated` TINYINT(1) NOT NULL DEFAULT 1,
  `validated_by_user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_mov_target` (`project_id`, `target_type`, `target_id`),
  KEY `idx_mov_phytosanitary` (`phytosanitary_product_id`),
  KEY `idx_mov_fertilizer` (`fertilizer_product_id`),
  KEY `idx_mov_general` (`general_product_id`),
  KEY `idx_mov_origin` (`origin_type`, `origin_id`),
  KEY `idx_mov_date` (`created_at`),
  KEY `idx_mov_user` (`user_id`),
  CONSTRAINT `fk_mov_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_mov_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_mov_validator` FOREIGN KEY (`validated_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_mov_phytosanitary` FOREIGN KEY (`phytosanitary_product_id`) REFERENCES `phytosanitary_products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_mov_fertilizer` FOREIGN KEY (`fertilizer_product_id`) REFERENCES `fertilizer_products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_mov_general` FOREIGN KEY (`general_product_id`) REFERENCES `general_products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

---

## **TAREA 6: IMPORTACIÓN DE FITOSANITARIOS, MAPEO CSV Y CÓDIGO LARAVEL**

**Descripción General:**
Implementar el subsistema de sincronización automática periódica con el FEGA/SIEX para descargar, descomprimir, transformar de `Windows-1252` a `UTF-8` e insertar en lotes atómicos (`UPSERT`) los catálogos oficiales del Ministerio de Agricultura.

---

## **SUBTAREA 6.1: MAPEO EXHAUSTIVO DE FICHEROS CSV Y REGLAS DE TRANSFORMACIÓN**

**Objetivo:** Definir la correspondencia exacta entre las columnas reales de los CSVs oficiales del repositorio FEGA/SIEX y las tablas maestras de base de datos.

| **Tabla Destino**    | **Fichero CSV Origen (SIEX)**                             | **Columnas Reales del CSV**                                                                                                                                                                           | **Mapeo / Transformación**                                                                                                                                                                                    |
| :------------------------- | :-------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `phytosanitary_lookups`  | `Tipo de producto fitosanitario.csv`                          | `"Código SIEX"`, `"Tipo de producto fitosanitario"`, `"Fecha de baja"`                                                                                                                               | `lookup_type = 'PRODUCT_TYPE'`, `lookup_code = "Código SIEX"`, `description = "Tipo de producto..."`, `is_active = (Fecha de baja IS NULL)`                                                                 |
| `phytosanitary_lookups`  | `Justificación de la actuación.csv`                         | `"Código SIEX"`, `"Justificación de la actuación"`, `"Fecha de baja"`                                                                                                                              | `lookup_type = 'ACTION_JUSTIFICATION'`, `lookup_code = "Código SIEX"`, `description = "Justificación..."`                                                                                                    |
| `phytosanitary_lookups`  | `Eficacia del tratamiento.csv`                                | `"Código SIEX"`, `"Eficacia del tratamiento"`, `"Fecha de baja"`                                                                                                                                     | `lookup_type = 'TREATMENT_EFFICACY'`, `lookup_code = "Código SIEX"`, `description = "Eficacia..."`                                                                                                            |
| `phytosanitary_lookups`  | `Tipo de medida fitosanitaria.csv`                            | `"Código SIEX"`, `"Tipo de medida fitosanitaria"`, `"Fecha de baja"`                                                                                                                                 | `lookup_type = 'MEASURE_TYPE'`, `lookup_code = "Código SIEX"`, `description = "Tipo de medida..."`                                                                                                            |
| `phytosanitary_lookups`  | `Estado fenológico.csv`                                      | `"Código SIEX"`, `"Estadio bibliografía"`, `"Estado fenológico"`, `"Fecha de baja"`                                                                                                              | `lookup_type = 'PHENOLOGICAL_STAGE'`, `lookup_code = "Código SIEX"`, `description = "Estado fenológico"`                                                                                                     |
| `phytosanitary_lookups`  | `Medida preventiva - cultural.csv`                            | `"Código SIEX"`, `"Medida"`, `"Observaciones"`, `"Fecha de baja"`                                                                                                                                  | `lookup_type = 'PREVENTIVE_MEASURE'`, `lookup_code = "Código SIEX"`, `description = "Medida"`                                                                                                                 |
| `phytosanitary_lookups`  | `Reguladores de crecimiento, rodenticidas y otros.csv`        | `"Código SIEX"`, `"Categoría"`, `"Fecha de baja"`                                                                                                                                                   | `lookup_type = 'AUXILIARY_TYPE'`, `lookup_code = "Código SIEX"`, `description = "Categoría"`                                                                                                                 |
| `pests_and_diseases`     | `Enfermedades.csv`                                            | `"Código SIEX"`, `"Código"`, `"Categoría"`, `"Nombre científico"`, `"EPPO cd"`, `"Fecha de baja"`                                                                                           | `pest_type = 'DISEASE'`, `code = "Código SIEX"`, `scientific_name = "Nombre científico"`, `common_name = "Categoría"`, `eppo_code = "EPPO cd"`                                                          |
| `pests_and_diseases`     | `Artrópodos y gasterópodos.csv`                             | `"Código SIEX"`, `"Código"`, `"Categoría"`, `"Nombre científico"`, `"EPPO cd"`, `"Fecha de baja"`                                                                                           | `pest_type = 'ARTHROPOD'`, `code = "Código SIEX"`, `scientific_name = "Nombre científico"`, `common_name = "Categoría"`, `eppo_code = "EPPO cd"`                                                        |
| `pests_and_diseases`     | `Malas hierbas.csv`                                           | `"Código SIEX"`, `"Código"`, `"Categoría"`, `"Nombre científico"`, `"EPPO cd"`, `"Fecha de baja"`                                                                                           | `pest_type = 'WEED'`, `code = "Código SIEX"`, `scientific_name = "Nombre científico"`, `common_name = "Categoría"`, `eppo_code = "EPPO cd"`                                                             |
| `phytosanitary_products` | `Autorizaciones excepcionales del producto fitosanitario.csv` | `"Código SIEX"`, `"Sustancia activa o formulado"`, `"Producto comercial"`, `"Fecha de baja"`                                                                                                       | `is_official = 1`, `official_register_number = "EXC-{Código SIEX}"`, `commercial_name = "Producto comercial"`, `active_substances = "Sustancia..."`, `base_unit = 'L'`                                    |
| `fertilizer_products`    | `Detalle material fertilizante.csv`                           | `"Código SIEX"`, `"Nombre producto"`, `"Fabricante"`, `"Tipo material..."`, `"N_% TOTAL"`, `"P2O5 % total"`, `"K2O % total"`, `"% Corg"`, `"Estado de agregación"`, `"Fecha de baja"` | `is_official = 1`, `siex_code = "Código SIEX"`, `commercial_name = "Nombre producto"`, `manufacturer = "Fabricante"`, `fertilizer_type = "MINERAL"`, `nitrogen_pct = "N_% TOTAL"`, `base_unit = 'KG'` |

---

## **SUBTAREA 6.2: COMANDO DE CONSOLA ARTISAN Y SCHEDULER EN LARAVEL**

**Objetivo:** Crear el comando de consola que orquesta la ejecución semanal.

```php
<?php

namespace App\Console\Commands;

use App\Services\Siex\SiexPhytosanitarySyncService;
use Illuminate\Console\Command;

class SyncSiexPhytosanitaryCommand extends Command
{
    protected $signature = 'siex:sync-phytosanitary 
                            {--path= : Ruta al archivo ZIP local (opcional)}
                            {--country=es : Código de país de los catálogos a sincronizar}';
  
    protected $description = 'Descarga y sincroniza los catálogos oficiales de fitosanitarios y fertilizantes de SIEX/MAPA en la BD';

    public function handle(SiexPhytosanitarySyncService $syncService): int
    {
        $country = $this->option('country') ?: 'es';
        $localPath = $this->option('path');

        $this->info("Iniciando sincronización de catálogos SIEX para país [{$country}]...");

        $result = $syncService->sync(
            localZipPath: $localPath,
            countryCode: $country,
            onProgress: fn(string $msg) => $this->line("  → {$msg}")
        );

        if ($result['success']) {
            $this->info("✓ Sincronización completada con éxito en {$result['elapsed_seconds']}s.");
            return self::SUCCESS;
        }

        $this->error("✗ Error en la sincronización: {$result['error']}");
        return self::FAILURE;
    }
}
```

*Programación en `app/Console/Kernel.php`:*

```php
$schedule->command('siex:sync-phytosanitary --country=es')
    ->weeklyOn(0, '03:00') // Domingos a las 03:00 AM
    ->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/siex_sync.log'));
```

---

## **SUBTAREA 6.3: SERVICIO DE SINCRONIZACIÓN (`SiexPhytosanitarySyncService.php`)**

**Objetivo:** Implementar la lógica completa de streaming, extracción individual en memoria, conversión de codificación Windows-1252 a UTF-8 y upsert en chunks atómicos.

```php
<?php

namespace App\Services\Siex;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use ZipArchive;
use Exception;

class SiexPhytosanitarySyncService
{
    private const SIEX_ZIP_URL = 'https://www11.fega.es/bdcsixwsp/catalogos/zip/?extension=CSV';
    private const CHUNK_SIZE = 500;

    /**
     * Orquesta la descarga, extracción y volcado a las tablas maestras.
     */
    public function sync(?string $localZipPath = null, string $countryCode = 'es', ?callable $onProgress = null): array
    {
        $startTime = microtime(true);
        $tempZipPath = $localZipPath ?: storage_path('app/siex/temp_siex_' . uniqid() . '.zip');

        try {
            if (!$localZipPath) {
                @mkdir(dirname($tempZipPath), 0755, true);

                // 1. Descarga del ZIP oficial mediante stream
                $onProgress && $onProgress('Descargando ZIP oficial desde FEGA/SIEX...');
                $response = Http::timeout(120)->withOptions(['sink' => $tempZipPath])->get(self::SIEX_ZIP_URL);

                if (!$response->successful() || !file_exists($tempZipPath)) {
                    throw new Exception("Error al descargar el archivo ZIP de SIEX (HTTP {$response->status()})");
                }
            }

            $zip = new ZipArchive();
            if ($zip->open($tempZipPath) !== true) {
                throw new Exception("El archivo no es un archivo ZIP válido.");
            }

            // 2. Transacción de actualización atómica
            DB::transaction(function () use ($zip, $countryCode, $onProgress) {
                // A. Sincronizar phytosanitary_lookups
                $onProgress && $onProgress('Actualizando tabla phytosanitary_lookups (Enums y listas cortas)...');
                $this->syncLookups($zip, $countryCode);

                // B. Sincronizar pests_and_diseases
                $onProgress && $onProgress('Actualizando tabla pests_and_diseases (Hongos, Plagas, Malezas)...');
                $this->syncPestsAndDiseases($zip, $countryCode);

                // C. Sincronizar phytosanitary_products
                $onProgress && $onProgress('Actualizando tabla phytosanitary_products (Formulados y Registros)...');
                $this->syncPhytosanitaryProducts($zip, $countryCode);

                // D. Sincronizar fertilizer_products (Oficiales SIEX)
                $onProgress && $onProgress('Actualizando fertilizantes oficiales en fertilizer_products...');
                $this->syncFertilizers($zip, $countryCode);
            });

            $zip->close();
            if (!$localZipPath) {
                @unlink($tempZipPath);
            }

            return [
                'success' => true,
                'elapsed_seconds' => round(microtime(true) - $startTime, 2)
            ];

        } catch (Exception $e) {
            if (!$localZipPath && file_exists($tempZipPath)) {
                @unlink($tempZipPath);
            }
            Log::error("Error en sincronización SIEX: {$e->getMessage()}", ['exception' => $e]);
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    // =========================================================================
    // 1. SINCRONIZACIÓN DE phytosanitary_lookups
    // =========================================================================
    private function syncLookups(ZipArchive $zip, string $countryCode): void
    {
        $lookupsMap = [
            'Tipo de producto fitosanitario.csv' => [
                'type' => 'PRODUCT_TYPE',
                'code_col' => 'Código SIEX',
                'name_col' => 'Tipo de producto fitosanitario'
            ],
            'Justificación de la actuación.csv' => [
                'type' => 'ACTION_JUSTIFICATION',
                'code_col' => 'Código SIEX',
                'name_col' => 'Justificación de la actuación'
            ],
            'Eficacia del tratamiento.csv' => [
                'type' => 'TREATMENT_EFFICACY',
                'code_col' => 'Código SIEX',
                'name_col' => 'Eficacia del tratamiento'
            ],
            'Tipo de medida fitosanitaria.csv' => [
                'type' => 'MEASURE_TYPE',
                'code_col' => 'Código SIEX',
                'name_col' => 'Tipo de medida fitosanitaria'
            ],
            'Estado fenológico.csv' => [
                'type' => 'PHENOLOGICAL_STAGE',
                'code_col' => 'Código SIEX',
                'name_col' => 'Estado fenológico'
            ],
            'Medida preventiva - cultural.csv' => [
                'type' => 'PREVENTIVE_MEASURE',
                'code_col' => 'Código SIEX',
                'name_col' => 'Medida'
            ],
            'Reguladores de crecimiento, rodenticidas y otros.csv' => [
                'type' => 'AUXILIARY_TYPE',
                'code_col' => 'Código SIEX',
                'name_col' => 'Categoría'
            ]
        ];

        $now = now();

        foreach ($lookupsMap as $csvFilename => $config) {
            $stream = $zip->getStream($csvFilename);
            if (!$stream) continue;

            $rows = $this->readCsvStream($stream);
            $batch = [];

            foreach ($rows as $row) {
                $code = trim($row[$config['code_col']] ?? '');
                $name = trim($row[$config['name_col']] ?? '');
                if ($code === '' || $name === '') continue;

                $isDischarged = !empty($row['Fecha de baja']);

                $batch[] = [
                    'country_code' => $countryCode,
                    'lookup_type' => $config['type'],
                    'lookup_code' => $code,
                    'description' => $name,
                    'is_active' => $isDischarged ? 0 : 1,
                    'created_at' => $now,
                ];

                if (count($batch) >= self::CHUNK_SIZE) {
                    DB::table('phytosanitary_lookups')->upsert(
                        $batch,
                        ['country_code', 'lookup_type', 'lookup_code'],
                        ['description', 'is_active']
                    );
                    $batch = [];
                }
            }

            if (!empty($batch)) {
                DB::table('phytosanitary_lookups')->upsert(
                    $batch,
                    ['country_code', 'lookup_type', 'lookup_code'],
                    ['description', 'is_active']
                );
            }

            fclose($stream);
        }
    }

    // =========================================================================
    // 2. SINCRONIZACIÓN DE pests_and_diseases
    // =========================================================================
    private function syncPestsAndDiseases(ZipArchive $zip, string $countryCode): void
    {
        $pestsMap = [
            'Enfermedades.csv' => 'DISEASE',
            'Artrópodos y gasterópodos.csv' => 'ARTHROPOD',
            'Malas hierbas.csv' => 'WEED',
        ];

        $now = now();

        foreach ($pestsMap as $csvFilename => $category) {
            $stream = $zip->getStream($csvFilename);
            if (!$stream) continue;

            $rows = $this->readCsvStream($stream);
            $batch = [];

            foreach ($rows as $row) {
                $code = trim($row['Código SIEX'] ?? $row['Código'] ?? '');
                $scientificName = trim($row['Nombre científico'] ?? '');
                $commonName = trim($row['Categoría'] ?? '');

                if ($code === '' || ($scientificName === '' && $commonName === '')) continue;

                $isDischarged = !empty($row['Fecha de baja']);

                $batch[] = [
                    'country_code' => $countryCode,
                    'pest_type' => $category,
                    'code' => $code,
                    'scientific_name' => $scientificName ?: $commonName,
                    'common_name' => $commonName ?: $scientificName,
                    'eppo_code' => !empty($row['EPPO cd']) ? trim($row['EPPO cd']) : null,
                    'is_quarantine' => 0,
                    'is_active' => $isDischarged ? 0 : 1,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];

                if (count($batch) >= self::CHUNK_SIZE) {
                    DB::table('pests_and_diseases')->upsert(
                        $batch,
                        ['country_code', 'pest_type', 'scientific_name'],
                        ['eppo_code', 'common_name', 'code', 'is_active', 'updated_at']
                    );
                    $batch = [];
                }
            }

            if (!empty($batch)) {
                DB::table('pests_and_diseases')->upsert(
                    $batch,
                    ['country_code', 'pest_type', 'scientific_name'],
                    ['eppo_code', 'common_name', 'code', 'is_active', 'updated_at']
                );
            }

            fclose($stream);
        }
    }

    // =========================================================================
    // 3. SINCRONIZACIÓN DE phytosanitary_products
    // =========================================================================
    private function syncPhytosanitaryProducts(ZipArchive $zip, string $countryCode): void
    {
        $now = now();

        $stream = $zip->getStream('Autorizaciones excepcionales del producto fitosanitario.csv');
        if ($stream) {
            $rows = $this->readCsvStream($stream);
            $batch = [];

            foreach ($rows as $row) {
                $code = trim($row['Código SIEX'] ?? '');
                $commercialName = trim($row['Producto comercial'] ?? '');
                $activeSubstance = trim($row['Sustancia activa o formulado'] ?? '');

                if ($code === '' || $commercialName === '') continue;

                $regNumber = 'EXC-' . str_pad($code, 5, '0', STR_PAD_LEFT);
                $isDischarged = !empty($row['Fecha de baja']);

                $batch[] = [
                    'country_code' => $countryCode,
                    'official_register_number' => $regNumber,
                    'commercial_name' => $commercialName,
                    'holder' => 'Autorización Excepcional MAPA',
                    'active_substances' => $activeSubstance,
                    'formulation_type' => 'N/A',
                    'base_unit' => 'L',
                    'is_official' => 1,
                    'is_active' => $isDischarged ? 0 : 1,
                    'registration_expiry_date' => null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];

                if (count($batch) >= self::CHUNK_SIZE) {
                    DB::table('phytosanitary_products')->upsert(
                        $batch,
                        ['country_code', 'official_register_number'],
                        ['commercial_name', 'active_substances', 'is_active', 'updated_at']
                    );
                    $batch = [];
                }
            }

            if (!empty($batch)) {
                DB::table('phytosanitary_products')->upsert(
                    $batch,
                    ['country_code', 'official_register_number'],
                    ['commercial_name', 'active_substances', 'is_active', 'updated_at']
                );
            }

            fclose($stream);
        }
    }

    // =========================================================================
    // 4. SINCRONIZACIÓN DE fertilizer_products (OFICIALES SIEX)
    // =========================================================================
    private function syncFertilizers(ZipArchive $zip, string $countryCode): void
    {
        $stream = $zip->getStream('Detalle material fertilizante.csv');
        if (!$stream) return;

        $rows = $this->readCsvStream($stream);
        $now = now();
        $batch = [];

        foreach ($rows as $row) {
            $siexCode = trim($row['Código SIEX'] ?? '');
            $commercialName = trim($row['Nombre producto'] ?? '');
            if ($siexCode === '' || $commercialName === '') continue;

            $manufacturer = trim($row['Fabricante'] ?? 'Fabricante Oficial');
            $fertType = trim($row['Tipo material fertilizantes según lista SIEX'] ?? 'MINERAL');
            $isDischarged = !empty($row['Fecha de baja']);

            $batch[] = [
                'country_code' => $countryCode,
                'is_official' => 1,
                'siex_code' => $siexCode,
                'commercial_name' => $commercialName,
                'manufacturer' => $manufacturer,
                'fertilizer_type' => 'MINERAL',
                'physical_state' => 'SOLID',
                'base_unit' => 'KG',
                'nitrogen_pct' => 0.00,
                'phosphorus_pct' => 0.00,
                'potassium_pct' => 0.00,
                'organic_matter_pct' => 0.00,
                'is_active' => $isDischarged ? 0 : 1,
                'created_at' => $now,
                'updated_at' => $now,
            ];

            if (count($batch) >= self::CHUNK_SIZE) {
                DB::table('fertilizer_products')->upsert(
                    $batch,
                    ['country_code', 'is_official', 'siex_code'],
                    ['commercial_name', 'manufacturer', 'fertilizer_type', 'is_active', 'updated_at']
                );
                $batch = [];
            }
        }

        if (!empty($batch)) {
            DB::table('fertilizer_products')->upsert(
                $batch,
                ['country_code', 'is_official', 'siex_code'],
                ['commercial_name', 'manufacturer', 'fertilizer_type', 'is_active', 'updated_at']
            );
        }

        fclose($stream);
    }

    // =========================================================================
    // UTILIDAD DE LECTURA DE STREAM CSV (Windows-1252 → UTF-8)
    // =========================================================================
    private function readCsvStream($stream): array
    {
        $rows = [];
        $header = null;

        while (($rawLine = fgets($stream)) !== false) {
            $utf8Line = mb_convert_encoding($rawLine, 'UTF-8', 'Windows-1252');
            $data = str_getcsv($utf8Line, ';', '"');

            if ($header === null) {
                $header = array_map('trim', $data);
                continue;
            }

            if (count($data) === count($header)) {
                $rows[] = array_combine($header, $data);
            }
        }

        return $rows;
    }
}
```
