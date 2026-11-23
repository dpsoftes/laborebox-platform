# Especificación Técnica y Contrato de API: Módulo de Activos (LaboreBox CMS)

> **Documento:** Análisis Técnico, Modelo de Persistencia y Contrato REST de Activos
> **Ubicación:** `documentation/activos/analisis_tecnico_activos.md`
> **Alcance:** Base de Datos (DBML), Backend Laravel (`api_2026`), OpenAPI/Swagger y DTOs Frontend (Angular 21)
> **Fuentes:** `analisis_funcional_activos.md`, `analisis_tecnico_hoja-ruta.md` y `database_schema.dbml`

---

## 1. Visión General de Arquitectura

El módulo de **Activos** gestiona todo el parque móvil, maquinaria pesada, herramientas agrícolas, centros operativos y elementos de pesaje (básculas).

Siguiendo las directrices del Análisis Funcional y la Hoja de Ruta Técnica, los activos se estructuran en torno a una **clasificación dual** vinculada al sistema unificado de `subjects`:

```
                                  ┌──────────────────────────────────────────────┐
                                  │               ACTIVOS (ASSETS)               │
                                  └──────────────────────┬───────────────────────┘
                                                         │
                          ┌──────────────────────────────┴──────────────────────────────┐
                          ▼                                                             ▼
            ┌───────────────────────────┐                                 ┌───────────────────────────┐
            │       ACTIVOS FIJOS       │                                 │     ACTIVOS EVENTUALES    │
            ├───────────────────────────┤                                 ├───────────────────────────┤
            │ • Titular: Ente Admin.    │                                 │ • Titular: Proveedor      │
            │ • Rol: ADMINISTRATIVE_ENT │                                 │ • Rol: PROVIDER           │
            │ • Amortización Contable   │                                 │ • Sin amortización        │
            │ • Pólizas de Seguro       │                                 │ • Alquiler / Uso temporal │
            │ • Imputación PyG directa  │                                 │ • Tarifas Proveedor/Tarea │
            └───────────────────────────┘                                 └───────────────────────────┘
```

> [!NOTE]
> **Desacoplamiento del Operario:** El operario/conductor que maneja el activo no forma parte de la definición del activo en su catálogo maestro. Dicha asignación se realiza dinámicamente en los partes diarios de trabajo o en las cuadrillas de campo.

---

## 2. Modelo Relacional de Base de Datos

### 2.1. Definición DBML

