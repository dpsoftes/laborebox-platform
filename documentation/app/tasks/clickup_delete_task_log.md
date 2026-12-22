## **TAREA: AUTORÍA (`created_by_user_id`) Y BORRADO SEGURO DE PARTES (`DELETE /api/app/task-logs/{id}`)**

**Descripción General:**
Añadir la trazabilidad del usuario autor (`created_by_user_id`) en `task_logs` en MySQL (`api_2026`), exponerla en los recursos de `/api/app/task-logs*` para calcular `can_delete` con seguridad, e implementar el endpoint `DELETE /api/app/task-logs/{id}` con validación estricta de autoría, estado y concurrencia optimista (`row_version`).

---

## **SUBTAREA 1.1: `ALTER TABLE task_logs` (AÑADIR `created_by_user_id`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Un parte de trabajo puede ser creado por el propio operario o imputado por el encargado en nombre de un trabajador (`subject_id`). La regla funcional establece que **solo puede borrar una tarea quien la introdujo**; el encargado puede rechazar (`REJECTED`), pero nunca borrar un parte creado por el operario.
- **¿Para qué?** Persistir el `users.id` del creador en `task_logs.created_by_user_id` para que Backend y App móvil validen la autoría del borrado sin depender de `subject_id`.

| **Tabla** | **Acción** | **Elemento** | **Detalle** |
| :--- | :--- | :--- | :--- |
| `task_logs` | Añadir columna | `created_by_user_id` | `BIGINT UNSIGNED NULL DEFAULT NULL AFTER submitted_at` |
| `task_logs` | Añadir índice | `idx_task_logs_created_by` | `KEY (created_by_user_id)` |
| `task_logs` | Añadir FK | `fk_task_logs_created_by` | `FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE` |

```sql
ALTER TABLE `task_logs`
  ADD COLUMN `created_by_user_id` BIGINT UNSIGNED NULL DEFAULT NULL AFTER `submitted_at`,
  ADD KEY `idx_task_logs_created_by` (`created_by_user_id`),
  ADD CONSTRAINT `fk_task_logs_created_by`
    FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;
```

**Reglas asociadas en `POST` y `GET`:**

1. **`POST /api/app/task-logs`:** Al crear un parte nuevo, asignar `created_by_user_id = Auth::id()`. En actualizaciones posteriores (`UPDATE`), **no sobrescribir** `created_by_user_id`.
2. **`GET /api/app/task-logs/pending` y `GET /api/app/task-logs/{id}`:** Exponer `created_by_user_id` y calcular `can_delete = ($log->created_by_user_id === Auth::id()) && in_array($log->status, ['DRAFT', 'REJECTED'], true)`.

---

## **SUBTAREA 1.2: ENDPOINT `DELETE /api/app/task-logs/{id}`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** La App móvil permite eliminar partes en estado `DRAFT` o `REJECTED` desde `TAREAS - 2`. Si el parte ya estaba sincronizado en servidor (`serverId != null`), el borrado offline debe propagarse al backend vía Outbox.
- **¿Para qué?** Eliminar el parte y sus hijos (`task_log_plots`, `task_log_treatments`, `task_log_treatment_products`) de forma atómica, impidiendo borrados concurrentes, borrados de partes validados o borrados por usuarios distintos al autor.

**Reglas de Negocio y Restricciones:**

1. **Existencia (`404`):** Si no existe el registro `{id}`, responder `404 Not Found` (`TASK_LOG_NOT_FOUND`).
2. **Autoría estricta (`403`):** Solo puede borrar el usuario creador (`$log->created_by_user_id === Auth::id()`). Si otro usuario (incluido un encargado) intenta borrarlo, responder `403 Forbidden` (`FORBIDDEN_NOT_AUTHOR`).
3. **Estado borrable (`409`):** Solo se permite borrar cuando `status` es `DRAFT` o `REJECTED`. Si está en `PENDING_VALIDATION` o `VALIDATED`, responder `409 Conflict` (`TASK_LOG_NOT_DELETABLE_STATUS` / `TASK_LOG_LOCKED_BY_ADMIN`).
4. **Concurrencia optimista (`409`):** Exigir `row_version` como parámetro query obligatorio (`integer|min:1`). Si `$request->integer('row_version') !== (int) $log->row_version`, responder `409 Conflict` (`ROW_VERSION_CONFLICT`).
5. **Borrado atómico en cascada:** Ejecutar dentro de `DB::transaction` eliminando `task_log_treatment_products`, `task_log_treatments`, `task_log_plots` y `task_logs`.

- **Método:** `DELETE`
- **Ruta:** `/api/app/task-logs/{id}?row_version={int}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "TASK_LOG_DELETED",
  "data": {
    "deleted": true,
    "id": 125
  }
}
```

- **Respuestas de error (`403` / `404` / `409`):**

```json
{
  "error": true,
  "message": "FORBIDDEN_NOT_AUTHOR",
  "data": null
}
```

---

## **CRITERIOS DE ACEPTACIÓN**

1. La tabla `task_logs` en MySQL contiene `created_by_user_id` con FK a `users.id` e índice `idx_task_logs_created_by`.
2. `POST /api/app/task-logs` fija `created_by_user_id = Auth::id()` en alta y lo mantiene inmutable en ediciones.
3. `GET /api/app/task-logs/pending` y `GET /api/app/task-logs/{id}` devuelven `created_by_user_id` y `can_delete` evaluado por autoría + estado (`DRAFT` | `REJECTED`).
4. `DELETE /api/app/task-logs/{id}?row_version={int}` elimina en transacción la cabecera y sus hijos cuando coincide autor, estado y `row_version`, y rechaza con `403`, `404` o `409` en caso contrario.
5. Los tests funcionales de `task_logs` cubren borrado por autor en `DRAFT`/`REJECTED`, bloqueo `403` a otro usuario/encargado, bloqueo `409` en `VALIDATED` y conflicto `409` por `row_version`.
