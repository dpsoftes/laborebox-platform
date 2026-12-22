# Fase 6.0: Delta sobre Maestros y Sync Bootstrap/Delta (`Sync/Pull`)

> [Índice](./00_indice.md) | **Siguiente:** [6.1 Contratos API, DTOs y Mocks](./6_1_contratos_api_dtos_y_mocks.md)

---

> Este paso cubre únicamente los **deltas sobre los DTOs de maestros y la ventana de hidratación en `Sync/Pull`** (reglas `S1`–`S4` de `cambios_contratos_cierre_diario_cuadrillas.md`) necesarios para que el Cierre de Diario de Cuadrillas funcione 100 % offline en `agrogenil-app`.

---

## 1. `AssetDto` (`lib/core/models/master/asset_dto.dart`) — Regla `S1` / `1.1`

`AssetDto` ya dispone de `taskIds`. Añadir el conductor externo asignado al activo (`employeeSubjectId` y `assignedEmployeeName` opcional para UI):

- `final int? employeeSubjectId;` (`json['employee_subject_id'] as int?`)
- `final String? assignedEmployeeName;` (leído de `json['assigned_employee']` si viene objeto `{ name, surname }` o plano `assigned_employee_name`, siempre tipado con `Map<String, Object?>?`, sin `dynamic`)

```dart
final int? employeeSubjectId;
final String? assignedEmployeeName;
```

En `ContextSyncStore`, al persistir `Assets`, guardar `employeeSubjectId` y `assignedEmployeeName` en la tabla `Assets` de Drift, además de mantener sincronizada la tabla puente `ProjectAssetTasks` (`projectId`, `assetId`, `taskId`) con `taskIds`.

---

## 2. `SupplierDto`, `ContextSupplierDto` y `SupplierType` — Regla `S2`

Archivos afectados:
- `lib/core/models/master/master_enums.dart` (`SupplierType`)
- `lib/core/models/master/supplier_dto.dart` (`SupplierDto`)
- `lib/core/models/sync/context_supplier_dto.dart` (`ContextSupplierDto`)

Cambios:
1. En `SupplierType` y `ProviderRelationType` (`master_enums.dart`), añadir el valor **`machineryOperator('MACHINERY_OPERATOR')`** para reconocer proveedores y operarios de maquinaria externa con conductor.
2. En `SupplierDto` y `ContextSupplierDto`, añadir **`final List<int> taskIds;`** (`json['task_ids']`, nunca importes en €): identifica las tareas habilitadas en `project_provider_rates` para ese proveedor dentro del proyecto.

---

## 3. `WorkerDto`, `ContextWorkerDto` y `CrewDailyWorkerDto` — Regla `S3` / `2.5`

Archivos afectados:
- `lib/core/models/master/worker_dto.dart`
- `lib/core/models/sync/context_worker_dto.dart`
- `lib/core/models/crews/crew_daily_worker_dto.dart`

Cambios:
1. Admitir `MACHINERY_OPERATOR` en `relationshipType` (`ProviderRelationType`) para distinguir en local tres colectivos dentro de `crew_daily_workers`:
   - Eventuales propios (`EVENTUAL`, sin proveedor ETT ni `MACHINERY_OPERATOR`).
   - Personal ETT (`ETT` + `providerSubjectId`, agrupables por proveedor para validar `workers_count <= asistentes ETT`).
   - Conductores externos de maquinaria (`MACHINERY_OPERATOR` + `providerSubjectId`), que pasan lista por PRL pero **quedan excluidos del cálculo al vuelo de horas pendientes de la cuadrilla**.
2. En `CrewDailyWorkerDto`, asegurar la lectura de `providerSubjectId` (`int?`) y `relationshipType` (`String?`).
3. **Fijos y fijos discontinuos (`FIXED`):** pasar lista es **opcional** (sin bloqueo en Pase de Lista). Si algún `FIXED` pasó lista, el cálculo al vuelo cruza sus `task_logs` de ese `(subject_id, work_date)`.

---

## 4. Ventana de Hidratación en `Sync/Pull` (`ContextSyncService`) — Regla `S4` / `H6`

Archivo afectado: `lib/core/sync/context_sync_service.dart` y `lib/core/sync/context_sync_store.dart`.

- `POST /api/app/sync/bootstrap` y `/api/app/sync/delta` incluyen la ventana operativa de los **últimos 7 días activos con movimientos** del proyecto para:
  - `crew_dailies` (`CrewDailiesTable`)
  - `crew_daily_workers` (`CrewDailyWorkersTable`)
  - `crew_task_logs` (`TaskLogs` + `TaskLogPlots` con `crewDailyId` / `closureBatchUuid`)
- **Motivación operativa:** en fincas grandes, el pase de lista matinal puede realizarlo un **encargado limitado** y el cierre vespertino un **encargado principal** en otro dispositivo; tener los últimos 7 días activos con movimientos en SQLite permite consultar el calendario, ver bloques `DRAFT`/`REJECTED`/`PENDING_VALIDATION`/`VALIDATED` y cerrar lotes 100 % offline.
- Al hidratar `crew_task_logs`, hacer upsert por `serverId` / `clientUuid` sin pisar cambios locales pendientes (`syncStatus == 'LOCAL_ONLY'` o `'PENDING_SYNC'`) salvo que el servidor devuelva `VALIDATED` con `rowVersion` superior.

---

## 5. Flags PRL en `TaskDto` (`lib/core/models/master/task_dto.dart`) — Regla `3.1` / `3.2`

Asegurar que `TaskDto` expone y `ContextSyncStore` persiste en `Tasks`:
- `requiresCrew` (`bool?`)
- `isExternal` (`bool?`)
- `requiresVehicle` (`bool?`)
- `requiresImplement` (`bool?`)
- `isHarvest`, `isPruning`, `isIrrigation`, `isTreatment` (de `TaskDto` / `TaskTypeDto`)

**Reglas de filtrado offline en la app (sin `CHECK` en BD):**
- **Selector de tarea de cuadrilla (personas y ETT):** `requiresCrew == true && requiresVehicle != true && requiresImplement != true`.
- **Selector de tarea de maquinaria externa:** tareas del catálogo `ProjectAssetTasks` del activo seleccionado (cruce con `SupplierDto.taskIds` del proveedor si aplica).
