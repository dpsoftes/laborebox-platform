## **TAREA 1: DESACOPLE DE `campaign_id` EN `crew_daily` (ÁMBITO POR PROYECTO Y FECHA)**

**Descripción General:**
Eliminar la dependencia de `campaign_id` en la tabla `crew_daily` en MySQL (`api_2026`) para que el pase de lista diario de una cuadrilla sea único por cuadrilla y fecha (`crew_id`, `date`) dentro de su proyecto (`crews.project_id`), permitiendo que una misma cuadrilla trabaje en distintas campañas del mismo proyecto durante un mismo día sin duplicar partes de asistencia.

---

## **SUBTAREA 1.1: `ALTER TABLE crew_daily` (ELIMINACIÓN DE `campaign_id` Y NUEVO ÍNDICE ÚNICO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En operativa real de campo, una cuadrilla pasa lista una sola vez al inicio del día y puede ejecutar labores o portes en distintas campañas del mismo proyecto durante la jornada. Anclar `crew_daily` a `campaign_id` obliga a elegir campaña al pasar lista y permite duplicar partes diarios de una misma cuadrilla en la misma fecha.
- **¿Para qué?** Consolidar `crew_daily` como cabecera única por `(crew_id, date)` dentro del proyecto (`crews.project_id`), dejando la imputación de campaña en los partes de tarea (`task_logs.campaign_id`) y cierres posteriores.

| **Tabla** | **Acción**       | **Elemento**                    | **Detalle**                                                                    |
| :-------------- | :---------------------- | :------------------------------------ | :----------------------------------------------------------------------------------- |
| `crew_daily`  | Añadir índice único  | `idx_crew_daily_crew_date`          | `UNIQUE (crew_id, date)` — garantiza un único parte diario por cuadrilla y fecha |
| `crew_daily`  | Añadir índice         | `idx_crew_daily_date`               | `INDEX (date)` — optimiza consultas por fecha sin `campaign_id`                 |
| `crew_daily`  | Eliminar FK             | `fk_crew_daily_campaign`            | Elimina la restricción referencial hacia `campaigns.id`                           |
| `crew_daily`  | Eliminar índice único | `idx_crew_daily_crew_campaign_date` | Sustituido por `idx_crew_daily_crew_date`                                          |
| `crew_daily`  | Eliminar índice        | `idx_crew_daily_campaign_date`      | Sustituido por `idx_crew_daily_date`                                               |
| `crew_daily`  | Eliminar columna        | `campaign_id`                       | La campaña ya no forma parte de la cabecera de asistencia                           |

> **Nota de migración MySQL/InnoDB:** Se añade `idx_crew_daily_crew_date` (encabezado por `crew_id`) en la misma operación antes de eliminar `idx_crew_daily_crew_campaign_date`, evitando que `fk_crew_daily_crew` quede sin índice de soporte. Si en entornos previos existieran filas duplicadas para el mismo `(crew_id, date)` en distintas campañas, deben consolidarse antes de crear el índice único.

```sql
ALTER TABLE `crew_daily`
  ADD UNIQUE KEY `idx_crew_daily_crew_date` (`crew_id`, `date`),
  ADD KEY `idx_crew_daily_date` (`date`),
  DROP FOREIGN KEY `fk_crew_daily_campaign`,
  DROP INDEX `idx_crew_daily_crew_campaign_date`,
  DROP INDEX `idx_crew_daily_campaign_date`,
  DROP COLUMN `campaign_id`;
```

**Esquema resultante de referencia (`crew_daily`):**

