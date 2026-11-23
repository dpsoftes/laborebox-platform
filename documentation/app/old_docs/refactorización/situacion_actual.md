# Análisis Exhaustivo de la Situación Actual: agrogenil-app

**Fecha de Análisis:** 8 de Octubre de 2026  
**Proyecto:** `agrogenil-app` (Flutter / Dart)  
**Objetivo:** Inventario completo y detallado de Endpoints, DTOs (Request / Response JSONs, QueryStrings), Mecanismo de Transporte/Caché, y Conexión con Cubits / Capa de Estado para la refactorización integral del Backend y el diseño de la estrategia Offline-First.

---

## 1. Arquitectura de Comunicación y Red

En el proyecto coexisten actualmente **dos capas de acceso a datos / HTTP**:

1. **Capa Moderna (`HttpService` / `RequestInfo` / `ApiServices` / `ApiServicesOptions`)**:
   - Localización: `lib/core/http_services/`
   - Uso: Cubits principales (`GlobalCubit`, `MasterCubit`, `TasksCubit`, `CrewsDiaryCubit`) y servicios modernos (`WarehousesServices`).
   - Mecanismo: Carga de URL base mediante `.env` (`BACKENDBASE` + `PATHAPI`), cabeceras Bearer token automáticas desde `SharedService.getVar("user")`, soporte para JSON, Multipart y Form-Data, e integración preliminar de persistencia/caché con **Hive** (`ApiOptions.save`, `ApiOptions.sync`, `ApiOptions.onlyOne`).
2. **Capa Legacy (`BaseHttpServices` / `Routing`)**:
   - Localización: `lib/services/http_services/` y `lib/config/routing.dart`
   - Uso: Servicios directos auxiliares (Tickets, Recetas, Validación de partes, Contratos, etc.).
   - Mecanismo: Inyección de `X-API-KEY` / `Bearer` token de `SharedPreferences`, serialización de parámetros como `x-www-form-urlencoded` o `multipart/form-data`, y soporte básico de caché vía `SharedPreferences` (`cache_$url`).

---

## 2. Mapa Completo de Endpoints, DTOs y Firmas JSON

A continuación se detalla cada endpoint, su método HTTP, parámetros en URL / QueryString, cuerpo de petición (Request DTO) y firma de respuesta (Response DTO).

---

### 2.1. Módulo de Autenticación y Usuarios

#### `POST /api/login` (Base Backend)
- **Servicio / Enum:** `ApiServices.login` / `Routing.LOGIN`
- **Cubit / Consumidor:** `GlobalCubit.login()`, `SessionServices.login()`
- **Headers:** `Content-Type: application/json` (o `form-data` en legacy)
- **Request Body (JSON):**
```json
{
  "email": "user@example.com",
  "password": "secret_password"
}
```
- **Response Body (JSON):**
```json
{
  "token": "eyJhbGciOiJIUzI1Ni...",
  "id": "usr_123",
  "name": "Juan",
  "surname": "Pérez García",
  "email": "juan@example.com",
  "avatar": "https://.../avatar.jpg",
  "projectId": "proj_01",
  "campainId": "camp_2026",
  "campaignLitte": {
    "id": "camp_2026",
    "name": "Campaña 2026"
  },
  "workerId": "wrk_999",
  "userType": ["ENCARGADO", "OPERARIO"]
}
```

#### `POST /api/user` (Recuperación de Contraseña)
- **Servicio / Enum:** `ApiServices.recovery`
- **Cubit / Consumidor:** `GlobalCubit.recovery()`
- **Request Body (JSON):**
```json
{
  "email": "user@example.com"
}
```
- **Response Body (JSON):**
```json
{
  "message": "Email send Successfully",
  "data": "token_string"
}
```

#### `POST /api/user/changepassword`
- **Servicio / Enum:** `ApiServices.changepassword`
- **Cubit / Consumidor:** `GlobalCubit.changePassword()`
- **Request Body (JSON):**
```json
{
  "token": "reset_token_abc",
  "password": "new_password_123",
  "password_confirmation": "new_password_123"
}
```
- **Response Body (JSON):**
```json
{
  "message": "Password changed Successfully",
  "result": true
}
```

#### `GET /api/auth/user` (Legacy Auth User)
- **Servicio / Enum:** `Routing.GET_USER`
- **Cubit / Consumidor:** `SessionServices.getAuthUser()`
- **Response Body (JSON):**
```json
{
  "data": [
    {
      "user": {
        "id": "usr_123",
        "name": "Juan",
        "email": "juan@example.com",
        "roles": [
          { "id": "rol_1", "name": "Encargado" }
        ]
      }
    }
  ]
}
```

---

### 2.2. Módulo de Datos Maestros y Configuración (`MasterCubit`)

