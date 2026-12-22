## **TAREA 1: ENDPOINTS DE GESTIÓN DE CUADRILLAS DE PROYECTO**

**Descripción General:**
Implementar los endpoints REST en `api_2026` para listar y registrar cuadrillas permanentes de proyecto, soportando asignación de código correlativo e inserciones desde la app móvil con `client_uuid`.

---

## **SUBTAREA 1.1: `GET /api/projects/{projectId}/crews` (LISTADO DE CUADRILLAS DE PROYECTO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El encargado necesita ver el catálogo de cuadrillas registradas en la empresa/proyecto para seleccionar sobre cuál operará.
- **¿Para qué?** Retorna el listado maestro de cuadrillas activas del proyecto indicado.

**Reglas de Negocio y Restricciones:**

1. **Filtro por Proyecto:** Devuelve únicamente las cuadrillas donde `project_id = :projectId` y `is_active = true`.
2. **Ordenación:** Ordenadas alfabéticamente por `code` ASC o `name` ASC.

- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/crews`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "PROJECT_CREWS_RETRIEVED",
  "data": [
    {
      "id": 1,
      "client_uuid": null,
      "project_id": 12,
      "code": "CUA-01",
      "name": "Cuadrilla Olivar General",
      "description": "Cuadrilla principal de recolección y poda",
      "is_active": true
    },
    {
      "id": 2,
      "client_uuid": null,
      "project_id": 12,
      "code": "CUA-02",
      "name": "Cuadrilla Tratamientos y Riego",
      "description": "Equipo tractoristas y aplicadores",
      "is_active": true
    }
  ]
}
```

---

## **SUBTAREA 1.2: `POST /api/projects/{projectId}/crews` (CREACIÓN DE CUADRILLA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** El encargado puede necesitar crear una nueva cuadrilla desde campo sin conexión o desde el CRM.
- **¿Para qué?** Inserta la cuadrilla en la tabla `crews`. Si viene `client_uuid` y ya existe, responde de forma idempotente (`200 OK`). Si no se especifica `code`, el backend autogenera el siguiente secuencial (`CUA-03`).

**Reglas de Negocio y Restricciones:**

1. **Idempotencia:** Si `client_uuid` ya existe en `crews`, retorna el registro existente sin duplicar.
2. **Autogeneración de Código:** Si `code` viene vacío o nulo, el backend calcula el siguiente formato `CUA-XX` disponible en ese `project_id`.
3. **Emisión de Evento:** Notifica a través de Reverb en `private-project.{projectId}` (`master.data.updated`, entity: `crews`).

- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/crews`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload (`CrewCreateRequest`):**

```json
{
  "client_uuid": "c4a1b2c3-d4e5-4f6a-8b9c-123456789abc",
  "name": "Cuadrilla Refuerzo Finca Sur",
  "code": "CUA-03",
  "description": "Creada para apoyo en campaña intensiva"
}
```

- **Respuesta `201 Created` (o `200 OK` si es duplicado idempotente):**

```json
{
  "error": false,
  "message": "CREW_CREATED",
  "data": {
    "id": 3,
    "client_uuid": "c4a1b2c3-d4e5-4f6a-8b9c-123456789abc",
    "project_id": 12,
    "code": "CUA-03",
    "name": "Cuadrilla Refuerzo Finca Sur",
    "description": "Creada para apoyo en campaña intensiva",
    "is_active": true,
    "created_at": "2026-10-09T08:00:00Z"
  }
}
```

---

---

## **TAREA 2: ENDPOINTS DE JORNADA DIARIA Y PASAR LISTA (ROLL CALL)**

**Descripción General:**
Implementar los endpoints para consultar el estado del pase de lista de un día concreto y realizar el guardado/sincronización atómica de la composición de operarios.

---

## **SUBTAREA 2.1: `GET /api/campaigns/{campaignId}/crews/{crewId}/daily/{date}` (CONSULTA DE JORNADA DIARIA / SMART CLONE)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Al entrar en la app a "Pasar Lista", el encargado debe ver inmediatamente la lista de operarios pre-cargada del día anterior para no tener que buscar 30 trabajadores desde cero.
- **¿Para qué?** Si existe un registro `crew_daily` para esa fecha, retorna su detalle real. Si no existe aún (`is_cloned_suggestion: true`), retorna la composición del último día trabajado de esa cuadrilla (*Smart Clone*), facilitando validar la asistencia en menos de 1 minuto.
- **Método:** `GET`
- **Ruta:** `/api/campaigns/{campaignId}/crews/{crewId}/daily/{date}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "DAILY_CREW_RETRIEVED",
  "data": {
    "is_cloned_suggestion": false,
    "daily_crew": {
      "id": 84,
      "client_uuid": "e91a2b3c-4d5e-6f7a-8b9c-0123456789ab",
      "crew_id": 1,
      "campaign_id": 3,
      "date": "2026-10-09",
      "foreman_subject_id": 10,
      "status": "OPEN",
      "notes": null
    },
    "workers": [
      {
        "id": 301,
        "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf1",
        "subject_id": 204,
        "name": "Juan",
        "last_names": "Pérez Gómez",
        "national_id": "12345678Z",
        "contract_id": 105,
        "worker_type": "FIXED",
        "attendance_status": "PRESENT",
        "standard_hours": 8.00,
        "actual_hours": 8.00,
        "extra_hours": 0.00,
        "supplier_id": null,
        "supplier_name": null
      },
      {
        "id": 302,
        "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf2",
        "subject_id": 209,
        "name": "Mamadou",
        "last_names": "Diallo",
        "national_id": "X9876543Y",
        "contract_id": 112,
        "worker_type": "EXTERNAL",
        "attendance_status": "PRESENT",
        "standard_hours": 6.50,
        "actual_hours": 6.50,
        "extra_hours": 0.00,
        "supplier_id": 40,
        "supplier_name": "AgroSur ETT S.L."
      }
    ]
  }
}
```

---

## **SUBTAREA 2.2: `POST /api/campaigns/{campaignId}/crews/{crewId}/daily` (GUARDADO ATÓMICO DE PASAR LISTA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Tras marcar presentes/ausentes y añadir refuerzos en campo, la app envía el bloque completo de la jornada.
- **¿Para qué?** Crea o actualiza en una única transacción MySQL la cabecera `crew_daily` y sus líneas en `crew_daily_workers`. Soporta reescritura de IDs temporales locales mediante `client_uuid`.

**Reglas de Negocio y Restricciones:**

1. **Transaccionalidad Atómica:** Todo el pase de lista (cabecera `crew_daily` y todas las líneas `crew_daily_workers`) se ejecuta dentro de una única transacción MySQL (`DB::transaction`). Si una línea falla, se revierte todo.
2. **Resolución de Trabajadores Nuevos (Offline-First / Claves Temporales):**
   - **Operario Existente:** Se envía `subject_id` con el entero canónico de MySQL y `subject_client_uuid: null`.
   - **Operario Nuevo creado en Campo:** Se envía `subject_id: null` (o entero negativo local) y `subject_client_uuid: "UUID-DEL-SUJETO"`. El backend resuelve el `subject_id` real consultando `SELECT id FROM subjects WHERE client_uuid = :subject_client_uuid`.
   - **Contrato Activo:** Si `contract_id` viene nulo, el backend asocia automáticamente el contrato activo vigente del sujeto si existe.
3. **Idempotencia:** Si el `client_uuid` de `crew_daily` ya existe en el backend, actualiza las líneas existentes (`upsert`) sin duplicar la jornada.
4. **Asignación de Encargado/Manijero (`foreman_subject_id`):** Opcional. Permite que un encargado en la app (o un administrador desde el CRM) asigne la cuadrilla de ese día a otro encargado o manijero. Si se omite o viene nulo, el backend asocia automáticamente el `subject_id` del usuario autenticado.

- **Método:** `POST`
- **Ruta:** `/api/campaigns/{campaignId}/crews/{crewId}/daily`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload (`CrewDailySyncRequest`):**

```json
{
  "client_uuid": "e91a2b3c-4d5e-6f7a-8b9c-0123456789ab",
  "date": "2026-10-09",
  "foreman_subject_id": 15,
  "notes": "Inicio de jornada 07:30 - Clima favorable",
  "workers": [
    {
      "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf1",
      "subject_id": 204,
      "subject_client_uuid": null,
      "contract_id": 105,
      "worker_type": "FIXED",
      "attendance_status": "PRESENT",
      "standard_hours": 8.00,
      "actual_hours": 8.00,
      "extra_hours": 0.00,
      "notes": null
    },
    {
      "client_uuid": "f81d4fae-7dec-11d0-a765-00a0c91e6bf2",
      "subject_id": null,
      "subject_client_uuid": "a1b2c3d4-e5f6-4a7b-8c9d-0123456789ef",
      "contract_id": null,
      "worker_type": "EVENTUAL",
      "attendance_status": "PRESENT",
      "standard_hours": 8.00,
      "actual_hours": 8.00,
      "extra_hours": 0.00,
      "notes": "Alta rápida en campo de refuerzo"
    }
  ]
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "DAILY_CREW_SAVED",
  "data": {
    "id": 84,
    "client_uuid": "e91a2b3c-4d5e-6f7a-8b9c-0123456789ab",
    "crew_id": 1,
    "campaign_id": 3,
    "date": "2026-10-09",
    "workers_count": 2,
    "created_at": "2026-10-09T08:15:00Z"
  }
}
```

---

## **SUBTAREA 2.3: `POST /api/crews/daily-workers` (AÑADIR O ACTUALIZAR TRABAJADOR INDIVIDUAL EN JORNADA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Si a mitad de jornada (ej. 11:00 AM) se incorpora un nuevo trabajador de refuerzo o se modifica la asistencia de un operario concreto, no es necesario ni eficiente reenviar la lista completa de toda la cuadrilla.
- **¿Para qué?** Inserta o actualiza de forma granular una única línea en la tabla `crew_daily_workers`, manteniendo las mismas garantías de resolución de claves offline (`client_uuid`) que el guardado en bloque.

**Reglas de Negocio y Restricciones:**

1. **Resolución de Jornada (`crew_daily`):** Puede recibir `crew_daily_id` con el entero canónico del backend o `crew_daily_client_uuid` si la jornada fue creada offline y aún está en proceso de sincronización.
2. **Resolución de Sujeto (`subjects`):**
   - **Operario existente:** Recibe `subject_id` numérico y `subject_client_uuid: null`.
   - **Operario nuevo (alta en campo):** Recibe `subject_id: null` y `subject_client_uuid: "UUID-DEL-SUJETO"`. El backend resuelve la FK canónica en `subjects`.
3. **Idempotencia y Unicidad:**
   - Si `client_uuid` ya existe en `crew_daily_workers`, actualiza el registro existente (`200 OK`) sin duplicar.
   - Si el par `(crew_daily_id, subject_id)` ya existe, actualiza el registro con las nuevas horas y estado de asistencia (`upsert`).

- **Método:** `POST`
- **Ruta:** `/api/crews/daily-workers`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload (`CrewDailyWorkerSingleRequest`):**

```json
{
  "client_uuid": "b82e4a1f-9c7d-41a2-b3e5-9876543210ab",
  "crew_daily_id": 84,
  "crew_daily_client_uuid": null,
  "subject_id": null,
  "subject_client_uuid": "a1b2c3d4-e5f6-4a7b-8c9d-0123456789ef",
  "contract_id": null,
  "worker_type": "EVENTUAL",
  "attendance_status": "PRESENT",
  "standard_hours": 8.00,
  "actual_hours": 5.00,
  "extra_hours": 0.00,
  "notes": "Incorporación a las 11:00 como refuerzo de poda"
}
```

- **Respuesta `201 Created` (o `200 OK` si es actualización/duplicado):**

```json
{
  "error": false,
  "message": "DAILY_WORKER_SAVED",
  "data": {
    "id": 303,
    "client_uuid": "b82e4a1f-9c7d-41a2-b3e5-9876543210ab",
    "crew_daily_id": 84,
    "subject_id": 315,
    "contract_id": 142,
    "worker_type": "EVENTUAL",
    "attendance_status": "PRESENT",
    "actual_hours": 5.00,
    "created_at": "2026-10-09T11:05:00Z"
  }
}
```

---

## **SUBTAREA 2.4: `DELETE /api/crews/daily-workers/{id}` (DESASIGNAR TRABAJADOR DE LA JORNADA DIARIA)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Si el encargado cargó la propuesta del Smart Clone y un trabajador no vino, o si se desasigna a un operario individual de la jornada una vez sincronizada, se debe eliminar su línea de asistencia.
- **¿Para qué?** Elimina el registro correspondiente en la tabla `crew_daily_workers`.

**Reglas de Negocio y Restricciones:**

1. **Salvaguarda de Actividad Laboral Imputada:** Antes de eliminar la línea de asistencia, el backend comprueba si el operario tiene partes de trabajo, horas de labor o rendimientos registrados contra ese diario de cuadrilla en esa fecha. Si existe actividad registrada, la operación es **bloqueada** respondiendo `409 Conflict` (`WORKER_HAS_LOGGED_ACTIVITY`), obligando a reasignar o cancelar previamente sus imputaciones de trabajo.
2. **Identificación por ID o UUID:** Admite el ID canónico en la URL (`/api/crews/daily-workers/{id}`) o el parámetro de consulta `?client_uuid={uuid}` para conciliación offline.
3. **Idempotencia:** Si el registro ya fue eliminado previamente, responde `200 OK` sin error.

- **Método:** `DELETE`
- **Ruta:** `/api/crews/daily-workers/{id}`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "DAILY_WORKER_DELETED",
  "data": {
    "id": 303,
    "deleted": true
  }
}
```

