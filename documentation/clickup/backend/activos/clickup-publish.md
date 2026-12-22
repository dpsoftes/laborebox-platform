## **TAREA 1: MODELO DE PERSISTENCIA Y MIGRACIONES DE BASE DE DATOS (MÓDULO ACTIVOS)**

**Descripción General:**
Implementar las migraciones de base de datos MySQL para el nuevo módulo de Activos y Maquinaria en LaboreBox CRM, dando soporte a la clasificación dual (Fijos patrimoniales de Entes Administrativos y Eventuales de Proveedores), activos de flota global, histórico anual de seguros y cuadro de amortizaciones flexibles con absorción operativa y cálculo de subactividad.

---

## **SUBTAREA 1.1: TABLA `assets` (CATÁLOGO DE ACTIVOS)**

**Objetivo:** Crear la tabla maestra de activos fijos y eventuales, permitiendo opcionalmente `project_id = NULL` para la Flota Central Global.

| **Campo**              | **Tipo MySQL**                       | **Nulo** | **Default**                                 | **Descripción**                                               |
| :--------------------------- | :----------------------------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------------------------- |
| `id`                       | `BIGINT UNSIGNED`                        | NO             | AUTO_INCREMENT                                    | Clave primaria                                                       |
| `project_id`               | `BIGINT UNSIGNED`                        | SÍ            | `NULL`                                          | FK ->`projects.id` (NULL si es de Flota Central Global)            |
| `code`                     | `VARCHAR(50)`                            | NO             | -                                                 | Código identificativo único por proyecto (ej: V.01, TRAC-02)       |
| `name`                     | `VARCHAR(150)`                           | NO             | -                                                 | Nombre descriptivo del activo                                        |
| `technical_id`             | `VARCHAR(100)`                           | SÍ            | `NULL`                                          | Matrícula, nº de bastidor o serial                                 |
| `activity`                 | `ENUM('PRODUCTION', 'SALES', 'GENERAL')` | NO             | `'PRODUCTION'`                                  | Actividad de imputación analítica en PyG                           |
| `nature`                   | `ENUM('FIXED', 'EVENTUAL')`              | NO             | -                                                 | Naturaleza jurídica del activo                                      |
| `subject_id`               | `BIGINT UNSIGNED`                        | NO             | -                                                 | FK ->`subjects.id` (Ente Admin si FIXED, Proveedor si EVENTUAL)    |
| `start_date`               | `DATE`                                   | SÍ            | `NULL`                                          | Fecha de alta / adquisición inicial                                 |
| `end_date`                 | `DATE`                                   | SÍ            | `NULL`                                          | Fecha de baja o fin de vida útil                                    |
| `amortization_years`       | `INT UNSIGNED`                           | SÍ            | `NULL`                                          | Años de amortización contable (solo FIXED)                         |
| `acquisition_value`        | `DECIMAL(12, 2)`                         | SÍ            | `NULL`                                          | Valor de adquisición o compra (€)                                  |
| `residual_value`           | `DECIMAL(12, 2)`                         | SÍ            | `0.00`                                          | Valor residual estimado al final de la vida útil (€)               |
| `estimated_annual_hours`   | `INT UNSIGNED`                           | SÍ            | `800`                                           | Horas anuales estándar estimadas de trabajo                         |
| `hourly_amortization_rate` | `DECIMAL(10, 2)`                         | SÍ            | `NULL`                                          | Tarifa horaria estándar de amortización imputable a labores (€/h) |
| `pyg_account`              | `VARCHAR(50)`                            | SÍ            | `NULL`                                          | Código analítico de cuenta contable en PyG                         |
| `notes`                    | `TEXT`                                   | SÍ            | `NULL`                                          | Observaciones técnicas o de mantenimiento                           |
| `is_active`                | `TINYINT(1)`                             | NO             | `1`                                             | Estado operativo (1 = Activo, 0 = Baja lógica)                      |
| `created_at`               | `TIMESTAMP`                              | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                   |
| `updated_at`               | `TIMESTAMP`                              | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                                              |