```dbml
// ================================================================
// MÓDULO DE ACTIVOS Y MAQUINARIA (ASSETS)
// ================================================================

Enum AssetNature {
  FIXED     // Activo fijo patrimonial (propiedad de Ente Administrativo)
  EVENTUAL  // Activo temporal/alquilado (propiedad de Proveedor)
}

Enum AssetActivity {
  PRODUCTION // Producción / Explotación agrícola (Gastos a cuentas de cultivo 60x/62x)
  SALES      // Logística / Comercialización (Gastos a cuentas de ventas 70x/71x)
  GENERAL    // Gastos generales / Estructura corporativa
}

Table assets {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, not null, note: 'Proyecto en el que opera el activo']
  code varchar(50) [not null, note: 'Código único identificativo (ej: V.01, TRAC-02)']
  name varchar(150) [not null, note: 'Nombre descriptivo (ej: Tractor John Deere 6120M)']
  technical_id varchar(100) [note: 'Matrícula, número de bastidor o serial']
  activity AssetActivity [not null, default: 'PRODUCTION', note: 'Actividad de imputación en PyG']
  nature AssetNature [not null, note: 'Naturaleza jurídica: FIXED o EVENTUAL']
  
  // Titularidad unificada:
  subject_id integer [ref: > subjects.id, not null, note: 'Sujeto titular (Ente Administrativo si FIXED, Proveedor si EVENTUAL)']
  
  // Parámetros contables y de reparto (solo para FIXED):
  start_date date [note: 'Fecha de alta o adquisición']
  end_date date [note: 'Fecha de baja o fin de vida útil']
  amortization_years integer [note: 'Años de amortización contable (ej: 10)']
  acquisition_value "decimal(12, 2)" [note: 'Valor de compra o adquisición (€)']
  residual_value "decimal(12, 2)" [default: 0.00, note: 'Valor residual estimado (€)']
  estimated_annual_hours integer [default: 800, note: 'Horas estándar de trabajo estimadas al año']
  hourly_amortization_rate "decimal(10, 2)" [note: 'Tarifa horaria estándar de amortización imputable a labores (€/h)']
  pyg_account varchar(50) [note: 'Código analítico de cuenta contable en PyG']
  
  // Estado y auditoría:
  notes text [note: 'Observaciones técnicas o de mantenimiento']
  is_active boolean [default: true, note: 'Estado operativo (baja lógica)']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    project_id [name: 'idx_asset_project']
    (project_id, code) [name: 'idx_asset_project_code', unique]
    subject_id [name: 'idx_asset_subject']
    nature [name: 'idx_asset_nature']
    activity [name: 'idx_asset_activity']
    is_active [name: 'idx_asset_status']
  }
  note: 'Catálogo de activos fijos y eventuales por proyecto'
}

Table asset_insurance_policies {
  id integer [primary key, increment]
  asset_id integer [ref: > assets.id, not null, note: 'Activo asegurado']
  fiscal_year integer [not null, note: 'Ejercicio fiscal de la póliza (ej: 2026)']
  insurance_company varchar(150) [not null, note: 'Compañía aseguradora (ej: Mapfre, Allianz)']
  policy_number varchar(100) [not null, note: 'Número identificativo de póliza']
  start_date date [not null, note: 'Fecha de efecto']
  expiration_date date [not null, note: 'Fecha de vencimiento']
  premium_amount "decimal(10, 2)" [not null, note: 'Importe de la prima para este ejercicio/anualidad (€)']
  payment_frequency varchar(20) [default: 'ANNUAL', note: 'Frecuencia de pago: ANNUAL | SEMIANNUAL | QUARTERLY | MONTHLY']
  is_current boolean [default: true, note: 'Indica si es la póliza en vigor actual (las anteriores pasan a false)']
  notes text [note: 'Coberturas, franquicias o notas adicionales de la renovación']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    asset_id [name: 'idx_aip_asset']
    (asset_id, fiscal_year) [name: 'idx_aip_asset_fiscal_year']
    (asset_id, is_current) [name: 'idx_aip_asset_current']
    expiration_date [name: 'idx_aip_expiration']
  }
  note: 'Historial anual de pólizas y primas de seguro para activos fijos'
}

Table asset_amortizations {
  id integer [primary key, increment]
  project_id integer [ref: > projects.id, null, note: 'Proyecto contable (null si es activo de flota global)']
  asset_id integer [ref: > assets.id, not null, note: 'Activo fijo amortizado']
  fiscal_year integer [not null, note: 'Ejercicio fiscal (ej: 2026)']
  period_type varchar(20) [default: 'ANNUAL', note: 'Tipo de periodo: ANNUAL | MONTHLY | CAMPAIGN | QUARTERLY | CUSTOM']
  period_number integer [default: 1, note: '1..12 para mensual, 1..4 para trimestral, 1 para anual o campaña']
  campaign_id integer [ref: > campaigns.id, null, note: 'Campaña agrícola asociada si el cierre es por campaña']
  
  // Rango de fechas del periodo liquidado:
  period_start_date date [not null, note: 'Fecha de inicio del periodo a liquidar']
  period_end_date date [not null, note: 'Fecha de fin del periodo a liquidar']
  
  // Importes del periodo:
  period_depreciation_quota "decimal(12, 2)" [not null, note: 'Cuota contable amortizable en este periodo específico (€)']
  operational_absorbed_amount "decimal(12, 2)" [default: 0.00, note: 'Importe absorbido por partes de trabajo en los cultivos en este periodo (€)']
  idle_capacity_amount "decimal(12, 2)" [default: 0.00, note: 'Coste de subactividad/inactividad no absorbido en el periodo -> Gastos Estructura (€)']
  
  // Saldos acumulados:
  accumulated_amount "decimal(12, 2)" [not null, note: 'Amortización acumulada histórica a la fecha de cierre (€)']
  net_book_value "decimal(12, 2)" [not null, note: 'Valor Neto Contable (VNC) residual tras este periodo (€)']
  
  // Cierre y estado contable:
  is_posted boolean [default: false, note: 'Indica si el periodo está cerrado y asentado en PyG']
  posted_at timestamp [note: 'Fecha de cierre contable en PyG']
  notes text [note: 'Notas contables, ajustes o desglose de la liquidación']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    project_id [name: 'idx_amort_project']
    asset_id [name: 'idx_amort_asset']
    campaign_id [name: 'idx_amort_campaign']
    (asset_id, fiscal_year, period_type, period_number) [name: 'idx_amort_unique_period', unique]
    is_posted [name: 'idx_amort_posted']
  }
  note: 'Histórico y cuadro de amortizaciones flexibles (mensual, trimestral, campaña, anual)'
}
```

