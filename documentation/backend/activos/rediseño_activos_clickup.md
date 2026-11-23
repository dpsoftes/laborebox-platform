## **TAREA 1: MIGRACIONES DE BASE DE DATOS (DESACOPLAMIENTO DE ACTIVOS RESPECTO A PROYECTOS)**

**Descripción General:**
Realizar los cambios estructurales en la base de datos para desacoplar el inventario de activos (`assets`) de la tabla de proyectos (`projects`). La gestión de flota pasa a ser un catálogo maestro global corporativo y su vinculación con los proyectos se realiza a través de una tabla puente M:N (`project_assets`).

*(Nota: Las tablas `asset_insurance_policies` y `asset_amortizations` ya existentes no sufren modificaciones en su estructura y se mantienen intactas).*

---

## **SUBTAREA 1.1: CREACIÓN DE LA TABLA PUENTE `project_assets`**

**Objetivo:** Crear la tabla intermedia para la asignación M:N de activos a proyectos.

| **Campo**   | **Tipo PostgreSQL**       | **Nulo** | **Default**     | **Descripción**                            |
| :---------------- | :------------------------------ | :------------- | :-------------------- | :------------------------------------------------ |
| `id`            | `SERIAL PRIMARY KEY`          | NO             | Auto-incremental      | Identificador de la asignación                   |
| `project_id`    | `INTEGER`                     | NO             | -                     | FK ->`projects.id`                              |
| `asset_id`      | `INTEGER`                     | NO             | -                     | FK ->`assets.id`                                |
| `is_active`     | `BOOLEAN`                     | NO             | `TRUE`              | Estado operativo de la asignación en el proyecto |
| `assigned_at`   | `TIMESTAMP WITHOUT TIME ZONE` | NO             | `CURRENT_TIMESTAMP` | Fecha de vinculación al proyecto                 |
| `unassigned_at` | `TIMESTAMP WITHOUT TIME ZONE` | SÍ            | `NULL`              | Fecha de desvinculación                          |
| `notes`         | `TEXT`                        | SÍ            | `NULL`              | Observaciones de uso en el proyecto               |
| `created_at`    | `TIMESTAMP WITHOUT TIME ZONE` | NO             | `CURRENT_TIMESTAMP` | Creación del registro                            |
| `updated_at`    | `TIMESTAMP WITHOUT TIME ZONE` | NO             | `CURRENT_TIMESTAMP` | Última modificación                             |

```sql
CREATE TABLE IF NOT EXISTS project_assets (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    asset_id INTEGER NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    assigned_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    unassigned_at TIMESTAMP WITHOUT TIME ZONE NULL,
    notes TEXT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_project_assets_project 
        FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
    CONSTRAINT fk_project_assets_asset 
        FOREIGN KEY (asset_id) REFERENCES assets (id) ON DELETE CASCADE,
    CONSTRAINT uq_project_asset_assignment 
        UNIQUE (project_id, asset_id)
);

CREATE INDEX IF NOT EXISTS idx_proj_asset_project ON project_assets (project_id);
CREATE INDEX IF NOT EXISTS idx_proj_asset_asset ON project_assets (asset_id);
CREATE INDEX IF NOT EXISTS idx_proj_asset_status ON project_assets (is_active);
```

---

## **SUBTAREA 1.2: MIGRACIÓN DE ASIGNACIONES EXISTENTES**

**Objetivo:** Traspasar las asignaciones actuales de `assets.project_id` a la tabla puente `project_assets` antes de eliminar la columna.

```sql
INSERT INTO project_assets (project_id, asset_id, is_active, assigned_at, created_at, updated_at)
SELECT 
    a.project_id, 
    a.id, 
    COALESCE(a.is_active, TRUE), 
    COALESCE(a.created_at, CURRENT_TIMESTAMP), 
    CURRENT_TIMESTAMP, 
    CURRENT_TIMESTAMP
FROM assets a
WHERE a.project_id IS NOT NULL
ON CONFLICT (project_id, asset_id) DO NOTHING;
```

