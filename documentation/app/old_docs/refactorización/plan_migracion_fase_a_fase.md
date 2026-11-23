# Plan Maestro de Refactorización: Patrón Estrangulador ("Strangler Fig") con Traslado a `app-2025/`

**Fecha de Creación:** 8 de Octubre de 2026  
**Estrategia:** Patrón Estrangulador Progresivo con Cero Deuda Técnica Acumulada.  
**Premisa Fundamental:** La aplicación **DEBE COMPILAR Y PODER EJECUTARSE EN CUALQUIER MOMENTO** a lo largo de todo el proceso.  
**Regla de Oro:** En el mismo commit/fase en que se adapta un módulo a su nuevo DTO y Cubit, **SE MUEVE SU ENTIDAD Y SERVICIO LEGACY A `app-2025/`** (excluido de la compilación). No se conservan adaptadores temporales al cerrar cada fase.
**Regla de Concurrencia (`row_version`):** Todas las tablas sobre las que la app realice operaciones de escritura (`POST`, `PATCH`, `PUT` o `DELETE`) deben contar con `row_version` (`INT UNSIGNED NOT NULL DEFAULT 1` en MySQL y su campo espejo en Drift/DTOs) para garantizar el control de concurrencia optimista del `SyncEngine`.

---

## 1. Visión General de las Fases (Arquitectura Offline-First & Flujo Priorizado)

> 📑 **Directorio Principal de Fases:** [Directorio Técnico de Integración (`integrtion_phase/index.md`)](integrtion_phase/index.md)

| Fase | Guía Técnica de Implementación (`integrtion_phase/`) | Alcance y Módulos Principales |
| :---: | :--- | :--- |
| **0** | 📄 [Fase 0: Cimientos de Red, JWT Dual, Envelope y Mock Interceptor](integrtion_phase/fase_00_red_jwt_envelopes_mocks.md) | `ApiClient`, `AuthInterceptor`, `MockInterceptor` |
| **1** | 📄 [Fase 1: Base de Datos Local SSoT con Drift (SQLite), Motor Outbox y WebSockets](integrtion_phase/fase_01_base_datos_local_drift_sqlite_sync_sockets.md) | `AppDatabase`, `SyncEngine`, `ReverbSocketClient` |
| **2** | 📄 [Fase 2: Autenticación, Roles, Perfil de Usuario y Bootstrap de Sincronización Inicial](integrtion_phase/fase_02_autenticacion_roles_perfil_sync_bootstrap.md) | `login_page`, `restore_password_page`, `profile_page` |
| **2bis** | 📄 [Fase 2bis: Segregación Arquitectónica de Cubits (`store_cubits/`) y Doble Barrel](integrtion_phase/fase_02bis_segregacion_store_cubits_doble_barrel.md) | `store_cubits/`, `GlobalCubit`, Doble Barrel (`cubits.dart` / `store_cubits.dart`) |
| **3** | 📄 [Fase 3: Creación de Cuadrillas, Asistencia y Pase de Lista Manual](integrtion_phase/fase_03_cuadrillas_asistencia_pase_lista.md) | `CrewDailyCubit`, `crew_diary_main_page`, Pase lista |
| **4** | 📄 [Fase 4: Contexto Operativo y Datos Maestros](integrtion_phase/fase_04_contexto_y_datos_maestros.md) | `MasterCubit`, Proyectos, Parcelas SIGPAC GeoJSON |
| **5** | 📄 [Fase 5: Imputación de Tareas y Absorción del Flujo 104](integrtion_phase/fase_05_diario_tareas_imputacion_flujo_104.md) | `TasksCubit`, Wizard 8 pasos, Descargas aceituna |
| **6** | 📄 [Fase 6: Módulos de Campo (Incidencias, Recetas, Almacenes)](integrtion_phase/fase_06_nuevos_cubits_incidencias_recetas_almacenes.md) | `IncidentsCubit`, `RecipesCubit`, `WarehousesCubit` |
| **7** | 📄 [Fase 7: Traslado Final a app-2025/, Inyección GetIt y Cierre de Arquitectura](integrtion_phase/fase_07_traslado_final_app_2025_cierre.md) | `InjectionContainer`, `app-2025/`, Certificación |

---

## 2. Desglose Detallado de Cada Fase

---

### 🟢 FASE 0: Cimientos de Red, JWT Dual, Envelope y Mock Interceptor