---

## 3. Matriz de Validaciones de Negocio

| Campo / Operación                                                                                      | Regla para Activo FIJO (`FIXED`)                                                                                                                    | Regla para Activo EVENTUAL (`EVENTUAL`)                                                                  |
| :------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| **Titular (`subject_id`)**                                                                      | Obligatorio. Debe pertenecer a un sujeto con rol`ADMINISTRATIVE_ENTITY`.                                                                            | Obligatorio. Debe pertenecer a un sujeto con rol`PROVIDER`.                                              |
| **Amortización (`amortization_years`, `acquisition_value`, `residual_value`)**             | **Habilitado.** `acquisition_value` y `amortization_years` requeridos para activos en balance.                                              | **Bloqueado (NULL).** No amortiza dentro de la sociedad del proyecto.                                |
| **Tarifa Estándar y Horas Estimadas (`estimated_annual_hours`, `hourly_amortization_rate`)** | **Habilitado.** Permite calcular la tarifa horaria estándar de imputación operativa a labores.                                                | **Bloqueado (NULL).** Su tarifa se deriva de los acuerdos con proveedores (`supplier_task_rates`). |
| **Cuadro de Amortizaciones (`asset_amortizations`)**                                            | **Habilitado.** Genera y liquida anualmente la cuota fiscal, absorción operativa y subactividad.                                               | **Bloqueado.** No genera asientos ni registros de amortización patrimonial.                         |
| **Pólizas de Seguro (`asset_insurance_policies`)**                                             | **Habilitado.** Permite registrar histórico de pólizas y primas imputables a PyG.                                                             | **Bloqueado.** El seguro corre a cargo del proveedor externo.                                        |
| **Cuenta PyG (`pyg_account`)**                                                                  | Obligatorio para imputación de amortización y seguros.                                                                                              | Opcional (se utiliza la cuenta de gasto del proveedor).                                                    |
| **Baja / Borrado**                                                                                | **Baja lógica:** Si tiene partes de trabajo o pólizas, no se permite `DELETE` físico (`is_active = false`, `end_date = CURRENT_DATE`). | Idem. Si tiene albaranes o tareas imputadas, se bloquea el borrado físico.                                |

---

## 4. Contrato de Endpoints y APIs REST

Todas las rutas operan bajo autenticación `BearerAuth` con prefijo `/api/`.

### 4.1. Resumen de Endpoints