#### `GET /api/app/proyectos/{all}`
- **Servicio / Enum:** `ApiServices.projects` (Cacheable)
- **Path Params:** `{0}` = `"true"` o `projectId`
- **Cubit / Consumidor:** `MasterCubit.getProjects()`
- **Response Body (JSON):**
```json
{
  "data": [
    {
      "id": "proj_1",
      "name": "Finca San Isidro",
      "societyId": "soc_10",
      "campainId": "camp_2026"
    }
  ]
}
```

#### `GET /api/app/plots-crops/{campaignId}`
- **Servicio / Enum:** `ApiServices.mapsByCampain`
- **Path Params:** `{0}` = `campaignId`
- **Cubit / Consumidor:** `MasterCubit.getMapsCampain()`
- **Response Body (JSON):** `List<Poligon>`
```json
[
  {
    "id": "pol_101",
    "name": "Parcela Norte 1",
    "crop": "Olivo Picual",
    "subCrop": "Regadío",
    "points": [
      { "lat": 37.8882, "lng": -4.7794 },
      { "lat": 37.8890, "lng": -4.7780 }
    ],
    "center": { "lat": 37.8886, "lng": -4.7787 }
  }
]
```

#### `POST /api/app/plots-crops/projects`
- **Servicio / Enum:** `ApiServices.maps`
- **Cubit / Consumidor:** `MasterCubit.getMaps()`
- **Request Body (JSON):**
```json
{
  "campaigns": ["camp_2026"],
  "layer": "RECINTO",
  "crops": ["Olivo", "Almendro"],
  "subCrops": ["Picual", "Arbequina"]
}
```
- **Response Body (JSON):**
```json
{
  "poligons": [
    {
      "id": "pol_101",
      "name": "Recinto 4B",
      "crop": "Olivo",
      "subCrop": "Picual",
      "points": [{ "lat": 37.8882, "lng": -4.7794 }],
      "center": { "lat": 37.8886, "lng": -4.7787 }
    }
  ],
  "points": [
    {
      "id": "pnt_1",
      "lat": 37.8886,
      "lng": -4.7787,
      "title": "Cabezal de Riego 1",
      "description": "Sector A"
    }
  ]
}
```

#### `GET /api/app/list/positions`
- **Servicio / Enum:** `ApiServices.positions`
- **Cubit / Consumidor:** `MasterCubit.getPositions()`
- **Response Body (JSON):** `List<SimpleData>`
```json
[
  { "id": "pos_1", "name": "Tractorista" },
  { "id": "pos_2", "name": "Podador" },
  { "id": "pos_3", "name": "Regador" }
]
```

#### `GET /api/app/list/type-contracts`
- **Servicio / Enum:** `ApiServices.contractTypes`
- **Cubit / Consumidor:** `MasterCubit.getContractTypes()`
- **Response Body (JSON):** `List<TypeContract>`
```json
[
  { "id": "tc_1", "name": "Indefinido Fijo Discontinuo", "code": "300" },
  { "id": "tc_2", "name": "Temporal Eventual", "code": "401" }
]
```

#### `GET /api/app/list/societies/{projectId}`
- **Servicio / Enum:** `ApiServices.societies`
- **Path Params:** `{0}` = `projectId`
- **Cubit / Consumidor:** `MasterCubit.getSocieties()`
- **Response Body (JSON):** `List<SimpleData>`
```json
[
  { "id": "soc_1", "name": "Agrogenil S.L." },
  { "id": "soc_2", "name": "Explotaciones Genil S.A." }
]
```

#### `GET /api/app/list/providers/{campaignId}`
- **Servicio / Enum:** `ApiServices.getProviders`
- **Path Params:** `{0}` = `campaignId`
- **Cubit / Consumidor:** `MasterCubit.getProviders()`
- **Response Body (JSON):** `List<SimpleData>`
```json
[
  { "id": "prov_1", "name": "Empresa ETT Agrícola Sur" },
  { "id": "prov_2", "name": "Servicios Mecanizados Genil" }
]
```

#### `GET /api/app/diario-trabajador/activos/{campaignId}/{tipo}`
- **Servicio / Enum:** `ApiServices.actives` (Cacheable 1h)
- **Path Params:** `{0}` = `campaignId`, `{1}` = `"APERO"` | `"VEHICULO"` | `"ALL"`
- **Cubit / Consumidor:** `MasterCubit.getActives()`
- **Response Body (JSON):**
```json
{
  "data": [
    {
      "id": "act_10",
      "name": "Tractor John Deere 6120M",
      "type": "VEHICULO",
      "licensePlate": "1234-XYZ",
      "code": "TR-01"
    },
    {
      "id": "act_20",
      "name": "Atomizador Fede 3000L",
      "type": "APERO",
      "licensePlate": "E-5678-ABC",
      "code": "AT-02"
    }
  ]
}
```

