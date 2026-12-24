---
description: Documento vivo de trabajo con las repercusiones y modificaciones acordadas sobre objetos existentes de database_schema.dbml y swagger_es.yml para soportar el cierre de diario de cuadrillas.
---

# Cambios en Contratos Existentes — Cierre de Diario de Cuadrillas

> [!NOTE]
> **Estado de aplicación:**
> Todos los cambios sobre enums, tablas, DTOs y endpoints recogidos en este documento han sido **aplicados** en `database_schema.dbml` y `swagger_es.yml` (y alineados con la revisión v2 del flujo de cierre de cuadrillas).

**Referencias:**
- Esquema de base de datos: [database_schema.dbml](../../../contratos/database_schema.dbml)
- Especificación OpenAPI: [swagger_es.yml](../../../contratos/swagger_es.yml)
- Flujo operativo paso a paso: [flujo_cierre_diario_cuadrillas.md](./flujo_cierre_diario_cuadrillas.md)
- Fichas de negocio (`C-01`–`C-13`): [00_indice_conceptos.md](../../../crm/reuniones/10-12-2026_analisis/00_indice_conceptos.md)

---

## Resumen Ejecutivo

| # | Objeto (`database_schema.dbml` + `swagger_es.yml`) | Cambio cerrado | Estado |
| :---: | :--- | :--- | :---: |
| **1.1 / 1.3** | `assets` + `Asset*Dto` / `ProjectAssetListItemDto` | Añadir `employee_subject_id` (`FK -> subjects.id`, nullable) y exponerlo en escritura/lectura (+ `assigned_employee`) | Acordado |
| **1.2** | `assets` (`rental_hourly_rate`) | **Descartado:** todas las tarifas van por tarea (`project_provider_rates`) | Descartado |
| **2.1 / 2.2** | `ProviderRelationType` + `contracts` | Añadir `MACHINERY_OPERATOR`; `contracts.pyg_account` nullable en ese tipo | Acordado |
| **2.3 / 2.6** | `crew_daily_workers` | Pasar lista para `FIXED` (fijos y fijos discontinuos) es **opcional** (sin bloqueo) | Acordado |
| **2.4** | `crew_daily_workers.extra_hours` | **Sin cambios:** mantener la columna por si se activa en el futuro | Sin cambios |
| **2.5** | `CrewDailyWorkerDto` (Swagger) | Añadir `provider_subject_id` y `relationship_type` en lectura | Acordado |
| **3.1 / 3.2** | `tasks` + `TaskSimpleListItemDto` | Sin `CHECK` en BD (filtrado por selector); exponer `requires_crew`, `is_external`, `requires_vehicle`, `requires_implement` | Acordado |
| **4.1–4.5, 4.7** | `task_logs` + `UpsertTaskLogRequest` / `TaskLogDetailDto` | Añadir `crew_daily_id`, `closure_batch_uuid`, `billing_source`, `fuel_from_own_warehouse`, `file_id` (`uuid`) y `subject_id` nullable en `EXTERNAL_MACHINERY` | Acordado |
| **4.6** | `task_log_plots` + `TaskLogPlotInputDto` | Añadir `trees_count` (`integer`, nullable) estadístico (**valor por lote; no hacer `SUM` bruto fila a fila**) | Acordado |
| **5.1 / 5.2** | `stock_movements` + `StockMovementType` + Modal App | **Opción B:** añadir `provider_subject_id` en `stock_movements`, selector `fuel_tank_id` en modal app y `OUT_EXTERNAL_FUEL` / `IN_EXTERNAL_FUEL_RETURN` / `OUT_LOSS` (editar/borrar lote modifica/elimina movimientos antes de `VALIDATED`) | Acordado |
| **5.3** | `delivery_note_items` | Sin cambios (`unit_price` ya es nullable) | Sin cambios |
| **6.1 / 6.2** | `crew_daily` + `swagger_es.yml` | Sin columnas en `crew_daily`; documentar `MISSING_DELIVERY_NOTE_PRICE`, `PENDING_HR_VALIDATION` y `ETT_WORKERS_EXCEED_ROLL_CALL` | Acordado |
| **S1–S4** | `SyncAssetItem`, `SyncSupplierItem`, `SyncWorkerItem`, `Sync/Pull` | Añadir `employee_subject_id`, `task_ids` (sin €), `MACHINERY_OPERATOR` y ventana de **últimos 7 días activos + días pendientes de cierre y bloques no `VALIDATED`** | Acordado |
| **A1–A4** | Endpoints REST App Móvil (`crews/daily/*`) | `calendar`, `by-date/{date}`, `batches` (GET/POST/PUT/DELETE por bloque con `TaskLogStatus`: `DRAFT → PENDING_VALIDATION → VALIDATED \| REJECTED` y `campaign_id` explícito) | Acordado |

