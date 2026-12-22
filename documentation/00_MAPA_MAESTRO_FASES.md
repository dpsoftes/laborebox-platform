# Mapa Maestro de Fases y Pasos de Ejecución (`laborebox-platform`)

Sitio centralizado único con la secuencia completa y ordenada de **Contratos/Backend (`api_2026`)**, **CRM Web (`laborebox-crm`)** y **App Móvil (`agrogenil-app`)**, junto con su estado real verificado.

> **Leyenda:** ✅ Completado | 📐 Contrato / Arq. lista | ⚠️ Parcial | ⏳ Pendiente | ❌ Faltante en `api_2026`
> **Fuentes de Verdad:** [`00_ESTADO_GLOBAL.md`](00_ESTADO_GLOBAL.md) · [`ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) · [`00_fuente_verdad_y_estado_sistema.md`](crm/analisis_tecnico/00_fuente_verdad_y_estado_sistema.md) · [`01_fases_pendientes_y_hoja_ruta_af.md`](crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md) · [`app/fases/index.md`](app/fases/index.md)

---

## 1. Orden Causal de Ejecución Global

```mermaid
flowchart TD
    F0["0. Cimientos Técnicos<br/>Contratos DBML/Swagger + Red/JWT + Drift/Outbox/WS"] --> F1["1. Núcleo Jurídico y Laboral<br/>Auth, Sujetos, Contratos, Proveedores (AF 01-03)"]
    F1 --> F2["2. Territorio, Proyectos y Maestros<br/>Entes, Proyectos, Campañas, SIGPAC, Maestros App (AF 04-05 | App F4)"]
    F2 --> F3["3. Recursos e Inventario<br/>Activos/Flota y Almacenes/SIEX (AF 06-07)"]
    F3 --> F4["4. Operativa de Campo Diaria<br/>Cuadrillas/Asistencia, Tareas/104, Recetas, Incidencias (AF 08,11 | App F3,F5,F6)"]
    F4 --> F5["5. Cierre Económico y Analítica<br/>Cosecha/Báscula, Liquidaciones, Facturación, PYG, ETT (AF 09-13)"]
    F5 --> F6["6. Cierre de Arquitectura App<br/>Purga legacy, GetIt y Certificación (App F7)"]
```

---

## 2. Mapa Detallado por Fases y Pasos de Ejecución

### Fase 0 — Cimientos Técnicos, Contratos y Capa Offline-First
*Base obligatoria antes de cualquier módulo funcional.*

| Entorno | Paso de Ejecución | Estado | Referencia Técnica |
| :--- | :--- | :---: | :--- |
| **Contratos** | Esquema físico (`database_schema.dbml`) y especificación OpenAPI (`swagger_es.yml`) | ✅ | [`database_schema.dbml`](contratos/database_schema.dbml) · [`swagger_es.yml`](contratos/swagger_es.yml) |
| **Backend** | Módulos `Sync\Pull`, `Sync\Telemetry`, `Broadcasting` (Reverb WS) | ✅ | [`ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) |
| **App (F0)** | `ApiClient`, `AuthInterceptor` (JWT dual), `ApiResponse<T>` envelope, `MockInterceptor`, exclusión `app-2025/**` | ✅ | [`fase_00_red_jwt_envelopes_mocks.md`](app/fases/fase_00_red_jwt_envelopes_mocks.md) |
| **App (F1)** | `AppDatabase` (Drift SQLite SSoT), `SyncOutboxTable` + `SyncEngine` FIFO, `ReverbSocketClient` | ✅ | [`fase_01_base_datos_local_drift_sqlite_sync_sockets.md`](app/fases/fase_01_base_datos_local_drift_sqlite_sync_sockets.md) |
| **App (F2bis)** | Segregación Strangler Fig (`lib/core/store_cubits/` + doble barrel `store_cubits.dart` / `cubits.dart`) | ✅ | [`fase_02bis_segregacion_store_cubits_doble_barrel.md`](app/fases/fase_02bis_segregacion_store_cubits_doble_barrel.md) |

---