#### `GET /api/app/diario-trabajador/campana-tarea-tipos/{campaignId}`
- **Servicio / Enum:** `ApiServices.taskTyes`
- **Path Params:** `{0}` = `campaignId`
- **Cubit / Consumidor:** `MasterCubit.getTaskTypes()`
- **Response Body (JSON):** `List<TaskType>`
```json
[
  {
    "id": "tt_1",
    "name": "Tratamiento Fitosanitario",
    "color": "#4CAF50",
    "icon": "spray"
  },
  {
    "id": "tt_2",
    "name": "Recolección",
    "color": "#FF9800",
    "icon": "harvest"
  }
]
```

#### `GET /api/app/diario-trabajador/tareas/{taskTypeId?}`
- **Servicio / Enum:** `ApiServices.taskDefinitions`
- **Path Params (Opcional):** `{0?}` = `taskTypeId`
- **Cubit / Consumidor:** `MasterCubit.getTaskDefinitions()`, `MasterCubit.setTaskType()`
- **Response Body (JSON):** `List<TaskDefinition>`
```json
[
  {
    "id": "tsk_01",
    "name": "Aplicación Herbicida Ruedo",
    "taskTypeId": "tt_1",
    "needs": ["VEHICLE", "IMPLEMENT", "PRODUCT", "PLOT"]
  },
  {
    "id": "tsk_02",
    "name": "Poda en Vaso",
    "taskTypeId": "tt_3",
    "needs": ["WORKER", "PLOT", "HOURS"]
  }
]
```

---

### 2.3. Módulo de Cuadrillas y Trabajadores (`MasterCubit` / `CrewsDiaryCubit`)

#### `GET /api/app/cuadrillas-trabajadores/by-campaign/{campaignId}`
- **Servicio / Enum:** `ApiServices.getWorkers` (Cacheable)
- **Path Params:** `{0}` = `campaignId`
- **Cubit / Consumidor:** `MasterCubit.getWorkerAll()`
- **Response Body (JSON):** `List<WorkerLittle>`
```json
[
  {
    "id": "wrk_100",
    "name": "Antonio",
    "surname": "García",
    "fullName": "Antonio García",
    "dni": "12345678Z",
    "phone": "600123456",
    "contractId": "cnt_55",
    "positionId": "pos_1",
    "positionName": "Tractorista",
    "files": [
      {
        "id": "fil_1",
        "url": "https://storage.laborebox.com/workers/wrk_100.jpg"
      }
    ]
  }
]
```

#### `GET /api/app/proyecto-cuadrillas/campaign/{campaignId}`
- **Servicio / Enum:** `ApiServices.getWorkerCrews`
- **Path Params:** `{0}` = `campaignId`
- **Cubit / Consumidor:** `MasterCubit.getWorkerCrews()`
- **Response Body (JSON):** `List<SimpleData>`
```json
[
  { "id": "crew_1", "name": "Cuadrilla 1 - Poda" },
  { "id": "crew_2", "name": "Cuadrilla 2 - Recolección" }
]
```

#### `POST /api/app/proyecto-cuadrillas`
- **Servicio / Enum:** `ApiServices.crewNew`
- **Cubit / Consumidor:** `MasterCubit.newCrew()`
- **Request Body (JSON):**
```json
{
  "name": "Cuadrilla Tratamientos Norte",
  "campaignId": "camp_2026",
  "manijeroId": "wrk_100",
  "code": "C-NORTE"
}
```
- **Response Body (JSON):**
```json
{
  "id": "crew_15",
  "name": "Cuadrilla Tratamientos Norte",
  "campaignId": "camp_2026",
  "manijeroId": "wrk_100",
  "code": "C-NORTE"
}
```

#### `POST /api/app/worker/new`
- **Servicio / Enum:** `ApiServices.newWorker`
- **Cubit / Consumidor:** `MasterCubit.newWorker()`
- **Request Body (JSON):**
```json
{
  "name": "Manuel",
  "surname": "López Ruiz",
  "dni": "87654321X",
  "phone": "611222333",
  "positionId": "pos_2",
  "contractTypeId": "tc_1",
  "societyId": "soc_1",
  "campaignId": "camp_2026",
  "files": ["fil_uploaded_temp_id"]
}
```
- **Response Body (JSON):**
```json
{
  "id": "wrk_101",
  "name": "Manuel",
  "surname": "López Ruiz",
  "dni": "87654321X"
}
```

#### `GET /api/app/cuadrillas-trabajadores/add-worker-to-crew/{crewDiaryId}/{workerId}`
- **Servicio / Enum:** `ApiServices.addWorkerToCrew`
- **Path Params:** `{0}` = `crewDiaryId`, `{1}` = `workerId`
- **Cubit / Consumidor:** `CrewsDiaryCubit.addWorkerToCrew()`
- **Response Body (JSON):**
```json
{
  "message": "Worker added successfully",
  "dailyCrewId": "dcrew_500",
  "workerId": "wrk_100"
}
```

---

### 2.4. Módulo de Diario de Cuadrillas (`CrewsDiaryCubit`)

