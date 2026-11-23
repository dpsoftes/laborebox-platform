## **TAREA 1: INFRAESTRUCTURA DE WEBSOCKETS EN TIEMPO REAL (LARAVEL REVERB)**

**Descripción General:**
Implementar la capa de comunicación bidireccional mediante Laravel Reverb (protocolo Pusher) en `api_2026` para dotar a `agrogenil-app` de detección activa de conectividad (*Heartbeat*) y recepción instantánea de señales de invalidación de datos maestros (*Cache Invalidation Signals*) cuando se producen cambios desde el CRM de oficina.

---

## **SUBTAREA 1.1: `POST /api/broadcasting/auth` (AUTENTICACIÓN DE CANALES PRIVADOS WEBSOCKET)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Laravel Reverb y el protocolo Pusher exigen que los canales privados (`private-project.{projectId}`, `private-user.{userId}`) validen criptográficamente que el cliente que intenta suscribirse tiene una sesión activa y autorización para acceder a los datos de ese proyecto agrícola.
- **¿Para qué?** Este endpoint recibe el `socket_id` generado por Reverb y el `channel_name` al que se suscribe la app móvil. Valida el token JWT de la cabecera `Authorization`, comprueba que el usuario pertenezca o tenga asignado el `projectId` y genera la firma HMAC-SHA256 (`auth`) requerida para autorizar la suscripción.

**Reglas de Negocio y Restricciones:**

1. **Validación de Proyecto:** Si el canal es `private-project.{projectId}`, el usuario debe tener una relación activa en `user_projects` para ese ID o poseer roles globales (`admin`, `superadmin`, `tecnico_agricola`). Si no, se retorna `403 Forbidden`.
2. **Canal de Usuario:** Si el canal es `private-user.{userId}`, el `userId` debe coincidir exactamente con el ID del usuario autenticado en el token JWT.

- **Método:** `POST`
- **Ruta:** `/api/broadcasting/auth`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload (`BroadcastingAuthRequest`):**

```json
{
  "socket_id": "123456.789012",
  "channel_name": "private-project.12"
}
```

- **Respuesta `200 OK`:**

```json
{
  "auth": "agrogenil_key_2026:3a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p"
}
```

- **Respuesta `403 Forbidden`:**

```json
{
  "error": true,
  "message": "FORBIDDEN_PROJECT_ACCESS",
  "data": null
}
```

---

## **SUBTAREA 1.2: PROTOCOLO DE CONEXIÓN, HEARTBEAT Y CICLO DE CANALES**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El plugin de conectividad nativo del móvil (`connectivity_plus`) solo detecta si la antena WiFi o 4G está encendida, pero no sabe si el servidor backend responde o si la conexión a internet es real.
- **¿Para qué?** Define el protocolo de *Heartbeat* (ping/pong cada 15s) entre la app móvil y el puerto WebSocket de Reverb (`:8080`). La pérdida de 2 pings conmuta la app a estado `OFFLINE` de inmediato. Al reconectar y recibir `pusher:connection_established`, la app pasa a `ONLINE` y dispara automáticamente el vaciado de `sync_outbox`.

**Especificación del Handshake y Heartbeat:**

1. **Handshake WS Inicial:**
   ```http
   GET ws://laborebox.local:8080/app/agrogenil_key_2026?protocol=7&client=js&version=8.4.0&flash=false
   ```
2. **Respuesta de Bienvenida de Reverb:**
   ```json
   {
     "event": "pusher:connection_established",
     "data": "{\"socket_id\":\"89421.512398\",\"activity_timeout\":30}"
   }
   ```
3. **Heartbeat (Ping / Pong cada 15 segundos):**
   - Cliente envía: `{"event":"pusher:ping","data":{}}`
   - Servidor responde: `{"event":"pusher:pong","data":{}}`

---

## **SUBTAREA 1.3: CATÁLOGO DE EVENTOS DE BROADCAST EMITIDOS POR REVERB**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El socket nunca debe transportar payloads pesados de datos sobre redes móviles inestables (evita congestión y pérdida de paquetes).
- **¿Para qué?** Emite señales breves y ultraligeras de invalidación (*Cache Invalidation Signals*) para que la app solicite un *Delta Pull* específico de la entidad modificada.

**Eventos Estándar:**