#### Objetivo:
Construir una capa HTTP moderna y resiliente que entienda el Envelope estándar de Backend 2026 y permita mockear localmente los endpoints que aún no están desplegados en el servidor. Configurar `analysis_options.yaml` para excluir `app-2025/**`.

#### Tareas Técnicas:
1. **Interceptor de Autenticación JWT:**
   - Crear `lib/core/network/auth_interceptor.dart`.
   - Inyectar cabeceras `Authorization: Bearer <access_token>`.
   - Capturar errores `401 Unauthorized` e invocar automáticamente `POST /api/auth/refresh-token` con el `refresh_token`. Si el refresco falla, redirigir al Login.
2. **Parser Unificado de Envelopes (`ApiResponse<T>`):**
   - Crear modelo genérico `ApiResponse<T>` que desempaquete `{ "error": bool, "message": String, "data": T }`.
3. **Mock Interceptor para Endpoints Faltantes:**
   - Crear `lib/core/network/mock_interceptor.dart` que intercepte rutas de Cuadrillas, Tareas, Recetas y Almacenes y devuelva JSONs válidos según la especificación OpenAPI 2026.
4. **Configuración de `analysis_options.yaml`:**
   - Excluir `app-2025/**` del linter y compilador Dart.

#### Código a Crear:
- `lib/core/network/api_response.dart`
- `lib/core/network/auth_interceptor.dart`
- `lib/core/network/mock_interceptor.dart`
- `lib/core/network/http_client.dart`

#### Criterio de Verificación:
- La app compila y arranca. Las peticiones HTTP extraen el payload `data` automáticamente.

---

### 🟢 FASE 1: Base de Datos Local SSoT con Drift (SQLite), Motor Outbox y WebSockets

#### Objetivo:
Implementar la infraestructura de persistencia local relacional (**Drift SQLite**) como Fuente Única de Verdad, el motor de sincronización (**Outbox Pattern**) y el cliente de **WebSockets (Laravel Reverb)** para que el login pueda persistir sesión y sincronizar reactivamente.

#### Tareas Técnicas:
1. **Configuración de Drift (`app_database.dart`):**
   - Tablas locales: `LocalAuthUsers`, `LocalProjects`, `LocalCropParcels`, `LocalWorkers`.
   - Tabla de salida: `SyncOutboxTable` (`correlationId`, `endpoint`, `method`, `payloadJson`, `status`).
2. **Cliente WebSocket / Reverb (`reverb_socket_client.dart`):**
   - Conexión persistente para invalidaciones reactivas e invalidación de caché.
3. **Motor de Sincronización Outbox (`sync_engine.dart`):**
   - Despachador en segundo plano que procesa la cola FIFO al recuperar conectividad.

#### Código a Crear:
- `lib/core/database/tables/master_tables.dart`
- `lib/core/database/tables/sync_outbox_table.dart`
- `lib/core/database/app_database.dart`
- `lib/core/sync/reverb_socket_client.dart`
- `lib/core/sync/sync_engine.dart`

#### Criterio de Verificación:
- SQLite inicializado en Isolate secundario y listo para almacenar sesiones y datos maestros.

---

### 🟢 FASE 2: Autenticación, Roles, Perfil de Usuario y Bootstrap de Sincronización

#### Objetivo:
Adaptar in-place el acceso de usuarios, recuperación de contraseña y pantalla de perfil. Al autenticarse con éxito, se persiste la sesión en SQLite, se abre el canal WebSocket y se dispara la sincronización inicial de proyectos y cuadrillas.

#### Nodos de Figma Involucrados:
- `01 - LOGIN` (`id: 9:1425`)
- `RECUPERAR PASSWORD - 1` (`id: 3041:12063`)
- `RECUPERAR PASSWORD - 2` (`id: 115:5120`)
- `01 - NO TIENE ACCESO` (`id: 2719:11022`)
- `INFORMACIÓN PERSONAL` (`id: 2803:13047`)

#### Tareas Técnicas:
1. **Crear DTOs Inmutables 2026:**
   - `UserDto`, `RoleDto`, `LoginResponseDto`.
2. **Refactorizar `GlobalCubit` & `GlobalState`:**
   - Persistencia de sesión en `LocalAuthUsers` (SQLite).
   - Getters de compatibilidad (`hasNet`, `currentProyectId`, `currentCampainId`).
   - Arranque de WebSocket y disparador de sincronización inicial.
