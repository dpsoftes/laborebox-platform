# Especificación Técnica: Desacoplamiento de Activos respecto a Proyectos y Rediseño de Flota Global

**Módulo:** Activos y Maquinaria (`AppModule.ASSETS`)
**Destinatarios:** Equipo de Backend & Equipo de Frontend
**Ubicación:** `documentation/activos/`
**Autor:** Senior Software Architect
**Fecha:** Septiembre 2026
**Versión:** 2.3.0 (Especificación completa de parámetros y contratos JSON para cada endpoint)

---

## 1. Visión General y Reglas de Negocio

### 1.1 Catálogo Maestro Global de Activos (Sidebar: `/assets`)

* Los activos pasan a gestionarse en el **menú principal de primer nivel (`/assets`)**, representando el inventario global de vehículos, maquinaria y aperos.
* **Alta Global:** Al registrar un activo en el catálogo maestro, se asigna su titularidad a cualquier sujeto del sistema:
  * **Fijo (`nature = 'FIXED'`):** Titularidad de un Ente Administrativo (`ADMINISTRATIVE_ENTITY`).
  * **Eventual (`nature = 'EVENTUAL'`):** Titularidad de un Proveedor de servicios (`PROVIDER`).

---

### 1.2 Regla de Pertenencia y Asignación de Activos a Proyectos

Cuando un usuario desea asignar un activo a un proyecto específico (`POST /api/projects/{projectId}/assets`), el sistema debe validar obligatoriamente que el activo cumpla una de las siguientes dos condiciones:

1. **Si el activo es FIJO (`nature = 'FIXED'`):**
   * Su Ente Administrativo titular **debe ser propietario de una o varias fincas vinculadas a las campañas de ese proyecto** (o figurar en la asignación de `project_administrative_entities`).
2. **Si el activo es EVENTUAL (`nature = 'EVENTUAL'`):**
   * Su Proveedor titular **debe estar previamente contratado, vinculado y activo en `project_providers` de ese proyecto**.

> [!IMPORTANT]
> **Filtro Estricto de Disponibilidad:** Un activo cuyo titular no tenga fincas en el proyecto o no esté contratado como proveedor en el mismo, **queda excluido de la lista de activos susceptibles de ser asignados** a ese proyecto.

---

## 2. Modificaciones de Base de Datos (Scripts SQL para Backend)

El equipo de backend debe ejecutar los siguientes cambios estructurales sobre la base de datos PostgreSQL:

### 2.1 Creación de la Tabla Puente `project_assets`

```sql
-- 1. Crear tabla puente de asignación de activos a proyectos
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

    -- Claves foráneas con borrado e integridad referencial
    CONSTRAINT fk_project_assets_project 
        FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
    CONSTRAINT fk_project_assets_asset 
        FOREIGN KEY (asset_id) REFERENCES assets (id) ON DELETE CASCADE,
  
    -- Evitar duplicados de asignación activa
    CONSTRAINT uq_project_asset_assignment 
        UNIQUE (project_id, asset_id)
);

-- Índices de rendimiento
CREATE INDEX IF NOT EXISTS idx_proj_asset_project ON project_assets (project_id);
CREATE INDEX IF NOT EXISTS idx_proj_asset_asset ON project_assets (asset_id);
CREATE INDEX IF NOT EXISTS idx_proj_asset_status ON project_assets (is_active);
```

### 2.2 Migración de Datos Existentes a la Tabla Puente

```sql
-- 2. Migrar los vínculos proyecto-activo existentes a la tabla puente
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

### 2.3 Desacoplamiento de la Tabla `assets`

```sql
-- 3. Eliminar la dependencia directa de project_id en la tabla assets
-- Primero eliminamos los índices y constraints que dependían de project_id
DROP INDEX IF EXISTS idx_asset_project_code;
DROP INDEX IF EXISTS idx_asset_project;

-- Eliminamos la columna project_id
ALTER TABLE assets DROP COLUMN IF EXISTS project_id;

