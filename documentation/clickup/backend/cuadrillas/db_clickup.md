## **TAREA 1: TABLAS DE DEFINICIÓN Y COMPOSICIÓN DIARIA DE CUADRILLAS (CREW MANAGEMENT ENGINE)**

**Descripción General:**
Implementar las 3 tablas relacionales en MySQL (`api_2026`) para gestionar la estructura de cuadrillas de proyecto y su composición diaria en campo (Pasar Lista / Roll Call). Esta arquitectura separa la entidad permanente (`crews`) de la jornada de trabajo (`crew_daily`) y sus líneas de asistencia (`crew_daily_workers`), soportando sincronización Offline-First bidireccional mediante `client_uuid`.

---

## **SUBTAREA 1.1: TABLA `crews` (DEFINICIÓN DE CUADRILLA DE PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Una cuadrilla es una unidad organizativa estable vinculada al proyecto (empresa agrícola), independiente de las campañas agrícolas o de los trabajadores cambiantes que la compongan cada día.
- **¿Para qué?** Almacena el maestro de cuadrillas del proyecto con su código identificativo único y soporta creación offline desde el móvil con `client_uuid`.

| **Campo** | **Tipo MySQL** | **Nulo** | **Default**                                 | **Descripción**                                               |
| :-------------- | :------------------- | :------------- | :------------------------------------------------ | :------------------------------------------------------------------- |
| `id`          | `BIGINT UNSIGNED`  | NO             | AUTO_INCREMENT                                    | Clave primaria canónica en MySQL                                    |
| `client_uuid` | `CHAR(36)`         | SÍ            | `NULL`                                          | UUID v4 generado en la app móvil para inserciones offline           |
| `project_id`  | `BIGINT UNSIGNED`  | NO             | -                                                 | FK -> `projects.id` (Proyecto/Empresa propietario de la cuadrilla) |
| `code`        | `VARCHAR(20)`      | NO             | -                                                 | Código visible de la cuadrilla (ej: `CUA-01`, `CUA-02`)         |
| `name`        | `VARCHAR(100)`     | NO             | -                                                 | Nombre descriptivo (ej: `Cuadrilla Finca Norte - Recolección`)    |
| `description` | `TEXT`             | SÍ            | `NULL`                                          | Observaciones opcionales                                             |
| `is_active`   | `TINYINT(1)`       | NO             | `1`                                             | Estado activo/inactivo de la cuadrilla                               |
| `created_at`  | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación                                                   |
| `updated_at`  | `TIMESTAMP`        | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de última modificación                                       |