| Método    | Endpoint                                                | Descripción                                                                                                 |
| :--------- | :------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------- |
| `POST`   | `/api/projects/{projectId}/assets/list`               | Listado paginado de activos del proyecto con filtros avanzados y ordenación.                                |
| `GET`    | `/api/projects/{projectId}/assets/simple-list`        | Listado ligero (id, code, name, nature) para desplegables en partes de trabajo.                              |
| `POST`   | `/api/projects/{projectId}/assets`                    | Crear un nuevo activo (Fijo o Eventual) en el proyecto.                                                      |
| `GET`    | `/api/assets/{id}`                                    | Obtener detalle completo de un activo (incluyendo póliza vigente y datos calculados).                       |
| `PATCH`  | `/api/assets/{id}`                                    | Actualización parcial del activo mediante dirty-checking.                                                   |
| `DELETE` | `/api/assets/{id}`                                    | Baja lógica del activo.                                                                                     |
| `GET`    | `/api/assets/{assetId}/insurance-policies`            | Listar histórico de pólizas de seguro de un activo fijo.                                                   |
| `POST`   | `/api/assets/{assetId}/insurance-policies`            | Añadir una nueva póliza de seguro al activo.                                                               |
| `PATCH`  | `/api/assets/{assetId}/insurance-policies/{policyId}` | Actualizar datos de una póliza de seguro.                                                                   |
| `DELETE` | `/api/assets/{assetId}/insurance-policies/{policyId}` | Eliminar registro de póliza.                                                                                |
| `GET`    | `/api/assets/{assetId}/amortizations`                 | Listar histórico y cuadro de amortizaciones de un activo fijo.                                              |
| `POST`   | `/api/assets/{assetId}/amortizations/generate-plan`   | Generar o recalcular el cuadro de amortización previsto para el activo.                                     |
| `POST`   | `/api/assets/{assetId}/amortizations/{id}/post`       | Asentar y cerrar contablemente el ejercicio de amortización en PyG (con desglose operativo y subactividad). |
| `GET`    | `/api/projects/{projectId}/amortization-summary`      | Resumen global de amortizaciones del proyecto por ejercicio fiscal.                                          |

---

## 5. Especificación Exhaustiva de Payloads y Respuestas

### 5.1. Listado Paginado de Activos

#### `POST /api/projects/{projectId}/assets/list`

##### Request Body (`ListRequest`):

```json
{
  "page": 0,
  "rows": 10,
  "search": "Tractor",
  "order": "code",
  "withTotals": true,
  "filters": {
    "nature": { "value": "FIXED", "full": true },
    "activity": { "value": "PRODUCTION", "full": true },
    "is_active": { "value": true, "full": true }
  }
}
```

##### Response `200 OK` (`BaseResponse` con `AssetListItemDto[]`):

```json
{
  "error": false,
  "message": "SUCCESS",
  "totalRegs": 14,
  "data": [
    {
      "id": 1,
      "project_id": 1,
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
        "id": 10,
        "insurance_company": "Mapfre Agro",
        "policy_number": "POL-987654",
        "expiration_date": "2026-11-30",
        "premium_amount": 850.00,
        "is_expired": false,
        "days_to_expire": 81
      },
      "acquisition_value": 75000.00,
      "amortization_years": 10,
      "annual_amortization": 7500.00,
      "last_amortization_date": "2033-04-15",
      "is_active": true,
      "created_at": "2023-04-15T10:00:00Z"
    },
    {
      "id": 2,
      "project_id": 1,
      "code": "ALQ.04",
      "name": "Cuba de Tratamiento 2000L",
      "technical_id": "R-5678-BBN",
      "activity": "PRODUCTION",
      "nature": "EVENTUAL",
      "subject": {
        "id": 3,
        "name": "Maquinaria Agrícola Hermanos Gómez S.L.",
        "tax_code": "B87654321",
        "role": "PROVIDER"
      },
      "pyg_account": "6290004",
      "current_policy": null,
      "acquisition_value": null,
      "amortization_years": null,
      "annual_amortization": null,
      "last_amortization_date": null,
      "is_active": true,
      "created_at": "2026-02-01T08:30:00Z"
    }
  ]
}
```

---

### 5.2. Listado Simple de Activos del Proyecto (`simple-list`)

Listado mínimo y optimizado para componentes desplegables y selectores (`DpSelect`, `as-select`), siguiendo el estándar estricto de la hoja de ruta (`id`, `code`, `name`).

#### `GET /api/projects/{projectId}/assets/simple-list`

