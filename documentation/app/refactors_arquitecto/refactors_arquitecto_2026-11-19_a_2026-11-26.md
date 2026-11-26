# Registro de Refactorizaciones de Arquitectura (`agrogenil-app`)

**Periodo:** 19/11/2026 – 26/11/2026  
**Alcance:** Correcciones estructurales, de arquitectura Offline-First y de calidad sobre los desarrollos de Fase 3 (Cuadrillas, Asistencia y Pase de Lista).

---

## Reglas de Codificación — Uso de BD local y servicios de plataforma (Móvil / Windows / Web)

Aunque el desarrollo habitual se ejecute únicamente sobre objetivos móviles, los despliegues y validaciones en **Web y Windows** podrían en un futuro formar parte del ciclo del proyecto. Por tanto, todo código añadido o modificado en `lib/` debe mantenerse 100% compatible con compilación multiplataforma.

Queda **prohibido** importar `dart:io` o las implementaciones concretas (`*_io.dart` / `*_web.dart`), así como instanciar directamente `NativeDatabase`, `Image.file` o `FileImage`. Debe utilizarse exclusivamente la capa proxy de exportación condicional:

| Necesidad | Proxy condicional obligatorio | Elementos prohibidos en `lib/` |
| :--- | :--- | :--- |
| **Base de datos local (`AppDatabase`)** | Consumir la instancia registrada en el contenedor (`BlocDependency.getIt<AppDatabase>()`). La conexión se resuelve internamente mediante `openAppConnection()` (`package:agrogenil/core/database/connection/db_connection.dart`), seleccionando SQLite nativo (Android/iOS/Windows) o `drift_worker.js` + `sqlite3.wasm` (Web). | `NativeDatabase`, `db_connection_io.dart`, `db_connection_web.dart` |
| **Ficheros / `File` / `Directory` / `Platform`** | `import 'package:agrogenil/core/platform/io.dart';` | `import 'dart:io';` |
| **Directorios de aplicación** | `getSafeAppDocumentsDirectory()` / `getSafeAppSupportDirectory()` (`package:agrogenil/core/platform/app_directories.dart`) | Invocación directa a `path_provider` acoplada a `dart:io` |
| **Imágenes locales** | `AppImage.file(file)` o `AppImage.fileProvider(file)` (`package:agrogenil/core/platform/app_image.dart`) | `Image.file(...)`, `FileImage(...)` |

El cumplimiento de estas reglas garantiza la compilación simultánea en Android, iOS, Windows y Web sin regresiones en la integración.

---

## Refactorizaciones Realizadas

### 19/11/2026

### 1. Ajuste de esquema Drift y repositorio de cuadrillas
- **Qué se cambió:**
  - `lib/core/database/tables/crews_tables.dart`
  - `lib/core/database/app_database.g.dart`
  - `lib/core/repositories/crews_repository.dart`
- **Motivo:** Alinear las definiciones de tablas locales de cuadrillas y su código generado con las consultas y operaciones del repositorio `CrewsRepository`, asegurando consistencia entre el esquema Drift y el acceso SSoT en SQLite.

### 2. Retirada del reconocimiento facial a `app-2025/` y desacoplamiento de rutas
- **Qué se cambió:**
  - Traslado a `app-2025/` de `auto_face_scanner_page.dart`, `face_scanner_page.dart`, `ml_services.dart`, `my_face_detector.dart`, `my_face_mesh_detector.dart` y `ml_logic.dart`.
  - Limpieza de referencias y rutas obsoletas en `lib/screens/routes.dart`, `lib/screens/screenBarrel.dart`, `ar_step_0.dart`, `ar_step_1.dart` y `choose_worker_step_one.dart`.
- **Motivo:** Cumplir la estrategia *Strangler Fig* y la retirada funcional del pase de lista biométrico en favor del pase de lista 100% manual, eliminando dependencias muertas de ML/reconocimiento facial del flujo activo y de las rutas principales.

---

## 23/11/2026

