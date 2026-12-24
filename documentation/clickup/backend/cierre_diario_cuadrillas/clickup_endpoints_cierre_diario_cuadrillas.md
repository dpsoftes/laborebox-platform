## **TAREA 1: AJUSTES EN ENDPOINTS EXISTENTES DE ACTIVOS, CONTRATOS, TAREAS Y PASE DE LISTA**

**Descripción General:**
Completar los endpoints existentes de activos, contratos, selector simple de tareas y consulta diaria de pase de lista para soportar la asignación de conductores externos a máquinas, la tipología `MACHINERY_OPERATOR`, el filtrado PRL de tareas de cuadrilla y la identificación de proveedores ETT desde campo.

---

## **SUBTAREA 1.1: `POST`/`PUT /api/assets`, `GET /api/assets*` Y `GET`/`POST`/`PUT /api/projects/{projectId}/assets*` (`employee_subject_id`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Los endpoints actuales de activos no permiten asignar ni visualizar al conductor externo habitual vinculado a una máquina de servicios externos o alquiler.
- **¿Para qué?** Exponer `employee_subject_id` en escritura y devolverlo en lectura junto al nombre y apellidos del empleado para CRM y App Móvil.

**Reglas de Negocio y Restricciones:**

1. **Validación en escritura:** `employee_subject_id` (`integer|null`) solo se admite cuando `nature = 'EVENTUAL'` y el sujeto existe en `subjects` con rol `EMPLOYEE` activo (`422 VALIDATION_ERROR` en caso contrario).
2. **Endpoints de escritura (`employee_subject_id`):** `POST /api/assets`, `PUT /api/assets/{id}`.
3. **Endpoints de visualización (devolver `employee_subject_id` y `assigned_employee: { id, name, last_names } | null`):** `GET /api/assets/{id}`, `POST /api/assets/list`, `POST /api/projects/{projectId}/assets/list`, `GET /api/projects/{projectId}/assets/available-assets`, `POST /api/projects/{projectId}/assets`, `PUT /api/projects/{projectId}/assets/{id}`.
4. **Selector simple (`employee_subject_id`):** `GET /api/assets/simple-list`.
5. *(Sin impacto en `.../tasks`, `insurance-policies` ni `amortizations`).*

---

## **SUBTAREA 1.2: `POST /api/contracts` Y `PUT /api/contracts/{id}` (`MACHINERY_OPERATOR` Y `pyg_account`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El alta contractual de conductores externos de maquinaria requiere tipología propia sin cuenta analítica salarial en PyG.
- **¿Para qué?** Permitir crear y editar contratos con `relationship_type = 'MACHINERY_OPERATOR'` y `pyg_account = null`.

**Reglas de Negocio y Restricciones:**

1. **Endpoints afectados:** `POST /api/contracts`, `PUT /api/contracts/{id}`.
2. **Validación:** aceptar `relationship_type = 'MACHINERY_OPERATOR'` (bajo `contract_type = 'EXTERNAL'`) y permitir `pyg_account: null` únicamente en ese tipo; en `FIXED`, `EVENTUAL`, `ETT` y `SUBCONTRACT` sigue siendo obligatorio.

---

## **SUBTAREA 1.3: `GET /api/tasks/simple-list` (FLAGS DE FILTRADO DE CUADRILLA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El selector de tareas de la app necesita filtrar por PRL las tareas válidas para cuadrilla sin consultar el detalle completo de cada tarea.
- **¿Para qué?** Exponer los booleanos de filtrado directamente en `TaskSimpleListItemDto`.

**Reglas de Negocio y Restricciones:**

1. **Endpoint afectado:** `GET /api/tasks/simple-list`.
2. **Campos añadidos:** devolver `requires_crew`, `is_external`, `requires_vehicle` y `requires_implement` en cada elemento para filtrar en app (`requires_crew = true AND requires_vehicle = false AND requires_implement = false`).

---

## **SUBTAREA 1.4: `GET /api/projects/{projectId}/crews/{crewId}/daily/{date}` (`provider_subject_id` Y `relationship_type`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El pase de lista actual no expone el proveedor ni el tipo de relación laboral de cada trabajador, impidiendo agrupar ETT por proveedor y excluir a `MACHINERY_OPERATOR` en campo.
- **¿Para qué?** Completar cada elemento de `workers[]` con `provider_subject_id` y `relationship_type`.

