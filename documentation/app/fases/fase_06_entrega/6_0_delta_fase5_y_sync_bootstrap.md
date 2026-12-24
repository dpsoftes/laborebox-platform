# Fase 6.0: Delta sobre Maestros y Sync Bootstrap/Delta (`Sync/Pull`)

> [Índice](./00_indice.md) | **Siguiente:** [6.1 Contratos API, DTOs y Mocks](./6_1_contratos_api_dtos_y_mocks.md)

---

> Este paso prepara únicamente los **deltas sobre los maestros, el pase de lista y la ventana de hidratación en `Sync/Pull`** (reglas `S1`–`S4` y `3.1`–`3.2` de `cambios_contratos_cierre_diario_cuadrillas.md`) necesarios para que el Cierre de Diario de Cuadrillas funcione 100 % offline en `agrogenil-app`.

---

## 1. Enums de Maestros (`lib/core/models/master/master_enums.dart`) — Regla `S2` / `2.1`

Añadir `machineryOperator('MACHINERY_OPERATOR')` en `SupplierType` y `ProviderRelationType` para distinguir proveedores y operarios de maquinaria externa con conductor:

```dart
enum SupplierType {
  ett('ETT'),
  subcontract('SUBCONTRACT'),
  machineryOperator('MACHINERY_OPERATOR');

  final String apiValue;
  const SupplierType(this.apiValue);
  static SupplierType? fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull;
}

enum ProviderRelationType {
  ett('ETT'),
  subcontract('SUBCONTRACT'),
  machineryOperator('MACHINERY_OPERATOR');

  final String apiValue;
  const ProviderRelationType(this.apiValue);
  static ProviderRelationType? fromApi(String? v) =>
      values.where((e) => e.apiValue == v).firstOrNull;
}
```

---

## 2. `AssetDto`, `MasterDatabaseMapper` y `MasterCubit` — Regla `S1` / `1.1`

### 2.1. `lib/core/models/master/asset_dto.dart`

Añadir `employeeSubjectId` y `assignedEmployeeName` (decodificando `assigned_employee` `{ name, last_names }` o `assigned_employee_name` sin `dynamic`):

> **Nota offline (`SyncAssetItem`):** `Sync/Pull` solo envía `employee_subject_id` (sin el nombre). En modo offline, la UI resuelve el nombre del conductor buscando `employeeSubjectId` en `Workers` / `CrewDailyWorkersTable`, usando `assignedEmployeeName` como respaldo si viene de endpoint REST.

```dart
import 'master_enums.dart';

class AssetDto {
  final int id;
  final int? projectId;
  final int? subjectId;
  final int? employeeSubjectId;
  final String? assignedEmployeeName;
  final String? code;
  final String? name;
  final String? technicalId;
  final AssetActivity? activity;
  final AssetNature? nature;
  final AssetCategory? category;
  final double? capacityLiters;
  final List<int> taskIds;
  final bool? isActive;

  const AssetDto({
    required this.id,
    this.projectId,
    this.subjectId,
    this.employeeSubjectId,
    this.assignedEmployeeName,
    this.code,
    this.name,
    this.technicalId,
    this.activity = AssetActivity.production,
    this.nature = AssetNature.fixed,
    this.category = AssetCategory.vehicle,
    this.capacityLiters,
    this.taskIds = const [],
    this.isActive = true,
  });

  factory AssetDto.fromJson(Map<String, Object?> json) {
    final assignedRaw = json['assigned_employee'];
    String? assignedName = json['assigned_employee_name'] as String?;
    if (assignedName == null && assignedRaw is Map<String, Object?>) {
      final firstName = assignedRaw['name'] as String? ?? '';
      final lastName =
          assignedRaw['last_names'] as String? ??
          assignedRaw['surname'] as String? ??
          '';
      final full = '$firstName $lastName'.trim();
      if (full.isNotEmpty) assignedName = full;
    }
    return AssetDto(
      id: json['id'] as int,
      projectId: json['project_id'] as int?,
      subjectId: json['subject_id'] as int?,
      employeeSubjectId: json['employee_subject_id'] as int?,
      assignedEmployeeName: assignedName,
      code: json['code'] as String?,
      name: json['name'] as String?,
      technicalId: json['technical_id'] as String?,
      activity: json['activity'] == null
          ? null
          : AssetActivity.fromApi(json['activity'] as String),
      nature: json['nature'] == null
          ? null
          : AssetNature.fromApi(json['nature'] as String),
      category: json['category'] == null
          ? null
          : AssetCategory.fromApi(json['category'] as String),
      capacityLiters: (json['capacity_liters'] as num?)?.toDouble(),
      taskIds: (json['task_ids'] as List<Object?>? ?? const [])
          .map((e) => e as int)
          .toList(growable: false),
      isActive: json['is_active'] as bool?,
    );
  }

  Map<String, Object?> toJson() => {
    'id': id,
    'project_id': projectId,
    'subject_id': subjectId,
    'employee_subject_id': employeeSubjectId,
    'assigned_employee_name': assignedEmployeeName,
    'code': code,
    'name': name,
    'technical_id': technicalId,
    'activity': activity?.apiValue,
    'nature': nature?.apiValue,
    'category': category?.apiValue,
    'capacity_liters': capacityLiters,
    'task_ids': taskIds,
    'is_active': isActive,
  };
}
```