---

## **SUBTAREA 1.3: MODIFICACIÓN DE LA TABLA `assets` (ELIMINACIÓN DE `project_id`)**

**Objetivo:** Desacoplar definitivamente la tabla `assets` eliminando la clave foránea a proyectos y estableciendo el código de activo como único a nivel global.

```sql
-- 1. Eliminar índices que dependían de project_id
DROP INDEX IF EXISTS idx_asset_project_code;
DROP INDEX IF EXISTS idx_asset_project;

-- 2. Eliminar la columna project_id
ALTER TABLE assets DROP COLUMN IF EXISTS project_id;

-- 3. Crear índice único global sobre code
CREATE UNIQUE INDEX IF NOT EXISTS idx_asset_code_unique ON assets (code);
```

---

---

## **TAREA 2: ENDPOINTS NUEVOS Y MODIFICADOS (MÓDULO ACTIVOS)**

**Descripción General:**
A continuación se detallan únicamente los endpoints que **se crean como nuevos** (para el catálogo global y para la regla de asignación a proyectos) o que **se modifican respecto a la versión anterior**. Los endpoints de pólizas y amortizaciones se mantienen sin cambios y no se incluyen aquí.

---

## **SUBTAREA 2.1: `POST /api/assets/list` (NUEVO - CATÁLOGO GLOBAL PAGINADO)**

- **Tipo:** **NUEVO ENDPOINT**
- **Método:** `POST`
- **Ruta:** `/api/assets/list`
- **Motivo:** En la versión anterior los activos solo se consultaban dentro de un proyecto. Este endpoint permite consultar todo el catálogo maestro corporativo de forma paginada y filtrable.
- **Parámetros de Entrada (`ListRequest`):**

```json
{
  "page": 0,
  "pageSize": 10,
  "searchTerm": "John Deere",
  "sort": {
    "field": "code",
    "direction": "asc"
  },
  "filters": {
    "nature": "FIXED",
    "activity": "PRODUCTION",
    "subject_id": 1,
    "is_active": true
  }
}
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "totalRegs": 1,
  "data": [
    {
      "id": 1,
      "code": "V.01",
      "name": "Tractor John Deere 6120M",
      "technical_id": "1234-LMN",
      "activity": "PRODUCTION",
      "nature": "FIXED",
      "subject": {
        "id": 1,
        "name": "Agroindustrias del Sur S.L.",
        "tax_code": "B12345678",
        "role": "ADMINISTRATIVE_ENTITY"
      },
      "pyg_account": "6810001",
      "current_policy": {
        "id": 101,
        "insurance_company": "Mapfre Agro",
        "policy_number": "POL-998877",
        "expiration_date": "2026-12-31",
        "premium_amount": 850.00,
        "is_expired": false,
        "days_to_expire": 101
      },
      "acquisition_value": 85000.00,
      "amortization_years": 10,
      "hourly_amortization_rate": 10.00,
      "annual_amortization": 8000.00,
      "last_amortization_date": "2033-01-15",
      "is_active": true,
      "created_at": "2023-01-15T08:30:00Z"
    }
  ]
}
```

---

## **SUBTAREA 2.2: `GET /api/assets/simple-list` (NUEVO - SELECTOR GLOBAL)**