**Reglas de Negocio y Restricciones:**

1. **Endpoint afectado:** `GET /api/projects/{projectId}/crews/{crewId}/daily/{date}`.
2. **Campos añadidos en `workers[]`:** `provider_subject_id` (`integer|null`) y `relationship_type` (`ETT | SUBCONTRACT | MACHINERY_OPERATOR | null`) resueltos desde el contrato activo (`contracts`).

```json
{
  "id": 302,
  "subject_id": 209,
  "name": "Mamadou",
  "last_names": "Diallo",
  "worker_type": "EXTERNAL",
  "provider_subject_id": 40,
  "relationship_type": "ETT",
  "attendance_status": "PRESENT",
  "standard_hours": 8.00,
  "actual_hours": 8.00
}
```

---

## **TAREA 2: AMPLIACIÓN DE SINCRONIZACIÓN MÓVIL (`GET /api/app/sync/bootstrap` Y DELTA)**

**Descripción General:**
Ampliar los DTOs de `SyncBootstrapData` y del canal delta para que `agrogenil-app` disponga en SQLite de los conductores y tareas habilitadas por activo/proveedor (sin importes en euros), de los últimos 7 días activos de cuadrillas y de cualquier día/parte pendiente de cierre o validación para operar offline.

---

## **SUBTAREA 2.1: `GET /api/app/sync/bootstrap` Y DELTA — DTOS MAESTROS (`assets`, `suppliers`, `workers`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Sin los conductores asignados y las tareas habilitadas por activo y proveedor en el bootstrap/delta, la app no puede poblar los selectores de Servicios Externos Maquinaria offline.
- **¿Para qué?** Añadir las referencias maestras necesarias en `SyncBootstrapData` y en el canal delta sin exponer importes en euros.

**Reglas de Negocio y Restricciones:**

1. **`SyncAssetItem`:** añadir `employee_subject_id` (`integer|null`) y `task_ids` (`integer[]` desde `project_asset_tasks`).
2. **`SyncSupplierItem`:** ampliar `supplier_type` con `MACHINERY_OPERATOR` y añadir `task_ids` (`integer[]` de tareas con tarifa vigente en `project_provider_rates` para el proyecto, **sin importes €**).
3. **`SyncWorkerItem`:** ampliar `relationship_type` con `MACHINERY_OPERATOR`.

```json
{
  "assets": [
    { "id": 19, "subject_id": 55, "employee_subject_id": 310, "nature": "EVENTUAL", "task_ids": [108] }
  ],
  "suppliers": [
    { "id": 55, "tax_name": "Maquinaria Sur S.L.", "supplier_type": "MACHINERY_OPERATOR", "task_ids": [108] }
  ]
}
```

---

## **SUBTAREA 2.2: `GET /api/app/sync/bootstrap` Y DELTA — VENTANA OPERATIVA DE CUADRILLAS (7 DÍAS ACTIVOS + PENDIENTES)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El encargado principal puede cerrar cuadrillas sin cobertura cuyo pase de lista fue realizado por la mañana por un encargado limitado, y ningún día pendiente de cierre ni bloque en `DRAFT`/`PENDING_VALIDATION`/`REJECTED` puede desaparecer de la app aunque supere los 7 días de antigüedad.
- **¿Para qué?** Sincronizar en SQLite los partes de asistencia y bloques de los últimos 7 días activos con movimientos del proyecto **más** todos los días pendientes de cierre y partes/bloques no `VALIDATED`.

**Reglas de Negocio y Restricciones:**

1. **Colecciones añadidas en `SyncBootstrapData` y delta:** incluir `crew_dailies`, `crew_daily_workers` y `crew_task_logs` (con `plots`) vinculados a cuadrillas correspondientes a:
   - Los **últimos 7 días activos con movimientos** del proyecto, **y además**
   - Todos los **días pendientes de cierre** (`crew_daily` sin partes o con horas pendientes de imputar) y todos los **partes/bloques en `DRAFT`, `PENDING_VALIDATION` o `REJECTED`** (sin límite de antigüedad).