### 2.2. `lib/core/mappers/master_database_mapper.dart` y `lib/core/store_cubits/master/master_cubit.dart`

En `MasterDatabaseMapper.asset(AssetDto row)`:

```dart
  static AssetsCompanion asset(AssetDto row) => AssetsCompanion(
    id: Value(row.id),
    projectId: Value(row.projectId),
    subjectId: Value(row.subjectId),
    employeeSubjectId: Value(row.employeeSubjectId),
    assignedEmployeeName: Value(row.assignedEmployeeName),
    code: Value(row.code),
    name: Value(row.name),
    technicalId: Value(row.technicalId),
    activity: Value(row.activity?.apiValue),
    nature: Value(row.nature?.apiValue),
    category: Value(row.category?.apiValue),
    capacityLiters: Value(row.capacityLiters),
    isActive: Value(row.isActive),
  );
```

En `MasterCubit` (proyección desde `db.assets` a `AssetDto`):

```dart
  (a) => AssetDto(
    id: a.id,
    projectId: a.projectId,
    subjectId: a.subjectId,
    employeeSubjectId: a.employeeSubjectId,
    assignedEmployeeName: a.assignedEmployeeName,
    code: a.code,
    name: a.name,
    technicalId: a.technicalId,
    activity: a.activity == null ? null : AssetActivity.fromApi(a.activity!),
    nature: a.nature == null ? null : AssetNature.fromApi(a.nature!),
    category: a.category == null ? null : AssetCategory.fromApi(a.category!),
    capacityLiters: a.capacityLiters,
    taskIds: assetTaskIdsByAsset[a.id] ?? const [],
    isActive: a.isActive,
  ),
```

---

## 3. `SupplierDto`, `ContextSupplierDto` y `ContextSyncJson` — Regla `S2`

### 3.1. `lib/core/models/master/supplier_dto.dart`

Añadir `final List<int> taskIds;` (`task_ids`, nunca importes en €):