#### `GET /api/app/diario-cuadrillas/campaign/{campaignId}/{YYYY-MM-DD}`
- **Servicio / Enum:** `ApiServices.getCrewsDiary`
- **Path Params:** `{0}` = `campaignId`, `{1}` = `date` (YYYY-MM-DD)
- **Cubit / Consumidor:** `CrewsDiaryCubit.loadWorkersDiary()`
- **Response Body (JSON):** `List<CrewDiaryToList>`
```json
[
  {
    "dailyCrewId": "dcrew_500",
    "crewId": "crew_1",
    "name": "Cuadrilla 1 - Poda",
    "code": "C-01",
    "manijeroId": "wrk_100",
    "date": "2026-10-08",
    "workerIds": ["wrk_100", "wrk_101", "wrk_102"],
    "status": "VALIDATED"
  }
]
```

#### `GET /api/app/diario-cuadrillas/calendar/{campaignId}/{YYYY-MM}`
- **Servicio / Enum:** `ApiServices.crewDiaryCalendar`
- **Path Params:** `{0}` = `campaignId`, `{1}` = `YYYY-MM`
- **Cubit / Consumidor:** `CrewsDiaryCubit.loadCalendar()`
- **Response Body (JSON):** `List<CrewDiaryCalendarItem>`
```json
[
  {
    "date": "2026-10-08",
    "crewsCount": 3,
    "workersCount": 24,
    "status": "VALIDATED"
  }
]
```

#### `POST /api/app/asignar-dia-cuadrilla/{YYYY-MM-DD}`
- **Servicio / Enum:** `ApiServices.setCrewtoDiary`
- **Path Params:** `{0}` = `date` (YYYY-MM-DD)
- **Cubit / Consumidor:** `CrewsDiaryCubit.setCrewToDiary()`
- **Request Body (JSON):**
```json
{
  "crews": ["crew_1", "crew_2"]
}
```
- **Response Body (JSON):** `List<CrewDiaryToList>`

#### `GET /api/app/daily-crews/show/{dailyCrewId}`
- **Servicio / Enum:** `ApiServices.getCrewDiary`
- **Path Params:** `{0}` = `dailyCrewId`
- **Cubit / Consumidor:** `CrewsDiaryCubit.loadDiary()`
- **Response Body (JSON):** `CrewDiary`
```json
{
  "crewDiaryId": "dcrew_500",
  "crewId": "crew_1",
  "date": "2026-10-08",
  "campaignId": "camp_2026",
  "taskTypeId": "tt_2",
  "status": "DRAFT",
  "workers": ["wrk_100", "wrk_101"],
  "workersEventuals": [
    {
      "id": "ev_1",
      "name": "Trabajador Eventual 1",
      "dni": "00000001A",
      "tasks": [
        { "taskTypeId": "tt_2", "hours": 6.5 }
      ]
    }
  ],
  "dailyCrewExternals": [
    {
      "id": "ext_1",
      "providerId": "prov_1",
      "providerName": "ETT Agrícola",
      "hours": 8.0,
      "workers": [
        {
          "id": "ext_w_1",
          "name": "Operario ETT 1",
          "tasks": [{ "taskTypeId": "tt_2", "hours": 8.0 }]
        }
      ],
      "file": { "id": "fil_doc_1", "url": "https://.../albaran.pdf" }
    }
  ],
  "dailyCrewServices": [
    {
      "id": "srv_1",
      "name": "Desbroce Mecánico",
      "providerId": "prov_2",
      "providerName": "Servicios Genil",
      "hours": 4.0,
      "cost": 250.0,
      "file": { "id": "fil_doc_2", "url": "https://.../factura.pdf" }
    }
  ],
  "parcels": [
    {
      "id": "pol_101",
      "name": "Parcela Norte 1",
      "hectares": 12.5,
      "trees": 1500,
      "isTrees": true,
      "trucks": 2,
      "trailers": 4
    }
  ]
}
```

#### `POST /api/app/daily-crews/add-service` y `POST /api/app/daily-crews/update-service/{id}`
- **Servicio / Enum:** `ApiServices.addExternalService`, `ApiServices.updateExternalService`
- **Cubit / Consumidor:** `CrewsDiaryCubit.setExternalService()`
- **Request Body (JSON):**
```json
{
  "dailyCrewId": "dcrew_500",
  "date": "2026-10-08",
  "name": "Camión Góndola",
  "providerId": "prov_2",
  "hours": 5.0,
  "cost": 300.0,
  "fileId": "fil_doc_2"
}
```

#### `POST /api/app/daily-crews/add-external` y `POST /api/app/daily-crews/update-external/{id}`
- **Servicio / Enum:** `ApiServices.addExternalWorker`, `ApiServices.updateExternalWorker`
- **Cubit / Consumidor:** `CrewsDiaryCubit.setExternalWorker()`, `CrewsDiaryCubit.updateExternalWorkerDocument()`
- **Request Body (JSON):**
```json
{
  "dailyCrewId": "dcrew_500",
  "date": "2026-10-08",
  "providerId": "prov_1",
  "hours": 8.0,
  "workers": [
    { "name": "Juan ETT", "dni": "11223344A", "hours": 8.0 }
  ],
  "files": ["fil_doc_1"],
  "oldFiles": ["fil_old_doc_0"]
}
```