### Fase 1 — Acceso, Sujetos, Contratos y Proveedores (`AF 01–03` | App `Fase 2`)
*Estructura de autenticación, identidad única multi-rol, contratación laboral y proveedores.*

| Entorno | Paso de Ejecución | Estado | Referencia Técnica |
| :--- | :--- | :---: | :--- |
| **Backend** | `Users\Login`, `Users\Roles`, `Users\User`, `Subjects\Subject`, `Contracts\Contract`, `EmployeeProfiles`, `CustomerProfiles`, `SupplierProfiles`, `JobPositions`, `Files\File` | ✅ | [`ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) |
| **CRM (AF 01)** | Login, recuperación de contraseña y dashboard base (`auth/`, `dashboard/`) | ✅ | [`01_introduccion_acceso.md`](crm/af/01_introduccion_acceso.md) |
| **App (F2)** | Login JWT dual, recuperación de contraseña, perfil, persistencia en `LocalAuthUsers`, traslado auth legacy a `app-2025/` | ✅ | [`fase_02_autenticacion_roles_perfil_sync_bootstrap.md`](app/fases/fase_02_autenticacion_roles_perfil_sync_bootstrap.md) |
| **CRM (AF 02)** | Completar edición `/subjects/:id` (NUS, IBAN verificado, selector dinámico de contrato/suspensión) y subida polimórfica de documentos (`as-file-uploader` → `files`) | ⚠️ | [`contratacion/`](crm/modulos/contratacion/) · [`01_fases_pendientes_y_hoja_ruta_af.md`](crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md) |
| **CRM (AF 03)** | Configurar tarifas comerciales por cultivo (Almendro, Olivar Aceite/Mesa, Cereal) e histórico documental SS/Hacienda de proveedores | ⚠️ | [`proyectos_proveedores/`](crm/modulos/proyectos_proveedores/) |

---

### Fase 2 — Entes, Proyectos, Campañas, Fincas y Datos Maestros (`AF 04–05` | App `Fase 4`)
*Base territorial, cartografía SIGPAC/IFAP y carga inicial/delta de maestros en móvil.*

| Entorno | Paso de Ejecución | Estado | Referencia Técnica |
| :--- | :--- | :---: | :--- |
| **Backend** | `Projects\Project`, `AdministrativeEntities`, `Campaigns\Campaign`, `ProjectProviders`, `Farms\Farm`, `SigpacPlots`, `CropTypes`, `CropVarieties`, `LayerParcelCrops`, `LayerParcelIrrigations` | ✅ | [`ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) |
| **CRM (AF 04–05)** | **Subfase 1:** DTOs, Signals y Store de Proyectos/Campañas | ⚠️ | [`fase1_dtos_signals_store.md`](crm/modulos/proyectos_campa%C3%B1as/fase1_dtos_signals_store.md) |
| **CRM (AF 04–05)** | **Subfase 2:** Wizard secuencial de proyectos (7 etapas) y editor de campañas (`campaigns/editor/`) | ⚠️ | [`fase2_flujo_campanas_editor.md`](crm/modulos/proyectos_campa%C3%B1as/fase2_flujo_campanas_editor.md) |
| **CRM (AF 05)** | **Subfase 3:** Visor cartográfico Leaflet/OpenLayers con SIGPAC (ES) e IFAP (PT) y dibujo de polígonos | ⚠️ | [`fase3_fincas_sigpac.md`](crm/modulos/proyectos_campa%C3%B1as/fase3_fincas_sigpac.md) · [`mapas/`](crm/modulos/mapas/) |
| **CRM (AF 05)** | **Subfase 4:** Capa de cultivos y variedades sobre parcelas | ⏳ | [`fase4_capa_cultivo.md`](crm/modulos/proyectos_campa%C3%B1as/fase4_capa_cultivo.md) |
| **CRM (AF 05)** | **Subfase 5:** Capa de riego (sectores, hidrantes, tuberías maestras) | ⏳ | [`fase5_capa_riego.md`](crm/modulos/proyectos_campa%C3%B1as/fase5_capa_riego.md) |
| **App (F4.1)** | Enums tipados, 9+ DTOs maestros, tablas Drift (`Farms`, `LayerParcelIrrigations`, `Assets` universales, `Tasks` 12 booleanos) y `ContextSyncService` (`bootstrap`/`delta`) | 📐 | [`fase_04_1_datos_maestros_dtos_drift_sync.md`](app/fases/fase_04_1_datos_maestros_dtos_drift_sync.md) |
| **App (F4.2)** | Crear `MasterCubit` en `store_cubits/master/` (SSoT SQLite) y adaptar `choose_project_page`, Homes por rol y `plots_maps_component` | ⏳ | [`fase_04_2_master_cubit_y_vistas.md`](app/fases/fase_04_2_master_cubit_y_vistas.md) |