1. **`master.data.updated` (Canal: `private-project.{projectId}`):**
   ```json
   {
     "event": "master.data.updated",
     "channel": "private-project.12",
     "data": {
       "entity": "workers",
       "project_id": 12,
       "last_changelog_id": 94821,
       "action": "UPDATE",
       "timestamp": 1728385200
     }
   }
   ```
2. **`sync.conflict.detected` (Canal: `private-user.{userId}`):**
   ```json
   {
     "event": "sync.conflict.detected",
     "channel": "private-user.45",
     "data": {
       "conflict_id": 108,
       "entity_type": "stock_movements",
       "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf6",
       "reason": "INSUFFICIENT_STOCK"
     }
   }
   ```

---

---

## **TAREA 2: ENDPOINTS DE SINCRONIZACIÓN DE TABLAS EXISTENTES (`api_2026`)**

**Descripción General:**
Implementar los endpoints REST de sincronización descendente (*Downstream Pull*) para transferir los datos de las tablas **actualmente existentes** en el backend `api_2026` hacia la base de datos local SQLite ([Drift](https://drift.simonbinder.eu/)) de `agrogenil-app`.

---

## **SUBTAREA 2.1: `POST /api/app/sync/bootstrap` (CARGA INICIAL COMPLETA DE CONTEXTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Tras instalar la app o iniciar sesión con un nuevo usuario, la base de datos SQLite local está vacía. Es necesario descargar en un único payload optimizado y comprimido todos los datos maestros del proyecto y campaña asignados.
- **¿Para qué?** Extrae y devuelve los registros vigentes de las tablas existentes en `api_2026` (`subjects`, `contracts`, `farms`, `sigpac_plots`, `layer_parcel_crops`, `assets`, `warehouses`, `phytosanitary_products`, `fertilizer_products`, `tasks` y `warehouse_stocks`), entregando el cursor `last_changelog_id` y `server_timestamp` para sincronizaciones posteriores.

**Reglas de Negocio y Restricciones:**

1. **Trabajadores y Contratos Vigentes:** Solo se devuelven contratos cuyo `project_id` coincida con el solicitado, con `is_active = true` y sus rangos de fechas (`start_date`, `termination_date`), omitiendo históricos antiguos. Se incluyen datos del sujeto vinculado (`name`, `last_names`, `tax_id`/DNI) y su proveedor/ETT (`provider_subject_id`).
2. **Partición Geográfica:** Solo se devuelven fincas (`farms`), parcelas SIGPAC (`sigpac_plots`) y recintos de cultivo (`layer_parcel_crops`) de la campaña activa del proyecto.

- **Método:** `POST`
- **Ruta:** `/api/app/sync/bootstrap`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`SyncBootstrapRequest`):**

```json
{
  "project_id": 12
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "BOOTSTRAP_SUCCESSFUL",
  "data": {
    "server_timestamp": "2026-10-08T11:00:00.000Z",
    "last_changelog_id": 94820,
    "project": {
      "id": 12,
      "name": "Finca El Genil",
      "timezone": "Europe/Madrid"
    },
    "campaigns": [
      {
        "id": 3,
        "project_id": 12,
        "name": "Campaña Olivar 2026/2027",
        "campaign_base": "2026",
        "start_date": "2026-01-01",
        "end_date": "2026-12-31",
        "is_active": true
      }
    ],
    "workers": [
      {
        "id": 105,
        "subject_id": 204,
        "name": "Juan",
        "last_names": "Pérez Gómez",
        "national_id": "12345678Z",
        "supplier_id": 40,
        "supplier_name": "AgroSur ETT",
        "position_id": 2,
        "position_name": "Tractorista Especialista",
        "contract_start_date": "2026-01-15",
        "contract_end_date": null,
        "is_active": true
      }
    ],
    "suppliers": [
      {
        "id": 40,
        "name": "AgroSur ETT S.L.",
        "tax_id": "B12345678",
        "supplier_type": "ETT",
        "is_active": true
      }
    ],
    "farms": [
      {
        "id": 8,
        "campaign_id": 3,
        "name": "Finca Principal Norte",
        "parcels": [
          {
            "id": 51,
            "name": "Parcela 104 - Olivar Superintensivo",
            "sigpac_code": "04-013-0-0-1-104",
            "area_ha": 14.5000,
            "crop_type_name": "Olivar",
            "variety_name": "Picual",
            "geojson_geometry": "{\"type\":\"Polygon\",\"coordinates\":[[[-4.51,37.81],[-4.50,37.81],[-4.50,37.80],[-4.51,37.81]]]}"
          }
        ]
      }
    ],
    "assets": [
      {
        "id": 15,
        "name": "Tractor John Deere 6120M",
        "code": "TRAC-01",
        "asset_type": "TRACTOR",
        "is_active": true
      }
    ],
    "tasks": [
      {
        "id": 101,
        "code": "101",
        "name": "Recolección Mecanizada",
        "task_type_id": 1,
        "requires_vehicle": true,
        "requires_fuel": true,
        "cost_units": ["HOUR", "KG"]
      }
    ],
    "warehouses": [
      {
        "id": 2,
        "name": "Almacén Central Fitosanitarios",
        "stocks": [
          {
            "id": 88,
            "product_type": "PHYTOSANITARY",
            "product_id": 14,
            "product_name": "Cobre Nordox 75 WG",
            "package_type": "SACO",
            "unit_capacity": 5.0000,
            "base_unit": "KG",
            "units_available": 12.00,
            "total_stock_net": 60.0000,
            "batch_number": "L-2026-A1"
          }
        ]
      }
    ]
  }
}
```

---

## **SUBTAREA 2.2: `GET /api/app/sync/delta` (DESCARGA INCREMENTAL CON CURSOR SINCE_ID)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cuando el usuario vuelve a abrir la app al día siguiente o se reconecta tras perder cobertura, descargar toda la base de datos es ineficiente y consume datos móviles innecesariamente.
- **¿Para qué?** Consulta la tabla `sync_changelog` donde `project_id = :project_id AND id > :since_id` y devuelve de forma atómica y ultraligera (< 5 KB) exclusivamente los registros modificados (`upsert`) o eliminados (`delete_ids`) desde la última sincronización.

**Reglas de Negocio y Restricciones:**

1. **Cursor Estricto:** La consulta se realiza por el ID de secuencia `since_id` (High Watermark). El backend retorna el nuevo `last_changelog_id`.
2. **Límite de Lote:** Máximo 500 novedades por petición (`LIMIT 500`). Si hay más de 500 registros, el flag `has_more` viaja en `true` para que el móvil continúe el drenaje en el siguiente ciclo.

- **Método:** `GET`
- **Ruta:** `/api/app/sync/delta?project_id={projectId}&since_id={sinceId}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Parámetros Query:**
  - `project_id` (`integer`, obligatorio): ID del proyecto
  - `since_id` (`integer`, obligatorio): Último `id` de `sync_changelog` registrado en el móvil
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "DELTA_SYNC_SUCCESSFUL",
  "data": {
    "server_timestamp": "2026-10-08T13:00:00.000Z",
    "last_changelog_id": 94835,
    "has_more": false,
    "changes": {
      "workers": {
        "upsert": [
          {
            "id": 105,
            "name": "Juan",
            "last_names": "Pérez Gómez",
            "position_name": "Encargado de Campo",
            "contract_start_date": "2026-01-15",
            "contract_end_date": "2026-10-08",
            "is_active": true
          }
        ],
        "delete_ids": []
      },
      "warehouse_stocks": {
        "upsert": [
          {
            "id": 88,
            "units_available": 10.00,
            "total_stock_net": 50.0000
          }
        ],
        "delete_ids": []
      },
      "assets": {
        "upsert": [],
        "delete_ids": [19]
      }
    }
  }
}
```

---

---

## **TAREA 3: ENDPOINTS DE MUTACIÓN Y ESCRITURA EN TABLAS EXISTENTES (`api_2026`)**

**Descripción General:**
Implementar los endpoints de subida (*Push Mutations*) con soporte nativo de **`client_uuid`** para las tablas transaccionales que ya existen en el backend `api_2026` (`stock_movements` y `delivery_notes`), asegurando idempotencia ante reintentos de red.

---

## **SUBTAREA 3.1: `POST /api/app/stocks/movements` (REGISTRO IDEMPOTENTE DE CONSUMOS DE ALMACÉN EN CAMPO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cuando un tractorista o aplicador imputa un gasto de fitosanitario, abono o gasoil en campo sin cobertura, la app descuenta el stock en SQLite local y encola la petición en `sync_outbox`.
- **¿Para qué?** Inserta el registro en la tabla existente `stock_movements` y actualiza las existencias en `warehouse_stocks` o `tanks`. Si el `client_uuid` ya existe en el backend, devuelve el registro existente (`200 OK`) sin volver a descontar el stock por segunda vez.
- **Método:** `POST`
- **Ruta:** `/api/app/stocks/movements`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`StockMovementAppCreateRequest`):**

