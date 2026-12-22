## **TAREA 1: TABLAS DE INFRAESTRUCTURA DE SINCRONIZACIÓN Y AUDITORÍA (SYNC ENGINE)**

**Descripción General:**
Implementar las 3 tablas de base de datos de infraestructura en MySQL (`api_2026`) para dar soporte al motor de sincronización Offline-First de `agrogenil-app`, posibilitando descargas incrementales ultrarrápidas (*Delta Pull* basado en cursor secuencial `since_id`), auditoría y telemetría de dispositivos en campo, y bandeja de resolución asistida de conflictos de concurrencia.

---

## **SUBTAREA 1.1: TABLA `sync_changelog` (HISTORIAL DE MUTACIONES PARA DELTA PULL)**

**Objetivo:** Registrar de forma atómica e inmutable cada creación, edición o borrado ocurrido en las entidades maestras de un proyecto, permitiendo a los terminales móviles sincronizar exclusivamente las novedades mediante un cursor secuencial (`since_id`).

| **Campo** | **Tipo MySQL**                   | **Nulo** | **Default**     | **Descripción**                                                                                                                            |
| :-------------- | :------------------------------------- | :------------- | :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`          | `BIGINT UNSIGNED`                    | NO             | AUTO_INCREMENT        | Clave primaria secuencial (Cursor High Watermark`since_id`)                                                                                     |
| `project_id`  | `BIGINT UNSIGNED`                    | NO             | -                     | FK ->`projects.id` (Proyecto al que pertenece la mutación)                                                                                     |
| `campaign_id` | `BIGINT UNSIGNED`                    | SÍ            | `NULL`              | FK ->`campaigns.id` (Campaña agrícola asociada si aplica)                                                                                     |
| `entity_type` | `VARCHAR(50)`                        | NO             | -                     | Nombre de la entidad (`contracts`, `subjects`, `farms`, `layer_parcel_crops`, `assets`, `warehouses`, `tasks`, `stock_movements`) |
| `record_id`   | `BIGINT UNSIGNED`                    | NO             | -                     | ID autoincremental canónico del registro modificado en MySQL                                                                                     |
| `action`      | `ENUM('INSERT', 'UPDATE', 'DELETE')` | NO             | -                     | Tipo de operación efectuada                                                                                                                      |
| `created_at`  | `TIMESTAMP`                          | NO             | `CURRENT_TIMESTAMP` | Fecha y hora UTC del servidor al registrar el cambio                                                                                              |

```sql
CREATE TABLE `sync_changelog` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `campaign_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `entity_type` VARCHAR(50) NOT NULL,
  `record_id` BIGINT UNSIGNED NOT NULL,
  `action` ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sync_changelog_cursor` (`project_id`, `id`),
  KEY `idx_sync_changelog_campaign_cursor` (`campaign_id`, `id`),
  KEY `idx_sync_changelog_entity` (`entity_type`, `record_id`),
  KEY `idx_sync_changelog_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.2: TABLA `sync_audit_logs` (TELEMETRÍA Y AUDITORÍA DE DISPOSITIVOS)**

**Objetivo:** Monitorizar en tiempo real los accesos, latencias de sincronización, tasa de éxito, reintentos de red y errores de validación de los dispositivos móviles en campo.

| **Campo**   | **Tipo MySQL**  | **Nulo** | **Default**     | **Descripción**                                                                      |
| :---------------- | :-------------------- | :------------- | :-------------------- | :------------------------------------------------------------------------------------------ |
| `id`            | `BIGINT UNSIGNED`   | NO             | AUTO_INCREMENT        | Clave primaria                                                                              |
| `user_id`       | `BIGINT UNSIGNED`   | NO             | -                     | FK ->`users.id` (Usuario autenticado que ejecuta la sincronización)                      |
| `project_id`    | `BIGINT UNSIGNED`   | NO             | -                     | FK ->`projects.id`                                                                        |
| `device_id`     | `VARCHAR(100)`      | NO             | -                     | Identificador único del hardware/terminal móvil                                           |
| `app_version`   | `VARCHAR(20)`       | NO             | -                     | Versión de la app instalada (ej:`2.4.1+45`)                                              |
| `client_uuid`   | `CHAR(36)`          | SÍ            | `NULL`              | UUID de la mutación si la petición fue de escritura                                       |
| `entity_type`   | `VARCHAR(50)`       | NO             | -                     | Entidad involucrada o`SYNC_BOOTSTRAP` / `SYNC_DELTA`                                    |
| `action`        | `VARCHAR(20)`       | NO             | -                     | Acción:`PULL_BOOTSTRAP`, `PULL_DELTA`, `PUSH_MUTATION`, `VALIDATE`                 |
| `status`        | `VARCHAR(20)`       | NO             | -                     | Estado:`SUCCESS`, `NETWORK_RETRY`, `VALIDATION_ERROR`, `CONFLICT`, `SERVER_ERROR` |
| `http_code`     | `SMALLINT UNSIGNED` | NO             | -                     | Código de estado HTTP retornado (`200`, `201`, `409`, `422`, `500`)              |
| `latency_ms`    | `INT UNSIGNED`      | NO             | -                     | Tiempo total de procesamiento de la petición en milisegundos                               |
| `error_details` | `JSON`              | SÍ            | `NULL`              | Objeto JSON con detalles del error o stack trace                                            |
| `created_at`    | `TIMESTAMP`         | NO             | `CURRENT_TIMESTAMP` | Fecha y hora del intento de sincronización                                                 |

```sql
CREATE TABLE `sync_audit_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `device_id` VARCHAR(100) NOT NULL,
  `app_version` VARCHAR(20) NOT NULL,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `entity_type` VARCHAR(50) NOT NULL,
  `action` VARCHAR(20) NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  `http_code` SMALLINT UNSIGNED NOT NULL,
  `latency_ms` INT UNSIGNED NOT NULL,
  `error_details` JSON NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sync_audit_user` (`user_id`, `created_at`),
  KEY `idx_sync_audit_project` (`project_id`, `created_at`),
  KEY `idx_sync_audit_device` (`device_id`),
  KEY `idx_sync_audit_client_uuid` (`client_uuid`),
  KEY `idx_sync_audit_status` (`status`, `http_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.3: TABLA `sync_conflicts` (BANDEJA DE CONFLICTOS Y CONCILIACIÓN)**

**Objetivo:** Almacenar de forma segura peticiones de actualización que entraron en colisión con el estado actual del servidor (ej. imputación sobre parcelas reasignadas o stocks insuficientes) para permitir resolución asistida desde el panel CRM.

| **Campo**      | **Tipo MySQL**                                                | **Nulo** | **Default**                                 | **Descripción**                                                 |
| :------------------- | :------------------------------------------------------------------ | :------------- | :------------------------------------------------ | :--------------------------------------------------------------------- |
| `id`               | `BIGINT UNSIGNED`                                                 | NO             | AUTO_INCREMENT                                    | Clave primaria                                                         |
| `project_id`       | `BIGINT UNSIGNED`                                                 | NO             | -                                                 | FK ->`projects.id`                                                   |
| `user_id`          | `BIGINT UNSIGNED`                                                 | NO             | -                                                 | FK ->`users.id` (Operario/Encargado que envió la mutación)         |
| `entity_type`      | `VARCHAR(50)`                                                     | NO             | -                                                 | Tipo de entidad en conflicto (`stock_movements`, etc.)               |
| `server_id`        | `BIGINT UNSIGNED`                                                 | SÍ            | `NULL`                                          | ID canónico del registro en MySQL                                     |
| `client_uuid`      | `CHAR(36)`                                                        | SÍ            | `NULL`                                          | UUID cliente de origen                                                 |
| `server_payload`   | `JSON`                                                            | SÍ            | `NULL`                                          | Snapshot JSON del registro tal como está actualmente en el servidor   |
| `client_payload`   | `JSON`                                                            | NO             | -                                                 | Payload JSON que el dispositivo intentó aplicar                       |
| `conflict_reason`  | `VARCHAR(255)`                                                    | NO             | -                                                 | Causa del conflicto (ej:`INSUFFICIENT_STOCK`, `ALREADY_PROCESSED`) |
| `status`           | `ENUM('PENDING', 'RESOLVED_AUTO', 'RESOLVED_MANUAL', 'REJECTED')` | NO             | `'PENDING'`                                     | Estado de conciliación                                                |
| `resolved_by`      | `BIGINT UNSIGNED`                                                 | SÍ            | `NULL`                                          | FK ->`users.id` (Administrador que resolvió la discrepancia)        |
| `resolved_at`      | `TIMESTAMP`                                                       | SÍ            | `NULL`                                          | Fecha y hora de la resolución                                         |
| `resolution_notes` | `TEXT`                                                            | SÍ            | `NULL`                                          | Justificación técnica de la resolución aplicada                     |
| `created_at`       | `TIMESTAMP`                                                       | NO             | `CURRENT_TIMESTAMP`                             | Fecha de detección del conflicto                                      |
| `updated_at`       | `TIMESTAMP`                                                       | NO             | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Fecha de actualización                                                |

```sql
CREATE TABLE `sync_conflicts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `entity_type` VARCHAR(50) NOT NULL,
  `server_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `server_payload` JSON NULL DEFAULT NULL,
  `client_payload` JSON NOT NULL,
  `conflict_reason` VARCHAR(255) NOT NULL,
  `status` ENUM('PENDING', 'RESOLVED_AUTO', 'RESOLVED_MANUAL', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  `resolved_by` BIGINT UNSIGNED NULL DEFAULT NULL,
  `resolved_at` TIMESTAMP NULL DEFAULT NULL,
  `resolution_notes` TEXT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sync_conflicts_pending` (`project_id`, `status`),
  KEY `idx_sync_conflicts_user` (`user_id`),
  KEY `idx_sync_conflicts_entity` (`entity_type`, `server_id`),
  KEY `idx_sync_conflicts_uuid` (`client_uuid`),
  CONSTRAINT `fk_sync_conflicts_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_sync_conflicts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_sync_conflicts_resolver` FOREIGN KEY (`resolved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

---

## **TAREA 2: INCORPORACIÓN DE `client_uuid` EN TABLAS EXISTENTES DEL BACKEND (`api_2026`)**

**Descripción General:**
Añadir la columna `client_uuid` con índice único en las tablas transaccionales existentes en `api_2026` que pueden recibir inserciones directas desde el móvil, garantizando idempotencia total en reintentos de red.

> [!IMPORTANT]
> **Nota de Contexto del Backend:**
> Las tablas operativas de campo (`daily_crews`, `daily_tasks`, `tickets`, `ticket_comments`, etc.) **aún no existen en `api_2026`**. Se crearán desde cero en la siguiente fase de desarrollo incluyendo ya su columna `client_uuid` nativa en su DDL inicial.
> Esta tarea aplica exclusivamente a las tablas **actualmente existentes** en `api_2026`.

---

## **SUBTAREA 2.1: TABLA `stock_movements` (CONSUMOS Y MOVIMIENTOS DE ALMACÉN EN CAMPO)**

**Objetivo:** Evitar la duplicidad de consumos de combustible, fitosanitarios o fertilizantes imputados desde la app móvil si hay microcortes de red tras el guardado.

| **Campo** | **Tipo MySQL** | **Nulo** | **Default** | **Descripción**                                  |
| :-------------- | :------------------- | :------------- | :---------------- | :------------------------------------------------------ |
| `client_uuid` | `CHAR(36)`         | SÍ            | `NULL`          | UUID v4 generado en la app móvil. Único en el sistema |

```sql
ALTER TABLE `stock_movements`
  ADD COLUMN `client_uuid` CHAR(36) NULL DEFAULT NULL AFTER `id`,
  ADD UNIQUE KEY `idx_stock_movements_client_uuid_unique` (`client_uuid`);
```

---

## **SUBTAREA 2.2: TABLA `delivery_notes` (CABECERAS DE ALBARANES DE ENTRADA)**

**Objetivo:** Permitir la creación de albaranes de entrada de material o combustible desde el móvil con correlación segura de idempotencia.

| **Campo** | **Tipo MySQL** | **Nulo** | **Default** | **Descripción**                      |
| :-------------- | :------------------- | :------------- | :---------------- | :------------------------------------------ |
| `client_uuid` | `CHAR(36)`         | SÍ            | `NULL`          | UUID v4 generado para el albarán en la app |

```sql
ALTER TABLE `delivery_notes`
  ADD COLUMN `client_uuid` CHAR(36) NULL DEFAULT NULL AFTER `id`,
  ADD UNIQUE KEY `idx_delivery_notes_client_uuid_unique` (`client_uuid`);
```

---

## **SUBTAREA 2.3: TABLA `subjects` (ALTA RÁPIDA DE TRABAJADORES Y SUJETOS EN CAMPO)**

**Objetivo:** Permitir el alta rápida de nuevos trabajadores en campo desde la app móvil en escenarios sin cobertura (Offline-First), garantizando idempotencia, correlación unívoca e integración con la validación de RRHH.

| **Campo** | **Tipo MySQL** | **Nulo** | **Default** | **Descripción** |
| :--- | :--- | :--- | :--- | :--- |
| `client_uuid` | `CHAR(36)` | SÍ | `NULL` | UUID v4 generado en la app móvil para el sujeto. Único en el sistema |

```sql
ALTER TABLE `subjects`
  ADD COLUMN `client_uuid` CHAR(36) NULL DEFAULT NULL AFTER `id`,
  ADD UNIQUE KEY `idx_subjects_client_uuid_unique` (`client_uuid`);
```

---

---

## **TAREA 3: POBLADO AUTOMÁTICO DE `sync_changelog` MEDIANTE ELOQUENT OBSERVERS**

**Descripción General:**
Implementar un Trait/Observer en Laravel (`api_2026`) que intercepte los eventos `created`, `updated` y `deleted` en las entidades maestras existentes para insertar automáticamente el registro correspondiente en `sync_changelog` y emitir el evento ligero de invalidación WebSocket a través de Laravel Reverb.

---

## **SUBTAREA 3.1: CATÁLOGO DE MODELOS ELOQUENT EXISTENTES EN `api_2026`**

**Objetivo:** Conectar el observer a los modelos existentes del backend:

1. **Gestión Laboral y Sujetos:**
   - `Contract` (`contracts` - contratos activos con sus fechas `start_date` y `termination_date`)
   - `Subject` (`subjects` - trabajadores, proveedores y ETTs)
   - `JobPosition` (`job_positions` - puestos de trabajo)
2. **Estructura Agrícola y Parcelas:**
   - `Project` (`projects`)
   - `Campaign` (`campaigns`)
   - `Farm` (`farms`)
   - `SigpacPlot` (`sigpac_plots`)
   - `LayerParcelCrop` (`layer_parcel_crops`)
   - `LayerParcelIrrigation` (`layer_parcel_irrigations`)
   - `CropType` (`crop_types`)
   - `CropVariety` (`crop_varieties`)
3. **Maquinaria y Activos:**
   - `Asset` (`assets`)
   - `ProjectAsset` (`project_assets`)
4. **Catálogos Técnicos y Almacenes:**
   - `TaskType` (`task_types`)
   - `Task` (`tasks`)
   - `Warehouse` (`warehouses`)
   - `Tank` (`tanks`)
   - `PhytosanitaryProduct` (`phytosanitary_products`)
   - `FertilizerProduct` (`fertilizer_products`)
   - `GeneralProduct` (`general_products`)
   - `WarehouseStock` (`warehouse_stocks`)
   - `StockMovement` (`stock_movements`)

---

## **SUBTAREA 3.2: LÓGICA ELOQUENT DEL TRAIT `Syncable`**

**Objetivo:** Proporcionar un Trait reutilizable para los modelos Eloquent de Laravel:

```php
namespace App\Traits;

use App\Models\SyncChangelog;
use App\Events\MasterDataUpdatedEvent;

trait Syncable
{
    public static function bootSyncable(): void
    {
        static::created(function ($model) {
            static::recordSyncMutation($model, 'INSERT');
        });

        static::updated(function ($model) {
            static::recordSyncMutation($model, 'UPDATE');
        });

        static::deleted(function ($model) {
            static::recordSyncMutation($model, 'DELETE');
        });
    }

    protected static function recordSyncMutation($model, string $action): void
    {
        $projectId = $model->project_id ?? (method_exists($model, 'resolveProjectId') ? $model->resolveProjectId() : 0);
        $campaignId = $model->campaign_id ?? null;

        $changelog = SyncChangelog::create([
            'project_id'  => (int) $projectId,
            'campaign_id' => $campaignId ? (int) $campaignId : null,
            'entity_type' => $model->getTable(),
            'record_id'   => $model->getKey(),
            'action'      => $action,
            'created_at'  => now(),
        ]);

        // Difusión ligera en tiempo real mediante Laravel Reverb si aplica a un proyecto activo
        if ($projectId > 0) {
            event(new MasterDataUpdatedEvent(
                projectId: (int) $projectId,
                entityType: $model->getTable(),
                timestamp: now()->timestamp,
                action: $action
            ));
        }
    }
}
```

---

---

## **TAREA 4: POLÍTICA DE RENDIMIENTO, ÍNDICES Y PURGA DE REGISTROS**

**Descripción General:**
Asegurar que las tablas de changelog y logs no degraden el rendimiento de MySQL a largo plazo mediante índices óptimos y comandos programados de purga de registros antiguos.

---

## **SUBTAREA 4.1: ÍNDICES COMPUESTOS PARA RESPUESTA < 5MS EN DELTA PULL**

**Objetivo:** Optimizar la consulta central `GET /api/app/sync/delta?project_id=X&since_id=Y`:

```sql
-- La consulta ejecutada por Laravel:
-- SELECT * FROM sync_changelog WHERE project_id = ? AND id > ? ORDER BY id ASC LIMIT 500;
-- Utiliza el índice compuesto `idx_sync_changelog_cursor` (`project_id`, `id`) ejecutando una búsqueda directa en B-Tree.
```

---

## **SUBTAREA 4.2: COMANDO PROGRAMADO DE PURGA (`sync:prune-logs`)**

**Objetivo:** Crear un comando programado en Laravel (`app/Console/Commands/PruneSyncLogs.php`) ejecutado diariamente vía Cron:

* **`sync_audit_logs`:** Eliminar registros con más de **60 días** de antigüedad.
* **`sync_changelog`:** Eliminar registros con más de **180 días** de antigüedad.
* **`sync_conflicts`:** Conservar registros en estado `RESOLVED_*` o `REJECTED` durante **90 días**; los `PENDING` nunca se eliminan automáticamente.

```php
// En app/Console/Kernel.php o routes/console.php
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Facades\DB;

Schedule::call(function () {
    // 1. Purga de logs de auditoría (> 60 días)
    DB::table('sync_audit_logs')->where('created_at', '<', now()->subDays(60))->delete();

    // 2. Purga de changelog antiguo (> 180 días)
    DB::table('sync_changelog')->where('created_at', '<', now()->subDays(180))->delete();

    // 3. Purga de conflictos resueltos (> 90 días)
    DB::table('sync_conflicts')
        ->whereIn('status', ['RESOLVED_AUTO', 'RESOLVED_MANUAL', 'REJECTED'])
        ->where('updated_at', '<', now()->subDays(90))
        ->delete();
})->dailyAt('03:30');
```