```json
{
  "crew_dailies": [],
  "crew_daily_workers": [],
  "crew_task_logs": []
}
```

```sql
-- 1) Últimos 7 días activos con movimientos
(
  SELECT DISTINCT cd.date
  FROM crew_daily cd
  INNER JOIN crews c ON c.id = cd.crew_id
  WHERE c.project_id = :projectId
  ORDER BY cd.date DESC
  LIMIT 7
)
UNION
-- 2) Días con partes pendientes de validación/corrección o sin cierre completo
SELECT DISTINCT cd.date
FROM crew_daily cd
INNER JOIN crews c ON c.id = cd.crew_id
LEFT JOIN task_logs tl ON tl.crew_daily_id = cd.id AND tl.is_deleted = false
WHERE c.project_id = :projectId
  AND (
    tl.id IS NULL
    OR tl.status IN ('DRAFT', 'PENDING_VALIDATION', 'REJECTED')
  );
```

---

## **TAREA 3: NUEVOS ENDPOINTS DE BLOQUES DE DIARIO DE CUADRILLAS**

**Descripción General:**
Implementar los endpoints de calendario mensual, resumen diario por fecha con cálculo al vuelo de horas pendientes, consulta de bloques y envío/edición/borrado atómico por bloques (`TaskLogStatus`: `DRAFT → PENDING_VALIDATION → VALIDATED | REJECTED`) sobre la base de `task_logs` y `task_log_plots` encargada previamente en `clickup-publish.md` y `clickup-publish-task-logs.md`.

---

## **SUBTAREA 3.1: `GET /api/projects/{projectId}/crews/daily/calendar?month=YYYY-MM`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En el Paso 1 del flujo móvil, el encargado selecciona un día en un calendario mensual con indicadores visuales de estado agregado.
- **¿Para qué?** Devolver el estado calculado al vuelo por cada fecha del mes solicitado con actividad de cuadrillas en el proyecto.

**Reglas de Negocio y Restricciones:**

1. **Frontera de proyecto:** verificar que el usuario tiene acceso a `{projectId}` (`403 FORBIDDEN_PROJECT_ACCESS` si no pertenece).
2. **Cálculo al vuelo (sin tablas de estado diario):**
   - `RED`: existe algún `crew_daily` ese día con `0` bloques en `task_logs`.
   - `ORANGE`: todas las cuadrillas tienen al menos `1` bloque, pero queda alguna hora pendiente en eventuales/ETT o algún bloque en `DRAFT` o `REJECTED`.
   - `GREEN`: todas las horas de eventuales/ETT están imputadas y todos los bloques en `PENDING_VALIDATION` o `VALIDATED` (con al menos uno en `PENDING_VALIDATION`).
   - `VALIDATED`: todas las cuadrillas del día tienen sus horas cubiertas y el 100 % de bloques en `VALIDATED`.

- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/crews/daily/calendar?month=2026-10`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "CREW_CALENDAR_RETRIEVED",
  "data": [
    { "date": "2026-10-08", "status": "VALIDATED", "crews_count": 2 },
    { "date": "2026-10-09", "status": "ORANGE", "crews_count": 3 },
    { "date": "2026-10-10", "status": "RED", "crews_count": 1 }
  ]
}
```

---

## **SUBTAREA 3.2: `GET /api/projects/{projectId}/crews/daily/by-date/{date}`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En el Paso 2, al pulsar una fecha, el encargado ve las cuadrillas con pase de lista ese día, su saldo de horas pendientes y los bloques ya creados para decidir si edita un bloque o crea uno nuevo.
- **¿Para qué?** Entregar el resumen operativo de cuadrillas de `{date}` calculando al vuelo las horas pendientes de eventuales y proveedores ETT.

**Reglas de Negocio y Restricciones:**

1. **Cálculo al vuelo de horas pendientes:** sumar `SUM(regular_hours)` en `task_logs` filtrados por `crew_daily_id` y compararlo con `standard_hours` de `crew_daily_workers`:
   - Excluir conductores con `relationship_type = 'MACHINERY_OPERATOR'`.
   - Para `EVENTUAL`: `pending_hours = max(0, standard_hours - assigned_hours)`.
   - Para `ETT` (agrupado por `provider_subject_id`): `pending_hours = max(0, sum_standard_hours - assigned_ett_hours)`.
   - Si algún `FIXED` pasó lista, cruzar también sus `task_logs` de `work_date = {date}` (`crew_daily_id IS NULL`) para descontar sus horas imputadas.
