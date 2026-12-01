## **TAREA: ACTUALIZACIÓN DE TABLAS MAESTRAS (`tasks`, `assets`, `project_asset_tasks`, `layer_parcel_crop_irrigations`), NUEVO MODELO `task_logs*` Y ENDPOINTS ASOCIADOS**

**Descripción General:**
Actualizar el esquema de base de datos y los endpoints de `api_2026` conforme a `database_schema.dbml` para dar soporte completo al catálogo de tareas multi-país, la clasificación y capacidad de activos, el reparto de sectores de riego sobre parcelas de cultivo y las tablas base de imputación en campo:

1. `tasks`: añadir `is_fillings` y cambiar la unicidad de `code` a `(country_code, code)`.
2. `assets`: añadir `category` (`VEHICLE`, `IMPLEMENT`, `OTHER`) y `capacity_liters`.
3. `project_asset_tasks`: nueva tabla pivote para vincular activos a tareas dentro de cada proyecto.
4. `layer_parcel_crop_irrigations`: nueva tabla pivote para persistir el solape geométrico precalculado entre sectores de riego y parcelas de cultivo.
5. `task_logs`, `task_log_plots`, `task_log_treatments`, `task_log_treatment_products`: nuevas tablas transaccionales de imputación de tareas y tratamientos en campo.

---

## **SUBTAREA 1: MIGRACIONES DE BASE DE DATOS — TABLAS MAESTRAS**

### **1.1. Modificar tabla `tasks`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Por un lado, las tareas de carga/llenado de remolques y portes (`is_fillings`) necesitan un bucle específico en la App móvil donde el operario reparte porcentajes por cuadrilla y parcela; `split_by_plots` no cubre ese comportamiento. Por otro lado, el catálogo maestro tiene códigos repetidos entre países (por ejemplo `101` en España `es` y `101` en Portugal `pt`), y un índice único simple sobre `code` bloquea la inserción multi-país.
- **¿Para qué?** Diferenciar explícitamente el flujo de llenado (`is_fillings = 1`) del flujo estándar (`0`) en CRM, Backend y App, y garantizar la unicidad por país mediante `UNIQUE (country_code, code)`.

| **Campo / Índice** | **Cambio** | **Definición MySQL**       | **Descripción**                                             |
| :------------------------ | :--------------- | :-------------------------------- | :----------------------------------------------------------------- |
| `is_fillings`           | Añadir          | `TINYINT(1) NOT NULL DEFAULT 0` | `1` = Bucle de llenado/portes con `%`; `0` = Flujo estándar |
| `idx_task_code`         | Eliminar         | Índice único simple en `code` | Sustituido por unicidad compuesta por país                        |
| `idx_task_country_code` | Añadir          | `UNIQUE (country_code, code)`   | Permite mismos códigos en `es` y `pt`                         |

```sql
ALTER TABLE `tasks`
  DROP INDEX `tasks_code_unique`,
  ADD COLUMN `is_fillings` TINYINT(1) NOT NULL DEFAULT 0 AFTER `split_by_plots`,
  ADD UNIQUE KEY `idx_task_country_code` (`country_code`, `code`);
```

*(Nota: ajustar el nombre del índice único antiguo en `DROP INDEX` según el generado en la migración original de `tasks`).*

---

### **1.2. Modificar tabla `assets`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Hasta ahora `assets` no distingue si una máquina es un vehículo tractor/camión o un apero/cuba acoplable, ni almacena la capacidad de la cuba. En los diseños de `Aplicar tratamiento` (`G5`), al seleccionar el apero (`Seleccionar Apero`), la App muestra automáticamente la `Capacidad del tanque` como dato informativo para calcular `Número de tanques` y `Cantidad del último tanque`.
- **¿Para qué?** Filtrar correctamente en los selectores de **Vehículo** (`VEHICLE`) y **Apero** (`IMPLEMENT`), y disponer de `capacity_liters` directamente desde el maestro de activos para los cálculos de caldo en recetas y tratamientos.