#### `POST /api/app/daily-crews/update-eventuals/{crewDiaryId}`
- **Servicio / Enum:** `ApiServices.updateEventualWorkers`
- **Path Params:** `{0}` = `crewDiaryId`
- **Cubit / Consumidor:** `CrewsDiaryCubit.setDiaryEventualWorkerTask()`
- **Request Body (JSON):**
```json
{
  "id": "ev_1",
  "providerId": "EVENTUAL",
  "tasks": [
    { "taskTypeId": "tt_2", "hours": 7.0 }
  ]
}
```

#### `POST /api/app/daily-crews/add-global-task-type`
- **Servicio / Enum:** `ApiServices.addGlobalTaskDiary`
- **Cubit / Consumidor:** `CrewsDiaryCubit.setGlobalTask()`
- **Request Body (JSON):**
```json
{
  "crewDiaryId": "dcrew_500",
  "taskTypeId": "tt_2",
  "hours": 7.5
}
```
- **Response Body (JSON):** `List<CrewDiaryWorker>`

#### `POST /api/app/daily-crews/create-changes-details`
- **Servicio / Enum:** `ApiServices.crewDiaryCreateChangeDetails`
- **Cubit / Consumidor:** `CrewsDiaryCubit.saveCrewDiary()`
- **Request Body (JSON):**
```json
{
  "dailyCrewId": "dcrew_500",
  "status": "VALIDATED",
  "parcels": [
    {
      "id": "pol_101",
      "hectares": 12.5,
      "trees": 1500,
      "isTrees": true,
      "trucks": 2,
      "trailers": 4
    }
  ]
}
```

---

### 2.5. Módulo de Diario de Tareas / Tareas Individuales (`TasksCubit`)

#### `POST /api/app/diario-trabajador/calendar`
- **Servicio / Enum:** `ApiServices.calendarTask` (Cacheable)
- **Cubit / Consumidor:** `TasksCubit.loadCalendar()`, `TasksCubit.loadDay()`
- **Request Body (JSON):**
```json
{
  "projectCampainId": "camp_2026",
  "year": "2026",
  "month": "10",
  "day": "08"
}
```
*(Si `day` no se envía, devuelve todos los días del mes)*
- **Response Body (JSON):** `List<TaskCalendarItem>`
```json
[
  {
    "date": "2026-10-08",
    "tasks": [
      {
        "id": "task_inst_901",
        "workerId": "wrk_100",
        "taskTypeId": "tt_1",
        "taskName": "Tratamiento Fitosanitario",
        "status": "PROCESSED",
        "hours": 4.5
      }
    ]
  }
]
```

#### `GET /api/app/diario-trabajador/{taskId}`
- **Servicio / Enum:** `ApiServices.tastGet`
- **Path Params:** `{0}` = `taskId`
- **Cubit / Consumidor:** `TasksCubit.getTask()`
- **Response Body (JSON):** `TaskCompleted`
```json
{
  "id": "task_inst_901",
  "groupField": "grp_abc_123",
  "projectCampainId": "camp_2026",
  "workerId": "wrk_100",
  "countryId": 199,
  "date": "2026-10-08",
  "status": "DRAFT",
  "taskTypeId": "tt_1",
  "parcelId": "pol_101",
  "vehicleId": "act_10",
  "implementId": "act_20",
  "fuel": "50",
  "time": {
    "hours": 4,
    "minutes": 30,
    "restMinutes": 15
  },
  "treatmentAply": {
    "tanks": 2,
    "litersPerTank": 1500,
    "totalLiters": 3000,
    "recipeId": "rec_05",
    "ingredients": [
      { "productId": "prod_1", "quantity": 10.5, "unit": "L" }
    ]
  },
  "fillingTasks": [
    {
      "plot": "pol_101",
      "trees": 500,
      "kg": 2500,
      "percentage": 100
    }
  ]
}
```

#### `POST /api/app/worker-task/{groupField?}`
- **Servicio / Enum:** `ApiServices.taskUpdate` (Marcado como **Sincronizable Offline**)
- **Path Params (Opcional):** `{0?}` = `groupField` (si se actualiza un grupo de parcelas/subtareas)
- **Cubit / Consumidor:** `TasksCubit.saveTask()`
- **Request Body (JSON):**
```json
{
  "projectCampainId": "camp_2026",
  "workerId": "wrk_100",
  "countryId": 199,
  "date": "2026-10-08",
  "status": "DRAFT",
  "taskTypeId": "tt_1",
  "parcelId": "pol_101",
  "vehicleId": "act_10",
  "implementId": "act_20",
  "fuel": "50",
  "time": {
    "hours": 4,
    "minutes": 30,
    "restMinutes": 15
  },
  "treatmentAply": {
    "tanks": 2,
    "litersPerTank": 1500,
    "totalLiters": 3000,
    "recipeId": "rec_05"
  },
  "fillingTask": [
    {
      "plot": "pol_101",
      "trees": 500,
      "kg": 2500,
      "percentage": 100
    }
  ]
}
```
- **Response Body (JSON):**
```json
{
  "id": "task_inst_901",
  "groupField": "grp_abc_123",
  "message": "Task saved successfully"
}
```

