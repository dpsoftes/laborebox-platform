## **TAREA 1: CORRECCIÓN DE CARGA INICIAL (`bootstrap`), DELTA (`delta`) Y CONTRATO SWAGGER**

**Descripción General:**
Completar y alinear los endpoints de sincronización móvil (`POST /api/app/sync/bootstrap` y `GET /api/app/sync/delta`) con todos los campos que ya existen en `database_schema.dbml` y que la app móvil necesita para operar offline (sin depender de `/api/app/sync/catalogs`), e incluir los schemas formales de respuesta `200 OK` en `documentation/contratos/swagger_es.yml`.

> **Aviso de Propuesta:** Los fragmentos SQL y las propuestas Eloquent incluidos en este documento son **estrictamente propuestas orientativas**. Corresponde exclusivamente al **equipo de backend** decidir si aplicarlas o utilizar otro criterio arquitectónico o técnico que consideren oportuno.

---

## **SUBTAREA 1.1: `POST /api/app/sync/bootstrap` (CARGA INICIAL COMPLETA DE DATOS MAESTROS)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Actualmente `SyncBootstrapService` omite campos críticos que ya existen en la base de datos (`contract_type` y `relationship_type` en `workers`, 10 booleanos en `tasks`, `subject_id`/`nature`/`activity`/`technical_id` y activos universales en `assets`, `address`/`lat`/`lng` en `warehouses` y `tanks`, y las colecciones `task_types` y `job_positions`).
- **¿Para qué?** Entregar en una sola respuesta el snapshot completo de datos maestros del proyecto (excluyendo inventario vivo `warehouse_stocks`), junto con los activos universales (`project_id = null`), para inicializar SQLite en `agrogenil-app`.
- **Método:** `POST`
- **Ruta:** `/api/app/sync/bootstrap`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Payload:**

```json
{
  "project_id": 1
}
```

- **Cambios requeridos en Resources y Servicio:**

