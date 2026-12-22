# Estado Real Verificado del Sistema vs Análisis Funcional (`AF 01`–`AF 13`)

> **Tipo de Documento:** Auditoría de Estado Real Cruzado con Código y Contratos  
> **Fecha de Verificación:** `02-12-2026`  
> **Documento de referencia original:** [`00_fuente_verdad_y_estado_sistema.md`](00_fuente_verdad_y_estado_sistema.md) *(conservado intacto)*  
> **Fuentes contrastadas 1:1:**
> - **DB:** [`database_schema.dbml`](../../contratos/database_schema.dbml) *(62 tablas verificadas)*
> - **API:** Módulos reales en `api_2026/app/` *(34 carpetas verificadas)* y [`ESTADO_CONTRATOS_Y_FLUJOS.md`](../../contratos/ESTADO_CONTRATOS_Y_FLUJOS.md)
> - **CRM Web:** Rutas y páginas `.html` reales en `laborebox-crm/src/app/`
> - **App Móvil:** `agrogenil-app/lib/` (`core/database`, `core/sync`, `core/store_cubits`, `core/cubits`)

> **Criterio de medición para `agrogenil-app` (App Móvil):** La parte **visual** está maquetada en un ~80% (con pantallas aún faltantes), pero sobre arquitectura legacy. El **core nuevo** (Drift SQLite, `SyncEngine`, DTOs y `store_cubits/` alineados a `api_2026`) solo tiene implementado: **Auth (`Fase 2`)**, **tablas maestras parciales**, **alta de cuadrilla**, **pasar lista** y **alta rápida de trabajador (`Fase 3` parcial)**. El resto de la app (incluida toda la **imputación de tareas y flujo `104`**) no está refactorizado todavía.

---

## 1. Matriz Real de Cumplimiento: Mapeo AF vs Código Verificado