```sql
CREATE TABLE `crews` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `code` VARCHAR(20) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_crews_client_uuid_unique` (`client_uuid`),
  UNIQUE KEY `idx_crews_project_code_unique` (`project_id`, `code`),
  KEY `idx_crews_project_active` (`project_id`, `is_active`),
  CONSTRAINT `fk_crews_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.2: TABLA `crew_daily` (JORNADA DIARIA DE LA CUADRILLA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Una cuadrilla trabaja en días concretos dentro de una campaña agrícola específica. La composición de personal varía día a día.
- **¿Para qué?** Representa la cabecera del parte diario de cuadrilla para una fecha y campaña, sirviendo de anclaje para el control de asistencia (Pasar Lista) y el posterior Diario de Cuadrilla.

| **Campo**        | **Tipo MySQL**                    | **Nulo** | **Default**                                 | **Descripción**                                       |
| :--------------------- | :-------------------------------------- | :------------- | :------------------------------------------------ | :----------------------------------------------------------- |
| `id`                 | `BIGINT UNSIGNED`                     | NO             | AUTO_INCREMENT                                    | Clave primaria canónica de la jornada                       |
| `client_uuid`        | `CHAR(36)`                            | SÍ            | `NULL`                                          | UUID v4 generado en la app móvil para conciliación offline |
| `crew_id`            | `BIGINT UNSIGNED`                     | NO             | -                                                 | FK -> `crews.id` (Cuadrilla asociada)                      |
| `campaign_id`        | `BIGINT UNSIGNED`                     | NO             | -                                                 | FK -> `campaigns.id` (Campaña agrícola activa)           |
| `date`               | `DATE`                                | NO             | -                                                 | Fecha de la jornada laboral (`YYYY-MM-DD`)                 |
| `foreman_subject_id` | `BIGINT UNSIGNED`                     | SÍ            | `NULL`                                          | FK -> `subjects.id` (Encargado/Capataz que pasa lista)     |
| `status`             | `ENUM('OPEN', 'CLOSED', 'VALIDATED')` | NO             | `'OPEN'`                                        | Estado de la jornada                                         |
| `notes`              | `TEXT`                                | SÍ            | `NULL`                                          | Incidencias generales del día                               |
| `created_at`         | `TIMESTAMP`                           | NO             | `CURRENT_TIMESTAMP`                             | Fecha de creación del registro                              |
| `updated_at`         | `TIMESTAMP`                           | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                                      |

```sql
CREATE TABLE `crew_daily` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `crew_id` BIGINT UNSIGNED NOT NULL,
  `campaign_id` BIGINT UNSIGNED NOT NULL,
  `date` DATE NOT NULL,
  `foreman_subject_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `status` ENUM('OPEN', 'CLOSED', 'VALIDATED') NOT NULL DEFAULT 'OPEN',
  `notes` TEXT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_crew_daily_client_uuid_unique` (`client_uuid`),
  UNIQUE KEY `idx_crew_daily_crew_campaign_date` (`crew_id`, `campaign_id`, `date`),
  KEY `idx_crew_daily_campaign_date` (`campaign_id`, `date`),
  KEY `idx_crew_daily_foreman` (`foreman_subject_id`),
  CONSTRAINT `fk_crew_daily_crew` FOREIGN KEY (`crew_id`) REFERENCES `crews` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_crew_daily_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `campaigns` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_crew_daily_foreman` FOREIGN KEY (`foreman_subject_id`) REFERENCES `subjects` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.3: TABLA `crew_daily_workers` (LÍNEAS DE ASISTENCIA Y COMPOSICIÓN DIARIA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El encargado marca qué operarios asisten cada día, cuántas horas estándar trabajan y si provienen de plantilla fija, eventual o ETT/Servicio externo.
- **¿Para qué?** Registra cada trabajador asistente a la jornada con su contrato activo asociado, su tipo laboral y el estado de asistencia (`PRESENT`, `ABSENT`, `JUSTIFIED_ABSENCE`, `LATE`).

| **Campo**       | **Tipo MySQL**                               | **Nulo** | **Default**                                 | **Descripción**                                     |
| :-------------------- | :------------------------------------------------- | :------------- | :------------------------------------------------ | :--------------------------------------------------------- |
| `id`                | `BIGINT UNSIGNED`                                | NO             | AUTO_INCREMENT                                    | Clave primaria de la línea de asistencia                  |
| `client_uuid`       | `CHAR(36)`                                       | SÍ            | `NULL`                                          | UUID v4 generado en la app móvil                          |
| `crew_daily_id`     | `BIGINT UNSIGNED`                                | NO             | -                                                 | FK -> `crew_daily.id` (Jornada diaria de cuadrilla)      |
| `subject_id`        | `BIGINT UNSIGNED`                                | NO             | -                                                 | FK -> `subjects.id` (Operario/Persona física)           |
| `contract_id`       | `BIGINT UNSIGNED`                                | SÍ            | `NULL`                                          | FK -> `contracts.id` (Contrato laboral activo vinculado) |
| `worker_type`       | `ENUM('FIXED', 'EVENTUAL', 'EXTERNAL')`          | NO             | `'EVENTUAL'`                                    | Naturaleza de la contratación                             |
| `attendance_status` | `ENUM('PRESENT', 'ABSENT', 'JUSTIFIED', 'LATE')` | NO             | `'PRESENT'`                                     | Estado de presencia en el pase de lista                    |
| `standard_hours`    | `DECIMAL(4,2)`                                   | NO             | `8.00`                                          | Horas pactadas para la jornada (heredadas de contrato)     |
| `actual_hours`      | `DECIMAL(4,2)`                                   | NO             | `8.00`                                          | Horas reales de trabajo efectivo                           |
| `extra_hours`       | `DECIMAL(4,2)`                                   | NO             | `0.00`                                          | Horas extraordinarias realizadas                           |
| `notes`             | `VARCHAR(255)`                                   | SÍ            | `NULL`                                          | Justificación o nota individual                           |
| `created_at`        | `TIMESTAMP`                                      | NO             | `CURRENT_TIMESTAMP`                             | Fecha de registro                                          |
| `updated_at`        | `TIMESTAMP`                                      | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de modificación                                     |

```sql
CREATE TABLE `crew_daily_workers` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `crew_daily_id` BIGINT UNSIGNED NOT NULL,
  `subject_id` BIGINT UNSIGNED NOT NULL,
  `contract_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `worker_type` ENUM('FIXED', 'EVENTUAL', 'EXTERNAL') NOT NULL DEFAULT 'EVENTUAL',
  `attendance_status` ENUM('PRESENT', 'ABSENT', 'JUSTIFIED', 'LATE') NOT NULL DEFAULT 'PRESENT',
  `standard_hours` DECIMAL(4,2) NOT NULL DEFAULT 8.00,
  `actual_hours` DECIMAL(4,2) NOT NULL DEFAULT 8.00,
  `extra_hours` DECIMAL(4,2) NOT NULL DEFAULT 0.00,
  `notes` VARCHAR(255) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_crew_daily_workers_client_uuid_unique` (`client_uuid`),
  UNIQUE KEY `idx_crew_daily_worker_unique` (`crew_daily_id`, `subject_id`),
  KEY `idx_crew_daily_workers_subject` (`subject_id`),
  KEY `idx_crew_daily_workers_contract` (`contract_id`),
  KEY `idx_crew_daily_workers_status` (`attendance_status`),
  CONSTRAINT `fk_crew_daily_workers_daily` FOREIGN KEY (`crew_daily_id`) REFERENCES `crew_daily` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_crew_daily_workers_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_crew_daily_workers_contract` FOREIGN KEY (`contract_id`) REFERENCES `contracts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

