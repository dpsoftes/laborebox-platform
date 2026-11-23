# Estrategia Global de Sincronización, Concurrencia y Resolución de Conflictos (App Móvil vs CRM)

> **Tipo de Documento:** Documento de Análisis Arquitectónico y Toma de Decisión Estratégica
> **Ubicación:** `agrogenil-app/documentation/refactorización/estrategia_sincronizacion_concurrencia_y_conflictos.md`
> **Ámbito:** Transversal a toda la aplicación (`agrogenil-app` y `api_2026`): Cuadrillas, Tareas, Almacenes, Incidencias y Muestras
> **Objetivo de este documento:** Servir como base de análisis exhaustivo y discusión profunda para una sesión de diseño dedicada, definiendo el modelo matemático y operativo de sincronización antes de cerrar la persistencia física en código.

---

## 1. El Motivo de este Documento (El Dilema del Arquitecto)

Durante el diseño de la **Fase 3 (Cuadrillas y Asistencia)** y de la persistencia local en Drift SQLite, se ha planteado un debate arquitectónico de primer orden que afecta a **todo el ciclo de vida de la aplicación móvil**:

> *¿Cómo deben viajar los datos modificados en campo hacia el servidor central?*
>
> - **¿Vía A:** Invocación asíncrona de Endpoints REST de Dominio mediante el patrón Outbox?
> - **¿Vía B:** Sincronización masiva de tablas crudas / Deltas bidireccionales directos entre SQLite y PostgreSQL?

Aparentemente, la **Vía B** (volcado directo de registros o replicación de tablas) parece más óptima y rápida de programar. Sin embargo, en un entorno agrícola con **operativa 100% desconectada (modo avión prolongado)**, abre un riesgo crítico de **corrupción silenciosa de datos y colisiones concurrentes**:

- ¿Qué ocurre si un encargado cierra una cuadrilla en la app sin cobertura, mientras un administrativo en el CRM añade o elimina un operario de esa misma cuadrilla?
- ¿Qué ocurre si un operario imputa horas a una tarea que en el CRM acaba de ser cancelada o reasignada?
- ¿Qué ocurre si se aplica una política ciega de *"El último que escribe gana"* (*Last-Write-Wins*)? **Que se pierden nóminas, albaranes y trazabilidad legal.**

Este documento desglosa todas las casuísticas, compara ambos paradigmas y propone el protocolo definitivo de resolución de conflictos para retomarlo y validarlo punto por punto en nuestra próxima sesión.

---

## 2. Comparativa de Paradigmas de Sincronización

```mermaid
flowchart TD
    subgraph PARADIGMA_A["VÍA A: Endpoints de Dominio + Outbox (Recomendada)"]
        direction TB
        AppA["App Móvil (Offline)"] -->|1. Acción de Negocio| OutboxA["SyncOutboxTable<br>(Payload JSON + Intent)"]
        OutboxA -->|2. Drenaje al conectar| RestA["API REST Laravel<br>(Controladores de Dominio)"]
        RestA -->|3. Validación de Reglas| BDA["PostgreSQL (Central)"]
        RestA -.->|Conflicto 409| ErrorA["Aviso / Reconciliación<br>Controlada"]
    end

    subgraph PARADIGMA_B["VÍA B: Replicación Directa de Tablas / Deltas Crudos"]
        direction TB
        AppB["App Móvil (Offline)"] -->|1. Inserta fila| SqliteB["SQLite Local"]
        SqliteB -->|2. Push delta crudo| SyncB["Endpoint Genérico /sync"]
        SyncB -->|3. Upsert directo| BDB["PostgreSQL (Central)"]
        SyncB -.->|Colisión| LossB["Sobrescritura ciega (LWW)<br>Pérdida de datos del CRM"]
    end
```

### Tabla de Tradeoffs Arquitectónicos

| Criterio                                            | Vía A: Endpoints REST + Outbox                                                                               | Vía B: Replicación / Deltas Crudos de BD                                                                                     |
| :-------------------------------------------------- | :------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------- |
| **Cumplimiento de Reglas de Negocio**         | **Máximo.** Cada acción pasa por los FormRequests, Políticas de roles y Servicios de Laravel.        | **Nulo o muy frágil.** El backend debe reimplementar validaciones para cada campo modificado fuera de su flujo natural. |
| **Integridad Referencial**                    | **Alta.** Si falta un DTO o una entidad previa, el backend la crea o rechaza con error tipado.          | **Peligro de claves foráneas huérfanas** al mezclar inserciones en cascada desordenadas.                               |
| **Validación de Estado (`State Machine`)** | **Estricta.** Si una jornada está `VALIDATED` en CRM, no admite cambios y devuelve `409 Conflict`. | **Peligro de regresión de estado.** Un registro offline viejo podría cambiar el estado de `VALIDATED` a `OPEN`.    |
| **Complejidad en el Cliente (Flutter)**       | Media: La app construye el request y lo encola.                                                               | Alta: El motor de sincronización de la app debe calcular diffs columna por columna.                                           |
| **Complejidad en el Backend (Laravel)**       | Baja: Se reutilizan los mismos endpoints que ya usa el CRM o la API pública.                                 | Muy Alta: Se requiere un motor genérico de resolución de conflictos bidireccional (tipo CouchDB/WatermelonDB).               |