#### `POST /api/app/diario-trabajador/change-status`
- **Servicio / Enum:** `ApiServices.taskChangeStatus`
- **Cubit / Consumidor:** `TasksCubit.changeState()`
- **Request Body (JSON):**
```json
{
  "dailyWorkerId": "task_inst_901",
  "status": "VALIDATED"
}
```
- **Response Body (JSON):** `true` o `{"message": "Status updated"}`

---

### 2.6. Módulo de Almacenes y Stock (`WarehousesServices`)

#### `GET /api/app/warehouses/{campaignId}`
- **Servicio / Enum:** `ApiServices.getWarehouses` / `Routing.PROJECT_WAREHOUSES_GET`
- **Path Params:** `{0}` = `campaignId`
- **Consumidor:** `WarehousesServices.getProjectWarehousesList()`
- **Response Body (JSON):** `List<Warehouse>`
```json
[
  {
    "id": 1,
    "name": "Almacén Central Finca San Isidro",
    "stock": 1450.0,
    "location": "Nave Principal"
  }
]
```

#### `GET /api/app/warehouse/all-products/{warehouseId}`
- **Servicio / Enum:** `ApiServices.getWarehouseProductsList` / `Routing.WAREHOUSES_PRODUCTS_GET`
- **Path Params:** `{0}` = `warehouseId`
- **Consumidor:** `WarehousesServices.getWarehouseProductsList()`
- **Response Body (JSON):** `List<Product>`
```json
[
  {
    "id": "prod_1",
    "name": "Glifosato 36%",
    "family_product_id": "cat_herb",
    "type_size": "Garrafa 20 L",
    "stock": 120.0
  }
]
```

#### `GET /api/app/warehouse/product-categories`
- **Servicio / Enum:** `ApiServices.getProductCategories`
- **Consumidor:** `WarehousesServices.getProductsCategoriesList()`
- **Response Body (JSON):** `List<ProductCategory>`
```json
[
  { "id": "cat_herb", "name": "Herbicidas" },
  { "id": "cat_fert", "name": "Fertilizantes" }
]
```

#### `POST /api/app/warehouse/create-product` (Legacy)
- **Servicio / Enum:** `Routing.WAREHOUSES_CREATE_PRODUCT_POST`
- **Consumidor:** `WarehousesServices.createWarehouseProduct()`
- **Form Params (x-www-form-urlencoded):**
```
almacen_id=1&nombre=Cobre+Nordox&familia_producto_id=cat_fung&cantidad=50&tipo_medida=Saco+25+Kg
```

---

### 2.7. Módulo de Recetas y Tratamientos (`RecipeServices`)

#### `GET /api/app/recipes/products?search={query}`
- **Servicio / Enum:** `Routing.RECIPES_GET_PRODUCTS`
- **QueryString:** `search=Cobre`
- **Consumidor:** `RecipeServices.getProducts()`
- **Response Body (JSON):** `List<Product>`

#### `POST /api/app/recipes` (Crear Receta)
- **Servicio / Enum:** `Routing.RECIPES_RECIPE`
- **Consumidor:** `RecipeServices.postRecipe()`
- **Form Params (x-www-form-urlencoded):**
```
name=Tratamiento+Otoño+Olivo&favorite=1&products[0][id]=prod_1&products[0][qty]=2.5&products[1][id]=prod_2&products[1][qty]=1.0
```
- **Response Body (JSON):**
```json
{
  "message": "Recipe saved successfully",
  "data": {
    "id": "rec_05",
    "name": "Tratamiento Otoño Olivo",
    "favorite": 1
  }
}
```

#### `GET /api/app/recipes` y `GET /api/app/recipe/{id}`
- **Servicio / Enum:** `Routing.RECIPES_RECIPE`, `Routing.RECIPES_GET_RECIPE`
- **Consumidor:** `RecipeServices.getRecipes()`, `RecipeServices.getRecipe()`
- **Response Body (JSON):** `List<Recipe>` / `Recipe`

#### `POST /api/app/recipe-submitted` (Aplicación / Orden de Tratamiento)
- **Servicio / Enum:** `Routing.RECIPES_SUBMIT`
- **Consumidor:** `RecipeServices.submitRecipe()`
- **Form Params:**
```
recipe_id=rec_05&proyect_id=proj_1&campaign_id=camp_2026&crop_plots=pol_101,pol_102&date_from=2026-10-10&date_to=2026-10-15&closed=0
```
- **Response Body (JSON):**
```json
{
  "message": "Recipe Submitted saved successfully",
  "data": {
    "id": "treat_99",
    "recipe_id": "rec_05",
    "date_from": "2026-10-10"
  }
}
```

