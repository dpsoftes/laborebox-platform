# Propuesta Técnica: Soporte Dual Móvil + Web vía Barrel Shim (`agrogenil-app`)

**Objetivo:** Permitir compilar y depurar `agrogenil-app` en **Móvil (Android/iOS)** y en **Navegador (Flutter Web / Chrome)** de forma transparente para el desarrollador móvil, sin obligarle a aprender abstracciones nuevas ni a mantener condicionales de plataforma en pantallas, Cubits, repositorios o nuevas tablas Drift.

---

## 1. Principio Arquitectónico (Vía 1: Barrel Shim Único)

Dart Web resuelve los `import` en **tiempo de compilación**, por lo que `import 'dart:io';` y `import 'package:drift/native.dart';` impiden compilar para Chrome.

En lugar de reescribir la lógica de archivos en toda la app, se introducen **tres puntos puente** con *conditional imports*:

1. **`lib/core/database/connection/db_connection.dart`** — elige `NativeDatabase` (Móvil) vs `WasmDatabase` (Web).
2. **`lib/core/platform/io.dart`** — en Móvil re-exporta `dart:io` **literalmente**; en Web exporta `io_web_shim.dart` (clones compatibles de `File`, `Directory`, `Platform` y `FileSystemException`).
3. **`lib/core/platform/app_directories.dart`** — en Móvil delega en `path_provider` (`getApplicationDocumentsDirectory`); en Web devuelve un `Directory` virtual sin lanzar excepción.

**Regla única para el equipo móvil:**
- Usar `import 'package:agrogenil/core/platform/io.dart';` en lugar de `import 'dart:io';` (fácil de vigilar con una comprobación en CI).
- Todo lo demás (`File`, `Directory`, `Platform`, Drift, Cubits, repositorios) se programa **exactamente igual que en móvil**.

---

## 2. Bloque 1: Base de Datos Drift (`AppDatabase`)

Una vez extraída la conexión, añadir nuevas tablas, columnas o migraciones en `AppDatabase` funciona igual en Móvil y en Web.

### 2.1. Puerto (`lib/core/database/connection/db_connection.dart`)

```dart
export 'db_connection_io.dart'
    if (dart.library.js_interop) 'db_connection_web.dart';
```

### 2.2. Adaptador Móvil/IO (`lib/core/database/connection/db_connection_io.dart`)

```dart
import 'dart:io';

import 'package:drift/drift.dart';
import 'package:drift/native.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';

QueryExecutor openAppConnection() {
  return LazyDatabase(() async {
    final directory = await getApplicationDocumentsDirectory();
    final file = File(p.join(directory.path, 'agrogenil_2026.sqlite'));
    return NativeDatabase.createInBackground(file);
  });
}
```

### 2.3. Adaptador Web (`lib/core/database/connection/db_connection_web.dart`)

Requiere incluir `sqlite3.wasm` y `drift_worker.js` en `agrogenil-app/web/` (compatibles con `drift: ^2.31.0`).

```dart
import 'package:drift/drift.dart';
import 'package:drift/wasm.dart';
import 'package:flutter/foundation.dart';

QueryExecutor openAppConnection() {
  return LazyDatabase(() async {
    final result = await WasmDatabase.open(
      databaseName: 'agrogenil_2026',
      sqlite3Uri: Uri.parse('sqlite3.wasm'),
      driftWorkerUri: Uri.parse('drift_worker.js'),
    );
    if (result.missingFeatures.isNotEmpty) {
      debugPrint('Drift Web fallback features: ${result.missingFeatures}');
    }
    return result.resolvedExecutor;
  });
}
```

### 2.4. Cambio en `lib/core/database/app_database.dart`

Eliminar `import 'dart:io';` y `import 'package:drift/native.dart';`, importar `connection/db_connection.dart` y delegar:

```dart
import 'connection/db_connection.dart';
```

```dart
  static QueryExecutor _openConnection() => openAppConnection();
```

---

## 3. Bloque 2: Barrel Shim de `dart:io` (`core/platform/io.dart`)

### 3.1. Puerto (`lib/core/platform/io.dart`)

```dart
export 'dart:io'
    if (dart.library.js_interop) 'io_web_shim.dart';
```

### 3.2. Shim Web (`lib/core/platform/io_web_shim.dart`)

Proporciona compatibilidad en compilación y ejecución en navegador para `File`, `Directory`, `Platform` y `FileSystemException`:

```dart
import 'dart:typed_data';

class FileSystemException implements Exception {
  final String message;
  final String? path;

  const FileSystemException([this.message = '', this.path]);

  @override
  String toString() =>
      path == null ? 'FileSystemException: $message' : 'FileSystemException: $message ($path)';
}

class Directory {
  final String path;
  static final Set<String> _dirs = {'/'};

  Directory(this.path);

  Future<bool> exists() async => _dirs.contains(path);

  bool existsSync() => _dirs.contains(path);

  Future<Directory> create({bool recursive = false}) async {
    _dirs.add(path);
    return this;
  }

  void createSync({bool recursive = false}) {
    _dirs.add(path);
  }
}

class File {
  final String path;
  static final Map<String, Uint8List> _memoryFiles = {};

  File(this.path);

  Future<bool> exists() async => _memoryFiles.containsKey(path);

  bool existsSync() => _memoryFiles.containsKey(path);

  Future<Uint8List> readAsBytes() async {
    final bytes = _memoryFiles[path];
    if (bytes == null) {
      throw FileSystemException('Cannot open file', path);
    }
    return bytes;
  }

  Uint8List readAsBytesSync() {
    final bytes = _memoryFiles[path];
    if (bytes == null) {
      throw FileSystemException('Cannot open file', path);
    }
    return bytes;
  }

  Future<File> writeAsBytes(List<int> bytes, {bool flush = false}) async {
    _memoryFiles[path] = Uint8List.fromList(bytes);
    return this;
  }

  Future<File> copy(String newPath) async {
    final bytes = await readAsBytes();
    _memoryFiles[newPath] = Uint8List.fromList(bytes);
    return File(newPath);
  }

  Future<void> delete({bool recursive = false}) async {
    _memoryFiles.remove(path);
  }
}

abstract final class Platform {
  static bool get isAndroid => false;
  static bool get isIOS => false;
  static bool get isWindows => false;
  static bool get isLinux => false;
  static bool get isMacOS => false;
  static String get operatingSystem => 'web';
}
```

### 3.3. Directorio de documentos (`lib/core/platform/app_directories.dart`)

`getApplicationDocumentsDirectory()` de `path_provider` lanza excepción en Web; se encapsula una sola vez:

```dart
import 'package:flutter/foundation.dart';
import 'package:path_provider/path_provider.dart';

import 'io.dart';

Future<Directory> getSafeAppDocumentsDirectory() async {
  if (kIsWeb) {
    final dir = Directory('/web_documents');
    await dir.create(recursive: true);
    return dir;
  }
  return getApplicationDocumentsDirectory();
}
```

### 3.4. Puntos concretos que requieren atención en Web

Aunque `File` ya compila en ambos entornos gracias al shim, hay 2 APIs de Flutter/Dio que en Web requieren un ajuste puntual:

1. **Widgets `Image.file(File(path))`:** `Image.file` de Flutter lanza `UnsupportedError` en Web. Solución: usar un widget helper único `PlatformImage(path: ...)` que en Móvil haga `Image.file(File(path))` y en Web haga `FutureBuilder` con `File(path).readAsBytes()` + `Image.memory(...)`.
2. **Subidas `MultipartFile.fromFile(path)` (`crews_sync_handler.dart`, `sync_engine.dart`):** en Web `MultipartFile.fromFile` no lee del shim en memoria. Solución: usar `MultipartFile.fromBytes(await File(path).readAsBytes(), filename: ...)` (funciona igual en Móvil y en Web).

---

## 4. Bloque 3: Sustitución de `import 'dart:io';` en `lib/`

Los **21 archivos** actuales de `agrogenil-app/lib/` que importan `dart:io` pasan a importar `package:agrogenil/core/platform/io.dart`:

- **Núcleo / Sync / Datos:**
  - `lib/main.dart`
  - `lib/core/shared_servece.dart` (usar `getSafeAppDocumentsDirectory()`)
  - `lib/core/cubits/masters/master_cubit.dart`
  - `lib/core/repositories/worker_photo_store.dart` (usar `getSafeAppDocumentsDirectory()`)
  - `lib/core/sync/crews_sync_handler.dart`
  - `lib/core/sync/sync_engine.dart`
  - `lib/core/maps/parcel_tile_downloader.dart`
- **UI y Servicios:**
  - `lib/services/dialog_services.dart`, `lib/services/format_services.dart`
  - `lib/screens/components/profile_picture.dart`, `lib/screens/components/buttons/document_button.dart`
  - `lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_worker/views/new_worker_component.dart`
  - `lib/screens/pages/manager/roll_call_crew_diary_main/widgets/worker_assignment_confirmation_page.dart`
  - `lib/screens/pages/manager/roll_call_crew_diary_main/widgets/worker_avatar.dart`
  - `lib/views/components/warehouse_add_note_component.dart`
  - `lib/views/components/offline_map/map_item_marker.dart`, `lib/views/components/offline_map/cubit/offline_map_cubit.dart`
  - `lib/views/components/tabs/validate_imputed_task_tabs/validate_imputed_task_tab_one.dart`
  - `lib/views/forms/incident_form_step4_component.dart`
  - `lib/views/pages/take_worker_page.dart`

*(Nota: si `parcel_tile_downloader.dart` o algún plugin nativo de `pubspec.yaml` sin soporte Web falla al arrancar en Chrome, se protege con `if (kIsWeb) return;` sin afectar al flujo móvil).*

---

## 5. Orden de Ejecución y Verificación

1. Crear `db_connection*.dart` + copiar `sqlite3.wasm` y `drift_worker.js` en `web/` + actualizar `app_database.dart`.
2. Crear `lib/core/platform/io.dart`, `io_web_shim.dart` y `app_directories.dart`.
3. Reemplazar `import 'dart:io';` por `import 'package:agrogenil/core/platform/io.dart';` en los 20 archivos restantes (y ajustar `Image.file` / `MultipartFile.fromFile` donde aplique).
4. Verificar:
   - `flutter analyze`
   - `flutter test`
   - Lanzar `"Debug AgroGenil App (Web Chrome)"` desde `.vscode/launch.json`.
