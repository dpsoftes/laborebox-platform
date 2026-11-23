# 02. Persistencia Local Drift SQLite (SSoT)

## 1. Tablas Drift (`lib/core/database/tables/crews_tables.dart`)

```dart
import 'package:drift/drift.dart';

@DataClassName('LocalCrew')
class CrewsTable extends Table {
  IntColumn get localId => integer().autoIncrement()();
  IntColumn get serverId => integer().nullable().unique()();
  TextColumn get clientUuid => text().nullable().unique()();
  IntColumn get projectId => integer()();
  TextColumn get code => text()();
  TextColumn get name => text()();
  TextColumn get description => text().nullable()();
  BoolColumn get isActive => boolean().withDefault(const Constant(true))();
  IntColumn get rowVersion => integer().withDefault(const Constant(1))();
  DateTimeColumn get updatedAt => dateTime().withDefault(currentDateAndTime)();
}

@DataClassName('LocalCrewDaily')
class CrewDailiesTable extends Table {
  IntColumn get localId => integer().autoIncrement()();
  IntColumn get serverId => integer().nullable().unique()();
  TextColumn get clientUuid => text().nullable().unique()();
  IntColumn get crewId => integer()();
  IntColumn get campaignId => integer()();
  TextColumn get date => text()(); // YYYY-MM-DD
  IntColumn get foremanSubjectId => integer().nullable()();
  TextColumn get status => text().withDefault(const Constant('OPEN'))();
  TextColumn get notes => text().nullable()();
  IntColumn get rowVersion => integer().withDefault(const Constant(1))();
  DateTimeColumn get updatedAt => dateTime().withDefault(currentDateAndTime)();
}

@DataClassName('LocalCrewDailyWorker')
class CrewDailyWorkersTable extends Table {
  IntColumn get localId => integer().autoIncrement()();
  IntColumn get serverId => integer().nullable().unique()();
  TextColumn get clientUuid => text().nullable().unique()();
  IntColumn get crewDailyLocalId => integer()();
  IntColumn get crewDailyServerId => integer().nullable()();
  IntColumn get subjectId => integer()();
  IntColumn get contractId => integer().nullable()();
  TextColumn get workerType => text().withDefault(const Constant('EVENTUAL'))();
  TextColumn get attendanceStatus => text().withDefault(const Constant('PRESENT'))();
  RealColumn get standardHours => real().withDefault(const Constant(8.0))();
  RealColumn get actualHours => real().withDefault(const Constant(8.0))();
  RealColumn get extraHours => real().withDefault(const Constant(0.0))();
  TextColumn get notes => text().nullable()();
  IntColumn get rowVersion => integer().withDefault(const Constant(1))();
  DateTimeColumn get updatedAt => dateTime().withDefault(currentDateAndTime)();
}
```

## 2. Registro en `AppDatabase` (`lib/core/database/app_database.dart`)

1. Importar `tables/crews_tables.dart`.
2. Añadir `CrewsTable`, `CrewDailiesTable`, `CrewDailyWorkersTable` al array `tables: [...]` de `@DriftDatabase`.
3. Incrementar `schemaVersion` y añadir `onUpgrade` si aplica.
4. Ejecutar:

```bash
dart run build_runner build --delete-conflicting-outputs
```
