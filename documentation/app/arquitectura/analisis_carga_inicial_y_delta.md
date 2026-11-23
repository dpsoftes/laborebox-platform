# Especificación Objetivo: Tablas SQLite (`agrogenil-app`) y Endpoints (`bootstrap` / `delta`)

> Los nombres de tablas y columnas SQLite replican exactamente el esquema del backend (`documentation/contratos/database_schema.dbml`).
> Se excluyen tablas internas de infraestructura (`auth_users`, `sync_states`, `sync_outbox_table`, `local_key_values`), ya que no son datos maestros ni provienen de `bootstrap`/`delta`.

---

## 1. Tablas SQLite que Debemos Tener (`agrogenil-app`)

### 1.1 Enums de Referencia

| Enum | Valores exactos |
| :--- | :--- |
| `RoleType` | `TOTAL_ADMIN`, `TECHNICAL`, `MANAGER`, `WORKER` |
| `SupplierType` | `ETT`, `SUBCONTRACT` |
| `ContractType` | `FIXED`, `EVENTUAL`, `EXTERNAL` |
| `ProviderRelationType` | `ETT`, `SUBCONTRACT` |
| `SocialSecurityRegime` | `SETA`, `GENERAL` |
| `AssetActivity` | `PRODUCTION`, `SALES`, `GENERAL`, `PRODUCTION_GENERAL`, `NOT_APPLICABLE` |
| `AssetNature` | `FIXED`, `EVENTUAL` |
| `CostUnit` | `HOUR`, `KG`, `UNIT`, `TREES`, `HECTARE`, `METER` |
| `StockProductType` | `PHYTOSANITARY`, `FERTILIZER`, `GENERAL` |
| `TankProductType` | `FUEL`, `WATER`, `FERTILIZER`, `OTHER` |
| `PackageType` | `BOTE`, `GARRAFA`, `BIDON`, `SACO`, `IBC`, `CAJA`, `PALLET`, `UNIT` |
| `BaseUnit` | `L`, `ML`, `KG`, `G`, `UD`, `M`, `M2`, `M3` |
| `AttendanceStatus` | `PRESENT`, `ABSENT`, `JUSTIFIED_ABSENCE`, `SICK_LEAVE` |
| `CrewDailyStatus` | `OPEN`, `CLOSED`, `PENDING_HR_REVIEW` |

---

### 1.2 Tablas Maestras *(respetando nombres actuales de `master_tables.dart` y `crews_tables.dart`)*

#### `Projects` (`projects`)
| Columna Drift (SQLite) | Estado | Tipo | Restricciones |
| :--- | :--- | :--- | :--- |
| `id` | *(actual)* | `INTEGER` | PK |
| `name` | *(actual)* | `TEXT` | NOT NULL |
| `code` | *(actual)* | `TEXT` | NULLABLE |
| `active` | *(actual)* | `BOOLEAN` | DEFAULT `true` |
| `syncedAt` (`synced_at`) | *(actual)* | `DATETIME` | DEFAULT `CURRENT_TIMESTAMP` |
| `timezone` | *(añadir)* | `TEXT` | DEFAULT `'Europe/Madrid'` |
| `logo` | *(añadir)* | `TEXT` | NULLABLE |

#### `Campaigns` (`campaigns`)
| Columna Drift (SQLite) | Estado | Tipo | Restricciones |
| :--- | :--- | :--- | :--- |
| `id` | *(actual)* | `INTEGER` | PK |
| `projectId` (`project_id`) | *(actual)* | `INTEGER` | NOT NULL, FK → `Projects.id` |
| `name` | *(actual)* | `TEXT` | NOT NULL |
| `campaignBase` (`campaign_base`) | *(actual)* | `TEXT` | NULLABLE |
| `startDate` (`start_date`) | *(actual)* | `DATETIME` | NOT NULL |
| `endDate` (`end_date`) | *(actual)* | `DATETIME` | NULLABLE |
| `active` | *(actual)* | `BOOLEAN` | DEFAULT `true` |

#### `Farms` (`farms`) — *Nueva*
| Columna Drift (SQLite) | Estado | Tipo | Restricciones |
| :--- | :--- | :--- | :--- |
| `id` | *(nueva)* | `INTEGER` | PK |
| `campaignId` (`campaign_id`) | *(nueva)* | `INTEGER` | NOT NULL, FK → `Campaigns.id` |
| `name` | *(nueva)* | `TEXT` | NOT NULL |
| `address` | *(nueva)* | `TEXT` | NULLABLE |

