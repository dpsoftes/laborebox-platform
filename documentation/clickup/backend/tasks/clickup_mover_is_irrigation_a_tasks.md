## **TAREA: MOVER `is_irrigation` DE `task_types` A `tasks` E INCOMPATIBILIDAD CON `is_fillings`**

**Descripción General:**
Mover el flag booleano `is_irrigation` desde `task_types` a la tabla `tasks` en MySQL (`api_2026`), establecer la incompatibilidad mutua entre `tasks.is_irrigation = 1` y `tasks.is_fillings = 1`, actualizar los endpoints CRUD/listados/sync de `tasks` y `task_types`, y simplificar `TaskLogWriteGuard::assertTaskRules` para que lea `$task->is_irrigation` directamente sin depender de `task_types`.

---

## **SUBTAREA 1.1: MIGRACIÓN DE BASE DE DATOS (`tasks` + `task_types`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Todos los flags que gobiernan el comportamiento del parte de trabajo (`is_unproductive`, `is_treatment`, `is_fillings`, `split_by_plots`, `requires_vehicle`, etc.) viven en `tasks`. Mantener `is_irrigation` en `task_types` obliga a cruzar dos tablas en `TaskLogWriteGuard::assertTaskRules` y permite configuraciones contradictorias (`task_types.is_irrigation = 1` junto con `tasks.is_fillings = 1`), que son imposibles de imputar simultáneamente porque una exige `layer_parcel_irrigation_id` con `layer_parcel_crop_id = NULL` y la otra exige `layer_parcel_crop_id` + `crew_daily_id` + `allocated_percentage > 0`.
- **¿Para qué?** Unificar el flag de riego en `tasks.is_irrigation`, blindar en base de datos la exclusión mutua con `is_fillings` y eliminar `is_irrigation` de `task_types` (antes de que CRM y App móvil lo consuman).

| **Tabla** | **Acción**    | **Elemento**                | **Detalle**                                                                                                             |
| :-------------- | :------------------- | :-------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| `tasks`       | Añadir columna      | `is_irrigation`                 | `TINYINT(1) NOT NULL DEFAULT 0 AFTER is_fillings` (`1` = imputa sobre `layer_parcel_irrigations`)                       |
| `tasks`       | Migrar datos         | `UPDATE tasks`                  | Marcar `is_irrigation = 1` en las tareas cuyo `task_type` tenga actualmente `is_irrigation = 1` (y `is_fillings = 0`) |
| `tasks`       | Añadir restricción | `chk_tasks_irrigation_fillings` | `CHECK (NOT (is_irrigation = 1 AND is_fillings = 1))`                                                                       |
| `task_types`  | Eliminar columna     | `is_irrigation`                 | `DROP COLUMN is_irrigation`                                                                                                 |

```sql
ALTER TABLE `tasks`
  ADD COLUMN `is_irrigation` TINYINT(1) NOT NULL DEFAULT 0 AFTER `is_fillings`;

UPDATE `tasks` t
INNER JOIN `task_types` tt ON tt.id = t.task_type_id
SET t.is_irrigation = 1
WHERE tt.is_irrigation = 1
  AND t.is_fillings = 0;

ALTER TABLE `tasks`
  ADD CONSTRAINT `chk_tasks_irrigation_fillings`
  CHECK (NOT (`is_irrigation` = 1 AND `is_fillings` = 1));

ALTER TABLE `task_types`
  DROP COLUMN `is_irrigation`;
```

---

## **SUBTAREA 1.2: ACTUALIZACIÓN DE ENDPOINTS CRUD, LISTADOS Y SYNC (`tasks` Y `task_types`)**

**Cambios requeridos en `api_2026`:**

1. **Revertir `is_irrigation` en el módulo `TaskType`:**
   - `App\Tasks\Task\Models\TaskType`: eliminar `'is_irrigation'` de `$fillable` y `casts()`.
   - `CreateTaskTypeRequest` y `UpdateTaskTypeRequest`: eliminar la regla `'is_irrigation'`.
   - `TaskTypeResource`, `TaskTypeListResource`, `TaskTypeSimpleListResource`: eliminar `'is_irrigation'`.
   - `TaskTypeListDefinition` y `TaskTypeController::index`: eliminar `'is_irrigation'` de `searchable` y `filterable`.
   - `App\Sync\Pull\Resources\TaskTypeSyncResource`: eliminar `'is_irrigation'` (impacta `bootstrap`, `delta` y `catalogs`).
