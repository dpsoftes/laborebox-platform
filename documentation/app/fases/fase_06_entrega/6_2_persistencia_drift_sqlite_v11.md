# Fase 6.2: Persistencia Drift SQLite (`schemaVersion => 11`)

> **Anterior:** [6.1 Contratos API y DTOs](./6_1_contratos_api_dtos_y_mocks.md) | [Índice](./00_indice.md) | **Siguiente:** [6.3 Repositorio y SyncHandler](./6_3_repositorio_y_sync_handler.md)

---

> **Cero tablas nuevas de dominio:** toda la operativa de cierre de diario de cuadrillas se persiste sobre las tablas ya existentes en `master_tables.dart`, `crews_tables.dart` y `task_logs_tables.dart`, agrupando partes mediante `crewDailyId` + `closureBatchUuid`.

---

## 1. Cambios en `lib/core/database/tables/master_tables.dart`

### `Assets`
Añadir las columnas de conductor externo asignado al activo (`1.1`):

```dart
IntColumn get employeeSubjectId => integer().nullable()();
TextColumn get assignedEmployeeName => text().nullable()();
```

Índice recomendado en `Assets`:
```dart
@TableIndex(name: 'idx_assets_employee_subject', columns: {#employeeSubjectId})
```

> **Nota sobre `Tanks`:** la tabla `Tanks` ya existe en `master_tables.dart` (`id`, `projectId`, `name`, `productType`, `currentStockLiters`) y se reutiliza directamente para el selector de depósito de gasoil (`fuelTankId`, filtrando por `productType == 'GASOIL'` e `isActive == true`). No se crea tabla `StockMovements` local; el consumo de gasoil se guarda en `TaskLogs` (`fuelTankId`, `fuelLiters`, `fuelFromOwnWarehouse`) y el backend genera/actualiza/elimina los `stock_movements` (`OUT_EXTERNAL_FUEL`) en la misma transacción del lote.

---

## 2. Cambios en `lib/core/database/tables/task_logs_tables.dart`

### 2.1. `TaskLogs`
1. **Hacer `subjectId` nullable** para soportar maquinaria externa sin conductor (aperos o remolques alquilados, regla `H3`):
   ```dart
   IntColumn get subjectId => integer().nullable()();
   ```
2. **Añadir columnas del cierre de cuadrilla:**
   ```dart
   IntColumn get crewDailyId => integer().nullable()();
   IntColumn get crewDailyLocalId => integer().nullable()();
   TextColumn get closureBatchUuid => text().nullable()();
   TextColumn get billingSource =>
       text().withDefault(const Constant('OWN_WORKER'))();
   TextColumn get fileId => text().nullable()();
   TextColumn get localFilePath => text().nullable()();
   BoolColumn get fuelFromOwnWarehouse =>
       boolean().withDefault(const Constant(false))();
   TextColumn get rejectionReason => text().nullable()();
   ```
3. **Añadir índice compuesto e índice de lote** (regla `idx_task_logs_crew_daily_subject`):
   ```dart
   @TableIndex(name: 'idx_task_logs_crew_daily_subject', columns: {#crewDailyId, #subjectId})
   @TableIndex(name: 'idx_tl_closure_batch', columns: {#closureBatchUuid})
   ```

### 2.2. `TaskLogPlots`
Añadir columna estadística de árboles/plantas (`4.6` / `H1`):
```dart
IntColumn get treesCount => integer().nullable()();
```

---

## 3. Migración en `lib/core/database/app_database.dart` (`schemaVersion => 11`)

Subir `int get schemaVersion => 11;` (actualmente `10` tras Fase 5 / 5bis) y añadir el bloque `if (from < 11)` dentro de `onUpgrade` de forma **idempotente** (sin borrar datos locales existentes):

- `Assets`: `ALTER TABLE assets ADD COLUMN ...` para `employee_subject_id` y `assigned_employee_name`.
- `TaskLogs`: añadir `crew_daily_id`, `crew_daily_local_id`, `closure_batch_uuid`, `billing_source` (default `'OWN_WORKER'`), `file_id`, `local_file_path`, `fuel_from_own_warehouse` (default `0`), `rejection_reason`. Para pasar `subject_id` de `NOT NULL` a `NULL`, ejecutar recreación segura de tabla en SQLite dentro de transacción o `customStatement` preservando todas las filas existentes de Fase 5.
- `TaskLogPlots`: añadir `trees_count`.
- Crear índices `idx_assets_employee_subject`, `idx_task_logs_crew_daily_subject` e `idx_tl_closure_batch`.

---

## 4. Consultas SQLite al Vuelo (Sin Tabla de Saldos)

1. **Horas pendientes por cuadrilla/trabajador (`crewDailyLocalId` / `crewDailyId`):**
   - Leer asistentes de `CrewDailyWorkersTable` (`isDeleted = false`, `attendanceStatus = 'PRESENT'`) excluyendo `relationshipType == 'MACHINERY_OPERATOR'`.
   - Sumar `TaskLogs.regularHours` (`isDeleted = false`) por `subjectId` filtrando por `crewDailyId`/`crewDailyLocalId` (y cruzando por `(subject_id, work_date)` para `FIXED` si pasó lista).
   - **Eventual propio:** `max(0.0, standardHours - assignedHours)`.
   - **Proveedor ETT:** agrupar asistentes por `providerSubjectId`, sumar su `standardHours` (`bolsaEtt`) y restar `SUM(regularHours)` de los `TaskLogs` de ese proveedor (`billingSource == 'ETT_WORKER'`).
2. **Datos estadísticos por lote (Regla `H1`):**
   - Leer `treesCount` y `workedAreaHa` con `MAX` / `DISTINCT` agrupado por `(closureBatchUuid, layerParcelCropId)`. **Prohibido** hacer `SUM` bruto fila a fila sobre los `task_logs` de un mismo lote.

---

## 5. Generación de Código

Tras aplicar los cambios en Drift:

```bash
dart run build_runner build --delete-conflicting-outputs
```