#### `CropParcels` (`crop_parcels`) *(Parcelas de cultivo)*
| Columna Drift (SQLite) | Estado | Tipo | Restricciones |
| :--- | :--- | :--- | :--- |
| `id` | *(actual)* | `INTEGER` | PK |
| `projectId` (`project_id`) | *(actual)* | `INTEGER` | NOT NULL, FK → `Projects.id` |
| `name` | *(actual)* | `TEXT` | NOT NULL |
| `sigpacCode` (`sigpac_code`) | *(actual)* | `TEXT` | NULLABLE |
| `areaHectares` (`area_hectares`) | *(actual)* | `REAL` | NULLABLE |
| `geojsonGeometry` (`geojson_geometry`) | *(actual)* | `TEXT` | NULLABLE |
| `farmId` (`farm_id`) | *(añadir)* | `INTEGER` | NULLABLE, FK → `Farms.id` ON DELETE CASCADE |
| `varietyId` (`variety_id`) | *(añadir)* | `INTEGER` | NULLABLE |
| `cropTypeName` (`crop_type_name`) | *(añadir)* | `TEXT` | NULLABLE |
| `varietyName` (`variety_name`) | *(añadir)* | `TEXT` | NULLABLE |
| `nature` | *(añadir)* | `TEXT` | DEFAULT `'PRODUCTIVE'` |
| `system` | *(añadir)* | `TEXT` | DEFAULT `'INTENSIVE'` |
| `irrigationType` (`irrigation_type`) | *(añadir)* | `TEXT` | DEFAULT `'IRRIGATED'` |
| `numTrees` (`num_trees`) | *(añadir)* | `INTEGER` | NULLABLE |
| `plantingFramework` (`planting_framework`) | *(añadir)* | `TEXT` | NULLABLE |
| `plantingYear` (`planting_year`) | *(añadir)* | `INTEGER` | NULLABLE |

#### `LayerParcelIrrigations` (`layer_parcel_irrigations`) *(Parcelas de riego)* — *Nueva*
| Columna Drift (SQLite) | Estado | Tipo | Restricciones |
| :--- | :--- | :--- | :--- |
| `id` | *(nueva)* | `INTEGER` | PK |
| `farmId` (`farm_id`) | *(nueva)* | `INTEGER` | NOT NULL, FK → `Farms.id` ON DELETE CASCADE |
| `geometry` | *(nueva)* | `TEXT` | NOT NULL (GeoJSON string) |
| `areaHa` (`area_ha`) | *(nueva)* | `REAL` | NULLABLE |
| `name` | *(nueva)* | `TEXT` | NOT NULL |
| `costCenterName` (`cost_center_name`) | *(nueva)* | `TEXT` | NULLABLE |
| `flowRateM3h` (`flow_rate_m3h`) | *(nueva)* | `REAL` | NULLABLE |
| `injectionSpeed` (`injection_speed`) | *(nueva)* | `REAL` | NULLABLE |

---

### 1.3 Sujetos, Proveedores, Trabajadores y Cuadrillas

#### `Suppliers` (`suppliers`) *(Sujetos proveedores/ETT del proyecto)*
| Columna Drift (SQLite) | Estado | Tipo | Restricciones |
| :--- | :--- | :--- | :--- |
| `id` | *(actual)* | `INTEGER` | PK (`subject_id`) |
| `name` | *(actual)* | `TEXT` | NOT NULL |
| `taxId` (`tax_id`) | *(actual)* | `TEXT` | NULLABLE |
| `supplierType` (`supplier_type`) | *(actual)* | `TEXT` | NULLABLE (`SupplierType`: `ETT`, `SUBCONTRACT`) |
| `active` | *(actual)* | `BOOLEAN` | DEFAULT `true` |
| `commercialName` (`commercial_name`) | *(añadir)* | `TEXT` | NULLABLE |

#### `JobPositions` (`job_positions`) — *Nueva*
| Columna Drift (SQLite) | Estado | Tipo | Restricciones |
| :--- | :--- | :--- | :--- |
| `id` | *(nueva)* | `INTEGER` | PK |
| `cnoCode` (`cno_code`) | *(nueva)* | `TEXT` | NOT NULL |
| `jobTitle` (`job_title`) | *(nueva)* | `TEXT` | NOT NULL |
| `contributionGroup` (`contribution_group`) | *(nueva)* | `INTEGER` | NOT NULL |
| `professionalCategory` (`professional_category`) | *(nueva)* | `TEXT` | NOT NULL |
| `requiresPhytosanitaryLicense` (`requires_phytosanitary_license`) | *(nueva)* | `BOOLEAN` | DEFAULT `false` |
| `socialSecurityRegime` (`social_security_regime`) | *(nueva)* | `TEXT` | DEFAULT `'SETA'` (`SocialSecurityRegime`) |
| `isActive` (`is_active`) | *(nueva)* | `BOOLEAN` | DEFAULT `true` |

