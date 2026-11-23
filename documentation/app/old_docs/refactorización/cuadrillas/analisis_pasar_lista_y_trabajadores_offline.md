# Análisis Técnico: Pasar Lista y Creación de Trabajadores (Entorno Online/Offline)

**Fecha:** 9 de Octubre de 2026  
**Ámbito:** Módulo de Asistencia (Roll Call) y Alta Rápida de Operarios en Campo (`agrogenil-app` ↔ Backend 2026).  
**Premisas de Diseño:**  
- Se excluye el Diario de Cuadrilla (partes de horas, rendimientos de parcelas y servicios).
- Se excluye el módulo de Reconocimiento Facial / Biometría.
- Enfoque **Offline-First Real** (Single Source of Truth con SQLite/Drift + Outbox Pattern).

---

## 1. Requerimientos de Backend (API 2026)

Para cubrir exclusivamente el flujo de **Pasar Lista** y el **Alta Rápida de Operarios**, el Backend 2026 debe proveer 4 endpoints estructurados bajo los estándares corporativos (RESTful, Envelope `{ error, message, data }`, autenticación Bearer JWT y serialización `snake_case`):

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│              ENDPOINTS DE BACKEND REQUERIDOS (PASAR LISTA Y ALTA DE TRABAJADORES)               │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. GET  /api/campaigns/{campaignId}/workers-master                                               │
│    Descarga de maestros: catálogo de trabajadores de la campaña con datos laborales y contratos.  │
│                                                                                                  │
│ 2. GET  /api/campaigns/{campaignId}/daily-attendances/{date}                                     │
│    Consulta del estado de asistencia de la jornada: qué operarios ya han sido asignados hoy.    │
│                                                                                                  │
│ 3. POST /api/crew-diaries/{crewDiaryId}/attendances                                              │
│    Asignación / Fichaje de un operario a una cuadrilla en una fecha determinada.                 │
│                                                                                                  │
│ 4. POST /api/workers/quick-create                                                                │
│    Alta rápida de trabajador en campo (con foto, DNI, datos laborales y contrato).              │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### 1.1. Especificación de Endpoints y Contratos DTO

#### A. `GET /api/campaigns/{campaignId}/workers-master`
- **Propósito:** Hidratar la base de datos local SQLite del dispositivo con todos los operarios contratables de la campaña.
- **Query Parameters:** `?updated_since=2026-10-01T00:00:00Z` (para sincronización delta eficiente).
- **Response Payload:**
```json
{
  "error": false,
  "message": "WORKERS_RETRIEVED",
  "data": [
    {
      "id": 105,
      "first_name": "Manuel",
      "last_name": "López Ruiz",
      "full_name": "Manuel López Ruiz",
      "identity_document": "12345678Z",
      "phone": "+34600123456",
      "job_position": {
        "id": 2,
        "name": "PODADOR",
        "code": "POD"
      },
      "contract_type": {
        "id": 1,
        "name": "FIJO_DISCONTINUO",
        "is_eventual": false
      },
      "administrative_entity_id": 3,
      "provider_id": null,
      "photo_url": "https://storage.laborebox.com/workers/105_thumb.webp",
      "is_active": true,
      "updated_at": "2026-10-08T14:30:00Z"
    }
  ]
}
```

---

#### B. `GET /api/campaigns/{campaignId}/daily-attendances/{date}`
- **Propósito:** Obtener la matriz de asignaciones de la jornada para inicializar la regla anti-duplicidad al abrir la app con red.
- **Path Params:** `campaignId` (int), `date` (`YYYY-MM-DD`).
- **Response Payload:**
```json
{
  "error": false,
  "message": "DAILY_ATTENDANCES_RETRIEVED",
  "data": {
    "date": "2026-10-09",
    "campaign_id": 1,
    "assigned_worker_ids": [105, 108, 112, 140],
    "assignments": [
      {
        "worker_id": 105,
        "crew_id": 2,
        "crew_name": "Cuadrilla 1 - Poda",
        "crew_diary_id": 501,
        "assigned_at": "2026-10-09T07:15:00Z"
      }
    ]
  }
}
```

---

#### C. `POST /api/crew-diaries/{crewDiaryId}/attendances`
- **Propósito:** Registrar el fichaje/asignación de un operario a la cuadrilla de la fecha.
- **Headers:** `Idempotency-Key: <client_uuid>`
- **Request Payload:**
```json
{
  "client_uuid": "uuid-att-9988-7766",
  "worker_id": 105,
  "assigned_at": "2026-10-09T07:14:32Z",
  "device_timestamp": "2026-10-09T07:14:32Z"
}
```
- **Response Payload:**
```json
{
  "error": false,
  "message": "WORKER_ASSIGNED_SUCCESSFULLY",
  "data": {
    "id": 8412,
    "client_uuid": "uuid-att-9988-7766",
    "crew_diary_id": 501,
    "worker_id": 105,
    "status": "CONFIRMED"
  }
}
```