-- Creamos el nuevo índice único global sobre el código de activo
CREATE UNIQUE INDEX IF NOT EXISTS idx_asset_code_unique ON assets (code);
```

---

### 2.4 Consulta SQL del Endpoint de Activos Disponibles (`available-assets`)

```sql
-- Parámetro de entrada: :projectId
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
  -- 1. Excluir los activos que ya están asignados a este proyecto
  AND a.id NOT IN (
      SELECT pa.asset_id 
      FROM project_assets pa 
      WHERE pa.project_id = :projectId
  )
  -- 2. Filtrar por cumplimiento de la regla de pertenencia al proyecto
  AND (
      -- Condición A: Activo de Proveedor cuyo proveedor está contratado y activo en el proyecto
      (
          a.nature = 'EVENTUAL' 
          AND a.subject_id IN (
              SELECT pp.subject_id 
              FROM project_providers pp 
              WHERE pp.project_id = :projectId 
                AND pp.is_active = TRUE
          )
      )
      OR
      -- Condición B: Activo Fijo cuyo Ente Administrativo es propietario de fincas del proyecto
      --              o está asignado a project_administrative_entities
      (
          a.nature = 'FIXED' 
          AND a.subject_id IN (
              SELECT f.administrative_entity_id 
              FROM farms f
              INNER JOIN campaigns c ON c.id = f.campaign_id
              WHERE c.project_id = :projectId 
                AND f.administrative_entity_id IS NOT NULL

              UNION

              SELECT pae.administrative_entity_id 
              FROM project_administrative_entities pae
              WHERE pae.project_id = :projectId
          )
      )
  )