##### Response `200 OK` (`BaseResponse` con `AssetSimpleDto[]`):

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 1,
      "code": "V.01",
      "name": "Tractor John Deere 6120M"
    },
    {
      "id": 2,
      "code": "ALQ.04",
      "name": "Cuba de Tratamiento 2000L"
    }
  ]
}
```

---

### 5.3. Creación de Activo

#### `POST /api/projects/{projectId}/assets`

##### Request Body — Caso A: Alta de Activo Fijo (`FIXED`):

```json
{
  "code": "V.02",
  "name": "Cosechadora New Holland CX8.80",
  "technical_id": "9876-KLP",
  "activity": "PRODUCTION",
  "nature": "FIXED",
  "subject_id": 1,
  "start_date": "2026-03-01",
  "amortization_years": 8,
  "acquisition_value": 180000.00,
  "residual_value": 20000.00,
  "pyg_account": "6810002",
  "notes": "Adquirida para campaña de cereal y girasol",
  "initial_policy": {
    "insurance_company": "Allianz Seguros",
    "policy_number": "POL-ALZ-2026-01",
    "start_date": "2026-03-01",
    "expiration_date": "2027-02-28",
    "premium_amount": 1450.00,
    "notes": "Todo riesgo con franquicia de 600€"
  }
}
```

##### Request Body — Caso B: Alta de Activo Eventual (`EVENTUAL`):

```json
{
  "code": "V.03",
  "name": "Tractor Alquiler Fendt 724 Vario",
  "technical_id": "5544-HJK",
  "activity": "PRODUCTION",
  "nature": "EVENTUAL",
  "subject_id": 3,
  "pyg_account": "6290001",
  "notes": "Alquiler durante campaña de recolección"
}
```

##### Response `201 Created`:

```json
{
  "error": false,
  "message": "ASSET_CREATED_SUCCESSFULLY",
  "data": {
    "id": 3,
    "project_id": 1,
    "code": "V.02",
    "name": "Cosechadora New Holland CX8.80",
    "nature": "FIXED",
    "created_at": "2026-03-01T12:00:00Z"
  }
}
```

---

### 5.4. Detalle y Edición de Activo

#### `GET /api/assets/{id}`

##### Response `200 OK`:

```json
{
  "error": false,
  "message": null,
  "data": {
    "id": 1,
    "project_id": 1,
    "code": "V.01",
    "name": "Tractor John Deere 6120M",
    "technical_id": "1234-LMN",
    "activity": "PRODUCTION",
    "nature": "FIXED",
    "subject_id": 1,
    "subject": {
      "id": 1,
      "tax_name": "Agroindustrias del Sur S.L.",
      "tax_code": "B12345678"
    },
    "start_date": "2023-04-15",
    "end_date": null,
    "amortization_years": 10,
    "acquisition_value": 75000.00,
    "residual_value": 0.00,
    "annual_amortization": 7500.00,
    "accumulated_amortization": 22500.00,
    "net_book_value": 52500.00,
    "last_amortization_date": "2033-04-15",
    "pyg_account": "6810001",
    "notes": "Mantenimiento al día en concesionario oficial.",
    "is_active": true,
    "current_policy": {
      "id": 10,
      "insurance_company": "Mapfre Agro",
      "policy_number": "POL-987654",
      "start_date": "2025-12-01",
      "expiration_date": "2026-11-30",
      "premium_amount": 850.00,
      "is_current": true,
      "notes": "Responsabilidad civil ampliada"
    },
    "created_at": "2023-04-15T10:00:00Z",
    "updated_at": "2026-01-10T11:20:00Z"
  }
}
```

#### `PATCH /api/assets/{id}`

> [!IMPORTANT]
> **Tratamiento de Subobjetos en `PATCH` (Dirty Checking & IDs):**
> Al aplicar una mutación parcial (`PATCH`), el sistema sigue el estándar de `BaseDto.toPatch()`:
> 1. **Campos escalares:** Solo se envían las propiedades modificadas respecto al snapshot fijado con `persist()`.
> 2. **Subobjetos anidados (ej. `current_policy`):**
>    - **Actualización de subobjeto existente:** Si se modifica una propiedad dentro del subobjeto (ej. el importe de la póliza), el payload anidado **debe incluir obligatoriamente el `id`** del subobjeto (`{ "current_policy": { "id": 10, "premium_amount": 920.00 } }`). Esto permite al backend ejecutar la mutación sobre la entidad hija correspondiente sin ambigüedad.
>    - **Creación de nueva póliza/subobjeto:** Si se da de alta una nueva póliza desde la ficha del activo, el subobjeto se envía sin `id` (o con `id: 0`), lo que indica al backend que debe insertar una nueva fila y desactivar la vigencia de la anterior.

##### Request Body — Ejemplo 1: Modificación de campos escalares simples:

```json
{
  "name": "Tractor John Deere 6120M (Cabina Premium)",
  "pyg_account": "6810005",
  "notes": "Instalado sistema GPS autoguiado"
}
```

##### Request Body — Ejemplo 2: Modificación mixta (Escalares + Subobjeto anidado con ID):

```json
{
  "name": "Tractor John Deere 6120M (Cabina Premium)",
  "hourly_amortization_rate": 10.50,
  "current_policy": {
    "id": 10,
    "premium_amount": 920.00,
    "payment_frequency": "SEMIANNUAL",
    "notes": "Actualización de prima por inclusión de cobertura GPS"
  }
}
```

##### Response `200 OK`:

```json
{
  "error": false,
  "message": "ASSET_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 1,
    "updated_at": "2026-09-10T12:45:00Z"
  }
}
```

---

### 5.5. Gestión de Pólizas de Seguro

#### `GET /api/assets/{assetId}/insurance-policies`

##### Response `200 OK`:

```json
{
  "error": false,
  "message": null,
  "data": [
    {
      "id": 10,
      "asset_id": 1,
      "fiscal_year": 2026,
      "insurance_company": "Mapfre Agro",
      "policy_number": "POL-987654",
      "start_date": "2025-12-01",
      "expiration_date": "2026-11-30",
      "premium_amount": 850.00,
      "payment_frequency": "ANNUAL",
      "is_current": true,
      "notes": "Póliza vigente"
    },
    {
      "id": 5,
      "asset_id": 1,
      "fiscal_year": 2025,
      "insurance_company": "Mapfre Agro",
      "policy_number": "POL-987654-OLD",
      "start_date": "2024-12-01",
      "expiration_date": "2025-11-30",
      "premium_amount": 820.00,
      "payment_frequency": "ANNUAL",
      "is_current": false,
      "notes": "Renovada"
    }
  ]
}
```

#### `POST /api/assets/{assetId}/insurance-policies`

##### Request Body (Nueva póliza / Renovación):

```json
{
  "fiscal_year": 2027,
  "insurance_company": "Caser Seguros",
  "policy_number": "CAS-2027-9912",
  "start_date": "2026-12-01",
  "expiration_date": "2027-11-30",
  "premium_amount": 890.00,
  "payment_frequency": "ANNUAL",
  "is_current": true,
  "notes": "Nueva contratación con cobertura de lunas y robo"
}
```

##### Response `201 Created`:

```json
{
  "error": false,
  "message": "INSURANCE_POLICY_CREATED_SUCCESSFULLY",
  "data": {
    "id": 11,
    "asset_id": 1,
    "fiscal_year": 2027,
    "insurance_company": "Caser Seguros",
    "policy_number": "CAS-2027-9912",
    "start_date": "2026-12-01",
    "expiration_date": "2027-11-30",
    "premium_amount": 890.00,
    "payment_frequency": "ANNUAL",
    "is_current": true
  }
}
```

#### `PATCH /api/assets/{assetId}/insurance-policies/{policyId}`

##### Request Body (Modificación parcial de póliza existente):

```json
{
  "premium_amount": 910.00,
  "payment_frequency": "SEMIANNUAL",
  "notes": "Actualizada prima por recargo de fraccionamiento"
}
```

##### Response `200 OK`:

```json
{
  "error": false,
  "message": "INSURANCE_POLICY_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 11,
    "asset_id": 1,
    "premium_amount": 910.00,
    "payment_frequency": "SEMIANNUAL"
  }
}
```

---

### 5.6. Gestión de Cuadro de Amortizaciones y Reparto

#### `GET /api/assets/{assetId}/amortizations`

##### Response `200 OK`:

```json
{
  "error": false,
  "message": "SUCCESS",
  "data": [
    {
      "id": 1,
      "project_id": 1,
      "asset_id": 1,
      "fiscal_year": 2025,
      "period_type": "ANNUAL",
      "period_number": 1,
      "campaign_id": null,
      "period_start_date": "2025-01-01",
      "period_end_date": "2025-12-31",
      "period_depreciation_quota": 8500.00,
      "operational_absorbed_amount": 6800.00,
      "idle_capacity_amount": 1700.00,
      "accumulated_amount": 8500.00,
      "net_book_value": 76500.00,
      "is_posted": true,
      "posted_at": "2025-12-31T23:59:59Z",
      "notes": "Cierre ejercicio 2025: 680h trabajadas (tarifa 10€/h). 170h subactividad."
    },
    {
      "id": 2,
      "project_id": 1,
      "asset_id": 1,
      "fiscal_year": 2026,
      "period_type": "MONTHLY",
      "period_number": 8,
      "campaign_id": 3,
      "period_start_date": "2026-08-01",
      "period_end_date": "2026-08-31",
      "period_depreciation_quota": 708.33,
      "operational_absorbed_amount": 510.00,
      "idle_capacity_amount": 0.00,
      "accumulated_amount": 14166.64,
      "net_book_value": 70833.36,
      "is_posted": false,
      "posted_at": null,
      "notes": "Mes de agosto en curso. Absorción provisional."
    }
  ]
}
```

#### `POST /api/assets/{assetId}/amortizations/generate-plan`

##### Request Body:

```json
{
  "acquisition_value": 85000.00,
  "residual_value": 0.00,
  "amortization_years": 10,
  "start_date": "2025-01-01",
  "estimated_annual_hours": 850,
  "period_type": "ANNUAL"
}
```

##### Response `200 OK`:

```json
{
  "error": false,
  "message": "AMORTIZATION_PLAN_GENERATED_SUCCESSFULLY",
  "data": {
    "annual_quota": 8500.00,
    "hourly_rate": 10.00,
    "periods_count": 10,
    "plan_items": [
      {
        "fiscal_year": 2025,
        "period_type": "ANNUAL",
        "period_number": 1,
        "period_start_date": "2025-01-01",
        "period_end_date": "2025-12-31",
        "quota": 8500.00,
        "accumulated": 8500.00,
        "net_book_value": 76500.00
      }
    ]
  }
}
```

#### `PATCH /api/assets/{assetId}/amortizations/{id}`

##### Request Body (Ajuste o modificación parcial de periodo de amortización):

```json
{
  "operational_absorbed_amount": 7200.00,
  "idle_capacity_amount": 1300.00,
  "notes": "Reajuste por horas extraordinarias de cosecha"
}
```

##### Response `200 OK`:

```json
{
  "error": false,
  "message": "AMORTIZATION_UPDATED_SUCCESSFULLY",
  "data": {
    "id": 2,
    "operational_absorbed_amount": 7200.00,
    "idle_capacity_amount": 1300.00
  }
}
```

#### `POST /api/assets/{assetId}/amortizations/{id}/post`

##### Request Body (Cierre y asiento en PyG):

```json
{
  "operational_absorbed_amount": 6800.00,
  "idle_capacity_amount": 1700.00,
  "notes": "Cierre definitivo ejercicio fiscal 2026 asentado en PyG"
}
```

##### Response `200 OK`:

```json
{
  "error": false,
  "message": "AMORTIZATION_POSTED_SUCCESSFULLY",
  "data": {
    "id": 2,
    "is_posted": true,
    "posted_at": "2026-12-31T23:59:59Z"
  }
}
```

---

## 6. Integración con el Frontend (Angular 21)

### 6.1. DTOs y Signals (`src/app/dtos/assets/asset.ts`)

```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { AssetNature, AssetActivity } from '@core/enums';