---

#### D. `POST /api/workers/quick-create`
- **Propósito:** Alta rápida de un nuevo trabajador contratado a pie de campo.
- **Headers:** `Idempotency-Key: <client_uuid>`
- **Request Payload:**
```json
{
  "client_uuid": "uuid-wrk-1122-3344",
  "first_name": "Antonio",
  "last_name": "García Moreno",
  "identity_document": "87654321X",
  "job_position_id": 2,
  "contract_type_id": 2,
  "administrative_entity_id": 3,
  "provider_id": 4,
  "campaign_id": 1,
  "photo_file_id": 9012,
  "created_at": "2026-10-09T07:20:00Z"
}
```
- **Response Payload:**
```json
{
  "error": false,
  "message": "WORKER_CREATED_SUCCESSFULLY",
  "data": {
    "id": 150,
    "client_uuid": "uuid-wrk-1122-3344",
    "full_name": "Antonio García Moreno",
    "identity_document": "87654321X",
    "job_position_id": 2,
    "is_active": true
  }
}
```

---

## 2. Dinámica Operativa en un Entorno Online / Offline

Para garantizar que el encargado no sufra demoras ni bloqueos en zonas rurales sin cobertura 4G/5G, la arquitectura de la aplicación debe seguir el principio **Single Source of Truth (SSoT)** con base de datos relacional local en SQLite (Drift):

```mermaid
flowchart TD
    subgraph UI_LAYER["Capa de Presentación (Flutter UI)"]
        UI_ROLL[Pasar Lista / SearchWorkerComponent]
        UI_NEW[Alta Rápida / NewWorkerComponent]
    end

    subgraph LOCAL_STORAGE["Base de Datos Local SQLite (Drift)"]
        TBL_WRK[(workers_table)]
        TBL_ATT[(daily_attendances_table)]
        TBL_OUT[(sync_outbox)]
        TBL_MED[(media_upload_queue)]
    end

    subgraph SYNC_ENGINE["Motor de Sincronización en Background"]
        DISPATCHER[Outbox Dispatcher & Retry Worker]
    end

    subgraph SERVER_BACKEND["Backend 2026 (Laravel + MySQL)"]
        API_FILES[/api/files/upload]
        API_WORKERS[/api/workers/quick-create]
        API_ATTEND[/api/crew-diaries/.../attendances]
    end

    UI_ROLL <-->|Lectura Reactiva / Streams| TBL_WRK
    UI_ROLL <-->|Filtro Anti-Duplicidad| TBL_ATT
    UI_ROLL -->|1. Inserta Asistencia + Outbox| LOCAL_STORAGE

    UI_NEW -->|1. Guarda Foto en Disco Local| TBL_MED
    UI_NEW -->|2. Inserta Worker con client_uuid| TBL_WRK
    UI_NEW -->|3. Encola Alta + Asistencia| TBL_OUT

    TBL_OUT --> DISPATCHER
    TBL_MED --> DISPATCHER

    DISPATCHER -->|Paso 1: Sube Foto| API_FILES
    DISPATCHER -->|Paso 2: Sube Worker| API_WORKERS
    DISPATCHER -->|Paso 3: Sube Asistencia| API_ATTEND
```

---

### 2.1. Las 3 Fases del Ciclo de Vida Offline

#### Fase 1: Precarga Matinal (Con Conexión)
1. Al iniciar la jornada con cobertura (hotel, oficina de finca o carretera), la app ejecuta un `Sync Pull`.
2. Se descargan los maestros de trabajadores de la campaña activa y las asistencias previas a `workers_table` y `daily_attendances_table`.
3. El encargado entra en la finca con su base de datos local 100% hidratada.

#### Fase 2: Operativa 100% Desconectada a Pie de Finca
1. **Pasar Lista Offline:**
   - El encargado busca un operario en `SearchWorkerComponent`.
   - La consulta SQL se resuelve contra la base de datos SQLite local en **menos de 5 milisegundos**.
   - Al tocar el operario, una **transacción ACID local**:
     - Inserta el registro en `daily_attendances_table` (marcando al operario como asignado hoy en local).
     - Inserta una mutación en `sync_outbox` con tipo `ASSIGN_WORKER_ATTENDANCE`, payload JSON y `client_uuid`.
   - La UI emite inmediatamente el mensaje de confirmación (`CongratsDialog`) sin esperar respuesta de red.