| **Campo / Índice** | **Cambio** | **Definición MySQL**                                          | **Descripción**                                                               |
| :------------------------ | :--------------- | :------------------------------------------------------------------- | :----------------------------------------------------------------------------------- |
| `category`              | Añadir          | `ENUM('VEHICLE', 'IMPLEMENT', 'OTHER') NOT NULL DEFAULT 'VEHICLE'` | Distingue vehículo autopropulsado, apero/cuba/remolque u otro                       |
| `capacity_liters`       | Añadir          | `DECIMAL(10, 2) NULL DEFAULT NULL`                                 | Capacidad en litros (obligatoria funcionalmente en cubas/atomizadores `IMPLEMENT`) |
| `idx_asset_category`    | Añadir          | `KEY (category)`                                                   | Índice para filtrado por categoría                                                 |

```sql
ALTER TABLE `assets`
  ADD COLUMN `category` ENUM('VEHICLE', 'IMPLEMENT', 'OTHER') NOT NULL DEFAULT 'VEHICLE' AFTER `nature`,
  ADD COLUMN `capacity_liters` DECIMAL(10, 2) NULL DEFAULT NULL AFTER `category`,
  ADD KEY `idx_asset_category` (`category`);
```

---

### **1.3. Nueva tabla `project_asset_tasks`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Un mismo tractor o apero puede estar asignado a un proyecto pero solo tener sentido operativo en determinadas tareas (por ejemplo, una desbrozadora solo para tareas de desbroce, o un atomizador solo para tratamientos). Mostrar todo el parque móvil del proyecto en cada tarea genera errores de imputación en campo.
- **¿Para qué?** Acotar qué tareas puede realizar cada activo dentro de un proyecto (`project_assets` ↔ `tasks`) para que tanto el CRM como la App filtren dinámicamente los desplegables de vehículo y apero según la tarea seleccionada.

| **Tabla**         | **Campo**      | **Tipo MySQL** | **Nulo** | **Default** | **Descripción**                             |
| :---------------------- | :------------------- | :------------------- | :------------- | :---------------- | :------------------------------------------------- |
| `project_asset_tasks` | `project_asset_id` | `BIGINT UNSIGNED`  | NO             | —                | FK a `project_assets.id` (`ON DELETE CASCADE`) |
| `project_asset_tasks` | `task_id`          | `BIGINT UNSIGNED`  | NO             | —                | FK a `tasks.id` (`ON DELETE CASCADE`)          |