---

## 3. Matriz de Casuísticas de Conflicto en el Dominio Agrícola

A continuación se analizan los 5 escenarios reales de colisión concurrente que se darán en producción entre la App Móvil y el CRM:

---

### Caso 1: Modificación de Asistencia y Horas en Cuadrillas (Fase 3)

* **Escenario:**
  - El Encargado pasa lista en campo a las 07:00 (offline): Pone al operario Juan como `PRESENT` con 8 horas.
  - A las 10:00, RRHH recibe una llamada médica y en el CRM marca a Juan como `JUSTIFIED_ABSENCE` (baja médica).
  - A las 17:00, la app móvil recupera cobertura y vacía la cola.
* **Conflicto:** ¿Prevalece la baja médica de RRHH o la presencia física anotada por el encargado?
* **Resolución Propuesta (Vía A):**
  - El backend recibe la sincronización.
  - Al procesar el operario, detecta que el contrato está en suspensión médica antes de la fecha.
  - El backend acepta las horas trabajadas pero marca una advertencia en el CRM (`FLAG_OVERLAPPING_SICK_LEAVE`) para que RRHH concilie manualmente, **sin romper la sincronización del resto de la cuadrilla**.

---

### Caso 2: Intento de Eliminación de Trabajador con Imputaciones Existentes (Fase 3 y 5)

* **Escenario:**
  - El Encargado en campo decide eliminar a un operario de la cuadrilla (`DELETE /daily-workers/{id}`).
  - Sin embargo, ese operario ya había rellenado a mediodía un parte de recolección de 400 kg de aceituna contra ese mismo diario.
* **Conflicto:** Si se borra la asistencia, el parte de trabajo queda huérfano de cuadrilla.
* **Resolución Propuesta:**
  - El backend evalúa la precondición:
    ```sql
    SELECT COUNT(*) FROM worker_task_imputations WHERE daily_worker_id = ?
    ```
  - Si el conteo es $> 0$, el backend **RECHAZA la eliminación con `409 Conflict` (`WORKER_HAS_LOGGED_ACTIVITY`)**.
  - En la app móvil, el registro de la cola se marca como fallido y se le muestra un diálogo al encargado: *"No se puede retirar al trabajador porque ya tiene actividad imputada hoy"*.

---

### Caso 3: Jornada de Cuadrilla Cerrada o Validada por Administración

* **Escenario:**
  - El Encargado se queda sin batería o sin cobertura durante el fin de semana.
  - El lunes a primera hora, el Jefe de Explotación entra al CRM y valida formalmente el viernes (`status = 'VALIDATED'`) para enviar datos a la gestoría de nóminas.
  - El lunes a las 11:00, el encargado enciende el móvil y la app intenta sincronizar modificaciones sobre el viernes cerrado.
* **Conflicto:** Modificación extemporánea de un período contable y laboralmente cerrado.
* **Resolución Propuesta:**
  - Regla de inmutabilidad: Toda entidad con `status == 'VALIDATED'` queda en **SOLO LECTURA estricto**.
  - El backend rechaza el payload con `422 Unprocessable Entity` o `409 Conflict` (`DIARY_LOCKED_BY_ADMIN`).
  - La app notifica al usuario: *"La jornada del 10/11 ha sido bloqueada por administración. Los cambios locales no se han podido aplicar"*.

---

### Caso 4: Alta Rápida de Operario con DNI Duplicado (*Merge & Attach*)

* **Escenario:**
  - El Encargado da de alta rápida a un trabajador nuevo a pie de tractor (`POST /workers/quick-create`) con DNI `12345678Z`.
  - En la central, RRHH ya había dado de alta a esa misma persona dos días antes con su contrato completo y número de la Seguridad Social.
* **Conflicto:** Duplicidad de sujetos en base de datos.
* **Resolución Propuesta:**
  - El backend ejecuta la regla de *Merge & Attach*:
    - Busca si existe un `subject` con ese `national_id`.
    - Si existe, **NO crea un nuevo sujeto**; aprovecha el `subject_id` existente y simplemente le asocia el contrato o la asistencia de la jornada.
    - Devuelve `is_existing_subject: true`, resolviendo la colisión de forma 100% transparente para el encargado.

---

### Caso 5: Consumo de Stock en Almacenes Fitosanitarios (Fase 6)

* **Escenario:**
  - Dos encargados en distintas fincas (ambos sin cobertura) anotan un tratamiento fitosanitario consumiendo 50 litros del mismo lote de producto de un almacén central donde solo quedaban 60 litros.