```sql
CREATE TABLE `assets` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `technical_id` VARCHAR(100) NULL DEFAULT NULL,
  `activity` ENUM('PRODUCTION', 'SALES', 'GENERAL') NOT NULL DEFAULT 'PRODUCTION',
  `nature` ENUM('FIXED', 'EVENTUAL') NOT NULL,
  `subject_id` BIGINT UNSIGNED NOT NULL,
  `start_date` DATE NULL DEFAULT NULL,
  `end_date` DATE NULL DEFAULT NULL,
  `amortization_years` INT UNSIGNED NULL DEFAULT NULL,
  `acquisition_value` DECIMAL(12, 2) NULL DEFAULT NULL,
  `residual_value` DECIMAL(12, 2) NULL DEFAULT 0.00,
  `estimated_annual_hours` INT UNSIGNED NULL DEFAULT 800,
  `hourly_amortization_rate` DECIMAL(10, 2) NULL DEFAULT NULL,
  `pyg_account` VARCHAR(50) NULL DEFAULT NULL,
  `notes` TEXT NULL DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_asset_project_code` (`project_id`, `code`),
  KEY `idx_asset_project` (`project_id`),
  KEY `idx_asset_subject` (`subject_id`),
  KEY `idx_asset_nature` (`nature`),
  KEY `idx_asset_activity` (`activity`),
  KEY `idx_asset_status` (`is_active`),
  CONSTRAINT `fk_assets_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_assets_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.2: TABLA `asset_insurance_policies` (HISTORIAL DE PÓLIZAS DE SEGURO)**

**Objetivo:** Gestionar el histórico anual de pólizas y primas de seguro de cada activo fijo patrimonial.

| **Campo**       | **Tipo MySQL**                                     | **Nulo** | **Default**                                 | **Descripción**                               |
| :-------------------- | :------------------------------------------------------- | :------------- | :------------------------------------------------ | :--------------------------------------------------- |
| `id`                | `BIGINT UNSIGNED`                                      | NO             | AUTO_INCREMENT                                    | Clave primaria                                       |
| `asset_id`          | `BIGINT UNSIGNED`                                      | NO             | -                                                 | FK ->`assets.id`                                   |
| `fiscal_year`       | `INT UNSIGNED`                                         | NO             | -                                                 | Ejercicio fiscal de cobertura (ej: 2026)             |
| `insurance_company` | `VARCHAR(150)`                                         | NO             | -                                                 | Nombre de la entidad aseguradora                     |
| `policy_number`     | `VARCHAR(100)`                                         | NO             | -                                                 | Número o referencia identificativa de la póliza    |
| `start_date`        | `DATE`                                                 | NO             | -                                                 | Fecha de inicio de efecto de la póliza              |
| `expiration_date`   | `DATE`                                                 | NO             | -                                                 | Fecha de vencimiento de la póliza                   |
| `premium_amount`    | `DECIMAL(10, 2)`                                       | NO             | -                                                 | Importe de la prima para la anualidad (€)           |
| `payment_frequency` | `ENUM('ANNUAL', 'SEMIANNUAL', 'QUARTERLY', 'MONTHLY')` | NO             | `'ANNUAL'`                                      | Frecuencia de pago                                   |
| `is_current`        | `TINYINT(1)`                                           | NO             | `1`                                             | 1 = Póliza vigente activa, 0 = Histórica           |
| `notes`             | `TEXT`                                                 | SÍ            | `NULL`                                          | Coberturas, franquicias o detalles de la renovación |
| `created_at`        | `TIMESTAMP`                                            | NO             | `CURRENT_TIMESTAMP`                             | Fecha de registro                                    |
| `updated_at`        | `TIMESTAMP`                                            | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de modificación                               |

```sql
CREATE TABLE `asset_insurance_policies` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `asset_id` BIGINT UNSIGNED NOT NULL,
  `fiscal_year` INT UNSIGNED NOT NULL,
  `insurance_company` VARCHAR(150) NOT NULL,
  `policy_number` VARCHAR(100) NOT NULL,
  `start_date` DATE NOT NULL,
  `expiration_date` DATE NOT NULL,
  `premium_amount` DECIMAL(10, 2) NOT NULL,
  `payment_frequency` ENUM('ANNUAL', 'SEMIANNUAL', 'QUARTERLY', 'MONTHLY') NOT NULL DEFAULT 'ANNUAL',
  `is_current` TINYINT(1) NOT NULL DEFAULT 1,
  `notes` TEXT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_aip_asset` (`asset_id`),
  KEY `idx_aip_asset_fiscal_year` (`asset_id`, `fiscal_year`),
  KEY `idx_aip_asset_current` (`asset_id`, `is_current`),
  KEY `idx_aip_expiration` (`expiration_date`),
  CONSTRAINT `fk_aip_asset` FOREIGN KEY (`asset_id`) REFERENCES `assets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.3: TABLA `asset_amortizations` (CUADRO Y LIQUIDACIÓN DE AMORTIZACIONES)**