2. **Resumen de bloques:** devolver `batches[]` con cada `closure_batch_uuid` distinto existente para esa cuadrilla y su `status` (`TaskLogStatus`).

```sql
SELECT
  cdw.subject_id,
  cdw.worker_type,
  c.provider_subject_id,
  c.relationship_type,
  cdw.standard_hours,
  COALESCE(SUM(tl.regular_hours), 0.00) AS assigned_hours
FROM crew_daily_workers cdw
LEFT JOIN contracts c ON c.id = cdw.contract_id
LEFT JOIN task_logs tl ON tl.subject_id = cdw.subject_id
  AND tl.billing_source IN ('OWN_WORKER', 'ETT_WORKER')
  AND (
    tl.crew_daily_id = cdw.crew_daily_id
    OR (cdw.worker_type = 'FIXED' AND tl.crew_daily_id IS NULL AND tl.work_date = :date)
  )
WHERE cdw.crew_daily_id = :crewDailyId
  AND (c.relationship_type IS NULL OR c.relationship_type <> 'MACHINERY_OPERATOR')
GROUP BY cdw.subject_id, cdw.worker_type, c.provider_subject_id, c.relationship_type, cdw.standard_hours;
```

- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/crews/daily/by-date/{date}`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "DAILY_CREWS_BY_DATE_RETRIEVED",
  "data": [
    {
      "crew_daily_id": 84,
      "crew_id": 1,
      "crew_code": "CUA-01",
      "crew_name": "Cuadrilla Olivar General",
      "workers_count": 12,
      "completion_status": "PARTIAL",
      "pending_eventuals": [
        { "subject_id": 204, "full_name": "Juan Pérez Gómez", "pending_hours": 3.50 }
      ],
      "pending_ett": [
        { "provider_subject_id": 40, "provider_name": "AgroSur ETT S.L.", "roll_call_workers_count": 5, "pending_hours": 17.50 }
      ],
      "batches": [
        {
          "closure_batch_uuid": "a1111111-2222-4333-8444-555555555555",
          "layer_parcel_crop_id": 18,
          "parcel_name": "Parcela Norte",
          "status": "PENDING_VALIDATION",
          "row_version": 1
        }
      ]
    }
  ]
}
```

---

## **SUBTAREA 3.3: `GET /api/projects/{projectId}/crews/daily/{crewDailyId}/batches` Y `GET .../{batchUuid}`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Al abrir un bloque existente en `DRAFT` o `REJECTED` (o en solo lectura si está en `PENDING_VALIDATION` / `VALIDATED`), la app reconstruye la vista de Diario de Cuadrilla directamente desde los `task_logs` del bloque.
- **¿Para qué?** Devolver los bloques de una jornada o el detalle completo de un `closure_batch_uuid` con cabecera común y `task_logs[]` planos.

**Reglas de Negocio y Restricciones:**

1. **Frontera de proyecto:** verificar que el usuario tiene acceso a `{projectId}` (`403 FORBIDDEN_PROJECT_ACCESS`) y que `{crewDailyId}` pertenece a ese proyecto (`404 CREW_DAILY_NOT_FOUND`).
2. **Sin doble conteo estadístico:** `trees_count` y `worked_area_ha` se devuelven como valor único del bloque (`MAX`/`FIRST` sobre `task_log_plots` del `closure_batch_uuid`), nunca sumados entre partes.
3. **Modelo único `task_logs[]` y adjuntos:** devolver `rejection_reason` (si `status = REJECTED`) y el array `task_logs[]` con `id`, `client_uuid`, `billing_source`, `subject_id`, `provider_subject_id`, `vehicle_asset_id`, `task_id`, `regular_hours`, `fuel_liters`, `fuel_from_own_warehouse`, `fuel_tank_id`, `file_id` y `file_name` (desde `files.name`) para pintar y previsualizar albaranes sin llamadas adicionales.