* **Conflicto:** Sobreasignación física de stock en almacén (suma 100L sobre 60L reales).
* **Resolución Propuesta:**
  - En campo, la app no puede bloquear la aplicación fitosanitaria (el tractor ya echó el producto).
  - Al sincronizar, el backend registra el consumo real, deja el stock en negativo transitorio (-40L) y dispara una alarma inmediata de inventario en el CRM (`INVENTORY_DEFICIT_ALERT`) para regularización mediante albarán de compra.

---

## 4. Estrategia Híbrida Propuesta (Lo Mejor de Ambos Mundos)

Para maximizar el rendimiento y anular los riesgos de concurrencia, la arquitectura debe ser **asimétrica**:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                      ARQUITECTURA ASIMÉTRICA                           │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   1. BAJADA (CRM ──► App Móvil):                                       │
│      • Sincronización Delta / Bootstrap Masivo.                        │
│      • Descarga de maestros (Proyectos, Parcelas, Catálogo Tareas).   │
│      • Invalidation reactiva mediante WebSockets (Laravel Reverb).     │
│                                                                        │
│   2. SUBIDA (App Móvil ──► CRM):                                       │
│      • Endpoints REST Transaccionales de Dominio.                      │
│      • Encolado persistente en SyncOutboxTable (SQLite).               │
│      • Ejecución secuencial con validación de negocio en Laravel.      │
│      • Reconciliación determinista de errores 409 Conflict.            │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Guion de Preguntas Clave para Nuestra Próxima Sesión

Cuando retomemos este documento en una sesión dedicada, resolveremos conjuntamente:

1. **¿Qué política de reintento aplicará el `SyncEngine` ante un error `409 Conflict`?**
   - *(¿Descarta el registro del Outbox tras notificar al usuario, o lo deja en un buzón de "elementos en conflicto" para resolución manual?)*
2. **¿Añadimos un campo de versión o timestamp (`updated_at` / `row_version`) en los payloads de sincronización?**
   - *(Para que el backend detecte si la fila en el servidor fue alterada después de la fecha en que la app la leyó).*
3. **¿Cómo debe mostrar la UI de la app móvil los elementos pendientes de sincronizar?**
   - *(Badges visuales con icono de reloj/nube tachada junto a los operarios o tareas guardadas localmente).*
4. **¿Permitimos al encargado forzar la re-sincronización manual mediante un botón en el menú lateral?**

---

> 📌 **Nota para la próxima sesión:**
> Este documento queda registrado como la base conceptual de concurrencia. No redactaremos la persistencia de Cuadrillas (`02_persistencia_drift_sqlite.md`) hasta haber validado y cerrado formalmente las respuestas de la Sección 5.

---

## 6. Decisiones Cerradas de Implementación (Contrato App $\leftrightarrow$ Backend)

1. **Control de Concurrencia Optimista (`row_version`):**
   - **Regla en Backend (`api_2026`):** Toda tabla con escritura desde móvil (`POST`, `PATCH`, `PUT`, `DELETE`) incorpora `row_version` (`INT UNSIGNED NOT NULL DEFAULT 1`). En `updating`, Eloquent solo incrementa `row_version` si `$model->isDirty()` es `true`.
   - **Regla en App Móvil (`agrogenil-app` / DTOs y Drift):**
     - La app **nunca** incrementa `row_version` localmente.
     - En **`POST` (creaciones):** no se envía `row_version` (o se envía `null`); el servidor lo inicializa en `1` y lo devuelve en la respuesta.
     - En **`PATCH` / `PUT` / `DELETE`:** se envía el `row_version` leído de Drift (en `toJson()` / payload del Outbox) y solo se actualiza en local con el nuevo valor devuelto por el servidor o por `GET /app/sync/delta`.
     - Los DTOs (`fromJson`, `toJson`, `copyWith`) de entidades editables deben incluir `final int? rowVersion;`.
2. **Clasificación Determinista de Errores (`SyncEngine` + `error_code`):**
   - `api_2026` devuelve `error_code` opcional y estable en `ErrorResponse` (además de `message`).
   - `SyncEngine` clasifica en `SyncOutboxTable` sin reintentar errores deterministas:
     - `409 Conflict` $\rightarrow$ `CONFLICT` (guarda `errorCode`).
     - `400` / `404` / `422` $\rightarrow$ `REJECTED` (guarda `errorCode`).
     - Red / timeout / `5xx` / `429` $\rightarrow$ `FAILED` (reintentable hasta `maxAttempts`).
3. **Disparo Automático del Outbox:**
   - `GlobalCubit` escucha `Connectivity().onConnectivityChanged` y dispara `syncEngine.dispatchPending()` al pasar de offline a online.
4. **Catálogos (`GET /app/sync/catalogs`):**
   - Se mantiene como endpoint separado de snapshot completo para las 4 tablas globales activas (`tasks`, `phytosanitary_products`, `fertilizer_products`, `general_products`).