ORDER BY a.name ASC;
```

---

## 3. Especificación Detallada de Endpoints: Parámetros y Formatos JSON

### 3.1 Módulo Global de Activos (Catálogo Maestro en `/assets`)

---

#### 1. `POST /api/assets/list`

* **Descripción:** Listado paginado y filtrable de toda la flota corporativa de maquinaria.
* **Parámetros de Entrada (Body JSON):**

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

* **Formato de Respuesta (Response JSON - 200 OK):**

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

#### 2. `GET /api/assets/simple-list`

* **Descripción:** Selector ligero para desplegables de búsqueda rápida.
* **Parámetros de Entrada:** Ninguno.
* **Formato de Respuesta (Response JSON - 200 OK):**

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

#### 3. `POST /api/assets`

* **Descripción:** Alta de un nuevo activo en el inventario global (sin asociar a ningún proyecto).
* **Parámetros de Entrada (Body JSON):**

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
  "notes": "Atomizador para tratamientos en olivar intensivo",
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

* **Formato de Respuesta (Response JSON - 201 Created):**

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

#### 4. `GET /api/assets/{id}`

* **Descripción:** Ficha técnica completa del activo con pólizas y proyectos vinculados.
* **Parámetros de Entrada:** Path `id` (`integer`).
* **Formato de Respuesta (Response JSON - 200 OK):**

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
    "notes": "Tractor principal asignado a labores pesadas",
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

#### 5. `PATCH /api/assets/{id}`

* **Descripción:** Modificación parcial de datos técnicos, contables o estado del activo.
* **Parámetros de Entrada:** Path `id` (`integer`), Body JSON con los campos modificados.
* **Formato de Respuesta (Response JSON - 200 OK):**

```json
{
  "error": false,
  "message": "ASSET_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "updated_at": "2026-09-21T11:46:00Z"
  }
}
```

---

#### 6. `DELETE /api/assets/{id}`

* **Descripción:** Desactiva lógicamente el activo (`is_active = false`).
* **Formato de Respuesta (Response JSON - 200 OK):**

```json
{
  "error": false,
  "message": "ASSET_DEACTIVATED_SUCCESSFULLY",
  "data": true
}
```

---

### 3.2 Módulo de Asignación de Activos a Proyectos (`/api/projects/{projectId}/assets`)

---

#### 1. `POST /api/projects/{projectId}/assets/list`

* **Descripción:** Devuelve la lista de activos que están actualmente vinculados a este proyecto.
* **Parámetros de Entrada:**
  * Path: `projectId` (`integer`).
  * Body JSON:

```json
{
  "page": 0,
  "pageSize": 10,
  "searchTerm": "",
  "filters": {
    "is_active": true
  }
}
```

* **Formato de Respuesta (Response JSON - 200 OK):**

```json
{
  "error": false,
  "message": "SUCCESS",
  "totalRegs": 2,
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
    },
    {
      "id": 11,
      "project_id": 1,
      "asset_id": 3,
      "is_active": true,
      "assigned_at": "2026-02-15T10:30:00Z",
      "unassigned_at": null,
      "notes": "Alquiler temporal para recolección",
      "asset": {
        "id": 3,
        "code": "EV.01",
        "name": "Cosechadora Vibradora Pellenc 5680",
        "technical_id": "RENT-PELLENC-09",
        "nature": "EVENTUAL",
        "activity": "PRODUCTION",
        "subject": {
          "id": 3,
          "name": "Maquinaria y Cuadrillas Levantinas S.A.",
          "tax_code": "A87654321",
          "role": "PROVIDER"
        }
      }
    }
  ]
}
```

---

#### 2. `GET /api/projects/{projectId}/assets/available-assets`

* **Descripción:** Devuelve los activos globales **candidatos y susceptibles de ser asignados** al proyecto (cumplen la condición de pertenecer a Entes de las Fincas del proyecto o Proveedores contratados en el proyecto, y **no están ya asignados**).
* **Parámetros de Entrada:** Path `projectId` (`integer`).
* **Formato de Respuesta (Response JSON - 200 OK):**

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

#### 3. `POST /api/projects/{projectId}/assets`

* **Descripción:** Asigna un activo existente al proyecto creando el registro en `project_assets`.
* **Parámetros de Entrada:**
  * Path: `projectId` (`integer`).
  * Body JSON:

```json
{
  "asset_id": 5,
  "is_active": true,
  "assigned_at": "2026-09-21T10:00:00Z",
  "notes": "Asignado para la campaña de atomizado"
}
```

* **Formato de Respuesta (Response JSON - 201 Created):**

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

* **Respuestas de Error Posibles:**
  * `404 Not Found`: Si el `projectId` o `asset_id` no existen.
  * `422 Unprocessable Entity`: Si el activo no cumple la regla de pertenencia (Proveedor no contratado o Ente sin fincas en el proyecto).
  * `409 Conflict`: Si el activo ya está asignado actualmente al proyecto.

---

#### 4. `DELETE /api/projects/{projectId}/assets/{id}`

* **Descripción:** Desvincula el activo del proyecto (elimina o marca como inactivo el registro `id` de `project_assets`). **No elimina el activo del catálogo maestro global**.
* **Parámetros de Entrada:**
  * Path: `projectId` (`integer`), `id` (`integer`, ID de la asignación en `project_assets`).
* **Formato de Respuesta (Response JSON - 200 OK):**

```json
{
  "error": false,
  "message": "ASSET_UNLINKED_SUCCESSFULLY",
  "data": true
}
```

---

### 3.3 Módulo de Pólizas de Seguro del Activo (`/api/assets/{assetId}/insurance-policies`)

---

#### 1. `GET /api/assets/{assetId}/insurance-policies`

* **Descripción:** Devuelve el historial completo de pólizas de seguro suscritas para el activo especificado.
* **Parámetros de Entrada:** Path `assetId` (`integer`).
* **Formato de Respuesta (Response JSON - 200 OK):**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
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
      "coverage_notes": "Todo riesgo con franquicia de 300€",
      "is_current": true,
      "created_at": "2026-01-02T10:00:00Z"
    }
  ]
}
```

---

#### 2. `POST /api/assets/{assetId}/insurance-policies`

* **Descripción:** Registra una nueva póliza de seguro asociada al activo.
* **Parámetros de Entrada:**
  * Path: `assetId` (`integer`).
  * Body JSON:

