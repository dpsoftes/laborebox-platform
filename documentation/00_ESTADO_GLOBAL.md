# Estado Global de la Plataforma (`laborebox-platform`)

Punto de entrada único de documentación y orquestación para **Contratos**, **Backend (`api_2026`)**, **App Móvil (`agrogenil-app`)** y **CRM (`laborebox-crm`)**.

> 🗺️ **Mapa Unificado por Fases y Pasos:** [`00_MAPA_MAESTRO_FASES.md`](00_MAPA_MAESTRO_FASES.md) — Secuencia causal completa (`Contratos/Backend → CRM → App`) con estado de ejecución verificado.

> **Leyenda:** ✅ Completado | 📐 Contrato / Arq. lista | ⚠️ Parcial | ⏳ Pendiente | ❌ Faltante

---

## 1. Mapa de Dependencias y Cadena de Valor

```mermaid
flowchart LR
    C["contratos/<br/>DBML + Swagger + Estado"] --> B["backend/<br/>Tareas ClickUp -> api_2026"]
    C --> A["app/<br/>agrogenil-app (Drift + Cubits)"]
    C --> W["crm/<br/>laborebox-crm (Costes y Analítica)"]
    A -->|Datos Offline-First / Outbox| B
    B -->|API REST + Reverb WS| W
```

---

## 2. Acceso Directo por Capa