3. **Adaptar Vistas In-Place:**
   - `login_page.dart`, `login_form_component.dart`, `restore_password_page.dart`, `restore_password_form_component.dart` y `profile_page.dart`.

#### Código a Trasladar a `app-2025/` en esta Fase:
- 📦 `lib/services/session_services.dart` $\rightarrow$ `app-2025/lib/services/session_services.dart`
- 📦 `lib/services/auth_services.dart` $\rightarrow$ `app-2025/lib/services/auth_services.dart`
- 📦 `lib/entities/user.dart` $\rightarrow$ `app-2025/lib/entities/user.dart`
- 📦 `lib/entities/role.dart` $\rightarrow$ `app-2025/lib/entities/role.dart`

#### Criterio de Verificación:
- Login funcional con JWT dual, persistencia en SQLite, WebSocket conectado y redirección por roles.

---

### 🟢 FASE 2bis: Segregación Arquitectónica de Cubits (`store_cubits/`) y Doble Barrel

#### Objetivo:
Aplicar formalmente la segregación estructural del patrón **Strangler Fig** sobre la gestión de estado. Establecer la separación física entre los Cubits legacy (`lib/core/cubits/`) y los Cubits modernos (`lib/core/store_cubits/`), reubicando `GlobalCubit` como primer habitante de `store_cubits/` y creando el nuevo archivo de barril moderno sin romper la retrocompatibilidad con las pantallas legacy no migradas.

#### Fundamento de Arquitectura:
- `lib/core/cubits/` queda **congelada** como carpeta legacy en proceso de extinción.
- `lib/core/store_cubits/` es la carpeta de la **nueva arquitectura limpia**, donde residirán exclusivamente cubits atómicos, puros, tipados e inyectados contra Repositorios y Drift SQLite.
- `lib/core/store_cubits.dart` nace como el **barrel moderno** oficial.
- `lib/core/cubits.dart` se mantiene como **barrel legacy transitorio**, re-exportando temporalmente `GlobalCubit` para que las pantallas legacy sigan compilando y arrancando.

#### Tareas Técnicas:
1. **Creación del Directorio y Barrel Moderno:**
   - Crear `lib/core/store_cubits/global/`.
   - Crear `lib/core/store_cubits.dart` exportando `store_cubits/global/global_cubit.dart` y `global_state.dart`.
2. **Reubicación de `GlobalCubit`:**
   - Mover mediante `git mv`:
     `lib/core/cubits/global/` $\rightarrow$ `lib/core/store_cubits/global/`
3. **Mantenimiento de Retrocompatibilidad en Barrel Legacy:**
   - Actualizar `lib/core/cubits.dart` para re-exportar `GlobalCubit` desde su nueva ruta en `store_cubits/`.
4. **Actualización Quirúrgica de Referencias Directas (5 en código + 2 en tests):**
   - Actualizar imports en:
     - `lib/core/di/injection_container.dart`
     - `lib/screens/components/task-proccess/calendar_tab_one.dart`
     - `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/calendar/views/crew_calendar_component.dart`
     - `lib/views/components/session_listener.dart`
     - `test/core/auth/login_navigation_test.dart`
     - `test/core/auth/login_session_test.dart`

#### Criterio de Verificación:
- `flutter analyze` finaliza con **0 errores**.
- La aplicación compila y arranca en emulador/dispositivo.
- Las vistas legacy siguen consumiendo `GlobalCubit` a través de `cubits.dart` sin enterarse del traslado.
- La infraestructura queda lista para que la Fase 3 cree `CrewDailyCubit` directamente en `store_cubits/crews/`.

---

### 🟢 FASE 3: Creación de Cuadrillas, Asistencia y Pase de Lista Manual (`CrewDailyCubit`)

#### Objetivo:
Gestionar la creación y asignación de cuadrillas de campo y el pase de lista manual diario de operarios conectando `CrewsDiaryCubit` con persistencia en SQLite y encolado en Outbox. *(El reconocimiento facial biométrico se archiva en `app-2025/`)*.

#### Nodos de Figma Involucrados:
- `Diario de cuadrillas - 1..4` (`id: 4242:5474`, `4242:1368`)
- `DIARIO DE TRABAJADOR - SELECCIONAR TRABAJADOR` (`id: 5446:10203`)
- `Servicio externo - modal` (`id: 4242:6006`)
- `Modificar horas trabajador - modal` (`id: 4242:5860`)