- **Tipo:** **NUEVO ENDPOINT**
- **Método:** `GET`
- **Ruta:** `/api/assets/simple-list`
- **Motivo:** Proyección ligera de todo el catálogo global para alimentar selectores y filtros sin estar atado a un proyecto.
- **Parámetros de Entrada:** Ninguno.
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 1,
      "code": "V.01",
      "name": "101 - Tractor John Deere 6120M",
      "nature": "FIXED",
      "activity": "PRODUCTION"
    },
    {
      "id": 2,
      "code": "EV.01",
      "name": "EV.01 - Cosechadora Vibradora Pellenc 5680",
      "nature": "EVENTUAL",
      "activity": "PRODUCTION"
    }
  ]
}
```

---

## **SUBTAREA 2.3: `POST /api/assets` (NUEVO - ALTA DE ACTIVO GLOBAL)**

- **Tipo:** **NUEVO ENDPOINT**
- **Método:** `POST`
- **Ruta:** `/api/assets`
- **Motivo:** Crea un activo en el catálogo maestro central. **Ya no recibe `project_id` en la URL ni en el payload**.
- **Parámetros de Entrada (Body JSON):**

```json
{
  "code": "V.05",
  "name": "Atomizador Fede Qi 3000L",
  "technical_id": "9988-KZZ",
  "activity": "PRODUCTION",
  "nature": "FIXED",
  "subject_id": 1,
  "start_date": "2026-03-01",
  "amortization_years": 8,
  "acquisition_value": 32000.00,
  "residual_value": 2000.00,
  "estimated_annual_hours": 600,
  "hourly_amortization_rate": 6.25,
  "pyg_account": "6810005",
  "notes": "Atomizador para tratamientos fitosanitarios",
  "is_active": true,
  "initial_policy": {
    "fiscal_year": 2026,
    "insurance_company": "Allianz Seguros",
    "policy_number": "ALL-554433",
    "start_date": "2026-03-01",
    "expiration_date": "2027-02-28",
    "premium_amount": 420.00,
    "payment_frequency": "ANNUAL"
  }
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "ASSET_CREATED_SUCCESSFULLY",
  "data": {
    "id": 5,
    "code": "V.05",
    "name": "Atomizador Fede Qi 3000L",
    "technical_id": "9988-KZZ",
    "activity": "PRODUCTION",
    "nature": "FIXED",
    "subject_id": 1,
    "is_active": true,
    "created_at": "2026-09-21T11:45:00Z"
  }
}
```

---

## **SUBTAREA 2.4: `GET /api/assets/{id}` (MODIFICADO - DETALLE DEL ACTIVO)**

- **Tipo:** **ENDPOINT MODIFICADO**
- **Método:** `GET`
- **Ruta:** `/api/assets/{id}`
- **Qué cambia respecto a la versión anterior:**
  1. **Se elimina:** El campo escalar `project_id`.
  2. **Se añade:** La lista `assigned_projects` que contiene los proyectos donde este activo está actualmente asignado.
- **Parámetros de Entrada:** Path `id` (`integer`).
- **Respuesta `200 OK` (Muestra de lo que debe devolver ahora):**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": {
    "id": 1,
    "code": "V.01",
    "name": "Tractor John Deere 6120M",
    "technical_id": "1234-LMN",
    "activity": "PRODUCTION",
    "nature": "FIXED",
    "subject_id": 1,
    "subject": {
      "id": 1,
      "name": "Agroindustrias del Sur S.L.",
      "tax_code": "B12345678",
      "role": "ADMINISTRATIVE_ENTITY"
    },
    "start_date": "2023-01-15",
    "end_date": null,
    "amortization_years": 10,
    "acquisition_value": 85000.00,
    "residual_value": 5000.00,
    "estimated_annual_hours": 800,
    "hourly_amortization_rate": 10.00,
    "pyg_account": "6810001",
    "accumulated_amortization": 24000.00,
    "net_book_value": 61000.00,
    "annual_amortization": 8000.00,
    "notes": "Tractor principal de labranza",
    "is_active": true,
    "insurance_policies": [
      {
        "id": 101,
        "asset_id": 1,
        "fiscal_year": 2026,
        "insurance_company": "Mapfre Agro",
        "policy_number": "POL-998877",
        "start_date": "2026-01-01",
        "expiration_date": "2026-12-31",
        "premium_amount": 850.00,
        "payment_frequency": "ANNUAL",
        "is_current": true
      }
    ],
    "assigned_projects": [
      {
        "project_id": 1,
        "project_name": "Finca El Manzanillo 2026",
        "assigned_at": "2026-01-10T09:00:00Z",
        "is_active": true
      }
    ]
  }
}
```