2. **Alta Rápida Offline:**
   - Si un operario no está en la base de datos, el encargado abre `NewWorkerComponent`.
   - Toma la fotografía con la cámara: el binario se guarda en el sandbox local del móvil (`/data/user/0/.../photos/uuid.webp`) y se registra en `media_upload_queue` en estado `PENDING`.
   - Se genera un `client_uuid` para el trabajador (ej. `temp_wrk_9988`).
   - Se guarda el trabajador en `workers_table` con `server_id = NULL` y `client_uuid = "temp_wrk_9988"`.
   - Se encola la mutación `CREATE_WORKER_QUICK` en `sync_outbox`.
   - El operario queda **inmediatamente disponible en local** y se auto-asigna a la cuadrilla de la jornada.

#### Fase 3: Sincronización al Recuperar Cobertura (Drain Outbox)
Cuando el dispositivo detecta conectividad activa:
1. El `SyncDispatcher` procesa las mutaciones en orden causal estricto:
   - **Paso 1 (Medios):** Sube la foto del operario a `POST /api/files/upload`. El servidor responde con `photo_file_id: 9012`.
   - **Paso 2 (Entidad):** Despacha `POST /api/workers/quick-create` incluyendo el `photo_file_id` y su `client_uuid`.
   - **Paso 3 (Resolución de IDs):** El backend responde con `id: 150`. El motor de sync actualiza la base de datos local reemplazando las referencias temporales `temp_wrk_9988` por `server_id: 150`.
   - **Paso 4 (Asignación):** Despacha `POST /api/crew-diaries/501/attendances` con `worker_id: 150`.

---

## 3. Problemáticas Críticas, Casos Límite y Estrategias de Mitigación

El trabajo desconectado en el sector agrícola presenta casuísticas particulares que deben resolverse por diseño para evitar pérdidas de datos, bloqueos o incoherencias administrativas.

---

### Problemática 1: Colisión de DNI Duplicado en Alta Rápida Offline
- **Escenario de Conflicto:**  
  El Encargado A da de alta offline a *"Juan Pérez"* con DNI `12345678Z`. Sin embargo, *"Juan Pérez"* ya existía en la base de datos central de la empresa (contratado en otra campaña o creado previamente por el departamento de RRHH en el CMS), pero no estaba descargado en el móvil del Encargado A.
- **Riesgo:**  
  Al sincronizar, el backend rechazará la petición con `422 Unprocessable Entity: The identity document has already been taken`. Si la app aborta la cola, el fichaje del trabajador se pierde y el parte queda bloqueado.
- **Estrategia de Mitigación (Merge & Attach Inteligente):**
  1. El backend Laravel, ante un DNI existente en `POST /api/workers/quick-create`, no devuelve un error fatal genérico, sino un payload tipado de conciliación:
     ```json
     {
       "error": false,
       "message": "WORKER_ALREADY_EXISTS_ATTACHED_TO_CAMPAIGN",
       "data": {
         "id": 88,
         "client_uuid": "temp_wrk_9988",
         "identity_document": "12345678Z",
         "full_name": "Juan Pérez",
         "action_performed": "MERGED"
       }
     }
     ```
  2. El motor de sincronización de la app detecta la respuesta `MERGED`, actualiza el `server_id = 88` en local y continúa despachando la asignación de asistencia con el ID oficial. **Cero fricción para el usuario en campo**.

---

### Problemática 2: Doble Asignación / Concurrencia entre Encargados Offline
- **Escenario de Conflicto:**  
  A primera hora de la mañana (07:00), dos cuadrillas distintas operan en parcelas lejanas sin cobertura. El Encargado A ficha al operario *"Manuel López"* en la *Cuadrilla de Poda*. A las 07:15, el Encargado B también ficha a *"Manuel López"* en la *Cuadrilla de Tratamientos*.
- **Riesgo:**  
  Al volver a la oficina y sincronizar ambos móviles, se produce una doble jornada para el mismo trabajador en la misma fecha.