| Capítulo AF | Descripción Funcional | DB (`dbml` real) | API (`api_2026` real) | CRM Web (`laborebox-crm` real) | App Móvil (`agrogenil-app` real) | Evidencia y Brechas Reales Detectadas |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **[AF 01](../af/01_introduccion_acceso.md)** | **Acceso y Dashboard:** Auth JWT, Refresh token, Reset de contraseña, Dashboard. | 🟢 100% | 🟢 100% | 🟢 100% | 🟢 100% | `users`, `refresh_tokens`, `password_resets` · `Users\Login` · `pages/auth/*` + `dashboard/` · `store_cubits/auth` (`Fase 2` ✅). |
| **[AF 02](../af/02_sujetos_empleados.md)** | **Sujetos y Empleados:** Sujeto multi-rol, ficha empleado, contratos, NUS, IBAN, docs. | 🟢 100% | 🟢 100% | 🟡 75% | 🔴 **35%** | `subjects`, `subject_roles`, `employee_profiles`, `contracts`, `contract_rates`, `files` · `pages/subjects/*` (`contacts`, `contracts`, `documents`, `hours-summary`). En App solo alta rápida trabajador (`Fase 3`); falta core `subjects`/contratos (`Fase 4`). |
| **[AF 03](../af/03_sujetos_proveedores_clientes.md)** | **Proveedores y Clientes:** Servicios ETT/insumos, tarifas comerciales por cultivo, histórico docs. | 🟡 75% | 🟡 70% | 🟡 55% | ⚪ N/A | Existen `supplier_profiles`, `customer_profiles`, `project_providers`, `project_provider_rates` y `/providers`, `/customers` en `subjects/`. Falta tabla/API/UI de tarifas comerciales por ticket en Cliente e histórico documental/tarifas globales en Proveedor. |
| **[AF 04](../af/04_entidades_proyectos.md)** | **Entes Administrativos y Proyectos:** Wizard 7 etapas, entes matrices/filiales, pestañas. | 🟢 100% | 🟢 100% | 🟡 65% | 🔴 **20%** | `administrative_entities`, `projects`, `project_administrative_entities` · `pages/subjects/` (`/entities`) y `pages/projects/`. En App solo UI maquetada legacy; falta `MasterCubit` y maestros en Drift (`Fase 4`). |
| **[AF 05](../af/05_fincas_sigpac_campos.md)** | **Fincas, SIGPAC y Capas:** GeoJSON SIGPAC (ES) / IFAP (PT), cultivo y riego. | 🟢 100% | 🟢 100% | 🟡 75% | 🔴 **15%** | `farms`, `sigpac_plots`, `layer_parcel_crops`, `layer_parcel_irrigations` · Maquetado en `campaigns/editor/` (`farms`, `crops`, `irrigation`) + `parcels-tab`. En App solo UI mapas legacy; falta core nuevo (`Fase 4`). |
| **[AF 06](../af/06_campanas_activos.md)** | **Activos y Campañas:** Flota fija vs eventual, amortizaciones, pólizas de seguros. | 🟢 100% | 🟡 90% | 🟡 75% | 🔴 **15%** | `assets`, `project_assets`, `asset_insurance_policies`, `asset_amortizations`, `campaigns` · `pages/assets/*` y `campaigns/`. En App solo UI legacy; falta core nuevo (`Fase 4–5`). |
| **[AF 07](../af/07_almacenes_depositos.md)** | **Almacenes y Depósitos:** Stock fitosanitarios (SIEX/ROPO), depósitos, albaranes. | 🟢 100% | 🟢 95% | 🟡 55% | 🔴 **10%** | `warehouses`, `warehouse_stocks`, `tanks`, `delivery_notes`, `stock_movements`, `phytosanitary_products`, `fertilizer_products`, `general_products`. En App falta todo el core nuevo (`WarehousesCubit` / `RecipesCubit` en `Fase 6`). |
| **[AF 08](../af/08_tareas_cuadrillas.md)** | **Tareas y Cuadrillas:** Catálogo G1–G9, cuadrillas maestras, diario, pasar lista, imputación `104`. | 🟢 100% | 🟡 **45%** | 🟡 **50%** | 🔴 **25%** | `api_2026` solo tiene `Crews`, `Workers`, `Tasks` (falta todo `WorkerDiaries`, validaciones y `104`). CRM tiene `tasks/globals`, `tasks/types` y lectura `crews-tab`/`work-log-tab` (falta CRUD cuadrillas CMS y tareas en proyecto). App solo tiene el core nuevo de **alta cuadrilla**, **pasar lista** y **alta trabajador** (`store_cubits/crews_diary` parcial); **falta toda la imputación de tareas, diario, validaciones y flujo `104` (`Fase 5`)**. |
| **[AF 09](../af/09_tickets_almendra_aceituna.md)** | **Tickets Almendra y Aceituna:** Báscula finca/industria, análisis 24h, calibres, maquila. | 🔴 **0%** | 🔴 **0%** | 🔴 **5%** | 🔴 **0%** | **Sin tablas en `database_schema.dbml`** ni módulos en `api_2026/app/`. En CRM solo `tickets-tab` (lectura mock de campaña) y enlace `/tickets` en sidebar sin ruta. |
| **[AF 10](../af/10_tickets_cereal_otros_liquidaciones.md)** | **Cereal/Otros y Liquidaciones:** Liquidaciones, acierto de precio, servicios/maquila. | 🔴 **0%** | 🔴 **0%** | 🔴 **0%** | 🔴 **0%** | **Sin tablas en `database_schema.dbml`**, sin módulos en `api_2026/app/` y sin pantallas en `laborebox-crm` ni `agrogenil-app`. |
| **[AF 11](../af/11_facturas_incidencias_admin.md)** | **Albaranes, Facturas, Incidencias y Roles U1–U7:** Conciliación, incidencias con coste. | 🟡 **45%** | 🟡 **40%** | 🔴 **10%** | 🔴 **10%** | En DBML solo `delivery_notes`, `roles`, `permissions` (sin `invoices` ni `incidents`). En App solo UI legacy de incidencias; falta `IncidentsCubit` (`Fase 6`). |
| **[AF 12](../af/12_pyg_configuracion_global.md)** | **Usuarios, Config Global, Cuaderno de Campo y PYG:** EBITDA, drill-down, SIEX. | 🟡 **35%** | 🟡 **35%** | 🟡 **25%** | ⚪ N/A | Existen `users`, `task_types`, `tasks` en DBML/`api_2026` y `pages/users/`, `pages/tasks/` en CRM. Faltan **PYG Global**, **Configuración Económica/País**, **Cultivos Operativos (`app_crops`)** y **Cuaderno de Campo (SIEX/SGA)**. |
| **[AF 13](../af/13_alta_empleados_externos.md)** | **Alta Masiva de Empleados Externos (ETT):** Landing ETT, validación RRHH. | 🟡 70% | 🟡 50% | 🔴 **0%** | 🟡 **40%** | Base `subjects` + `employee_profiles` + `Workers\Worker` (alta rápida trabajador en App `Fase 3`). Falta Landing ETT y validación RRHH en CRM. |

---

## 2. Desviaciones Principales Detectadas frente al Cuadro Original

1. **Sobreestimación en `AF 09` y `AF 10` (Tickets y Liquidaciones):**
   - El documento original marcaba `80–85%` en DB y `50–60%` en API, pero la inspección de las **62 tablas** de `database_schema.dbml` y los **34 módulos** de `api_2026/app/` confirma que están al **`0%`** real.
2. **Sobreestimación en `AF 11` y `AF 12` (Facturas, Incidencias, PYG y Cuaderno):**
   - Figuraban al `85–90%` en DB y `60–80%` en API; en el código real faltan por completo los esquemas, endpoints y pantallas de `Invoices`, `Incidents`, `PYG` global y exportador `SIEX`.
3. **Avance real superior en `AF 05` (CRM Web):**
   - `campaigns/editor/` (`farms`, `crops`, `irrigation`) ya maqueta la gestión de fincas, parcelas, cultivos y riego en Angular 21, situando `AF 05` en un **`75%`** real en CRM (frente al `40%` anotado anteriormente).
4. **Coincidencia exacta en `agrogenil-app`:**
   - La app móvil refleja fielmente lo documentado: `core/network`, `core/database` (Drift) y `core/sync` operativos, y `core/store_cubits/` con `auth`, `crews_diary` (`Fase 3` parcial) y `global`, quedando pendientes `Fases 4–7`.
