# Estado de Contratos, Implementación en `api_2026` y Flujo Completo

Cruce real entre:
- **Esquema y Contratos:** [`database_schema.dbml`](database_schema.dbml) + [`swagger_es.yml`](swagger_es.yml)
- **Implementación real en Backend:** Módulos `Routes/` verificados en `api_2026/app/` + endpoints dinámicos `{resource}/list` y `{resource}/simple-list/{type?}` en `api_2026/routes/api.php`
- **Consumo en Clientes:** `agrogenil-app` (Flutter) y `laborebox-crm` (Angular 21)

> **Leyenda:** ✅ Implementado en `api_2026` | 📐 Especificado (ClickUp / DBML) | ❌ No existe aún en `api_2026/app/`

---

## 1. Flujo Completo End-to-End (Cadena de Valor del Dato)

```mermaid
flowchart TD
    S1["1. Maestros y Contratos<br/>Sujetos, Proyectos, Campañas, SIGPAC, Activos, Productos"] --> S2["2. Sync Pull / Bootstrap<br/>Sync/Pull + Broadcasting (Reverb)"]
    S2 --> S3["3. Captura Offline en Campo (App)<br/>Cuadrillas, Tareas, Stock, Tratamientos, Riego, Cosecha"]
    S3 -->|Outbox FIFO + client_uuid| S4["4. Validación y Persistencia (api_2026)<br/>Concurrencia optimista row_version + Reglas negocio"]
    S4 -->|API REST + Reverb WS| S5["5. Explotación CRM (laborebox-crm)<br/>Validación RRHH, Costes, Liquidaciones, Facturación, PYG"]
```

---

## 2. Estado Real de Implementación por Dominio (`api_2026` ↔ App ↔ CRM)