---

## **SUBTAREA 2.5: `GET /api/projects/{projectId}/assets/available-assets` (NUEVO - ACTIVOS CANDIDATOS ASIGNABLES)**

- **Tipo:** **NUEVO ENDPOINT**
- **Método:** `GET`
- **Ruta:** `/api/projects/{projectId}/assets/available-assets`
- **Motivo:** Endpoint indispensable para alimentar el selector/modal de *"Añadir Activo al Proyecto"*. Aplica la regla de negocio estricta: solo devuelve activos no vinculados cuyo titular sea un Proveedor activo en el proyecto o un Ente Administrativo propietario de fincas del proyecto.
- **Parámetros de Entrada:** Path `projectId` (`integer`).
- **Lógica de Consulta SQL Backend:**

```sql
SELECT 
    a.id,
    a.code,
    a.name,
    a.technical_id,
    a.nature,
    a.activity,
    s.id AS owner_id,
    s.tax_name AS owner_name,
    s.tax_code AS owner_tax_id,
    s.commercial_name AS owner_tradename,
    CASE 
        WHEN a.nature = 'FIXED' THEN 'ADMINISTRATIVE_ENTITY'
        ELSE 'PROVIDER'
    END AS owner_type
FROM assets a
INNER JOIN subjects s ON s.id = a.subject_id
WHERE a.is_active = TRUE
  AND a.id NOT IN (
      SELECT pa.asset_id 
      FROM project_assets pa 
      WHERE pa.project_id = :projectId
  )
  AND (
      (a.nature = 'EVENTUAL' AND a.subject_id IN (
          SELECT pp.subject_id FROM project_providers pp 
          WHERE pp.project_id = :projectId AND pp.is_active = TRUE
      ))
      OR
      (a.nature = 'FIXED' AND a.subject_id IN (
          SELECT f.administrative_entity_id FROM farms f
          INNER JOIN campaigns c ON c.id = f.campaign_id
          WHERE c.project_id = :projectId AND f.administrative_entity_id IS NOT NULL
          UNION
          SELECT pae.administrative_entity_id FROM project_administrative_entities pae
          WHERE pae.project_id = :projectId
      ))
  )
ORDER BY a.name ASC;
```

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 5,
      "code": "V.05",
      "name": "Atomizador Fede Qi 3000L",
      "technical_id": "9988-KZZ",
      "nature": "FIXED",
      "activity": "PRODUCTION",
      "owner_id": 1,
      "owner_name": "Agroindustrias del Sur S.L.",
      "owner_tax_id": "B12345678",
      "owner_tradename": "Agrosur",
      "owner_type": "ADMINISTRATIVE_ENTITY"
    },
    {
      "id": 8,
      "code": "EV.04",
      "name": "Tractor Frutero New Holland T4.95",
      "technical_id": "NH-FRUT-88",
      "nature": "EVENTUAL",
      "activity": "PRODUCTION",
      "owner_id": 3,
      "owner_name": "Maquinaria y Cuadrillas Levantinas S.A.",
      "owner_tax_id": "A87654321",
      "owner_tradename": "Maquinaria Levantina",
      "owner_type": "PROVIDER"
    }
  ]
}
```

---

## **SUBTAREA 2.6: `POST /api/projects/{projectId}/assets` (MODIFICADO - ASIGNAR ACTIVO EXISTENTE)**

- **Tipo:** **ENDPOINT MODIFICADO RADICALMENTE**
- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/assets`
- **Qué cambia respecto a la versión anterior:**
  * **Antes:** Este endpoint recibía todos los datos del activo (`code`, `name`, `nature`, `pyg_account`...) para crear un activo nuevo incrustado en el proyecto.
  * **Ahora:** **NO crea activos**. Solo recibe el `asset_id` de un activo global existente para asignarlo al proyecto creando un registro en la tabla puente `project_assets`.