#### Tareas Técnicas:
1. **Crear DTOs de Cuadrilla 2026:**
   - `CrewDto`, `WorkerAttendanceDto`.
2. **Crear `CrewsDiaryCubit`:**
   - Métodos: `loadDailyRollCall(campaignId, date)`, `toggleWorkerAttendance(workerId)`, `updateWorkerHours(workerId, ...)`, `saveCrewDiary(...)`.
3. **Adaptar Vistas In-Place:**
   - Adaptar `crew_diary_main_page.dart`, `crews_list_component.dart`, `search_worker_component.dart`, `new_crew_component.dart`, `new_worker_component.dart`, `crew_component.dart`, `workers_with_tasks_list.dart`.

#### Código a Trasladar a `app-2025/` en esta Fase:
- 📦 `lib/services/crew_services.dart` $\rightarrow$ `app-2025/lib/services/`
- 📦 `lib/services/worker_contract_services.dart` $\rightarrow$ `app-2025/lib/services/`
- 📦 `lib/entities/crew.dart`, `crew_worker.dart`, `worker_contract.dart` $\rightarrow$ `app-2025/lib/entities/`
- 📦 `lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/scan/auto_face_scanner_page.dart` $\rightarrow$ `app-2025/`

#### Criterio de Verificación:
- Creación de cuadrillas, selección de trabajadores y pase de lista manual con guardado offline en SQLite Outbox.

---

### 🟢 FASE 4: Contexto Operativo y Datos Maestros (`MasterCubit`)

#### Objetivo:
Adaptar toda la infraestructura de datos base (Fincas, Campañas, Parcelas GeoJSON SIGPAC, Activos, Tareas, Puestos y Proveedores) con los 10 endpoints 100% operativos de Backend 2026 y almacenamiento en SQLite.

#### Nodos de Figma Involucrados:
- `Mapa interactivo - proyectos` (`id: 4599:8721`)
- `HOME ENCARGADO` (`id: 5347:5894`), `HOME OPERARIO` (`id: 4085:6655`), `HOME TECNICO` (`id: 4599:8790`)
- `parcela o centro coste-modal` (`id: 6577:13661`)
- `Añadir más tareas - modal` (`id: 4486:16798`)

#### Tareas Técnicas:
1. **Crear DTOs Inmutables 2026:**
   - `ProjectDto`, `CampaignDto`, `CropParcelDto` (GeoJSON SIGPAC), `AssetDto`, `TaskDto`, `TaskTypeDto`, `JobPositionDto`, `ContractDto`, `ProviderDto`.
2. **Refactorizar `MasterCubit`:**
   - Método `loadMasterData(projectId, campaignId)` con llamadas concurrentes y persistencia por lotes en SQLite.
3. **Adaptar Vistas In-Place:**
   - Adaptar `choose_project_page.dart`, `plots_maps_component.dart` y las pantallas Home de Encargado, Operario y Técnico.

#### Código a Trasladar a `app-2025/` en esta Fase:
- 📦 `lib/services/project_services.dart`, `campaign_services.dart` $\rightarrow$ `app-2025/lib/services/`
- 📦 `lib/entities/proyecto.dart`, `campain_little.dart`, `active.dart`, `poligon.dart`, `plot_crop.dart`, `task_type.dart`, `task_definition.dart` $\rightarrow$ `app-2025/lib/entities/`

#### Criterio de Verificación:
- Selección reactiva de proyecto y campaña. El mapa interactivo dibuja los polígonos GeoJSON de Backend 2026 desde SQLite.

---

### 🟢 FASE 5: Diario de Tareas, Imputación de Jornadas y Absorción del Flujo 104 (`TasksCubit`)

#### Objetivo:
Adaptar in-place el wizard de imputación de 8 pasos, integrando los nuevos DTOs de tarea, repostajes de combustible y absorbiendo las descargas/pesajes de aceituna (antiguo Flujo 104) con persistencia offline en SQLite Outbox.

#### Nodos de Figma Involucrados:
- `TAREAS - 1` a `TAREAS - 28` (Pasos 1 a 8 del wizard)
- `Repostar - modal` (`id: 6233:12398`)
- `RESUMEN DE TAREAS REPORTADAS` (`id: 2769:14523`)
- `VALIDAR TAREAS - 1..4` (`id: 2803:13132`)

