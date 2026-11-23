# Cruce Exhaustivo: Backend 2026 (Swagger) vs agrogenil-app

**Fecha de Análisis:** 8 de Octubre de 2026  
**Fuentes Analizadas:**  
- Especificación OpenAPI Backend 2026: [`documentation/swagger_es.yml`](file:///d:/program/node/laborebox/documentation/swagger_es.yml) (10.105 líneas).  
- Catálogo de Endpoints y DTOs esperados por la App: [`documentation/refactorización/situacion_actual.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/situacion_actual.md).

---

## 1. Resumen Ejecutivo del Cruce

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                 BALANCE DE INTEGRACIÓN: BACKEND 2026 vs APP                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. Endpoints Existentes en Backend 2026 (Requieren Adaptación DTO) │ 12 (32%)│
│ 2. Endpoints Faltantes en Backend 2026 (Deben Implementarse)        │ 26 (68%)│
│─────────────────────────────────────────────────────────────────────┴─────────┤
│ TOTAL ENDPOINTS OPERATIVOS EN LA APP                                │ 38 (100%)│
└─────────────────────────────────────────────────────────────────────────────┘
```

> [!WARNING]
> **Diagnóstico Principal:**  
> El nuevo Backend 2026 ha completado la capa de **Gestión Maestra (Sujetos, Entidades, Fincas, Sigpac, Cultivos, Activos, Contratos, Tarifas y Seguridad)**, pero **AÚN NO HA IMPLEMENTADO los módulos operativos de campo de la App**:
> 1. Diario de Cuadrillas y Asistencia (`CrewsDiaryCubit`).
> 2. Diario de Tareas e Imputación de Jornadas (`TasksCubit`).
> 3. Almacenes y Stock (`WarehousesServices`).
> 4. Recetas y Órdenes de Tratamiento (`RecipeServices`).
> 5. Incidencias y Tickets de campo (`TicketServices`).
> 6. Embeddings de Reconocimiento Facial e IA.

---

## 2. Endpoints Existentes en Backend 2026: Análisis de Diferencias y DTOs

A continuación se detalla cada endpoint que ya existe en el nuevo backend, analizando el cambio de URL, método, discrepancias de formato (Envelope, snake_case vs camelCase) y diferencias en los payloads de Request/Response.

---

### 2.1. Autenticación y Login

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Endpoint** | `POST /api/login` (o `/api/app/login`) | `POST /api/auth/login` |
| **Cabeceras** | `Content-Type: application/json` | `Content-Type: application/json` (Sin Bearer ni LANG) |
| **Request Payload** | `{"email": "...", "password": "..."}` | `{"email": "...", "password": "..."}` |
| **Response Payload** | Devuelve objeto plano con datos de usuario y token | Devuelve **Envelope Estándar** con `access_token` + `refresh_token` |

#### Comparativa de JSONs de Respuesta (Login):
*JSON Esperado por la App actual:*
```json
{
  "token": "eyJhbGciOi...",
  "id": "usr_123",
  "name": "Juan",
  "surname": "Pérez",
  "email": "juan@ejemplo.com",
  "projectId": "proj_1",
  "campainId": "camp_2026",
  "workerId": "wrk_100",
  "userType": ["ENCARGADO"]
}
```

*JSON que devuelve Backend 2026 (`#/components/schemas/LoginResponse`):*
```json
{
  "error": false,
  "message": "LOGIN_SUCCESSFUL",
  "data": {
    "access_token": "eyJhbGciOi...",
    "refresh_token": "64_char_random_string...",
    "expires_in": 3600,
    "user": {
      "id": 1,
      "name": "Juan",
      "surname": "Pérez",
      "email": "juan@ejemplo.com",
      "role": {
        "id": 2,
        "name": "MANAGER",
        "role_type": "MANAGER"
      },
      "projects": [
        { "id": 5, "name": "Finca San Isidro" }
      ]
    }
  }
}
```

**Diferencias Críticas en Login:**
1. **Tokens**: Backend 2026 introduce tokens duales (`access_token` y `refresh_token`). La app debe implementar un interceptor de refresco automático contra `POST /api/auth/refresh-token`.
2. **Estructura de Roles**: La app lee `userType: List<UserType>` en la raíz; Backend 2026 devuelve un objeto anidado `role: { role_type: "MANAGER" }`.
3. **Identificador de Campaña y Operario**: Backend 2026 no asocia directamente `workerId` o `campainId` en el login del usuario; se derivan de los proyectos/contratos del sujeto.

---

### 2.2. Recuperación y Cambio de Contraseña

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Petición Reset** | `POST /api/user` (`{"email": "..."}`) | `POST /api/auth/forgot-password` (`{"email": "..."}`) |
| **Verificación** | No existía (enlace directo) | `POST /api/auth/verify-code` (`{"email": "...", "code": "12345678"}`) |
| **Cambio Contraseña** | `POST /api/user/changepassword` (`{"token": "...", "password": "..."}`) | `POST /api/auth/reset-password` (`{"email": "...", "code": "...", "new_password": "..."}`) |

---

### 2.3. Proyectos y Fincas

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Listar Proyectos** | `GET /api/app/proyectos/true` | `POST /api/projects/list` (paginado) o `GET /api/projects/{id}` |
| **Filtro** | Sin filtros estructurados | `ListRequest`: `{"search": "...", "page": 1, "per_page": 50}` |

*Diferencia DTO:*
- Backend 2026 devuelve en `data` una colección de `ProjectDto` con: `id`, `name`, `code`, `is_active`, `administrative_entity_id`, `farms_count`, `created_at`.
- La app actual esperaba: `{"id": "...", "name": "...", "societyId": "...", "campainId": "..."}` en camelCase.

---

### 2.4. Campañas del Proyecto

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Listar Campañas** | `GET /api/app/project/campain/{projectId}` | `GET /api/projects/{projectId}/campaigns/simple-list` |
| **Detalle/Paginado** | N/A | `POST /api/projects/{projectId}/campaigns/list` |

*Diferencia DTO:*
- Backend 2026 devuelve `[ { "id": 1, "name": "Campaña 2025/2026", "is_active": true, "start_date": "2025-09-01", "end_date": "2026-08-31" } ]`.
- La app actual mapeaba a `CampainLittle(id, name)`. Compatible mediante adaptación de envelope.

---

### 2.5. Parcelas, Recintos y Capas de Cultivo

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Parcelas de Cultivo** | `GET /api/app/plots-crops/{campaignId}` | `GET /api/campaigns/{campaignId}/crop-parcels` |
| **Recintos SIGPAC** | `POST /api/app/plots-crops/projects` | `GET /api/campaigns/{campaignId}/sigpac-plots` |
| **Sectores de Riego** | N/A | `GET /api/campaigns/{campaignId}/irrigation-parcels` |

*Diferencia DTO:*
- Backend 2026 estructura las parcelas por campaña con atributos agrícolas completos: `crop_type_id`, `crop_variety_id`, `surface_ha`, `tree_count`, `frame_width`, `frame_length`, `irrigation_type`, `sigpac_data: { province, municipality, aggregate, zone, polygon, plot, enclosure }`.
- La app actual mapeaba directamente puntos de coordenadas a `Poligon` (`points: [{lat, lng}]`). **En Backend 2026 los polígonos GeoJSON deben resolverse desde la geometría SIGPAC.**

---

### 2.6. Activos (Vehículos y Aperos)

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Activos del Proyecto** | `GET /api/app/diario-trabajador/activos/{campId}/{tipo}` | `POST /api/projects/{projectId}/assets/list` o `GET /api/projects/{projectId}/assets/available-assets` |
| **Catálogo General** | N/A | `GET /api/assets/simple-list` |

*Diferencia DTO:*
- Backend 2026 devuelve `AssetDto` con: `id`, `name`, `internal_code`, `license_plate`, `asset_type` (`VEHICLE`, `IMPLEMENT`, `TOOL`), `brand`, `model`, `fuel_type`, `status`.
- La app esperaba: `Active(id, name, type, licensePlate, code)`. Compatible mapeando `snake_case` a `camelCase`.

---

### 2.7. Puestos de Trabajo (Job Positions) y Tipos de Contrato

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Puestos de Trabajo** | `GET /api/app/list/positions` | `GET /api/job-positions/simple-list` |
| **Contratos** | `GET /api/app/list/type-contracts` | `GET /api/contracts/simple-list` |

*Diferencia DTO:*
- Backend 2026 devuelve `[ { "id": 1, "name": "Tractorista", "code": "TRAC", "regime": "AGRICULTURAL" } ]` dentro de `data`.
- Mapeo directo y 100% compatible adaptando el envelope.

---

### 2.8. Proveedores del Proyecto y Tarifas

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Proveedores** | `GET /api/app/list/providers/{campaignId}` | `POST /api/projects/{projectId}/providers/list` |
| **Tarifas Pactadas** | N/A en app actual | `GET /api/projects/{projectId}/providers/{providerId}/rates` |

---

### 2.9. Tipos de Tarea y Tareas

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Tipos de Tarea** | `GET /api/app/diario-trabajador/campana-tarea-tipos/{campId}` | `GET /api/task-types/simple-list` |
| **Tareas del Proyecto** | `GET /api/app/diario-trabajador/tareas/{taskTypeId?}` | `GET /api/tasks/simple-list/project/{projectId}/{taskTypeId?}` |

*Diferencia DTO:*
- Backend 2026 devuelve `TaskDto` con: `id`, `name`, `code`, `task_type_id`, `cost_units` (`["HOUR", "KG", "HA", "TREE"]`), `requires_vehicle`, `requires_implement`, `requires_product`.
- La app esperaba: `TaskDefinition(id, name, taskTypeId, needs: ["VEHICLE", ...])`. Compatible.

---

### 2.10. Subida y Eliminación de Archivos

| Concepto | App Móvil Actual | Backend 2026 (Swagger) |
| :--- | :--- | :--- |
| **Subir Archivo** | `POST /api/app/upload-file` (multipart) | `POST /api/files/upload` (multipart) |
| **Eliminar Archivo** | `GET /api/app/remove-file/{id}` | `DELETE /api/files/{id}` |

*Diferencia DTO:*
- Backend 2026 requiere en `POST /api/files/upload`:
  - `file`: Archivo binario.
  - `owner_type`: Enum (`user`, `project`, `crew`, `incident`, `asset`, `subject`).
  - `owner_id`: ID de la entidad relacionada.
  - `custom_type`: Enum (`PHOTO`, `AVATAR`, `CONTRACT_WORKER`, `DOCUMENT`).
- La app antigua solo enviaba el archivo binario plano sin tipificación de dueño.

---

## 3. Endpoints FALTANTES en Backend 2026 (Pendientes de Implementación)

Los siguientes 26 endpoints **no existen en la especificación OpenAPI de Backend 2026** y son imprescindibles para que la app móvil funcione:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                 ENDPOINTS FALTANTES EN BACKEND 2026                         │
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. MÓDULO DIARIO DE CUADRILLAS Y ASISTENCIA (11 endpoints)                  │
│    • GET  /api/crew-diaries/campaign/{campaignId}/{date}                    │
│    • GET  /api/crew-diaries/calendar/{campaignId}/{yearMonth}               │
│    • POST /api/crew-diaries/assign-date                                     │
│    • GET  /api/crew-diaries/{id}                                            │
│    • POST /api/crew-diaries/{id}/services (Servicios de terceros)           │
│    • POST /api/crew-diaries/{id}/external-workers (Personal ETT)            │
│    • POST /api/crew-diaries/{id}/eventual-workers (Partes eventuales)       │
│    • POST /api/crew-diaries/{id}/global-task (Asignación masiva)            │
│    • POST /api/crew-diaries/{id}/save (Cierre y validación de parte)        │
│    • GET  /api/crews/campaign/{campaignId}/workers (Trabajadores con foto)  │
│    • POST /api/workers/quick-create (Alta rápida operario)                  │
│                                                                             │
│ 2. MÓDULO DIARIO DE TRABAJO E IMPUTACIÓN DE TAREAS (5 endpoints)            │
│    • POST /api/worker-diaries/calendar (Calendario tareas imputadas)        │
│    • GET  /api/worker-diaries/{taskId}                                      │
│    • POST /api/worker-diaries/save (Crear/Actualizar tarea imputada)        │
│    • POST /api/worker-diaries/change-status (Validar parte)                 │
│    • POST /api/worker-diaries/harvest-subtasks (Flujo 104 - Descargas)      │
│                                                                             │
│ 3. MÓDULO DE ALMACENES Y EXISTENCIAS (3 endpoints)                          │
│    • GET  /api/warehouses/campaign/{campaignId}                             │
│    • GET  /api/warehouses/{id}/products (Stock disponible)                  │
│    • POST /api/warehouses/{id}/adjust-stock (Ajuste/Albarán entrada)        │
│                                                                             │
│ 4. MÓDULO DE RECETAS Y TRATAMIENTOS FITOSANITARIOS (3 endpoints)            │
│    • GET  /api/recipes/products (Catálogo de materias activas)              │
│    • POST /api/recipes (Crear receta/caldo fitosanitario)                   │
│    • POST /api/recipes/submit (Orden de tratamiento sobre parcelas)         │
│                                                                             │
│ 5. MÓDULO DE INCIDENCIAS Y TICKETS (3 endpoints)                            │
│    • GET  /api/incidents (Listado con filtros y geolocalización)            │
│    • POST /api/incidents (Creación con fotos y coordenadas GPS)             │
│    • POST /api/incidents/{id}/comments (Historial de comentarios)           │
│                                                                             │
│ 6. MÓDULO DE INTELIGENCIA ARTIFICIAL Y BIOMETRÍA (1 endpoint)               │
│    • GET  /api/biometrics/model-and-embeddings/{projectId}                  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Matriz Comparativa de Cambios de URL y Métodos

| Funcionalidad | URL Antigua (App Actual) | Método Antiguo | URL Nueva (Backend 2026) | Método Nuevo | Estado Backend 2026 |
| :--- | :--- | :---: | :--- | :---: | :---: |
| **Login** | `/api/login` | POST | `/api/auth/login` | POST | ✅ Existente |
| **Refresco Token** | N/A (no existía) | — | `/api/auth/refresh-token` | POST | ✅ Existente |
| **Olvido Password** | `/api/user` | POST | `/api/auth/forgot-password` | POST | ✅ Existente |
| **Reset Password** | `/api/user/changepassword` | POST | `/api/auth/reset-password` | POST | ✅ Existente |
| **Listar Proyectos** | `/api/app/proyectos/true` | GET | `/api/projects/list` | POST | ✅ Existente |
| **Campañas Proyecto**| `/api/app/project/campain/{id}` | GET | `/api/projects/{id}/campaigns/simple-list` | GET | ✅ Existente |
| **Parcelas Cultivo** | `/api/app/plots-crops/{id}` | GET | `/api/campaigns/{id}/crop-parcels` | GET | ✅ Existente |
| **Recintos SIGPAC**  | `/api/app/plots-crops/projects`| POST | `/api/campaigns/{id}/sigpac-plots` | GET | ✅ Existente |
| **Activos / Aperos** | `/api/app/diario-trabajador/activos/{c}/{t}` | GET | `/api/projects/{id}/assets/list` | POST | ✅ Existente |
| **Puestos Trabajo**  | `/api/app/list/positions` | GET | `/api/job-positions/simple-list` | GET | ✅ Existente |
| **Tipos Contrato**   | `/api/app/list/type-contracts` | GET | `/api/contracts/simple-list` | GET | ✅ Existente |
| **Tipos Tarea**      | `/api/app/diario-trabajador/campana-tarea-tipos/{c}` | GET | `/api/task-types/simple-list` | GET | ✅ Existente |
| **Definición Tareas**| `/api/app/diario-trabajador/tareas/{t?}` | GET | `/api/tasks/simple-list/project/{p}/{t?}` | GET | ✅ Existente |
| **Subida Archivos**  | `/api/app/upload-file` | POST | `/api/files/upload` | POST | ✅ Existente |
| **Borrado Archivos** | `/api/app/remove-file/{id}` | GET | `/api/files/{id}` | DELETE | ✅ Existente |
| **Diario Cuadrillas**| `/api/app/diario-cuadrillas/campaign/...` | GET | `/api/crew-diaries/...` | GET | ❌ **Faltante** |
| **Imputar Tarea**    | `/api/app/worker-task` | POST | `/api/worker-diaries/save` | POST | ❌ **Faltante** |
| **Validar Tarea**    | `/api/app/diario-trabajador/change-status` | POST | `/api/worker-diaries/change-status` | POST | ❌ **Faltante** |
| **Almacenes**        | `/api/app/warehouses/{id}` | GET | `/api/warehouses/...` | GET | ❌ **Faltante** |
| **Recetas**          | `/api/app/recipes` | GET/POST | `/api/recipes/...` | GET/POST | ❌ **Faltante** |
| **Incidencias**      | `/api/app/tickets` | GET/POST | `/api/incidents/...` | GET/POST | ❌ **Faltante** |
| **Biometría/IA**     | `/api/app/reconocimiento/{id}` | GET | `/api/biometrics/...` | GET | ❌ **Faltante** |

---

## 5. Conclusiones y Hoja de Ruta de Sincronización

1. **Estandarización del Cliente (App)**:
   - Toda la capa HTTP de la app debe migrarse para parsear el envelope estándar `{ error, message, data }`.
   - Implementar el interceptor de JWT para gestionar `access_token` y `refresh_token` de forma transparente.
   - Migrar la serialización de modelos DTO en la app de `camelCase` a `snake_case` (o usar mapeadores en `fromJson`/`toJson`).

2. **Requerimientos para el Equipo de Backend 2026**:
   - Se debe comunicar al equipo de backend el catálogo de los **26 endpoints faltantes** agrupados en los 5 módulos operativos de campo (Diario de Cuadrillas, Diario de Tareas, Almacenes, Recetas e Incidencias).
   - Estos endpoints deben diseñarse directamente bajo la nueva arquitectura estándar (RESTful, snake_case, envelopes unificados y autenticación JWT).