#### `Workers` (`workers`) *(Trabajadores con contrato vigente en el proyecto)*
| Columna Drift (SQLite) | Estado | Tipo | Restricciones |
| :--- | :--- | :--- | :--- |
| `id` | *(actual)* | `INTEGER` | PK (`contract_id`) |
| `projectId` (`project_id`) | *(actual)* | `INTEGER` | NOT NULL, FK → `Projects.id` |
| `supplierId` (`supplier_id`) | *(actual)* | `INTEGER` | NULLABLE, FK → `Suppliers.id` |
| `name` | *(actual)* | `TEXT` | NOT NULL |
| `surname` | *(actual)* | `TEXT` | NOT NULL DEFAULT `''` |
| `nationalId` (`national_id`) | *(actual)* | `TEXT` | NULLABLE |
| `avatarUrl` (`avatar_url`) | *(actual)* | `TEXT` | NULLABLE |
| `defaultCrewId` (`default_crew_id`) | *(actual)* | `INTEGER` | NULLABLE |
| `contractStartDate` (`contract_start_date`) | *(actual)* | `DATETIME` | NOT NULL |
| `contractEndDate` (`contract_end_date`) | *(actual)* | `DATETIME` | NULLABLE |
| `positionName` (`position_name`) | *(actual)* | `TEXT` | NULLABLE |
| `subjectId` (`subject_id`) | *(añadir)* | `INTEGER` | NOT NULL (`idx_workers_subject`) |
| `entitySubjectId` (`entity_subject_id`) | *(añadir)* | `INTEGER` | NULLABLE |
| `positionId` (`position_id`) | *(añadir)* | `INTEGER` | NULLABLE, FK → `JobPositions.id` |
| `layerParcelCropId` (`layer_parcel_crop_id`) | *(añadir)* | `INTEGER` | NULLABLE |
| `contractType` (`contract_type`) | *(añadir)* | `TEXT` | NULLABLE (`ContractType`) |
| `relationshipType` (`relationship_type`) | *(añadir)* | `TEXT` | NULLABLE (`ProviderRelationType`) |
| `supplierName` (`supplier_name`) | *(añadir)* | `TEXT` | NULLABLE |
| `isActive` (`is_active`) | *(añadir)* | `BOOLEAN` | DEFAULT `true` |

#### `CrewsTable` (`crews_table`) — *(ya existente en `crews_tables.dart`)*
| Columna Drift (SQLite) | Estado | Tipo | Restricciones |
| :--- | :--- | :--- | :--- |
| `localId` (`local_id`) | *(actual)* | `INTEGER` | PK AUTOINCREMENT |
| `serverId` (`server_id`) | *(actual)* | `INTEGER` | NULLABLE UNIQUE |
| `clientUuid` (`client_uuid`) | *(actual)* | `TEXT` | NULLABLE UNIQUE |
| `projectId` (`project_id`) | *(actual)* | `INTEGER` | NOT NULL |
| `code` | *(actual)* | `TEXT` | NOT NULL |
| `name` | *(actual)* | `TEXT` | NOT NULL |
| `description` | *(actual)* | `TEXT` | NULLABLE |
| `isActive` (`is_active`) | *(actual)* | `BOOLEAN` | DEFAULT `true` |
| `rowVersion` (`row_version`) | *(actual)* | `INTEGER` | DEFAULT `1` |
| `updatedAt` (`updated_at`) | *(actual)* | `DATETIME` | DEFAULT `CURRENT_TIMESTAMP` |

#### `assets`
| Columna SQLite | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `INTEGER` | PK |
| `project_id` | `INTEGER` | NULLABLE, FK → `projects.id` *(NULL si es activo de uso universal)* |
| `subject_id` | `INTEGER` | NOT NULL (`idx_assets_subject`, propietario/proveedor) |
| `code` | `TEXT` | NOT NULL |
| `name` | `TEXT` | NOT NULL |
| `technical_id` | `TEXT` | NULLABLE |
| `activity` | `TEXT` | NOT NULL (`AssetActivity`) |
| `nature` | `TEXT` | NOT NULL (`AssetNature`) |
| `is_active` | `BOOLEAN` | DEFAULT `true` |

