# Fase 1: Base de Datos Local SSoT con Drift (SQLite), Motor Outbox y WebSockets

**Objetivo:** Establecer la infraestructura de persistencia relacional local con **Drift (SQLite)** como Fuente Única de Verdad (SSoT), el motor de sincronización transaccional (**Outbox Pattern**) y el cliente de **WebSockets (Laravel Reverb)**, de modo que al completar el Login en la siguiente fase, la app pueda persistir de inmediato el usuario, importar datos del servidor y escuchar eventos reactivos.

> **Nota de evolución (Maestros y Sync):** El esquema completo y definitivo de todas las tablas maestras Drift y columnas añadidas se define en [`analisis_carga_inicial_y_delta.md`](../arquitectura/analisis_carga_inicial_y_delta.md) y [`fase_04_1_datos_maestros_dtos_drift_sync.md`](fase_04_1_datos_maestros_dtos_drift_sync.md).

---

## 1. Esquema Drift (`lib/core/database/`)

### Tablas Maestras, Usuario y Outbox (`lib/core/database/tables/`):

```dart
import 'package:drift/drift.dart';

@DataClassName('AuthUser')
class AuthUsers extends Table {
  IntColumn get id => integer()();
  TextColumn get name => text()();
  TextColumn get surname => text()();
  TextColumn get email => text()();
  TextColumn get roleType => text()(); // SUPER_ADMIN, TECHNICAL, MANAGER, WORKER
  TextColumn get accessToken => text()();
  TextColumn get refreshToken => text()();
  DateTimeColumn get tokenExpiresAt => dateTime()();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('Project')
class Projects extends Table {
  IntColumn get id => integer()();
  TextColumn get name => text().withLength(min: 1, max: 255)();
  TextColumn get code => text().nullable()();
  BoolColumn get active => boolean().withDefault(const Constant(true))();
  DateTimeColumn get syncedAt => dateTime().withDefault(currentDateAndTime)();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('Campaign')
class Campaigns extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer().references(Projects, #id)();
  TextColumn get name => text().withLength(min: 1, max: 255)();
  TextColumn get campaignBase => text().nullable()(); // '2026'
  DateTimeColumn get startDate => dateTime()();
  DateTimeColumn get endDate => dateTime().nullable()();
  BoolColumn get active => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('CropParcel')
class CropParcels extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer().references(Projects, #id)();
  TextColumn get name => text()();
  TextColumn get sigpacCode => text().nullable()();
  RealColumn get areaHectares => real().nullable()();
  TextColumn get geojsonGeometry => text().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('Supplier')
class Suppliers extends Table {
  IntColumn get id => integer()();
  TextColumn get name => text().withLength(min: 1, max: 255)();
  TextColumn get taxId => text().nullable()(); // CIF/NIF
  TextColumn get supplierType => text().nullable()(); // 'ETT', 'SERVICE', 'MATERIAL'
  BoolColumn get active => boolean().withDefault(const Constant(true))();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('Worker')
class Workers extends Table {
  IntColumn get id => integer()();
  IntColumn get projectId => integer().references(Projects, #id)();
  IntColumn get supplierId => integer().nullable().references(Suppliers, #id)(); // ETT / Proveedor
  TextColumn get name => text()();
  TextColumn get surname => text()();
  TextColumn get nationalId => text().nullable()();
  TextColumn get avatarUrl => text().nullable()();
  IntColumn get defaultCrewId => integer().nullable()();
  DateTimeColumn get contractStartDate => dateTime()(); // Inicio de contrato vigente
  DateTimeColumn get contractEndDate => dateTime().nullable()(); // Fin de contrato (último día laborable)
  TextColumn get positionName => text().nullable()(); // Puesto (peón, tractorista, etc.)

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('SyncOutboxItem')
class SyncOutboxTable extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get clientUuid => text()(); // UUID v4 generado en cliente (Idempotency-Key)
  TextColumn get endpoint => text()();
  TextColumn get method => text()(); // POST, PUT, DELETE
  TextColumn get payloadJson => text()();
  TextColumn get status => text().withDefault(const Constant('PENDING'))(); // PENDING, PROCESSING, FAILED
  IntColumn get retryCount => integer().withDefault(const Constant(0))();
  TextColumn get lastError => text().nullable()();
  DateTimeColumn get createdAt => dateTime().withDefault(currentDateAndTime)();
  DateTimeColumn get updatedAt => dateTime().withDefault(currentDateAndTime)();
}

@DataClassName('SyncState')
class SyncStates extends Table {
  TextColumn get entityType => text()(); // 'workers', 'plots', 'assets', etc.
  IntColumn get lastChangelogId => integer().withDefault(const Constant(0))(); // High Watermark since_id
  DateTimeColumn get lastServerTimestamp => dateTime().nullable()();

  @override
  Set<Column> get primaryKey => {entityType};
}
```

---

## 2. Base de Datos Central (`lib/core/database/app_database.dart`)

```dart
import 'dart:io';
import 'package:drift/drift.dart';
import 'package:drift/native.dart';
import 'package:path_provider/path_provider.dart';
import 'package:path/path.dart' as p;
import 'tables/master_tables.dart';
import 'tables/sync_outbox_table.dart';

part 'app_database.g.dart';

@DriftDatabase(tables: [
  AuthUsers,
  Projects,
  Campaigns,
  CropParcels,
  Suppliers,
  Workers,
  SyncStates,
  SyncOutboxTable,
])
class AppDatabase extends _$AppDatabase {
  AppDatabase() : super(_openConnection());

  @override
  int get schemaVersion => 1;

  static LazyDatabase _openConnection() {
    return LazyDatabase(() async {
      final dbFolder = await getApplicationDocumentsDirectory();
      final file = File(p.join(dbFolder.path, 'agrogenil_2026.sqlite'));
      return NativeDatabase.createInBackground(file);
    });
  }
}
```