- **Listado de bloques (`GET /api/projects/{projectId}/crews/daily/{crewDailyId}/batches`) — Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "CREW_BATCHES_RETRIEVED",
  "data": [
    {
      "closure_batch_uuid": "a1111111-2222-4333-8444-555555555555",
      "campaign_id": 3,
      "layer_parcel_crop_id": 18,
      "parcel_name": "Parcela Norte",
      "status": "REJECTED",
      "rejection_reason": "Revisar horas de ETT",
      "row_version": 2,
      "trees_count": 300,
      "worked_area_ha": 4.5000
    }
  ]
}
```

- **Detalle de bloque (`GET /api/projects/{projectId}/crews/daily/{crewDailyId}/batches/{batchUuid}`) — Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "CREW_BATCH_RETRIEVED",
  "data": {
    "closure_batch_uuid": "a1111111-2222-4333-8444-555555555555",
    "crew_daily_id": 84,
    "campaign_id": 3,
    "layer_parcel_crop_id": 18,
    "status": "REJECTED",
    "rejection_reason": "Revisar horas de ETT",
    "row_version": 2,
    "trees_count": 300,
    "worked_area_ha": 4.5000,
    "task_logs": [
      {
        "id": 901,
        "client_uuid": "b1111111-2222-4333-8444-555555555555",
        "billing_source": "OWN_WORKER",
        "subject_id": 204,
        "provider_subject_id": null,
        "vehicle_asset_id": null,
        "task_id": 101,
        "regular_hours": 3.50,
        "fuel_liters": null,
        "fuel_from_own_warehouse": false,
        "fuel_tank_id": null,
        "file_id": null,
        "file_name": null
      },
      {
        "id": 902,
        "client_uuid": "c1111111-2222-4333-8444-555555555555",
        "billing_source": "ETT_WORKER",
        "subject_id": 305,
        "provider_subject_id": 40,
        "vehicle_asset_id": null,
        "task_id": 101,
        "regular_hours": 8.00,
        "fuel_liters": null,
        "fuel_from_own_warehouse": false,
        "fuel_tank_id": null,
        "file_id": "9f8e7d6c-1111-4222-8333-444444444444",
        "file_name": "albaran_ett_agrosur.pdf"
      },
      {
        "id": 903,
        "client_uuid": "d1111111-2222-4333-8444-555555555555",
        "billing_source": "EXTERNAL_MACHINERY",
        "subject_id": 310,
        "provider_subject_id": 55,
        "vehicle_asset_id": 19,
        "task_id": 108,
        "regular_hours": 4.00,
        "fuel_liters": 35.00,
        "fuel_from_own_warehouse": true,
        "fuel_tank_id": 2,
        "file_id": "7a6b5c4d-1111-4222-8333-444444444444",
        "file_name": "albaran_buggy_55.jpg"
      }
    ]
  }
}
```

---

## **SUBTAREA 3.4: `POST`/`PUT`/`DELETE /api/projects/{projectId}/crews/daily/{crewDailyId}/batches`**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El encargado envía, modifica o elimina bloques de cierre de cuadrilla desde la app (incluidos bloques rechazados desde el CRM) en una única operación atómica offline-first, construyendo los `task_logs` en local.
- **¿Para qué?** Persistir de forma transaccional todos los `task_logs`, `task_log_plots` y `stock_movements` de un bloque sin cerrar el día completo.

**Reglas de Negocio y Restricciones:**

1. **Ciclo de vida por bloque (`TaskLogStatus`):**
   - El encargado cierra/envía **bloques**, no días. Solo se permite `POST` con `status` en `['DRAFT', 'PENDING_VALIDATION']`.
   - `PUT` y `DELETE` sobre `.../batches/{batchUuid}` **solo están permitidos** si el bloque actual está en `DRAFT` o `REJECTED`. Si está en `PENDING_VALIDATION` o `VALIDATED`, rechazar con `409 Conflict` (`TASK_LOG_LOCKED_BY_ADMIN`).