---

## **TAREA 2: EXTENSIÓN DE CONTROL Y AUDITORÍA EN TABLA `subjects`**

**Descripción General:**
Añadir columnas de trazabilidad y gobernanza de RRHH en la tabla existente `subjects` para distinguir trabajadores creados desde la app móvil pendientes de formalización laboral.

---

## **SUBTAREA 2.1: COLUMNAS DE AUDITORÍA Y ESTADO RRHH EN `subjects`**

**Objetivo:** Permitir que los operarios dados de alta en campo desde la app móvil queden marcados con estado `PENDING_VALIDATION` para su revisión en la oficina de RRHH.

| **Campo**          | **Tipo MySQL**                                    | **Nulo** | **Default** | **Descripción**                                      |
| :----------------------- | :------------------------------------------------------ | :------------- | :---------------- | :---------------------------------------------------------- |
| `hr_validation_status` | `ENUM('VALIDATED', 'PENDING_VALIDATION', 'REJECTED')` | NO             | `'VALIDATED'`   | Estado de validación por RRHH                              |
| `created_from_app`     | `TINYINT(1)`                                          | NO             | `0`             | Indica si el sujeto fue creado en campo desde el móvil     |
| `created_by_user_id`   | `BIGINT UNSIGNED`                                     | SÍ            | `NULL`          | FK -> `users.id` (Encargado que realizó el alta rápida) |

```sql
ALTER TABLE `subjects`
  ADD COLUMN `hr_validation_status` ENUM('VALIDATED', 'PENDING_VALIDATION', 'REJECTED') NOT NULL DEFAULT 'VALIDATED' AFTER `is_active`,
  ADD COLUMN `created_from_app` TINYINT(1) NOT NULL DEFAULT 0 AFTER `hr_validation_status`,
  ADD COLUMN `created_by_user_id` BIGINT UNSIGNED NULL DEFAULT NULL AFTER `created_from_app`,
  ADD KEY `idx_subjects_hr_validation` (`hr_validation_status`),
  ADD CONSTRAINT `fk_subjects_created_by_user` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
```
