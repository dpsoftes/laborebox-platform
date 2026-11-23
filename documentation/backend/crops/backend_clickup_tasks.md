## **Épica: Refactorización del Catálogo Oficial de Cultivos y Variedades (Backend)**

---

## **Tarea 1: Refactorización tablas crop_types y crop_varieties**

### **Descripción del Problema**

Las tablas actuales `crop_types` y `crop_varieties` en la base de datos solo contemplan `name` e `is_active`. Carecen de los atributos oficiales normativos del FEGA/MAPA (código oficial de cultivo, taxonomía en latín, estándares internacionales EPPO y UPOV, admisibilidad para ayudas PAC, aptitud vinícola y producción integrada).

Asimismo, la relación y los índices actuales no están optimizados para soportar las consultas en cascada de alta velocidad sobre un volumen de más de 64.000 variedades activas.

---

### **Subtarea 1.1: Modificación de las tablas actuales según database_schema.dbml (MySQL DDL)**

**Objetivo:** Modificar el esquema físico de MySQL/MariaDB para adaptar ambas tablas a la especificación oficial, configurando tipos de datos, nulabilidad, restricciones de integridad referencial e índices de cobertura.

**Script SQL a Ejecutar:**

```sql
-- -------------------------------------------------------------
-- 1. REFACTORIZACIÓN TABLA CROP_TYPES
-- -------------------------------------------------------------
ALTER TABLE `crop_types`
  ADD COLUMN `code` VARCHAR(50) NOT NULL AFTER `id`,
  ADD COLUMN `scientific_name` VARCHAR(255) NULL AFTER `name`,
  ADD COLUMN `eppo_code` VARCHAR(20) NULL AFTER `scientific_name`,
  ADD COLUMN `upov_code` VARCHAR(50) NULL AFTER `eppo_code`;

-- Índices para crop_types
ALTER TABLE `crop_types`
  ADD UNIQUE INDEX `idx_crop_type_code` (`code`),
  ADD INDEX `idx_crop_type_name` (`name`);


-- -------------------------------------------------------------
-- 2. REFACTORIZACIÓN TABLA CROP_VARIETIES
-- -------------------------------------------------------------
ALTER TABLE `crop_varieties`
  ADD COLUMN `code` VARCHAR(50) NOT NULL AFTER `crop_type_id`,
  ADD COLUMN `is_associated_aid_eligible` TINYINT(1) NOT NULL DEFAULT 0 AFTER `name`,
  ADD COLUMN `is_vinifiable` TINYINT(1) NOT NULL DEFAULT 0 AFTER `is_associated_aid_eligible`,
  ADD COLUMN `is_integrated` TINYINT(1) NOT NULL DEFAULT 0 AFTER `is_vinifiable`,
  ADD COLUMN `registered_at` DATE NULL AFTER `is_integrated`,
  ADD COLUMN `deregistered_at` DATE NULL AFTER `registered_at`;

-- Eliminación de índices obsoletos y adición de índices optimizados
ALTER TABLE `crop_varieties`
  ADD INDEX `idx_variety_crop_code` (`crop_type_id`, `code`),
  ADD INDEX `idx_variety_crop_active_name` (`crop_type_id`, `is_active`, `name`),
  ADD INDEX `idx_variety_name` (`name`);

-- -------------------------------------------------------------
-- 3. INTEGRIDAD REFERENCIAL (ON DELETE RESTRICT)
-- -------------------------------------------------------------
-- Asegurar que crop_varieties no permita borrado en cascada que destruya históricos
ALTER TABLE `crop_varieties`
  DROP FOREIGN KEY `crop_varieties_crop_type_id_foreign`;

ALTER TABLE `crop_varieties`
  ADD CONSTRAINT `fk_crop_varieties_crop_type`
  FOREIGN KEY (`crop_type_id`) REFERENCES `crop_types` (`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- Asegurar restricción en parcelas de cultivo
ALTER TABLE `layer_parcel_crops`
  DROP FOREIGN KEY `layer_parcel_crops_variety_id_foreign`;