```dart
import 'master_enums.dart';

class SupplierDto {
  final int id;
  final String? taxName;
  final String? commercialName;
  final String? taxCode;
  final SupplierType? supplierType;
  final List<int> taskIds;
  final bool? isActive;

  const SupplierDto({
    required this.id,
    this.taxName,
    this.commercialName,
    this.taxCode,
    this.supplierType,
    this.taskIds = const [],
    this.isActive = true,
  });

  factory SupplierDto.fromJson(Map<String, Object?> json) => SupplierDto(
    id: json['id'] as int,
    taxName: json['tax_name'] as String?,
    commercialName: json['commercial_name'] as String?,
    taxCode: json['tax_code'] as String?,
    supplierType: json['supplier_type'] == null
        ? null
        : SupplierType.fromApi(json['supplier_type'] as String),
    taskIds: (json['task_ids'] as List<Object?>? ?? const [])
        .map((e) => e as int)
        .toList(growable: false),
    isActive: json['is_active'] as bool?,
  );

  Map<String, Object?> toJson() => {
    'id': id,
    'tax_name': taxName,
    'commercial_name': commercialName,
    'tax_code': taxCode,
    'supplier_type': supplierType?.apiValue,
    'task_ids': taskIds,
    'is_active': isActive,
  };
}
```

### 3.2. `lib/core/models/sync/context_supplier_dto.dart` y `context_sync_json.dart`

```dart
import 'context_sync_json.dart';

class ContextSupplierDto {
  final int id;
  final String? name;
  final String? taxId;
  final String? supplierType;
  final String? commercialName;
  final List<int> taskIds;
  final bool? active;

  const ContextSupplierDto({
    required this.id,
    this.name,
    this.taxId,
    this.supplierType,
    this.commercialName,
    this.taskIds = const [],
    this.active,
  });

  static ContextSupplierDto fromJson(Object? value) =>
      ContextSyncJson.decodeSupplier(value);
  Map<String, Object?> toMap() => ContextSyncJson.encodeSupplier(this);
}
```

En `ContextSyncJson.decodeSupplier` / `encodeSupplier`:

```dart
  static ContextSupplierDto decodeSupplier(Object? value) {
    final json = _object(value);
    return ContextSupplierDto(
      id: _id(json['id']),
      name: _alias(json, ['tax_name', 'name']) as String?,
      taxId: _alias(json, ['tax_code', 'tax_id']) as String?,
      supplierType: json['supplier_type'] as String?,
      commercialName: json['commercial_name'] as String?,
      taskIds: _list(json['task_ids'], (e) => e as int),
      active: json['is_active'] as bool?,
    );
  }

  static Map<String, Object?> encodeSupplier(ContextSupplierDto row) => {
    'id': row.id,
    'tax_name': row.name,
    'tax_code': row.taxId,
    'supplier_type': row.supplierType,
    'commercial_name': row.commercialName,
    'task_ids': row.taskIds,
    'is_active': row.active,
  };
```

En `lib/core/mappers/context_sync_database_mapper.dart` (`ContextSyncDatabaseMapper.supplier(ContextSupplierDto row)`, importando `dart:convert`), persistir `taskIds` serializado en `Suppliers.taskIds` de Drift (ver [6.2 Persistencia Drift v11](./6_2_persistencia_drift_sqlite_v11.md)):

```dart
  static SuppliersCompanion supplier(ContextSupplierDto row) =>
      SuppliersCompanion(
        id: Value(row.id),
        name: Value(row.name),
        taxId: Value(row.taxId),
        supplierType: Value(row.supplierType),
        commercialName: Value(row.commercialName),
        taskIds: Value(jsonEncode(row.taskIds)),
        active: Value(row.active),
      );
```

En `lib/core/store_cubits/master/master_cubit.dart` (proyección desde `db.suppliers` a `SupplierDto`), decodificar `r.taskIds` (siempre como `List<Object?>` sin `dynamic`):

```dart
  (r) => SupplierDto(
    id: r.id,
    taxName: r.name,
    commercialName: r.commercialName,
    taxCode: r.taxId,
    supplierType:
        r.supplierType == null ? null : SupplierType.fromApi(r.supplierType),
    taskIds:
        (jsonDecode(r.taskIds) as List<Object?>)
            .map((e) => e as int)
            .toList(growable: false),
    isActive: r.active,
  ),
```

---

## 4. `CrewDailyWorkerDto` (`lib/core/models/crews/crew_daily_worker_dto.dart`) — Regla `S3` / `2.5`