**Objetivo:** Controlar el cuadro fiscal y la liquidación contable de amortizaciones por periodo (anual, mensual, por campaña o trimestral), separando la absorción operativa en labores del coste de subactividad.

| **Campo**                 | **Tipo MySQL**                                             | **Nulo** | **Default**                                 | **Descripción**                                       |
| :------------------------------ | :--------------------------------------------------------------- | :------------- | :------------------------------------------------ | :----------------------------------------------------------- |
| `id`                          | `BIGINT UNSIGNED`                                              | NO             | AUTO_INCREMENT                                    | Clave primaria                                               |
| `project_id`                  | `BIGINT UNSIGNED`                                              | SÍ            | `NULL`                                          | FK ->`projects.id` (NULL si es de Flota Central)           |
| `asset_id`                    | `BIGINT UNSIGNED`                                              | NO             | -                                                 | FK ->`assets.id`                                           |
| `fiscal_year`                 | `INT UNSIGNED`                                                 | NO             | -                                                 | Ejercicio fiscal de la amortización                         |
| `period_type`                 | `ENUM('ANNUAL', 'MONTHLY', 'CAMPAIGN', 'QUARTERLY', 'CUSTOM')` | NO             | `'ANNUAL'`                                      | Tipo de periodo                                              |
| `period_number`               | `INT UNSIGNED`                                                 | NO             | `1`                                             | 1..12 mensual, 1..4 trimestral, 1 anual/campaña             |
| `campaign_id`                 | `BIGINT UNSIGNED`                                              | SÍ            | `NULL`                                          | FK ->`campaigns.id` (opcional si es por campaña)          |
| `period_start_date`           | `DATE`                                                         | NO             | -                                                 | Fecha de inicio del periodo liquidado                        |
| `period_end_date`             | `DATE`                                                         | NO             | -                                                 | Fecha de fin del periodo liquidado                           |
| `period_depreciation_quota`   | `DECIMAL(12, 2)`                                               | NO             | -                                                 | Cuota contable amortizable del periodo (€)                  |
| `operational_absorbed_amount` | `DECIMAL(12, 2)`                                               | NO             | `0.00`                                          | Importe absorbido por labores en los cultivos (€)           |
| `idle_capacity_amount`        | `DECIMAL(12, 2)`                                               | NO             | `0.00`                                          | Coste de subactividad no absorbido -> Gastos Estructura (€) |
| `accumulated_amount`          | `DECIMAL(12, 2)`                                               | NO             | -                                                 | Amortización acumulada histórica a la fecha (€)           |
| `net_book_value`              | `DECIMAL(12, 2)`                                               | NO             | -                                                 | Valor Neto Contable (VNC) residual tras este periodo (€)    |
| `is_posted`                   | `TINYINT(1)`                                                   | NO             | `0`                                             | 1 = Asentado y cerrado en PyG, 0 = Abierto / Simulación     |
| `posted_at`                   | `TIMESTAMP`                                                    | SÍ            | `NULL`                                          | Fecha/hora del cierre contable                               |
| `notes`                       | `TEXT`                                                         | SÍ            | `NULL`                                          | Observaciones, ajustes o desglose del cierre                 |
| `created_at`                  | `TIMESTAMP`                                                    | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                           |
| `updated_at`                  | `TIMESTAMP`                                                    | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                                      |