- **Respuesta de Error `409 Conflict` (si tiene partes de trabajo imputados):**

```json
{
  "error": true,
  "message": "WORKER_HAS_LOGGED_ACTIVITY",
  "detail": "No se puede eliminar el trabajador de la cuadrilla porque ya tiene partes de trabajo o rendimientos imputados en esta jornada."
}
```

---

---

## **TAREA 3: ENDPOINT DE ALTA RÁPIDA DE TRABAJADORES EN CAMPO (OFFLINE-FIRST)**

**Descripción General:**
Implementar el endpoint para dar de alta nuevos operarios en campo con comprobación de duplicidad por DNI/NIE, asignación de precontrato temporal y estado `PENDING_VALIDATION` para RRHH.

---

## **SUBTAREA 3.1: `POST /api/workers/quick-create` (ALTA RÁPIDA DE OPERARIO Y PRECONTRATO)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Un trabajador de refuerzo llega a primera hora al tajo sin estar registrado previamente en el CRM de oficina. El encargado debe poder enrolarlo en 30 segundos para incluirlo en la lista.
- **¿Para qué?** Inserta el registro en `subjects` con `hr_validation_status = 'PENDING_VALIDATION'` y genera un precontrato básico en `contracts`. Si el DNI ya existía en la base central (*Merge & Attach*), asocia el sujeto existente sin duplicar la persona física.

