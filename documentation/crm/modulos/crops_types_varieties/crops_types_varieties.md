# Refactorización de Catálogo Oficial de Cultivos y Variedades (CROP_TYPES & CROP_VARIETIES)

> **Documento Técnico de Especificación y Hoja de Ruta**
> **Origen de Datos:** Catálogo Oficial FEGA / MAPA (`VARIEDAD_ESPECIE_TIPO.csv` - 88.309 registros).
> **Destino:** LaboreBox CMS (Frontend Angular 21 Signals & Backend API Laravel).

---

## 1. Contexto y Objetivos

El archivo oficial `VARIEDAD_ESPECIE_TIPO.csv` contiene el nomenclátor regulatorio del Estado español para cultivos y variedades agrícolas (con identificadores UPOV, EPPO, admisibilidad para ayudas PAC, aptitud vinícola y producción integrada).

> **Premisa de Negocio (Arranque Limpio 2027):**
> Laborebox no está en producción y arrancará de cero a partir de 2027. No existe histórico previo que preservar. Por tanto, el Seeder **descarta todas las variedades dadas de baja** (23.790 registros obsoletos con fecha de baja informada), importando únicamente el catálogo **100% activo y vigente** como datos maestros iniciales (~64.505 variedades). A partir de ese punto, las tablas serán gestionadas manualmente desde el sistema.

El objetivo de esta refactorización es:

1. **Actualizar el modelo de datos (`database_schema.dbml`)** para normalizar el listado en dos entidades: `crop_types` (especie/tipo) y `crop_varieties` (variedad específica).
2. **Definir los DTOs y Entity Signals** en el frontend de Angular 21.
3. **Adaptar la experiencia de usuario (UI en cascada/autocomplete)** para la gestión de parcelas de cultivo.
4. **Script Seeder de arranque limpio** en Laravel que inyecta únicamente los cultivos y variedades vigentes.

---

## 2. Mapeo del CSV a la Estructura de Base de Datos

### 2.1. Columnas del CSV vs Modelo Relacional

| #  | Columna CSV                           | Destino Entidad    | Campo BD                       | Tipo             | Notas                                                                  |
| -- | ------------------------------------- | ------------------ | ------------------------------ | ---------------- | ---------------------------------------------------------------------- |
| 1  | `"Código cultivo"`                 | `crop_types`     | `code`                       | `varchar(50)`  | Código oficial del tipo/especie                                       |
| 2  | `"Cultivo"`                         | `crop_types`     | `name`                       | `varchar(255)` | Nombre común (ej: "TRIGO BLANDO", "OLIVAR")                           |
| 3  | `"Latín"`                          | `crop_types`     | `scientific_name`            | `varchar(255)` | **Nullable** (417 registros sin nombre en latín)                |
| 4  | `"EPPO"`                            | `crop_types`     | `eppo_code`                  | `varchar(20)`  | **Nullable** (737 registros sin EPPO)                            |
| 5  | `"C. UPOV"`                         | `crop_types`     | `upov_code`                  | `varchar(50)`  | **Nullable** (854 registros sin UPOV)                            |
| 6  | `"Código Variedad/ Especie/ Tipo"` | `crop_varieties` | `code`                       | `varchar(50)`  | Código oficial (incluye`0` "SIN VARIEDAD")                          |
| 7  | `"Variedad/ Especie/ Tipo"`         | `crop_varieties` | `name`                       | `varchar(255)` | Sanitizar saltos de línea internos (`\n`)                           |
| 8  | `"Admisible Ayudas Asociadas"`      | `crop_varieties` | `is_associated_aid_eligible` | `boolean`      | "SI" =`true`, "NO" = `false`                                       |
| 9  | `"Vinificable"`                     | `crop_varieties` | `is_vinifiable`              | `boolean`      | "SI" =`true`, "NO" = `false`                                       |
| 10 | `"Integrado"`                       | `crop_varieties` | `is_integrated`              | `boolean`      | "SI" =`true`, "NO" = `false`                                       |
| 11 | `Fecha de alta`                     | `crop_varieties` | `registered_at`              | `date`         | Parseado de`DD/MM/YYYY` a `YYYY-MM-DD`                             |
| 12 | `Fecha de modificación`            | `crop_varieties` | `updated_at`                 | `timestamp`    | Fecha técnica de actualización                                       |
| 13 | `Fecha de baja`                     | `crop_varieties` | `deregistered_at`            | `date`         | Si tiene fecha,`is_active = false` (23.790 variedades dadas de baja) |

---

## 3. Modelo en `database_schema.dbml`