---

## Detalle Técnico por Dominio

### 1. Activos (`assets` y `project_assets`)
- **1.1. `assets` — Empleado externo asignado (`employee_subject_id`):**
  - Añadir `employee_subject_id integer [ref: > subjects.id, null]` (+ índice `idx_asset_employee_subject`) para vincular en el alta del activo en CRM (`nature = EVENTUAL`) al sujeto tipo empleado externo que pasa lista por PRL.
  - Se nombra `employee_subject_id` (y no `subject_id`) porque `assets.subject_id` ya existe como titular del activo (Ente Administrativo si `FIXED`, Proveedor si `EVENTUAL`).
- **1.2. `assets` — Tarifa de alquiler puro:** **Descartado.** No se añade `rental_hourly_rate`; todas las tarifas se gestionan por tarea (`project_provider_rates`).
- **1.3. Swagger (`AssetDetailDto`, `AssetListItemDto`, `AssetSimpleDto`, `ProjectAssetListItemDto` y `POST/PUT /api/assets`):**
  - Exponer `employee_subject_id` (escritura y lectura) y objeto resumen `assigned_employee` (lectura) para que la app conozca el conductor asignado al activo.

---

### 2. Tipos de Trabajador, Contratos y Pase de Lista (`ProviderRelationType`, `contracts`, `crew_daily_workers`)
- **2.1. `ProviderRelationType` (BD + Swagger):**
  - Añadir `MACHINERY_OPERATOR` junto a `ETT` y `SUBCONTRACT` para distinguir al externo vinculado a un activo de maquinaria (no es ETT, pasa lista por PRL, no imputa coste personal y se excluye del cálculo al vuelo de horas pendientes de la cuadrilla).
- **2.2. `contracts.pyg_account` (BD):**
  - Permitir `pyg_account varchar [null]` cuando `relationship_type = MACHINERY_OPERATOR` (no genera coste salarial).
- **2.3. `contracts` — Fijos y fijos discontinuos:**
  - Mantienen `ContractType = FIXED`. Pasar lista para `FIXED` es **opcional** (sin bloqueo): si pasan lista, el cálculo al vuelo de horas pendientes contemplará `EVENTUAL` y `ETT` (o cruzará también los `task_logs` del día de cualquier `FIXED` que haya pasado lista).
- **2.4. `crew_daily_workers.extra_hours` (BD + Swagger):**
  - **No tocar.** Se mantiene el campo por si en un futuro se activa.
- **2.5. `CrewDailyWorkerDto` (Swagger):**
  - Añadir `provider_subject_id` y `relationship_type` en lectura para que la app separe offline eventuales propios, ETT agrupables por proveedor (`<=` Pasar Lista) y conductores externos de maquinaria.
- **2.6. `crew_daily_workers.worker_type`:**
  - Sin restricción contra `FIXED` (ver `2.3`).

---

### 3. Catálogo de Tareas (`tasks`)
- **3.1. `tasks` — Filtrado PRL sin `CHECK` en BD:**
  - **Descartado `CHECK` en BD** para no entrar en conflicto con la selección de tareas para maquinaria externa.
  - El filtro se aplica por consulta en cada selector:
    - Selector de **tarea de cuadrilla (personas/ETT):** `requires_crew = true AND requires_vehicle = false AND requires_implement = false`.
    - Selector de **tarea de maquinaria externa:** tareas vinculadas al activo/proveedor en `project_asset_tasks` / `project_provider_rates`.
