---
description: Inventario de endpoints legacy (ApisModules.docx, 05/08/2024) y su estado en el refactor hacia api_2026
---

# Mapa de APIs Legacy (2024) vs. Refactor `api_2026`

Resumen de los endpoints originales documentados en `ApisModules.docx` (agosto 2024) cruzados con el estado actual en [`ESTADO_CONTRATOS_Y_FLUJOS.md`](../../contratos/ESTADO_CONTRATOS_Y_FLUJOS.md).

| Dominio | Endpoints Legacy (`ApisModules.docx`) | Estado en `api_2026` |
| :--- | :--- | :--- |
| **Auth y Perfil** | `/api/user/login`, `/api/user/recovery`, `/api/user/changepassword`, `/api/user/profile` | ✅ Implementado (`Users\Login`, `Users\User`) |
| **Proyectos y Parcelas** | `/proyectos`, `/diario-trabajador/parcelas-cultivos/:projectId/:campainId/:type?` | ✅ Implementado (`Projects`, `Campaigns`, `Farms`, `LayerParcelCrops`, `SigpacPlots`) |
| **Activos y Catálogo Tareas** | `/diario-trabajador/subTareas`, `/diario-trabajador/activos/aperos`, `/diario-trabajador/activos/activo` | ✅ Implementado (`Tasks\Task`, `Assets`, `ProjectAssets`) |
| **Almacenes y Depósitos** | `/tanks/:projectId`, `/tanks/refuel/:projectId`, `/tank/history`, `/warehouses/:project_id`, `/warehouse/all-products/:warehouseId`, `/warehouse/product-history/:productId` | ✅ Implementado (`Warehouses`, `Tanks`, `Stocks`) |
| **Imputación Tareas y Validación** | `/diario-trabajador/task/:workerId` (POST), `/validation/calendar-tasks/:date?` | ❌ Pendiente en `api_2026` (sin módulo `WorkerDiaries` / `TaskLogs`) |
| **Recetas y Tratamientos** | `/recipies/`, `/recipes/products`, `/recipies/:id`, `/recipies/` (POST), `/diario-trabajador/treatments`, `/treatments/history`, `/treatments//:id/:closed`, `/trabajadores-proyecto/treatmen/apply`, `/trabajadores-proyecto/treatmen` (POST) | ❌ Pendiente en `api_2026` (sin módulo `Recipes` / `Treatments`) |
| **Incidencias / Partes** | `/api/app/tickets`, `/api/app/tickets/:id`, `/api/app/tickets/close/:id`, `/ticket` (POST) | ❌ Pendiente en `api_2026` (sin módulo `Incidents`) |
| **Muestreos y Riego** | `/trabajadores-proyecto/sampling` (GET/POST/last/:campainId), `/irrigation/point/:id`, `/Irrigation/data-fertilizers`, `/irrigation/apply` | ❌ Pendiente en `api_2026` (sin módulo `Samples` / `Irrigations`) |
| **Cuadrillas y Trabajadores** | `/trabajadores-proyecto/little/:projectId` *(y `/daily-crews/add-external` marcado obsoleto en `crewdiary.docx`)* | ✅ Implementado (`Crews\Crew`, `Crews\CrewDaily`, `Workers\Worker`) |
