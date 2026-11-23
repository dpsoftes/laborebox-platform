# Auditoría Técnica y Brecha de Implementación: Fases 0, 1 y 2
## Conexión Frontend Móvil (`agrogenil-app`) vs. Backend (`api_2026` — Rama `local-paco`)

**Fecha de Auditoría:** 4 de Noviembre de 2026  
**Rama Backend Activa:** `local-paco` (fusionada y al día con `develop`)  
**Alcance:** Fases 0 (Cimientos de Red & Mocks), 1 (Persistencia SSoT & Sockets) y 2 (Auth, Roles & Bootstrap de Sync)  
**Objetivo:** Matriz definitiva de qué componentes y endpoints están plenamente operativos en el backend y qué tareas técnicas específicas faltan en la aplicación móvil y en el backend para dar por concluidas las Fases 0, 1 y 2 e iniciar la Fase 3 sobre cimientos firmes.

---

## 1. Diagnóstico de la Rama Backend (`api_2026` / `local-paco`)

Tras fusionar `develop` en `local-paco`, el backend dispone de una implementación madura, probada y completa de toda la infraestructura de sincronización y tiempo real:

```mermaid
graph TD
    subgraph BACKEND_LOCAL_PACO["api_2026 (Rama: local-paco)"]
        direction TB
        B_AUTH["POST /api/auth/login<br>(con assigned_projects en UserResource)"]
        B_REVERB["Laravel Reverb Activo<br>+ POST /api/broadcasting/auth (HMAC-SHA256)"]
        B_EVENT["SyncChangelogWriter -> emite MasterDataUpdatedEvent<br>(Canal: private-project.{id} / Evento: master.data.updated)"]
        B_BOOT["POST /api/app/sync/bootstrap<br>(Contexto integral: Proyectos, Cuadrillas/Workers, Parcelas, Activos, Tareas, Almacenes)"]
        B_DELTA["GET /api/app/sync/delta<br>(Drenaje incremental por cursor since_id, LIMIT 500, has_more)"]
    end

    subgraph APP_FLUTTER["agrogenil-app (Estado Actual)"]
        direction TB
        A_AUTH["ApiClient + AuthInterceptor OK<br>PERO: UserDto ignora assigned_projects"]
        A_SOCKET["ReverbSocketClient básico (ws://)<br>SIN suscripción privada, SIN heartbeat, SIN backoff"]
        A_OUTBOX["SyncEngine (SQLite) OK en tests<br>PERO: Desconectado del ciclo de vida de la app"]
        A_PULL["syncBootstrap() INEXISTENTE en código<br>(drift sin tablas de activos/tareas/stocks)"]
    end

    B_AUTH -.->|Payload entregado pero ignorado| A_AUTH
    B_REVERB x-.-x|Falta handshake de auth privada| A_SOCKET
    B_EVENT x-.-x|App sorda a eventos| A_SOCKET
    B_BOOT x-.-x|App nunca lo llama| A_PULL
    B_DELTA x-.-x|Sin motor delta en App| A_PULL
```

---

## 2. Estado del Backend (`api_2026` / `local-paco`): 100% Completo y Operativo

Tras la auditoría cruzada con la arquitectura real del CRM y la app móvil, **no se requiere ningún desarrollo ni tarea en Backend** para dar por cerradas las Fases 0, 1 y 2:

1. **`GET /api/auth/me` descartado**: Innecesario. La app móvil restaura la sesión directamente desde la base de datos local SQLite (`LocalAuthUsers` en Drift), exactamente igual que el CRM la restaura desde IndexedDB sin consultar al backend en el arranque.
2. **`expires_in` descartado**: Innecesario. La app móvil opera de forma reactiva idéntica al CRM: al recibir un `401 Unauthorized`, el `AuthInterceptor` intercepta el error, invoca `POST /api/auth/refresh-token` (que ya está 100% operativo en `api_2026`) y reintenta de forma transparente la petición original.
3. **Telemetría `POST /api/app/sync/audit-logs` descartada**: No forma parte del flujo de valor del operario en campo. La app opera y sincroniza de forma 100% autónoma sin necesidad de subir métricas de red.

**Conclusión Backend:** La API 2026 en su rama `local-paco` está **100% lista para ser consumida** por la app móvil. Cero bloqueos en backend.

---

## 3. Lo que Falta en la Aplicación Móvil (`agrogenil-app`)

La aplicación móvil es donde radica la verdadera brecha técnica: los contratos del backend están listos, pero la app no los consume ni los persiste.

### 3.1. Lectura de Proyectos Asignados en `UserDto`
* **Problema:** En `lib/core/models/auth/user_dto.dart`, el parser `fromJson` no lee el campo `assigned_projects` que el backend ya envía.
* **Impacto:** La app no tiene forma de saber a qué proyecto pertenece el usuario ni qué `project_id` obligatorio debe pasar al Bootstrap de Sincronización.
* **Solución:** Crear `ProjectRefDto` y añadir `final List<ProjectRefDto> assignedProjects;` en `UserDto`.

### 3.2. Submódulo de WebSockets (`ReverbSocketClient`)
En `lib/core/sync/reverb_socket_client.dart` el cliente es un stream básico sin protocolo de cliente Pusher/Reverb:
1. **Falta Handshake Privado:** Tras recibir `pusher:connection_established`, debe solicitar la firma HMAC a `POST /api/broadcasting/auth` con su `socket_id` y `channel_name` (`private-project.{id}`).
2. **Falta Envío de Suscripción:** Debe enviar al socket:
   ```json
   {
     "event": "pusher:subscribe",
     "data": {
       "channel": "private-project.12",
       "auth": "KEY:HMAC_SIGNATURE"
     }
   }
   ```