- **3.2. `TaskSimpleListItemDto` (Swagger):**
  - Asegurar que expone `requires_crew`, `is_external`, `requires_vehicle` e `requires_implement` para filtrar en offline desde la app móvil.

---

### 4. Partes de Trabajo (`task_logs` y `task_log_plots`)
- **4.1. `task_logs.crew_daily_id` (BD + Swagger):**
  - Añadir `crew_daily_id bigint [ref: > crew_daily.id, null]` (+ índice) en la cabecera `task_logs` (hoy solo existe en `task_log_plots`) para enlazar los partes al pase de lista y calcular al vuelo `SUM(regular_hours)`.
- **4.2. `task_logs.closure_batch_uuid` (BD + Swagger):**
  - Añadir `closure_batch_uuid char(36) [null]` (+ índice) para agrupar los partes creados en un mismo lote de cierre de cuadrilla y poder listar/editar cada lote de forma independiente.
- **4.3. `task_logs.billing_source` (BD + Swagger):**
  - Añadir enum `TaskLogBillingSource` (`OWN_WORKER | ETT_WORKER | EXTERNAL_MACHINERY`) y columna `billing_source TaskLogBillingSource [not null, default: 'OWN_WORKER']`.
  - Permite que la maquinaria externa genere su `task_log` con el `subject_id` del conductor (conciliando Pasar Lista) mientras el CRM liquida exclusivamente por `provider_subject_id + task_id` sin doble coste de mano de obra.
- **4.4. `task_logs.fuel_from_own_warehouse` (BD + Swagger):**
  - Añadir `fuel_from_own_warehouse boolean [not null, default: false]` para el check *"Combustible regularizado desde almacén"* de maquinaria externa.
- **4.5. `task_logs.file_id` (BD + Swagger):**
  - Añadir `file_id uuid [ref: > files.id, null]` (+ índice) para adjuntar el albarán/justificante firmado (PDF/foto en `files`, cuya PK es `uuid`) de ETT y maquinaria externa, manteniendo `delivery_note_id` exclusivo para albaranes de entrada de mercancía (`delivery_notes`).
- **4.6. `task_log_plots.trees_count` (BD + Swagger — Regla `H1`):**
  - Añadir `trees_count integer [null]` junto a `worked_area_ha` para el dato estadístico *N.º Árboles/Plantas*.
  - Al mantenerse `0` tablas nuevas (`closure_batch_uuid`), es un **dato único por lote**: cualquier consulta o informe debe leerlo agrupado por `(closure_batch_uuid, layer_parcel_crop_id)` (`DISTINCT`/`MAX`) y **nunca hacer `SUM` bruto fila a fila**.
- **4.7. `task_logs.subject_id` (BD + Swagger — Regla `H3`):**
  - Permitir `subject_id integer [ref: > subjects.id, null]` únicamente cuando `billing_source = EXTERNAL_MACHINERY`, ya que un activo alquilado puede ser un apero o remolque sin conductor. Si el activo tiene `employee_subject_id`, la app lo precarga y permite cambiarlo por otro `MACHINERY_OPERATOR` del mismo proveedor que haya pasado lista ese día.

---

### 5. Stock y Gasoil de Proveedores Externos (`stock_movements`, `StockMovementType`, `delivery_note_items`)
- **5.1. `stock_movements.provider_subject_id` + Selector de depósito en App (Opción B + Regla `H5`):**
  - En `stock_movements`, añadir `provider_subject_id integer [ref: > subjects.id, null]` (+ índice) para trazar retiradas y devoluciones de litros de gasoil por proveedor.
  - En la App Móvil (modal *Servicios Externos Maquinaria*), añadir selector de **depósito (`fuel_tank_id`, campo ya existente en `task_logs`)** cuando se marque *"Combustible regularizado desde almacén"*, permitiendo descontar stock real del depósito en `stock_movements`.
  - **Edición y borrado antes de `VALIDATED` (`H5`):** mientras el bloque esté en `DRAFT` o `REJECTED` (no `PENDING_VALIDATION` ni `VALIDATED`), modificar un lote (`PUT`) modifica los `stock_movements` vinculados y eliminar un lote (`DELETE`) los elimina, recalculando el stock del depósito en la misma transacción.