Añadir `providerSubjectId` (`int?`) y `relationshipType` (`String?`) para separar en SQLite los tres colectivos dentro de `crew_daily_workers`:
- Eventuales propios (`EVENTUAL`, sin proveedor).
- Personal ETT (`ETT` + `providerSubjectId`, agrupables por proveedor).
- Conductores externos de maquinaria (`MACHINERY_OPERATOR` + `providerSubjectId`), que pasan lista por PRL pero quedan excluidos del cálculo al vuelo de horas pendientes.
- Fijos (`FIXED`): pasar lista es opcional; si alguno pasó lista, el cálculo al vuelo cruza sus `task_logs` de ese `(subject_id, work_date)`.

```dart
import '../mutation_dto.dart';

class CrewDailyWorkerDto implements MutationDto {
  final int? localId;
  final int? id;
  final String? clientUuid;
  final int? crewDailyId;
  final String? subjectClientUuid;
  final String displayName;
  final int subjectId;
  final int? contractId;
  final String workerType; // FIXED, EVENTUAL, EXTERNAL
  final int? providerSubjectId;
  final String? relationshipType; // ETT, SUBCONTRACT, MACHINERY_OPERATOR
  final String attendanceStatus; // PRESENT, ABSENT, JUSTIFIED, LATE
  final double standardHours;
  final double actualHours;
  final double extraHours;
  final String? notes;
  final int rowVersion;

  const CrewDailyWorkerDto({
    this.localId,
    this.id,
    this.clientUuid,
    this.crewDailyId,
    this.subjectClientUuid,
    this.displayName = '',
    required this.subjectId,
    this.contractId,
    this.workerType = 'EVENTUAL',
    this.providerSubjectId,
    this.relationshipType,
    this.attendanceStatus = 'PRESENT',
    this.standardHours = 8.0,
    this.actualHours = 8.0,
    this.extraHours = 0.0,
    this.notes,
    this.rowVersion = 1,
  });

  CrewDailyWorkerDto copyWith({
    int? localId,
    int? id,
    String? clientUuid,
    int? crewDailyId,
    String? subjectClientUuid,
    String? displayName,
    int? subjectId,
    int? contractId,
    String? workerType,
    int? providerSubjectId,
    String? relationshipType,
    String? attendanceStatus,
    double? standardHours,
    double? actualHours,
    double? extraHours,
    String? notes,
    int? rowVersion,
  }) {
    return CrewDailyWorkerDto(
      localId: localId ?? this.localId,
      id: id ?? this.id,
      clientUuid: clientUuid ?? this.clientUuid,
      crewDailyId: crewDailyId ?? this.crewDailyId,
      subjectClientUuid: subjectClientUuid ?? this.subjectClientUuid,
      displayName: displayName ?? this.displayName,
      subjectId: subjectId ?? this.subjectId,
      contractId: contractId ?? this.contractId,
      workerType: workerType ?? this.workerType,
      providerSubjectId: providerSubjectId ?? this.providerSubjectId,
      relationshipType: relationshipType ?? this.relationshipType,
      attendanceStatus: attendanceStatus ?? this.attendanceStatus,
      standardHours: standardHours ?? this.standardHours,
      actualHours: actualHours ?? this.actualHours,
      extraHours: extraHours ?? this.extraHours,
      notes: notes ?? this.notes,
      rowVersion: rowVersion ?? this.rowVersion,
    );
  }

  factory CrewDailyWorkerDto.fromJson(Map<String, Object?> json) {
    final firstName =
        json['worker_name'] as String? ?? json['name'] as String? ?? '';
    final lastName =
        json['worker_last_names'] as String? ??
        json['last_names'] as String? ??
        '';
    return CrewDailyWorkerDto(
      id: json['id'] as int?,
      clientUuid: json['client_uuid'] as String?,
      crewDailyId: json['crew_daily_id'] as int?,
      subjectClientUuid: json['subject_client_uuid'] as String?,
      displayName: '$firstName $lastName'.trim(),
      subjectId: json['subject_id'] as int? ?? 0,
      contractId: json['contract_id'] as int?,
      workerType: json['worker_type'] as String? ?? 'EVENTUAL',
      providerSubjectId: json['provider_subject_id'] as int?,
      relationshipType: json['relationship_type'] as String?,
      attendanceStatus: json['attendance_status'] as String? ?? 'PRESENT',
      standardHours: (json['standard_hours'] as num?)?.toDouble() ?? 8.0,
      actualHours: (json['actual_hours'] as num?)?.toDouble() ?? 8.0,
      extraHours: (json['extra_hours'] as num?)?.toDouble() ?? 0.0,
      notes: json['notes'] as String?,
      rowVersion: json['row_version'] as int? ?? 1,
    );
  }

  @override
  Map<String, Object?> toJson({bool? includeRowVersion}) => {
    if (clientUuid != null) 'client_uuid': clientUuid,
    if (crewDailyId != null) 'crew_daily_id': crewDailyId,
    'subject_id': subjectId,
    if (subjectClientUuid != null) 'subject_client_uuid': subjectClientUuid,
    if (contractId != null) 'contract_id': contractId,
    'worker_type': workerType,
    if (providerSubjectId != null) 'provider_subject_id': providerSubjectId,
    if (relationshipType != null) 'relationship_type': relationshipType,
    'attendance_status': attendanceStatus,
    'standard_hours': standardHours,
    'actual_hours': actualHours,
    'extra_hours': extraHours,
    if (notes != null) 'notes': notes,
    if ((includeRowVersion ?? true) && id != null) 'row_version': rowVersion,
  };
}
```

