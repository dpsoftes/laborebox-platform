# Entrega Fase 3: Cuadrillas, Asistencia y Pase de Lista (`agrogenil-app`)

Carpeta autocontenida para la ejecución determinista (vía SDD o implementación directa) de la **Fase 3** sobre `agrogenil-app` (`main_pre`), cruzada con los contratos reales de `api_2026`, `swagger_es.yml` y `database_schema.dbml`.

---

## 1. ¿Por qué esta arquitectura y qué estamos haciendo?

En campo, el encargado trabaja **sin cobertura** (modo avión o zonas rurales) mientras administración puede estar modificando o validando la misma jornada desde el CRM. Para evitar pérdida de datos, duplicados o sobrescrituras ciegas (*Last-Write-Wins*), la Fase 3 implementa una **arquitectura Offline-First asimétrica**:

1. **Fuente Única de Verdad (SSoT) en Drift SQLite:** La UI nunca habla con la API directamente ni depende de la red para funcionar. Lee y escribe siempre en SQLite local (`CrewsTable`, `CrewDailiesTable`, `CrewDailyWorkersTable`).
2. **Idempotencia en Creaciones (`client_uuid` / `Idempotency-Key`):** Toda alta offline (`POST`) genera un UUID v4 en el móvil. Si la red se corta durante el envío y el `SyncEngine` reintenta, el backend reconoce el `client_uuid` y evita duplicar cuadrillas, diarios u operarios.
3. **Concurrencia Optimista (`row_version`):** Toda edición o borrado (`PATCH`/`PUT`/`DELETE`) envía el `row_version` leído de Drift (sin incrementarlo en el móvil). Si el CRM modificó o validó el registro mientras el móvil estaba offline, el backend rechaza con **`409 Conflict`** y un **`error_code`** estable (`ROW_VERSION_CONFLICT`, `DIARY_LOCKED_BY_ADMIN`), deteniendo los reintentos en el Outbox para que el usuario decida.
4. **Cola Persistente (`SyncOutboxTable` + `SyncEngine`):** Las mutaciones se encolan en SQLite y se despachan en orden FIFO automáticamente al recuperar conectividad (`GlobalCubit` escucha `onConnectivityChanged`).

---

## 2. Flujo Completo de Datos (Extremo a Extremo)

1. **Lectura:** La vista pide datos a `CrewsDiaryCubit` $\rightarrow$ lee inmediatamente de Drift $\rightarrow$ si hay red (`hasNet`), consulta `api_2026`, actualiza Drift y refresca la UI.
2. **Escritura Offline / Online:** La vista invoca una acción en `CrewsDiaryCubit` $\rightarrow$ persiste el cambio en Drift $\rightarrow$ encola la petición REST en `SyncOutboxTable` vía `SyncEngine.enqueueMutation(...)` $\rightarrow$ si hay red, `SyncEngine.dispatchPending()` la envía de inmediato; si no, queda en `PENDING` hasta recuperar cobertura.
3. **Reconciliación / Conflictos:**
   - Si el servidor responde `200`/`201`, se elimina la mutación del Outbox y se actualiza `serverId`/`rowVersion` en Drift.
   - Si responde `409` (`CONFLICT`) o `400`/`404`/`422` (`REJECTED`), `SyncEngine` detiene los reintentos y guarda `errorCode` para que la UI muestre el aviso determinista.

---

## 3. Orden Obligatorio de Ejecución

1. **[01_contratos_api_y_dtos.md](01_contratos_api_y_dtos.md)** — Añade las constantes nuevas en `ApiEndpoints` (sin usar el `routing.dart` legacy) y crea los DTOs inmutables (`CrewDto`, `CrewDailyWorkerDto`, `CrewDailyDto`) con `rowVersion`.
2. **[02_persistencia_drift_sqlite.md](02_persistencia_drift_sqlite.md)** — Crea las tablas locales en Drift (`CrewsTable`, `CrewDailiesTable`, `CrewDailyWorkersTable`), regístralas en `AppDatabase` y regenera `app_database.g.dart` con `build_runner`.
3. **[03_cubits_y_sincronizacion_outbox.md](03_cubits_y_sincronizacion_outbox.md)** — Implementa `CrewsDiaryCubit` y `CrewsDiaryState` en `lib/core/store_cubits/`, expórtalo en `lib/core/store_cubits.dart` y conecta lectura/escritura Drift + `SyncEngine`.
4. **[04_vistas_ui_y_cierre_legacy.md](04_vistas_ui_y_cierre_legacy.md)** — Adapta *in-place* las vistas de Cuadrillas y Pase de Lista al nuevo Cubit, mueve los servicios/entidades legacy a `app-2025/` y valida compilación.
5. **[05_alta_offline_trabajadores_e_ids_temporales.md](05_alta_offline_trabajadores_e_ids_temporales.md)** — Plan de alta rápida offline con IDs negativos temporales, `WorkerQuickCreateRequestDto`, `LocalWorkersTable`, reconciliación en cascada y foto local.

---

## 4. Criterio de Verificación Final

Al completar los 4 pasos, ejecutar en `agrogenil-app`:
```bash
dart run build_runner build --delete-conflicting-outputs
flutter analyze
flutter test
```