```sql
CREATE TABLE `asset_amortizations` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `asset_id` BIGINT UNSIGNED NOT NULL,
  `fiscal_year` INT UNSIGNED NOT NULL,
  `period_type` ENUM('ANNUAL', 'MONTHLY', 'CAMPAIGN', 'QUARTERLY', 'CUSTOM') NOT NULL DEFAULT 'ANNUAL',
  `period_number` INT UNSIGNED NOT NULL DEFAULT 1,
  `campaign_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `period_start_date` DATE NOT NULL,
  `period_end_date` DATE NOT NULL,
  `period_depreciation_quota` DECIMAL(12, 2) NOT NULL,
  `operational_absorbed_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `idle_capacity_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `accumulated_amount` DECIMAL(12, 2) NOT NULL,
  `net_book_value` DECIMAL(12, 2) NOT NULL,
  `is_posted` TINYINT(1) NOT NULL DEFAULT 0,
  `posted_at` TIMESTAMP NULL DEFAULT NULL,
  `notes` TEXT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_amort_unique_period` (`asset_id`, `fiscal_year`, `period_type`, `period_number`),
  KEY `idx_amort_project` (`project_id`),
  KEY `idx_amort_asset` (`asset_id`),
  KEY `idx_amort_campaign` (`campaign_id`),
  KEY `idx_amort_posted` (`is_posted`),
  CONSTRAINT `fk_amort_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_amort_asset` FOREIGN KEY (`asset_id`) REFERENCES `assets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_amort_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `campaigns` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

---

## **TAREA 2: ENDPOINTS DEL MÓDULO DE ACTIVOS (ASSETS)**

**Descripción General:**
Implementar los controladores, requests, servicios y recursos REST para la gestión del catálogo de activos fijos y eventuales por proyecto.

---

## **SUBTAREA 2.1: `POST /api/projects/{projectId}/assets/list` (LISTADO PAGINADO)**

- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/assets/list`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`ListRequest`):**

```json
{
  "page": 0,
  "rows": 10,
  "search": "John Deere",
  "order": "code",
  "withTotals": true,
  "filters": {
    "nature": { "value": "FIXED", "full": true },
    "activity": { "value": "PRODUCTION", "full": true },
    "is_active": { "value": true, "full": true }
  }
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "totalRegs": 14,
  "data": [
    {
      "id": 1,
      "project_id": 1,
      "code": "V.01",
      "name": "Tractor John Deere 6120M",
      "technical_id": "1234-LMN",
      "activity": "PRODUCTION",
      "nature": "FIXED",
      "subject": {
        "id": 1,
        "name": "Agroindustrias del Sur S.L.",
        "tax_code": "B12345678",
        "role": "ADMINISTRATIVE_ENTITY"
      },
      "pyg_account": "6810001",
      "current_policy": {
        "id": 10,
        "insurance_company": "Mapfre Agro",
        "policy_number": "POL-987654",
        "expiration_date": "2026-11-30",
        "premium_amount": 850.00,
        "is_expired": false,
        "days_to_expire": 81
      },
      "acquisition_value": 75000.00,
      "amortization_years": 10,
      "annual_amortization": 7500.00,
      "last_amortization_date": "2033-04-15",
      "is_active": true,
      "created_at": "2023-04-15T10:00:00Z"
    }
  ]
}
```

---

## **SUBTAREA 2.2: `GET /api/projects/{projectId}/assets/simple-list` (LISTADO SIMPLE)**

- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/assets/simple-list`
- **Descripción:** Proyección mínima (`id`, `code`, `name`) para poblar selectores desplegables.
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 1,
      "code": "V.01",
      "name": "Tractor John Deere 6120M"
    },
    {
      "id": 2,
      "code": "ALQ.04",
      "name": "Cuba de Tratamiento 2000L"
    }
  ]
}
```

---

## **SUBTAREA 2.3: `POST /api/projects/{projectId}/assets` (CREAR ACTIVO)**

- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/assets`
- **Payload (`CreateAssetRequest`):**