- **5.2. `StockMovementType` (BD + Swagger):**
  - Añadir:
    - `OUT_EXTERNAL_FUEL` (retirada de gasoil por maquinaria externa, pendiente de reposición).
    - `IN_EXTERNAL_FUEL_RETURN` (devolución/reposición de gasoil por el proveedor).
    - `OUT_LOSS` (baja por merma, caducidad o robo a PMP hacia partida genérica sin alterar el PMP restante).
- **5.3. `delivery_note_items` (BD):**
  - Sin cambios (`unit_price` ya es nullable).

---

### 6. `crew_daily` y Errores Deterministas en `swagger_es.yml`
- **6.1. `crew_daily` (BD):**
  - Sin columnas nuevas (los lotes de cierre se agrupan en `task_logs` vía `crew_daily_id` + `closure_batch_uuid`).
- **6.2. `swagger_es.yml` — Códigos de error deterministas:**
  - Documentar `MISSING_DELIVERY_NOTE_PRICE`, `PENDING_HR_VALIDATION` y `ETT_WORKERS_EXCEED_ROLL_CALL` junto a `DIARY_LOCKED_BY_ADMIN`.

---

### 7. Huecos en Sync Bootstrap / Delta de la App (`swagger_es.yml`)
*(Sin estos campos en `Sync/Pull`, la app no podría cerrar cuadrillas offline).*

- **S1. `SyncAssetItem`:**
  - Añadir **`employee_subject_id`** (`integer`, nullable) → conductor externo asignado al activo.
  - Añadir **`task_ids`** (`integer[]`) → tareas habilitadas para ese activo en el proyecto (`project_asset_tasks`) para poblar y preseleccionar la tarea en *Servicios Externos Maquinaria*.
- **S2. `SyncSupplierItem`:**
  - Ampliar `supplier_type` con **`MACHINERY_OPERATOR`** (hoy solo `[ETT, SUBCONTRACT]`).
  - Añadir **`task_ids`** (`integer[]`) → tareas con tarifa vigente en `project_provider_rates` para ese proveedor en el proyecto (solo IDs, nunca importes €).
- **S3. `SyncWorkerItem`:**
  - Ampliar `relationship_type` con **`MACHINERY_OPERATOR`** para distinguir en local eventuales propios, ETT y conductores externos.
- **S4. Ventana operativa en `Sync/Pull` (`H6`):**
  - Incluir `crew_daily`, `crew_daily_workers` y `task_logs` de cuadrillas correspondientes a los **últimos 7 días activos con movimientos** del proyecto, **y además** todos los **días pendientes de cierre** (sin bloques o con horas pendientes) y **partes/bloques en `DRAFT`, `PENDING_VALIDATION` o `REJECTED`** (sin límite de antigüedad), permitiendo que el encargado principal trabaje 100 % offline sobre pases de lista o lotes iniciados por un encargado limitado y evitando que desaparezcan de la app antes de quedar `VALIDATED`.

---

### 8. Nuevos Endpoints REST en `swagger_es.yml` (Solo App Móvil)
*(No requieren tablas nuevas en `database_schema.dbml`: `0` tablas nuevas. **Prerrequisito incremental:** `task_logs` y `task_log_plots` ya están encargados a Backend en `documentation/clickup/backend/tasks/clickup-publish.md` y `clickup-publish-task-logs.md`; esta fase se apoya como ampliación sobre esos encargos).*

- **A1. `GET /api/projects/{projectId}/crews/daily/calendar?month=YYYY-MM`** *(Paso 1 — Calendario)*:
  - Devuelve el estado agregado por día del mes (`RED | ORANGE | GREEN | VALIDATED`) calculado al vuelo.
- **A2. `GET /api/projects/{projectId}/crews/daily/by-date/{date}`** *(Paso 2 — Cuadrillas del día)*:
  - Devuelve las cuadrillas con `crew_daily` en `{date}`, n.º de asistentes en Pasar Lista, estado al vuelo (`UNSTARTED | PARTIAL | COMPLETE | VALIDATED`), resumen de bloques creados (`closure_batch_uuid`, con su `TaskLogStatus`) y cálculo al vuelo de horas pendientes (eventuales + ETT).