---

## 3. Cliente WebSocket / Laravel Reverb (`lib/core/sync/reverb_socket_client.dart`)

> [!IMPORTANT]
> **Modificaciones / Correcciones de Arquitectura:**
>
> 1. **Soporte SSL/WSS:** Se añade `isSecure` para permitir `wss://` en entornos HTTPS/producción y evitar bloqueos por *cleartext traffic*.
> 2. **Uso de `userToken`:** Se inyecta en la URI (`auth=$userToken`) para permitir la autorización en canales privados y de presencia de Laravel Reverb.

```dart
import 'dart:convert';
import 'package:web_socket_channel/web_socket_channel.dart';

class ReverbSocketClient {
  WebSocketChannel? _channel;
  final String host;
  final int port;
  final String appKey;
  final bool isSecure; // [MODIFICADO] Soporte para WSS en producción

  ReverbSocketClient({
    required this.host,
    required this.port,
    required this.appKey,
    this.isSecure = false, // [MODIFICADO] Default false en desarrollo local
  });

  void connect(String userToken, void Function(String event, dynamic data) onEvent) {
    final scheme = isSecure ? 'wss' : 'ws'; // [MODIFICADO] Esquema dinámico
    // [MODIFICADO] Se inyecta userToken en la query string para autenticación en Reverb
    final uri = Uri.parse(
      '$scheme://$host:$port/app/$appKey?protocol=7&client=js&version=8.4.0&flash=false&auth=$userToken',
    );
    _channel = WebSocketChannel.connect(uri);

    _channel?.stream.listen(
      (message) {
        final decoded = jsonDecode(message as String);
        final event = decoded['event'] as String? ?? '';
        final data = decoded['data'];
        onEvent(event, data);
      },
      onError: (error) {
        // Reconexión automática con backoff exponencial
      },
    );
  }

  void disconnect() {
    _channel?.sink.close();
    _channel = null;
  }
}
```

---

## 4. Motor de Sincronización Outbox (`lib/core/sync/sync_engine.dart`)

> [!IMPORTANT]
> **Modificaciones / Correcciones de Arquitectura:**
>
> 1. **Unificación a `clientUuid`:** Se reemplaza el parámetro `correlationId` por `clientUuid` en `enqueueMutation` para coincidir 1:1 con la columna Drift `SyncOutboxTable.clientUuid` y permitir que compile sin errores.
> 2. **Corrección de Bug Crítico en Reintentos (`dispatchPending`):** Anteriormente, al fallar una petición pasaba a `FAILED` pero el select buscaba solo `PENDING`, dejando los errores huérfanos sin reintentar. Ahora se procesan `PENDING` y `FAILED` (mientras `retryCount < 5`).
> 3. **Cabecera `Idempotency-Key`:** Se inyecta `item.clientUuid` en las cabeceras HTTP de `Dio` para garantizar idempotencia en reintentos.
> 4. **Actualización de `updatedAt`:** Se actualiza el timestamp en cada fallo registrado.

```dart
import 'dart:convert';
import 'package:dio/dio.dart';
import '../database/app_database.dart';
import '../network/http_client.dart';

class SyncEngine {
  final AppDatabase db;
  final ApiClient apiClient;

  SyncEngine({required this.db, required this.apiClient});

  Future<void> enqueueMutation({
    required String endpoint,
    required String method,
    required Map<String, dynamic> payload,
    required String clientUuid, // [MODIFICADO] Renombrado de correlationId a clientUuid
  }) async {
    await db.into(db.syncOutboxTable).insert(
      SyncOutboxTableCompanion.insert(
        clientUuid: clientUuid, // [MODIFICADO] Coincide con columna Drift
        endpoint: endpoint,
        method: method,
        payloadJson: jsonEncode(payload),
      ),
    );
  }

  Future<void> dispatchPending() async {
    // [MODIFICADO] Bugfix: Recuperar PENDING y FAILED con menos de 5 reintentos
    final pendingItems = await (db.select(db.syncOutboxTable)
          ..where((tbl) =>
              tbl.status.isIn(['PENDING', 'FAILED']) &
              tbl.retryCount.isSmallerThanValue(5))
          ..orderBy([(t) => OrderingTerm(expression: t.createdAt)]))
        .get();

    for (final item in pendingItems) {
      try {
        await apiClient.client.request(
          item.endpoint,
          data: jsonDecode(item.payloadJson),
          // [MODIFICADO] Envío de Idempotency-Key en cabecera HTTP
          options: Options(
            method: item.method,
            headers: {'Idempotency-Key': item.clientUuid},
          ),
        );
        await (db.delete(db.syncOutboxTable)..where((t) => t.id.equals(item.id))).go();
      } catch (e) {
        await (db.update(db.syncOutboxTable)..where((t) => t.id.equals(item.id))).write(
          SyncOutboxTableCompanion(
            status: const Value('FAILED'),
            retryCount: Value(item.retryCount + 1),
            lastError: Value(e.toString()),
            updatedAt: Value(DateTime.now()), // [MODIFICADO] Actualización de timestamp
          ),
        );
      }
    }
  }
}
```

---

## 5. Criterio de Verificación

- [ ] Generación `build_runner` completada sin errores (`AppDatabase`).
- [ ] SQLite abierto en Isolate en segundo plano con tablas creadas.
- [ ] Conexión inicial de socket Reverb preparada para escuchar tras el login.