### 3. Reubicación de Cubits de cuadrillas a `store_cubits/`
- **Qué se cambió:**
  - Traslado de `crews_diary_cubit.dart` y `crews_diary_state.dart` desde `lib/core/cubits/crews/` a `lib/core/store_cubits/crews_diary/`.
  - Actualización de barrels e imports en `lib/core/cubits.dart`, `lib/core/store_cubits.dart`, `lib/core/shared_servece.dart`, `master_cubit.dart`, `crews_sync_handler.dart`, vistas y tests (`assistance_registration_test.dart`, `crews_diary_test.dart`, `assistance_report_test.dart`).
- **Motivo:** Unificar los Cubits conectados al SSoT SQLite bajo `store_cubits/` (Fase 2bis) y evitar imports dispersos hacia rutas transitorias.

### 4. Migración de esquema SQLite (v5) y normalización de nombres de tablas
- **Qué se cambió:**
  - `lib/core/database/app_database.dart` y `app_database.g.dart` (renombrado seguro de `crews_table` → `crews`, `crew_dailies_table` → `crew_dailies`, `crew_daily_workers_table` → `crew_daily_workers`, `sync_outbox_table` → `sync_outbox`).
  - `lib/core/database/tables/crews_tables.dart` y `sync_outbox_table.dart`.
  - Actualización de consulta SQL directa en `crew_summary_card.dart`.
- **Motivo:** Eliminar el sufijo redundante `_table` en los nombres físicos de las tablas SQLite manteniendo compatibilidad con instalaciones previas mediante migración segura (`_renameTablesSafely`), y corregir la consulta nativa del contador de operarios en tarjetas de cuadrilla.

### 5. Desacople de `dart:io` y soporte multiplataforma (Web y Windows)
- **Qué se cambió:**
  - Creación de abstracciones por plataforma: `db_connection_{io,web}.dart`, `app_directories_{io,web}.dart`, `app_image_{io,web}.dart` e `io_web_shim.dart`.
  - Adaptación de `http_service.dart`, `parcel_tile_downloader.dart`, `worker_photo_store.dart`, `crews_sync_handler.dart`, `sync_engine.dart`, `new_worker_component.dart`, `worker_avatar.dart`, `worker_assignment_confirmation_page.dart`, `offline_parcel_map.dart` y otras vistas que importaban `dart:io` directamente.
  - Incorporación de configuración base para compilación en `web/` (`sqlite3.wasm`, `drift_worker.js`, `index.html`, `manifest.json`) y `windows/`.
- **Motivo:** Evitar errores de compilación al ejecutar o probar la aplicación en Web y escritorio Windows, aislando el acceso a sistema de archivos, imágenes locales y conexión SQLite detrás de interfaces agnósticas de plataforma.

---

## 26/11/2026

### 6. Desacople de polígono de mapa en la entrada de cuadrillas
- **Qué se cambió:**
  - `lib/screens/pages/manager/roll_call_crew_diary_main/views/crew_diary_main_component.dart`: eliminación de `selectedMapPolygonId` en `loadContext` y `listenWhen`.
  - `lib/core/store_cubits/crews_diary/crews_diary_cubit.dart`: incorporación de `selectCampaign(int? campaignId)`.
  - `lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/crews_list/views/crews_list_component.dart` y `crew_flow_test.dart`: transición temporal de selección por polígono a selector explícito de campaña.
- **Motivo:** Corregir el bloqueo operativo que impedía abrir el diario de cuadrilla sin haber seleccionado previamente un polígono en el mapa. *(Nota: este selector de campaña queda posteriormente superado por el desacople completo de `campaign_id` en `crew_daily` definido en Fase 3bis).*

### 7. Corrección de avisos de análisis estático (`flutter analyze`) en Fases 0–3
- **Qué se cambió:**
  - `lib/core/store_cubits/auth/password_recovery_cubit.dart`, `lib/core/store_cubits/crews_diary/crews_diary_cubit.dart`, `lib/core/store_cubits/global/global_cubit.dart`, `lib/core/sync/crews_sync_handler.dart`, `crews_list_component.dart`, `crews_sync_notice.dart` y `test/core/network/live_auth_test.dart`: añadido de llaves `{}` en estructuras `if` de una línea (`curly_braces_in_flow_control_structures`).
  - `crews_sync_notice.dart`: eliminación de import redundante (`unnecessary_import`).
  - `test/core/network/live_auth_test.dart` y `test/core/network/live_test.dart`: sustitución de `print` por `debugPrint` (`avoid_print`).
  - `lib/views/pages/profile_page.dart`: migración de `.withOpacity(0.5)` a `.withValues(alpha: 0.5)` (`deprecated_member_use`).