```json
{
  "code": "V.02",
  "name": "Cosechadora New Holland CX8.80",
  "technical_id": "9876-XYZ",
  "activity": "PRODUCTION",
  "nature": "FIXED",
  "subject_id": 1,
  "start_date": "2026-03-01",
  "end_date": null,
  "amortization_years": 8,
  "acquisition_value": 160000.00,
  "residual_value": 20000.00,
  "estimated_annual_hours": 800,
  "hourly_amortization_rate": 21.88,
  "pyg_account": "6810002",
  "notes": "Adquirida para campaña de cereal y girasol",
  "initial_policy": {
    "fiscal_year": 2026,
    "insurance_company": "Allianz Seguros",
    "policy_number": "POL-ALZ-2026-01",
    "start_date": "2026-03-01",
    "expiration_date": "2027-02-28",
    "premium_amount": 1450.00,
    "payment_frequency": "ANNUAL",
    "notes": "Todo riesgo con franquicia de 600€"
  }
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "ASSET_CREATED_SUCCESSFULLY",
  "data": {
    "id": 3,
    "project_id": 1,
    "code": "V.02",
    "name": "Cosechadora New Holland CX8.80",
    "nature": "FIXED",
    "created_at": "2026-03-01T12:00:00Z"
  }
}
```

---

## **SUBTAREA 2.4: `GET /api/assets/{id}` (DETALLE COMPLETO)**

- **Método:** `GET`
- **Ruta:** `/api/assets/{id}`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": null,
  "data": {
    "id": 1,
    "project_id": 1,
    "code": "V.01",
    "name": "Tractor John Deere 6120M",
    "technical_id": "1234-LMN",
    "activity": "PRODUCTION",
    "nature": "FIXED",
    "subject_id": 1,
    "subject": {
      "id": 1,
      "tax_name": "Agroindustrias del Sur S.L.",
      "tax_code": "B12345678"
    },
    "start_date": "2023-04-15",
    "end_date": null,
    "amortization_years": 10,
    "acquisition_value": 75000.00,
    "residual_value": 0.00,
    "estimated_annual_hours": 800,
    "hourly_amortization_rate": 9.38,
    "annual_amortization": 7500.00,
    "accumulated_amortization": 22500.00,
    "net_book_value": 52500.00,
    "last_amortization_date": "2033-04-15",
    "pyg_account": "6810001",
    "notes": "Mantenimiento al día en concesionario oficial.",
    "is_active": true,
    "current_policy": {
      "id": 10,
      "asset_id": 1,
      "fiscal_year": 2026,
      "insurance_company": "Mapfre Agro",
      "policy_number": "POL-987654",
      "start_date": "2025-12-01",
      "expiration_date": "2026-11-30",
      "premium_amount": 850.00,
      "payment_frequency": "ANNUAL",
      "is_current": true
    },
    "created_at": "2023-04-15T10:00:00Z",
    "updated_at": "2026-01-10T11:20:00Z"
  }
}
```

---

## **SUBTAREA 2.5: `PATCH /api/assets/{id}` (ACTUALIZACIÓN PARCIAL)**

- **Método:** `PATCH`
- **Ruta:** `/api/assets/{id}`
- **Regla:** Soporta dirty checking escalar y subobjetos con ID (`current_policy`).
- **Payload (`UpdateAssetRequest`):**

```json
{
  "name": "Tractor John Deere 6120M (Cabina Premium)",
  "hourly_amortization_rate": 10.50,
  "pyg_account": "6810005",
  "current_policy": {
    "id": 10,
    "premium_amount": 920.00,
    "payment_frequency": "SEMIANNUAL",
    "notes": "Actualización de prima con cobertura GPS"
  }
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "ASSET_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "updated_at": "2026-09-10T12:45:00Z"
  }
}
```

---

## **SUBTAREA 2.6: `DELETE /api/assets/{id}` (BAJA LÓGICA)**

- **Método:** `DELETE`
- **Ruta:** `/api/assets/{id}`
- **Regla:** Marca `is_active = false` y `end_date = CURRENT_DATE` protegiendo el histórico de tareas.
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "ASSET_DELETED_SUCCESSFULLY",
  "data": true
}
```