2. **Incorporar `is_irrigation` en el módulo `Task`:**
   - `App\Tasks\Task\Models\Task`: añadir `'is_irrigation'` a `$fillable` y `'is_irrigation' => 'boolean'` en `casts()`.
   - `CreateTaskRequest` y `UpdateTaskRequest`: aceptar `'is_irrigation' => 'nullable|boolean'` (default `false` en creación) y validar incompatibilidad con `is_fillings = true` devolviendo `422 Unprocessable Entity`.
   - `TaskResource`, `TaskListResource`: incluir `'is_irrigation' => (bool) $this->is_irrigation`.
   - `App\Sync\Pull\Resources\TaskSyncResource`: incluir `'is_irrigation' => (bool) $this->is_irrigation` en `data.tasks[]` (`bootstrap`, `delta`, `catalogs`).
   - `App\TaskLogs\TaskLog\Resources\TaskLogAppResource`: incluir `'is_irrigation' => (bool) $this->task->is_irrigation` dentro del objeto `task` en `GET /api/app/task-logs/{id}` y `POST /api/app/task-logs`.

| **Endpoint**                  | **Capa / Clases en `api_2026`**                | **Cambio requerido**                                                                      |
| :---------------------------------- | :----------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `POST /api/task-types`            | `CreateTaskTypeRequest` · `TaskTypeResource`      | Eliminar `is_irrigation`                                                                      |
| `GET /api/task-types/{id}`        | `TaskTypeResource`                                   | Eliminar `is_irrigation`                                                                      |
| `PATCH /api/task-types/{id}`      | `UpdateTaskTypeRequest` · `TaskTypeResource`      | Eliminar `is_irrigation`                                                                      |
| `POST /api/task-types/list`       | `TaskTypeListDefinition` · `TaskTypeListResource` | Eliminar `is_irrigation`                                                                      |
| `GET /api/task-types/simple-list` | `TaskTypeSimpleListResource`                         | Eliminar `is_irrigation`                                                                      |
| `POST /api/tasks`                 | `CreateTaskRequest` · `TaskResource`              | Aceptar `is_irrigation`, rechazar `422` si `is_fillings = true`                           |
| `GET /api/tasks/{id}`             | `TaskResource`                                       | Exponer `is_irrigation`                                                                       |
| `PATCH /api/tasks/{id}`           | `UpdateTaskRequest` · `TaskResource`              | Aceptar `is_irrigation`, rechazar `422` si la tarea resultante tiene ambos flags a `true` |
| `POST /api/tasks/list`            | `TaskListResource`                                   | Exponer `is_irrigation`                                                                       |
| `POST /api/app/sync/bootstrap`    | `TaskSyncResource` · `TaskTypeSyncResource`       | Mover `is_irrigation` de `data.task_types[]` a `data.tasks[]`                             |
| `GET /api/app/sync/delta`         | `TaskSyncResource` · `TaskTypeSyncResource`       | Mover `is_irrigation` de `changes.task_types` a `changes.tasks`                           |
| `GET /api/app/sync/catalogs`      | `TaskSyncResource` · `TaskTypeSyncResource`       | Mover `is_irrigation` de `task_types[]` a `tasks[]`                                       |
| `POST /api/app/task-logs`         | `TaskLogAppResource` · `TaskLogWriteGuard`        | Exponer `task.is_irrigation` y validar riego leyendo `$task->is_irrigation`                 |
| `GET /api/app/task-logs/{id}`     | `TaskLogAppResource`                                 | Exponer `task.is_irrigation`                                                                  |

- **Request `POST /api/tasks` (ejemplo válido de tarea de riego):**

```json
{
  "country_code": "es",
  "code": "601",
  "concept": "Riego por goteo sectorizado",
  "task_type_id": 6,
  "cost_units": ["HOUR", "M3"],
  "is_unproductive": false,
  "is_fillings": false,
  "is_irrigation": true
}
```

- **Response `422` si `is_irrigation = true` y `is_fillings = true` en `POST /api/tasks` o `PATCH /api/tasks/{id}`:**

```json
{
  "error": true,
  "message": "Una tarea no puede tener activos simultáneamente is_irrigation e is_fillings.",
  "data": null
}
```

- **Item en `data.tasks[]` (`POST /api/app/sync/bootstrap` y `SyncTaskItem`):**