---

### 2.8. Módulo de Tickets e Incidencias (`TicketServices`, `TicketCommentServices`, `TicketFilesServices`)

#### `GET /api/app/tickets/selector/estados`
- **Servicio / Enum:** `Routing.TICKET_STATUS_GET_ALL`
- **Consumidor:** `TicketServices.getTicketStatesList()`
- **Response Body (JSON):** `[ { "id": "1", "nombre": "Abierto" }, { "id": "2", "nombre": "En Proceso" }, { "id": "3", "nombre": "Cerrado" } ]`

#### `GET /api/app/tickets/selector/ticket-tipos/{country_id}`
- **Servicio / Enum:** `Routing.TICKET_TYPES_GET_ALL`
- **Path Params:** `{countrie_id}`
- **Consumidor:** `TicketServices.getTicketTypesList()`
- **Response Body (JSON):** `List<TicketType>`

#### `GET /api/app/tickets` y `GET /api/app/tickets/{id}`
- **Servicio / Enum:** `Routing.TICKETS_GET_ALL`, `Routing.TICKETS_GET`
- **Consumidor:** `TicketServices.getTicketList()`, `TicketServices.getTicket()`

#### `POST /api/app/tickets` y `PUT /api/app/tickets/{id}`
- **Servicio / Enum:** `Routing.TICKETS_POST`, `Routing.TICKETS_PUT`
- **Consumidor:** `TicketServices.postTicket()`, `TicketServices.updateTicket()`
- **Form Params:** `proyecto_id`, `ticket_tipo_id`, `asunto`, `descripcion`, `latitud`, `longitud`, `estado`.

#### `GET /api/app/tickets_comments?search={ticketId}` y `POST /api/app/tickets_comments`
- **Servicio / Enum:** `Routing.TICKET_COMMENT_GET_ALL`, `Routing.TICKETS_COMMENTS_POST`
- **Consumidor:** `TicketCommentServices.getTicketCommentList()`, `TicketCommentServices.postTicketComment()`
- **Form Params:** `ticket_id`, `user_id`, `comentario`, `comentario_res_id`.

#### `GET /api/app/ticket-files/{ticket_id}` y `POST /api/app/ticket-files` (Multipart)
- **Servicio / Enum:** `Routing.TICKETS_FILES_GET_ALL`, `Routing.TICKETS_FILES_POST`
- **Consumidor:** `TicketFilesServices.getAll()`, `TicketFilesServices.post()`
- **Multipart Data:** `ticket_id`, `descripcion`, `image` (Binary File).

---

### 2.9. Módulo de Archivos e Inteligencia Artificial / Reconocimiento Facial

#### `POST /api/app/upload-file` (Multipart)
- **Servicio / Enum:** `ApiServices.uploadFile`
- **Request:** `file` (Multipart file)
- **Response Body (JSON):** `{ "id": "fil_9999" }`

#### `GET /api/app/remove-file/{fileId}`
- **Servicio / Enum:** `ApiServices.deleteFile`

#### `GET /api/app/ia`
- **Servicio / Enum:** `ApiServices.iaData`
- **Response Body (JSON):**
```json
{
  "modelVersion": "1.2.0",
  "modelUrl": "https://.../my_little_model.tflite",
  "checksum": "sha256_hash_here"
}
```

#### `GET /api/app/reconocimiento/{projectId}`
- **Servicio / Enum:** `Routing.FACIAL_RECOGNITION`
- **Consumidor:** `RecognitionServices.getDataOfAProject()`, `MlLogic`
- **Response Body (JSON):** Información biométrica / embeddings de trabajadores para reconocimiento facial offline.

---

## 3. Matriz de Conexión de Endpoints con Cubits y Estados