```sql
CREATE TABLE `crew_daily` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_uuid` CHAR(36) NULL DEFAULT NULL,
  `crew_id` BIGINT UNSIGNED NOT NULL,
  `date` DATE NOT NULL,
  `foreman_subject_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `status` ENUM('OPEN', 'CLOSED', 'VALIDATED') NOT NULL DEFAULT 'OPEN',
  `notes` TEXT NULL DEFAULT NULL,
  `row_version` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_crew_daily_client_uuid_unique` (`client_uuid`),
  UNIQUE KEY `idx_crew_daily_crew_date` (`crew_id`, `date`),
  KEY `idx_crew_daily_date` (`date`),
  KEY `idx_crew_daily_foreman` (`foreman_subject_id`),
  CONSTRAINT `fk_crew_daily_crew` FOREIGN KEY (`crew_id`) REFERENCES `crews` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_crew_daily_foreman` FOREIGN KEY (`foreman_subject_id`) REFERENCES `subjects` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## **TAREA 2: ACTUALIZACIÓN DE ENDPOINTS DE JORNADA DIARIA (`crew_daily`) A ÁMBITO DE PROYECTO**

**Descripción General:**
Sustituir el parámetro de ruta `{campaignId}` por `{projectId}` en los endpoints de lectura y guardado atómico de jornada diaria de cuadrilla (`CrewDailyController`), eliminar `campaign_id` de sus recursos JSON y actualizar la validación de identidad e idempotencia.

---

## **SUBTAREA 2.1: `GET /api/projects/{projectId}/crews/{crewId}/daily/{date}` (CONSULTA / SMART CLONE)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Al pasar lista por la mañana, la App Móvil opera dentro de un proyecto (`projectId`) sin exigir selección previa de campaña.
- **¿Para qué?** Consultar el parte de asistencia real de `(crew_id, date)` o, si aún no existe (`is_cloned_suggestion: true`), devolver la composición del último día trabajado anterior a `{date}` dentro de esa cuadrilla.

**Reglas de Negocio y Restricciones:**

1. **Frontera de Proyecto:** Verificar que `{projectId}` existe (`404 PROJECT_NOT_FOUND`), que el usuario autenticado tiene acceso al proyecto (`403 FORBIDDEN_PROJECT_ACCESS`) y que `{crewId}` pertenece a `project_id = {projectId}` (`404 CREW_NOT_FOUND`).
2. **Búsqueda sin `campaign_id`:** Buscar en `crew_daily` por `crew_id = :crewId` y `date = :date`.
3. **Smart Clone:** Si no existe fila para `:date`, tomar la última fila de `crew_daily` con `crew_id = :crewId` y `date < :date` ordenada por `date DESC, id DESC`.
4. **Serialización (`DailyCrewHeaderResource`):** Excluir `campaign_id` de `data.daily_crew` e incluir `project_id` derivado de `$crew->project_id`.

- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/crews/{crewId}/daily/{date}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "DAILY_CREW_RETRIEVED",
  "data": {
    "is_cloned_suggestion": false,
    "daily_crew": {
      "id": 84,
      "client_uuid": "e91a2b3c-4d5e-6f7a-8b9c-0123456789ab",
      "row_version": 1,
      "crew_id": 1,
      "project_id": 12,
      "date": "2026-10-09",
      "foreman_subject_id": 10,
      "status": "OPEN",
      "notes": null
    },
    "workers": [
      {
        "id": 301,
        "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf1",
        "row_version": 1,
        "subject_id": 204,
        "name": "Juan",
        "last_names": "Pérez Gómez",
        "national_id": "12345678Z",
        "contract_id": 105,
        "worker_type": "FIXED",
        "attendance_status": "PRESENT",
        "standard_hours": 8.00,
        "actual_hours": 8.00,
        "extra_hours": 0.00,
        "notes": null,
        "supplier_id": null,
        "supplier_name": null
      }
    ]
  }
}
```

---

## **SUBTAREA 2.2: `POST /api/projects/{projectId}/crews/{crewId}/daily` (GUARDADO ATÓMICO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El pase de lista debe poder enviarse y conciliarse offline con la única identidad natural de la jornada en campo: proyecto, cuadrilla y fecha.
- **¿Para qué?** Crear o actualizar atómicamente la cabecera `crew_daily` y sus líneas `crew_daily_workers` manteniendo idempotencia por `client_uuid` y bloqueo optimista por `row_version`.

**Reglas de Negocio y Restricciones:**