```json
{
  "id": 60,
  "country_code": "es",
  "code": "601",
  "concept": "Riego por goteo sectorizado",
  "task_type_id": 6,
  "is_unproductive": false,
  "requires_vehicle": false,
  "requires_implement": false,
  "requires_fuel": false,
  "is_treatment": false,
  "is_external": false,
  "generates_delivery_note": false,
  "requires_crew": false,
  "split_by_crews": false,
  "next_campaign": false,
  "split_by_plots": true,
  "is_fillings": false,
  "is_irrigation": true,
  "cost_units": ["HOUR", "M3"],
  "notes": null,
  "is_active": true
}
```

---

## **SUBTAREA 1.3: SIMPLIFICACIÓN DE `TaskLogWriteGuard::assertTaskRules`**

**Reglas de Negocio y Restricciones:**

1. `TaskLogWriteGuard::assertTaskRules` deja de consultar `$task->taskType->is_irrigation` y evalúa directamente `$task->is_irrigation`.
2. Si `! $task->is_unproductive && $task->is_irrigation && $task->is_fillings`, cortar con `422` (`TASK_IRRIGATION_FILLINGS_CONFLICT`) antes de validar `plots[]` como defensa adicional.
3. Si `! $task->is_unproductive && $task->is_irrigation`: cada fila de `plots[]` debe informar `layer_parcel_irrigation_id` válido (perteneciente a una finca de la campaña/proyecto del parte) y mantener `layer_parcel_crop_id = null`.
4. Si `! $task->is_unproductive && $task->is_fillings`: se mantiene la validación actual de `crew_daily_id + layer_parcel_crop_id + allocated_percentage > 0`.

### **Propuesta Orientativa (Backend)**

> **Aviso de Propuesta:** El siguiente bloque es **estrictamente una propuesta orientativa** para ilustrar la regla de exclusión mutua en `UpdateTaskRequest` y `TaskLogWriteGuard`. Corresponde exclusivamente al **equipo de backend** decidir si aplicarla tal cual o utilizar otro criterio arquitectónico o técnico.

```php
<?php

// En UpdateTaskRequest::withValidator (en CreateTaskRequest basta comparar los inputs con default false)
public function withValidator($validator): void
{
    $validator->after(function ($validator): void {
        $task = \App\Tasks\Task\Models\Task::query()->find($this->route('id'));
        $isIrrigation = $this->has('is_irrigation')
            ? $this->boolean('is_irrigation')
            : (bool) ($task?->is_irrigation ?? false);
        $isFillings = $this->has('is_fillings')
            ? $this->boolean('is_fillings')
            : (bool) ($task?->is_fillings ?? false);

        if ($isIrrigation && $isFillings) {
            $validator->errors()->add(
                'is_irrigation',
                __('api.task_irrigation_fillings_conflict')
            );
        }
    });
}

// En TaskLogWriteGuard::assertTaskRules
if (! $task->is_unproductive && $task->is_irrigation && $task->is_fillings) {
    throw new \App\TaskLogs\TaskLog\Support\TaskLogApplicationException(
        'api.task_irrigation_fillings_conflict',
        422,
        'TASK_IRRIGATION_FILLINGS_CONFLICT'
    );
}

if (! $task->is_unproductive && $task->is_irrigation) {
    $this->assertIrrigation($plots, $campaignProjectId);
}
```

---

## **CRITERIOS DE ACEPTACIÓN**

1. La tabla `tasks` contiene `is_irrigation` (`TINYINT(1) NOT NULL DEFAULT 0`) y la restricción `chk_tasks_irrigation_fillings`, y `task_types` ya no contiene la columna `is_irrigation`.
2. Los endpoints de `task-types` (`/api/task-types*` y `task_types` en `bootstrap`/`delta`/`catalogs`) dejan de aceptar y exponer `is_irrigation`.
3. `POST /api/tasks`, `GET /api/tasks/{id}`, `PATCH /api/tasks/{id}`, `POST /api/tasks/list`, `TaskSyncResource` (`bootstrap`/`delta`/`catalogs`) y `TaskLogAppResource.task` exponen `is_irrigation`.
4. `POST /api/tasks` y `PATCH /api/tasks/{id}` rechazan con `422` cualquier combinación que deje `is_irrigation = true` e `is_fillings = true` simultáneamente (incluyendo actualizaciones parciales de un solo flag).
5. `TaskLogWriteGuard::assertTaskRules` lee `$task->is_irrigation` directamente, valida `layer_parcel_irrigation_id` obligatorio y `layer_parcel_crop_id = null` en tareas productivas de riego, y cubre ambos casos con tests funcionales.
