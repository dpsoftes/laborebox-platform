## **TAREA: MODIFICACIONES DE BASE DE DATOS PARA CIERRE DE DIARIO DE CUADRILLAS (APP MÓVIL)**

**Descripción General:**
Ampliar el esquema MySQL de `api_2026` sobre las tablas existentes (`assets`, `contracts`, `task_logs`, `task_log_plots`, `stock_movements`) para dar soporte completo al cierre por bloques del Diario de Cuadrillas desde la App Móvil (`agrogenil-app`), manteniendo **0 tablas nuevas** y apoyándose en el encargo previo de creación de `task_logs` y `task_log_plots` (`clickup-publish.md` — `SUBTAREA 2`).

---

## **SUBTAREA 1: MODIFICAR TABLA `assets` (EMPLEADO EXTERNO ASIGNADO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** La maquinaria de servicios externos o alquiler (`nature = 'EVENTUAL'`) acude normalmente con su propio conductor, quien pasa lista en campo por control de presencia y PRL, pero cuyo coste no se imputa como mano de obra sino por la tarifa de la máquina (`Proveedor + Tarea`).
- **¿Para qué?** Vincular en el alta del activo en CRM al sujeto tipo empleado externo (`employee_subject_id`) asignado habitualmente a esa máquina, para precargarlo automáticamente en la app y conciliar su pase de lista sin fricción operativa.

**Reglas de Negocio y Restricciones:**

1. **Sin colisión con el titular:** `assets.subject_id` permanece intacto como titular del activo (Ente Administrativo si `FIXED`, Proveedor si `EVENTUAL`). La nueva FK debe llamarse `employee_subject_id`.
2. **Nullable para aperos y remolques:** `employee_subject_id` debe aceptar `NULL`, ya que un activo alquilado puede ser un apero o remolque sin conductor propio.
3. **Sin tarifas en activo:** todas las tarifas de maquinaria externa se gestionan por `Proveedor + Tarea` en `project_provider_rates`; no se añaden columnas de tarifa en `assets`.

| **Campo / Índice** | **Cambio** | **Definición MySQL** | **Descripción** |
| :--- | :--- | :--- | :--- |
| `employee_subject_id` | Añadir | `BIGINT UNSIGNED NULL DEFAULT NULL` | FK a `subjects.id` (`ON DELETE SET NULL`) del conductor externo asignado |
| `idx_asset_employee_subject` | Añadir | `KEY (employee_subject_id)` | Índice para consultas por conductor asignado |

```sql
ALTER TABLE `assets`
  ADD COLUMN `employee_subject_id` BIGINT UNSIGNED NULL DEFAULT NULL AFTER `subject_id`,
  ADD KEY `idx_asset_employee_subject` (`employee_subject_id`),
  ADD CONSTRAINT `fk_assets_employee_subject` FOREIGN KEY (`employee_subject_id`) REFERENCES `subjects` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
```

---

## **SUBTAREA 2: MODIFICAR TABLA `contracts` (CONDUCTOR EXTERNO `MACHINERY_OPERATOR`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Hoy `contracts.relationship_type` solo distingue `ETT` y `SUBCONTRACT`, y exige `pyg_account NOT NULL`. Los conductores externos vinculados a maquinaria externa no son personal ETT y sus horas personales no generan coste salarial ni apunte en PyG de personal.
- **¿Para qué?** Tipificar de forma determinista al conductor de maquinaria externa mediante `MACHINERY_OPERATOR` para excluirlo del cómputo de horas pendientes de cuadrilla y permitir su alta contractual sin cuenta analítica salarial.

**Reglas de Negocio y Restricciones:**

1. **Nuevo valor en `relationship_type`:** ampliar el `ENUM` con `'MACHINERY_OPERATOR'` junto a `'ETT'` y `'SUBCONTRACT'`.
2. **Cuenta PyG nullable:** `contracts.pyg_account` pasa a aceptar `NULL` únicamente cuando `relationship_type = 'MACHINERY_OPERATOR'` (en `FIXED`, `EVENTUAL`, `ETT` y `SUBCONTRACT` sigue siendo obligatoria a nivel de validación).
3. **Fijos y `extra_hours`:** pasar lista para `ContractType = 'FIXED'` (fijos y fijos discontinuos) es opcional sin bloqueo en BD; la columna `crew_daily_workers.extra_hours` se mantiene intacta.

| **Campo / Índice** | **Cambio** | **Definición MySQL** | **Descripción** |
| :--- | :--- | :--- | :--- |
| `relationship_type` | Modificar | `ENUM('ETT', 'SUBCONTRACT', 'MACHINERY_OPERATOR') NULL DEFAULT NULL` | Añade tipología de conductor de maquinaria externa |
| `pyg_account` | Modificar | `VARCHAR(255) NULL DEFAULT NULL` | Permite `NULL` cuando `relationship_type = 'MACHINERY_OPERATOR'` |