---

---

## **TAREA 3: ENDPOINTS DE PÓLIZAS DE SEGURO (ASSET INSURANCE)**

**Descripción General:**
Implementar el ciclo de vida de pólizas y primas de seguro anuales para activos fijos.

---

## **SUBTAREA 3.1: `GET /api/assets/{assetId}/insurance-policies` (LISTAR PÓLIZAS)**

- **Método:** `GET`
- **Ruta:** `/api/assets/{assetId}/insurance-policies`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": null,
  "data": [
    {
      "id": 10,
      "asset_id": 1,
      "fiscal_year": 2026,
      "insurance_company": "Mapfre Agro",
      "policy_number": "POL-987654",
      "start_date": "2025-12-01",
      "expiration_date": "2026-11-30",
      "premium_amount": 850.00,
      "payment_frequency": "ANNUAL",
      "is_current": true,
      "notes": "Póliza vigente"
    },
    {
      "id": 5,
      "asset_id": 1,
      "fiscal_year": 2025,
      "insurance_company": "Mapfre Agro",
      "policy_number": "POL-987654-OLD",
      "start_date": "2024-12-01",
      "expiration_date": "2025-11-30",
      "premium_amount": 820.00,
      "payment_frequency": "ANNUAL",
      "is_current": false,
      "notes": "Renovada"
    }
  ]
}
```

---

## **SUBTAREA 3.2: `POST /api/assets/{assetId}/insurance-policies` (CREAR PÓLIZA / RENOVACIÓN)**

- **Método:** `POST`
- **Ruta:** `/api/assets/{assetId}/insurance-policies`
- **Payload (`CreateAssetInsurancePolicyRequest`):**

```json
{
  "fiscal_year": 2027,
  "insurance_company": "Caser Seguros",
  "policy_number": "CAS-2027-9912",
  "start_date": "2026-12-01",
  "expiration_date": "2027-11-30",
  "premium_amount": 890.00,
  "payment_frequency": "ANNUAL",
  "is_current": true,
  "notes": "Nueva contratación con cobertura de lunas y robo"
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "INSURANCE_POLICY_CREATED_SUCCESSFULLY",
  "data": {
    "id": 11,
    "asset_id": 1,
    "fiscal_year": 2027,
    "insurance_company": "Caser Seguros",
    "policy_number": "CAS-2027-9912",
    "start_date": "2026-12-01",
    "expiration_date": "2027-11-30",
    "premium_amount": 890.00,
    "payment_frequency": "ANNUAL",
    "is_current": true
  }
}
```

---

## **SUBTAREA 3.3: `PATCH /api/assets/{assetId}/insurance-policies/{policyId}` (MODIFICAR PÓLIZA)**

- **Método:** `PATCH`
- **Ruta:** `/api/assets/{assetId}/insurance-policies/{policyId}`
- **Payload (`UpdateAssetInsurancePolicyRequest`):**

```json
{
  "premium_amount": 910.00,
  "payment_frequency": "SEMIANNUAL",
  "notes": "Actualizada prima por recargo de fraccionamiento"
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "INSURANCE_POLICY_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 11,
    "asset_id": 1,
    "premium_amount": 910.00,
    "payment_frequency": "SEMIANNUAL"
  }
}
```

---

## **SUBTAREA 3.4: `DELETE /api/assets/{assetId}/insurance-policies/{policyId}` (ELIMINAR PÓLIZA)**

- **Método:** `DELETE`
- **Ruta:** `/api/assets/{assetId}/insurance-policies/{policyId}`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "INSURANCE_POLICY_DELETED_SUCCESSFULLY",
  "data": true
}
```

---

---

## **TAREA 4: ENDPOINTS DE AMORTIZACIONES Y REPARTO DE COSTES (ASSET AMORTIZATIONS)**