```json
{
  "fiscal_year": 2027,
  "insurance_company": "Mapfre Agro",
  "policy_number": "POL-998878",
  "start_date": "2027-01-01",
  "expiration_date": "2027-12-31",
  "premium_amount": 890.00,
  "payment_frequency": "ANNUAL",
  "coverage_notes": "Renovación con cobertura de robo e incendio"
}
```

* **Formato de Respuesta (Response JSON - 201 Created):**

```json
{
  "error": false,
  "message": "INSURANCE_POLICY_CREATED_SUCCESSFULLY",
  "data": {
    "id": 102,
    "asset_id": 1,
    "fiscal_year": 2027,
    "insurance_company": "Mapfre Agro",
    "policy_number": "POL-998878",
    "start_date": "2027-01-01",
    "expiration_date": "2027-12-31",
    "premium_amount": 890.00,
    "payment_frequency": "ANNUAL",
    "coverage_notes": "Renovación con cobertura de robo e incendio",
    "created_at": "2026-09-21T11:55:00Z"
  }
}
```

---

#### 3. `GET /api/assets/{assetId}/insurance-policies/{id}`

* **Descripción:** Obtiene los datos detallados de una póliza de seguro concreta.
* **Parámetros de Entrada:**
  * Path: `assetId` (`integer`), `id` (`integer`, ID de la póliza).
* **Formato de Respuesta (Response JSON - 200 OK):**

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": {
    "id": 101,
    "asset_id": 1,
    "fiscal_year": 2026,
    "insurance_company": "Mapfre Agro",
    "policy_number": "POL-998877",
    "start_date": "2026-01-01",
    "expiration_date": "2026-12-31",
    "premium_amount": 850.00,
    "payment_frequency": "ANNUAL",
    "coverage_notes": "Todo riesgo con franquicia de 300€",
    "is_current": true,
    "created_at": "2026-01-02T10:00:00Z"
  }
}
```

---

#### 4. `PATCH /api/assets/{assetId}/insurance-policies/{id}`

* **Descripción:** Modifica los datos de una póliza existente.
* **Parámetros de Entrada:**
  * Path: `assetId` (`integer`), `id` (`integer`).
  * Body JSON:

```json
{
  "premium_amount": 875.00,
  "coverage_notes": "Ajuste de prima tras revisión"
}
```

* **Formato de Respuesta (Response JSON - 200 OK):**

```json
{
  "error": false,
  "message": "INSURANCE_POLICY_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 101,
    "updated_at": "2026-09-21T11:58:00Z"
  }
}
```

---

#### 5. `DELETE /api/assets/{assetId}/insurance-policies/{id}`

* **Descripción:** Elimina el registro de la póliza de seguro.
* **Parámetros de Entrada:**
  * Path: `assetId` (`integer`), `id` (`integer`).
* **Formato de Respuesta (Response JSON - 200 OK):**

```json
{
  "error": false,
  "message": "INSURANCE_POLICY_DELETED_SUCCESSFULLY",
  "data": true
}
```

---

## 4. Modificaciones en Esquema DBML ([`database_schema.dbml`](file:///d:/program/node/laborebox/documentation/database_schema.dbml))

```dbml
Table assets {
  id integer [primary key, increment]
  code varchar(50) [unique, not null, note: 'Código único de flota global (ej: V.01, TRAC-02)']
  name varchar(150) [not null, note: 'Nombre descriptivo (ej: Tractor John Deere 6120M)']
  technical_id varchar(100) [note: 'Matrícula, bastidor o serial']
  activity AssetActivity [not null, default: 'PRODUCTION', note: 'Actividad PyG (PRODUCTION, SALES, GENERAL)']
  nature AssetNature [not null, note: 'Naturaleza jurídica: FIXED o EVENTUAL']
  subject_id integer [ref: > subjects.id, not null, note: 'Sujeto titular (Ente si FIXED, Proveedor si EVENTUAL)']
  
  start_date date [note: 'Fecha de adquisición']
  end_date date [note: 'Fecha de baja']
  amortization_years integer [note: 'Años de amortización']
  acquisition_value "decimal(12, 2)" [note: 'Valor de adquisición (€)']
  residual_value "decimal(12, 2)" [default: 0.00, note: 'Valor residual (€)']
  estimated_annual_hours integer [default: 800, note: 'Horas estándar anuales']
  hourly_amortization_rate "decimal(10, 2)" [note: 'Tarifa horaria de amortización (€/h)']
  pyg_account varchar(50) [note: 'Cuenta contable PyG']
  
  notes text [note: 'Observaciones']
  is_active boolean [default: true, note: 'Estado operativo']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    code [name: 'idx_asset_code_unique', unique]
    subject_id [name: 'idx_asset_subject']
    nature [name: 'idx_asset_nature']
    activity [name: 'idx_asset_activity']
    is_active [name: 'idx_asset_status']
  }
}