export class AssetInsurancePolicy extends BaseDto<AssetInsurancePolicy, AssetInsurancePolicySignal> {
  id: number = 0;
  asset_id: number = 0;
  fiscal_year: number = new Date().getFullYear();
  insurance_company: string = '';
  policy_number: string = '';
  start_date: string = '';
  expiration_date: string = '';
  premium_amount: number = 0;
  payment_frequency: string = 'ANNUAL';
  is_current: boolean = true;
  notes: string = '';

  constructor(data?: Partial<AssetInsurancePolicy> | AssetInsurancePolicySignal) {
    super();
    if (data) this.copyFrom(data);
  }
}

export class AssetAmortization extends BaseDto<AssetAmortization, AssetAmortizationSignal> {
  id: number = 0;
  project_id: number | null = null;
  asset_id: number = 0;
  fiscal_year: number = new Date().getFullYear();
  period_type: string = 'ANNUAL'; // ANNUAL | MONTHLY | CAMPAIGN | QUARTERLY | CUSTOM
  period_number: number = 1;
  campaign_id: number | null = null;
  period_start_date: string = '';
  period_end_date: string = '';
  period_depreciation_quota: number = 0;
  operational_absorbed_amount: number = 0;
  idle_capacity_amount: number = 0;
  accumulated_amount: number = 0;
  net_book_value: number = 0;
  is_posted: boolean = false;
  posted_at: string | null = null;
  notes: string = '';

