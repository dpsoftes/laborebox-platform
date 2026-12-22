## **TAREA: MÓDULO DE IMPUTACIÓN DE TAREAS EN CAMPO (`task_logs*`) — ENDPOINTS DE APLICACIÓN**

**Descripción General:**
Implementar los endpoints de imputación de tareas diarias en campo sobre las tablas `task_logs`, `task_log_plots`, `task_log_treatments` y `task_log_treatment_products` (definidas en la tarea de tablas maestras `clickup-publish.md` — `SUBTAREA 2`), soportando todas las variantes configurables desde `tasks` (estándar, con maquinaria, `is_fillings`, tratamientos `is_treatment` e improductivas) mediante:

1. **Un único endpoint** transaccional para crear o modificar una imputación completa (`POST /api/app/task-logs`).
2. **Un único endpoint** para recuperar el detalle completo de una imputación y poder editarla (`GET /api/app/task-logs/{id}`).
3. **Un endpoint** para listar las tareas pendientes del día según la pantalla `TAREAS - 2` del rol Operario (`GET /api/app/task-logs/pending`).

---

## **SUBTAREA 1: ENDPOINT ÚNICO DE CREACIÓN Y MODIFICACIÓN (`POST /api/app/task-logs`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El cliente móvil guarda borradores offline y los reenvía al recuperar conexión o tras editar un parte rechazado. Si existieran endpoints separados para crear, actualizar cabecera, actualizar parcelas y actualizar tratamientos, cualquier fallo intermedio dejaría partes huérfanos o inconsistentes.
- **¿Para qué?** Unificar alta y edición en un único endpoint transaccional (upsert) protegido por `client_uuid` y `row_version`, validando las reglas dinámicas de `tasks` en una única transacción atómica.

**Reglas de Negocio y Restricciones:**

1. **Idempotencia y Upsert (`client_uuid` / `id`):**
   - Si no existe un registro previo por `id` ni por `client_uuid`, crea el `task_log` con `row_version = 1`.
   - Si ya existe, verifica que `request.row_version == model.row_version`. Si difiere, rechaza con `409 Conflict` (`ROW_VERSION_CONFLICT`) para que el Outbox detenga los reintentos. Solo incrementa `row_version` en `+1` si hay cambios reales en cabecera o hijos.
2. **Inmutabilidad post-validación:**
   - Si el parte ya tiene `status == 'VALIDATED'`, el rol Operario no puede modificarlo ni eliminarlo: rechazar con `409 Conflict` (`TASK_LOG_LOCKED_BY_ADMIN`).
3. **Validaciones condicionales según flags de `tasks`:**
   - `is_unproductive = false` → exige al menos 1 fila en `plots[]`.
   - `is_fillings = true` → cada fila de `plots[]` exige `crew_daily_id`, `layer_parcel_crop_id` y `allocated_percentage` (`> 0`), cumpliendo que la suma total sea `<= 100.00` y sin repetir la pareja `(crew_daily_id, layer_parcel_crop_id)`. Además, cada `crew_daily_id` debe pertenecer al mismo proyecto que `task_logs.campaign_id` (`crew_daily.crew.project_id == task_logs.campaign.project_id`) y a la fecha de trabajo (`crew_daily.date == task_logs.work_date`), sin depender de `campaign_id` en `crew_daily`.
   - `is_treatment = true` → exige el bloque `treatment` con `tanks_count >= 1` y `products[]` no vacío (cada producto con exactamente uno de `phytosanitary_product_id`, `fertilizer_product_id` o `general_product_id` informado).
4. **Sincronización atómica de hijos:**
   - Al actualizar un parte existente, concilia/reemplaza las filas de `task_log_plots` y `task_log_treatments` / `task_log_treatment_products` dentro de la misma transacción DB (`DB::transaction`).