Table project_assets {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null, note: 'Proyecto al que se asigna']
  asset_id integer [ref: > assets.id, not null, note: 'Activo asignado']
  is_active boolean [default: true, note: 'Estado operativo en el proyecto']
  assigned_at timestamp [default: `CURRENT_TIMESTAMP`, note: 'Fecha de vinculación']
  unassigned_at timestamp [null, note: 'Fecha de desvinculación']
  notes text [note: 'Observaciones de uso en el proyecto']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (project_id, asset_id) [name: 'idx_proj_asset_unique', unique]
    project_id [name: 'idx_proj_asset_project']
    asset_id [name: 'idx_proj_asset_asset']
    is_active [name: 'idx_proj_asset_status']
  }
  note: 'Asignación M:N de Activos a Proyectos'
}
```

---

## 5. Modificaciones en OpenAPI / Swagger ([`documentation/swagger_es.yml`](file:///d:/program/node/laborebox/documentation/swagger_es.yml))

```yaml
paths:
  /api/projects/{projectId}/assets/available-assets:
    get:
      summary: Activos disponibles y susceptibles de asignarse a este proyecto
      description: Devuelve los activos globales no asignados cuyos titulares sean Proveedores contratados en el proyecto o Entes con fincas en el proyecto.
      tags: [Proyectos - Activos]
      parameters:
        - name: projectId
          in: path
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Listado de activos candidatos
          content:
            application/json:
              schema:
                type: object
                properties:
                  error:
                    type: boolean
                    example: false
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/AvailableAssetDto'

components:
  schemas:
    AvailableAssetDto:
      type: object
      properties:
        id:
          type: integer
          example: 5
        code:
          type: string
          example: "V.05"
        name:
          type: string
          example: "Atomizador Fede Qi 3000L"
        technical_id:
          type: string
          example: "9988-KZZ"
        nature:
          type: string
          enum: [FIXED, EVENTUAL]
          example: "FIXED"
        activity:
          type: string
          enum: [PRODUCTION, SALES, GENERAL]
          example: "PRODUCTION"
        owner_id:
          type: integer
          example: 1
        owner_name:
          type: string
          example: "Agroindustrias del Sur S.L."
        owner_tax_id:
          type: string
          example: "B12345678"
        owner_tradename:
          type: string
          example: "Agrosur"
        owner_type:
          type: string
          enum: [ADMINISTRATIVE_ENTITY, PROVIDER]
          example: "ADMINISTRATIVE_ENTITY"