```dbml
// ================================================================
// CATÁLOGO OFICIAL DE CULTIVOS Y VARIEDADES (FEGA / MAPA)
// ================================================================

Table crop_types {
  id integer [primary key, increment]
  code varchar(50) [unique, not null, note: 'Código oficial del cultivo/especie (ej: "1")']
  name varchar [not null, note: 'Nombre oficial del cultivo (ej: "TRIGO BLANDO")']
  scientific_name varchar [note: 'Nombre científico en latín (ej: "Triticum aestivum")']
  eppo_code varchar(20) [note: 'Código internacional EPPO']
  upov_code varchar(50) [note: 'Código internacional UPOV']
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    code [name: 'idx_crop_type_code', unique]
    name [name: 'idx_crop_type_name']
    is_active [name: 'idx_crop_type_status']
  }
  note: 'Catálogo maestro oficial de tipos y especies de cultivo'
}

Table crop_varieties {
  id integer [primary key, increment]
  crop_type_id integer [ref: > crop_types.id, not null, note: 'Tipo/Especie al que pertenece']
  code varchar(50) [not null, note: 'Código oficial de la variedad']
  name varchar [not null, note: 'Nombre de la variedad oficial']
  is_associated_aid_eligible boolean [default: false, note: 'Admisible para ayudas asociadas PAC']
  is_vinifiable boolean [default: false, note: 'Apta para vinificación']
  is_integrated boolean [default: false, note: 'Producción integrada']
  registered_at date [note: 'Fecha de alta oficial en el registro']
  deregistered_at date [note: 'Fecha de baja oficial']
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    crop_type_id [name: 'idx_variety_crop_type']
    (crop_type_id, code) [name: 'idx_variety_crop_code']
    (crop_type_id, is_active, name) [name: 'idx_variety_crop_active_name']
    name [name: 'idx_variety_name']
    is_active [name: 'idx_variety_status']
  }
  note: 'Catálogo oficial de variedades agrícolas vinculadas a tipos de cultivo'
}
```

---

## 4. Estructura de Datos JSON (Contratos API)

### 4.1. `CropType` (JSON)

```json
{
  "id": 1,
  "code": "1",
  "name": "TRIGO BLANDO",
  "scientificName": "Triticum aestivum",
  "eppoCode": "TRZAX",
  "upovCode": "TRITI_AES",
  "isActive": true,
  "createdAt": "2026-08-25T10:00:00Z",
  "updatedAt": "2026-08-25T10:00:00Z"
}
```

### 4.2. `CropVariety` (JSON)

```json
{
  "id": 14,
  "cropTypeId": 1,
  "code": "14",
  "name": "ALBERTUS",
  "isAssociatedAidEligible": false,
  "isVinifiable": false,
  "isIntegrated": true,
  "registeredAt": "2023-06-30",
  "deregisteredAt": "2026-01-19",
  "isActive": false,
  "createdAt": "2026-08-25T10:00:00Z",
  "updatedAt": "2026-01-19T00:00:00Z"
}
```

---

## 5. Investigación del Uso Actual en Frontend (Angular 21)

### 5.1. Dónde se usa actualmente

1. **`src/app/services/EndPoints.ts`**:
   - `cropVarieties`: `/api/crops/variety`
   - `cropVarietiesList`: `/api/crops/variety/list`
   - `cropVarietyDetail`: `/api/crops/variety/{id}`
   - `cropVarietiesSimpleList`: `/api/crops/variety/simple-list`
   - `cropVarietiesSimpleListByCrop`: `/api/crops/variety/simple-list/{cropId}`
   - *Faltan endpoints para `crop_types`*.
2. **`src/app/core/store/campaigns.store.ts`**:
   - Estado: `cropVarieties: { id: number; name: string }[]`
   - Método: `loadCropVarieties()` que llama a `EndPoints.cropVarietiesSimpleList`.
3. **`src/app/pages/campaigns/editor/crops/campaign-crops.component.ts`**:
   - Maneja la creación y edición de parcelas de cultivo (`layer_parcel_crops`).
   - Señal `cropVarietyId = signal<number | null>(null)`.
   - Popula un `<select id="crop-variety">` plano con todas las variedades cargadas.
4. **`src/app/dtos/projects/layer-parcel-crop.ts`**:
   - Modelo `LayerParcelCrop` y `LayerParcelCropSignal`.
   - Contiene `variety_id: number | null`.

---

## 6. Cambios Requeridos en Frontend

### 6.1. Nuevos DTOs y Entity Signals
Se han ubicado en `@dtos/master-data/crops/`:

1. **[`src/app/dtos/master-data/crops/crop-type.ts`](file:///d:/program/node/laborebox/src/app/dtos/master-data/crops/crop-type.ts)**:
   * `CropType` (extends `BaseDto`)
   * `CropTypeSignal` (extends `BaseSignal`)
   * Propiedades: `id`, `code`, `name`, `scientific_name`, `eppo_code`, `upov_code`, `is_active`, `created_at`, `updated_at`.
2. **[`src/app/dtos/master-data/crops/crop-variety.ts`](file:///d:/program/node/laborebox/src/app/dtos/master-data/crops/crop-variety.ts)**:
   * `CropVariety` (extends `BaseDto`)
   * `CropVarietySignal` (extends `BaseSignal`)
   * Propiedades: `id`, `crop_type_id`, `code`, `name`, `is_associated_aid_eligible`, `is_vinifiable`, `is_integrated`, `registered_at`, `deregistered_at`, `is_active`, `created_at`, `updated_at`.

### 6.2. Endpoints y Store Signals

1. **Actualizar `EndPoints.ts`**:
   ```typescript
   // TIPOS DE CULTIVO (Crop Types)
   cropTypesList = '/api/crops/type/list',
   cropTypesSimpleList = '/api/crops/type/simple-list',
   cropTypeDetail = '/api/crops/type/{id}',
   ```
2. **Actualizar `campaigns.store.ts`**:
   - Añadir estado: `cropTypes: signal<SimpleListItemDto[]>([])`.
   - Añadir método: `loadCropTypes()`.
   - Modificar `loadCropVarieties(cropTypeId?: number)`.

### 6.3. Refactorización de UI (`CampaignCropsComponent`)

> **Crítico por UX / Rendimiento:** No se pueden renderizar 88.000 opciones en un único `<select>` HTML estándar.

* **Solución de Selección en Cascada**:
  1. **Selector 1 - Tipo de Cultivo**: Dropdown o autocompletado con búsqueda para seleccionar el cultivo (ej: "TRIGO BLANDO" o código "1").
  2. **Selector 2 - Variedad**: Al seleccionar el tipo de cultivo, se consulta `cropVarietiesSimpleListByCrop` pasándole el `cropTypeId`, cargando únicamente las variedades asociadas a esa especie.

---

## 7. Plan de Tareas para Backend (`api_2026`)

### 7.1. Archivos JSON Listos para Ingesta Directa

En lugar de delegar al backend el procesado pesado, sanitización de caracteres y normalización de un CSV de 88.000 líneas, se entregan los dos archivos JSON limpios con IDs correlativos y claves foráneas pre-asignadas:

1. **[`crop_types.json`](file:///d:/program/node/laborebox/documentation/crops_types_varieties/crop_types.json)** (203 KB): **1.019 tipos de cultivo activos** (IDs `1` a `1019`).
2. **[`crop_varieties.json`](file:///d:/program/node/laborebox/documentation/crops_types_varieties/crop_varieties.json)** (17 MB): **64.511 variedades activas** (IDs `1` a `64511`) con su `crop_type_id` padre ya vinculado.

---

### 7.2. Tareas de Refactorización en Backend

#### Tarea 1: Migración de Base de Datos
Crear migración `xxxx_update_crop_types_and_varieties_tables.php`:
* **`crop_types`**:
  * `code` (`varchar(50)`, unique, indexed) — Código oficial del cultivo/especie.
  * `scientific_name` (`varchar(255)`, nullable) — Nombre en latín.
  * `eppo_code` (`varchar(20)`, nullable) — Código internacional EPPO.
  * `upov_code` (`varchar(50)`, nullable) — Código internacional UPOV.
* **`crop_varieties`**:
  * `code` (`varchar(50)`, not null) — Código oficial de variedad.
  * `is_associated_aid_eligible` (`boolean`, default false) — Admisible ayudas PAC.
  * `is_vinifiable` (`boolean`, default false) — Vinificable.
  * `is_integrated` (`boolean`, default false) — Producción integrada.
  * `registered_at` (`date`, nullable) — Fecha de alta oficial.
  * `deregistered_at` (`date`, nullable) — Fecha de baja oficial (siempre `null` en datos iniciales).
  * Índice compuesto `(crop_type_id, code)` e índice en `name`.

#### Tarea 2: Actualización de Modelos Eloquent
* **`App\CropTypes\CropType\Models\CropType.php`**:
  ```php
  protected $fillable = [
      'id', 'code', 'name', 'scientific_name', 'eppo_code', 'upov_code', 'is_active'
  ];
  protected $casts = ['is_active' => 'boolean'];
  ```
* **`App\CropVarieties\CropVariety\Models\CropVariety.php`**:
  ```php
  protected $fillable = [
      'id', 'crop_type_id', 'code', 'name', 
      'is_associated_aid_eligible', 'is_vinifiable', 'is_integrated', 
      'registered_at', 'deregistered_at', 'is_active'
  ];
  protected $casts = [
      'is_associated_aid_eligible' => 'boolean',
      'is_vinifiable' => 'boolean',
      'is_integrated' => 'boolean',
      'registered_at' => 'date',
      'deregistered_at' => 'date',
      'is_active' => 'boolean',
  ];
  ```

#### Tarea 3: Endpoints y Rutas para `CropType`
Crear módulo `App\CropTypes\CropType` exponiendo:
* `POST /api/crops/type/list` — Listado paginado y filtrable con `ListQuery`.
* `GET /api/crops/type/simple-list` — Listado simple (`id`, `code`, `name`) para desplegables.
* `GET /api/crops/type/{id}` — Detalle.

---

### 7.3. Seeder Oficial en Laravel (`ImportOfficialCropsJsonSeeder.php`)

Al estar los datos preprocesados con sus IDs y claves foráneas exactas, la inyección en base de datos es **atómica, segura y se completa en 2-3 segundos**:

```php
<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;

class ImportOfficialCropsJsonSeeder extends Seeder
{
    public function run(): void
    {
        $typesPath = database_path('data/crop_types.json');
        $varietiesPath = database_path('data/crop_varieties.json');

        // Fallback a documentation si se ejecuta desde entorno de desarrollo
        if (!File::exists($typesPath)) {
            $typesPath = base_path('../documentation/crops_types_varieties/crop_types.json');
            $varietiesPath = base_path('../documentation/crops_types_varieties/crop_varieties.json');
        }

        if (!File::exists($typesPath) || !File::exists($varietiesPath)) {
            $this->command->error("No se encontraron los archivos JSON de cultivos y variedades.");
            return;
        }

        $this->command->info("Iniciando inyección de Catálogo Oficial (1.019 Cultivos y 64.511 Variedades)...");

        $now = now();
        DB::beginTransaction();

        try {
            // Desactivar temporalmente foreign key checks para carga masiva limpia
            DB::statement('SET FOREIGN_KEY_CHECKS=0;');
            DB::table('crop_varieties')->truncate();
            DB::table('crop_types')->truncate();
            DB::statement('SET FOREIGN_KEY_CHECKS=1;');

            // 1. INSERCIÓN DE CROP TYPES (1.019 registros)
            $cropTypes = json_decode(File::get($typesPath), true);
            $typesData = array_map(function ($item) use ($now) {
                return [
                    'id'              => $item['id'],
                    'code'            => $item['code'],
                    'name'            => $item['name'],
                    'scientific_name' => $item['scientific_name'] ?? null,
                    'eppo_code'       => $item['eppo_code'] ?? null,
                    'upov_code'       => $item['upov_code'] ?? null,
                    'is_active'       => $item['is_active'] ?? true,
                    'created_at'      => $now,
                    'updated_at'      => $now,
                ];
            }, $cropTypes);

            // Inserción en lotes de 500 para crop_types
            foreach (array_chunk($typesData, 500) as $chunk) {
                DB::table('crop_types')->insert($chunk);
            }
            $this->command->info("✓ Insertados " . count($typesData) . " tipos de cultivo.");

            // 2. INSERCIÓN DE CROP VARIETIES (64.511 registros en lotes de 1.000)
            $varieties = json_decode(File::get($varietiesPath), true);
            $totalVarieties = count($varieties);
            $inserted = 0;

            foreach (array_chunk($varieties, 1000) as $chunk) {
                $chunkData = array_map(function ($item) use ($now) {
                    return [
                        'id'                         => $item['id'],
                        'crop_type_id'               => $item['crop_type_id'],
                        'code'                       => $item['code'],
                        'name'                       => $item['name'],
                        'is_associated_aid_eligible' => $item['is_associated_aid_eligible'] ?? false,
                        'is_vinifiable'              => $item['is_vinifiable'] ?? false,
                        'is_integrated'              => $item['is_integrated'] ?? false,
                        'registered_at'              => $item['registered_at'] ?? null,
                        'deregistered_at'            => $item['deregistered_at'] ?? null,
                        'is_active'                  => $item['is_active'] ?? true,
                        'created_at'                 => $now,
                        'updated_at'                 => $now,
                    ];
                }, $chunk);

                DB::table('crop_varieties')->insert($chunkData);
                $inserted += count($chunkData);
            }

            $this->command->info("✓ Insertadas {$inserted} de {$totalVarieties} variedades oficiales.");

            DB::commit();
            $this->command->info("★ ¡Seeder completado con éxito!");

        } catch (\Throwable $e) {
            DB::rollBack();
            $this->command->error("Error ejecutando el Seeder: " . $e->getMessage());
            Log::error("Error en ImportOfficialCropsJsonSeeder: " . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
        }
    }
}
```