---

### Fase 3 — Recursos, Flota, Almacenes y Normativa SIEX (`AF 06–07`)
*Control patrimonial de maquinaria y trazabilidad de almacenes, depósitos y fitosanitarios.*

| Entorno | Paso de Ejecución | Estado | Referencia Técnica |
| :--- | :--- | :---: | :--- |
| **Backend** | `Assets\Asset`, `InsurancePolicies`, `ProjectAssets`, `Warehouses\Warehouse`, `WarehouseStock`, `Tanks\Tank`, `Stocks\DeliveryNoteApp`, `StockMovementApp`, `Phytosanitary\Product`, `FertilizerProduct`, `GeneralProduct` | ✅ | [`ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) |
| **CRM (AF 06)** | Selector de *Empresa Gestora Matriz* (flota global `project_id = null`), cálculo de amortizaciones, alertas ITV/seguros y mostrar fecha de baja según `is_active` en ficha y tabla de activos | ⚠️ | [`activos/`](crm/modulos/activos/) · [`ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) |
| **CRM (AF 07)** | Validación registro fitosanitario SIEX/ROPO, control de niveles en depósitos de gasoil/tanques y albaranes de entrada/consumo | ⚠️ | [`almacenes_productos_fitosanitarios/`](crm/modulos/almacenes_productos_fitosanitarios/) |

---

### Fase 4 — Operativa de Campo Diaria (`AF 08, 11` | App `Fases 3, 5, 6, 7`)
*Captura offline en campo (cuadrillas, partes, flujo 104, tratamientos, almacenes e incidencias) y su consolidación en CRM.*

| Entorno | Paso de Ejecución | Estado | Referencia Técnica |
| :--- | :--- | :---: | :--- |
| **Backend (F3)** | `Crews\Crew`, `Crews\CrewDaily`, `Workers\Worker` | ✅ | [`ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) |
| **App (F3)** | DTOs, Drift (`CrewsTable`, `CrewDailiesTable`, `CrewDailyWorkersTable`), `CrewsRepository`, `CrewsSyncHandler`, `CrewsDiaryCubit` + tests | ✅ | [`fase_03_entrega/00_indice.md`](app/fases/fase_03_entrega/00_indice.md) |
| **App (F3 — Cierre)** | Migrar 8 widgets secundarios de `LegacyCrewsDiaryCubit`, integrar `CrewsTable` en `ContextSyncService` y alta rápida offline con IDs temporales | ⚠️ | [`04_vistas_ui_y_cierre_legacy.md`](app/fases/fase_03_entrega/04_vistas_ui_y_cierre_legacy.md) · [`05_alta_offline_trabajadores_e_ids_temporales.md`](app/fases/fase_03_entrega/05_alta_offline_trabajadores_e_ids_temporales.md) |
| **Backend (F5–F6)** | Crear módulos en `api_2026/app/`: `WorkerDiaries` / Flujo 104, `Recipes` / `Treatments`, `Incidents`, `Samples` / `Irrigations` y `Biometrics` (si aplica) | ❌ | [`ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) |
| **App (F5)** | Crear `TasksCubit` en `store_cubits/`, adaptar wizard de imputación (8 tabs), validación encargado y absorber `104_flow_page.dart` | ⏳ | [`fase_05_diario_tareas_imputacion_flujo_104.md`](app/fases/fase_05_diario_tareas_imputacion_flujo_104.md) |
| **App (F6)** | Cierre de Diario de Cuadrillas (`CrewDailyBatchesCubit`, `task_logs` + `closure_batch_uuid`, ETT, maquinaria externa, gasoil, Drift v11) | 📐 | [`fase_06_entrega/00_indice.md`](app/fases/fase_06_entrega/00_indice.md) |
| **App (F7)** | Crear `IncidentsCubit`, `RecipesCubit`, `WarehousesCubit` con Drift/Outbox y adaptar vistas de campo (incidencias, recetas, tratamientos, stock, muestreos, riegos) | ⏳ | [`fase_07_nuevos_cubits_incidencias_recetas_almacenes.md`](app/fases/fase_07_nuevos_cubits_incidencias_recetas_almacenes.md) |
| **CRM (AF 08)** | Vista calendario de cuadrillas por proyecto, consolidación de horas imputadas y validación RRHH (`PENDING_HR_REVIEW`) | ⚠️ | [`openpencil_crm_v4/`](crm/openpencil_crm_v4/analisis_frames_openpencil_crm_v4.md) |

