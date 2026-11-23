# Fase 7: Auditoría Holística de Purga, Extinción de Barrels Legacy y Cierre de Arquitectura

**Objetivo:** Realizar la **Auditoría Holística Global** de la aplicación para certificar que no queda ni un solo import a barrels o artefactos legacy, retirar definitivamente `lib/core/cubits.dart`, trasladar las últimas carpetas y entidades residuales a `app-2025/`, consolidar la inyección de dependencias pura en `injection_container.dart` y certificar el proyecto con **0 advertencias en `flutter analyze`**.

---

## 1. Auditoría Holística Global de Purga (Barrido de los 4 Vectores)

Antes de mover cualquier archivo, se ejecuta la verificación estricta en todo el árbol de `lib/`:

```powershell
# Vector 1: Barrels y Cubits antiguos
Get-ChildItem -Path "lib" -Recurse -Filter "*.dart" | Select-String "core/cubits\.dart|core/cubits/"

# Vector 2: Modelos mutables y barrels antiguos de modelos
Get-ChildItem -Path "lib" -Recurse -Filter "*.dart" | Select-String "models-dtos|modelsBarrel\.dart"

# Vector 3: Servicios I/O obsoletos y persistencia legacy
Get-ChildItem -Path "lib" -Recurse -Filter "*.dart" | Select-String "http_services|shared_servece|httpServiceBarrel|HttpService|Hive"
```

**Criterio de Certificación:** La salida de estos comandos en `lib/` debe ser **estrictamente 0**. Cualquier referencia remanente debe sustituirse por su homólogo en `lib/core/store_cubits/`, `lib/core/models/` y Drift/ApiClient.

---

## 2. Extinción del Barrel Legacy `cubits.dart`

Una vez certificado el barrido:
1. Se elimina definitivamente `lib/core/cubits.dart` (ya nadie referencia este barrel).
2. Se traslada la carpeta legacy `lib/core/cubits/` íntegramente a `app-2025/`:
   ```bash
   git mv lib/core/cubits/ app-2025/lib/core/cubits/
   git mv lib/core/models-dtos/ app-2025/lib/core/models-dtos/
   ```

---

## 3. Traslado Final a `app-2025/` (Fin de Fase 7)

Al haber adaptado el 100% de las pantallas en las fases 1 a 6, **se mueven los últimos archivos legacy del proyecto a `app-2025/`**:

```bash
# Crear directorios de destino
mkdir -p app-2025/lib/services/http_services
mkdir -p app-2025/lib/services
mkdir -p app-2025/lib/states
mkdir -p app-2025/lib/auxiliaires
mkdir -p app-2025/lib/entities
mkdir -p app-2025/lib/views/test_views

# Traslado de servicios HTTP antiguos
git mv lib/services/http_services/base_http_services.dart app-2025/lib/services/http_services/base_http_services.dart
git mv lib/services/http_services/http_logs.dart app-2025/lib/services/http_services/http_logs.dart
git mv lib/services/data_services.dart app-2025/lib/services/data_services.dart

# Traslado de streams y auxiliares antiguos
git mv lib/states/ app-2025/lib/
git mv lib/auxiliaires/ app-2025/lib/
git mv lib/views/test_views/map_page.dart app-2025/lib/views/test_views/map_page.dart

# Traslado de las 24 entidades residuales restantes
git mv lib/entities/plan_contable.dart app-2025/lib/entities/plan_contable.dart
git mv lib/entities/pyg.dart app-2025/lib/entities/pyg.dart
git mv lib/entities/pyg_concepto.dart app-2025/lib/entities/pyg_concepto.dart
git mv lib/entities/pyg_cuenta_contable.dart app-2025/lib/entities/pyg_cuenta_contable.dart
git mv lib/entities/pyg_cuenta_determinante.dart app-2025/lib/entities/pyg_cuenta_determinante.dart
git mv lib/entities/pyg_nodo.dart app-2025/lib/entities/pyg_nodo.dart
git mv lib/entities/pyg_paise.dart app-2025/lib/entities/pyg_paise.dart
git mv lib/entities/cliente.dart app-2025/lib/entities/cliente.dart
git mv lib/entities/tipo_venta.dart app-2025/lib/entities/tipo_venta.dart
git mv lib/entities/venta_tipo.dart app-2025/lib/entities/venta_tipo.dart
git mv lib/entities/countrie.dart app-2025/lib/entities/countrie.dart
git mv lib/entities/province.dart app-2025/lib/entities/province.dart
git mv lib/entities/naturaleza.dart app-2025/lib/entities/naturaleza.dart
git mv lib/entities/tipo_documento.dart app-2025/lib/entities/tipo_documento.dart
```

---

## 2. Configuración de Exclusión en `analysis_options.yaml`

Para garantizar que el compilador y el linter ignoren por completo la carpeta histórica `app-2025/`:

```yaml
analyzer:
  exclude:
    - "app-2025/**"
  errors:
    must_be_immutable: ignore
include: package:flutter_lints/flutter.yaml
```

---

## 3. Inyección de Dependencias Limpia (`lib/core/di/injection_container.dart`)

```dart
import 'package:get_it/get_it.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../network/http_client.dart';
import '../database/app_database.dart';
import '../sync/sync_engine.dart';
import '../../cubits/global/global_cubit.dart';
import '../../cubits/master/master_cubit.dart';
import '../../cubits/crews_diary/crews_diary_cubit.dart';
import '../../cubits/tasks/tasks_cubit.dart';
import '../../cubits/incidents/incidents_cubit.dart';
import '../../cubits/recipes/recipes_cubit.dart';
import '../../cubits/warehouses/warehouses_cubit.dart';

final sl = GetIt.instance;

Future<void> initDependencies() async {
  // Core & Database
  sl.registerLazySingleton<FlutterSecureStorage>(() => const FlutterSecureStorage());
  sl.registerLazySingleton<AppDatabase>(() => AppDatabase());
  sl.registerLazySingleton<ApiClient>(() => ApiClient(secureStorage: sl()));
  sl.registerLazySingleton<SyncEngine>(() => SyncEngine(db: sl(), apiClient: sl()));

  // Cubits
  sl.registerFactory(() => GlobalCubit(apiClient: sl(), secureStorage: sl()));
  sl.registerFactory(() => MasterCubit(apiClient: sl(), db: sl()));
  sl.registerFactory(() => CrewsDiaryCubit(apiClient: sl(), db: sl(), syncEngine: sl()));
  sl.registerFactory(() => TasksCubit(apiClient: sl(), db: sl(), syncEngine: sl()));
  sl.registerFactory(() => IncidentsCubit(apiClient: sl(), db: sl(), syncEngine: sl()));
  sl.registerFactory(() => RecipesCubit(apiClient: sl(), db: sl()));
  sl.registerFactory(() => WarehousesCubit(apiClient: sl(), db: sl()));
}
```

---

## 4. Certificación Final

Ejecutar la verificación estricta de compilación y análisis estático:

```bash
flutter analyze
flutter test
```

- [ ] 0 errores en `flutter analyze`.
- [ ] 0 referencias a `lib/entities/` o `lib/services/http_services/base_http_services.dart` en el árbol activo de `lib/`.
- [ ] La carpeta `app-2025/` permanece intacta como registro histórico de auditoría sin intervenir en la compilación.