ALTER TABLE `layer_parcel_crops`
  ADD CONSTRAINT `fk_layer_parcel_crops_variety`
  FOREIGN KEY (`variety_id`) REFERENCES `crop_varieties` (`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;
```

---

### **Subtarea 1.2: Creación del Seeder inicial mediante carga de archivos JSON**

**Objetivo:** Implementar el seeder inicial en Laravel que inyecta el catálogo limpio y normalizado en la base de datos a partir de dos archivos JSON pre-generados que ya cuentan con los IDs correlativos y claves foráneas resueltas.

**Archivos Origen de Datos (Adjuntos en documentación):**

* `crop_types.json` (203 KB) — 1.019 tipos de cultivo activos.
* `crop_varieties.json` (17 MB) — 64.511 variedades oficiales activas.

**Código Eloquent / Laravel Seeder (`database/seeders/ImportOfficialCropsJsonSeeder.php`):**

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

        // Fallback a ruta de documentación si se ejecuta en local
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
            DB::statement('SET FOREIGN_KEY_CHECKS=0;');
            DB::table('crop_varieties')->truncate();
            DB::table('crop_types')->truncate();
            DB::statement('SET FOREIGN_KEY_CHECKS=1;');

            // 1. INSERCIÓN DE TIPOS DE CULTIVO (1.019 registros)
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

            foreach (array_chunk($typesData, 500) as $chunk) {
                DB::table('crop_types')->insert($chunk);
            }
            $this->command->info("✓ Insertados " . count($typesData) . " tipos de cultivo.");

            // 2. INSERCIÓN DE VARIEDADES (64.511 registros en bloques de 1.000)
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

---

## **Tarea 2: Refactorización de endpoints de crop_types y crop_varieties**

### **Descripción del Motivo**

Actualmente el backend no expone ningún endpoint para consultar o listar tipos de cultivo (`crop_types`), asumiéndolos como una lista estática. Por su parte, los endpoints existentes de variedades (`crop_varieties`) devuelven una estructura reducida que ignora los nuevos atributos normativos y utilizan parámetros heredados (`crop_id` en lugar de `crop_type_id`).

Es necesario crear el módulo API completo para `CropTypes` y actualizar el de `CropVarieties` para permitir la selección en cascada y filtrado eficiente en el frontend.

---

### **Subtarea 2.1: [NUEVO] Creación de Módulo y Endpoints para CropTypes (`/api/crops/type`)**

**Objetivo:** Desarrollar el módulo completo `App\CropTypes\CropType` con controlador, soporte para `ListQuery`, Resources y registro de rutas.

| **Método** | **Endpoint**              | **Función**                                                                                   |
| ----------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `POST`          | `/api/crops/type/list`        | Listado paginado con filtros de búsqueda por`name`, `code`, `scientific_name`, `eppo_code`. |
| `GET`           | `/api/crops/type/simple-list` | Listado simplificado (`id`, `code`, `name`) para selector de primer nivel.                     |
| `GET`           | `/api/crops/type/{id}`        | Detalle completo de un tipo de cultivo.                                                              |
| `POST`          | `/api/crops/type`             | Creación manual de nuevo tipo de cultivo.                                                           |
| `PATCH`         | `/api/crops/type/{id}`        | Actualización de campos de cultivo.                                                                 |
| `DELETE`        | `/api/crops/type/{id}`        | Borrado lógico (`is_active = false`) o físico si no tiene variedades asignadas.                  |

**Acciones a realizar:**

1. Crear `App\CropTypes\CropType\Controllers\CropTypeController.php`.
2. Crear `App\CropTypes\CropType\Resources\CropTypeResource.php` y `CropTypeSimpleListResource.php`.
3. Crear `App\CropTypes\CropType\Requests\CreateCropTypeRequest.php` y `UpdateCropTypeRequest.php`.
4. Crear `App\CropTypes\CropType\Support\CropTypeSimpleListDefinition.php` y registrarlo en `SimpleListResourceRegistry.php`.
5. Registrar rutas en `app/CropTypes/CropType/Routes/api.php` y enlazar en `routes/api.php`.

---

### **Subtarea 2.2: [MODIFICACIÓN] Adaptación de Endpoints y Resources de CropVarieties (`/api/crops/variety`)**

**Objetivo:** Actualizar el controlador, resources y requests existentes en `App\CropVarieties\CropVariety` para incluir los nuevos atributos oficiales y optimizar las consultas.

| **Método** | **Endpoint**                          | **Cambio Requerido**                                                                                                                       |
| ----------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST`          | `/api/crops/variety/list`                 | Añadir al`ListQuery` los filtros: `code`, `is_associated_aid_eligible`, `is_vinifiable`, `is_integrated`, `crop_type_id`.           |
| `GET`           | `/api/crops/variety/simple-list/{cropId}` | Optimizar query para utilizar el índice`idx_variety_crop_active_name` ordenando por `name ASC`.                                             |
| `GET`           | `/api/crops/variety/{id}`                 | Incluir todos los nuevos campos en`CropVarietyResource`.                                                                                       |
| `POST`          | `/api/crops/variety`                      | Actualizar`CreateCropVarietyRequest` para validar `code` (requerido), `crop_type_id` (en sustitución de `crop_id`), booleanos y fechas. |
| `PATCH`         | `/api/crops/variety/{id}`                 | Actualizar`UpdateCropVarietyRequest` para permitir edición parcial de los nuevos campos.                                                      |

**Acciones a realizar:**

1. **Actualizar `CropVarietyResource.php`**: Retornar `id`, `crop_type_id`, `code`, `name`, `is_associated_aid_eligible`, `is_vinifiable`, `is_integrated`, `registered_at`, `deregistered_at`, `is_active`.
2. **Actualizar `CreateCropVarietyRequest.php` y `UpdateCropVarietyRequest.php`**: Reemplazar validación `crop_id` por `crop_type_id => exists:crop_types,id`.
3. **Actualizar `CropVarietyController.php`**: Asegurar que las consultas de simple-list apliquen `where('crop_type_id', $cropId)->where('is_active', true)->orderBy('name', 'asc')`.
