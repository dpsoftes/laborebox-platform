## **TAREA 1: AÑADIR `is_irrigation` EN `task_types` (MAPA DE RIEGO `layer_parcel_irrigations`)**

**Descripción General:**
Añadir el flag booleano `is_irrigation` a la tabla `task_types` en MySQL (`api_2026`), exponerlo en los endpoints CRUD de tipos de tarea y en la sincronización móvil (`bootstrap`, `delta`, `catalogs`), para que la App móvil y el CRM determinen de forma declarativa cuándo una tarea imputa sobre sectores de riego (`layer_parcel_irrigations`) en lugar de parcelas de cultivo (`layer_parcel_crops`).

---

## **SUBTAREA 1.1: `ALTER TABLE task_types` (AÑADIR `is_irrigation`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Hasta ahora `task_types` solo distingue `is_harvest`, `is_pruning` e `is_accounting`. Sin un flag específico para riego, los clientes tendrían que hardcodear `task_type_id == 6` o prefijos de código (`6xx`), lo cual es frágil entre catálogos de distintos países (`es` / `pt`) o nuevas altas.
- **¿Para qué?** Identificar explícitamente los tipos de tarea de riego (`G6. Riego`) con `is_irrigation = 1` para que la App conmute el selector de mapa a `layer_parcel_irrigations` y el Backend valide la imputación contra sectores de riego.

| **Tabla** | **Acción** | **Elemento** | **Detalle**                                                                                         |
| :-------------- | :---------------- | :----------------- | :-------------------------------------------------------------------------------------------------------- |
| `task_types`  | Añadir columna   | `is_irrigation`  | `TINYINT(1) NOT NULL DEFAULT 0 AFTER is_accounting` (`1` = imputa sobre `layer_parcel_irrigations`) |

> **Nota de migración de datos:** En los catálogos ya sembrados (`es` / `pt`), actualizar a `is_irrigation = 1` el tipo correspondiente a `G6. Riego` en la misma migración o seeder idempotente.

```sql
ALTER TABLE `task_types`
  ADD COLUMN `is_irrigation` TINYINT(1) NOT NULL DEFAULT 0 AFTER `is_accounting`;
```

**Esquema resultante de referencia (`task_types`):**

```sql
CREATE TABLE `task_types` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `country_code` VARCHAR(2) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `is_harvest` TINYINT(1) NOT NULL DEFAULT 0,
  `is_pruning` TINYINT(1) NOT NULL DEFAULT 0,
  `is_accounting` TINYINT(1) NOT NULL DEFAULT 0,
  `is_irrigation` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_task_type_country` (`country_code`),
  KEY `idx_task_type_status` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **SUBTAREA 1.2: ACTUALIZACIÓN DE ENDPOINTS CRUD, LISTADOS Y SYNC DE `task_types`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El CRM gestiona los tipos de tarea mediante los endpoints CRUD (`/api/task-types*`) y los listados dinámicos (`/api/task-types/list` y `/api/task-types/simple-list`), mientras que la App móvil los descarga mediante `/api/app/sync/bootstrap`, `/api/app/sync/delta` y `/api/app/sync/catalogs`.
- **¿Para qué?** Garantizar que `is_irrigation` se pueda crear, consultar, filtrar y modificar desde el CRM y viaje en todas las respuestas de sincronización móvil.

| **Endpoint**                  | **Capa / Clases en `api_2026`**                                                      | **Cambio requerido**                                              |
| :---------------------------------- | :------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| `POST /api/task-types`            | `TaskTypeController::store` · `CreateTaskTypeRequest` · `TaskTypeResource`           | Aceptar `is_irrigation` (default `false`) y devolverlo              |
| `GET /api/task-types/{id}`        | `TaskTypeController::show` · `TaskTypeResource`                                         | Exponer `is_irrigation` en el recurso                                 |
| `PATCH /api/task-types/{id}`      | `TaskTypeController::update` · `UpdateTaskTypeRequest` · `TaskTypeResource`          | Aceptar `is_irrigation` (`sometimes\|boolean`) y devolverlo          |
| `POST /api/task-types/list`       | `TaskTypeListDefinition` · `TaskTypeListResource` *(y `TaskTypeController::index`)* | Añadir `is_irrigation` a `searchable`, `filterable` y al recurso |
| `GET /api/task-types/simple-list` | `TaskTypeSimpleListDefinition` · `TaskTypeSimpleListResource`                           | Exponer `is_irrigation` en el recurso                                 |
| `POST /api/app/sync/bootstrap`    | `SyncBootstrapService` · `TaskTypeSyncResource`                                         | Exponer `is_irrigation` en `data.task_types[]`                      |
| `GET /api/app/sync/delta`         | `DeltaProjectorRegistry` · `TaskTypeSyncResource`                                       | Exponer `is_irrigation` en `changes.task_types`                     |
| `GET /api/app/sync/catalogs`      | `TaskTypeSyncResource`                                                                     | Exponer `is_irrigation` en `task_types[]`                           |

