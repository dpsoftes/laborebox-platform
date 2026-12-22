# Estado Real del Backend (`api_2026`) y Base de Datos (`DBML`) por Proceso

> **Fecha de verificación:** `02-12-2026`  
> **Fuente:** Inspección directa de `api_2026/app/` (34 carpetas) y `documentation/contratos/database_schema.dbml` (62 tablas).

| proceso | tablas (`database_schema.dbml`) | módulos reales (`api_2026/app/`) | estado y brechas |
| :--- | :--- | :--- | :--- |
| **AF 01 — Auth y Acceso** | ✅ `users`, `refresh_tokens`, `password_resets` | ✅ `Users\Login`, `Users\User`, `Users\Roles` | **100%** operativo |
| **AF 02 — Sujetos y Empleados** | ✅ `subjects`, `subject_roles`, `employee_profiles`, `subject_contacts`, `contracts`, `contract_rates`, `job_positions`, `files` | ✅ `Subjects`, `EmployeeProfiles`, `Contracts`, `JobPositions`, `Files` | **100%** operativo *(pendiente validación ROPO estructurada para CUE)* |
| **AF 03 — Proveedores y Clientes** | 🟡 `supplier_profiles`, `customer_profiles`, `project_providers`, `project_provider_rates` *(sin tabla de tarifas comerciales de Cliente)* | 🟡 `SupplierProfiles`, `CustomerProfiles`, `Providers`, `ProjectProviders` | **~70%** *(faltan endpoints de tarifas comerciales por ticket de Cliente)* |
| **AF 04 — Entes y Proyectos** | ✅ `administrative_entities`, `projects`, `addresses`, `user_projects`, `project_administrative_entities` | ✅ `AdministrativeEntities`, `Projects` | **100%** operativo |
| **AF 05 — Fincas, SIGPAC y Capas** | ✅ `farms`, `sigpac_plots`, `crop_types`, `crop_varieties`, `layer_parcel_crops`, `layer_parcel_crop_tasks`, `layer_parcel_crop_sigpac_plots`, `layer_parcel_irrigations`, `layer_parcel_irrigation_*` | ✅ `Farms`, `SigpacPlots`, `CropTypes`, `CropVarieties`, `LayerParcelCrops`, `LayerParcelIrrigations` | **100%** base *(pendiente `is_nitrate_vulnerable_zone` y Capa 2 `app_crops`)* |
| **AF 06 — Activos y Campañas** | ✅ `assets`, `project_assets`, `project_asset_tasks`, `asset_insurance_policies`, `asset_amortizations`, `campaigns` | 🟡 `Assets`, `ProjectAssets`, `Campaigns` | **~90%** *(pendiente soporte flota matriz `project_id = null` y fecha baja en tabla/ficha)* |
| **AF 07 — Almacenes, Depósitos y Fitosanitarios** | ✅ `warehouses`, `warehouse_stocks`, `tanks`, `delivery_notes`, `delivery_note_items`, `stock_movements`, `phytosanitary_*`, `fertilizer_products`, `general_products`, `pests_and_diseases` | ✅ `Warehouses`, `Tanks`, `Stocks`, `Phytosanitary` | **~95%** *(base completa en `api_2026`)* |
| **AF 08 — Tareas, Cuadrillas e Imputación (`104`)** | ✅ `task_types`, `tasks`, `crews`, `crew_daily`, `crew_daily_workers`, `task_logs`, `task_log_plots`, `task_log_treatments`, `task_log_treatment_products` | 🟡 `Tasks`, `Crews`, `Workers` *(**NO** existe `WorkerDiaries`, validaciones ni Flujo `104`)* | **~45%** *(falta toda la transaccionalidad de partes diarios, validaciones y `104` en `api_2026/app/`)* |
| **AF 09 — Tickets Almendra y Aceituna** | 🔴 Sin tablas (`harvest_tickets` inexistente) | 🔴 Sin módulo en `api_2026/app/` | **0%** |
| **AF 10 — Cereal/Otros y Liquidaciones** | 🔴 Sin tablas (`liquidations` inexistente) | 🔴 Sin módulo en `api_2026/app/` | **0%** |
| **AF 11 — Albaranes, Facturas, Incidencias y Roles** | 🟡 `delivery_notes`, `delivery_note_items`, `roles`, `permissions`, `permission_actions` *(sin `invoices` ni `incidents`)* | 🟡 `Stocks`, `Users\Roles` *(sin `Invoices` ni `Incidents`)* | **~40%** |
| **AF 12 — Usuarios, Config Global, Cuaderno y PYG** | 🟡 `users`, `task_types`, `tasks` *(sin tablas de `PYG`, `app_crops`, Config Económica ni `audit_log` CUE)* | 🟡 `Users`, `Tasks` *(sin `PYG` ni exportador `SIEX/SGA`)* | **~35%** |
| **AF 13 — Alta Masiva ETT** | 🟡 Base `subjects`, `employee_profiles` | 🟡 `Workers\Worker` *(sin portal/bandeja ETT dedicada)* | **~50%** |
| **Transversal — Sync y Tiempo Real** | ✅ `sync_changelog`, `sync_audit_logs`, `sync_conflicts` | ✅ `Sync` (`Pull`, `Telemetry`), `Broadcasting` (Reverb), `Common`, `Enums`, `Http`, `Models` | **100%** infraestructura base |