**Request (`POST /api/app/task-logs`):**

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
  "notes": "Observaciones opcionales",
  "plots": [
    {
      "client_uuid": "550e8400-e29b-41d4-a716-446655440001",
      "layer_parcel_crop_id": 18,
      "layer_parcel_irrigation_id": null,
      "crew_daily_id": 7,
      "worked_area_ha": null,
      "allocated_percentage": 50.00
    },
    {
      "client_uuid": "550e8400-e29b-41d4-a716-446655440002",
      "layer_parcel_crop_id": 22,
      "layer_parcel_irrigation_id": null,
      "crew_daily_id": 9,
      "worked_area_ha": null,
      "allocated_percentage": 50.00
    }
  ],
  "treatment": null
}
```

*(Si `tasks.is_treatment = true`, el objeto `treatment` se envía informado con `treatment_recipe_id`, `tanks_count`, `tank_capacity_liters`, `last_tank_liters`, `total_broth_liters`, `observations` y `products[]`).*

**Response (`200`):** Devuelve el mismo objeto completo persistido con sus `id` reales y `row_version` actualizado.

**Respuestas de Error (`409` / `422`):**

- **`409 Conflict`** (concurrencia optimista o parte ya validado):

```json
{
  "error": true,
  "message": "El parte de trabajo ya ha sido validado o modificado en el CRM.",
  "error_code": "ROW_VERSION_CONFLICT",
  "data": null
}
```

- **`422 Unprocessable Entity`** (regla `is_fillings` o `tasks` incumplida):

```json
{
  "error": true,
  "message": "La suma de porcentajes en task_log_plots no puede superar el 100%.",
  "error_code": "VALIDATION_ERROR",
  "data": null
}
```

### **Propuesta Orientativa de Validación (Backend — Reglas `is_fillings` y Concurrencia)**

> **Aviso:** El siguiente fragmento es **estrictamente una propuesta orientativa** para ilustrar la regla de negocio de concurrencia y el cómputo de porcentajes en `is_fillings`. Corresponde exclusivamente al **equipo de backend** decidir cómo estructurarlo.

```php
<?php

if ($taskLog->status === 'VALIDATED') {
    return response()->json([
        'error' => true,
        'message' => 'El parte ya ha sido validado en el CRM.',
        'error_code' => 'TASK_LOG_LOCKED_BY_ADMIN',
        'data' => null,
    ], 409);
}

if ((int) $request->input('row_version') !== (int) $taskLog->row_version) {
    return response()->json([
        'error' => true,
        'message' => 'El registro ha sido modificado por otro usuario.',
        'error_code' => 'ROW_VERSION_CONFLICT',
        'data' => null,
    ], 409);
}