3. **Falta Heartbeat:** No envía pings periódicos cada 15s (`pusher:ping`) para detectar microcortes en campo.
4. **Falta Reconexión Automática:** No tiene reintentos automáticos con backoff exponencial al perder la conexión.

### 3.3. Ingesta Local y Esquema de Drift SQLite
1. **Esquema Incompleto en Drift (`master_tables.dart`):**
   Actualmente Drift solo almacena Usuarios, Proyectos, Campañas, Parcelas, Proveedores y Trabajadores.
   * **Faltan tablas locales:** `LocalAssets`, `LocalTasks`, `LocalWarehouses`, `LocalWarehouseStocks` y `LocalTanks`. Sin ellas, la app no puede guardar el contexto de maquinaria, labores y stock que entrega el backend en Bootstrap.
2. **Faltan DTOs de Sincronización:**
   * Crear `SyncBootstrapResponseDto` y `SyncDeltaResponseDto` en `lib/core/models/sync/`.
3. **Falta `SyncPullRepository`:**
   * Repositorio que orqueste la llamada a `POST /api/app/sync/bootstrap`, desempaquete el payload y ejecute una transacción batch en Drift SQLite para persistir todo el contexto localmente en menos de 500ms.
   * Guardar el `last_changelog_id` y el `server_timestamp` en la tabla `LocalSyncStates`.

### 3.4. Orquestación en `GlobalCubit`
1. **Implementar `syncBootstrap()`:**
   * Llamar automáticamente al repositorio de sincronización tras el login exitoso o tras restaurar sesión con token válido.
2. **Reacción a Eventos del Socket:**
   * Al recibir el evento `master.data.updated` en el canal `private-project.{id}`, invocar `GET /api/app/sync/delta?project_id={id}&since_id={lastId}` y aplicar los cambios puntuales en SQLite sin refrescar toda la base de datos.
3. **Integración con `SyncEngine` (Outbox Upstream):**
   * Suscribirse al listener de conectividad (`ConnectivityResult`). Cuando `hasNet` pase a `true` o el socket emita `pusher:connection_established`, invocar inmediatamente `syncEngine.dispatchPending()`.

---

## 4. Hoja de Ruta de Ejecución Técnica

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario (App Móvil)
    participant GC as GlobalCubit
    participant API as ApiClient (local-paco)
    participant DB as Drift SQLite (AppDatabase)
    participant WS as ReverbSocketClient
    participant OUT as SyncEngine (Outbox)

    Note over U,API: 1. Autenticación y Contexto
    U->>GC: login(email, password)
    GC->>API: POST /api/auth/login
    API-->>GC: 200 OK { token, user: { id, assigned_projects: [{ id: 12 }] } }
    GC->>DB: Persistir LocalAuthUser y Project en SQLite

    Note over GC,DB: 2. Bootstrap de Sincronización Inicial
    GC->>API: POST /api/app/sync/bootstrap { project_id: 12 }
    API-->>GC: 200 OK { server_timestamp, last_changelog_id, workers, parcels, assets... }
    GC->>DB: Batch Insert en Drift (Workers, Parcels, Assets, Tasks, Warehouses)
    GC->>DB: Actualizar LocalSyncStates (since_id = last_changelog_id)

    Note over GC,WS: 3. Conexión WebSocket y Canales Privados
    GC->>WS: connect(token)
    WS-->>GC: pusher:connection_established { socket_id: "89421.51" }
    GC->>API: POST /api/broadcasting/auth { socket_id, channel_name: "private-project.12" }
    API-->>GC: 200 OK { auth: "KEY:SIGNATURE" }
    GC->>WS: pusher:subscribe { channel: "private-project.12", auth }

    Note over WS,DB: 4. Tiempo Real e Invalidación Reactiva
    WS-->>GC: Evento "master.data.updated" { entity: "workers", last_changelog_id: 94830 }
    GC->>API: GET /api/app/sync/delta?project_id=12&since_id=94820
    API-->>GC: 200 OK { changes: { workers: { upsert: [...], delete_ids: [...] } } }
    GC->>DB: Aplicar Delta en Drift SQLite

    Note over OUT,API: 5. Despacho de Mutaciones Offline (Outbox)
    GC->>OUT: dispatchPending() al detectar conectividad Online
    OUT->>API: POST /api/app/... [Header Idempotency-Key: client_uuid]
    API-->>OUT: 200/201 OK -> Elimina de sync_outbox en Drift
```

---

## 5. Conclusión y Siguiente Paso

Con la rama **`local-paco`** actualizada y lista en el backend, la ruta crítica es **100% frontend**:
1. Completar las tablas de Drift en `agrogenil-app` y regenerar código (`build_runner`).
2. Adaptar `UserDto` para leer `assigned_projects`.
3. Desarrollar el servicio de ingesta `SyncPullRepository` y el cliente robusto de Reverb.
4. Conectar `GlobalCubit` con `syncBootstrap()` y `SyncEngine.dispatchPending()`.

Una vez ejecutados estos 4 pasos, la aplicación tendrá una arquitectura **Offline-First real y certificada**, lista para construir sobre ella el pase de lista de la Fase 3.