```sql
ALTER TABLE `contracts`
  MODIFY COLUMN `relationship_type` ENUM('ETT', 'SUBCONTRACT', 'MACHINERY_OPERATOR') NULL DEFAULT NULL,
  MODIFY COLUMN `pyg_account` VARCHAR(255) NULL DEFAULT NULL;
```

---

## **SUBTAREA 3: MODIFICAR TABLA `task_logs` (BLOQUES DE CUADRILLA, MAQUINARIA EXTERNA Y ALBARÁN)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cada ítem del cierre de diario de cuadrilla (eventual, trabajador ETT expandido internamente y maquinaria externa) genera un parte en `task_logs` agrupado en bloques de envío (`closure_batch_uuid`). Hoy `task_logs` no enlaza en cabecera con `crew_daily`, exige `subject_id NOT NULL` (bloqueando aperos/remolques sin conductor) y no distingue el origen de facturación ni el albarán adjunto en `files`.
- **¿Para qué?** Unificar en `task_logs` todos los partes del cierre de cuadrilla con trazabilidad completa al pase de lista, al bloque de cierre, al combustible de depósito y al archivo adjunto.

**Reglas de Negocio y Restricciones:**

1. **`subject_id` nullable condicionado:** `task_logs.subject_id` acepta `NULL` **únicamente** cuando `billing_source = 'EXTERNAL_MACHINERY'` (aperos o remolques alquilados sin conductor); en `OWN_WORKER` y `ETT_WORKER` sigue siendo obligatorio.
2. **Tipo UUID en `file_id`:** `files.id` es `CHAR(36)` (UUID), por lo que `task_logs.file_id` debe ser `CHAR(36) NULL` con FK a `files.id` (no `delivery_notes`, reservado a entradas de almacén).
3. **Agrupación por bloque y sin horas extra:** todos los partes enviados en una misma operación comparten `crew_daily_id` y `closure_batch_uuid`; en el diario de cuadrilla `extra_hours` se registra siempre a `0.00`.
4. **Sin `CHECK` PRL en `tasks`:** no se añade restricción `CHECK` en `tasks` para evitar conflictos con tareas de maquinaria externa; el filtro `requires_crew = 1 AND requires_vehicle = 0 AND requires_implement = 0` se aplica únicamente en consulta.

| **Campo / Índice** | **Cambio** | **Definición MySQL** | **Descripción** |
| :--- | :--- | :--- | :--- |
| `subject_id` | Modificar | `BIGINT UNSIGNED NULL DEFAULT NULL` | Nullable cuando `billing_source = 'EXTERNAL_MACHINERY'` |
| `crew_daily_id` | Añadir | `BIGINT UNSIGNED NULL DEFAULT NULL` | FK a `crew_daily.id` (`ON DELETE SET NULL`) |
| `closure_batch_uuid` | Añadir | `CHAR(36) NULL DEFAULT NULL` | UUID del bloque de cierre de cuadrilla |
| `billing_source` | Añadir | `ENUM('OWN_WORKER', 'ETT_WORKER', 'EXTERNAL_MACHINERY') NOT NULL DEFAULT 'OWN_WORKER'` | Origen de liquidación del parte |
| `fuel_from_own_warehouse` | Añadir | `TINYINT(1) NOT NULL DEFAULT 0` | `1` si el gasoil de maquinaria externa sale de depósito propio |
| `file_id` | Añadir | `CHAR(36) NULL DEFAULT NULL` | FK a `files.id` (`ON DELETE SET NULL`) del albarán firmado |
| `idx_task_logs_crew_daily_subject` | Añadir | `KEY (crew_daily_id, subject_id, billing_source)` | Optimiza cálculo al vuelo de horas por cuadrilla y operario |
| `idx_task_logs_closure_batch` | Añadir | `KEY (closure_batch_uuid)` | Optimiza lectura, edición y borrado por bloque |

```sql
ALTER TABLE `task_logs`
  MODIFY COLUMN `subject_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  ADD COLUMN `crew_daily_id` BIGINT UNSIGNED NULL DEFAULT NULL AFTER `contract_id`,
  ADD COLUMN `closure_batch_uuid` CHAR(36) NULL DEFAULT NULL AFTER `crew_daily_id`,
  ADD COLUMN `billing_source` ENUM('OWN_WORKER', 'ETT_WORKER', 'EXTERNAL_MACHINERY') NOT NULL DEFAULT 'OWN_WORKER' AFTER `task_id`,
  ADD COLUMN `fuel_from_own_warehouse` TINYINT(1) NOT NULL DEFAULT 0 AFTER `fuel_liters`,
  ADD COLUMN `file_id` CHAR(36) NULL DEFAULT NULL AFTER `delivery_note_id`,
  ADD KEY `idx_task_logs_crew_daily_subject` (`crew_daily_id`, `subject_id`, `billing_source`),
  ADD KEY `idx_task_logs_closure_batch` (`closure_batch_uuid`),
  ADD KEY `idx_task_logs_file` (`file_id`),
  ADD CONSTRAINT `fk_task_logs_crew_daily` FOREIGN KEY (`crew_daily_id`) REFERENCES `crew_daily` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_task_logs_file` FOREIGN KEY (`file_id`) REFERENCES `files` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
```