  constructor(data?: Partial<AssetAmortization> | AssetAmortizationSignal) {
    super();
    if (data) this.copyFrom(data);
  }
}

export class AssetSimpleDto extends BaseDto<AssetSimpleDto, AssetSimpleSignal> {
  id: number = 0;
  code: string = '';
  name: string = '';

  constructor(data?: Partial<AssetSimpleDto> | AssetSimpleSignal) {
    super();
    if (data) this.copyFrom(data);
  }
}

export class Asset extends BaseDto<Asset, AssetSignal> {
  id: number = 0;
  project_id: number | null = null;
  code: string = '';
  name: string = '';
  technical_id: string = '';
  activity: AssetActivity = AssetActivity.PRODUCTION;
  nature: AssetNature = AssetNature.FIXED;
  subject_id: number = 0;
  
  // Amortización y Reparto (Tarifa Estándar + Subactividad)
  start_date: string | null = null;
  end_date: string | null = null;
  amortization_years: number | null = null;
  acquisition_value: number | null = null;
  residual_value: number | null = null;
  estimated_annual_hours: number = 800;
  hourly_amortization_rate: number = 0;
  pyg_account: string = '';
  
  notes: string = '';
  is_active: boolean = true;
  current_policy: AssetInsurancePolicy | null = null;
  amortizations: AssetAmortization[] = [];
  created_at: string = '';
  updated_at: string = '';

  protected override get _mappings(): Record<string, any> {
    return {
      current_policy: AssetInsurancePolicy,
      amortizations: [AssetAmortization],
    };
  }

  constructor(data?: Partial<Asset> | AssetSignal) {
    super();
    if (data) this.copyFrom(data);
  }
}
```

### 6.2. Rutas a incorporar en `EndPoints.ts`

```typescript
// --- Subsección: Activos (Assets) ---
projectAssets              = '/api/projects/{projectId}/assets',
projectAssetsList          = '/api/projects/{projectId}/assets/list',
projectAssetsSimpleList    = '/api/projects/{projectId}/assets/simple-list',
assetDetail                = '/api/assets/{id}',
assetInsurancePolicies     = '/api/assets/{assetId}/insurance-policies',
assetInsurancePolicyDetail = '/api/assets/{assetId}/insurance-policies/{policyId}',
assetAmortizations         = '/api/assets/{assetId}/amortizations',
assetAmortizationPlan      = '/api/assets/{assetId}/amortizations/generate-plan',
assetAmortizationPost      = '/api/assets/{assetId}/amortizations/{id}/post',
projectAmortizationSummary = '/api/projects/{projectId}/amortization-summary',
```