---

### Fase 5 — Cosecha, Liquidaciones, Facturación, PYG y Portal ETT (`AF 09–13`)
*Cierre económico, báscula, explotación financiera y cumplimiento normativo.*

| Entorno | Paso de Ejecución | Estado | Referencia Técnica |
| :--- | :--- | :---: | :--- |
| **Contratos / Back** | Especificar e implementar `harvest_tickets`, `ticket_qualities`, `ticket_weighings`, `Liquidations`, `Invoices`, `PYG` | ❌ | [`ESTADO_CONTRATOS_Y_FLUJOS.md`](contratos/ESTADO_CONTRATOS_Y_FLUJOS.md) · [`01_fases_pendientes_y_hoja_ruta_af.md`](crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md) |
| **CRM + App (AF 09–10)** | Tickets de cosecha en tiempo real (almendra, aceituna, cereal) y báscula finca vs fábrica | ⏳ | [`09_tickets_almendra_aceituna.md`](crm/af/09_tickets_almendra_aceituna.md) · [`10_tickets_cereal_otros_liquidaciones.md`](crm/af/10_tickets_cereal_otros_liquidaciones.md) |
| **CRM (AF 10)** | Generador e histórico de liquidaciones con PDF vinculable a proforma | ⏳ | [`01_fases_pendientes_y_hoja_ruta_af.md`](crm/analisis_tecnico/01_fases_pendientes_y_hoja_ruta_af.md) |
| **CRM (AF 11)** | Conciliación Drag & Drop albarán-factura e incidencias con imputación a centro de coste | ⏳ | [`11_facturas_incidencias_admin.md`](crm/af/11_facturas_incidencias_admin.md) |
| **CRM (AF 12)** | Módulo PYG (EBITDA por proyecto/parcela/campaña) y Cuaderno de Explotación Agrícola (MAPA) | ⏳ | [`12_pyg_configuracion_global.md`](crm/af/12_pyg_configuracion_global.md) |
| **CRM (AF 13)** | Portal Landing para carga masiva de cuadrillas por ETTs antes de llegada a campo | ⏳ | [`13_alta_empleados_externos.md`](crm/af/13_alta_empleados_externos.md) |

---

### Fase 6 — Cierre Técnico y Purga Legacy (`App Fase 8`)
*Limpieza final tras completar la migración de todos los flujos operativos.*

| Entorno | Paso de Ejecución | Estado | Referencia Técnica |
| :--- | :--- | :---: | :--- |
| **App (F8)** | Purga de archivos muertos y `*_old.dart`, traslado de 24 entidades y `base_http_services.dart` a `app-2025/`, retirada de `MockInterceptor`, consolidación `GetIt` y certificación (`flutter analyze` + `build apk --release`) | ⏳ | [`fase_08_traslado_final_app_2025_cierre.md`](app/fases/fase_08_traslado_final_app_2025_cierre.md) |