---

## **SUBTAREA 4: MODIFICAR TABLA `task_log_plots` (DATO ESTADÍSTICO `trees_count`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** En los datos diarios del cierre de cuadrilla se captura el número de árboles/plantas trabajados (o hectáreas en superintensivo) como métrica estadística y de trazabilidad sin impacto económico.
- **¿Para qué?** Almacenar `trees_count` en `task_log_plots` junto al ya existente `worked_area_ha`.

**Reglas de Negocio y Restricciones:**

1. **Valor único por bloque (sin `SUM` bruto fila a fila):** al agrupar `N` partes bajo un mismo `closure_batch_uuid`, `trees_count` y `worked_area_ha` representan el total del bloque en esa parcela. Cualquier consulta o informe debe leer un único valor por `(closure_batch_uuid, layer_parcel_crop_id)` (`DISTINCT`/`MAX`) y **nunca sumar fila a fila** sobre los partes del bloque.

| **Campo / Índice** | **Cambio** | **Definición MySQL** | **Descripción** |
| :--- | :--- | :--- | :--- |
| `trees_count` | Añadir | `INT UNSIGNED NULL DEFAULT NULL` | Dato estadístico de árboles/plantas trabajados en la parcela |

```sql
ALTER TABLE `task_log_plots`
  ADD COLUMN `trees_count` INT UNSIGNED NULL DEFAULT NULL AFTER `worked_area_ha`;
```

---

## **SUBTAREA 5: MODIFICAR TABLA `stock_movements` (GASOIL DE MAQUINARIA EXTERNA Y MERMAS)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cuando una máquina externa reposta gasoil desde un depósito propio (`fuel_from_own_warehouse = 1` y `fuel_tank_id` informado), debe descontarse el stock real del depósito y quedar trazado frente al proveedor para controlar posteriormente litros consumidos frente a litros devueltos/repuestos.
- **¿Para qué?** Añadir `provider_subject_id` en `stock_movements` y los tipos de movimiento específicos para gasoil externo y mermas.

**Reglas de Negocio y Restricciones:**

1. **Trazabilidad de proveedor:** `provider_subject_id` es obligatorio a nivel de aplicación cuando `movement_type IN ('OUT_EXTERNAL_FUEL', 'IN_EXTERNAL_FUEL_RETURN')`.
2. **Actualización y borrado previo a validación:** mientras el bloque vinculado (`origin_type = 'TASK_LOG'`, `origin_id = task_logs.id`) esté en `DRAFT` o `REJECTED`, editar un bloque modifica los movimientos en `stock_movements` y eliminar un bloque los elimina, recalculando el stock actual del depósito (`tanks`) dentro de la misma transacción.

| **Campo / Índice** | **Cambio** | **Definición MySQL** | **Descripción** |
| :--- | :--- | :--- | :--- |
| `provider_subject_id` | Añadir | `BIGINT UNSIGNED NULL DEFAULT NULL` | FK a `subjects.id` (`ON DELETE SET NULL`) del proveedor externo |
| `movement_type` | Modificar | `ENUM('IN_DELIVERY', 'OUT_TASK', 'OUT_MANUAL', 'ADJUSTMENT', 'OUT_EXTERNAL_FUEL', 'IN_EXTERNAL_FUEL_RETURN', 'OUT_LOSS') NOT NULL` | Añade salidas/devoluciones de gasoil externo y bajas por merma/caducidad/robo |
| `idx_mov_provider_subject` | Añadir | `KEY (provider_subject_id)` | Optimiza saldo de gasoil por proveedor |

```sql
ALTER TABLE `stock_movements`
  ADD COLUMN `provider_subject_id` BIGINT UNSIGNED NULL DEFAULT NULL AFTER `project_id`,
  MODIFY COLUMN `movement_type` ENUM('IN_DELIVERY', 'OUT_TASK', 'OUT_MANUAL', 'ADJUSTMENT', 'OUT_EXTERNAL_FUEL', 'IN_EXTERNAL_FUEL_RETURN', 'OUT_LOSS') NOT NULL,
  ADD KEY `idx_mov_provider_subject` (`provider_subject_id`),
  ADD CONSTRAINT `fk_mov_provider_subject` FOREIGN KEY (`provider_subject_id`) REFERENCES `subjects` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
```