```mermaid
graph TD
    subgraph GlobalCubit
        A1[login] --> E_AUTH1["/api/login"]
        A2[recovery] --> E_AUTH2["/api/user"]
        A3[changePassword] --> E_AUTH3["/api/user/changepassword"]
        A4[Connectivity Listener] --> E_SYNC["Control Offline/Sync"]
    end

    subgraph MasterCubit
        M1[loadInit] --> M_MAPS["/plots-crops/projects"]
        M1 --> M_ACT["/diario-trabajador/activos/{c}/ALL"]
        M1 --> M_PROJ["/proyectos/{0}"]
        M1 --> M_TT["/diario-trabajador/campana-tarea-tipos/{c}"]
        M1 --> M_TD["/diario-trabajador/tareas/{0}"]
        M1 --> M_CREWS["/proyecto-cuadrillas/campaign/{c}"]
        M1 --> M_WRK["/cuadrillas-trabajadores/by-campaign/{c}"]
        M1 --> M_POS["/list/positions"]
        M1 --> M_TC["/list/type-contracts"]
        M1 --> M_SOC["/list/societies/{p}"]
        M1 --> M_PROV["/list/providers/{c}"]
        M_WRK --> WRK_IMG["Descarga Local de Fotos de Trabajadores"]
    end

    subgraph TasksCubit
        T1[loadCalendar / loadDay] --> T_CAL["POST /diario-trabajador/calendar"]
        T2[getTask] --> T_GET["GET /diario-trabajador/{id}"]
        T3[saveTask] --> T_POST["POST /worker-task/{groupField}"]
        T4[changeState] --> T_STATUS["POST /diario-trabajador/change-status"]
    end

    subgraph CrewsDiaryCubit
        C1[loadWorkersDiary] --> C_LIST["GET /diario-cuadrillas/campaign/{c}/{d}"]
        C2[loadCalendar] --> C_CAL["GET /diario-cuadrillas/calendar/{c}/{ym}"]
        C3[setCrewToDiary] --> C_SET["POST /asignar-dia-cuadrilla/{d}"]
        C4[loadDiary] --> C_SHOW["GET /daily-crews/show/{id}"]
        C5[addWorkerToCrew] --> C_ADDW["GET /cuadrillas-trabajadores/add-worker-to-crew/{c}/{w}"]
        C6[setExternalService] --> C_SRV["POST /daily-crews/add-service | update-service"]
        C7[setExternalWorker] --> C_EXTW["POST /daily-crews/add-external | update-external"]
        C8[setDiaryEventualWorkerTask] --> C_EV["POST /daily-crews/update-eventuals/{id}"]
        C9[setGlobalTask] --> C_GT["POST /daily-crews/add-global-task-type"]
        C10[saveCrewDiary] --> C_SAVE["POST /daily-crews/create-changes-details"]
    end
```

---

## 4. Estado Actual del Modo Desconectado (Offline)

### 4.1. Mecanismo Actual en `HttpService`
- **Almacenamiento Local:** Se utiliza **Hive** (`SharedService.box`).
- **Lectura en Caché (`ApiOptions.onlyOne` / `ApiOptions.save`):**
  - Si no hay red (`!SharedService.global.state.hasNet`), intenta leer de Hive mediante la clave:
    ```dart
    String index = req.service.value.toString() + req.method.value.toString() + req.params.join("-");
    ```
  - Si hay red pero `onlyOne: true`, comprueba `expired` (1 hora por defecto) antes de hacer la petición HTTP.
- **Escritura Offline (`ApiOptions.sync: true`):**
  - Solo está marcado para `ApiServices.taskUpdate`.
  - Cuando no hay conexión, se añade el `req.toMap()` en una lista en Hive bajo la clave del servicio (`req.service.name`).
  - **Problema actual identificado:** `GlobalCubit.ctrolNetChange()` tiene un `// TODO` vacío; **no existe actualmente el proceso de sincronización en background que vacíe la cola de Hive contra el backend al recuperar la red**.

### 4.2. Almacenamiento Local de Imágenes y Biometría
- `MasterCubit.checkImages()` descarga las fotos de los trabajadores al almacenamiento local:
  ```dart
  Directory workerImageDir = Directory("${SharedService.localPath}/workers_images/");
  ```
- `MlLogic` utiliza esas imágenes locales para el reconocimiento facial offline con `faceMatchBatchWithMlKit` o TFLite.

---

## 5. Puntos Críticos y Diagnóstico para la Refactorización del Backend

1. **Dualidad de Capas HTTP:**
   - Debe unificarse la capa `BaseHttpServices` (legacy) dentro de `HttpService` / `RequestInfo`, eliminando `Routing.dart` y los parámetros `x-www-form-urlencoded`.
2. **Inconsistencias en Formatos de Nombres de Campos (CamelCase vs Snake_case):**
   - Endpoints modernos usan camelCase (`projectCampainId`, `taskTypeId`, `dailyCrewId`, `fillingTasks`).
   - Endpoints legacy usan snake_case (`proyecto_id`, `trabajador_contrato_id`, `tarea_tipo_id`, `activo_apero_id`).
   - El nuevo backend debe estandarizar los DTOs en un único formato consistente.
3. **Estrategia Desconectada Incompleta:**
   - La cola de mutaciones offline (`persistSyncLocal`) almacena la petición HTTP completa (`RequestInfo`), pero carece de:
     - Generación de UUIDs / IDs temporales en el cliente para entidades creadas offline.
     - Gestor de resolución de conflictos (timestamp / last-write-wins).
     - Worker o cola resiliente que procese los reintentos al reconectar (`ctrolNetChange`).
4. **Respuestas HTTP heterogéneas:**
   - Algunas llamadas devuelven directamente un `Array` o `Object`, mientras que otras devuelven `{ "data": ... }` o `{ "message": ..., "data": ... }`. Se requiere un envelope estándar unificado.