| **Recurso / Colección** | **Estado actual en `api_2026`** | **Cambios requeridos** |
| :--- | :--- | :--- |
| **`ProjectSyncResource`** | `id`, `name`, `timezone` | Añadir `logo`, `is_active` |
| **`SupplierSyncResource`** | `id`, `name`, `tax_id`, `supplier_type`, `is_active` | Alinear nombres: `tax_name`, `commercial_name`, `tax_code` |
| **`WorkerSyncResource` (`workers`)** | `id`, `subject_id`, `name`, `last_names`, `national_id`, `avatar_url`, `supplier_id`, `supplier_name`, `position_id`, `position_name`, `contract_start_date`, `contract_end_date`, `is_active` | Añadir `entity_subject_id`, `project_id`, `provider_subject_id`, `layer_parcel_crop_id`, **`contract_type`** (`FIXED`\|`EVENTUAL`\|`EXTERNAL`), **`relationship_type`** (`ETT`\|`SUBCONTRACT`); alinear `tax_name`, `tax_code`, `start_date`, `termination_date` |
| **`FarmSyncResource`** | `id`, `campaign_id`, `name`, `is_active`, `parcels` | Añadir `address`; unificar `layer_parcel_crops[]` (`geometry`, `variety_id`, `nature`, `system`, `irrigation_type`, `num_trees`, `planting_framework`, `planting_year`) y `layer_parcel_irrigations[]` (`geometry`, `flow_rate_m3h`, `injection_speed`) |
| **`AssetSyncResource`** | `id`, `name`, `code`, `asset_type` (`null`), `is_active` | Añadir `project_id` *(nullable: incluir asignados al proyecto **y activos universales sin proyecto**)*, `subject_id`, `technical_id`, `nature`, `activity` |
| **`TaskSyncResource`** | `id`, `code`, `name`, `task_type_id`, `requires_vehicle`, `requires_fuel`, `cost_units` | Alinear `concept` y añadir `country_code`, `is_unproductive`, `requires_implement`, `is_treatment`, `is_external`, `generates_delivery_note`, `requires_crew`, `split_by_crews`, `next_campaign`, `split_by_plots`, `notes`, `is_active` |
| **`WarehouseSyncResource`** | `id`, `project_id`, `name`, `is_active`, `stocks` | Añadir `address_id`, `farm_id`, `capacity_m2`, `address`, `lat`, `lng` *(desde `addresses`; sin `stocks` en este alcance)* |
| **`TankSyncResource`** | `id`, `project_id`, `farm_id`, `name`, `product_type`, `capacity_liters`, `current_stock_liters`, `average_unit_cost`, `is_active` | Añadir `address_id`, `address`, `lat`, `lng` *(desde `addresses`)* |
| **`PhytosanitaryProductSyncResource` / `FertilizerProductSyncResource` / `GeneralProductSyncResource`** | Subconjunto reducido | Exponer todos los campos de catálogo definidos en `database_schema.dbml` |
| **`task_types` / `job_positions`** | No incluidas en `bootstrap` | Incluir colecciones `task_types[]` y `job_positions[]` |

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": null,
  "data": {
    "server_timestamp": "2026-10-08T11:00:00.000Z",
    "last_changelog_id": 142,
    "catalogs_version": 7,

    "project": {
      "id": 1,
      "name": "Finca El Genil",
      "timezone": "Europe/Madrid",
      "logo": null,
      "is_active": true
    },

    "campaigns": [
      {
        "id": 2,
        "project_id": 1,
        "name": "Campaña 2026",
        "campaign_base": "2026",
        "start_date": "2026-01-01",
        "end_date": "2026-12-31",
        "is_active": true
      }
    ],

    "suppliers": [
      {
        "id": 10,
        "tax_name": "ETT Campo Sur S.L.",
        "commercial_name": "Campo Sur",
        "tax_code": "B12345678",
        "supplier_type": "ETT",
        "is_active": true
      }
    ],

    "job_positions": [
      {
        "id": 3,
        "cno_code": "9511",
        "job_title": "Peón agrícola",
        "contribution_group": 10,
        "professional_category": "Peón",
        "requires_phytosanitary_license": false,
        "social_security_regime": "SETA",
        "is_active": true
      }
    ],

    "workers": [
      {
        "id": 55,
        "subject_id": 101,
        "entity_subject_id": 1,
        "project_id": 1,
        "provider_subject_id": 10,
        "position_id": 3,
        "layer_parcel_crop_id": null,
        "contract_type": "EVENTUAL",
        "relationship_type": "ETT",
        "tax_name": "Juan Pérez García",
        "tax_code": "12345678A",
        "avatar_url": "https://.../avatar.jpg",
        "position_name": "Peón agrícola",
        "supplier_name": "ETT Campo Sur S.L.",
        "start_date": "2026-03-01",
        "termination_date": "2026-10-31",
        "is_active": true
      }
    ],

    "crews": [
      {
        "id": 7,
        "client_uuid": "fa0ffcfa-db6f-4870-8c7c-25a44d2fec90",
        "project_id": 1,
        "code": "C01",
        "name": "Cuadrilla Poda",
        "description": null,
        "is_active": true,
        "row_version": 1
      }
    ],

    "farms": [
      {
        "id": 10,
        "campaign_id": 2,
        "name": "Finca Norte",
        "address": "Ctra. Córdoba km 12",
        "layer_parcel_crops": [
          {
            "id": 100,
            "farm_id": 10,
            "geometry": "{\"type\":\"Polygon\",\"coordinates\":[[...]]}",
            "area_ha": 12.5,
            "cost_center_name": "Parcela Olivar 1",
            "variety_id": 14,
            "crop_type_name": "Olivar",
            "variety_name": "Picual",
            "sigpac_code": "41-053-0-0-12-0004-0001",
            "nature": "PRODUCTIVE",
            "system": "INTENSIVE",
            "irrigation_type": "IRRIGATED",
            "num_trees": 2500,
            "planting_framework": "7x5",
            "planting_year": 2018
          }
        ],
        "layer_parcel_irrigations": [
          {
            "id": 200,
            "farm_id": 10,
            "geometry": "{\"type\":\"Polygon\",\"coordinates\":[[...]]}",
            "area_ha": 8.4,
            "name": "Sector Riego 1",
            "cost_center_name": "Riego Sector 1",
            "flow_rate_m3h": 45.0,
            "injection_speed": 2.5
          }
        ]
      }
    ],

    "assets": [
      {
        "id": 30,
        "project_id": 1,
        "subject_id": 10,
        "code": "TR-01",
        "name": "Tractor John Deere 6155M",
        "technical_id": "1234-ABC",
        "activity": "PRODUCTION",
        "nature": "FIXED",
        "is_active": true
      }
    ],

    "task_types": [
      {
        "id": 4,
        "country_code": "es",
        "name": "Poda",
        "is_harvest": false,
        "is_pruning": true,
        "is_accounting": false,
        "is_active": true
      }
    ],

    "tasks": [
      {
        "id": 15,
        "country_code": "es",
        "code": "T-PODA-01",
        "concept": "Poda de formación",
        "task_type_id": 4,
        "is_unproductive": false,
        "requires_vehicle": true,
        "requires_implement": true,
        "requires_fuel": true,
        "is_treatment": false,
        "is_external": false,
        "generates_delivery_note": false,
        "requires_crew": true,
        "split_by_crews": true,
        "next_campaign": false,
        "split_by_plots": true,
        "cost_units": ["HOUR", "HECTARE"],
        "notes": null,
        "is_active": true
      }
    ],

    "warehouses": [
      {
        "id": 3,
        "project_id": 1,
        "address_id": 12,
        "farm_id": 10,
        "name": "Almacén Central",
        "capacity_m2": 350.0,
        "address": "Nave 1, Finca Norte",
        "lat": 37.654321,
        "lng": -4.123456,
        "is_active": true
      }
    ],

    "tanks": [
      {
        "id": 9,
        "project_id": 1,
        "address_id": 13,
        "farm_id": 10,
        "name": "Depósito Gasoil B",
        "product_type": "FUEL",
        "capacity_liters": 5000.0,
        "current_stock_liters": 3250.0,
        "average_unit_cost": 1.18,
        "address": "Zona Maquinaria",
        "lat": 37.6551,
        "lng": -4.124,
        "is_active": true
      }
    ],

    "phytosanitary_products": [
      {
        "id": 88,
        "country_code": "es",
        "official_register_number": "ES-00123",
        "commercial_name": "Cobre Nordox 75",
        "product_type_id": 1,
        "holder": "Nordox AS",
        "active_substances": "Oxido cuproso 75%",
        "formulation_type": "WG",
        "base_unit": "KG",
        "is_official": true,
        "is_active": true,
        "registration_expiry_date": "2029-06-30"
      }
    ],

    "fertilizer_products": [
      {
        "id": 44,
        "country_code": "es",
        "is_official": true,
        "siex_code": "F-1020",
        "commercial_name": "NPK 15-15-15",
        "manufacturer": "Fertiberia",
        "fertilizer_type": "MINERAL",
        "physical_state": "GRANULAR",
        "base_unit": "KG",
        "nitrogen_pct": 15.0,
        "phosphorus_pct": 15.0,
        "potassium_pct": 15.0,
        "organic_matter_pct": 0.0,
        "is_active": true
      }
    ],

    "general_products": [
      {
        "id": 77,
        "category": "FUEL",
        "code": "GAS-B",
        "name": "Gasóleo B",
        "brand": null,
        "base_unit": "L",
        "description": null,
        "is_active": true
      }
    ]
  }
}
```

- **Consulta SQL de referencia (`warehouses` / `tanks` con coordenadas y `assets` asignados + universales):**

```sql
SELECT
  w.id,
  w.project_id,
  w.address_id,
  w.farm_id,
  w.name,
  w.capacity_m2,
  w.is_active,
  a.address,
  a.lat,
  a.lng
