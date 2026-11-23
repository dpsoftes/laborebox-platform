# Análisis Visual y Mapeo de Pantallas: Endpoints Reutilizables de Backend 2026

**Fecha de Análisis:** 8 de Octubre de 2026  
**Fuentes Integradas:**  
- **Figma Design System:** Página `APP` (`id: 9:1424`) vía Figma MCP Bridge.  
- **Especificación OpenAPI Backend 2026:** [`documentation/swagger_es.yml`](file:///d:/program/node/laborebox/documentation/swagger_es.yml).  
- **Cruce Backend 2026 vs App:** [`cruce_backend_2026_vs_app.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/cruce_backend_2026_vs_app.md).  
- **Estado de Vistas y Cubits:** [`vistas_y_cubits.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/vistas_y_cubits.md).

---

## 1. Propósito y Alcance

Este documento detalla el **vínculo exacto entre los componentes visuales de Figma y los 12 endpoints que ya existen en el Backend 2026**.

El objetivo es planificar la primera fase de refactorización de la app móvil centrándose en:
1. **Identificar los nodos visuales y pantallas** de Figma asociados a cada endpoint.
2. **Definir la transición de contratos:** URL/método antiguo $\rightarrow$ nuevo OpenAPI 2026.
3. **Especificar las reformas en DTOs:** Adaptación a Envelope Estándar (`{ error, message, data }`), migración `camelCase` $\leftrightarrow$ `snake_case` y validación de tipos.
4. **Analizar el impacto en los Cubits:** `GlobalCubit`, `MasterCubit` y `TasksCubit`.

```mermaid
graph LR
    subgraph FIGMA["Figma (Página APP)"]
        F_AUTH[Auth & Perfil]
        F_PROJ[Home & Proyectos]
        F_PARC[Parcelas & SIGPAC]
        F_ASSET[Activos & Maquinaria]
        F_TASK[Catálogo Tareas]
        F_FILE[Adjuntos & Docs]
    end

    subgraph CUBITS["Gestión de Estado (BLoC/Cubit)"]
        C_GLOBAL[GlobalCubit]
        C_MASTER[MasterCubit]
        C_TASKS[TasksCubit]
    end

    subgraph BACKEND["Backend 2026 (OpenAPI)"]
        B_AUTH["/api/auth/*"]
        B_PROJ["/api/projects/*"]
        B_PARC["/api/campaigns/*"]
        B_ASSET["/api/assets/*"]
        B_TASK["/api/tasks/*"]
        B_FILE["/api/files/*"]
    end

    F_AUTH --> C_GLOBAL --> B_AUTH
    F_PROJ --> C_GLOBAL & C_MASTER --> B_PROJ
    F_PARC --> C_MASTER & C_TASKS --> B_PARC
    F_ASSET --> C_MASTER & C_TASKS --> B_ASSET
    F_TASK --> C_MASTER & C_TASKS --> B_TASK
    F_FILE --> C_TASKS --> B_FILE
```

---

## 2. Matriz de Módulos y Pantallas Reutilizables

---

### Módulo 1: Autenticación, Sesión y Perfil de Usuario

#### 1. Nodos de Figma Relacionados
- 🖼️ `01 - LOGIN` (`id: 9:1425`): Formulario de acceso con `email`/`username`, `password`, botón de inicio y enlace de recuperación.
- 🖼️ `RECUPERAR PASSWORD - 1` (`id: 3041:12063`): Formulario para solicitar código/enlace vía email.
- 🖼️ `RECUPERAR PASSWORD - 2` (`id: 115:5120`): Pantalla de confirmación con aviso de código/enlace enviado.
- 🖼️ `01 - NO TIENE ACCESO` (`id: 2719:11022`): Estado de bloqueo / cuenta inactiva o sin roles asignados.
- 🖼️ `INFORMACIÓN PERSONAL` (`id: 2803:13047` / `id: 5705:6981`): Pantalla de perfil de usuario (nombre, email, rol, avatar, botón logout).

#### 2. Endpoints: Antiguo vs Nuevo (Backend 2026)
| Operación | Endpoint Antiguo | Método | Endpoint Backend 2026 | Método |
| :--- | :--- | :---: | :--- | :---: |
| **Inicio de Sesión** | `/api/login` o `/api/app/login` | POST | `/api/auth/login` | POST |
| **Refresco de Token** | *(No existía en app legacy)* | — | `/api/auth/refresh-token` | POST |
| **Solicitud Reset Password** | `/api/user` | POST | `/api/auth/forgot-password` | POST |
| **Verificación de Código** | *(No existía)* | — | `/api/auth/verify-code` | POST |
| **Establecer Nueva Password** | `/api/user/changepassword` | POST | `/api/auth/reset-password` | POST |

#### 3. DTOs y Reformas Necesarias
- **DTO Antiguo (`User`):**
  ```json
  {
    "token": "eyJ...",
    "id": "usr_123",
    "name": "Juan",
    "surname": "Pérez",
    "email": "juan@ejemplo.com",
    "userType": ["ENCARGADO"]
  }
  ```
- **DTO Nuevo (`LoginResponse` con Envelope Estándar):**
  ```json
  {
    "error": false,
    "message": "LOGIN_SUCCESSFUL",
    "data": {
      "access_token": "eyJ...",
      "refresh_token": "64_char_hash...",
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
- **Reformas en la App:**
  1. Parsear el envoltorio `data` y almacenar `access_token` + `refresh_token` en almacenamiento seguro (`flutter_secure_storage`).
  2. Implementar un interceptor HTTP en `HttpService` que capture respuestas `401 Unauthorized` e invoque `/api/auth/refresh-token`.
  3. Mapear `role.role_type` a los roles de la app (`SUPER_ADMIN`, `TECHNICAL`, `MANAGER`, `WORKER`).

#### 4. Repercusiones en Cubits
- **`GlobalCubit`:**
  - Debe guardar `currentUser`, `role` y la lista de proyectos autorizados.
  - Dirige el enrutamiento inicial según el rol:
    - `MANAGER` $\rightarrow$ `/home_manager_page`
    - `WORKER` $\rightarrow$ `/home_worker_page`
    - `TECHNICAL` $\rightarrow$ `/choose_project` (o `/home_tecnico_page`)
    - Sin acceso $\rightarrow$ `01 - NO TIENE ACCESO`

---

### Módulo 2: Contexto Operativo: Selección de Proyecto y Campañas

#### 1. Nodos de Figma Relacionados
- 🖼️ `Mapa interactivo - proyectos` (`id: 4599:8721`): Selector visual de proyectos y campañas con tarjetas de fincas, estado activo y fecha de actualización.
- 🖼️ `HOME - OPERARIO` (`id: 4085:6655` / `id: 6000:13259`): Cabecera con selector de proyecto actual, fecha y nombre de operario.
- 🖼️ `HOME ENCARGADO` (`id: 5347:5894`): Dashboard principal del encargado con selector de proyecto/finca activa.
- 🖼️ `HOME - TECNICO-1` (`id: 4599:8790` / `id: 6000:14701`): Pantalla principal del técnico con menú contextual.
- 🖼️ `Menu Hamburguesa - 2` (`id: 5347:6065`): Drawer lateral para cambio rápido de proyecto y sincronización manual.

#### 2. Endpoints: Antiguo vs Nuevo (Backend 2026)
| Operación | Endpoint Antiguo | Método | Endpoint Backend 2026 | Método |
| :--- | :--- | :---: | :--- | :---: |
| **Listar Proyectos Accesibles** | `/api/app/proyectos/true` | GET | `/api/projects/list` (con `ListRequest`) | POST |
| **Detalle de Proyecto** | *(No existía)* | — | `/api/projects/{id}` | GET |
| **Campañas del Proyecto** | `/api/app/project/campain/{id}` | GET | `/api/projects/{id}/campaigns/simple-list` | GET |

#### 3. DTOs y Reformas Necesarias
- **DTO Antiguo (`Proyecto` / `CampainLittle`):**
  ```json
  { "id": "1", "name": "Los Algarbes", "societyId": "10", "campainId": "5" }
  ```
- **DTO Nuevo (`ProjectDto` / `CampaignSimpleDto`):**
  ```json
  {
    "error": false,
    "message": "OK",
    "data": [
      {
        "id": 1,
        "name": "Los Algarbes Explotación Agrícola S.L",
        "code": "ALG-01",
        "is_active": true,
        "administrative_entity_id": 3,
        "farms_count": 4,
        "campaigns": [
          {
            "id": 10,
            "name": "Olivo 2024",
            "is_active": true,
            "start_date": "2024-01-01",
            "end_date": "2024-12-31"
          }
        ]
      }
    ]
  }
  ```
- **Reformas en la App:**
  - Sustituir la entidad legacy `Proyecto` por `ProjectDto` (IDs numéricos en lugar de Strings).
  - Gestionar explícitamente la campaña seleccionada (`activeCampaignId`).

#### 4. Repercusiones en Cubits
- **`GlobalCubit`:** Mantiene en su estado `currentProject` y `currentCampaign`. Al cambiar de proyecto/campaña, dispara la recarga de maestros en `MasterCubit`.
- **`MasterCubit`:** Invoca `loadMasterData(projectId, campaignId)` para precargar parcelas, tareas, activos y trabajadores de esa campaña específica.

---

### Módulo 3: Geometría Agrícola: Parcelas de Cultivo, SIGPAC y Riegos

#### 1. Nodos de Figma Relacionados
- 🖼️ `Mapa interactivo - proyectos` (`id: 4599:8721`): Renderizado de recintos y polígonos sobre Google Maps.
- 🖼️ `parcela o centro coste-modal` (`id: 6577:13661`): Modal para seleccionar parcela de cultivo o centro de coste al crear/imputar labor.
- 🖼️ `TAREAS - 1` (`id: 2769:1361`), `TAREAS - 22` (`id: 6211:7429`), `TAREAS - 8` (`id: 4132:10900`): Pasos del wizard de tareas donde se filtran parcelas por proximidad GPS o búsqueda textual.
- 🖼️ `Registro de riego-1` (`id: 4638:7549`) / `Registro de riego-2` (`id: 5351:6287`): Asociación de sectores de riego a parcelas agronómicas.

#### 2. Endpoints: Antiguo vs Nuevo (Backend 2026)
| Operación | Endpoint Antiguo | Método | Endpoint Backend 2026 | Método |
| :--- | :--- | :---: | :--- | :---: |
| **Parcelas de Cultivo** | `/api/app/plots-crops/{campaignId}` | GET | `/api/campaigns/{campaignId}/crop-parcels` | GET |
| **Recintos SIGPAC** | `/api/app/plots-crops/projects` | POST | `/api/campaigns/{campaignId}/sigpac-plots` | GET |
| **Sectores de Riego** | *(No existía endpoint formal)* | — | `/api/campaigns/{campaignId}/irrigation-parcels` | GET |

#### 3. DTOs y Reformas Necesarias
- **DTO Antiguo (`PlotCrop` / `Poligon`):**
  Esperaba una lista plana de puntos `{ lat: 37.12, lng: -5.45 }` sin metadatos agronómicos.
- **DTO Nuevo (`CropParcelDto` + `SigpacData`):**
  ```json
  {
    "id": 14,
    "campaign_id": 10,
    "name": "Parcela El Rincón - Sector 2",
    "crop_type": { "id": 1, "name": "Olivo" },
    "crop_variety": { "id": 4, "name": "Picual" },
    "surface_ha": 12.45,
    "tree_count": 1450,
    "frame_width": 7.0,
    "frame_length": 7.0,
    "irrigation_type": "DRIP",
    "sigpac_data": {
      "province": 41,
      "municipality": 23,
      "aggregate": 0,
      "zone": 0,
      "polygon": 4,
      "plot": 112,
      "enclosure": 1,
      "geojson": { "type": "Polygon", "coordinates": [...] }
    }
  }
  ```
- **Reformas en la App:**
  - Migrar el parser de mapas en `MapState` para soportar **GeoJSON** estándar en lugar de listas manuales de coordenadas.
  - Añadir soporte a cálculo de superficie y marco de plantación directamente desde el DTO.

#### 4. Repercusiones en Cubits
- **`MasterCubit`:** Almacena `List<CropParcelDto>` indexadas por ID y por proximidad geográfica (Bounding Box).
- **`TasksCubit`:** Consume las parcelas desde `MasterCubit` para el autocompletado en el formulario de imputación y en el mapa interactivo.

---

### Módulo 4: Maquinaria y Parque de Activos (Vehículos, Aperos y Depósitos)

#### 1. Nodos de Figma Relacionados
- 🖼️ `Servicio externo - modal` (`id: 4242:6006` / `id: 4242:6771`): Selección de maquinaria propia o externa para una tarea.
- 🖼️ `DEPOSITOS - 1` (`id: 6233:12204`), `DEPOSITOS - operario - 1` (`id: 6233:23454`), `DEPOSITOS - 2` (`id: 6602:15178`): Vista de tanques de combustible y niveles de gasóleo.
- 🖼️ `Editar depósito - modal` (`id: 6233:12361`): Actualización de capacidad y nivel de depósito.
- 🖼️ `Repostar - modal` (`id: 6233:12398` / `id: 6233:23339` / `id: 6602:14894`): Modal para imputar litros de combustible suministrados a un tractor/vehículo.
- 🖼️ `Histórico deposito - modal` (`id: 6233:12548` / `id: 6233:23371` / `id: 6602:15009`): Registro de suministros anteriores.

#### 2. Endpoints: Antiguo vs Nuevo (Backend 2026)
| Operación | Endpoint Antiguo | Método | Endpoint Backend 2026 | Método |
| :--- | :--- | :---: | :--- | :---: |
| **Activos del Proyecto** | `/api/app/diario-trabajador/activos/{camp}/{tipo}` | GET | `/api/projects/{projectId}/assets/list` | POST |
| **Activos Disponibles** | *(No existía filtro)* | — | `/api/projects/{projectId}/assets/available-assets` | GET |
| **Catálogo General de Activos**| *(No existía)* | — | `/api/assets/simple-list` | GET |

#### 3. DTOs y Reformas Necesarias
- **DTO Antiguo (`Active`):**
  ```json
  { "id": "1", "name": "John Deere 6120", "type": "VEHICULO", "licensePlate": "1234-BBB", "code": "TR-01" }
  ```
- **DTO Nuevo (`AssetDto`):**
  ```json
  {
    "id": 1,
    "name": "John Deere 6120M",
    "internal_code": "TR-01",
    "license_plate": "1234-BBB",
    "asset_type": "VEHICLE",
    "brand": "John Deere",
    "model": "6120M",
    "fuel_type": "DIESEL",
    "current_hours": 1240.5,
    "status": "ACTIVE",
    "is_available": true
  }
  ```
- **Reformas en la App:**
  - Enum `AssetType`: `VEHICLE`, `IMPLEMENT`, `TOOL`, `DEPOSIT`.
  - Mapear atributos adicionales como `current_hours` y `fuel_type` para la pantalla de repostaje.

#### 4. Repercusiones en Cubits
- **`MasterCubit`:** Carga listas separadas de `vehicles` y `implements` al iniciar sesión o cambiar de proyecto.
- **`TasksCubit`:** Valida si la tarea seleccionada exige `requires_vehicle` o `requires_implement` y fuerza la selección antes de permitir guardar el parte.

---

### Módulo 5: Estructura Laboral: Puestos de Trabajo y Convenios

#### 1. Nodos de Figma Relacionados
- 🖼️ `DIARIO DE TRABAJADOR - SELECCIONAR TRABAJADOR` (`id: 5446:10203`): Lista de operarios con su puesto de trabajo asignado.
- 🖼️ `Diario de cuadrillas - 1` (`id: 4242:5474`) / `Diario de cuadrillas - 2` (`id: 4242:1368`): Asignación de categoría laboral y tipo de contrato en el pase de lista.
- 🖼️ `Modificar horas trabajador - modal` (`id: 4242:5860`): Edición de categoría y horas ordinarias/extraordinarias.

#### 2. Endpoints: Antiguo vs Nuevo (Backend 2026)
| Operación | Endpoint Antiguo | Método | Endpoint Backend 2026 | Método |
| :--- | :--- | :---: | :--- | :---: |
| **Puestos de Trabajo** | `/api/app/list/positions` | GET | `/api/job-positions/simple-list` | GET |
| **Tipos de Contrato** | `/api/app/list/type-contracts` | GET | `/api/contracts/simple-list` | GET |

#### 3. DTOs y Reformas Necesarias
- **DTO Antiguo (`Position` / `TypeContract`):** Objetos simples `{ id, name }`.
- **DTO Nuevo (`JobPositionDto` / `ContractSimpleDto`):**
  ```json
  {
    "id": 2,
    "name": "Tractorista Especialista",
    "code": "TRAC-ESP",
    "regime": "AGRICULTURAL",
    "is_active": true
  }
  ```
- **Reformas en la App:** Integración limpia mediante DTOs inmutables en `lib/core/models/job_position_dto.dart`.

#### 4. Repercusiones en Cubits
- **`MasterCubit`:** Almacena los catálogos en `jobPositions` y `contractTypes` para poblar los dropdowns de las cuadrillas.

---

### Módulo 6: Proveedores de Servicios y Tarifas

#### 1. Nodos de Figma Relacionados
- 🖼️ `Servicio externo - modal` (`id: 4242:6006` / `id: 4242:6771`): Formulario de contratación de servicios de terceros (maquinaria externa, empresas de servicios agrícolas, ETTs).

#### 2. Endpoints: Antiguo vs Nuevo (Backend 2026)
| Operación | Endpoint Antiguo | Método | Endpoint Backend 2026 | Método |
| :--- | :--- | :---: | :--- | :---: |
| **Listar Proveedores del Proyecto** | `/api/app/list/providers/{campaignId}` | GET | `/api/projects/{projectId}/providers/list` | POST |
| **Tarifas Pactadas del Proveedor** | *(No existía en app legacy)* | — | `/api/projects/{projectId}/providers/{providerId}/rates` | GET |

#### 3. DTOs y Reformas Necesarias
- **DTO Nuevo (`ProviderDto` + `ProviderRateDto`):**
  ```json
  {
    "id": 8,
    "name": "Servicios Agrícolas del Sur S.L",
    "cif": "B-91234567",
    "provider_type": "SERVICE_COMPANY",
    "rates": [
      {
        "id": 12,
        "task_id": 5,
        "task_name": "Recolección mecanizada",
        "unit_price": 45.0,
        "cost_unit": "HOUR"
      }
    ]
  }
  ```
- **Reformas en la App:** Permite que al imputar un servicio externo se calcule automáticamente el coste estimado según la tarifa pactada.

#### 4. Repercusiones en Cubits
- **`MasterCubit`:** Carga proveedores activos del proyecto.
- **`CrewsDiaryCubit` / `TasksCubit`:** Al seleccionar un proveedor externo, consulta sus tarifas asociadas para validar la unidad de coste.

---

### Módulo 7: Catálogo de Tareas y Tipologías de Labor

#### 1. Nodos de Figma Relacionados
- 🖼️ `A;adir mas tareas - modal` (`id: 4486:16798` / `id: 6602:14704`): Selector modal de tipologías y tareas para añadir a la jornada.
- 🖼️ `Modificar tareas - modal` (`id: 4762:19440`): Edición de parámetros de la tarea.
- 🖼️ `TAREAS - 1` (`id: 2769:1361`), `TAREAS - 2` (`id: 4099:18918`), `TAREAS - 3` (`id: 4426:10096`), `TAREAS - 4` (`id: 2769:14115`): Pantallas del flujo guiado de imputación de labor.
- 🖼️ `TAREAS - Tecnico` (`id: 6602:18250`): Supervisión de tareas por parte del técnico de campo.

#### 2. Endpoints: Antiguo vs Nuevo (Backend 2026)
| Operación | Endpoint Antiguo | Método | Endpoint Backend 2026 | Método |
| :--- | :--- | :---: | :--- | :---: |
| **Tipos de Tarea** | `/api/app/diario-trabajador/campana-tarea-tipos/{c}` | GET | `/api/task-types/simple-list` | GET |
| **Catálogo de Tareas del Proyecto** | `/api/app/diario-trabajador/tareas/{typeId?}` | GET | `/api/tasks/simple-list/project/{projectId}/{taskTypeId?}` | GET |

#### 3. DTOs y Reformas Necesarias
- **DTO Antiguo (`TaskType` / `TaskDefinition`):**
  ```json
  { "id": "1", "name": "Poda", "taskTypeId": "2", "needs": ["VEHICLE"] }
  ```
- **DTO Nuevo (`TaskDto`):**
  ```json
  {
    "id": 5,
    "name": "Poda en vaso",
    "code": "POD-01",
    "task_type_id": 2,
    "task_type_name": "Labores de Cultivo",
    "cost_units": ["HOUR", "TREE", "HA"],
    "requires_vehicle": false,
    "requires_implement": false,
    "requires_product": false,
    "is_active": true
  }
  ```
- **Reformas en la App:**
  - Soporte para múltiples unidades de medida en `cost_units` (`HOUR`, `KG`, `HA`, `TREE`).
  - Validación dinámica en el wizard según los flags booleanos `requires_*`.

#### 4. Repercusiones en Cubits
- **`MasterCubit`:** Mantiene en memoria el árbol jerárquico: `TaskType` $\rightarrow$ `List<TaskDto>`.
- **`TasksCubit`:** Utiliza la configuración de la tarea para renderizar condicionalmente los pasos del wizard en la UI.

---

### Módulo 8: Gestión Documental y Subida de Archivos

#### 1. Nodos de Figma Relacionados
- 🖼️ `Documentación - modal` (`id: 4242:6311`): Visor y gestor de adjuntos (documentos, albaranes, partes firmados).
- 🖼️ `REPORTAR PARTES 1..6` (`id: 2769:17579`, `id: 4130:1730`, `id: 2769:17647`, `id: 2769:17949`, `id: 2769:17899`, `id: 4132:10319`): Pasos de captura de foto del trabajo realizado, albarán de báscula o firma del parte.

#### 2. Endpoints: Antiguo vs Nuevo (Backend 2026)
| Operación | Endpoint Antiguo | Método | Endpoint Backend 2026 | Método |
| :--- | :--- | :---: | :--- | :---: |
| **Subir Archivo / Foto** | `/api/app/upload-file` (multipart) | POST | `/api/files/upload` (multipart) | POST |
| **Eliminar Archivo** | `/api/app/remove-file/{id}` | GET | `/api/files/{id}` | DELETE |

#### 3. DTOs y Reformas Necesarias
- **Petición Antigua:** Solo enviaba `file: <binary>`.
- **Petición Nueva (`Multipart` Backend 2026):**
  - `file`: Binario del archivo/imagen.
  - `owner_type`: Enum (`user`, `project`, `crew`, `incident`, `asset`, `subject`).
  - `owner_id`: ID entero de la entidad propietaria.
  - `custom_type`: Enum (`PHOTO`, `AVATAR`, `CONTRACT_WORKER`, `DOCUMENT`, `DELIVERY_NOTE`).
- **Respuesta (`FileDto`):**
  ```json
  {
    "error": false,
    "message": "FILE_UPLOADED",
    "data": {
      "id": 105,
      "url": "https://storage.laborebox.com/files/2026/04/albaran_105.jpg",
      "mime_type": "image/jpeg",
      "size_bytes": 245120,
      "custom_type": "PHOTO"
    }
  }
  ```
- **Reformas en la App:**
  - Actualizar `HttpService.uploadFile()` para requerir obligatoriamente `owner_type`, `owner_id` y `custom_type`.

#### 4. Repercusiones en Cubits
- **`TasksCubit` / `IncidentsCubit` / `CrewsDiaryCubit`:**
  - Al capturar una foto o adjunto, primero se almacena localmente en la cola offline de Drift.
  - Al sincronizar con red, el Outbox Worker ejecuta `POST /api/files/upload` con el ID final de la tarea/incidencia.

---

## 3. Plan de Acción Inmediato (Fase 1 de Refactorización)

1. **Paso 1: Capa de Red y Auth Interceptor:**
   - Implementar el cliente HTTP con soporte a tokens duales (`access_token` + `refresh_token`) y extracción automática del envelope `data`.
2. **Paso 2: Modelos DTO Reutilizables:**
   - Crear los 12 DTOs modernos en `lib/core/models/` con serialización `snake_case` y métodos `copyWith`.
3. **Paso 3: Refactorización de `MasterCubit`:**
   - Adaptar la carga inicial de maestros para consumir los nuevos endpoints (`projects`, `campaigns`, `crop-parcels`, `assets`, `tasks`, `job-positions`).
4. **Paso 4: Conexión de Pantallas Visuales:**
   - Conectar las pantallas de Figma identificadas (`01 - LOGIN`, `Mapa interactivo`, `Selector de Tareas`, `Modales de Activos`) a los nuevos Cubits refactorizados.
