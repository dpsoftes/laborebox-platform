# Fase 5.0: Delta sobre Fase 4 y Blindaje de `SyncEngine`

> [Índice](./00_indice.md) | **Siguiente:** [5.1 Contratos API, DTOs y Mocks](./5_1_contratos_api_dtos_y_mocks.md)

---

> La **Fase 4 ya está cerrada** y no se modifica su documentación. Este paso prepara únicamente el campo `is_irrigation` en `TaskTypes` y extrae la interfaz `SyncEntityHandler` en `SyncEngine` antes de crear las tablas y handlers de `task_logs*`.

---

## Parte A — Delta `is_irrigation` sobre Maestros de Fase 4

### 1. `lib/core/models/master/task_type_dto.dart`

Añadir `final bool? isIrrigation;` respetando la nulabilidad (`bool?`) del DTO existente:

```dart
class TaskTypeDto {
  final int id;
  final String? countryCode;
  final String? name;
  final bool? isHarvest;
  final bool? isPruning;
  final bool? isAccounting;
  final bool? isIrrigation;
  final bool? isActive;

  const TaskTypeDto({
    required this.id,
    this.countryCode,
    this.name,
    this.isHarvest = false,
    this.isPruning = false,
    this.isAccounting = false,
    this.isIrrigation = false,
    this.isActive = true,
  });

  factory TaskTypeDto.fromJson(Map<String, Object?> json) => TaskTypeDto(
    id: json['id'] as int,
    countryCode: json['country_code'] as String?,
    name: json['name'] as String?,
    isHarvest: json['is_harvest'] as bool?,
    isPruning: json['is_pruning'] as bool?,
    isAccounting: json['is_accounting'] as bool?,
    isIrrigation: json['is_irrigation'] as bool?,
    isActive: json['is_active'] as bool?,
  );

  Map<String, Object?> toJson() => {
    'id': id,
    'country_code': countryCode,
    'name': name,
    'is_harvest': isHarvest,
    'is_pruning': isPruning,
    'is_accounting': isAccounting,
    'is_irrigation': isIrrigation,
    'is_active': isActive,
  };
}
```

### 2. `lib/core/database/tables/master_tables.dart`

Añadir `isIrrigation` en `class TaskTypes` (su `m.addColumn(taskTypes, taskTypes.isIrrigation)` se ejecuta en `if (from < 9)` dentro de [5.2 Persistencia Drift SQLite v9](./5_2_persistencia_drift_sqlite_v9.md)):

```dart
class TaskTypes extends Table {
  IntColumn get id => integer()();
  TextColumn get countryCode => text().nullable()();
  TextColumn get name => text().nullable()();
  BoolColumn get isHarvest => boolean().withDefault(const Constant(false)).nullable()();
  BoolColumn get isPruning => boolean().withDefault(const Constant(false)).nullable()();
  BoolColumn get isAccounting => boolean().withDefault(const Constant(false)).nullable()();
  BoolColumn get isIrrigation => boolean().withDefault(const Constant(false)).nullable()();
  BoolColumn get isActive => boolean().withDefault(const Constant(true)).nullable()();

  @override
  Set<Column> get primaryKey => {id};
}
```

### 3. `lib/core/mappers/master_database_mapper.dart` y `lib/core/store_cubits/master/master_cubit.dart`

- En `MasterDatabaseMapper.taskType(TaskTypeDto row)` (`master_database_mapper.dart`):

```dart
  static TaskTypesCompanion taskType(TaskTypeDto row) => TaskTypesCompanion(
    id: Value(row.id),
    countryCode: Value(row.countryCode),
    name: Value(row.name),
    isHarvest: Value(row.isHarvest),
    isPruning: Value(row.isPruning),
    isAccounting: Value(row.isAccounting),
    isIrrigation: Value(row.isIrrigation),
    isActive: Value(row.isActive),
  );
```

- En `MasterCubit` (`master_cubit.dart`, proyección de `db.taskTypes` a `TaskTypeDto`):

```dart
  (r) => TaskTypeDto(
    id: r.id,
    countryCode: r.countryCode,
    name: r.name,
    isHarvest: r.isHarvest,
    isPruning: r.isPruning,
    isAccounting: r.isAccounting,
    isIrrigation: r.isIrrigation,
    isActive: r.isActive,
  ),
```

---

## Parte B — Blindaje Evolutivo de `SyncEngine` (Open/Closed)

### 4. Nuevo contrato `lib/core/sync/sync_entity_handler.dart`

```dart
import '../database/app_database.dart';

class PreparedSyncRequest {
  final String endpoint;
  final String method;
  final Map<String, dynamic>? payload;
  final Map<String, dynamic>? queryParameters;

  const PreparedSyncRequest({
    required this.endpoint,
    required this.method,
    this.payload,
    this.queryParameters,
  });
}

abstract interface class SyncEntityHandler {
  Set<String> get supportedEntityTypes;
  Future<PreparedSyncRequest?> prepare(SyncOutboxItem item);
  Future<void> onSuccess(SyncOutboxItem item, dynamic data);
}
```