---

## 5. Ventana de Hidratación en `Sync/Pull` (`ContextSyncService` / `ContextSyncStore`) — Regla `S4` / `H6`

Archivos afectados: `lib/core/sync/context_sync_service.dart` y `lib/core/sync/context_sync_store.dart`.

### 5.1. Regla de ventana operativa y retención local
- `POST /api/app/sync/bootstrap` y `POST /api/app/sync/delta` hidratan `crew_dailies`, `crew_daily_workers` y `crew_task_logs` (`TaskLogs` + `TaskLogPlots` con `crewDailyId` / `closureBatchUuid`) para:
  1. Los **últimos 7 días activos con movimientos** del proyecto, **y además**
  2. **Todos los días pendientes de cierre** (pases de lista sin bloques o con horas pendientes) y **todos los partes/bloques no `VALIDATED`** (`DRAFT`, `PENDING_VALIDATION`, `REJECTED`), **sin límite de antigüedad**.
- **Regla de retención/purga en SQLite:** ninguna limpieza local de caché puede borrar `crew_dailies` con horas pendientes ni `task_logs` con `status != 'VALIDATED'` o `syncStatus` en `{'LOCAL_ONLY', 'PENDING_SYNC', 'CONFLICT'}`.

### 5.2. Upsert seguro de `crew_task_logs` en `ContextSyncStore`

Al aplicar el bloque `crew_task_logs` recibido en `bootstrap`/`delta`, no sobrescribir filas con mutaciones locales pendientes salvo que el servidor confirme `VALIDATED` con `rowVersion` superior:

```dart
Future<void> upsertRemoteCrewTaskLog(
  AppDatabase db,
  Map<String, Object?> json, {
  Uuid uuid = const Uuid(),
}) async {
  final serverId = json['id'] as int?;
  final clientUuid = json['client_uuid'] as String? ?? uuid.v4();
  final serverVersion = json['row_version'] as int? ?? 1;
  final serverStatus = json['status'] as String? ?? 'DRAFT';

  final existing = await (db.select(db.taskLogs)
        ..where(
          (t) =>
              t.clientUuid.equals(clientUuid) |
              (serverId != null
                  ? t.serverId.equals(serverId)
                  : const Constant(false)),
        )
        ..limit(1))
      .getSingleOrNull();

  if (existing != null &&
      const {'LOCAL_ONLY', 'PENDING_SYNC', 'CONFLICT'}
          .contains(existing.syncStatus) &&
      !(serverStatus == 'VALIDATED' && serverVersion > existing.rowVersion)) {
    return;
  }

  final companion = TaskLogsCompanion(
    serverId: Value(serverId),
    clientUuid: Value(existing?.clientUuid ?? clientUuid),
    campaignId: Value(json['campaign_id'] as int),
    workDate: Value(json['work_date'] as String),
    subjectId: Value(json['subject_id'] as int?),
    taskId: Value(json['task_id'] as int),
    providerSubjectId: Value(json['provider_subject_id'] as int?),
    vehicleAssetId: Value(json['vehicle_asset_id'] as int?),
    fuelTankId: Value(json['fuel_tank_id'] as int?),
    fuelLiters: Value((json['fuel_liters'] as num?)?.toDouble()),
    fuelFromOwnWarehouse: Value(json['fuel_from_own_warehouse'] as bool? ?? false),
    regularHours: Value((json['regular_hours'] as num?)?.toDouble() ?? 0.0),
    extraHours: const Value(0.0),
    crewDailyId: Value(json['crew_daily_id'] as int?),
    closureBatchUuid: Value(json['closure_batch_uuid'] as String?),
    billingSource: Value(json['billing_source'] as String? ?? 'OWN_WORKER'),
    fileId: Value(json['file_id'] as String?),
    // TaskLogDetailDto de Sync/Pull no incluye file_name ni rejection_reason;
    // se preservan los valores locales o los hidratados desde CrewDailyBatchDetailDto.
    fileName: const Value.absent(),
    rejectionReason: const Value.absent(),
    status: Value(serverStatus),
    syncStatus: const Value('SYNCED'),
    rowVersion: Value(serverVersion),
  );

  final int localId;
  if (existing != null) {
    localId = existing.id;
    await (db.update(db.taskLogs)..where((t) => t.id.equals(localId)))
        .write(companion);
  } else {
    localId = await db.into(db.taskLogs).insert(companion);
  }

  final rawPlots = json['plots'] as List<Object?>? ?? const [];
  await (db.delete(db.taskLogPlots)..where((p) => p.taskLogId.equals(localId)))
      .go();
  for (final rawPlot in rawPlots) {
    final plot = Map<String, Object?>.from(rawPlot! as Map);
    await db.into(db.taskLogPlots).insert(
      TaskLogPlotsCompanion.insert(
        clientUuid: plot['client_uuid'] as String? ?? uuid.v4(),
        taskLogId: localId,
        layerParcelCropId: Value(plot['layer_parcel_crop_id'] as int?),
        crewDailyId: Value(plot['crew_daily_id'] as int? ?? json['crew_daily_id'] as int?),
        workedAreaHa: Value((plot['worked_area_ha'] as num?)?.toDouble()),
        treesCount: Value(plot['trees_count'] as int?),
      ),
    );
  }
}
```

---

## 6. Helpers PRL en `TaskDto` (`lib/core/models/master/task_dto.dart`) — Regla `3.1` / `3.2`

`TaskDto` ya expone `requiresCrew`, `isExternal`, `requiresVehicle` e `requiresImplement`. Añadir getters tipados para el filtrado offline sin `CHECK` en BD:

```dart
  bool get isCrewManualTask =>
      (requiresCrew ?? false) &&
      !(requiresVehicle ?? false) &&
      !(requiresImplement ?? false);

  bool isAllowedForSupplier(List<int> supplierTaskIds, List<int>? assetTaskIds) {
    if (!supplierTaskIds.contains(id)) return false;
    if (assetTaskIds != null && assetTaskIds.isNotEmpty) {
      return assetTaskIds.contains(id);
    }
    return true;
  }
```

---