```json
{
  "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf6",
  "project_id": 12,
  "target_type": "WAREHOUSE",
  "target_id": 2,
  "product_type": "PHYTOSANITARY",
  "phytosanitary_product_id": 14,
  "movement_type": "OUT_TASK",
  "quantity": 10.0000,
  "unit_measure": "KG",
  "origin_type": "TASK_LOG",
  "origin_id": null,
  "reason": "Aplicación preventiva cobre parcela 104"
}
```

- **Respuesta `201 Created` (o `200 OK` si es duplicado idempotente):**

```json
{
  "error": false,
  "message": "STOCK_MOVEMENT_RECORDED",
  "data": {
    "id": 412,
    "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf6",
    "project_id": 12,
    "target_id": 2,
    "quantity": 10.0000,
    "resulting_stock": 50.0000,
    "created_at": "2026-10-08T13:15:00Z"
  }
}
```

---

## **SUBTAREA 3.2: `POST /api/app/delivery-notes` (CREACIÓN DE ALBARANES DE ENTRADA DESDE MÓVIL)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** La recepción de cubas de gasoil o palets de abono en finca puede realizarse por el encargado directamente en campo.
- **¿Para qué?** Crea la cabecera en `delivery_notes` y sus líneas en `delivery_note_items` de forma transaccional, asociando el `client_uuid` para evitar duplicidad de recepciones si hay cortes de red.
- **Método:** `POST`
- **Ruta:** `/api/app/delivery-notes`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`DeliveryNoteAppCreateRequest`):**