- **Motivo:** Dejar a **0 warnings y 0 avisos `info`** todos los archivos revisados de Fases 0–3, prevenir errores por bloques `if` sin llaves y evitar APIs deprecadas frente a futuras actualizaciones de Flutter.

### 8. Integración de correcciones de borrado de operario (`daily_worker`) y unificación de ramas
- **Qué se cambió:**
  - Integración en la rama principal de las mejoras de `sync_engine.dart` (envío de `row_version` en `queryParameters` para `DELETE` de `daily_worker` y reintento ante `ROW_VERSION_NEEDED`), junto con el estado consolidado de las pantallas de cuadrillas y asistencia, igualando `main` y `tomas-dev`.
- **Motivo:** Asegurar que el borrado de operarios en cuadrilla funcione correctamente frente al backend cuando el servidor/proxy no procesa body en peticiones `DELETE`, y dejar ambas ramas sincronizadas antes de abordar Fase 3bis.

---

## Auditoría de Estándares y Separación de Responsabilidades (Fases 0–3bis) — 26/11/2026

| Área evaluada | Estado | Evidencia verificada |
| :--- | :---: | :--- |
| **Estándares Dart / `flutter analyze`** | ✅ Cumple | 0 errores, 0 warnings y 0 `info` en las rutas de Fases 0–3bis (`lib/core/{config,network,database,sync,store_cubits,repositories}`, `roll_call_crew_diary_main/`, `assistance_report_tabs/`, `login_page.dart`, `restore_password_page.dart`, `profile_page.dart`). |
| **Compatibilidad multiplataforma (`dart:io`)** | ✅ Cumple | 0 imports directos de `dart:io` en vistas, cubits o repositorios (únicamente en `db_connection_io.dart`, detrás del proxy `db_connection.dart`). |
| **Arquitectura Offline-First / SSoT** | ✅ Cumple | Lecturas desde SQLite (Drift) y escrituras vía `SyncOutboxTable` FIFO + `CrewsSyncHandler` (`client_uuid` + `row_version`). |
| **Tests automatizados** | ✅ Cumple | 109/109 tests pasando en las suites de Fases 0–3bis. |
| **Separación Vista / Lógica (SoC)** | ⚠️ Con observación | 1 acceso directo a Drift desde vista detectado en `new_worker_component.dart`. |
| **Cohesión / Tamaño de archivos** | ⚠️ Con observación | 3 archivos extensos en `core/` con alta concentración de responsabilidades. |

### Observaciones y recomendaciones

1. **Acceso directo a base de datos en vista (`lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_worker/views/new_worker_component.dart`):**
   - La vista ejecuta `context.read<CrewsDiaryCubit>().db.select(context.read<CrewsDiaryCubit>().db.suppliers)` dentro del widget.
   - **Acción recomendada:** exponer los proveedores desde `CrewsRepository` hacia `CrewsDiaryState` (o mediante método en `CrewsDiaryCubit`) para eliminar el acceso directo a `cubit.db` desde la capa visual.

2. **Concentración de responsabilidades en `core/` (deuda de mantenibilidad, no bloqueante):**
   - `crews_diary_cubit.dart` (802 líneas): agrupa carga de contexto, gestión de cuadrillas, pase de lista diario, asistencia y alta rápida de operario/avatar.
   - `global_cubit.dart` (673 líneas): concentra sesión, autenticación, estado de conectividad y coordinación de bootstrap/delta.
   - `crews_sync_handler.dart` (443 líneas): concentra `prepare`, `confirmResponse` y `reconcile` de 5 tipos de entidad (`crew`, `daily`, `daily_worker`, `subject`, `worker_avatar`).
   - **Acción recomendada:** en futuros refactors, segregar por casos de uso o handlers especializados por entidad para mantener archivos acotados y de responsabilidad única.