- **Validaciones Backend Obligatorias:**
  1. `404 Not Found`: Si el `projectId` o `asset_id` no existen.
  2. `409 Conflict`: Si el activo ya está asignado activamente al proyecto.
  3. `422 Unprocessable Entity`: Si el titular del activo no cumple la regla de pertenencia al proyecto.
- **Parámetros de Entrada:**
  - Path: `projectId` (`integer`).
  - Body JSON:

```json
{
  "asset_id": 5,
  "is_active": true,
  "assigned_at": "2026-09-21T10:00:00Z",
  "notes": "Asignado para la campaña de atomizado"
}
```

- **Respuesta `201 Created`:**

```json
{
  "error": false,
  "message": "ASSET_ASSIGNED_SUCCESSFULLY",
  "data": {
    "id": 12,
    "project_id": 1,
    "asset_id": 5,
    "is_active": true,
    "assigned_at": "2026-09-21T10:00:00Z",
    "notes": "Asignado para la campaña de atomizado",
    "created_at": "2026-09-21T11:50:00Z"
  }
}
```

---

## **SUBTAREA 2.7: `POST /api/projects/{projectId}/assets/list` (MODIFICADO - LISTAR ACTIVOS DEL PROYECTO)**

- **Tipo:** **ENDPOINT MODIFICADO**
- **Método:** `POST`
- **Ruta:** `/api/projects/{projectId}/assets/list`
- **Qué cambia respecto a la versión anterior:**
  * Ahora consulta sobre la tabla puente `project_assets`.
  * La respuesta devuelve los metadatos de la asignación (`id`, `assigned_at`, `unassigned_at`, `notes`) junto con el subobjeto `asset` anidado.
- **Parámetros de Entrada:** Path `projectId` (`integer`), Body `ListRequest`.
- **Respuesta `200 OK` (Muestra de lo que debe devolver ahora):**

```json
{
  "error": false,
  "message": "SUCCESS",
  "totalRegs": 1,
  "data": [
    {
      "id": 10,
      "project_id": 1,
      "asset_id": 1,
      "is_active": true,
      "assigned_at": "2026-01-10T09:00:00Z",
      "unassigned_at": null,
      "notes": "Asignado a labores de poda y transporte",
      "asset": {
        "id": 1,
        "code": "V.01",
        "name": "Tractor John Deere 6120M",
        "technical_id": "1234-LMN",
        "nature": "FIXED",
        "activity": "PRODUCTION",
        "subject": {
          "id": 1,
          "name": "Agroindustrias del Sur S.L.",
          "tax_code": "B12345678",
          "role": "ADMINISTRATIVE_ENTITY"
        }
      }
    }
  ]
}
```

---

## **SUBTAREA 2.8: `DELETE /api/projects/{projectId}/assets/{id}` (MODIFICADO - DESVINCULAR DEL PROYECTO)**

- **Tipo:** **ENDPOINT MODIFICADO**
- **Método:** `DELETE`
- **Ruta:** `/api/projects/{projectId}/assets/{id}`
- **Qué cambia respecto a la versión anterior:**
  * **Antes:** El parámetro `id` era el ID del activo y eliminaba/desactivaba el activo por completo.
  * **Ahora:** El parámetro `id` es el ID del registro en la tabla puente `project_assets`. Solo desvincula el activo de este proyecto específico (`unassigned_at = CURRENT_TIMESTAMP` o borrado del registro puente), **sin tocar ni eliminar el activo del catálogo global**.
- **Parámetros de Entrada:** Path `projectId` (`integer`), Path `id` (`integer` del registro en `project_assets`).
- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": "ASSET_UNLINKED_SUCCESSFULLY",
  "data": true
}
```