## 7. Parches Retroactivos de Compatibilidad (Fases 3, 4 y 5)

Para que la subida a Drift v11 y el cierre de cuadrillas no rompan compilación, migraciones ni flujos existentes de Fases 3–5, aplicar obligatoriamente estos 5 ajustes retroactivos:

### 7.1. Fase 3 — `CrewsRepository` y `CrewsDiaryCubit`

1. **`CrewsRepository.putWorker` (`lib/core/repositories/crews_repository.dart`, L227–244):** Añadir `providerSubjectId` y `relationshipType` en `CrewDailyWorkersTableCompanion` para que no se guarden a `NULL` offline:

```dart
      CrewDailyWorkersTableCompanion(
        serverId: Value(w.id ?? old?.serverId),
        clientUuid: Value(w.clientUuid ?? old?.clientUuid),
        crewDailyServerId: Value(dailyServerId),
        subjectId: Value(w.subjectId),
        subjectClientUuid: Value(w.subjectClientUuid),
        displayName: Value(w.displayName),
        contractId: Value(w.contractId),
        workerType: Value(w.workerType),
        providerSubjectId: Value(w.providerSubjectId),
        relationshipType: Value(w.relationshipType),
        attendanceStatus: Value(w.attendanceStatus),
        standardHours: Value(w.standardHours),
        actualHours: Value(w.actualHours),
        extraHours: Value(w.extraHours),
        notes: Value(w.notes),
        rowVersion: Value(w.rowVersion),
        isDeleted: const Value(false),
        updatedAt: Value(DateTime.now()),
      ),
```

2. **`CrewsRepository.workerDto` (L145–162) y `availableWorkers` (L298–308):**
   - En `workerDto(LocalCrewDailyWorker r)`: copiar `providerSubjectId: r.providerSubjectId` y `relationshipType: r.relationshipType` en `CrewDailyWorkerDto` (si no, leer un parte y re-guardarlo con `putDaily`/`upsertWorker` machaca ambos campos a `NULL`).
   - En `availableWorkers(int projectId, String date)`: copiar `providerSubjectId: w.supplierId` y `relationshipType: w.relationshipType` desde `db.workers`.

3. **`CrewsDiaryCubit` (`lib/core/store_cubits/crews_diary/crews_diary_cubit.dart`):**
   - **Smart Clone offline del día anterior (L292–302):** copiar `providerSubjectId: w.providerSubjectId` y `relationshipType: w.relationshipType` en cada `CrewDailyWorkerDto` clonado para que ETT y `MACHINERY_OPERATOR` no pierdan su clasificación al día siguiente.
   - **`quickCreateWorker` (L733–741):** `WorkerQuickCreateRequestDto` expone `dto.supplierId` (no `providerSubjectId`) y no incluye `relationshipType`; al añadir el trabajador recién creado (`EXTERNAL`) al parte diario, asignar `providerSubjectId: dto.supplierId` y resolver `relationshipType` desde `db.suppliers` (`supplier.supplierType`) cuando `dto.supplierId != null`.

### 7.2. Fase 4 — `ContextSyncDatabaseMapper.supplier` y `MasterCubit`

- `ContextSyncDatabaseMapper.supplier`: persistir `taskIds: Value(jsonEncode(row.taskIds))` (ver sección `3.2`).
- `MasterCubit`: decodificar `r.taskIds` en `SupplierDto` (ver sección `3.2`) y propagar `employeeSubjectId` / `assignedEmployeeName` en `AssetDto` (ver sección `2.2`).

### 7.3. Fase 5 — `TasksRepository` (`lib/core/repositories/tasks_repository.dart`)

1. **Compilación (`loadFullTaskLog`):** Al pasar `TaskLogs.subjectId` a `int?` en Drift v11, `TaskLogDto(subjectId: ...)` no acepta `int?`. Guardar además que Fase 5 nunca cargue un parte de bloque de cuadrilla:

```dart
    if (l.subjectId == null || l.closureBatchUuid != null) {
      return null;
    }
    return TaskLogDto(
      // ...
      subjectId: l.subjectId!,
      // ...
    );
```

2. **Aislamiento de partes de cuadrilla (`closureBatchUuid != null`):**
   - En `issues()`, `syncPendingFromServer()` (L516–528), `getPendingDayLogs()` y `submitDayForValidation()`, añadir el filtro `& t.closureBatchUuid.isNull()` en las consultas sobre `db.taskLogs` para no listar, sobrescribir ni enviar individualmente por `POST /api/app/task-logs` partes pertenecientes a un cierre de cuadrilla (sin ese filtro en `syncPendingFromServer()`, cualquier parte de cuadrilla sincronizado que no venga en `/api/app/task-logs/pending` dispararía `fetchAndCacheTaskLogDetail` → `saveTaskLogOffline` y machacaría `closureBatchUuid`, `billingSource`, `fileId`, `crewDailyId` y `treesCount`).
   - En `deleteTaskLogOffline()`, comprobar `if (row.closureBatchUuid != null) { throw StateError('Los partes de cuadrilla se editan desde el cierre de cuadrillas'); }` para impedir el borrado individual de una línea de bloque.
   - En `loadMonthSummary()`, decidir explícitamente si las horas de cuadrilla cuentan en el resumen mensual individual o si también filtran `t.closureBatchUuid.isNull()`, sin habilitar edición individual.

### 7.4. Tests de migración de Fase 5 bis (`test/core/tasks/phase_five_bis_test.dart`)

- En `TaskLogsCompanion.insert(...)`: cambiar `subjectId: 3` por `subjectId: const Value(3)` (al ser nullable en Drift v11, `insert` pasa a recibir `Value<int?>`).
- En la aserción de `PRAGMA user_version`: cambiar el literal `10` por `db.schemaVersion`.

### 7.5. Orden de migración Drift v11 en `AppDatabase.onUpgrade`

La creación de `assets.employee_subject_id`, `assets.assigned_employee_name` y `suppliers.task_ids` debe ejecutarse **antes** de `if (from < 8)` (junto al bloque `if (from < 10)` de `tasks.is_irrigation`), para que `m.alterTable(TableMigration(suppliers))` y `m.alterTable(TableMigration(assets))` no fallen al migrar desde v7 (ver detalle en [6.2 Persistencia Drift v11](./6_2_persistencia_drift_sqlite_v11.md)).

---

## Criterio de Verificación de 6.0

- [ ] `SupplierType` y `ProviderRelationType` incluyen `machineryOperator('MACHINERY_OPERATOR')`.
- [ ] `AssetDto`, `SupplierDto`, `ContextSupplierDto` y `CrewDailyWorkerDto` compilan con `Map<String, Object?>` (cero `dynamic`).
- [ ] `ContextSyncDatabaseMapper.supplier` persiste `taskIds` y `MasterCubit` hidrata `SupplierDto.taskIds` y `AssetDto.employeeSubjectId`/`assignedEmployeeName`.
- [ ] `CrewsRepository` (`putWorker`, `workerDto`, `availableWorkers`) y `CrewsDiaryCubit` (Smart Clone + `quickCreateWorker`) persisten y propagan `providerSubjectId` y `relationshipType`.
- [ ] `TasksRepository` filtra `closureBatchUuid.isNull()` (incluyendo `syncPendingFromServer()`) y protege `loadFullTaskLog` / `deleteTaskLogOffline` frente a `subjectId == null` y partes de cuadrilla.
- [ ] `ContextSyncStore.upsertRemoteCrewTaskLog` protege mutaciones locales pendientes (`LOCAL_ONLY`, `PENDING_SYNC`, `CONFLICT`) salvo `VALIDATED` con `rowVersion` superior.
- [ ] `flutter analyze` sin errores en `lib/` y `test/`, y `flutter test test/core/tasks/phase_five_bis_test.dart test/core/database/` en verde.