```sql
CREATE TABLE `project_asset_tasks` (
  `project_asset_id` BIGINT UNSIGNED NOT NULL,
  `task_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`project_asset_id`, `task_id`),
  KEY `idx_pat_task` (`task_id`),
  CONSTRAINT `fk_pat_project_asset` FOREIGN KEY (`project_asset_id`) REFERENCES `project_assets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_pat_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

### **1.4. Nueva tabla `layer_parcel_crop_irrigations`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Los sectores de riego (`layer_parcel_irrigations`) y las parcelas de cultivo (`layer_parcel_crops`) son capas geográficas independientes que pueden solaparse parcialmente. Para imputar el coste del agua, abonos líquidos y horas de riego por parcela de cultivo en el CRM, hace falta conocer el área exacta y el porcentaje de intersección entre cada sector de riego y cada parcela de cultivo.
- **¿Para qué?** Persistir el reparto precalculado (`overlap_area_ha` y `percentage`) en una tabla pivote M:N análoga a `layer_parcel_irrigation_sigpac_plots`, evitando recalcular geometrías en cada consulta analítica.

| **Tabla**                   | **Campo**                | **Tipo MySQL** | **Nulo** | **Default** | **Descripción**                                       |
| :-------------------------------- | :----------------------------- | :------------------- | :------------- | :---------------- | :----------------------------------------------------------- |
| `layer_parcel_crop_irrigations` | `layer_parcel_crop_id`       | `BIGINT UNSIGNED`  | NO             | —                | FK a `layer_parcel_crops.id` (`ON DELETE CASCADE`)       |
| `layer_parcel_crop_irrigations` | `layer_parcel_irrigation_id` | `BIGINT UNSIGNED`  | NO             | —                | FK a `layer_parcel_irrigations.id` (`ON DELETE CASCADE`) |
| `layer_parcel_crop_irrigations` | `overlap_area_ha`            | `DECIMAL(10, 4)`   | NO             | —                | Superficie de intersección geométrica (ha)                 |
| `layer_parcel_crop_irrigations` | `percentage`                 | `DECIMAL(5, 2)`    | NO             | —                | Porcentaje de reparto del sector sobre el cultivo (%)        |

```sql
CREATE TABLE `layer_parcel_crop_irrigations` (
  `layer_parcel_crop_id` BIGINT UNSIGNED NOT NULL,
  `layer_parcel_irrigation_id` BIGINT UNSIGNED NOT NULL,
  `overlap_area_ha` DECIMAL(10, 4) NOT NULL,
  `percentage` DECIMAL(5, 2) NOT NULL,
  PRIMARY KEY (`layer_parcel_crop_id`, `layer_parcel_irrigation_id`),
  KEY `idx_lpci_irrigation` (`layer_parcel_irrigation_id`),
  CONSTRAINT `fk_lpci_crop` FOREIGN KEY (`layer_parcel_crop_id`) REFERENCES `layer_parcel_crops` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_lpci_irrigation` FOREIGN KEY (`layer_parcel_irrigation_id`) REFERENCES `layer_parcel_irrigations` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 2: MIGRACIONES DE BASE DE DATOS — IMPUTACIÓN DE TAREAS (`task_logs*`)**

**Descripción y Motivación:**
Esta subtarea introduce el modelo transaccional completo para registrar el trabajo diario realizado en campo (horas, maquinaria, combustible, reparto por parcelas/cuadrillas y aplicación de tratamientos fitosanitarios). Su objetivo es unificar en un único esquema MySQL las cuatro piezas de datos que alimentan tanto la operativa offline de `agrogenil-app` (`client_uuid` + `row_version`) como el control de costes, stock y validación administrativa en `laborebox-crm`.

### **2.1. Nueva tabla `task_logs`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El módulo de partes diarios en campo necesita una cabecera única capaz de registrar todas las variantes configurables desde `tasks` (estándar, maquinaria, combustible, horas/unidades medidas, campañas futuras e improductivas), soportando sincronización offline (`client_uuid`), bloqueo optimista (`row_version`) y flujo de validación (`DRAFT` → `PENDING_VALIDATION` → `VALIDATED` / `REJECTED`).
- **¿Para qué?** Centralizar en `task_logs` cada imputación diaria de trabajador/campaña/tarea con trazabilidad completa de costes, activos usados y estado administrativo.

| **Tabla** | **Campo**          | **Tipo MySQL** | **Nulo** | **Default**  | **Descripción**                                                |
| :-------------- | :----------------------- | :------------------- | :------------- | :----------------- | :-------------------------------------------------------------------- |
| `task_logs`   | `id`                   | `BIGINT UNSIGNED`  | NO             | `AUTO_INCREMENT` | PK del parte de trabajo                                               |
| `task_logs`   | `client_uuid`          | `CHAR(36)`         | SÍ            | `NULL`           | UUID v4 generado offline en App (`UNIQUE`)                          |
| `task_logs`   | `campaign_id`          | `BIGINT UNSIGNED`  | NO             | —                 | FK a `campaigns.id` (campaña de imputación)                       |
| `task_logs`   | `target_campaign_id`   | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `campaigns.id` cuando `tasks.next_campaign = 1`              |
| `task_logs`   | `work_date`            | `DATE`             | NO             | —                 | Fecha de realización del trabajo                                     |
| `task_logs`   | `subject_id`           | `BIGINT UNSIGNED`  | NO             | —                 | FK a `subjects.id` (trabajador imputado)                            |
| `task_logs`   | `contract_id`          | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `contracts.id` (contrato laboral vigente)                      |
| `task_logs`   | `task_id`              | `BIGINT UNSIGNED`  | NO             | —                 | FK a `tasks.id`                                                     |
| `task_logs`   | `provider_subject_id`  | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `subjects.id` (proveedor si `tasks.is_external = 1`)         |
| `task_logs`   | `delivery_note_id`     | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `delivery_notes.id` (si `tasks.generates_delivery_note = 1`) |
| `task_logs`   | `vehicle_asset_id`     | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `assets.id` (vehículo si `requires_vehicle = 1`)            |
| `task_logs`   | `implement_asset_id`   | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `assets.id` (apero/cuba si `requires_implement = 1`)         |
| `task_logs`   | `fuel_tank_id`         | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `tanks.id` (depósito si `requires_fuel = 1`)                |
| `task_logs`   | `fuel_liters`          | `DECIMAL(8, 2)`    | SÍ            | `NULL`           | Litros repostados en la tarea                                         |
| `task_logs`   | `regular_hours`        | `DECIMAL(5, 2)`    | NO             | `0.00`           | Horas normales trabajadas                                             |
| `task_logs`   | `extra_hours`          | `DECIMAL(5, 2)`    | NO             | `0.00`           | Horas extra trabajadas                                                |
| `task_logs`   | `measured_quantity`    | `DECIMAL(12, 4)`   | SÍ            | `NULL`           | Cantidad medida (kg, árboles, ha, m...)                              |
| `task_logs`   | `measured_unit`        | `ENUM(...)`        | SÍ            | `NULL`           | Unidad: `HOUR`, `KG`, `UNIT`, `TREES`, `HECTARE`, `METER` |
| `task_logs`   | `lot_uuid`             | `CHAR(36)`         | SÍ            | `NULL`           | Agrupador de partes generados en lote desde Encargado                 |
| `task_logs`   | `recorded_at`          | `TIMESTAMP`        | SÍ            | `NULL`           | Timestamp exacto de captura en campo                                  |
| `task_logs`   | `status`               | `ENUM(...)`        | NO             | `'DRAFT'`        | `DRAFT`, `PENDING_VALIDATION`, `VALIDATED`, `REJECTED`        |
| `task_logs`   | `submitted_at`         | `TIMESTAMP`        | SÍ            | `NULL`           | Fecha/hora de envío a validación                                    |
| `task_logs`   | `validated_by_user_id` | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `users.id` (validador en CRM/Encargado)                        |
| `task_logs`   | `validated_at`         | `TIMESTAMP`        | SÍ            | `NULL`           | Fecha/hora de validación o rechazo                                   |
| `task_logs`   | `notes`                | `TEXT`             | SÍ            | `NULL`           | Observaciones o motivo de rechazo                                     |
| `task_logs`   | `row_version`          | `INT UNSIGNED`     | NO             | `1`              | Contador para bloqueo optimista en ediciones                          |

```sql
CREATE TABLE `task_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `campaign_id` BIGINT UNSIGNED NOT NULL,
  `target_campaign_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `work_date` DATE NOT NULL,
  `subject_id` BIGINT UNSIGNED NOT NULL,
  `contract_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `task_id` BIGINT UNSIGNED NOT NULL,
  `provider_subject_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `delivery_note_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `vehicle_asset_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `implement_asset_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `fuel_tank_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `fuel_liters` DECIMAL(8, 2) NULL DEFAULT NULL,
  `regular_hours` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  `extra_hours` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  `measured_quantity` DECIMAL(12, 4) NULL DEFAULT NULL,
  `measured_unit` ENUM('HOUR', 'KG', 'UNIT', 'TREES', 'HECTARE', 'METER') NULL DEFAULT NULL,
  `lot_uuid` CHAR(36) NULL DEFAULT NULL,
  `recorded_at` TIMESTAMP NULL DEFAULT NULL,
  `status` ENUM('DRAFT', 'PENDING_VALIDATION', 'VALIDATED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
  `submitted_at` TIMESTAMP NULL DEFAULT NULL,
  `validated_by_user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `validated_at` TIMESTAMP NULL DEFAULT NULL,
  `notes` TEXT NULL DEFAULT NULL,
  `row_version` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_task_logs_client_uuid` (`client_uuid`),
  KEY `idx_task_logs_campaign_date` (`campaign_id`, `work_date`),
  KEY `idx_task_logs_subject_date` (`subject_id`, `work_date`),
  KEY `idx_task_logs_task` (`task_id`),
  KEY `idx_task_logs_status` (`status`),
  KEY `idx_task_logs_lot_uuid` (`lot_uuid`),
  CONSTRAINT `fk_tl_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `campaigns` (`id`),
  CONSTRAINT `fk_tl_target_campaign` FOREIGN KEY (`target_campaign_id`) REFERENCES `campaigns` (`id`),
  CONSTRAINT `fk_tl_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`),
  CONSTRAINT `fk_tl_contract` FOREIGN KEY (`contract_id`) REFERENCES `contracts` (`id`),
  CONSTRAINT `fk_tl_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`),
  CONSTRAINT `fk_tl_provider` FOREIGN KEY (`provider_subject_id`) REFERENCES `subjects` (`id`),
  CONSTRAINT `fk_tl_delivery_note` FOREIGN KEY (`delivery_note_id`) REFERENCES `delivery_notes` (`id`),
  CONSTRAINT `fk_tl_vehicle` FOREIGN KEY (`vehicle_asset_id`) REFERENCES `assets` (`id`),
  CONSTRAINT `fk_tl_implement` FOREIGN KEY (`implement_asset_id`) REFERENCES `assets` (`id`),
  CONSTRAINT `fk_tl_fuel_tank` FOREIGN KEY (`fuel_tank_id`) REFERENCES `tanks` (`id`),
  CONSTRAINT `fk_tl_validator` FOREIGN KEY (`validated_by_user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### **2.2. Nueva tabla `task_log_plots`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Una misma imputación de tarea puede ejecutarse sobre varias parcelas de cultivo, sobre sectores de riego, o repartirse porcentualmente entre cuadrillas y parcelas en tareas `is_fillings = 1`.
- **¿Para qué?** Desglosar en filas 1:N el destino espacial u operativo de cada `task_log`, registrando hectáreas trabajadas (`worked_area_ha`) o porcentaje de reparto (`allocated_percentage`).

| **Tabla**    | **Campo**                | **Tipo MySQL** | **Nulo** | **Default**  | **Descripción**                                       |
| :----------------- | :----------------------------- | :------------------- | :------------- | :----------------- | :----------------------------------------------------------- |
| `task_log_plots` | `id`                         | `BIGINT UNSIGNED`  | NO             | `AUTO_INCREMENT` | PK de la línea de reparto                                   |
| `task_log_plots` | `client_uuid`                | `CHAR(36)`         | SÍ            | `NULL`           | UUID v4 generado offline en App (`UNIQUE`)                 |
| `task_log_plots` | `task_log_id`                | `BIGINT UNSIGNED`  | NO             | —                 | FK a `task_logs.id` (`ON DELETE CASCADE`)                |
| `task_log_plots` | `layer_parcel_crop_id`       | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `layer_parcel_crops.id` (parcela de cultivo)          |
| `task_log_plots` | `layer_parcel_irrigation_id` | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `layer_parcel_irrigations.id` (sector de riego)       |
| `task_log_plots` | `crew_daily_id`              | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `crew_daily.id` (obligatorio en `is_fillings = 1`)  |
| `task_log_plots` | `worked_area_ha`             | `DECIMAL(10, 4)`   | SÍ            | `NULL`           | Superficie trabajada en hectáreas                           |
| `task_log_plots` | `allocated_percentage`       | `DECIMAL(5, 2)`    | SÍ            | `NULL`           | Porcentaje asignado (en `is_fillings`, $\sum \le 100\%$) |

```sql
CREATE TABLE `task_log_plots` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `task_log_id` BIGINT UNSIGNED NOT NULL,
  `layer_parcel_crop_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `layer_parcel_irrigation_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `crew_daily_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `worked_area_ha` DECIMAL(10, 4) NULL DEFAULT NULL,
  `allocated_percentage` DECIMAL(5, 2) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_tlp_client_uuid` (`client_uuid`),
  KEY `idx_tlp_task_log` (`task_log_id`),
  KEY `idx_tlp_crop_parcel` (`layer_parcel_crop_id`),
  KEY `idx_tlp_irrigation_parcel` (`layer_parcel_irrigation_id`),
  KEY `idx_tlp_crew_daily` (`crew_daily_id`),
  CONSTRAINT `fk_tlp_task_log` FOREIGN KEY (`task_log_id`) REFERENCES `task_logs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tlp_crop` FOREIGN KEY (`layer_parcel_crop_id`) REFERENCES `layer_parcel_crops` (`id`),
  CONSTRAINT `fk_tlp_irrigation` FOREIGN KEY (`layer_parcel_irrigation_id`) REFERENCES `layer_parcel_irrigations` (`id`),
  CONSTRAINT `fk_tlp_crew_daily` FOREIGN KEY (`crew_daily_id`) REFERENCES `crew_daily` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### **2.3. Nueva tabla `task_log_treatments`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cuando `tasks.is_treatment = 1`, el parte incorpora datos propios de la aplicación (receta asociada, número de cubas, capacidad del tanque tomada del apero, volumen del último tanque y caldo total) que no aplican al resto de tareas.
- **¿Para qué?** Mantener una extensión 1:1 limpia sobre `task_logs` sin ensuciar la tabla cabecera con columnas exclusivas de tratamientos (`G5`).

| **Tabla**         | **Campo**          | **Tipo MySQL** | **Nulo** | **Default**  | **Descripción**                                        |
| :---------------------- | :----------------------- | :------------------- | :------------- | :----------------- | :------------------------------------------------------------ |
| `task_log_treatments` | `id`                   | `BIGINT UNSIGNED`  | NO             | `AUTO_INCREMENT` | PK del detalle de tratamiento                                 |
| `task_log_treatments` | `client_uuid`          | `CHAR(36)`         | SÍ            | `NULL`           | UUID v4 generado offline en App (`UNIQUE`)                  |
| `task_log_treatments` | `task_log_id`          | `BIGINT UNSIGNED`  | NO             | —                 | FK 1:1 a `task_logs.id` (`UNIQUE`, `ON DELETE CASCADE`) |
| `task_log_treatments` | `treatment_recipe_id`  | `BIGINT UNSIGNED`  | SÍ            | `NULL`           | FK a `treatment_recipes.id` (si parte de receta técnica)   |
| `task_log_treatments` | `tanks_count`          | `INT UNSIGNED`     | NO             | `1`              | Número total de cubas/tanques aplicados                      |
| `task_log_treatments` | `tank_capacity_liters` | `DECIMAL(10, 2)`   | SÍ            | `NULL`           | Snapshot de la capacidad de la cuba aplicada (L)              |
| `task_log_treatments` | `last_tank_liters`     | `DECIMAL(10, 2)`   | SÍ            | `NULL`           | Volumen de caldo del último tanque (L)                       |
| `task_log_treatments` | `total_broth_liters`   | `DECIMAL(12, 2)`   | SÍ            | `NULL`           | Caldo total aplicado (L)                                      |
| `task_log_treatments` | `observations`         | `TEXT`             | SÍ            | `NULL`           | Observaciones/justificación si se regularizan cantidades     |

```sql
CREATE TABLE `task_log_treatments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `task_log_id` BIGINT UNSIGNED NOT NULL,
  `treatment_recipe_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `tanks_count` INT UNSIGNED NOT NULL DEFAULT 1,
  `tank_capacity_liters` DECIMAL(10, 2) NULL DEFAULT NULL,
  `last_tank_liters` DECIMAL(10, 2) NULL DEFAULT NULL,
  `total_broth_liters` DECIMAL(12, 2) NULL DEFAULT NULL,
  `observations` TEXT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_tlt_client_uuid` (`client_uuid`),
  UNIQUE KEY `idx_tlt_task_log_unique` (`task_log_id`),
  KEY `idx_tlt_recipe` (`treatment_recipe_id`),
  CONSTRAINT `fk_tlt_task_log` FOREIGN KEY (`task_log_id`) REFERENCES `task_logs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tlt_recipe` FOREIGN KEY (`treatment_recipe_id`) REFERENCES `treatment_recipes` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### **2.4. Nueva tabla `task_log_treatment_products`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cada tratamiento consume uno o varios productos (fitosanitarios, fertilizantes, agua o coadyuvantes) procedentes de un almacén (`WAREHOUSE`) o depósito (`TANK`), y es necesario conocer la cantidad exacta consumida para generar los movimientos negativos de stock (`OUT_TASK`) y calcular el coste real del tratamiento.
- **¿Para qué?** Registrar el desglose 1:N de productos aplicados por tratamiento, con su origen de inventario (`source_type`, `source_id`), dosis por cuba y cantidad total consumida.

| **Tabla**                 | **Campo**              | **Tipo MySQL**          | **Nulo** | **Default**  | **Descripción**                                      |
| :------------------------------ | :--------------------------- | :---------------------------- | :------------- | :----------------- | :---------------------------------------------------------- |
| `task_log_treatment_products` | `id`                       | `BIGINT UNSIGNED`           | NO             | `AUTO_INCREMENT` | PK de la línea de producto                                 |
| `task_log_treatment_products` | `client_uuid`              | `CHAR(36)`                  | SÍ            | `NULL`           | UUID v4 generado offline en App (`UNIQUE`)                |
| `task_log_treatment_products` | `task_log_treatment_id`    | `BIGINT UNSIGNED`           | NO             | —                 | FK a `task_log_treatments.id` (`ON DELETE CASCADE`)     |
| `task_log_treatment_products` | `phytosanitary_product_id` | `BIGINT UNSIGNED`           | SÍ            | `NULL`           | FK a `phytosanitary_products.id`                          |
| `task_log_treatment_products` | `fertilizer_product_id`    | `BIGINT UNSIGNED`           | SÍ            | `NULL`           | FK a `fertilizer_products.id`                             |
| `task_log_treatment_products` | `general_product_id`       | `BIGINT UNSIGNED`           | SÍ            | `NULL`           | FK a `general_products.id` (agua, coadyuvante, etc.)      |
| `task_log_treatment_products` | `source_type`              | `ENUM('WAREHOUSE', 'TANK')` | NO             | —                 | Tipo de origen del stock consumido                          |
| `task_log_treatment_products` | `source_id`                | `BIGINT UNSIGNED`           | NO             | —                 | ID del almacén o depósito de origen                       |
| `task_log_treatment_products` | `dose_per_tank`            | `DECIMAL(10, 4)`            | SÍ            | `NULL`           | Dosis aplicada por cuba                                     |
| `task_log_treatment_products` | `total_quantity`           | `DECIMAL(12, 4)`            | NO             | —                 | Cantidad total consumida (genera `OUT_TASK`)              |
| `task_log_treatment_products` | `unit_measure`             | `ENUM(...)`                 | NO             | —                 | `L`, `ML`, `KG`, `G`, `UD`, `M`, `M2`, `M3` |

```sql
CREATE TABLE `task_log_treatment_products` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `task_log_treatment_id` BIGINT UNSIGNED NOT NULL,
  `phytosanitary_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `fertilizer_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `general_product_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `source_type` ENUM('WAREHOUSE', 'TANK') NOT NULL,
  `source_id` BIGINT UNSIGNED NOT NULL,
  `dose_per_tank` DECIMAL(10, 4) NULL DEFAULT NULL,
  `total_quantity` DECIMAL(12, 4) NOT NULL,
  `unit_measure` ENUM('L', 'ML', 'KG', 'G', 'UD', 'M', 'M2', 'M3') NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_tltp_client_uuid` (`client_uuid`),
  KEY `idx_tltp_treatment` (`task_log_treatment_id`),
  KEY `idx_tltp_source` (`source_type`, `source_id`),
  CONSTRAINT `fk_tltp_treatment` FOREIGN KEY (`task_log_treatment_id`) REFERENCES `task_log_treatments` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tltp_phyto` FOREIGN KEY (`phytosanitary_product_id`) REFERENCES `phytosanitary_products` (`id`),
  CONSTRAINT `fk_tltp_fert` FOREIGN KEY (`fertilizer_product_id`) REFERENCES `fertilizer_products` (`id`),
  CONSTRAINT `fk_tltp_gen` FOREIGN KEY (`general_product_id`) REFERENCES `general_products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 3: ENDPOINTS EXISTENTES A MODIFICAR**

**Descripción y Motivación:**
Exponer y aceptar en la API REST y en la sincronización móvil los nuevos campos y relaciones incorporados en las tablas maestras (`is_fillings`, unicidad por país en `tasks`, `category` y `capacity_liters` en `assets`, `task_ids` en `project_assets` y `crop_overlaps` en `layer_parcel_irrigations`). Sin actualizar estos contratos de lectura y escritura, ni el CRM podría configurar estos datos ni la App móvil dispondría de ellos tras el `bootstrap` / `delta`.

### **3.1. Tareas (`tasks`)**

**Endpoints afectados:** `POST /api/tasks/list`, `POST /api/tasks`, `GET /api/tasks/{id}`, `PATCH /api/tasks/{id}`

**Justificación:** Permitir gestionar desde el CRM el flag `is_fillings` (bucle de llenado/portes con reparto por porcentaje) y dar de alta tareas con el mismo código en distintos países (`es`, `pt`, etc.) sin colisión de índice único.

**Reglas de Negocio y Restricciones:**

1. Aceptar y devolver `is_fillings` (`boolean`, default `false`) en todos los endpoints de lectura/escritura de `tasks`.
2. Validar la unicidad de `code` compuesta por `(country_code, code)` tanto en `POST /api/tasks` como en `PATCH /api/tasks/{id}` (ignorando el propio `id` en edición).

```json
{
  "id": 10,
  "country_code": "es",
  "code": "104",
  "//": "... resto de campos existentes ...",
  "split_by_plots": false,
  "is_fillings": true
}
```

---

### **3.2. Activos (`assets`)**

**Endpoints afectados:** `POST /api/assets/list`, `GET /api/assets/simple-list`, `POST /api/assets`, `GET /api/assets/{id}`, `PATCH /api/assets/{id}`

**Justificación:** Diferenciar vehículos autopropulsados de aperos/cubas (`category`) y registrar `capacity_liters` en el catálogo global para calcular automáticamente los tanques y caldo en tratamientos (`G5`).

**Reglas de Negocio y Restricciones:**

1. Aceptar y devolver `category` (`VEHICLE` | `IMPLEMENT` | `OTHER`, default `VEHICLE`) y `capacity_liters` (`number | null`, `>= 0`) en request y response.
2. Si `category` cambia a un valor distinto de `IMPLEMENT` sin especificar `capacity_liters`, permitir `null`.

```json
{
  "id": 1,
  "code": "A-1",
  "name": "Atomizador Mañez y Lozano 3500 L",
  "category": "IMPLEMENT",
  "capacity_liters": 3500.00,
  "//": "... resto de campos existentes ..."
}
```

---

### **3.3. Activos por Proyecto (`project_assets`)**

**Endpoints afectados:** `POST /api/projects/{projectId}/assets/list`, `GET /api/projects/{projectId}/assets/available-assets`, `POST /api/projects/{projectId}/assets`, `PATCH/DELETE /api/projects/{projectId}/assets/{id}`

**Justificación:** Exponer la categoría y capacidad del activo dentro del contexto de proyecto y permitir restringir qué tareas (`task_ids`) puede ejecutar cada activo asignado.

**Reglas de Negocio y Restricciones:**

1. En `available-assets` y `list`: devolver `category` y `capacity_liters` del activo, además del array `task_ids` asignado en ese proyecto (`[]` si no tiene restricciones).
2. En `POST /api/projects/{projectId}/assets` y `PATCH /api/projects/{projectId}/assets/{id}`: aceptar `task_ids: number[]` opcional, validando que cada `task_id` exista en `tasks`, y sincronizar las filas de `project_asset_tasks`.

```json
{
  "asset_id": 1,
  "task_ids": [12, 13, 14]
}
```

---

### **3.4. Sectores de Riego (`layer_parcel_irrigations`)**

**Endpoints afectados:** `GET/POST /api/campaigns/{campaignId}/irrigation-parcels`, `GET/PATCH /api/irrigation-parcels/{id}`

**Justificación:** Persistir el reparto geométrico entre sectores de riego y parcelas de cultivo calculado desde el CRM (`crop_overlaps[]`), siguiendo exactamente el mismo patrón ya implementado para `sigpac_overlaps`.

**Reglas de Negocio y Restricciones:**

1. Al igual que `sigpac_overlaps`, el frontend calcula los solapes con parcelas de cultivo y envía `crop_overlaps[]` en el `POST`/`PATCH` (`CreateLayerParcelIrrigationRequest` / `UpdateLayerParcelIrrigationRequest` en `swagger_es.yml`).
2. El backend valida que cada `layer_parcel_crop_id` exista y pertenezca a la finca/campaña, que `overlap_area_ha > 0` y `0 < percentage <= 100`, persiste las filas en `layer_parcel_crop_irrigations` (reemplazando las anteriores en `PATCH` dentro de la misma transacción) y devuelve `crop_overlaps` en la respuesta del sector de riego.

```json
{
  "id": 5,
  "name": "SECTOR DE RIEGO 1 BG",
  "//": "... resto de campos existentes ...",
  "crop_overlaps": [
    {
      "layer_parcel_crop_id": 18,
      "overlap_area_ha": 1.28,
      "percentage": 40.00
    },
    {
      "layer_parcel_crop_id": 22,
      "overlap_area_ha": 1.92,
      "percentage": 60.00
    }
  ]
}
```

---

### **3.5. Sincronización Móvil (`sync`)**

**Endpoints afectados:** `POST /api/app/sync/bootstrap`, `GET /api/app/sync/delta`

**Justificación:** Asegurar que la base SQLite local de `agrogenil-app` recibe `is_fillings`, `category`, `capacity_liters` y `task_ids` en la carga inicial y en los deltas incrementales para operar 100% offline.

**Reglas de Negocio y Restricciones:**

1. En el bloque `tasks`: incluir `is_fillings`.
2. En el bloque `assets` / `project_assets`: incluir `category`, `capacity_liters` y `task_ids` (procedente de `project_asset_tasks`).

---