- **A3. `GET /api/projects/{projectId}/crews/daily/{crewDailyId}/batches` y `GET .../{batchUuid}`** *(Paso 2b / Paso 3 — Edición)*:
  - Devuelve los bloques de esa jornada y el detalle reconstruido de un bloque concreto para abrirlo en edición.
- **A4. `POST /api/projects/{projectId}/crews/daily/{crewDailyId}/batches` (+ `PUT .../{batchUuid}` y `DELETE .../{batchUuid}`)** *(Paso 3 → Paso 4 — Envío atómico por bloque con payload unificado `task_logs[]`)*:
  - Idempotente por `closure_batch_uuid` + `row_version`.
  - **Unicidad de parcela:** no puede haber dos bloques activos (`is_deleted = false`) contra el mismo `layer_parcel_crop_id` en un mismo `crew_daily_id` (`409 DUPLICATE_PARCEL_BATCH`).
  - Recibe: `campaign_id` explícito (validado contra `layer_parcel_crop_id`), `layer_parcel_crop_id`, `status` (`DRAFT` o `PENDING_VALIDATION`), `trees_count`, `worked_area_ha` (opcional; si se omite se toma de `layer_parcel_crops.area_ha`) y **`task_logs[]`** planos (`client_uuid`, `billing_source`, `subject_id`, `provider_subject_id`, `vehicle_asset_id`, `task_id`, `regular_hours`, `fuel_liters`, `fuel_from_own_warehouse`, `fuel_tank_id`, `file_id`) construidos directamente en Drift offline.
  - **Combustible solo en vehículos (`assets.category = VEHICLE`):** si un activo no es `VEHICLE`, se rechaza cualquier `fuel_liters` / `fuel_from_own_warehouse`; en vehículos con múltiples tareas, la app reparte el total de `fuel_liters` proporcionalmente por `regular_hours`.
  - **Ciclo de vida por bloque (`TaskLogStatus`, sin cierre de día):** el encargado cierra/envía **bloques** (no días) y el CRM valida o rechaza **bloques** (no días):
    - `DRAFT`: borrador en la app (editable y borrable vía `Anular` con confirmación).
    - `PENDING_VALIDATION`: bloque enviado por el encargado (solo lectura en app).
    - `REJECTED`: rechazado desde el CRM → queda **abierto en el móvil** para editar o anular y reenviar.
    - `VALIDATED`: validado por el CRM → inmutable (`409 TASK_LOG_LOCKED_BY_ADMIN`).
  - **Regla `H2` (ETT):** la app asigna en local los `subject_id` de `crew_daily_workers` de ese proveedor ordenados por menor `SUM(regular_hours)` acumulada del día (desempate `subject_id ASC`) y los envía en `task_logs[]`; el servidor valida `asistentes ETT >= líneas del proveedor` (`422 ETT_WORKERS_EXCEED_ROLL_CALL`), pertenencia de cada `subject_id` al proveedor en el pase de lista y que `task_id` esté asignada al proveedor en el proyecto (`project_provider_rates`).
  - **Regla `H3` (Maquinaria externa):** crea el `task_log` `EXTERNAL_MACHINERY` con `subject_id` nullable (aperos/remolques sin conductor) o con el conductor asignado/sustituto seleccionado.
  - **Regla `H5` (Gasoil):** registra/modifica/elimina `stock_movements` (`OUT_EXTERNAL_FUEL`) en la misma transacción mientras el bloque esté en `DRAFT` o `REJECTED`.
  - **Regla `H7` (Albaranes offline):** la app genera `file_id` (UUID v4) en local y encola en `SyncOutboxTable` en orden FIFO estricto (`1.º UPLOAD_FILE` → `2.º UPSERT_CREW_BATCH`).

---

## Alineación con `flujo_cierre_diario_cuadrillas.md`
- [x] Añadido en **Bloque 3.5** el selector obligatorio de depósito (`fuel_tank_id`) cuando se marca *"Combustible regularizado desde almacén"* (Opción B) y alineado `file_id`.
- [x] Actualizado en **Sección 2.2** y **Paso 2** que el pase de lista para `FIXED` (fijos y fijos discontinuos) es **opcional**.