### 5. Desacoplo en `lib/core/sync/sync_engine.dart`

- Registrar handlers en un `Map<String, SyncEntityHandler>` con guarda contra colisiones de `entityType`:

```dart
  final Map<String, SyncEntityHandler> _handlers = {};

  void registerHandler(SyncEntityHandler handler) {
    for (final type in handler.supportedEntityTypes) {
      if (_handlers.containsKey(type)) {
        throw ArgumentError('Duplicate SyncEntityHandler for entityType: $type');
      }
      _handlers[type] = handler;
    }
  }
```

- En `_dispatchPending()`, despachar por `_handlers[item.entityType]` sin `if/else` específicos de cuadrillas o tareas, y añadir `403` al conjunto terminal `OutboxStatus.rejected`:

```dart
        final handler = _handlers[item.entityType];
        if (handler == null) {
          if (scope != null) blockedScopes.add(scope);
          continue;
        }
        final prepared = await handler.prepare(item);
        if (prepared == null) {
          if (scope != null) blockedScopes.add(scope);
          continue;
        }
        attempted.add(item.id);

        final response = await apiClient.request<dynamic>(
          prepared.endpoint,
          method: prepared.method,
          data: prepared.payload,
          queryParameters: prepared.queryParameters,
          options: Options(headers: {'Idempotency-Key': item.clientUuid}),
        );

        if (!response.isSuccess || response.isMock) {
          if (scope != null) blockedScopes.add(scope);
          if (!response.isMock && response.statusCode == 409) {
            await _markTerminal(
              item.id,
              status: OutboxStatus.conflict,
              errorCode: response.errorCode,
              error: '${response.statusCode}: ${response.message}',
            );
            continue;
          }
          if (!response.isMock &&
              response.errorCode != 'SERVER_ERROR' &&
              const {400, 403, 404, 422}.contains(response.statusCode)) {
            await _markTerminal(
              item.id,
              status: OutboxStatus.rejected,
              errorCode: response.errorCode,
              error: '${response.statusCode}: ${response.message}',
            );
            continue;
          }
          throw _DispatchFailure(
            response.isMock
                ? 'MOCK_RESPONSE_NOT_SYNCED'
                : '${response.statusCode}: ${response.message}',
          );
        }

        await db.transaction(() async {
          await handler.onSuccess(item, response.data);
          await (db.delete(db.syncOutboxTable)
            ..where((table) => table.id.equals(item.id))).go();
        });
```

*(Nota: mantener en `SyncEngine` el caso especial existente de `worker_avatar` con `GET fileRead` + borrado de `local_photo_path`, encapsulado dentro del propio `CrewsSyncHandler` o como paso previo en su `prepare`/`onSuccess` sin alterar los tests de Fase 3).*

### 6. Adaptación mínima de `CrewsSyncHandler` (`lib/core/sync/crews_sync_handler.dart`)

Implementar `SyncEntityHandler` delegando en sus métodos actuales de Fase 3 sin cambiar su lógica interna:

```dart
class CrewsSyncHandler implements SyncEntityHandler {
  // ... constructor y métodos existentes sin cambios ...

  @override
  Set<String> get supportedEntityTypes => const {
    'daily',
    'daily_worker',
    'worker_quick_create',
    'worker_avatar',
  };

  @override
  Future<PreparedSyncRequest?> prepare(SyncOutboxItem item) async {
    final prepared = await prepareLegacy(item); // método prepare() actual
    if (prepared == null) return null;
    return PreparedSyncRequest(
      endpoint: prepared.endpoint,
      method: item.method,
      payload: prepared.payload,
      queryParameters: item.entityType == 'daily_worker' && item.method == 'DELETE'
          ? {'row_version': prepared.payload['row_version']}
          : null,
    );
  }

  @override
  Future<void> onSuccess(SyncOutboxItem item, dynamic data) async {
    final confirmed = await confirmResponse(item, data);
    await reconcile(item, confirmed, repository.payload(item));
  }
}
```

---

## Criterio de Verificación de 5.0

- [ ] `flutter analyze` sin errores ni warnings nuevos.
- [ ] Tests existentes de **Fase 3** (`CrewsSyncHandler` / `SyncEngine`) y **Fase 4** (`MasterCubit` / `MasterDatabaseMapper`) pasan **sin modificar sus expectativas**.

---

> [Índice](./00_indice.md) | **Siguiente:** [5.1 Contratos API, DTOs y Mocks](./5_1_contratos_api_dtos_y_mocks.md)