| Dominio | Módulos `Routes/` reales en `api_2026/app/` | Estado `api_2026` | Flujo en App (`agrogenil-app`) | Flujo / Valor en CRM (`laborebox-crm`) |
| :--- | :--- | :---: | :--- | :--- |
| **Auth, Usuarios y Roles** | `Users\Login`, `Users\Roles`, `Users\User` | ✅ | **Fase 2** (`login_page`, `profile_page`) | `auth`, `users` |
| **Sujetos, Contratos y Perfiles** | `Subjects\Subject`, `Contracts\Contract`, `EmployeeProfiles`, `CustomerProfiles`, `SupplierProfiles`, `JobPositions`, `Files\File` | ✅ | Consulta maestros + documentos | `subjects/` (AF 02–03: NUS, IBAN, tarifas, files) |
| **Proyectos, Entes y Campañas** | `Projects\Project`, `AdministrativeEntities\AdministrativeEntity`, `Campaigns\Campaign`, `ProjectProviders\ProjectProvider` | ✅ | **Fase 4** (`choose_project_page`) | `projects/`, `campaigns/` (AF 04) |
| **Fincas, SIGPAC, Cultivos y Riego (Capas)** | `Farms\Farm`, `SigpacPlots\SigpacPlot`, `CropTypes`, `CropVarieties`, `LayerParcelCrops`, `LayerParcelIrrigations` | ✅ | **Fase 4** (`plots_maps_component` GeoJSON) | `projects/project-detail`, `campaigns/editor` (AF 05) |
| **Activos, Flota y Pólizas** | `Assets\Asset`, `Assets\InsurancePolicies`, `ProjectAssets\ProjectAsset` | ✅ | **Fase 5** (selección aperos/maquinaria) | `assets/` (AF 06: flota matriz, amortización, ITV/seguros) |
| **Sync y Tiempo Real** | `Sync\Pull`, `Sync\Telemetry`, `Broadcasting` | ✅ | **Fase 1** (`SyncEngine`, `ReverbSocketClient`) | *(Consumo REST directo)* |
| **Cuadrillas, Diario y Alta Rápida** | `Crews\Crew`, `Crews\CrewDaily`, `Workers\Worker` | ✅ | **Fase 3** (`roll_call/`, `crew_diary/` — pendiente ejecución Flutter) | `users/`, `subjects/` (AF 08 + `PENDING_HR_REVIEW`) |
| **Almacenes, Stock, Depósitos y Fitosanitarios** | `Warehouses\Warehouse`, `Warehouses\WarehouseStock`, `Tanks\Tank`, `Stocks\DeliveryNoteApp`, `Stocks\StockMovementApp`, `Phytosanitary\Product`, `FertilizerProduct`, `GeneralProduct` | ✅ | **Fase 6** (`warehouses_*`, `storages_page`) | `products/` (AF 07: SIEX/ROPO, stock, depósitos) |
| **Catálogo de Tareas** | `Tasks\Task` | ✅ *(catálogo)* | **Fase 5** (`choose_task_tab_three`) | `tasks/task-globals`, `tasks/task-types` |
| **Imputación de Tareas, Validaciones y Flujo 104** | *(Sin módulo `WorkerDiaries` / `104` en `api_2026/app/`)* | ❌ | **Fase 5** (`impute_task_page`, `validate_tasks_page`, `104_flow_page`) | `tasks/` (imputación de horas y costes por labor/parcela) |
| **Recetas y Aplicación de Tratamientos** | *(Sin módulo `Recipes` / `Treatments` en `api_2026/app/`)* | ❌ | **Fase 6** (`new_recipe_page`, `assign_recipe_page` + pantallas ❌) | `products/`, `tasks/` (coste fitosanitario por parcela) |
| **Incidencias / Tickets de Campo** | *(Sin módulo `Incidents` en `api_2026/app/`)* | ❌ | **Fase 6** (`incidents_page`, `create_incident_page`) | Imputación de incidencias a centro de coste (AF 11) |
| **Muestreos, Pluviómetro y Registro Riegos** | *(Sin módulo `Samples` / `Irrigations` operativos en `api_2026/app/`)* | ❌ | **Fase 6** (`samples_page`, `sample_page`, riego ❌) | Seguimiento agronómico y Cuaderno de Campo |
| **Biometría Facial (Embeddings)** | *(Sin módulo `Biometrics` en `api_2026/app/`)* | ❌ | **Fase 3** (`face_scanner_page`, `auto_face_scanner_page`) | Ficha de trabajador (`subjects/`) |
| **Cosecha, Liquidaciones, Facturas y PYG** | *(Sin módulos `HarvestTickets`, `Liquidations`, `Invoices`, `PYG` en `api_2026/app/`)* | ❌ | Tickets báscula (AF 09–10) | **Bloque C CRM** (AF 09–13: báscula, liquidaciones, PYG) |

---

## 3. Conclusión Clave de Orquestación

1. **Backend (`api_2026`) va mucho más avanzado en estructura de lo que reflejaban docs antiguos:** Ya existen rutas reales para **Cuadrillas (`Crews\Crew`, `Crews\CrewDaily`, `Workers\Worker`)**, **Sync (`Sync\Pull`, `Sync\Telemetry`, `Broadcasting`)**, **Almacenes/Depósitos/Movimientos (`Warehouses`, `Tanks`, `Stocks`)** y **Fitosanitarios/Capas SIGPAC**.
2. **El hueco real pendiente en `api_2026`** está concentrado en la **operativa de campo restante y el cierre financiero**:
   - Imputación de tareas / Validaciones / Flujo 104.
   - Recetas y Tratamientos.
   - Incidencias, Muestreos/Pluviómetro y Registro de Riego.
   - Biometría (embeddings).
   - Cosecha (tickets), Liquidaciones, Facturación y PYG.

---

## 4. Deuda Técnica Pendiente

- [ ] **CRM (`laborebox-crm` — Módulo de Activos):** Mostrar la fecha de desactivación o baja del activo en la **ficha de activos** teniendo en cuenta el check `is_active` ya previsto en la BD (`assets`) y en el Swagger, y **modificar la tabla de activos** para que también recoja dicha fecha.