- **Estrategia de Mitigación (Last-Write-Wins con Auditoría en CRM):**
  1. **En Backend (Regla de Unicidad):** La tabla de asistencias en MySQL tiene una restricción lógica por `(worker_id, campaign_id, date)`.
  2. **Política de Conciliación:**
     - La primera petición que llega al servidor se consolida.
     - Cuando llega la segunda sincronización conflictiva, el backend aplica **Last-Write-Wins basado en `device_timestamp`** (reubicando al trabajador en la última cuadrilla registrada) o **mantiene la primera y registra una alerta**.
     - Se inserta un evento en la tabla `sync_audit_logs` del backend:
       ```json
       {
         "event": "CONCURRENT_ROLL_CALL_CONFLICT",
         "worker_id": 105,
         "date": "2026-10-09",
         "crew_a_id": 2, "manager_a": "Carlos",
         "crew_b_id": 4, "manager_b": "Pedro",
         "resolution": "KEPT_LATEST_ASSIGNMENT"
       }
       ```
     - En el panel web del CMS aparece un aviso de advertencia para que el administrador de RRHH valide la asignación correcta si fuera necesario.

---

### Problemática 3: Dependencias Causales en la Cola Outbox (`client_uuid` $\rightarrow$ `server_id`)
- **Escenario de Conflicto:**  
  Un encargado da de alta rápida a un trabajador (`temp_uuid_1`) y seguidamente lo asigna a la cuadrilla. Si las peticiones HTTP se disparan en paralelo al recuperar cobertura, la petición de asistencia (`POST /api/crew-diaries/.../attendances`) puede llegar al backend **antes** de que termine el alta del trabajador (`POST /api/workers/quick-create`).
- **Riesgo:**  
  Error `404 Worker Not Found` o `Foreign Key Violation` en el backend, provocando reintentos fallidos en bucle.
- **Estrategia de Mitigación (Grafo de Dependencias en Drift SQLite):**
  - La tabla `sync_outbox` incluye una columna `depends_on_uuid`.
  - La mutación de asistencia tiene `depends_on_uuid = "temp_uuid_1"`.
  - El despachador de la app no ejecuta ninguna mutación dependiente hasta que la mutación padre haya recibido su `server_id` y haya resuelto la clave foránea en la cola local.

---

### Problemática 4: Subida de Fotografías en Redes Rurales Inestables
- **Escenario de Conflicto:**  
  El encargado da de alta a 5 trabajadores offline tomando fotos con la cámara del móvil (archivos originales de 5 MB a 12 MB cada uno). Al recuperar una conexión débil (Edge / 3G intermitente), las peticiones HTTP sufren *timeouts* constantes.
- **Riesgo:**  
  Bloqueo de la sincronización de datos de texto debido a peticiones multipart pesadas.
- **Estrategia de Mitigación:**
  1. **Compresión y Normalización Inmediata en Dispositivo:**
     - Antes de encolar la imagen, un isolate de Flutter comprime la foto a formato **WebP / JPEG al 80%**, limitando la resolución máxima a **1024x1024 px** (tamaño resultante: **~120 KB - 180 KB**).
  2. **Colas Desacopladas (Canal Rápido vs Canal Pesado):**
     - Los datos de texto y fichajes se despachan por una cola prioritaria (`sync_outbox`).
     - Los archivos binarios se procesan por un hilo secundario en segundo plano (`media_upload_queue`) que no bloquea la sincronización del estado de los operarios.
     - El alta del trabajador puede enviarse inicialmente con `photo_pending = true` si la red es precaria, y la foto se asocia en segundo plano cuando la calidad de señal lo permita.

---

## 4. Matriz Comparativa de Comportamiento: Online vs Offline

| Operación / Acción | Comportamiento Online (Con Red) | Comportamiento Offline (Sin Red) | Mecanismo de Conciliación |
| :--- | :--- | :--- | :--- |
| **Búsqueda de Operario** | Consulta reactiva a SQLite local sincronizada en tiempo real. | Consulta reactiva a SQLite local (0 ms latencia). | Idéntico. No depende de llamadas de red en caliente. |
| **Pasar Lista / Fichaje** | Se guarda en SQLite local y se despacha a la API de inmediato. | Se guarda en SQLite local y se encola en `sync_outbox`. | El motor de sync despacha la cola al detectar red con reintentos idempotentes. |
| **Alta Rápida de Operario** | Sube foto $\rightarrow$ Crea operario en backend $\rightarrow$ Asigna a cuadrilla. | Guarda foto comprimida local $\rightarrow$ Genera `client_uuid` $\rightarrow$ Habilita operario en local. | Despacho secuencial por grafo de dependencias en `sync_outbox`. |
| **Control Anti-Duplicidad** | Excluye operarios fichados hoy consultando SQLite local. | Excluye operarios fichados hoy consultando SQLite local. | Last-Write-Wins en backend ante concurrencia con registro en `sync_audit_logs`. |
| **DNI Duplicado en Servidor** | Alerta inmediata al usuario antes de guardar. | El usuario continúa trabajando con el operario en local. | Al sincronizar, el backend ejecuta un *Merge & Attach* automático sin pérdida de horas. |
