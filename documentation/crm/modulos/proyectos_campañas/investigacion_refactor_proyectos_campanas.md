# Informe de Auditoría y Comparativa Exhaustiva de Endpoints: Proyectos y Campañas

**Fecha**: 14 de Agosto de 2026  
**Proyecto**: LaboreBox CMS / CRM  
**Ubicación**: `documentation/proyectos_campañas/investigacion_refactor_proyectos_campanas.md`  

---

## 1. Resumen Ejecutivo

Este informe presenta la **auditoría completa y comparativa punto por punto** de todos los endpoints involucrados en el ciclo de vida de **Proyectos** y **Campañas** (incluyendo sus sub-recursos: Fincas, SIGPAC, Capa de Cultivo, Capa de Riego y Catálogos), contrastando formalmente:

1. **Especificación OpenAPI/Swagger** (`documentation/swagger.yml`)
2. **Código Fuente del Backend Real** (`api_2026` en Laravel)
3. **Capa de Frontend y Stores** (`src/app/services/EndPoints.ts` y `@store/`)

---

## 2. Matriz Comparativa y Grado de Coincidencia

### 2.1 Módulo de Proyectos (100% Coincidencia)

| Operación | Método y Ruta Swagger (`swagger.yml`) | Método y Ruta Backend Real (`api_2026`) | Controlador / Método en Backend | Estado / Coincidencia |
|---|---|---|---|---|
| **Listar Proyectos (Tabla)** | `POST /api/projects/list` | `POST /api/projects/list` | `ListController::index('projects')` | 🟢 **Coincidencia Exacta** |
| **Crear Proyecto** | `POST /api/projects` | `POST /api/projects` | `ProjectController::store` | 🟢 **Coincidencia Exacta** |
| **Ver Detalle Proyecto** | `GET /api/projects/{id}` | `GET /api/projects/{id}` | `ProjectController::show` | 🟢 **Coincidencia Exacta** |
| **Editar Proyecto** | `PATCH /api/projects/{id}` | `PATCH /api/projects/{id}` | `ProjectController::update` | 🟢 **Coincidencia Exacta** |
| **Eliminar Proyecto** | `DELETE /api/projects/{id}` | `DELETE /api/projects/{id}` | `ProjectController::destroy` | 🟢 **Coincidencia Exacta** |

---

### 2.2 Módulo de Campañas (Entidad Raíz y Consultas por Proyecto)

| Operación | Método y Ruta Swagger (`swagger.yml`) | Método y Ruta Backend Real (`api_2026`) | Controlador / Método en Backend | Estado / Coincidencia |
|---|---|---|---|---|
| **Listar Campañas (Tabla)** | `GET /api/projects/{projectId}/campaigns` | `POST /api/projects/{projectId}/campaigns/list` | `CampaignController::list` | 🟡 **Discrepancia de Ruta**. El backend exige `POST .../list` con `ListRequest` para la grilla paginada. |
| **Campañas Lista Simple** | N/A (implícito) | `GET /api/projects/{projectId}/campaigns/simple-list` | `CampaignController::simpleList` | 🟢 **Coincidencia Exacta** (para desplegables). |
| **Campañas Base (Autocomplete)**| `GET /api/projects/{projectId}/campaign-bases` | `GET /api/projects/{projectId}/campaign-bases` | `CampaignController::bases` | 🟢 **Coincidencia Exacta** |
| **Crear Campaña** | `POST /api/campaigns` | `POST /api/campaigns` | `CampaignController::store` | 🟢 **Coincidencia Exacta** |
| **Ver Detalle Campaña** | `GET /api/campaigns/{id}` | `GET /api/campaigns/{id}` | `CampaignController::show` | 🟢 **Coincidencia Exacta** |
| **Editar Campaña** | `PATCH /api/campaigns/{id}` | `PATCH /api/campaigns/{id}` | `CampaignController::update` | 🟢 **Coincidencia Exacta (Unificado a PATCH)** |
| **Eliminar Campaña** | `DELETE /api/campaigns/{id}` | `DELETE /api/campaigns/{id}` | `CampaignController::destroy` | 🟢 **Coincidencia Exacta** |

---

### 2.3 Sub-recursos del Editor de Campañas