#### Tareas Técnicas:
1. **Refactorizar `TasksCubit`:**
   - Estado del wizard con UUID cliente. Soportar repostajes, aportación de abonos y descargas/pesajes.
2. **Adaptar Vistas In-Place:**
   - Adaptar `impute_task_page.dart` (8 pestañas), `validate_imputed_task_page.dart` y unificar la lógica de `104_flow_page.dart`.

#### Código a Trasladar a `app-2025/` en esta Fase:
- 📦 `lib/views/components/tabs/imputed_task_tabs/task_104/` $\rightarrow$ `app-2025/lib/views/...`
- 📦 `lib/views/pages/104_flow_page.dart` $\rightarrow$ `app-2025/lib/views/pages/`
- 📦 `lib/services/worker_diary_services.dart`, `worker_diary_subtask_services.dart` $\rightarrow$ `app-2025/lib/services/`
- 📦 `lib/entities/worker_diary.dart`, `imputed_task.dart` $\rightarrow$ `app-2025/lib/entities/`

#### Criterio de Verificación:
- Imputación de labores estándar y recolección funcionando fluidamente con soporte offline y validación.

---

### 🟢 FASE 6: Módulos de Campo (Incidencias, Recetas, Almacenes)

#### Objetivo:
Adaptar in-place los módulos de Incidencias, Recetas fitosanitarias, Gestión de Almacenes y Muestreos conectándolos a `IncidentsCubit`, `RecipesCubit` y `WarehousesCubit`.

#### Nodos de Figma Involucrados:
- `RECETAS 1..8`, `aplicar tratamiento 1..7`
- `STOCK 1`, `ALMACENES 2..6`, `DEPOSITOS 1..2`
- `REGISTRO MUESTREO 1..3`, `DETALLE REGISTRO MUESTREO`

#### Tareas Técnicas:
1. **Crear `IncidentsCubit`, `RecipesCubit`, `WarehousesCubit`:**
   - Gestión reactiva con DTOs inmutables y soporte de fotos GPS.
2. **Adaptar Vistas In-Place:**
   - Adaptar `incidents_page.dart`, `new_recipe_page.dart`, `assign_recipe_page.dart`, `warehouses_page.dart`, `storages_page.dart` y `sample_page.dart`.

#### Código a Trasladar a `app-2025/` en esta Fase:
- 📦 `lib/services/ticket_services.dart`, `ticket_comment_services.dart`, `ticket_files_services.dart` $\rightarrow$ `app-2025/lib/services/`
- 📦 `lib/services/recipe_services.dart`, `warehouses_services.dart` $\rightarrow$ `app-2025/lib/services/`
- 📦 `lib/entities/ticket.dart`, `recipe.dart`, `warehouse.dart`, `sample.dart` $\rightarrow$ `app-2025/lib/entities/`

#### Criterio de Verificación:
- Incidencias con fotos GPS, consulta de recetas y ajuste de stock funcionando en arquitectura reactiva.

---

### 🟢 FASE 7: Traslado Final a `app-2025/`, Inyección GetIt y Cierre de Arquitectura

#### Objetivo:
Trasladar las últimas 24 entidades legacy residuales y servicios obsoletos a `app-2025/`, consolidar `injection_container.dart` (`GetIt`) y certificar con 0 advertencias en `flutter analyze`.

#### Tareas Técnicas:
1. **Traslado Final a `app-2025/`:**
   - Mover `base_http_services.dart`, `http_logs.dart`, `data_services.dart` y las 24 entidades financieras/contables restantes.
2. **Inyección de Dependencias Limpia (`GetIt`):**
   - Configurar `lib/core/di/injection_container.dart` con registro de singletons y fábricas de Cubits.
3. **Certificación de Calidad:**
   - `flutter analyze` $\rightarrow$ 0 advertencias / 0 errores.
   - `flutter build apk --release` exitoso.

---

## 3. Matriz de Progreso y Estado de Endpoints