if ($task->is_fillings) {
    $plots = collect($request->input('plots', []));
    $totalPct = $plots->sum(fn (array $p) => (float) ($p['allocated_percentage'] ?? 0));
    if ($totalPct > 100.00) {
        abort(422, 'La suma de allocated_percentage en is_fillings no puede superar 100%.');
    }
    $uniquePairs = $plots->map(fn (array $p) => "{$p['crew_daily_id']}-{$p['layer_parcel_crop_id']}")->unique();
    if ($uniquePairs->count() !== $plots->count()) {
        abort(422, 'No se puede repetir la combinación crew_daily_id + layer_parcel_crop_id.');
    }

    // crew_daily es único por (crew_id, date) a nivel de proyecto (sin campaign_id):
    // validar coherencia por proyecto y fecha respecto a la campaña del parte.
    $campaignProjectId = Campaign::whereKey($request->input('campaign_id'))->value('project_id');
    $crewDailyIds = $plots->pluck('crew_daily_id')->unique()->all();
    $validCount = CrewDaily::query()
        ->whereIn('id', $crewDailyIds)
        ->whereDate('date', $request->input('work_date'))
        ->whereHas('crew', fn ($q) => $q->where('project_id', $campaignProjectId))
        ->count();
    if ($validCount !== count($crewDailyIds)) {
        abort(422, 'Algún crew_daily_id no pertenece al proyecto de la campaña o a la fecha del parte.');
    }
}
```

---

## **SUBTAREA 2: ENDPOINT ÚNICO DE RECUPERACIÓN PARA EDICIÓN (`GET /api/app/task-logs/{id}`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Al pulsar sobre una tarjeta de tarea en `TAREAS - 2` para editarla, la App necesita precargar inmediatamente todos los pasos del wizard (cabecera, configuración de flags de la tarea, parcelas/cuadrillas con sus nombres, y detalle de tratamiento + productos) sin encadenar múltiples peticiones HTTP.
- **¿Para qué?** Devolver en una única respuesta toda la estructura hidratada lista para alimentar el formulario de edición en Flutter.

**Response (`200`):**

```json
{
  "error": false,
  "message": "Task log retrieved successfully",
  "data": {
    "id": 125,
    "client_uuid": "550e8400-e29b-41d4-a716-446655440000",
    "row_version": 1,
    "campaign_id": 3,
    "target_campaign_id": null,
    "work_date": "2026-08-17",
    "subject_id": 42,
    "contract_id": 15,
    "task_id": 10,
    "task": {
      "id": 10,
      "code": "104",
      "concept": "104. CARGA DE REMOLQUES RECOLECCION",
      "task_type_id": 1,
      "is_unproductive": false,
      "requires_vehicle": true,
      "requires_implement": true,
      "requires_fuel": true,
      "is_treatment": false,
      "requires_crew": true,
      "split_by_plots": false,
      "is_fillings": true
    },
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
    "notes": "Observaciones opcionales",
    "plots": [
      {
        "id": 310,
        "client_uuid": "550e8400-e29b-41d4-a716-446655440001",
        "layer_parcel_crop_id": 18,
        "layer_parcel_crop_name": "PARCELA A",
        "layer_parcel_irrigation_id": null,
        "crew_daily_id": 7,
        "crew_name": "AL1/RAFAEL",
        "worked_area_ha": null,
        "allocated_percentage": 50.00
      }
    ],
    "treatment": {
      "id": 45,
      "treatment_recipe_id": 12,
      "tanks_count": 3,
      "tank_capacity_liters": 3500.00,
      "last_tank_liters": 1200.00,
      "total_broth_liters": 8200.00,
      "observations": null,
      "products": [
        {
          "id": 88,
          "phytosanitary_product_id": 14,
          "fertilizer_product_id": null,
          "general_product_id": null,
          "product_name": "Metano",
          "source_type": "WAREHOUSE",
          "source_id": 2,
          "dose_per_tank": 300.0000,
          "total_quantity": 900.0000,
          "unit_measure": "ML"
        }
      ]
    }
  }
}
```

*(Si `tasks.is_treatment = false`, `treatment` se devuelve como `null`).*

---

## **SUBTAREA 3: ENDPOINT DE LISTADO DE TAREAS PENDIENTES (`GET /api/app/task-logs/pending`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En la pantalla `TAREAS - 2` (Listado diario del Operario), el trabajador ve únicamente sus partes abiertos o devueltos para corregir en la fecha seleccionada, junto con el total de horas imputadas ese día. Los partes ya validados en CRM no son editables ni deben mostrarse en esta bandeja de trabajo.
- **¿Para qué?** Proveer un endpoint ligero con el cómputo diario (`total_hours_day`) y las tarjetas resumidas listas para pintar en pantalla.

**Query params:**

- `campaign_id` (obligatorio, `integer`)
- `work_date` (obligatorio, `YYYY-MM-DD`)
- `subject_id` (opcional; cuando consulta el encargado desde *Diario del trabajador*, si se omite toma el `subject_id` del usuario autenticado).

**Reglas de Negocio y Restricciones:**

1. Filtrar exclusivamente por `status IN ('DRAFT', 'REJECTED')` (los partes en `VALIDATED` quedan excluidos de esta pantalla).
2. Calcular **`total_hours_day`** como la suma de `regular_hours + extra_hours` de todas las tareas listadas en ese día para ese trabajador y campaña.
3. Cada ítem incluye el resumen visual de la tarjeta: `id`, `client_uuid`, `task_id`, `task_type_name`, `task_concept`, `plot_names[]`, `regular_hours`, `extra_hours`, `total_hours`, `status`, `notes` (motivo de rechazo si `REJECTED`), `can_delete` (`true` solo si fue creada por el usuario y no está validada) y `row_version`.

**Response (`200`):**

```json
{
  "error": false,
  "message": "Pending task logs retrieved successfully",
  "data": {
    "work_date": "2026-08-17",
    "total_hours_day": 5.5,
    "items": [
      {
        "id": 125,
        "client_uuid": "550e8400-e29b-41d4-a716-446655440000",
        "task_id": 10,
        "task_type_name": "G1. Recolección",
        "task_concept": "104. CARGA DE REMOLQUES RECOLECCION",
        "plot_names": ["PARCELA A", "PARCELA B"],
        "regular_hours": 1.5,
        "extra_hours": 0.0,
        "total_hours": 1.5,
        "status": "DRAFT",
        "notes": null,
        "can_delete": true,
        "row_version": 1
      }
    ]
  }
}
```

---

## **CRITERIOS DE ACEPTACIÓN**

- [ ] `POST /api/app/task-logs` crea o actualiza transaccionalmente cabecera + hijos sobre `task_logs*`, validando `row_version` (`409`), bloqueo `VALIDATED` (`409`) y reglas de `is_fillings` (`422`).
- [ ] `GET /api/app/task-logs/{id}` devuelve en una sola llamada toda la estructura necesaria para editar cualquier variante.
- [ ] `GET /api/app/task-logs/pending` filtra por `DRAFT` y `REJECTED` (excluyendo `VALIDATED`), devolviendo `total_hours_day` y las tarjetas resumidas para `TAREAS - 2`.