**Reglas de Negocio y Restricciones:**

1. **Resolución de DNI Duplicado (*Merge & Attach*):** Si el `national_id` (DNI/NIE) ya existe en `subjects`:
   - No crea un nuevo sujeto duplicado.
   - Vincula el contrato o jornada al `subject_id` existente y actualiza `client_uuid` para correlacionar la base local del móvil.
2. **Trazabilidad:** Marca `created_from_app = 1` y `created_by_user_id` con el ID del encargado autenticado.

- **Método:** `POST`
- **Ruta:** `/api/workers/quick-create`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`, `Content-Type: application/json`
- **Payload (`WorkerQuickCreateRequest`):**

```json
{
  "client_uuid": "a1b2c3d4-e5f6-4a7b-8c9d-0123456789ef",
  "project_id": 12,
  "campaign_id": 3,
  "name": "Ahmed",
  "last_names": "El Mansouri",
  "national_id": "Y1234567K",
  "phone": "+34600112233",
  "worker_type": "EVENTUAL",
  "supplier_id": null,
  "standard_hours": 8.00,
  "contract_start_date": "2026-10-09"
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "WORKER_QUICK_CREATED",
  "data": {
    "subject_id": 315,
    "contract_id": 142,
    "client_uuid": "a1b2c3d4-e5f6-4a7b-8c9d-0123456789ef",
    "name": "Ahmed",
    "last_names": "El Mansouri",
    "national_id": "Y1234567K",
    "worker_type": "EVENTUAL",
    "hr_validation_status": "PENDING_VALIDATION",
    "is_duplicate_merged": false,
    "created_at": "2026-10-09T08:20:00Z"
  }
}
```