1. **Frontera de Proyecto:** Verificar existencia y acceso a `{projectId}` (`404 PROJECT_NOT_FOUND` / `403 FORBIDDEN_PROJECT_ACCESS`) y pertenencia de `{crewId}` a `project_id = {projectId}` (`404 CREW_NOT_FOUND`).
2. **Identidad de Cabecera:** La identidad única de `crew_daily` pasa a ser `(client_uuid, crew_id, date)`. Si un `client_uuid` ya existe asociado a otra `crew_id` u otra `date`, rechazar con `409 Conflict` (`CREW_DAILY.CLIENT_UUID_CONFLICT`).
3. **Concurrencia y Bloqueo Administrativo:** Mantener sin cambios las guardas de `CrewWriteGuard` (`DIARY_LOCKED_BY_ADMIN`, `ROW_VERSION_NEEDED`, `ROW_VERSION_CONFLICT`).
4. **Serialización (`CrewDailySavedResource`):** Excluir `campaign_id` e incluir `project_id`.

- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/crews/{crewId}/daily`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload (`CrewDailySyncRequest`):**

```json
{
  "client_uuid": "e91a2b3c-4d5e-6f7a-8b9c-0123456789ab",
  "row_version": 1,
  "date": "2026-10-09",
  "foreman_subject_id": 15,
  "notes": "Inicio de jornada 07:30 - Clima favorable",
  "workers": [
    {
      "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf1",
      "subject_id": 204,
      "subject_client_uuid": null,
      "contract_id": 105,
      "worker_type": "FIXED",
      "attendance_status": "PRESENT",
      "standard_hours": 8.00,
      "actual_hours": 8.00,
      "extra_hours": 0.00,
      "notes": null
    }
  ]
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "DAILY_CREW_SAVED",
  "data": {
    "id": 84,
    "client_uuid": "e91a2b3c-4d5e-6f7a-8b9c-0123456789ab",
    "row_version": 1,
    "crew_id": 1,
    "project_id": 12,
    "date": "2026-10-09",
    "workers_count": 1,
    "created_at": "2026-10-09T08:15:00Z"
  }
}
```

---

## **SUBTAREA 2.3: `POST /api/workers/quick-create` (ELIMINAR `campaign_id`, SOLO `project_id`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El alta rápida de operario en campo (`quickCreateWorker`) se lanza desde el pase de lista de `crew_daily`, donde ya no existe `campaign_id`. Actualmente `WorkerQuickCreateRequest` exige `'campaign_id' => 'required|integer|exists:campaigns,id'`, aunque `WorkerQuickCreateUseCase` no utiliza ni persiste `campaign_id` en `contracts` (solo `project_id`).
- **¿Para qué?** Eliminar un campo innecesario del contrato de alta rápida, dejando únicamente `project_id` como contexto de proyecto.

**Reglas de Negocio y Restricciones:**

1. En `WorkerQuickCreateRequest`, eliminar la regla `'campaign_id'` (dejar únicamente `'project_id' => 'required|integer|exists:projects,id'`).
2. `WorkerQuickCreateUseCase` y la respuesta `201`/`200` (`WorkerQuickCreateResource`) no cambian.

---

## **CRITERIOS DE ACEPTACIÓN**

1. La tabla `crew_daily` en MySQL no contiene `campaign_id` y mantiene unicidad por `(crew_id, date)` y `client_uuid`.
2. `GET /api/projects/{projectId}/crews/{crewId}/daily/{date}` devuelve el parte existente o la sugerencia Smart Clone sin depender de campaña, y rechaza con `403`/`404` si la cuadrilla no pertenece al proyecto o el usuario no tiene acceso.
3. `POST /api/projects/{projectId}/crews/{crewId}/daily` persiste la jornada con idempotencia por `(client_uuid, crew_id, date)` y mantiene intactas las validaciones de `row_version` y `status = VALIDATED`.
4. `DailyCrewHeaderResource` y `CrewDailySavedResource` exponen `project_id` en lugar de `campaign_id`.
5. `POST /api/crews/daily-workers` y `DELETE /api/crews/daily-workers/{id}` continúan operativos sin cambios de contrato.
6. `POST /api/workers/quick-create` opera únicamente con `project_id` sin exigir `campaign_id`.
7. La suite de tests de `Crews` (`CrewDaily*` y `CrewSchemaTest`) y `Workers` (`WorkerQuickCreate*`) pasa adaptada a las nuevas rutas y esquema.