**Cambios requeridos en `api_2026`:**

1. **Modelo (`App\Tasks\Task\Models\TaskType`):** añadir `'is_irrigation'` a `$fillable` y `'is_irrigation' => 'boolean'` en `casts()`.
2. **Requests (`CreateTaskTypeRequest` y `UpdateTaskTypeRequest`):** aceptar `'is_irrigation' => ['sometimes', 'boolean']` (valor por defecto `false` en creación).
3. **Recursos CRUD y Listados (`TaskTypeResource`, `TaskTypeListResource`, `TaskTypeSimpleListResource`):** incluir `'is_irrigation' => (bool) $this->is_irrigation`.
4. **Definición de Listado (`TaskTypeListDefinition` y `TaskTypeController::index`):** añadir `'is_irrigation'` en `searchable` y `'is_irrigation' => 'is_irrigation'` en `filterable`.
5. **Recurso Sync (`App\Sync\Pull\Resources\TaskTypeSyncResource`):** incluir `'is_irrigation' => (bool) $this->is_irrigation` para `bootstrap`, `delta` y `catalogs`.

- **Request `POST /api/task-types`:**

```json
{
  "country_code": "es",
  "name": "G6. Riego",
  "is_harvest": false,
  "is_pruning": false,
  "is_accounting": false,
  "is_irrigation": true,
  "is_active": true
}
```

- **Item en `data.task_types[]` (`POST /api/app/sync/bootstrap` y `SyncTaskTypeItem`):**

```json
{
  "id": 6,
  "country_code": "es",
  "name": "G6. Riego",
  "is_harvest": false,
  "is_pruning": false,
  "is_accounting": false,
  "is_irrigation": true,
  "is_active": true
}
```

---

## **TAREA 2: AÑADIR `recorded_at` EN `task_log_plots` Y REGLAS DE RIEGO EN `task_logs`**

**Descripción General:**
Añadir la columna `recorded_at` en `task_log_plots` para registrar la hora exacta del dispositivo en cada descarga/origen de tareas `is_fillings`, y completar las reglas de validación y lectura de `POST /api/app/task-logs`, `GET /api/app/task-logs/{id}` y `GET /api/app/task-logs/pending` cuando `task_types.is_irrigation = 1`.

---

## **SUBTAREA 2.1: `ALTER TABLE task_log_plots` (AÑADIR `recorded_at`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En tareas de porte/llenado (`tasks.is_fillings = 1`), un único parte diario `task_logs` agrupa varias líneas de origen (`cuadrilla + parcela + %`) en `task_log_plots`. Guardar `recorded_at` solo en la cabecera `task_logs` impide conocer la hora exacta en que se registró cada descarga individual.
- **¿Para qué?** Permitir que cada fila de `task_log_plots` almacene su propio `recorded_at` capturado desde el dispositivo en campo, manteniendo `task_logs.recorded_at` en cabecera para compatibilidad general.

| **Tabla**    | **Acción** | **Elemento** | **Detalle**                                                                                                   |
| :----------------- | :---------------- | :----------------- | :------------------------------------------------------------------------------------------------------------------ |
| `task_log_plots` | Añadir columna   | `recorded_at`    | `TIMESTAMP NULL DEFAULT NULL AFTER allocated_percentage` — hora de captura por descarga/origen (`is_fillings`) |

```sql
ALTER TABLE `task_log_plots`
  ADD COLUMN `recorded_at` TIMESTAMP NULL DEFAULT NULL AFTER `allocated_percentage`;
```

---

## **SUBTAREA 2.2: ACTUALIZACIÓN DE ENDPOINTS `/api/app/task-logs*`**

**Reglas de Negocio y Restricciones:**

1. **`POST /api/app/task-logs` — `plots[].recorded_at`:**
   - Aceptar `'plots.*.recorded_at' => ['nullable', 'date']` (formato ISO-8601) y persistirlo en `task_log_plots.recorded_at`.
2. **`POST /api/app/task-logs` — Validación de tareas de riego (`task.taskType.is_irrigation == true`):**
   - Si `task.is_unproductive == false` y `task.taskType.is_irrigation == true`, cada fila de `plots[]` debe informar `layer_parcel_irrigation_id` válido (perteneciente a una finca de la campaña/proyecto del parte) y mantener `layer_parcel_crop_id = null`.
   - Si se envía `layer_parcel_crop_id` con `is_irrigation = true` o falta `layer_parcel_irrigation_id`, rechazar con `422 Unprocessable Entity`.