#### `task_types`
| Columna SQLite | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `INTEGER` | PK |
| `country_code` | `TEXT` | NOT NULL |
| `name` | `TEXT` | NOT NULL |
| `is_harvest` | `BOOLEAN` | DEFAULT `false` |
| `is_pruning` | `BOOLEAN` | DEFAULT `false` |
| `is_accounting` | `BOOLEAN` | DEFAULT `false` |
| `is_active` | `BOOLEAN` | DEFAULT `true` |

#### `tasks`
| Columna SQLite | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `INTEGER` | PK |
| `country_code` | `TEXT` | NOT NULL |
| `code` | `TEXT` | NOT NULL |
| `concept` | `TEXT` | NOT NULL |
| `task_type_id` | `INTEGER` | NOT NULL, FK → `task_types.id` |
| `is_unproductive` | `BOOLEAN` | DEFAULT `false` |
| `requires_vehicle` | `BOOLEAN` | DEFAULT `false` |
| `requires_implement` | `BOOLEAN` | DEFAULT `false` |
| `requires_fuel` | `BOOLEAN` | DEFAULT `false` |
| `is_treatment` | `BOOLEAN` | DEFAULT `false` |
| `is_external` | `BOOLEAN` | DEFAULT `false` |
| `generates_delivery_note` | `BOOLEAN` | DEFAULT `false` |
| `requires_crew` | `BOOLEAN` | DEFAULT `false` |
| `split_by_crews` | `BOOLEAN` | DEFAULT `false` |
| `next_campaign` | `BOOLEAN` | DEFAULT `false` |
| `split_by_plots` | `BOOLEAN` | DEFAULT `false` |
| `cost_units` | `TEXT` | DEFAULT `'[]'` (JSON array de `CostUnit`) |
| `notes` | `TEXT` | NULLABLE |
| `is_active` | `BOOLEAN` | DEFAULT `true` |

#### `warehouses`
| Columna SQLite | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `INTEGER` | PK |
| `project_id` | `INTEGER` | NOT NULL, FK → `projects.id` |
| `address_id` | `INTEGER` | NOT NULL |
| `farm_id` | `INTEGER` | NULLABLE |
| `name` | `TEXT` | NOT NULL |
| `capacity_m2` | `REAL` | NULLABLE |
| `address` | `TEXT` | NULLABLE *(de `addresses`)* |
| `lat` | `REAL` | NULLABLE *(de `addresses`)* |
| `lng` | `REAL` | NULLABLE *(de `addresses`)* |
| `is_active` | `BOOLEAN` | DEFAULT `true` |

#### `tanks`
| Columna SQLite | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `INTEGER` | PK |
| `project_id` | `INTEGER` | NOT NULL, FK → `projects.id` |
| `address_id` | `INTEGER` | NOT NULL |
| `farm_id` | `INTEGER` | NULLABLE |
| `name` | `TEXT` | NOT NULL |
| `product_type` | `TEXT` | NOT NULL (`TankProductType`) |
| `capacity_liters` | `REAL` | NOT NULL |
| `current_stock_liters` | `REAL` | NOT NULL DEFAULT `0` |
| `average_unit_cost` | `REAL` | DEFAULT `0` |
| `address` | `TEXT` | NULLABLE *(de `addresses`)* |
| `lat` | `REAL` | NULLABLE *(de `addresses`)* |
| `lng` | `REAL` | NULLABLE *(de `addresses`)* |
| `is_active` | `BOOLEAN` | DEFAULT `true` |

#### `phytosanitary_products`
| Columna SQLite | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `INTEGER` | PK |
| `country_code` | `TEXT` | NOT NULL |
| `official_register_number` | `TEXT` | NOT NULL |
| `commercial_name` | `TEXT` | NOT NULL |
| `product_type_id` | `INTEGER` | NULLABLE |
| `holder` | `TEXT` | NULLABLE |
| `active_substances` | `TEXT` | NULLABLE |
| `formulation_type` | `TEXT` | NULLABLE |
| `base_unit` | `TEXT` | NOT NULL (`BaseUnit`) |
| `is_official` | `BOOLEAN` | DEFAULT `true` |
| `is_active` | `BOOLEAN` | DEFAULT `true` |
| `registration_expiry_date` | `TEXT` | NULLABLE |