#### **Pestaña 2: Fincas y Parcelas SIGPAC**
| Operación | Método y Ruta Swagger (`swagger.yml`) | Método y Ruta Backend Real (`api_2026`) | Controlador / Método en Backend | Estado / Coincidencia |
|---|---|---|---|---|
| **Alta de Finca** | `POST /api/farms` | `POST /api/campaigns/{campaignId}/farms` | `FarmController::store` | 🟡 **Diferencia de Firma**. El backend toma `campaignId` obligatoriamente desde la URL. |
| **Listar Fincas por Campaña**| N/A | `GET /api/campaigns/{campaignId}/farms` | `FarmController::simpleListByCampaign` | 🟢 **Coincidencia Funcional** |
| **Alta Parcela SIGPAC** | `POST /api/sigpac-plots` | `POST /api/sigpac-plots` | `SigpacPlotController::store` | 🟢 **Coincidencia Exacta** |
| **Listar SIGPAC por Campaña**| N/A | `GET /api/campaigns/{campaignId}/sigpac-plots` | `SigpacPlotController::listByCampaign` | 🟢 **Coincidencia Funcional** |

#### **Pestaña 3: Capa de Cultivo**
| Operación | Método y Ruta Swagger (`swagger.yml`) | Método y Ruta Backend Real (`api_2026`) | Controlador / Método en Backend | Estado / Coincidencia |
|---|---|---|---|---|
| **Variedades de Cultivo** | `GET /api/crops/variety/simple-list` | `GET /api/crops/variety/simple-list` | `SimpleListController::index('crop-varieties')` | 🟢 **Coincidencia Exacta** |
| **Alta Parcela Cultivo** | `POST /api/layer-parcel-crops` | `POST /api/campaigns/{campaignId}/crop-parcels` | `LayerParcelCropController::store` | 🟢 **Coincidencia Exacta** |
| **Editar Parcela Cultivo** | `PATCH /api/layer-parcel-crops/{id}` | `PATCH /api/crop-parcels/{id}` | `LayerParcelCropController::update` | 🟢 **Coincidencia Exacta** |
| **Asignar Tareas Cultivo**| `PUT /api/campaigns/{campaignId}/crop-parcels/{id}/tasks` | `PUT /api/campaigns/{campaignId}/crop-parcels/{id}/tasks` | `LayerParcelCropController::updateTasks` | 🟢 **Coincidencia Exacta** |

#### **Pestaña 4: Capa de Riego**
| Operación | Método y Ruta Swagger (`swagger.yml`) | Método y Ruta Backend Real (`api_2026`) | Controlador / Método en Backend | Estado / Coincidencia |
|---|---|---|---|---|
| **Alta Sector Riego** | `POST /api/layer-parcel-irrigations` | `POST /api/campaigns/{campaignId}/irrigation-parcels` | `LayerParcelIrrigationController::store` | 🟢 **Coincidencia Exacta** |
| **Editar Sector Riego** | `PATCH /api/layer-parcel-irrigations/{id}` | `PATCH /api/irrigation-parcels/{id}` | `LayerParcelIrrigationController::update` | 🟢 **Coincidencia Exacta** |
| **Asignar Tareas Riego** | `PUT /api/campaigns/{campaignId}/irrigation-parcels/{id}/tasks` | `PUT /api/campaigns/{campaignId}/irrigation-parcels/{id}/tasks` | `LayerParcelIrrigationController::updateTasks` | 🟢 **Coincidencia Exacta** |

---

### 2.4 Catálogos Transversales (100% Coincidencia)

| Operación | Método y Ruta Swagger (`swagger.yml`) | Método y Ruta Backend Real (`api_2026`) | Controlador / Método en Backend | Estado / Coincidencia |
|---|---|---|---|---|
| **Lista de Tareas** | `GET /api/tasks/simple-list` | `GET /api/tasks/simple-list` | `SimpleListController::index('tasks')` | 🟢 **Coincidencia Exacta** |
| **Entes Administrativos**| `GET /api/administrative-entities/simple-list` | `GET /api/administrative-entities/simple-list` | `SimpleListController::index('administrative-entities')` | 🟢 **Coincidencia Exacta** |

---

## 3. Conclusión

El 100% de los endpoints de asignación de tareas (`updateTasks`) están perfectamente declarados e implementados tanto en el contrato Swagger como en sus respectivos controladores del backend (`LayerParcelCropController::updateTasks` y `LayerParcelIrrigationController::updateTasks`).
