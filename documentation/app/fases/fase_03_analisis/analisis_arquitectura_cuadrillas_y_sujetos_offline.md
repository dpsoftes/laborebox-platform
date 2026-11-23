# Análisis Arquitectónico: Cuadrillas, Asistencia Diaria y Sujetos Offline-First

**Fecha:** 9 de Octubre de 2026  
**Ámbito:** Arquitectura técnica de datos, resolución de dependencias causales offline, ciclo de vida de IDs temporales y validación administrativa en RRHH.  
**Referencias Clave:**  
- **Infraestructura Sync en Backend:** [`integrtion_phase/api/db_sync_clickup.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/integrtion_phase/api/db_sync_clickup.md) y [`integrtion_phase/api/cambios_iniciales_backend.md`](file:///d:/program/node/laborebox/agrogenil-app/documentation/refactorizaci%C3%B3n/integrtion_phase/api/cambios_iniciales_backend.md).
- **Reglas de Negocio Centrales:** [`workflows/af/08_tareas_cuadrillas.md`](file:///d:/program/node/laborebox/.agents/workflows/af/08_tareas_cuadrillas.md) y [`workflows/af/02_sujetos_empleados.md`](file:///d:/program/node/laborebox/.agents/workflows/af/02_sujetos_empleados.md).

---

## 1. Estructura de Tablas: Definición (`crews`) vs Composición Diaria (`crew_daily`)

Para respetar estrictamente las reglas de negocio del CRM y la dinámica agronómica real, separamos la cuadrilla en dos capas relacionales independientes:

```mermaid
erDiagram
    PROJECTS ||--o{ CREWS : "posee (permanente)"
    CREWS ||--o{ CREW_DAILY : "se instancia cada jornada"
    CAMPAIGNS ||--o{ CREW_DAILY : "enmarca"
    CREW_DAILY ||--o{ CREW_DAILY_WORKERS : "compone la asistencia de hoy"
    SUBJECTS ||--o{ CREW_DAILY_WORKERS : "asiste"

    CREWS {
        bigint id PK "MySQL AUTO_INCREMENT / Local ID negativo"
        string client_uuid UK "UUID idempotencia origen"
        bigint project_id FK "Proyecto al que pertenece"
        string name "Nombre libre de la cuadrilla"
        string code "Código autogenerado backend"
        bigint manager_subject_id FK "Manijero responsable"
        boolean is_active "Estado activo/inactivo"
    }

    CREW_DAILY {
        bigint id PK "MySQL AUTO_INCREMENT / Local ID negativo"
        string client_uuid UK "UUID idempotencia"
        bigint crew_id FK "FK -> crews.id"
        bigint campaign_id FK "FK -> campaigns.id"
        date date "Fecha de trabajo YYYY-MM-DD"
        enum status "DRAFT, VALIDATED"
    }

    CREW_DAILY_WORKERS {
        bigint id PK "MySQL AUTO_INCREMENT"
        bigint crew_daily_id FK "FK -> crew_daily.id"
        bigint worker_subject_id FK "FK -> subjects.id"
        enum worker_type "FIXED, EVENTUAL, EXTERNAL"
        decimal custom_hours "Horas particulares si aplica"
        timestamp assigned_at "Hora de fichaje"
    }
```

### Principios del Modelo:
1. **`crews` (Definición Estructural):** Vinculada exclusivamente a `project_id`. No tiene fecha ni campaña; permanece viva a lo largo de los años agrícolas.
2. **`crew_daily` (Base de la Jornada):** Es la tabla transaccional diaria. Vincula la cuadrilla (`crew_id`) con la campaña activa (`campaign_id`) y la fecha (`date`).
3. **`crew_daily_workers` (Asistencia Efectiva):** Lista de operarios que físicamente componen la cuadrilla ese día, tipificando si son propios fijos, eventuales o externos de ETT.

---

## 1.2. El Contrato Activo como Fuente de Verdad Laboral y Jornada

Un `Sujeto` es únicamente la persona física (Nombre, DNI, Teléfono, Foto). Quien define **la realidad laboral y las reglas de imputación diaria** en campo es su **Contrato Activo** (`contracts`):

```mermaid
graph LR
    SUBJ[subjects: Sujeto Persona Física] -->|1:1 Activo en Proyecto| CONT[contracts: Contrato Vigente]
    CONT --> P1[Tipo: FIXED / EVENTUAL / EXTERNAL]
    CONT --> P2[Puesto: Tractorista, Podador, Manijero]
    CONT --> P3[Jornada: daily_standard_hours y weekly_schedule]
    CONT --> P4[Ente Administrativo / Proveedor ETT]
    CONT --> CDW[crew_daily_workers: Asistencia del Día]
```

### Atributos Clave del Contrato en la Descarga Offline (`WorkerWithActiveContractDto`):
- `contract_id`: Identificador del contrato vigente en el proyecto.
- `contract_type`: `FIXED` (Fijo/Fijo Discontinuo), `EVENTUAL` (Temporal propio), `EXTERNAL` (Personal ETT/Subcontrata).
- `job_position`: Puesto laboral (`id`, `name`, `code`). Permite a la app filtrar quién puede ser Manijero.
- `administrative_entity_id`: Ente Administrativo empleador.
- `provider_subject_id`: Proveedor ETT (solo si el contrato es `EXTERNAL`).
- `daily_standard_hours` / `weekly_schedule`: Jornada pactada (ej. 7.0 horas de lunes a viernes). Al pasar lista, la jornada del operario se inicializa automáticamente con sus horas de contrato sin que el encargado deba teclear datos repetitivos.

---

## 2. Gestión de IDs Temporales Negativos y Resolución de Dependencias Offline

### 2.1. El Problema de la Carrera de Datos (Claves Foráneas Negativas)
Cuando un encargado a pie de campo no tiene cobertura y realiza dos acciones consecutivas:
1. **Acción 1:** Da de alta una nueva cuadrilla en local $\rightarrow$ Se le asigna `id: -1` y `client_uuid: "uuid-crew-001"`.
2. **Acción 2:** Pasa lista y asocia 10 operarios al `crew_daily` $\rightarrow$ El registro del día apunta a `crew_id: -1`.

**¿Qué ocurre al recuperar cobertura?**  
Si la app envía ambas mutaciones por separado o en desorden, la petición de `crew_daily` llegará al backend con `crew_id: -1`, fallando inmediatamente por `Foreign Key Constraint Violation`.

```mermaid
sequenceDiagram
    autonumber
    actor Encargado
    participant SQLite as SQLite Local (Drift)
    participant Outbox as sync_outbox
    participant Engine as SyncEngine
    participant Backend as Backend 2026 (Laravel)

    Note over Encargado,SQLite: OFFLINE: Crear Cuadrilla y Pasar Lista
    Encargado->>SQLite: Crea Cuadrilla "Cuadrilla 3" (id: -1, client_uuid: "uuid-c1")
    Encargado->>SQLite: Abre Jornada de Hoy para Cuadrilla -1 (crew_id: -1, client_uuid: "uuid-cd1")
    Encargado->>SQLite: Asigna Operarios a Jornada (crew_daily_id: -1)

    SQLite->>Outbox: Mutación 1: INSERT crews { client_uuid: "uuid-c1", name: "..." }
    SQLite->>Outbox: Mutación 2: INSERT crew_daily { client_uuid: "uuid-cd1", crew_id: -1, depends_on: "uuid-c1" }

    Note over Engine,Backend: ONLINE: Sincronización en Cascada Causal
    Engine->>Outbox: Lee Mutación 1 (Sin dependencias pendientes)
    Engine->>Backend: POST /api/projects/1/crews { client_uuid: "uuid-c1", name: "..." }
    Backend->>Backend: Detecta nuevo registro -> INSERT MySQL -> Asigna id = 54
    Backend-->>Engine: 201 Created { id: 54, client_uuid: "uuid-c1", code: "CUA-PRJ01-054" }

    Note over Engine,SQLite: Reconciliación Local Inmediata
    Engine->>SQLite: UPDATE crews SET id = 54 WHERE client_uuid = "uuid-c1"
    Engine->>SQLite: UPDATE crew_daily SET crew_id = 54 WHERE crew_id = -1
    Engine->>Outbox: UPDATE payload SET crew_id = 54 WHERE depends_on = "uuid-c1"

    Note over Engine,Backend: Despacho de Mutación Hija ya Reconciliada
    Engine->>Backend: POST /api/crew-diaries { client_uuid: "uuid-cd1", crew_id: 54, ... }
    Backend-->>Engine: 201 Created { id: 890, client_uuid: "uuid-cd1" }
```

### 2.2. Mecanismo de Reconciliación en Cascada de 3 Niveles

Para garantizar que nunca viaje una clave foránea negativa no resuelta, implementamos el **Patrón de Reconciliación en Cascada**:

```
[crews (id: -1, client_uuid: "uuid-c1")]
       │
       ▼
[crew_daily (id: -10, crew_id: -1, client_uuid: "uuid-cd1")]
       │
       ▼
[crew_daily_workers (crew_daily_id: -10, worker_subject_id: -101)]
       ▲
       │
[subjects (id: -101, client_uuid: "uuid-w1")]
```

1. **Capa 1: Generación de IDs Locales:**  
   En la base de datos local SQLite (Drift), las claves primarias autoincrementales locales para registros creados offline toman enteros negativos secuenciales (`-1`, `-2`, `-3`...) acompañados siempre de un `client_uuid` (UUIDv4).
2. **Capa 2: Grafo Causal en `sync_outbox`:**  
   Toda mutación hija creada offline almacena en la tabla `sync_outbox` la columna `depends_on_client_uuid`.
   - La mutación de `crew_daily` sabe que depende de `"uuid-c1"`.
   - La mutación de `crew_daily_workers` sabe que depende de `"uuid-cd1"` y, si el operario es nuevo, de `"uuid-w1"`.
   - El despachador de sincronización bloquea el envío de las mutaciones hijas hasta que sus entidades padre hayan obtenido respuesta `201 Created`.
3. **Capa 3: Sustitución Atómica de Claves Foráneas (Local FK Rewriting):**  

#### Paso A: Reconciliación de Cuadrilla (`server_id: 54`)
```sql
-- 1. Actualiza la cuadrilla padre en local
UPDATE crews SET id = 54, sync_status = 'SYNCED' WHERE client_uuid = 'uuid-c1';
-- 2. Actualiza la jornada del día que apuntaba a la cuadrilla -1
UPDATE crew_daily SET crew_id = 54 WHERE crew_id = -1;
-- 3. Reescribe el payload JSON pendiente en la cola outbox
UPDATE sync_outbox 
SET payload = JSON_SET(payload, '$.crew_id', 54),
    depends_on_client_uuid = NULL 
WHERE depends_on_client_uuid = 'uuid-c1';
```

#### Paso B: Reconciliación de Trabajador Creado en Campo (`server_id: 150`)
```sql
-- 1. Actualiza el sujeto/trabajador en la tabla local
UPDATE subjects SET id = 150, sync_status = 'SYNCED' WHERE client_uuid = 'uuid-w1';
-- 2. Actualiza el detalle de asistencia en crew_daily_workers
UPDATE crew_daily_workers SET worker_subject_id = 150 WHERE worker_subject_id = -101;
-- 3. Reescribe el payload de asistencia en sync_outbox
UPDATE sync_outbox 
SET payload = JSON_SET(payload, '$.worker_id', 150),
    depends_on_client_uuid = NULL 
WHERE depends_on_client_uuid = 'uuid-w1';
```

#### Paso C: Reconciliación de Jornada `crew_daily` (`server_id: 890`)
```sql
-- 1. Actualiza la jornada en la tabla local
UPDATE crew_daily SET id = 890, sync_status = 'SYNCED' WHERE client_uuid = 'uuid-cd1';
-- 2. Actualiza todas las líneas de trabajadores asistentes de esa jornada (crew_daily_workers)
UPDATE crew_daily_workers SET crew_daily_id = 890 WHERE crew_daily_id = -10;
-- 3. Reescribe las mutaciones hijas en sync_outbox
UPDATE sync_outbox 
SET payload = JSON_SET(payload, '$.crew_daily_id', 890),
    depends_on_client_uuid = NULL 
WHERE depends_on_client_uuid = 'uuid-cd1';
```

---

## 3. Dinámica sin Plantilla Base Estática: Duplicación Diaria e Histórico en CRM

Se descarta formalmente el concepto de "plantilla base estática" en favor de un modelo dinámico y realista adaptado a las cuadrillas de campo:

```mermaid
graph TD
    subgraph APP_MOVIL["Operativa en App Móvil (Encargado)"]
        OPEN_DAY[Encargado abre la cuadrilla hoy 09/10]
        CHECK_PREV{¿Existe parte el 08/10?}
        
        CHECK_PREV -->|SÍ| CLONE[Duplicar lista del 08/10 como borrador de hoy]
        CHECK_PREV -->|NO| EMPTY[Lista vacía]
        
        CLONE --> ADJ[Ajuste rápido en 1 minuto]
        ADJ -->|Desmarca| ABSENT[Elimina operarios ausentes]
        ADJ -->|Añade| EXTRA[Añade refuerzos / altas nuevas]
        ADJ --> SAVE_DAY[Guarda asistencia de hoy]
    end

    subgraph CRM_PANEL["Visualización en CRM Web (Oficina)"]
        CRM_VIEW[Ficha de la Cuadrilla en Proyecto]
        CRM_HIST[Muestra todos los operarios que han participado]
        CRM_SORT[Ordenados por: Número de Días Trabajados en esta Cuadrilla]
        
        CRM_VIEW --> CRM_HIST
        CRM_HIST --> CRM_SORT
    end
```

### 3.1. En la App Móvil: Duplicación del Día Anterior (Smart Clone)
- Cuando el encargado abre el pase de lista para una cuadrilla en la fecha $T$, la app busca localmente en SQLite el último `crew_daily` registrado para esa misma cuadrilla (fecha $T-1$ o el último día laborable).
- Si existe, clona automáticamente los `worker_subject_id` en el nuevo `crew_daily` de hoy en estado `DRAFT`.
- El encargado no tiene que volver a buscar a los 25 operarios habituales: **solo quita a los que no han venido hoy y añade las altas o refuerzos puntuales**.

### 3.2. En el CRM Web: Histórico Ponderado por Frecuencia
- En lugar de mantener una lista rígida en base de datos, el CRM calcula una vista dinámica sobre la tabla `crew_daily_workers`:
  ```sql
  SELECT 
      w.id,
      w.full_name,
      w.identity_document,
      w.job_position_name,
      COUNT(cdw.id) AS total_days_worked,
      MAX(cd.date) AS last_attended_date
  FROM crew_daily_workers cdw
  JOIN crew_daily cd ON cd.id = cdw.crew_daily_id
  JOIN subjects w ON w.id = cdw.worker_subject_id
  WHERE cd.crew_id = :crewId AND cd.campaign_id = :campaignId
  GROUP BY w.id, w.full_name, w.identity_document, w.job_position_name
  ORDER BY total_days_worked DESC, last_attended_date DESC;
  ```
- **Resultado en CRM:** Muestra quiénes son los componentes reales de la cuadrilla, ordenados por los que más días asisten (núcleo habitual vs sustituciones esporádicas).

---

## 4. Alta Rápida de Sujetos en Offline y Estado "Pendiente de Revisión por RRHH"

### 4.1. El Ciclo de Vida del Sujeto Creado en Campo
Un operario contratado de urgencia a pie de finca debe poder trabajar de inmediato sin que la burocracia administrativa o la falta de cobertura detengan la cosecha.

```mermaid
stateDiagram-v2
    [*] --> LOCAL_OFFLINE: Encargado crea operario en móvil
    note right of LOCAL_OFFLINE: id: -101, client_uuid: "uuid-w1"<br/>Foto guardada en sandbox local
    
    LOCAL_OFFLINE --> ASSIGNED_LOCAL: Se asigna a cuadrilla y se imputan horas en campo
    
    ASSIGNED_LOCAL --> SYNC_SENT: Móvil recupera cobertura y vacía outbox
    
    SYNC_SENT --> BACKEND_PENDING: Backend crea Subject + Contract
    note right of BACKEND_PENDING: hr_status: 'PENDING_HR_REVIEW'<br/>is_active: true (operativo en campo)
    
    BACKEND_PENDING --> HR_APPROVED: RRHH valida DNI y contrato en CRM
    note right of HR_APPROVED: hr_status: 'APPROVED'<br/>Consolidado para nóminas y costes
    
    BACKEND_PENDING --> HR_CORRECTED: RRHH detecta DNI duplicado o error de nombre
    note right of HR_CORRECTED: RRHH fusiona con Sujeto existente (Merge)<br/>Horas y partes se reasignan automáticamente
```

### 4.2. Estructura de Datos para Sujetos Creados en Campo (`POST /api/workers/quick-create`)

En el esquema de base de datos de Backend 2026 (`subjects` y `contracts`), la creación rápida desde la app móvil se inserta con banderas específicas:

```json
{
  "client_uuid": "uuid-wrk-9988-7766",
  "first_name": "Hamid",
  "last_name": "El Mansouri",
  "identity_document": "Y1234567Z",
  "phone": "+34611222333",
  "job_position_id": 2,
  "contract_type": "EVENTUAL",
  "administrative_entity_id": 3,
  "provider_subject_id": null,
  "campaign_id": 1,
  "photo_file_id": 9012,
  "hr_validation_status": "PENDING_REVIEW",
  "created_via": "APP_FIELD_QUICK_CREATE",
  "created_by_user_id": 14
}
```

### 4.3. Reglas de Negocio de RRHH para Altas Rápidas en Campo
1. **No Bloqueo Operativo:** El sujeto tiene `is_active: true` y puede recibir horas, tareas y rendimientos en los partes diarios de forma inmediata.
2. **Bandeja de Entrada en CRM (Alerta a RRHH):**  
   En el panel web del CMS, el departamento de personal visualiza un contador:  
   🔔 *"3 nuevos trabajadores dados de alta en campo pendientes de revisión documental"*.
3. **Mecanismo de Subsanación y Fusión (Merge):**  
   Si RRHH comprueba que el trabajador ya figuraba en la empresa con otro número de documento mal introducido en campo:
   - El CMS ofrece el botón **"Fusionar con trabajador existente"**.
   - Todos los `crew_daily_workers` y partes diarios vinculados al ID provisional se transfieren automáticamente al ID canónico del sujeto consolidado.

---

## 5. Matriz de Integración con las Tablas de Sincronización Backend

| Acción en la App | Tabla Local (Drift) | Mutación en `sync_outbox` | Endpoint Backend 2026 | Registro en `sync_changelog` | Evento Reverb Emitido |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Crear Cuadrilla Offline** | `crews` (`id: -1`) | `CREATE_CREW` | `POST /api/projects/{id}/crews` | `entity: 'crews', action: 'INSERT'` | `crew.created` |
| **Alta Rápida Trabajador** | `subjects` (`id: -101`) | `CREATE_SUBJECT_QUICK` | `POST /api/workers/quick-create` | `entity: 'subjects', action: 'INSERT'` | `worker.created` |
| **Pasar Lista (Clonar / Asignar)**| `crew_daily_workers` | `SAVE_DAILY_ATTENDANCE` | `POST /api/crew-diaries/{id}/attendances`| `entity: 'crew_daily', action: 'UPDATE'` | `crew_attendance.updated` |
| **Reconciliación de IDs** | Actualiza FKs locales | Resuelve dependencias | (Procesado por respuesta HTTP) | `sync_audit_logs (status: SUCCESS)` | — |