2. **Concurrencia optimista, idempotencia y unicidad de parcela:**
   - `POST` es idempotente por `closure_batch_uuid`.
   - **Unicidad de parcela:** validar que no exista otro bloque activo (`is_deleted = false`, distinto `closure_batch_uuid`) para el mismo `(crew_daily_id, layer_parcel_crop_id)` → si ya existe, rechazar con `409 Conflict` (`DUPLICATE_PARCEL_BATCH`).
   - `PUT` exige `row_version == current_row_version` en body; `DELETE /api/projects/{projectId}/crews/daily/{crewDailyId}/batches/{batchUuid}?row_version=2` lo recibe por query param (si difiere en cualquiera de los dos → `409 ROW_VERSION_CONFLICT`).
3. **Validación de campaña, pertenencia, proveedor y PRL:**
   - `campaign_id` es obligatorio en el payload y debe coincidir con la campaña propietaria de `layer_parcel_crop_id` (`422 VALIDATION_ERROR`).
   - `worked_area_ha` es opcional en el request; si se omite, el backend la deriva automáticamente de `layer_parcel_crops.area_ha`.
   - Cada `task_log` con `billing_source = 'OWN_WORKER'` debe tener `subject_id` en `crew_daily_workers` de `{crewDailyId}`, y su `task_id` debe cumplir PRL (`requires_crew = true`, `requires_vehicle = false`, `requires_implement = false`).
   - En `ETT_WORKER`, `task_id` debe cumplir PRL y estar asignada a `provider_subject_id` en `project_provider_rates` para `{projectId}`.
   - En `EXTERNAL_MACHINERY`, `vehicle_asset_id` debe pertenecer a `provider_subject_id` (`assets.subject_id`, `nature = 'EVENTUAL'`), estar asignado al proyecto (`project_assets`) y tener `task_id` habilitada para el proveedor/proyecto (`project_provider_rates` / `project_asset_tasks`).
4. **Payload unificado `task_logs[]` y validaciones ETT:**
   - La app construye y envía directamente `task_logs[]` (`client_uuid`, `billing_source`, `subject_id`, `provider_subject_id`, `vehicle_asset_id`, `task_id`, `regular_hours`, `fuel_liters`, `fuel_from_own_warehouse`, `fuel_tank_id`, `file_id`), con `extra_hours = 0.00`.
   - En `ETT_WORKER`, `file_id` es **obligatorio** cuando `status = 'PENDING_VALIDATION'` (opcional en `DRAFT`). Validar que el número de `task_logs` de un mismo `provider_subject_id` (o su suma frente a `crew_daily_workers`) no supere los asistentes ETT de ese proveedor en `{crewDailyId}` (`422 ETT_WORKERS_EXCEED_ROLL_CALL`), y que cada `subject_id` pertenezca a ese proveedor en el pase de lista.
5. **Maquinaria externa y combustible (`EXTERNAL_MACHINERY`):**
   - `subject_id` puede ser `null` (aperos/remolques sin conductor) o un `MACHINERY_OPERATOR` de ese proveedor que pasó lista.
   - **Combustible solo en vehículos:** rechazar con `422` si se envía `fuel_liters > 0` o `fuel_from_own_warehouse = true` sobre un activo cuya `assets.category <> 'VEHICLE'`.
   - Los `fuel_liters` ya vienen repartidos proporcionalmente por `regular_hours` entre las tareas del vehículo; si `fuel_from_own_warehouse = true`, `fuel_tank_id` y `fuel_liters > 0` son obligatorios y se registra/actualiza/elimina el movimiento `OUT_EXTERNAL_FUEL` en `stock_movements` con `provider_subject_id` recalculando el saldo de `tanks` en la misma transacción DB.
6. **Campos derivados automáticamente y albaranes offline:**
   - El backend deriva en cada `task_log`: `work_date = crew_daily.date`, `created_by_user_id = auth('api')->id()`, `contract_id` desde `crew_daily_workers.contract_id` (para `OWN_WORKER`/`ETT_WORKER`) y `submitted_at = now()` cuando `status = 'PENDING_VALIDATION'`.
   - Validar que cada `file_id` UUID informado existe en `files` antes de confirmar la transacción (la app encola `UPLOAD_FILE` antes de `UPSERT_CREW_BATCH`).

- **Métodos y Rutas:**
  - `POST /api/projects/{projectId}/crews/daily/{crewDailyId}/batches`
  - `PUT /api/projects/{projectId}/crews/daily/{crewDailyId}/batches/{batchUuid}`
  - `DELETE /api/projects/{projectId}/crews/daily/{crewDailyId}/batches/{batchUuid}?row_version={rowVersion}`