3. **`GET /api/app/task-logs/{id}`:**
   - Incluir `"recorded_at"` en cada objeto de `data.plots[]`.
4. **`GET /api/app/task-logs/pending`:**
   - Al construir `plot_names[]` para cada parte en `DRAFT` o `REJECTED`, resolver los nombres tanto desde `layer_parcel_crops.cost_center_name` (cuando `layer_parcel_crop_id` no es nulo) como desde `layer_parcel_irrigations.name` (cuando `layer_parcel_irrigation_id` no es nulo).

- **Request `POST /api/app/task-logs` (ejemplo `is_fillings` con `plots[].recorded_at`):**

```json
{
  "id": null,
  "client_uuid": "550e8400-e29b-41d4-a716-446655440000",
  "row_version": 1,
  "campaign_id": 3,
  "target_campaign_id": null,
  "work_date": "2026-08-17",
  "subject_id": 42,
  "contract_id": 15,
  "task_id": 10,
  "vehicle_asset_id": 4,
  "implement_asset_id": 1,
  "fuel_tank_id": null,
  "fuel_liters": null,
  "regular_hours": 1.5,
  "extra_hours": 0.0,
  "measured_quantity": null,
  "measured_unit": null,
  "lot_uuid": null,
  "recorded_at": "2026-08-17T10:30:00Z",
  "status": "DRAFT",
  "notes": "Porte a tolva",
  "plots": [
    {
      "client_uuid": "550e8400-e29b-41d4-a716-446655440001",
      "layer_parcel_crop_id": 18,
      "layer_parcel_irrigation_id": null,
      "crew_daily_id": 7,
      "worked_area_ha": null,
      "allocated_percentage": 50.0,
      "recorded_at": "2026-08-17T09:45:00Z"
    },
    {
      "client_uuid": "550e8400-e29b-41d4-a716-446655440002",
      "layer_parcel_crop_id": 22,
      "layer_parcel_irrigation_id": null,
      "crew_daily_id": 9,
      "worked_area_ha": null,
      "allocated_percentage": 50.0,
      "recorded_at": "2026-08-17T10:30:00Z"
    }
  ],
  "treatment": null
}
```

- **Response `200 OK` en `GET /api/app/task-logs/pending` (incluyendo parte de riego):**

```json
{
  "error": false,
  "message": "TASK_LOGS_PENDING_RETRIEVED",
  "data": [
    {
      "id": 105,
      "client_uuid": "660e8400-e29b-41d4-a716-446655440010",
      "task_id": 601,
      "task_type_name": "G6. Riego",
      "task_concept": "601. RIEGO",
      "plot_names": ["Sector Riego 1", "Sector Riego 2"],
      "regular_hours": 3.0,
      "extra_hours": 0.0,
      "total_hours": 3.0,
      "status": "DRAFT",
      "notes": null,
      "can_delete": true,
      "row_version": 1
    }
  ]
}
```

---

## **CRITERIOS DE ACEPTACIÓN**

1. La tabla `task_types` en MySQL contiene `is_irrigation TINYINT(1) NOT NULL DEFAULT 0` y los tipos de riego (`G6. Riego`) quedan marcados a `1`.
2. `TaskTypeResource`, `TaskTypeListResource`, `TaskTypeSimpleListResource`, `TaskTypeListDefinition` (`searchable`/`filterable`) y `TaskTypeSyncResource` exponen y filtran `is_irrigation` en `POST /api/task-types`, `GET /api/task-types/{id}`, `PATCH /api/task-types/{id}`, `POST /api/task-types/list`, `GET /api/task-types/simple-list`, `POST /api/app/sync/bootstrap`, `GET /api/app/sync/delta` y `GET /api/app/sync/catalogs`.
3. La tabla `task_log_plots` en MySQL contiene `recorded_at TIMESTAMP NULL DEFAULT NULL`.
4. `POST /api/app/task-logs` persiste y `GET /api/app/task-logs/{id}` devuelve `plots[].recorded_at`.
5. Cuando `task_types.is_irrigation = 1` y `tasks.is_unproductive = 0`, `POST /api/app/task-logs` exige `layer_parcel_irrigation_id` (con `layer_parcel_crop_id = null`) y `GET /api/app/task-logs/pending` incluye los nombres de `layer_parcel_irrigations` en `plot_names[]`.
6. Los tests de `Tasks` y `Sync` (`SyncCatalogRefreshTest`, `SyncPullEndpointsTest` y tests de `task_logs`) cubren `is_irrigation`, `plots[].recorded_at` y la resolución de `plot_names[]` para riego.