```

---

## 6. DTOs y Stores en Frontend (Angular 21)

### 6.1 DTO `AvailableAssetDto` ([`src/app/dtos/projects/project-asset-dtos.ts`](file:///d:/program/node/laborebox/src/app/dtos/projects/project-asset-dtos.ts))

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { AssetActivity, AssetNature } from '@core/enums';

export class AvailableAssetDto extends BaseDto<AvailableAssetDto, AvailableAssetDtoSignal> {
  id: number = 0;
  code: string = '';
  name: string = '';
  technical_id: string | null = null;
  nature: AssetNature = AssetNature.FIXED;
  activity: AssetActivity = AssetActivity.PRODUCTION;
  owner_id: number = 0;
  owner_name: string = '';
  owner_tax_id: string = '';
  owner_tradename: string | null = null;
  owner_type: string = '';

  constructor(data?: Partial<AvailableAssetDto> | AvailableAssetDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AvailableAssetDto> | AvailableAssetDtoSignal): AvailableAssetDto {
    return new AvailableAssetDto(data);
  }

  override toSignal(): AvailableAssetDtoSignal {
    return new AvailableAssetDtoSignal(this);
  }
}

export class AvailableAssetDtoSignal extends BaseSignal<AvailableAssetDto, AvailableAssetDtoSignal> {
  id: WritableSignal<number> = signal(0);
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');
  technical_id: WritableSignal<string | null> = signal(null);
  nature: WritableSignal<AssetNature> = signal(AssetNature.FIXED);
  activity: WritableSignal<AssetActivity> = signal(AssetActivity.PRODUCTION);
  owner_id: WritableSignal<number> = signal(0);
  owner_name: WritableSignal<string> = signal('');
  owner_tax_id: WritableSignal<string> = signal('');
  owner_tradename: WritableSignal<string | null> = signal(null);
  owner_type: WritableSignal<string> = signal('');

  constructor(data?: AvailableAssetDto | AvailableAssetDtoSignal | Partial<AvailableAssetDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AvailableAssetDto | AvailableAssetDtoSignal | Partial<AvailableAssetDto>): AvailableAssetDtoSignal {
    return new AvailableAssetDtoSignal(data);
  }

  override toDto(): AvailableAssetDto {
    return new AvailableAssetDto(this);
  }

  override toSignal(): AvailableAssetDtoSignal {
    return new AvailableAssetDtoSignal(this);
  }
}
```

### 6.2 Métodos en `ProjectAssetsStore` ([`src/app/core/store/project-assets.store.ts`](file:///d:/program/node/laborebox/src/app/core/store/project-assets.store.ts))

```typescript
export const ProjectAssetsStore = signalStore(
  { providedIn: 'root' },
  withState({
    projectAssetsList: [] as ProjectAsset[],
    totalAssets: 0,
    availableAssets: [] as AvailableAssetDto[],
    isLoading: false,
    isSaving: false,
  }),
  withMethods((store, api = inject(ApiService)) => ({
    // 1. Carga los activos asignados al proyecto
    async loadProjectAssets(projectId: number, event: LoadDataEvent): Promise<void> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.projectAssetsList, { projectId });
        const res = await api.postList<ProjectAsset>({ url }, event, ProjectAsset);
        patchState(store, { projectAssetsList: res.data || [], totalAssets: res.total || 0 });
      } finally {
        patchState(store, { isLoading: false });
      }
    },

    // 2. Carga los activos candidatos para el modal de asignación
    async loadAvailableAssets(projectId: number): Promise<AvailableAssetDto[]> {
      try {
        const url = buildUrl(EndPoints.projectAssetsAvailable, { projectId });
        const data = await api.get<AvailableAssetDto[]>({ url }, AvailableAssetDto);
        const list = Array.isArray(data) ? data : [];
        patchState(store, { availableAssets: list });
        return list;
      } catch (error) {
        console.error('Error cargando activos disponibles:', error);
        return [];
      }
    },

    // 3. Asigna un activo al proyecto
    async assignAsset(projectId: number, assetId: number, notes?: string): Promise<boolean> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.projectAssets, { projectId });
        const res = await api.post({ url, body: { asset_id: assetId, notes } });
        return !!res;
      } catch (error) {
        console.error('Error asignando activo al proyecto:', error);
        return false;
      } finally {
        patchState(store, { isSaving: false });
      }
    },

    // 4. Desvincula el activo del proyecto
    async unlinkAsset(projectId: number, projectAssetId: number): Promise<boolean> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.projectAssetDetail, { projectId, id: projectAssetId });
        await api.delete({ url });
        return true;
      } catch (error) {
        console.error('Error desvinculando activo:', error);
        return false;
      } finally {
        patchState(store, { isLoading: false });
      }
    },
  }))
);
```