**Request (`POST` / `PUT`):**

```json
{
  "closure_batch_uuid": "a1111111-2222-4333-8444-555555555555",
  "row_version": 1,
  "campaign_id": 3,
  "layer_parcel_crop_id": 18,
  "status": "PENDING_VALIDATION",
  "trees_count": 300,
  "worked_area_ha": 4.5000,
  "task_logs": [
    {
      "client_uuid": "b1111111-2222-4333-8444-555555555555",
      "billing_source": "OWN_WORKER",
      "subject_id": 204,
      "provider_subject_id": null,
      "vehicle_asset_id": null,
      "task_id": 101,
      "regular_hours": 3.50,
      "fuel_liters": null,
      "fuel_from_own_warehouse": false,
      "fuel_tank_id": null,
      "file_id": null
    },
    {
      "client_uuid": "c1111111-2222-4333-8444-555555555555",
      "billing_source": "ETT_WORKER",
      "subject_id": 305,
      "provider_subject_id": 40,
      "vehicle_asset_id": null,
      "task_id": 101,
      "regular_hours": 8.00,
      "fuel_liters": null,
      "fuel_from_own_warehouse": false,
      "fuel_tank_id": null,
      "file_id": "9f8e7d6c-1111-4222-8333-444444444444"
    },
    {
      "client_uuid": "d1111111-2222-4333-8444-555555555555",
      "billing_source": "EXTERNAL_MACHINERY",
      "subject_id": 310,
      "provider_subject_id": 55,
      "vehicle_asset_id": 19,
      "task_id": 108,
      "regular_hours": 4.00,
      "fuel_liters": 35.00,
      "fuel_from_own_warehouse": true,
      "fuel_tank_id": 2,
      "file_id": "7a6b5c4d-1111-4222-8333-444444444444"
    }
  ]
}
```

**Response `POST/PUT` (`201 Created` / `200 OK`):** devuelve el bloque persistido con el mismo formato que `GET .../batches/{batchUuid}` y el `row_version` actualizado.

**Response `DELETE` (`200 OK`):**

```json
{
  "error": false,
  "message": "CREW_BATCH_DELETED",
  "data": null
}
```

**Respuestas de Error (`409` / `422`):**

```json
{
  "error": true,
  "message": "El número de trabajadores ETT supera los asistentes registrados en Pasar Lista.",
  "error_code": "ETT_WORKERS_EXCEED_ROLL_CALL",
  "data": null
}
```

### **Propuesta Orientativa — Subtarea 3.4 (Backend)**

> **Aviso:** El siguiente fragmento es **estrictamente una propuesta orientativa** para ilustrar la guardia de estado por bloque y la asignación determinista de operarios ETT. Corresponde exclusivamente al **equipo de backend** decidir si aplicarla o utilizar otro criterio arquitectónico o técnico.

```php
<?php

if (! in_array($currentStatus, ['DRAFT', 'REJECTED'], true)) {
    return response()->json([
        'error' => true,
        'message' => 'El bloque no puede modificarse en su estado actual.',
        'error_code' => 'TASK_LOG_LOCKED_BY_ADMIN',
        'data' => null,
    ], 409);
}

$ettCandidates = CrewDailyWorker::query()
    ->join('contracts', 'contracts.id', '=', 'crew_daily_workers.contract_id')
    ->where('crew_daily_workers.crew_daily_id', $crewDaily->id)
    ->where('contracts.provider_subject_id', $ettBlock['provider_subject_id'])
    ->select('crew_daily_workers.subject_id')
    ->selectSub(
        TaskLog::query()
            ->whereColumn('task_logs.subject_id', 'crew_daily_workers.subject_id')
            ->where('task_logs.crew_daily_id', $crewDaily->id)
            ->where('task_logs.closure_batch_uuid', '!=', $batchUuid)
            ->selectRaw('COALESCE(SUM(regular_hours), 0)'),
        'assigned_hours'
    )
    ->orderBy('assigned_hours')
    ->orderBy('crew_daily_workers.subject_id')
    ->limit($ettBlock['workers_count'])
    ->pluck('subject_id');
```