FROM warehouses w
INNER JOIN addresses a ON a.id = w.address_id
WHERE w.project_id = :project_id
  AND w.is_active = 1
ORDER BY w.id ASC;

SELECT
  ass.id,
  pa.project_id,
  ass.subject_id,
  ass.code,
  ass.name,
  ass.technical_id,
  ass.activity,
  ass.nature,
  ass.is_active
FROM assets ass
LEFT JOIN project_assets pa
  ON pa.asset_id = ass.id AND pa.project_id = :project_id AND pa.is_active = 1
WHERE ass.is_active = 1
  AND (
    pa.project_id = :project_id
    OR NOT EXISTS (SELECT 1 FROM project_assets pa2 WHERE pa2.asset_id = ass.id AND pa2.is_active = 1)
  )
ORDER BY ass.id ASC;
```

*(Recomendación de índice: verificar índice compuesto `(asset_id, project_id, is_active)` en `project_assets` y `address_id` en `warehouses` / `tanks`.)*

### **Propuesta Eloquent (Laravel)**

```php
<?php

$warehouses = Warehouse::query()
    ->where('project_id', $projectId)
    ->where('is_active', true)
    ->with(['address:id,address,lat,lng'])
    ->orderBy('id')
    ->get();

$tanks = Tank::query()
    ->where('project_id', $projectId)
    ->where('is_active', true)
    ->with(['address:id,address,lat,lng'])
    ->orderBy('id')
    ->get();