#### `fertilizer_products`
| Columna SQLite | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `INTEGER` | PK |
| `country_code` | `TEXT` | NOT NULL |
| `is_official` | `BOOLEAN` | DEFAULT `false` |
| `siex_code` | `TEXT` | NULLABLE |
| `commercial_name` | `TEXT` | NOT NULL |
| `manufacturer` | `TEXT` | NULLABLE |
| `fertilizer_type` | `TEXT` | NULLABLE |
| `physical_state` | `TEXT` | NULLABLE |
| `base_unit` | `TEXT` | NOT NULL (`BaseUnit`) |
| `nitrogen_pct` | `REAL` | DEFAULT `0` |
| `phosphorus_pct` | `REAL` | DEFAULT `0` |
| `potassium_pct` | `REAL` | DEFAULT `0` |
| `organic_matter_pct` | `REAL` | DEFAULT `0` |
| `is_active` | `BOOLEAN` | DEFAULT `true` |

#### `general_products`
| Columna SQLite | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `INTEGER` | PK |
| `category` | `TEXT` | NOT NULL |
| `code` | `TEXT` | NULLABLE |
| `name` | `TEXT` | NOT NULL |
| `brand` | `TEXT` | NULLABLE |
| `base_unit` | `TEXT` | NOT NULL (`BaseUnit`) |
| `description` | `TEXT` | NULLABLE |
| `is_active` | `BOOLEAN` | DEFAULT `true` |

---

## 2. Endpoints y Estructura de Respuesta del Backend

> Todas las respuestas usan el envelope estándar:
> `{ "error": false, "message": null, "data": <payload> }`

---

### 2.1 Carga Inicial — `POST /api/app/sync/bootstrap`

**Request:**
```json
{
  "project_id": 1
}
```

**Response (`data`):**
```json
{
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
```

---

### 2.2 Actualizaciones Incrementales — `GET /api/app/sync/delta`

**Query params:** `?project_id=<int>&since_id=<int>`

**Response (`data`):**
```json
{
  "server_timestamp": "2026-10-08T11:05:00.000Z",
  "last_changelog_id": 158,
  "catalogs_version": 8,
  "has_more": false,
  "changes": {
    "projects": { "upsert": [ /* Project */ ], "delete_ids": [] },
    "campaigns": { "upsert": [ /* Campaign */ ], "delete_ids": [] },
    "suppliers": { "upsert": [ /* Supplier */ ], "delete_ids": [] },
    "job_positions": { "upsert": [ /* JobPosition */ ], "delete_ids": [] },
    "workers": { "upsert": [ /* Worker */ ], "delete_ids": [] },
    "crews": { "upsert": [ /* Crew */ ], "delete_ids": [] },
    "farms": { "upsert": [ /* Farm + layer_parcel_crops[] + layer_parcel_irrigations[] */ ], "delete_ids": [] },
    "layer_parcel_crops": { "upsert": [ /* LayerParcelCrop (con farm_id) */ ], "delete_ids": [] },
    "layer_parcel_irrigations": { "upsert": [ /* LayerParcelIrrigation (con farm_id) */ ], "delete_ids": [] },
    "assets": { "upsert": [ /* Asset */ ], "delete_ids": [] },
    "task_types": { "upsert": [ /* TaskType */ ], "delete_ids": [] },
    "tasks": { "upsert": [ /* Task */ ], "delete_ids": [] },
    "warehouses": { "upsert": [ /* Warehouse (con lat/lng) */ ], "delete_ids": [] },
    "tanks": { "upsert": [ /* Tank (con lat/lng) */ ], "delete_ids": [] },
    "phytosanitary_products": { "upsert": [ /* PhytosanitaryProduct */ ], "delete_ids": [] },
    "fertilizer_products": { "upsert": [ /* FertilizerProduct */ ], "delete_ids": [] },
    "general_products": { "upsert": [ /* GeneralProduct */ ], "delete_ids": [] }
  }
}
```

- Cada clave en `changes` es opcional (solo aparece si hubo eventos desde `since_id`), con estructura `{ "upsert": [...], "delete_ids": [int] }`.
- Cada objeto en `upsert` mantiene **exactamente los mismos campos** que en `bootstrap` (§2.1).
- Borrado en cascada: eliminar un `farm` borra sus `layer_parcel_crops` y `layer_parcel_irrigations`.
- `assets` incluye tanto los asignados al proyecto como los activos universales no asociados a ningún proyecto (`project_id = null`).