- **Contratos y Estado Real en `api_2026`:**
  - [`contratos/ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) — Flujo completo y cruce real contra los 38 módulos `Routes/` de `api_2026/app/`
  - [`contratos/database_schema.dbml`](contratos/database_schema.dbml) · [`database_schema.dbdiagram`](contratos/database_schema.dbdiagram) · [`swagger_es.yml`](contratos/swagger_es.yml)
- **Tareas Backend (`ClickUp` unificado):**
  - [`backend/`](backend/) — 16 archivos agrupados en `activos/`, `almacenes/`, `contratacion_users/`, `crops/`, `cuadrillas/`, `proyectos_cuarentena/`, `sync/`
- **App Móvil (`app/`):**
  - Pantallas y flujos (OpenPencil/Figma ↔ `lib/`): [`app/flujos/flujos_trabajo.md`](app/flujos/flujos_trabajo.md)
  - Guías técnicas por fase (0–7): [`app/fases/index.md`](app/fases/index.md)
  - Paquete Fase 3 (Cuadrillas): [`app/fases/fase_03_entrega/00_indice.md`](app/fases/fase_03_entrega/00_indice.md)
  - Arquitectura transversal (Offline/Sync/Cubits): [`app/arquitectura/`](app/arquitectura/) · [`analisis_carga_inicial_y_delta.md`](app/arquitectura/analisis_carga_inicial_y_delta.md)
- **CRM Web (`crm/`):**
  - OpenPencil CRM V4 (Campañas / Cuadrillas): [`crm/openpencil_crm_v4/analisis_frames_openpencil_crm_v4.md`](crm/openpencil_crm_v4/analisis_frames_openpencil_crm_v4.md)
  - Fuente de verdad y % por módulo AF (01–13): [`crm/analisis_tecnico/00_fuente_verdad_y_estado_sistema.md`](crm/analisis_tecnico/00_fuente_verdad_y_estado_sistema.md)
  - Hoja de ruta pendiente (Bloques A, B, C): [`crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md`](crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md)
  - Módulos técnicos y Reuniones activas: [`crm/modulos/`](crm/modulos/) · [`crm/reuniones/`](crm/reuniones/)

---

## 3. Fases de la App Móvil (`app/`)

| Fase | Estado | Pantallas / Flujos (`app/flujos/flujos_trabajo.md`) | Core / Lógica de Negocio | Guía |
| :--- | :---: | :--- | :--- | :--- |
| **Fase 0** | ✅ | *(Transversal)* | `ApiClient`, `AuthInterceptor` (JWT dual), envelope, `MockInterceptor`. | [`fase_00`](app/fases/fase_00_red_jwt_envelopes_mocks.md) |
| **Fase 1** | ✅ | *(Transversal)* | `AppDatabase` (Drift SSoT), `SyncEngine` (Outbox FIFO), `ReverbSocketClient`. | [`fase_01`](app/fases/fase_01_base_datos_local_drift_sqlite_sync_sockets.md) |
| **Fase 2** | ✅ | **Flujo 13:** Login, recuperar password, perfil. | Auth real `api_2026`, bootstrap inicial, traslado legacy a `app-2025/`. | [`fase_02`](app/fases/fase_02_autenticacion_roles_perfil_sync_bootstrap.md) |
| **Fase 2bis** | ✅ | *(Transversal)* | Segregación `GlobalCubit` → `store_cubits/` + doble barrel. | [`fase_02bis`](app/fases/fase_02bis_segregacion_store_cubits_doble_barrel.md) |
| **Fase 3** | ⚠️ | **Flujos 7 y 9:** Pasar lista, alta rápida, diario cuadrillas (facial movido a `app-2025/`). | DTOs, Drift, `CrewsRepository`, `CrewsSyncHandler`, `CrewsDiaryCubit` + tests ✅. Pendiente: 8 widgets secundarios de `LegacyCrewsDiaryCubit` y `CrewsTable` en `ContextSyncService`. | [`fase_03_entrega`](app/fases/fase_03_entrega/00_indice.md) |
| **Fase 4** | 📐 Arq.<br>⏳ Ejec. | **Flujos 11, 12, 16:** Homes por rol, proyectos/campañas, parcelas cultivo/riego. | DTOs maestros, `Farms`, `LayerParcelIrrigations`, `Assets` (+ universales), `Tasks` (12 booleanos), `ContextSyncService` (`bootstrap`/`delta`), `MasterCubit` SSoT. | [`fase_04_1`](app/fases/fase_04_1_datos_maestros_dtos_drift_sync.md) + [`fase_04_2`](app/fases/fase_04_2_master_cubit_y_vistas.md) |
| **Fase 5** | ⏳ | **Flujos 1, 8, 10:** Imputación (8 tabs), validaciones, Flujo 104. | Rediseño `TasksCubit` Offline-First + Outbox, migración Flujo 104. | [`fase_05`](app/fases/fase_05_diario_tareas_imputacion_flujo_104.md) |
| **Fase 6** | 📐 | **Cierre de Diario de Cuadrillas:** calendario, lotes por centro de coste (`task_logs`), ETT, maquinaria externa y gasoil. | `CrewDailyBatchesCubit`, Drift `schemaVersion => 11`, Outbox FIFO `UPLOAD_FILE` → `UPSERT_CREW_BATCH`, `CrewComponent`. | [`fase_06_entrega`](app/fases/fase_06_entrega/00_indice.md) |
| **Fase 7** | ⏳ | **Flujos 2–6, 14–15, 17–18:** Incidencias, recetas, tratamientos, stock, muestreos, riegos (incluye ❌). | `IncidentsCubit`, `RecipesCubit`, `WarehousesCubit` + Drift + eliminación I/O directo. | [`fase_07`](app/fases/fase_07_nuevos_cubits_incidencias_recetas_almacenes.md) |
| **Fase 8** | ⏳ | Purga de 14 archivos muertos y `*_old.dart`. | Limpieza `GetIt`, retirada `MockInterceptor`, `flutter analyze`, cierre `app-2025/`. | [`fase_08`](app/fases/fase_08_traslado_final_app_2025_cierre.md) |

---

## 4. Módulos y Fases del CRM (`crm/`)

| Módulo AF | Estado (DB / API / CRM / App) | Páginas Angular (`laborebox-crm/src/app/pages/`) | Documentación de Respaldo (`crm/`) |
| :--- | :---: | :--- | :--- |
| **AF 01 — Auth y Acceso** | 🟢 100% / 🟢 100% / **🟢 100%** / 🟢 100% | `auth/login/`, `auth/forgot-password/`, `dashboard/` | [`crm/analisis_tecnico/00_fuente_verdad_y_estado_sistema.md`](crm/analisis_tecnico/00_fuente_verdad_y_estado_sistema.md) |
| **AF 02 — Sujetos y Empleados** | 🟢 100% / 🟢 100% / **🟡 70%** / 🟡 50% | `subjects/`, `subjects/subject-detail/`, `users/` | [`crm/modulos/contratacion/`](crm/modulos/contratacion/) · [`crm/modulos/subjects/`](crm/modulos/subjects/) |
| **AF 03 — Proveedores y Tarifas** | 🟢 100% / 🟢 90% / **🟡 60%** / ⚪ N/A | `subjects/`, `projects/` | [`crm/modulos/proyectos_proveedores/`](crm/modulos/proyectos_proveedores/) |
| **AF 04 — Proyectos y Entes** | 🟢 100% / 🟢 95% / **🟡 65%** / 🟡 40% | `projects/projects-list/`, `project-wizard/`, `project-detail/` | [`crm/modulos/proyectos_campañas/`](crm/modulos/proyectos_campa%C3%B1as/) (`fase1..2`) |
| **AF 05 — Fincas, SIGPAC y Riego** | 🟢 95% / 🟢 90% / **🟡 40%** / 🟡 30% | `projects/project-detail/`, `campaigns/editor/` | [`crm/modulos/mapas/`](crm/modulos/mapas/) · [`crm/modulos/proyectos_campañas/`](crm/modulos/proyectos_campa%C3%B1as/) (`fase3..5`) · [`crm/modulos/crops_types_varieties/`](crm/modulos/crops_types_varieties/) |
| **AF 06 — Activos y Campañas** | 🟢 100% / 🟢 100% / **🟡 75%** / 🟡 40% | `assets/`, `campaigns/` | [`crm/modulos/activos/`](crm/modulos/activos/) · [`crm/openpencil_crm_v4/`](crm/openpencil_crm_v4/) |
| **AF 07 — Almacenes y SIEX** | 🟢 100% / 🟢 100% / **🟡 50%** / 🔴 10% | `products/phytosanitary-*`, `fertilizer-*`, `general-product-*` | [`crm/modulos/almacenes_productos_fitosanitarios/`](crm/modulos/almacenes_productos_fitosanitarios/) |
| **AF 08 — Tareas y Cuadrillas** | 🟢 100% / 🟢 100% / **🟡 60%** / 🟡 65% | `tasks/task-globals/`, `tasks/task-types/`, `users/` | [`crm/reuniones/diseño/campañas/`](crm/reuniones/dise%C3%B1o/campa%C3%B1as/) · [`crm/openpencil_crm_v4/analisis_frames_openpencil_crm_v4.md`](crm/openpencil_crm_v4/analisis_frames_openpencil_crm_v4.md) |
| **AF 09–10 — Cosecha y Liquidaciones** | 🟢 80–85% / 🟡 50–60% / **🔴 15–20%** / 🔴 0–10% | *(Pendiente en CRM)* | [`crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md`](crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md) |
| **AF 11 — Facturación e Incidencias** | 🟢 90% / 🟢 80% / **🟡 40%** / 🟡 40% | *(Pendiente módulo dedicado)* | [`crm/modulos/correcciones/last_updated_daniel_20-10.md`](crm/modulos/correcciones/last_updated_daniel_20-10.md) |
| **AF 12–13 — PYG, Cuaderno y ETT** | 🟢 85–100% / 🟡 60–100% / **🟡 30%** / 🟢 80% | `dashboard/` (base) | [`crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md`](crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md) |

---

## 5. Deuda Técnica

- **App Móvil (`agrogenil-app`) / Sync:** Mantenimiento de sincronización de inventario vivo (`warehouse_stocks` y saldos de `tanks`), excluido del alcance de datos maestros de carga inicial.