$assets = Asset::query()
    ->where('is_active', true)
    ->where(function ($query) use ($projectId): void {
        $query->whereHas('projectAssets', fn ($q) => $q->where('project_id', $projectId)->where('is_active', true))
            ->orWhereDoesntHave('projectAssets', fn ($q) => $q->where('is_active', true));
    })
    ->orderBy('id')
    ->get();
```

---

## **SUBTAREA 1.2: `GET /api/app/sync/delta` (SINCRONIZACIÓN INCREMENTAL POR `since_id`)**

**Contexto y Justificación (¿Por qué y para qué?):**

- **¿Por qué?** Faltan proyectores en `DeltaProjectorRegistry` para `suppliers`, `task_types`, `tasks`, `job_positions`, `phytosanitary_products`, `fertilizer_products`, `general_products` y activos universales (`project_id = null`), y es necesario que cada entidad devuelva exactamente los mismos campos que `bootstrap`.
- **¿Para qué?** Permitir que `agrogenil-app` mantenga todas las tablas maestras actualizadas incrementalmente desde `since_id` sin recurrir a `/api/app/sync/catalogs`.
- **Método:** `GET`
- **Ruta:** `/api/app/sync/delta`
- **Cabeceras:** `Authorization: Bearer {token}`, `LANG: es`
- **Query Params:** `project_id` (`integer`, obligatorio), `since_id` (`integer`, obligatorio)
- **Cambios requeridos en `DeltaProjectorRegistry`:**
  - Reutilizar los `SyncResource` ampliados de la Subtarea 1.1.
  - Añadir proyectores para: `suppliers`, `task_types`, `tasks`, `job_positions`, `phytosanitary_products`, `fertilizer_products` y `general_products`.
  - Incluir en `assets` tanto los activos asignados al proyecto como los activos universales sin proyecto asociado (`project_id = null`).

- **Respuesta `200 OK`:**

```json
{
  "error": false,
  "message": null,
  "data": {
    "server_timestamp": "2026-10-08T11:05:00.000Z",
    "last_changelog_id": 158,
    "catalogs_version": 8,
    "has_more": false,
    "changes": {
      "suppliers": {
        "upsert": [
          {
            "id": 10,
            "tax_name": "ETT Campo Sur S.L.",
            "commercial_name": "Campo Sur",
            "tax_code": "B12345678",
            "supplier_type": "ETT",
            "is_active": true
          }
        ],
        "delete_ids": []
      },
      "workers": {
        "upsert": [
          {
            "id": 55,
            "subject_id": 101,
            "entity_subject_id": 1,
            "project_id": 1,
            "provider_subject_id": 10,
            "position_id": 3,
            "layer_parcel_crop_id": null,
            "contract_type": "EVENTUAL",
            "relationship_type": "ETT",
            "tax_name": "Juan Pérez García",
            "tax_code": "12345678A",
            "avatar_url": "https://.../avatar.jpg",
            "position_name": "Peón agrícola",
            "supplier_name": "ETT Campo Sur S.L.",
            "start_date": "2026-03-01",
            "termination_date": "2026-10-31",
            "is_active": true
          }
        ],
        "delete_ids": []
      },
      "assets": {
        "upsert": [
          {
            "id": 30,
            "project_id": 1,
            "subject_id": 10,
            "code": "TR-01",
            "name": "Tractor John Deere 6155M",
            "technical_id": "1234-ABC",
            "activity": "PRODUCTION",
            "nature": "FIXED",
            "is_active": true
          }
        ],
        "delete_ids": []
      },
      "tasks": {
        "upsert": [
          {
            "id": 15,
            "country_code": "es",
            "code": "T-PODA-01",
            "concept": "Poda de formación",
            "task_type_id": 4,
            "is_unproductive": false,
            "requires_vehicle": true,
            "requires_implement": true,
            "requires_fuel": true,
            "is_treatment": false,
            "is_external": false,
            "generates_delivery_note": false,
            "requires_crew": true,
            "split_by_crews": true,
            "next_campaign": false,
            "split_by_plots": true,
            "cost_units": ["HOUR", "HECTARE"],
            "notes": null,
            "is_active": true
          }
        ],
        "delete_ids": []
      },
      "warehouses": {
        "upsert": [
          {
            "id": 3,
            "project_id": 1,
            "address_id": 12,
            "farm_id": 10,
            "name": "Almacén Central",
            "capacity_m2": 350.0,
            "address": "Nave 1, Finca Norte",
            "lat": 37.654321,
            "lng": -4.123456,
            "is_active": true
          }
        ],
        "delete_ids": []
      },
      "phytosanitary_products": {
        "upsert": [
          {
            "id": 88,
            "country_code": "es",
            "official_register_number": "ES-00123",
            "commercial_name": "Cobre Nordox 75",
            "product_type_id": 1,
            "holder": "Nordox AS",
            "active_substances": "Oxido cuproso 75%",
            "formulation_type": "WG",
            "base_unit": "KG",
            "is_official": true,
            "is_active": true,
            "registration_expiry_date": "2029-06-30"
          }
        ],
        "delete_ids": []
      },
      "fertilizer_products": {
        "upsert": [
          {
            "id": 44,
            "country_code": "es",
            "is_official": true,
            "siex_code": "F-1020",
            "commercial_name": "NPK 15-15-15",
            "manufacturer": "Fertiberia",
            "fertilizer_type": "MINERAL",
            "physical_state": "GRANULAR",
            "base_unit": "KG",
            "nitrogen_pct": 15.0,
            "phosphorus_pct": 15.0,
            "potassium_pct": 15.0,
            "organic_matter_pct": 0.0,
            "is_active": true
          }
        ],
        "delete_ids": []
      },
      "general_products": {
        "upsert": [
          {
            "id": 77,
            "category": "FUEL",
            "code": "GAS-B",
            "name": "Gasóleo B",
            "brand": null,
            "base_unit": "L",
            "description": null,
            "is_active": true
          }
        ],
        "delete_ids": []
      }
    }
  }
}
```

- **Consulta SQL de referencia (`sync_changelog` incremental por `since_id`):**

```sql
SELECT
  sc.id,
  sc.entity_type,
  sc.record_id,
  sc.action,
  sc.project_id
FROM sync_changelog sc
WHERE sc.id > :since_id
  AND (sc.project_id = :project_id OR sc.project_id IS NULL)
ORDER BY sc.id ASC
LIMIT 501;
```

*(Recomendación de índice: índice compuesto `(project_id, id)` en `sync_changelog` para acelerar el corte por cursor.)*

### **Propuesta Eloquent (Laravel)**

```php
<?php

$rows = SyncChangelog::query()
    ->where('id', '>', $sinceId)
    ->where(function ($query) use ($projectId): void {
        $query->where('project_id', $projectId)
            ->orWhereNull('project_id');
    })
    ->orderBy('id')
    ->limit(self::BATCH_SIZE + 1)
    ->get();
```

- **Criterios de Aceptación:**
  - [ ] `POST /api/app/sync/bootstrap` devuelve todos los campos y colecciones de la Subtarea 1.1 (incluidos activos asignados + universales).
  - [ ] `GET /api/app/sync/delta` proyecta todas las entidades maestras (incluidos `suppliers`, `task_types`, `tasks`, `job_positions`, productos y activos universales) con los mismos `SyncResource`.