**Descripción General:**
Implementar los servicios de cálculo, simulación, ajuste y liquidación contable de amortizaciones en PyG.

---

## **SUBTAREA 4.1: `GET /api/assets/{assetId}/amortizations` (LISTAR AMORTIZACIONES)**

- **Método:** `GET`
- **Ruta:** `/api/assets/{assetId}/amortizations`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 1,
      "project_id": 1,
      "asset_id": 1,
      "fiscal_year": 2025,
      "period_type": "ANNUAL",
      "period_number": 1,
      "campaign_id": null,
      "period_start_date": "2025-01-01",
      "period_end_date": "2025-12-31",
      "period_depreciation_quota": 8500.00,
      "operational_absorbed_amount": 6800.00,
      "idle_capacity_amount": 1700.00,
      "accumulated_amount": 8500.00,
      "net_book_value": 76500.00,
      "is_posted": true,
      "posted_at": "2025-12-31T23:59:59Z",
      "notes": "Cierre ejercicio 2025: 680h trabajadas (tarifa 10€/h). 170h subactividad."
    }
  ]
}
```

---

## **SUBTAREA 4.2: `POST /api/assets/{assetId}/amortizations/generate-plan` (SIMULAR/GENERAR PLAN)**

- **Método:** `POST`
- **Ruta:** `/api/assets/{assetId}/amortizations/generate-plan`
- **Payload (`GenerateAmortizationPlanRequest`):**

```json
{
  "acquisition_value": 85000.00,
  "residual_value": 0.00,
  "amortization_years": 10,
  "start_date": "2025-01-01",
  "estimated_annual_hours": 850,
  "period_type": "ANNUAL"
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "AMORTIZATION_PLAN_GENERATED_SUCCESSFULLY",
  "data": {
    "annual_quota": 8500.00,
    "hourly_rate": 10.00,
    "periods_count": 10,
    "plan_items": [
      {
        "fiscal_year": 2025,
        "period_type": "ANNUAL",
        "period_number": 1,
        "period_start_date": "2025-01-01",
        "period_end_date": "2025-12-31",
        "quota": 8500.00,
        "accumulated": 8500.00,
        "net_book_value": 76500.00
      }
    ]
  }
}
```

---

## **SUBTAREA 4.3: `PATCH /api/assets/{assetId}/amortizations/{id}` (AJUSTAR PERIODO)**

- **Método:** `PATCH`
- **Ruta:** `/api/assets/{assetId}/amortizations/{id}`
- **Payload (`UpdateAssetAmortizationRequest`):**

```json
{
  "operational_absorbed_amount": 7200.00,
  "idle_capacity_amount": 1300.00,
  "notes": "Reajuste manual por horas extraordinarias de cosecha"
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "AMORTIZATION_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "operational_absorbed_amount": 7200.00,
    "idle_capacity_amount": 1300.00
  }
}
```

---

## **SUBTAREA 4.4: `POST /api/assets/{assetId}/amortizations/{id}/post` (CERRAR EN PYG)**

- **Método:** `POST`
- **Ruta:** `/api/assets/{assetId}/amortizations/{id}/post`
- **Payload (`PostAssetAmortizationRequest`):**

```json
{
  "operational_absorbed_amount": 6800.00,
  "idle_capacity_amount": 1700.00,
  "notes": "Cierre definitivo ejercicio fiscal 2026 asentado en PyG"
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "AMORTIZATION_POSTED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "is_posted": true,
    "posted_at": "2026-12-31T23:59:59Z"
  }
}
```

---

## **SUBTAREA 4.5: `GET /api/projects/{projectId}/amortization-summary` (RESUMEN PROYECTO)**

- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/amortization-summary?fiscal_year=2026`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": {
    "project_id": 1,
    "fiscal_year": 2026,
    "total_assets_count": 12,
    "total_acquisition_value": 450000.00,
    "total_period_quota": 45000.00,
    "total_operational_absorbed": 36000.00,
    "total_idle_capacity": 9000.00,
    "total_accumulated": 135000.00,
    "total_net_book_value": 315000.00
  }
}
```
