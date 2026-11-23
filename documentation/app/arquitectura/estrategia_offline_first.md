# Estrategia Offline-First, Persistencia Local y Sincronización en Tiempo Real: agrogenil-app

**Fecha de Análisis:** 8 de Octubre de 2026  
**Proyecto:** `agrogenil-app` (Flutter / Dart) & Backend Laravel (`api_2026`)  
**Objetivo:** Especificación técnica integral del modelo Offline-First con Base de Datos Local (SQLite / Drift), compatibilidad con IDs Autoincrementales de Laravel, Sincronización Contextual por Proyecto/Campaña y WebSockets en tiempo real con Laravel Reverb.

---

## 1. Diagnóstico y Comparativa: Enfoque Actual vs. Mejor Práctica (Offline-First)

### 1.1. Tabla Comparativa General

| Dimensión | Enfoque Actual (`agrogenil-app`) | Mejor Práctica Propuesta (Offline-First Real) |
| :--- | :--- | :--- |
| **Paradigma Principal** | **Cache-Aside / HTTP Interceptor** (Online por defecto, intenta cachear llamadas HTTP y encolar payloads en Hive). | **Single Source of Truth (SSoT)** (Offline por defecto: la UI solo lee y escribe en la BD Local reactiva. El motor de sync conecta la BD con el Backend). |
| **Motor de Almacenamiento** | **Hive (NoSQL Clave-Valor)** + **SharedPreferences** en legacy. Datos serializados como JSON blobs (`String`). | **SQLite Relacional tipado ([Drift](https://drift.simonbinder.eu/))** con soporte de transacciones ACID, índices, claves foráneas y migraciones formales. |
| **Estrategia de Identificadores (PKs)** | **Dependencia de IDs del Servidor**. Provoca bloqueos al relacionar tablas hijas antes de obtener respuesta de red. | **Modelo Híbrido: `client_uuid` en App + `id` Autoincremental en Laravel**. Mantiene intactas las PKs de MySQL y permite grafos offline inmediatos. |
| **Alcance de Sincronización** | Descarga global heterogénea y redundante. | **Sincronización Contextual Particionada**: Solo se descargan maestros del Proyecto asignado y la Campaña activa tras el login. |
| **Gestión de Mutaciones Offline** | Guarda el mapa de la petición HTTP (`RequestInfo.toMap()`) en una lista cruda en Hive (`ApiOptions.sync`). | **Outbox Pattern Transaccional** (`sync_outbox` en la misma transacción SQLite que la mutación de negocio). |
| **Mecanismo de Despacho / Sync** | **Inexistente / No implementado** (`GlobalCubit.ctrolNetChange()` con `// TODO`). | **Sincronizador en Background (Engine/Worker)** con reintentos con backoff exponencial, cola de prioridad e idempotencia. |
| **Canal en Tiempo Real & Red** | Solo sondeo pasivo de conectividad del dispositivo (`connectivity_plus`). | **WebSockets en Laravel (Laravel Reverb)**: Heartbeat para estado real del servidor + eventos ligeros de invalidación de caché. |
| **Tratamiento de Biometría / IA** | Descarga masiva de fotos locales para reconocimiento facial. | **DESECHADO**: Módulo de IA/reconocimiento facial eliminado de la app móvil. Solo se descargan datos de texto/contrato para pasar lista. |
| **Manejo de Archivos / Fotos** | Descarga manual a disco (`Directory`) sin trazabilidad de estado ni colas de subida de adjuntos. | **Tabla de Archivos / Media Queue** con estados (`PENDING`, `UPLOADING`, `SYNCED`), paths locales y soporte de reanudación. |
| **Resolución de Conflictos** | Inexistente (Riesgo de sobreescritura ciega o pérdida de datos). | **Control de Versiones / Timestamps** (`updated_at`, `version_vector`, `status`) y política determinista (LWW + bloqueo de registros validados). |

---

## 2. Sincronización Contextual Particionada por Proyecto y Campaña

En el flujo agrícola real, un encargado u operario opera dentro de un contexto delimitado. Descargar la totalidad de la base de datos de la empresa es ineficiente e innecesario.

```mermaid
graph TD
    LOGIN[Login de Usuario en App] --> AUTH{Autenticación OK}
    AUTH --> CTX[Contexto Asignado: projectId + campaignId Activa]
    CTX --> SYNC_PULL[Sincronización Downstream Acotada]

    subgraph DESCARGA_CONTEXTUAL["Datos Descargados Exclusivamente para el Proyecto/Campaña"]
        P1[Parcelas y Recintos de la Finca del Proyecto]
        P2[Trabajadores con Contrato Activo en el Proyecto / Cuadrillas]
        P3[Catálogo de Tareas y Labores de la Campaña]
        P4[Activos / Maquinaria asignada al Proyecto]
        P5[Almacenes y Stock asignados a la Finca]
        P6[Partes Diarios e Incidencias del Usuario / Proyecto]
    end

    SYNC_PULL --> DESCARGA_CONTEXTUAL
```

### Reglas de Partición de Datos:
1. **Filtro Estricto por `project_id` y `campaign_id`**:
   - Todo endpoint de sincronización delta exige `campaign_id` (o la lista de proyectos en usuarios con permisos multí-proyecto).
2. **Pase de Lista de Trabajadores**:
   - El encargado solo recibe la lista de trabajadores activos contratados o asignados a su proyecto.
   - **Sin carga biométrica**: Se han eliminado las dependencias de modelos TFLite, embeddings y descarga masiva de fotografías para IA. El pase de lista se realiza por selector visual con datos laborales (DNI, Nombre, Puesto, Cuadrilla habitual).

---

## 3. Compatibilidad Total con IDs Autoincrementales en Laravel / MySQL

Uno de los mayores desafíos al implementar Offline-First es evitar romper el esquema relacional existente de Laravel basado en `id INT/BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY`.

### 3.1. ¿Cómo se coordinan `client_uuid` y `server_id` entre Operario y Encargado?

Existe una distinción arquitectónica fundamental entre la **creación inicial offline (nacimiento de la entidad)** y las **modificaciones/validaciones posteriores entre distintos usuarios**:

| Concepto | Ámbito y Propósito | ¿Quién lo usa? |
| :--- | :--- | :--- |
| **`client_uuid`** | **Nacimiento e Idempotencia:** Identificador temporal generado en el móvil para enlazar registros hijos en local (ej. líneas de parcelas a una tarea) antes de tener red, y evitar duplicados en el INSERT inicial si la red cae durante la respuesta. | Solo el dispositivo creador (Operario) en el primer envío. |
| **`server_id`** (PK Autoincremental) | **Identidad Global y Negocio:** Clave primaria canónica (`id: 8459`) en la base de datos de Laravel. Es la referencia compartida universal para consultas, filtros, revisiones y validaciones. | Todos los actores: Operario, Encargado, Web y Backend. |
| **`mutation_id`** (Idempotency-Key) | **Control de Transacción de Actualización:** UUID que acompaña a cada operación UPDATE/VALIDATE en la cabecera HTTP para reintentos seguros. | El Encargado al modificar o validar. |

---

### 3.2. Ciclo de Vida Multi-Rol: Operario $\rightarrow$ Backend $\rightarrow$ Encargado

```mermaid
sequenceDiagram
    autonumber
    actor Operario as App Operario
    participant Server as Backend Laravel (MySQL)
    actor Encargado as App Encargado

    Note over Operario: FASE 1: Operario crea el Parte (Offline/Online)
    Operario->>Operario: Genera client_uuid = "uuid-op-01" (server_id = NULL)
    Operario->>Operario: Guarda en SQLite local (status: 'PENDING_VALIDATION')
    Operario->>Server: POST /api/app/daily-tasks { client_uuid: "uuid-op-01", worker_id: 10, hours: 7.5, ... }
    Server->>Server: INSERT en MySQL -> Asigna id autoincremental = 8459
    Server-->>Operario: 201 Created { id: 8459, client_uuid: "uuid-op-01" }
    Operario->>Operario: SQLite local: actualiza server_id = 8459, sync_status = 'SYNCED'

    Note over Server,Encargado: FASE 2: Encargado recibe el Parte para Revisión
    Server-)Encargado: WebSocket Reverb / Pull Delta: "daily_task.created" { id: 8459, projectId: 12 }
    Encargado->>Server: GET /api/app/daily-tasks?project_id=12&status=PENDING_VALIDATION
    Server-->>Encargado: Devuelve Lista con Parte { id: 8459, worker_id: 10, hours: 7.5, ... }
    Encargado->>Encargado: Guarda en SQLite del Encargado (server_id: 8459, status: 'PENDING_VALIDATION')

    Note over Encargado: FASE 3: Encargado Modifica y Valida (incluso Offline)
    Encargado->>Encargado: Corrige horas a 8.0 y cambia estado a 'VALIDATED'
    Encargado->>Encargado: Guarda en SQLite local y encola en sync_outbox:
    Note over Encargado: Outbox: PUT /api/app/daily-tasks/8459 { hours: 8.0, status: 'VALIDATED' }

    Note over Encargado,Server: FASE 4: Sincronización del Encargado
    Encargado->>Server: PUT /api/app/daily-tasks/8459 [Header Idempotency-Key: "uuid-mut-99"]
    Server->>Server: UPDATE daily_tasks SET hours = 8.0, status = 'VALIDATED' WHERE id = 8459
    Server-->>Encargado: 200 OK { id: 8459, status: 'VALIDATED', updated_at: '...' }
    Encargado->>Encargado: SQLite: sync_status = 'SYNCED'

    Note over Server,Operario: FASE 5: Notificación al Operario
    Server-)Operario: WebSocket Reverb: "daily_task.validated" { id: 8459 }
    Operario->>Operario: SQLite del Operario: actualiza id 8459 a 'VALIDATED' (Bloqueado para edición)
```

---

### 3.3. Conclusiones Técnicas del Flujo:
1. **El `client_uuid` cumple su cometido y se retira**:
   - Una vez que el backend recibe la creación del parte y emite el `id: 8459`, el `client_uuid` original del operario ya no interviene en la interacción con el encargado.
2. **El Encargado siempre trabaja sobre el `server_id`**:
   - Cuando el encargado visualiza, modifica, aprueba o rechaza el parte, la operación HTTP en la cola del encargado apunta directamente al endpoint con su ID canónico: `PUT /api/app/daily-tasks/8459` o `POST /api/app/daily-tasks/8459/validate`.
3. **¿Qué pasa si el Encargado está Offline cuando valida?**:
   - Como el encargado ya se había descargado previamente el registro con `server_id = 8459`, su base de datos local SQLite actualiza el registro inmediatamente (`status = 'VALIDATED'`, `sync_status = 'PENDING_UPDATE'`) y encola la petición `PUT` con destino al registro `8459`. Al recuperar cobertura, se despacha la validación al backend.

---

### 3.4. Adaptaciones Mínimas Requeridas en el Backend Laravel:
1. **Columna `client_uuid` indexada**:
   - En las tablas que reciben inserciones desde la app (`daily_crews`, `daily_tasks`, `tickets`, `ticket_comments`):
     ```php
     $table->uuid('client_uuid')->nullable()->unique()->after('id');
     ```
   - Si el backend recibe una petición con un `client_uuid` que ya existe (reintento por corte de red tras insertar), Laravel responde idempotentemente devolviendo el registro existente sin duplicarlo.
2. **Tabla Central de Control de Cambios / Changelog (`sync_changelog`)**:
   - En lugar de consultar múltiples tablas con `updated_at`, Laravel puede mantener una tabla ligera de eventos de cambio:
     ```php
     Schema::create('sync_changelog', function (Blueprint $table) {
         $table->bigIncrements('id');
         $table->unsignedBigInteger('project_id')->index();
         $table->unsignedBigInteger('campaign_id')->nullable()->index();
         $table->string('entity_type', 50); // 'worker', 'plot', 'daily_task', 'asset'
         $table->unsignedBigInteger('record_id'); // ID autoincremental de la entidad
         $table->enum('action', ['INSERT', 'UPDATE', 'DELETE']);
         $table->timestamp('created_at')->useCurrent()->index();
     });
     ```
   - **Beneficio**: El endpoint `GET /api/app/sync/delta` solo consulta esta tabla por `created_at > $last_sync_timestamp` y `project_id = $user->project_id`, logrando consultas inmediatas (< 20ms) sin escaneos completos.

---

## 4. Integración de WebSockets en Laravel (Laravel Reverb) y Flutter

### 4.1. Viabilidad y Arquitectura en Laravel
A partir de Laravel 11, el ecosistema cuenta con **Laravel Reverb**, un servidor de WebSockets oficial, ultrarrápido, de primer nivel y 100% compatible con el protocolo Pusher.

- **Ventajas de Laravel Reverb**:
  - Cero dependencias externas o servicios SaaS de pago (corre directamente en el servidor de la empresa o contenedor Docker).
  - Integración nativa con los eventos de Laravel (`ShouldBroadcastNow` / `ShouldBroadcast`).
  - Autenticación automática de canales privados mediante JWT / Sanctum (`routes/channels.php`).

```mermaid
graph TB
    subgraph BACKEND_LARAVEL["Backend Laravel (api_2026)"]
        EVENT[Evento de Negocio: WorkerAssigned / TaskValidated]
        BROADCAST[Laravel Broadcasting]
        REVERB[Laravel Reverb WebSocket Server :8080]

        EVENT --> BROADCAST
        BROADCAST --> REVERB
    end

    subgraph MOBILE_APP["agrogenil-app (Flutter)"]
        WS_CLIENT[Pusher Channels Flutter / WebSocket Client]
        HEARTBEAT[Heartbeat & Latency Monitor]
        INVALIDATOR[Cache Invalidation Handler]
        SYNC_ENGINE[SyncManager]

        WS_CLIENT --> HEARTBEAT
        WS_CLIENT --> INVALIDATOR
        INVALIDATOR -->|Dispara Pull Delta específico| SYNC_ENGINE
    end

    REVERB <==>|Canal Privado Seguro: private-project.{projectId}| WS_CLIENT
```

### 4.2. Doble Propósito del WebSocket en la App Móvil:

#### A. Detección Activa del Estado de Conexión Real (Heartbeat / Health Check)
- El paquete nativo de conectividad del móvil (`connectivity_plus`) solo indica si la antena Wi-Fi o 4G está encendida, pero **no garantiza que haya salida a internet ni que el servidor Laravel esté operativo**.
- **Heartbeat del Socket**:
  - El cliente mantiene una conexión persistente. Si el socket se desconecta o deja de recibir *pings* en un intervalo definido (ej. 15 segundos), la app cambia su estado visual a **`OFFLINE`**.
  - En cuanto el socket reconecta y completa el handshake autenticado, la app pasa a **`ONLINE`** y dispara automáticamente el vaciado de la cola `sync_outbox`.

#### B. Notificación Ligera de Cambios (Invalidación de Caché sin Saturar la Red)
- **Principio Fundamental**: El WebSocket **NUNCA** debe transportar payloads pesados de datos (anti-patrón en redes móviles inestables).
- El WebSocket solo emite **señales breves de invalidación**:
  ```json
  {
    "event": "entity.updated",
    "data": {
      "entity": "workers",
      "projectId": 12,
      "timestamp": 1728385200
    }
  }
  ```
- **Reacción de la App**:
  1. Al recibir `entity.updated`, el `SyncManager` comprueba si el usuario está actualmente en ese `projectId`.
  2. Si coincide, solicita un `pullDelta(entity: 'workers', since: lastTimestamp)`.
  3. Actualiza la tabla SQLite local de forma atómica.
  4. Los `Stream` de Drift notifican a los Cubits y la interfaz se refresca sin parpadeos.

---

## 5. Esquema de Persistencia Local Optimizado (SQLite / Drift)

### 5.1. Tablas Maestras (Solo Lectura - Filtradas por Proyecto)
- **`projects`** & **`campaigns`**: Datos del proyecto y campaña activa asignados.
- **`plots`** & **`plot_polygons`**: Fincas, parcelas y recintos del proyecto.
- **`workers`** (con **Contrato Activo**): Trabajadores vinculados al proyecto con su **contrato vigente únicamente** (incluye `active_contract_id`, `position_id`/puesto y `contract_type_id` vigentes; se omite el histórico laboral).
- **`assets`**: Tractores y aperos disponibles para el proyecto.
- **`task_types`** & **`task_definitions`**: Labores agrícolas autorizadas.
- **`warehouses`** & **`products`**: Almacenes y productos de la explotación.

### 5.2. Tablas Operativas Locales (Lectura/Escritura con Correlación de IDs)

```sql
-- Partes Diarios de Cuadrilla
CREATE TABLE local_daily_crews (
    local_id VARCHAR(36) PRIMARY KEY,      -- UUID v4 generado en cliente
    server_id INTEGER NULL,                 -- ID autoincremental de Laravel MySQL
    project_id INTEGER NOT NULL,
    campaign_id INTEGER NOT NULL,
    crew_id INTEGER NOT NULL,
    manijero_id INTEGER NOT NULL,
    date TEXT NOT NULL,                     -- Formato YYYY-MM-DD
    status VARCHAR(20) NOT NULL,            -- 'DRAFT', 'VALIDATED'
    sync_status VARCHAR(20) NOT NULL,       -- 'SYNCED', 'PENDING_INSERT', 'PENDING_UPDATE'
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

-- Trabajadores asignados a la cuadrilla diaria
CREATE TABLE local_daily_crew_workers (
    local_id VARCHAR(36) PRIMARY KEY,
    crew_local_id VARCHAR(36) NOT NULL REFERENCES local_daily_crews(local_id) ON DELETE CASCADE,
    worker_id INTEGER NOT NULL,             -- ID maestro del trabajador
    task_type_id INTEGER NOT NULL,
    hours REAL NOT NULL,
    sync_status VARCHAR(20) NOT NULL
);

-- Partes Diarios de Tareas Individuales
CREATE TABLE local_daily_tasks (
    local_id VARCHAR(36) PRIMARY KEY,
    server_id INTEGER NULL,
    project_id INTEGER NOT NULL,
    campaign_id INTEGER NOT NULL,
    worker_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    task_type_id INTEGER NOT NULL,
    vehicle_id INTEGER NULL,
    implement_id INTEGER NULL,
    fuel_liters REAL NULL,
    hours REAL NOT NULL,
    status VARCHAR(20) NOT NULL,
    sync_status VARCHAR(20) NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

-- Bandeja de Salida Transaccional (Outbox)
CREATE TABLE sync_outbox (
    id VARCHAR(36) PRIMARY KEY,             -- UUID de la mutación (Idempotency-Key)
    entity_type VARCHAR(50) NOT NULL,        -- 'DAILY_CREW', 'DAILY_TASK', 'TICKET'
    entity_local_id VARCHAR(36) NOT NULL,
    operation VARCHAR(10) NOT NULL,          -- 'CREATE', 'UPDATE', 'DELETE'
    endpoint VARCHAR(255) NOT NULL,          -- '/api/app/daily-crews'
    http_method VARCHAR(10) NOT NULL,        -- 'POST', 'PUT'
    payload TEXT NOT NULL,                   -- JSON DTO
    created_at INTEGER NOT NULL,
    attempts INTEGER DEFAULT 0,
    last_error TEXT NULL,
    status VARCHAR(20) NOT NULL              -- 'QUEUED', 'PROCESSING', 'FAILED'
);

-- Cola de Subida de Archivos / Albaranes / Fotos de Incidencias
CREATE TABLE media_sync_queue (
    id VARCHAR(36) PRIMARY KEY,
    entity_type VARCHAR(50) NOT NULL,        -- 'TICKET_IMAGE', 'CREW_INVOICE'
    entity_local_id VARCHAR(36) NOT NULL,
    local_file_path TEXT NOT NULL,
    remote_url TEXT NULL,
    status VARCHAR(20) NOT NULL,             -- 'PENDING', 'UPLOADING', 'UPLOADED', 'FAILED'
    created_at INTEGER NOT NULL
);
```

---

## 6. Observabilidad, Trazabilidad de Logs, Conciliación y Panel de Monitoreo (Mini-Grafana)

En un sistema crítico desconectado con decenas de operarios en campo, la visibilidad en tiempo real del estado de la sincronización, los errores y la salud de las conexiones es obligatoria para el equipo de soporte, sistemas y responsables de campo.

```mermaid
graph TB
    subgraph OBSERVABILIDAD["Ecosistema de Observabilidad y Telemetría"]
        APP_LOGS[App Móvil: SQLite sync_errors_log]
        LARAVEL_AUDIT[Backend Laravel: sync_audit_logs + sync_conflicts]
        REVERB_MONITOR[Laravel Reverb Pulse / WebSocket Stats]
        DASHBOARD[Dashboard de Control CRM / Mini-Grafana]

        APP_LOGS -->|Telemetría Push al reconectar| LARAVEL_AUDIT
        REVERB_MONITOR --> DASHBOARD
        LARAVEL_AUDIT --> DASHBOARD
    end
```

---

### 6.1. Sistema de Logs Estructurados y Trazabilidad

#### A. En la App Móvil (Flutter / SQLite)
La app mantiene una tabla local `sync_errors_log` para no perder trazas si los fallos ocurren sin cobertura:

```sql
CREATE TABLE sync_errors_log (
    id VARCHAR(36) PRIMARY KEY,
    mutation_id VARCHAR(36) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    endpoint VARCHAR(255) NOT NULL,
    http_status INTEGER NOT NULL,          -- 0 (Sin red), 422 (Validación), 409 (Conflicto), 500 (Error Servidor)
    error_message TEXT NOT NULL,
    request_payload TEXT NOT NULL,
    response_body TEXT NULL,
    created_at INTEGER NOT NULL,
    reported_to_server INTEGER DEFAULT 0  -- 0: Pendiente de reportar, 1: Reportado
);
```
- **Volcado de Telemetría**: Cuando la app tiene conexión de alta calidad, el `SyncManager` envía en background los errores no reportados mediante `POST /api/app/telemetry/sync-errors`.

#### B. En el Backend Laravel (`sync_audit_logs`)
Cada intento de sincronización entrante (éxito o fallo) queda auditado en MySQL:

```php
Schema::create('sync_audit_logs', function (Blueprint $table) {
    $table->bigIncrements('id');
    $table->unsignedBigInteger('user_id')->index();
    $table->unsignedBigInteger('project_id')->index();
    $table->string('device_id', 100)->index();
    $table->string('app_version', 20);
    $table->uuid('client_uuid')->nullable()->index();
    $table->string('entity_type', 50);
    $table->string('action', 20); // INSERT, UPDATE, VALIDATE
    $table->string('status', 20); // SUCCESS, NETWORK_RETRY, VALIDATION_ERROR, CONFLICT
    $table->unsignedSmallInteger('http_code');
    $table->integer('latency_ms');
    $table->json('error_details')->nullable();
    $table->timestamp('created_at')->useCurrent()->index();
});
```

---

### 6.2. Mecanismos de Conciliación de Errores y Conflictos

No todos los errores son iguales. El sistema implementa una matriz de resolución según la naturaleza del fallo:

```mermaid
graph TD
    ERROR[Error de Sincronización Detectado] --> TIPO{Tipo de Error}

    TIPO -->|Corte de Red / 502 / 503 / Timeout| E1[Error Transitorio]
    E1 --> SOL1[Reintento Automático con Backoff Exponencial en App]

    TIPO -->|409 Conflict: Registro ya validado/cerrado| E2[Conflicto de Concurrencia]
    E2 --> SOL2[Bandeja de Conflictos en Backend + Notificación CRM]

    TIPO -->|422 Unprocessable: Datos incongruentes/solapes| E3[Error de Validación de Negocio]
    E3 --> SOL3[Devolución a App como 'REJECTED_WITH_REASON' para corrección]
```

#### Modos de Conciliación:
1. **Resolución Automática Determinista**:
   - Para datos acumulativos (ej. litros de combustible gastados, horas totales): si el registro base no ha cambiado, se aplica *Last-Write-Wins* con timestamp UTC del servidor.
2. **Conciliación Asistida desde el CRM (Bandeja `sync_conflicts`)**:
   - Si un operario imputó horas a una parcela que fue reasignada mientras estaba offline, el registro entra en la bandeja de **Conflictos de Sincronización** del CRM.
   - El administrador ve una comparativa visual de *"Datos del Operario"* vs *"Estado Actual en Servidor"* y puede:
     - **Aprobar con ajuste**: Asignar la parcela correcta en un clic.
     - **Rechazar con comentario**: El parte se marca como rechazado y el operario recibe la explicación en su app.
3. **Corrección en el Dispositivo Móvil**:
   - La entidad cambia su estado local a `REJECTED_PENDING_CORRECTION`. La app muestra un badge de alerta al usuario con el motivo del rechazo para que corrija los campos y vuelva a pulsar "Guardar".

---

### 6.3. Panel de Monitorización en el CRM / Backend ("Mini-Grafana")

Para tener visibilidad operativa total sin necesidad de desplegar una infraestructura pesada externa de Grafana/Prometheus en esta fase, Laravel provee un **Dashboard de Salud y Telemetría** integrado en el CRM (o accesible vía API):

```mermaid
graph LR
    subgraph DASHBOARD_METRICAS["Panel de Control / Mini-Grafana (CRM)"]
        W1[🟢 1. Estado de Conexiones en Vivo<br>• Conexiones Reverb Activas<br>• Dispositivos Online vs Offline<br>• Latencia media de Socket]
        W2[📊 2. Salud de Sincronización<br>• % Tasa de Éxito de Sync<br>• Peticiones / Minuto<br>• Volumen de Outbox Pendiente]
        W3[⚠️ 3. Centro de Alertas y Conflictos<br>• Conflictos 409/422 no resueltos<br>• Dispositivos > 24h sin sincronizar<br>• Errores 500 del servidor]
        W4[📱 4. Inventario de Dispositivos<br>• Usuario / Proyecto asignado<br>• Versión de la App instalada<br>• Última fecha de sincronización]
    end
```

#### Endpoints de Backend para el Panel de Telemetría:
1. **`GET /api/admin/telemetry/overview`**:
   - Devuelve KPIs consolidados en tiempo real:
     ```json
     {
       "online_devices": 38,
       "offline_devices": 12,
       "sync_success_rate_24h": 99.4,
       "pending_conflicts_count": 3,
       "avg_sync_latency_ms": 145,
       "active_reverb_channels": 8
     }
     ```
2. **`GET /api/admin/telemetry/devices`**:
   - Listado tabular de todos los terminales móviles, con filtros por proyecto, versión de la app y estado de conexión (conectado al socket o desconectado).
3. **`GET /api/admin/telemetry/conflicts`** y **`POST /api/admin/telemetry/conflicts/{id}/resolve`**:
   - Gestión de la bandeja de discrepancias e historial de resoluciones de conflictos.

---

## 7. Flujo de Trabajo y Ciclo de Vida de la Aplicación

```mermaid
stateDiagram-v2
    [*] --> IniciarApp
    IniciarApp --> LoginUsuario

    state LoginUsuario {
        VerificarCredenciales --> ObtenerContexto: Devuelve projectId + campaignId
    }

    ObtenerContexto --> IniciarSocket: Conectar Laravel Reverb (private-project.{id})
    IniciarSocket --> SincronizacionInicial: Pull Delta Maestros del Proyecto
    SincronizacionInicial --> AppLista: Datos en SQLite (Drift)

    state AppLista {
        OperacionUsuario --> GuardarEnSQLite: Transacción ACID Local
        GuardarEnSQLite --> EncolarOutbox: Registro en sync_outbox
        
        state MotorSync {
            EscucharConexion --> VaciarOutbox: Envío Push con Idempotency-Key
            EscucharSocket --> PullDelta: Invalida y actualiza maestros
            RegistrarTelemetria --> EnviarLogs: Reporte de fallos a sync_audit_logs
        }
    }
```

---

## 8. Plan de Acción Técnico para la Refactorización

1. **Backend (`api_2026` / Laravel)**:
   - Añadir columna `client_uuid` indexada en tablas transaccionales.
   - Crear migraciones y modelos para `sync_changelog`, `sync_audit_logs` y `sync_conflicts`.
   - Instalar y configurar **Laravel Reverb** (`php artisan install:broadcasting`) y definir canal `private-project.{projectId}`.
   - Construir endpoints del panel de telemetría y conciliación (`/api/admin/telemetry/*`).
   - Adaptar endpoints POST para soportar `Idempotency-Key` en cabeceras.
2. **Frontend (`agrogenil-app` / Flutter)**:
   - Instalar dependencias de persistencia: `drift`, `drift_flutter`, `sqlite3_flutter_libs`, `pusher_channels_flutter`.
   - Diseñar la base de datos `AppDatabase` con DAOs independientes por módulo y tablas `sync_outbox`, `media_sync_queue` y `sync_errors_log`.
   - Implementar `SyncManager` con gestión de `sync_outbox`, backoff exponencial, telemetría y listener del socket Reverb.
   - Conectar los Cubits (`MasterCubit`, `TasksCubit`, `CrewsDiaryCubit`, etc.) directamente a los `Stream` de Drift.