```json
{
  "client_uuid": "e72b4c1a-8e2d-4f11-b852-11a0c91e7ce8",
  "project_id": 12,
  "supplier_id": 40,
  "delivery_note_number": "ALB-2026-0941",
  "reception_date": "2026-10-08",
  "items": [
    {
      "target_type": "WAREHOUSE",
      "target_id": 2,
      "product_type": "PHYTOSANITARY",
      "phytosanitary_product_id": 14,
      "product_name": "Cobre Nordox 75 WG",
      "package_type": "SACO",
      "unit_capacity": 5.0000,
      "base_unit": "KG",
      "quantity": 10.00,
      "total_net_quantity": 50.0000,
      "batch_number": "L-2026-A2"
    }
  ]
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "DELIVERY_NOTE_CREATED",
  "data": {
    "id": 85,
    "client_uuid": "e72b4c1a-8e2d-4f11-b852-11a0c91e7ce8",
    "project_id": 12,
    "status": "DRAFT",
    "items_count": 1,
    "created_at": "2026-10-08T13:20:00Z"
  }
}
```

---

---

## **TAREA 4: TELEMETRÍA Y OBSERVABILIDAD MÓVIL**

**Descripción General:**
Implementar el endpoint de subida de trazas de error y telemetría de red para alimentar la tabla `sync_audit_logs` en el backend.

---

## **SUBTAREA 4.1: `POST /api/app/telemetry/sync-logs` (VOLCADO MASIVO DE AUDITORÍA Y TRAZAS DE RED)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Cuando ocurren errores de sincronización o cortes en campo, los dispositivos almacenan las trazas localmente en `sync_errors_log`. El equipo de soporte necesita visibilidad centralizada de estos incidentes.
- **¿Para qué?** Cuando el dispositivo recupera buena cobertura, envía en background un lote de trazas de auditoría (`sync_audit_logs`) para registrar latencias, versiones de app, fallos HTTP y tiempos de respuesta.
- **Método:** `POST`
- **Ruta:** `/api/app/telemetry/sync-logs`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload (`TelemetrySyncLogsRequest`):**

```json
{
  "device_id": "Pixel-7A-Android-14",
  "app_version": "2.4.1+45",
  "logs": [
    {
      "project_id": 12,
      "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf6",
      "entity_type": "stock_movements",
      "action": "PUSH_MUTATION",
      "status": "NETWORK_RETRY",
      "http_code": 0,
      "latency_ms": 5000,
      "error_details": { "message": "SocketTimeoutException" },
      "created_at": "2026-10-08T11:30:00Z"
    }
  ]
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "TELEMETRY_RECORDED",
  "data": {
    "processed_count": 1
  }
}
```