| Fase | Guía Técnica (integrtion_phase/) | Módulo Principal | Cubit Central | Endpoints Backend 2026 | Estado del Endpoint | Destino Código Legacy | Estado Fase |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| **0** | 📄 [fase_00...](integrtion_phase/fase_00_red_jwt_envelopes_mocks.md) | **Cimientos de Red & JWT** | `ApiClient` | • `POST /api/auth/refresh-token`<br>• Envelopes genéricos | ✅ **100% Usable** | — | ⏳ Pendiente |
| **1** | 📄 [fase_01...](integrtion_phase/fase_01_base_datos_local_drift_sqlite_sync_sockets.md) | **Base de Datos SSoT (Drift)** | `SyncEngine` / `Reverb` | N/A (SQLite + Outbox + WebSockets) | ⚙️ **Capa Local** | Cajas Hive volátiles (`HiveBoxes`) | ⏳ Pendiente |
| **2** | 📄 [fase_02...](integrtion_phase/fase_02_autenticacion_roles_perfil_sync_bootstrap.md) | **Autenticación, Roles y Perfil** | `GlobalCubit` | • `POST /api/auth/login`<br>• `POST /api/auth/forgot-password`<br>• `POST /api/auth/verify-code`<br>• `POST /api/auth/reset-password`<br>• `GET /api/auth/me` | ✅ **100% Usable** | `app-2025/lib/services/`, `app-2025/lib/entities/` | ⏳ Pendiente |
| **3** | 📄 [fase_03...](integrtion_phase/fase_03_cuadrillas_asistencia_pase_lista.md) | **Cuadrillas y Pase Lista Manual** | `CrewsDiaryCubit` | • `GET /api/crew-diaries/campaign/{id}/{date}`<br>• `POST /api/crews/quick-create`<br>• `POST /api/workers/quick-create`<br>• `POST /api/crew-diaries/{id}/save`<br>• `GET /api/crews/campaign/{id}/workers` | ❌ **Faltante en Backend**<br>*(Mock Local en Fase 3)* | `app-2025/lib/services/`, `app-2025/.../scan/` | ⏳ Pendiente |
| **4** | 📄 [fase_04...](integrtion_phase/fase_04_contexto_y_datos_maestros.md) | **Proyectos y Maestros** | `MasterCubit` | • `POST /api/projects/list`<br>• `GET /api/projects/{id}/campaigns/simple-list`<br>• `GET /api/campaigns/{id}/crop-parcels`<br>• `GET /api/campaigns/{id}/sigpac-plots`<br>• `POST /api/projects/{id}/assets/list`<br>• `GET /api/task-types/simple-list`<br>• `GET /api/tasks/simple-list/project/{id}`<br>• `GET /api/job-positions/simple-list`<br>• `GET /api/contracts/simple-list`<br>• `POST /api/projects/{id}/providers/list` | ✅ **100% Usable** | `app-2025/lib/services/`, `app-2025/lib/entities/` | ⏳ Pendiente |
| **5** | 📄 [fase_05...](integrtion_phase/fase_05_diario_tareas_imputacion_flujo_104.md) | **Diario Tareas y Flujo 104** | `TasksCubit` | • `POST /api/worker-diaries/calendar`<br>• `GET /api/worker-diaries/{id}`<br>• `POST /api/worker-diaries/save`<br>• `POST /api/worker-diaries/change-status`<br>• `POST /api/worker-diaries/harvest-subtasks` | ❌ **Faltante en Backend**<br>*(Mock Local en Fase 5)* | `app-2025/lib/views/`, `app-2025/lib/services/`, `app-2025/lib/entities/` | ⏳ Pendiente |
| **6** | 📄 [fase_06...](integrtion_phase/fase_06_nuevos_cubits_incidencias_recetas_almacenes.md) | **Incidencias, Recetas y Stock** | `IncidentsCubit`<br>`RecipesCubit`<br>`WarehousesCubit` | • `GET/POST /api/incidents`<br>• `GET/POST /api/recipes`<br>• `GET /api/warehouses/campaign/{id}`<br>• `GET /api/warehouses/{id}/products`<br>• `POST /api/warehouses/{id}/adjust-stock` | ❌ **Faltante en Backend**<br>*(Mock Local en Fase 6)* | `app-2025/lib/services/`, `app-2025/lib/entities/` | ⏳ Pendiente |
| **7** | 📄 [fase_07...](integrtion_phase/fase_07_traslado_final_app_2025_cierre.md) | **Traslado Final y Cierre** | Toda la App | Verificación integral de todos los contratos OpenAPI 2026 | 🏁 **Integración Total** | **Traslado a `app-2025/` de las 24 entidades residuales** y `base_http_services.dart` | ⏳ Pendiente |
