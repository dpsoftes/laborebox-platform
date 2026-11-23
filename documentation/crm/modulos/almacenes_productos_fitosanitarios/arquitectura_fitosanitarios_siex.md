# Arquitectura de Fitosanitarios, Recetas y Sincronización SIEX (FEGA/MAPA)

## 1. Visión General y Filosofía de Diseño

El subsistema de **Fitosanitarios, Recetas y Cuaderno de Campo** de LaboreBox consolida los catálogos oficiales del Ministerio de Agricultura (MAPA) y el FEGA (SIEX) para permitir:

1. **Prescripción Técnica (Recetas):** Confección de recetas y caldos fitosanitarios por parte de ingenieros y técnicos agrícolas.
2. **Control de Inventario (Almacenes y Depósitos):** Descuento automático de existencias físicas (kilos/litros de producto y agua) al aplicar las recetas en campo.
3. **Cumplimiento Legal Automatizado (Cuaderno de Campo):** Generación inmediata de apuntes oficiales con códigos SIEX, EPPO, números de registro oficial y justificaciones agronómicas normativas.
4. **Exportabilidad Comunitaria (UE):** Alineamiento estricto con el **Reglamento de Ejecución (UE) 2023/564** para permitir su uso directo en España, Portugal y otros países de la Unión Europea.

Para evitar sobreingeniería y el mantenimiento de 12 tablas rígidas, la base de datos se consolida en **3 tablas maestras unificadas a nivel Universo**.

```text
                               ┌──────────────────────────────────────────────┐
                               │       DESCARGA AUTOMÁTICA SIEX (ZIP)         │
                               │  https://www11.fega.es/bdcsixwsp/catalogos/  │
                               └──────────────────────┬───────────────────────┘
                                                      │
                                                      ▼
                                   ┌──────────────────────────────────────┐
                                   │  PROCESO DE PARSEO Y UPSERT SEMANAL  │
                                   │       (Windows-1252 → UTF-8)         │
                                   └──────┬───────────┬───────────┬───────┘
                                          │           │           │
                     ┌────────────────────┘           │           └────────────────────┐
                     ▼                                ▼                                ▼
       ┌───────────────────────────┐    ┌───────────────────────────┐    ┌───────────────────────────┐
       │   phytosanitary_lookups   │    │    pests_and_diseases     │    │  phytosanitary_products   │
       │   (Tabla Única de Enums)  │    │ (Hongos, Insectos, Malas) │    │  (Catálogo MAPA Oficial)  │
       └───────────────────────────┘    └───────────────────────────┘    └───────────────────────────┘
```

---

## 2. Definición del Modelo de Datos (DBML / Tablas)

```dbml
Enum PhytosanitaryLookupType {
  PRODUCT_TYPE          // Tipo de producto fitosanitario (Fungicida, Insecticida, Herbicida...)
  ACTION_JUSTIFICATION  // Justificación agronómica de la actuación
  TREATMENT_EFFICACY    // Eficacia del tratamiento
  MEASURE_TYPE          // Tipo de medida fitosanitaria
  PHENOLOGICAL_STAGE    // Estado fenológico (Escala BBCH)
  PREVENTIVE_MEASURE    // Medidas preventivas y culturales
  AUXILIARY_TYPE        // Reguladores de crecimiento, rodenticidas y otros
}

Enum PestType {
  DISEASE     // Enfermedades y hongos
  ARTHROPOD   // Insectos, ácaros y gasterópodos
  WEED        // Malas hierbas y plantas adventicias
}

Enum BaseUnit {
  L           // Litros
  ML          // Mililitros
  KG          // Kilogramos
  G           // Gramos
  UD          // Unidades / Piezas
  M           // Metros lineales
  M2          // Metros cuadrados
  M3          // Metros cúbicos
}
```

### Tabla 1: `phytosanitary_lookups` (Tabla Maestra de Enums y Listas Cortas)

Centraliza todos los listados parametrizables de opciones oficiales mediante un discriminador de tipo (`lookup_type`) y código de país (`country_code`).

```dbml
Table phytosanitary_lookups {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Código de país']
  lookup_type PhytosanitaryLookupType [not null, note: 'PRODUCT_TYPE, ACTION_JUSTIFICATION, TREATMENT_EFFICACY, MEASURE_TYPE, PHENOLOGICAL_STAGE, PREVENTIVE_MEASURE, AUXILIARY_TYPE']
  lookup_code varchar(50) [not null, note: 'Código ministerial (ej: "1", "JUS_01")']
  description varchar(255) [not null, note: 'Descripción oficial en castellano']
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (country_code, lookup_type, lookup_code) [name: 'idx_ps_lookups_code', unique]
    (country_code, lookup_type, is_active) [name: 'idx_ps_lookups_active']
  }
  note: 'Lookups consolidados para catálogos auxiliares fitosanitarios/SIEX'
}
```

---

### Tabla 2: `pests_and_diseases` (Catálogo de Plagas, Hongos y Malezas)

Almacena todas las dianas biológicas contra las que se prescriben las recetas con código EPPO e internacionalización.

```dbml
Table pests_and_diseases {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Código de país']
  pest_type PestType [not null, note: 'DISEASE (Enfermedades), ARTHROPOD (Insectos/Ácaros), WEED (Malas hierbas)']
  code varchar(50) [note: 'Código ministerial nacional si aplica']
  scientific_name varchar(150) [not null, note: 'Nombre científico en latín']
  common_name varchar(150) [not null, note: 'Nombre común en el idioma nacional']
  eppo_code varchar(20) [note: 'Código EPPO internacional']
  is_quarantine boolean [default: false, note: 'Organismo de cuarentena oficial']
  is_active boolean [default: true]
  created_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (country_code, pest_type, scientific_name) [name: 'idx_pest_type_scientific']
    (country_code, common_name) [name: 'idx_pest_common_name']
    eppo_code [name: 'idx_pest_eppo']
    (country_code, is_active) [name: 'idx_pest_status']
  }
  note: 'Catálogo unificado de plagas, enfermedades y malas hierbas con códigos EPPO'
}
```

---

### Tabla 3: `phytosanitary_products` (Catálogo Maestro de Productos Comerciales)

Catálogo oficial de formulados fitosanitarios autorizados para su prescripción y control de stock, enlazado con `phytosanitary_lookups`.

> [!IMPORTANT]
> **Regla de Unicidad:** Existe un **único registro por producto oficial** identificado por `(country_code, official_register_number)`. El catálogo oficial **no duplica filas por tamaño de envase**; los formatos comerciales específicos de compra se registran en los albaranes de almacén.

```dbml
Table phytosanitary_products {
  id integer [primary key, increment]
  country_code varchar(2) [not null, default: 'es', note: 'Código de país (es, pt, fr...)']
  official_register_number varchar(50) [not null, note: 'Número de Registro Oficial del Ministerio']
  commercial_name varchar(255) [not null, note: 'Nombre comercial del producto']
  product_type_id integer [ref: > phytosanitary_lookups.id, note: 'Tipo de producto fitosanitario (lookup PRODUCT_TYPE: Fungicida, Insecticida, Herbicida...)']
  holder varchar(255) [note: 'Titular / Empresa que comercializa']
  active_substances text [note: 'Sustancias activas y sus porcentajes']
  formulation_type varchar(100) [note: 'Tipo de formulado (ej: Concentrado emulsionable EC)']
  base_unit BaseUnit [not null, default: 'L', note: 'Unidad base de dosificación: L o KG']
  is_official boolean [not null, default: true, note: 'TRUE si proviene del registro oficial MAPA/SIEX']
  is_active boolean [default: true, note: 'Vigencia en el registro oficial']
  registration_expiry_date date [note: 'Fecha límite de autorización']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (country_code, official_register_number) [name: 'idx_ps_product_reg_unique', unique]
    (country_code, is_active, commercial_name) [name: 'idx_ps_product_search']
    (country_code, holder) [name: 'idx_ps_product_holder']
    product_type_id [name: 'idx_ps_product_type']
    is_official [name: 'idx_ps_product_official']
  }
  note: 'Catálogo maestro de productos fitosanitarios comerciales oficiales'
}
```

---

### Tabla 4: `phytosanitary_authorizations` (Autorizaciones Oficiales SIEX / MAPA)

```dbml
Table phytosanitary_authorizations {
  id integer [primary key, increment]
  phytosanitary_product_id integer [ref: > phytosanitary_products.id, not null, note: 'Producto fitosanitario']
  crop_type_id integer [ref: > crop_types.id, not null, note: 'Cultivo sobre el que está oficialmente autorizado']
  pest_id integer [ref: > pests_and_diseases.id, null, note: 'Plaga o enfermedad autorizada (null si es de amplio espectro)']
  max_dose "decimal(10, 4)" [note: 'Dosis máxima autorizada por MAPA']
  dose_unit varchar(20) [default: 'L/ha', note: 'L/ha, kg/ha, %']
  withdrawal_period_days integer [default: 0, note: 'Plazo de seguridad oficial en días']
  max_applications integer [default: 1, note: 'Número máximo de aplicaciones autorizadas por campaña']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    (phytosanitary_product_id, crop_type_id) [name: 'idx_ps_auth_prod_crop']
    pest_id [name: 'idx_ps_auth_pest']
  }
  note: 'Autorizaciones oficiales MAPA/SIEX vinculando producto fitosanitario, cultivo y plaga'
}
```

---

### Tabla 5: `treatment_recipes` (Prescripciones Técnicas y Recetas de Campo)

```dbml
Table treatment_recipes {
  id integer [primary key, increment]
  task_id integer [ref: > tasks.id, not null, note: 'Tarea agrícola de tratamiento a la que pertenece la receta (tasks.is_treatment = true)']
  crop_type_id integer [ref: > crop_types.id, null, note: 'Cultivo sobre el que se prescribe la aplicación']
  phytosanitary_product_id integer [ref: > phytosanitary_products.id, null, note: 'Producto fitosanitario prescrito']
  fertilizer_product_id integer [ref: > fertilizer_products.id, null, note: 'Fertilizante o abono foliar prescrito']
  pest_id integer [ref: > pests_and_diseases.id, null, note: 'Plaga o enfermedad diana']
  action_justification_id integer [ref: > phytosanitary_lookups.id, null, note: 'Justificación agronómica reglamentaria (lookup ACTION_JUSTIFICATION)']
  treatment_efficacy_id integer [ref: > phytosanitary_lookups.id, null, note: 'Eficacia del tratamiento (lookup TREATMENT_EFFICACY)']
  phenological_stage_id integer [ref: > phytosanitary_lookups.id, null, note: 'Estado fenológico del cultivo (lookup PHENOLOGICAL_STAGE)']
  dose "decimal(10, 4)" [not null, note: 'Dosis prescrita por hectárea o volumen de caldo']
  dose_unit varchar(20) [not null, default: 'L/ha', note: 'L/ha, kg/ha, % caldo']
  water_volume_per_ha "decimal(10, 2)" [note: 'Volumen de agua/caldo estimado (L/ha)']
  withdrawal_period_days integer [default: 0, note: 'Plazo de seguridad a respetar (días)']
  notes text [note: 'Instrucciones técnicas de mezcla y aplicación']
  created_at timestamp [default: `CURRENT_TIMESTAMP`]
  updated_at timestamp [default: `CURRENT_TIMESTAMP`]

  indexes {
    task_id [name: 'idx_recipe_task']
    phytosanitary_product_id [name: 'idx_recipe_phytosanitary']
    fertilizer_product_id [name: 'idx_recipe_fertilizer']
    pest_id [name: 'idx_recipe_pest']
  }
  note: 'Recetas técnicas y prescripciones de fitosanitarios y fertilizantes vinculadas a tareas'
}
```

---

## 3. Mapeo Exhaustivo: CSVs Oficiales de SIEX hacia las Tablas

A continuación se detalla la correspondencia exacta entre las columnas de los ficheros CSV oficiales (verificados sobre el repositorio del FEGA/SIEX) y los campos de nuestras tablas consolidadas:

| Tabla Destino | Fichero CSV de Origen (SIEX) | Columnas Reales del CSV | Mapeo al Modelo de Datos |
| :--- | :--- | :--- | :--- |
| **`phytosanitary_lookups`** | `Tipo de producto fitosanitario.csv` | `"Código SIEX"`, `"Tipo de producto fitosanitario"` | `lookup_type = 'PRODUCT_TYPE'`, `lookup_code = "Código SIEX"`, `description = "Tipo de producto fitosanitario"` |
| | `Justificación de la actuación.csv` | `"Código SIEX"`, `"Justificación de la actuación"` | `lookup_type = 'ACTION_JUSTIFICATION'`, `lookup_code = "Código SIEX"`, `description = "Justificación de la actuación"` |
| | `Eficacia del tratamiento.csv` | `"Código SIEX"`, `"Eficacia del tratamiento"` | `lookup_type = 'TREATMENT_EFFICACY'`, `lookup_code = "Código SIEX"`, `description = "Eficacia del tratamiento"` |
| | `Tipo de medida fitosanitaria.csv` | `"Código SIEX"`, `"Tipo de medida fitosanitaria"` | `lookup_type = 'MEASURE_TYPE'`, `lookup_code = "Código SIEX"`, `description = "Tipo de medida fitosanitaria"` |
| | `Estado fenológico.csv` | `"Código SIEX"`, `"Estadio bibliografía"`, `"Estado fenológico"` | `lookup_type = 'PHENOLOGICAL_STAGE'`, `lookup_code = "Código SIEX"`, `description = "Estado fenológico" (con BBCH en código/descripción)` |
| | `Medida preventiva - cultural.csv` | `"Código SIEX"`, `"Medida"`, `"Observaciones"` | `lookup_type = 'PREVENTIVE_MEASURE'`, `lookup_code = "Código SIEX"`, `description = "Medida"` |
| | `Reguladores de crecimiento, rodenticidas y otros.csv` | `"Código SIEX"`, `"Categoría"`, `"Nombre científico / Denominación en inglés"` | `lookup_type = 'AUXILIARY_TYPE'`, `lookup_code = "Código SIEX"`, `description = "Categoría"` |
| **`pests_and_diseases`** | `Enfermedades.csv` | `"Código SIEX"`, `"Código"`, `"Categoría"`, `"Nombre científico"`, `"EPPO cd"` | `pest_type = 'DISEASE'`, `code = "Código SIEX"`, `scientific_name = "Nombre científico"`, `common_name = "Categoría"`, `eppo_code = "EPPO cd"` |
| | `Artrópodos y gasterópodos.csv` | `"Código SIEX"`, `"Código"`, `"Categoría"`, `"Nombre científico"`, `"EPPO cd"` | `pest_type = 'ARTHROPOD'`, `code = "Código SIEX"`, `scientific_name = "Nombre científico"`, `common_name = "Categoría"`, `eppo_code = "EPPO cd"` |
| | `Malas hierbas.csv` | `"Código SIEX"`, `"Código"`, `"Categoría"`, `"Nombre científico"`, `"EPPO cd"` | `pest_type = 'WEED'`, `code = "Código SIEX"`, `scientific_name = "Nombre científico"`, `common_name = "Categoría"`, `eppo_code = "EPPO cd"` |
| **`phytosanitary_products`** | `Autorizaciones excepcionales del producto fitosanitario.csv` | `"Código SIEX"`, `"Sustancia activa o formulado"`, `"Producto comercial"` | `is_official = true`, `official_register_number = "EXC-{Código SIEX}"`, `commercial_name = "Producto comercial"`, `active_substances = "Sustancia activa o formulado"` |
| | *Registro Oficial MAPA (OpenData / WS)* | *Nº Registro, Nombre Comercial, Titular, Sustancias Activas, Formulación* | `is_official = true`, `official_register_number = Nº Registro`, `commercial_name = Nombre Comercial`, `holder = Titular`, `base_unit = 'L' / 'KG'` |
| **`fertilizer_products`** | `Detalle material fertilizante.csv` | `"Código SIEX"`, `"C_FERTILIZANTE"`, `"Nombre producto"`, `"Fabricante"`, `"Tipo material..."`, `"N_% TOTAL"`, `"P2O5 % total"`, `"K2O % total"`, `"% Corg"`, `"Estado de agregación"` | `is_official = true`, `siex_code = "{Código SIEX}_{C_FERTILIZANTE}"`, `commercial_name = "Nombre producto"`, `manufacturer = "Fabricante"`, `fertilizer_type = "Tipo material..."`, `nitrogen_pct = "N_% TOTAL"`, `phosphorus_pct = "P2O5 % total"`, `potassium_pct = "K2O % total"`, `organic_matter_pct = "% Corg"`, `physical_state = "Estado de agregación"` |

---

## 4. Estrategia de Descarga e Importación Periódica

### 4.1. Origen de Datos y Endpoint Oficial

* **URL de descarga masiva:** `GET https://www11.fega.es/bdcsixwsp/catalogos/zip/?extension=CSV`
* **Formato del archivo:** Archivo `.zip` único que contiene los 122 catálogos en CSV.
* **Codificación y formato interno:** Windows-1252 (ANSI), delimitador de campos por punto y coma (`;`), cabecera en primera fila, fechas en formato `dd/mm/aaaa`.

### 4.2. Flujo de Ejecución del Job de Sincronización

```mermaid
sequenceDiagram
    autonumber
    participant Sched as Laravel Scheduler (Domingo 03:00)
    participant Job as SyncSiexPhytosanitaryJob
    participant SIEX as Servidor FEGA (SIEX)
    participant Disk as Almacenamiento Temporal
    participant DB as Base de Datos (Tablas Maestras)

    Sched->>Job: Dispara ejecución semanal (--country=es)
    Job->>SIEX: GET /catalogos/zip/?extension=CSV (Streaming)
    SIEX-->>Job: Stream binario del archivo ZIP
    Job->>Disk: Guarda temporalmente en storage/app/siex/temp_catalog.zip
  
    loop Por cada CSV requerido (Whitelist de archivos)
        Job->>Disk: Extrae fichero CSV específico a stream
        Job->>Job: Conversión de charset Windows-1252 → UTF-8
        Job->>Job: Mapeo de columnas y normalización de numéricos/fechas
        Job->>DB: Upsert atómico por lotes (500 registros) con clave compuesta (country_code, ...)
    end

    Job->>DB: Actualiza bajas lógicas (filas con Fecha de baja)
    Job->>Disk: Elimina fichero temporal ZIP y CSVs residuales
    Job->>DB: Registra resumen de ejecución en logs
```

### 4.3. Reglas Técnicas de Sincronización

1. **Descarga en Streaming:** El ZIP se descarga mediante stream para evitar saturar la memoria RAM del servidor.
2. **Procesamiento Catálogo a Catálogo:** Se extrae un CSV, se parsea en chunks de 500 registros, se vuelca a BD y se destruye el fichero temporal antes de pasar al siguiente.
3. **Claves de Coincidencia (Upsert Idempotente):**
   * En `phytosanitary_lookups`: `UNIQUE(country_code, lookup_type, lookup_code)`.
   * En `pests_and_diseases`: `INDEX(country_code, pest_type, scientific_name)` y `INDEX(country_code, code)`.
   * En `phytosanitary_products`: `UNIQUE(country_code, official_register_number)`.
   * En `fertilizer_products`: `UNIQUE(country_code, is_official, siex_code)`.
4. **Tratamiento de Bajas:**
   * Si la fila trae valor en `Fecha de baja`, se actualiza `is_active = false`.
   * Los registros nunca se borran físicamente (`DELETE`) para preservar la integridad histórica de las recetas pasadas y los cuadernos de campo de campañas cerradas.
5. **Cadencia:** Programado en el Scheduler de Laravel para ejecutarse **semanalmente los domingos a las 03:00 AM**.

---

## 5. Exportabilidad y Cumplimiento Normativo en la Unión Europea

El diseño se ajusta estrictamente a los requerimientos del **Reglamento de Ejecución (UE) 2023/564**:

1. **Códigos Internacionales EPPO:** Utilizados en `pests_and_diseases` y `crop_types` para identificar especies, cultivos y patógenos en cualquier país de la UE.
2. **Escala Fenológica BBCH:** Estandarizada en `phytosanitary_lookups` (`PHENOLOGICAL_STAGE`) para registrar el momento fisiológico de aplicación.
3. **Catálogo Multi-País:** El campo `country_code` en `phytosanitary_products` permite registrar los catálogos nacionales de España (MAPA), Portugal (DGAV), Francia (ANSES), etc., bajo el mismo esquema de datos.
4. **Pasarela de Cuaderno Digital (Adapter Pattern):** El motor interno genera un modelo de datos canónico europeo y los adaptadores de backend lo serializan a las APIs nacionales correspondientes (España: SIEX/CUE, Portugal: IFAP CC+, Francia: TéléPAC).

---

## 6. Propuesta de Implementación del Servicio de Importación en Laravel

A continuación se presenta una propuesta de arquitectura de backend para orquestar la descarga, parseo y actualización atómica de las 3 tablas en Laravel mediante un Servicio dedicado y un Comando de consola.

### 6.1. Comando Artisan y Programación en Scheduler

```php
namespace App\Console\Commands;

use App\Services\Siex\SiexPhytosanitarySyncService;
use Illuminate\Console\Command;

class SyncSiexPhytosanitaryCommand extends Command
{
    protected $signature = 'siex:sync-phytosanitary 
                            {--path= : Ruta al archivo ZIP local (opcional)}
                            {--country=es : Código de país de los catálogos a sincronizar}';
    
    protected $description = 'Descarga y sincroniza los catálogos oficiales de fitosanitarios y fertilizantes de SIEX/MAPA en la BD';

    public function handle(SiexPhytosanitarySyncService $syncService): int
    {
        $country = $this->option('country') ?: 'es';
        $localPath = $this->option('path');

        $this->info("Iniciando sincronización de catálogos SIEX para país [{$country}]...");

        $result = $syncService->sync(
            localZipPath: $localPath,
            countryCode: $country,
            onProgress: fn(string $msg) => $this->line("  → {$msg}")
        );

        if ($result['success']) {
            $this->info("✓ Sincronización completada con éxito en {$result['elapsed_seconds']}s.");
            return self::SUCCESS;
        }

        $this->error("✗ Error en la sincronización: {$result['error']}");
        return self::FAILURE;
    }
}
```

*Registro en `app/Console/Kernel.php`:*

```php
$schedule->command('siex:sync-phytosanitary --country=es')
    ->weeklyOn(0, '03:00') // Domingos a las 03:00 AM
    ->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/siex_sync.log'));
```

---

### 6.2. Servicio de Sincronización (`SiexPhytosanitarySyncService.php`)

```php
namespace App\Services\Siex;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use ZipArchive;
use Exception;

class SiexPhytosanitarySyncService
{
    private const SIEX_ZIP_URL = 'https://www11.fega.es/bdcsixwsp/catalogos/zip/?extension=CSV';
    private const CHUNK_SIZE = 500;

    /**
     * Orquesta la descarga, extracción y volcado a las tablas maestras.
     */
    public function sync(?string $localZipPath = null, string $countryCode = 'es', ?callable $onProgress = null): array
    {
        $startTime = microtime(true);
        $tempZipPath = $localZipPath ?: storage_path('app/siex/temp_siex_' . uniqid() . '.zip');

        try {
            if (!$localZipPath) {
                @mkdir(dirname($tempZipPath), 0755, true);

                // 1. Descarga del ZIP oficial mediante stream
                $onProgress && $onProgress('Descargando ZIP oficial desde FEGA/SIEX...');
                $response = Http::timeout(120)->withOptions(['sink' => $tempZipPath])->get(self::SIEX_ZIP_URL);

                if (!$response->successful() || !file_exists($tempZipPath)) {
                    throw new Exception("Error al descargar el archivo ZIP de SIEX (HTTP {$response->status()})");
                }
            }

            $zip = new ZipArchive();
            if ($zip->open($tempZipPath) !== true) {
                throw new Exception("El archivo no es un archivo ZIP válido.");
            }

            // 2. Transacción de actualización
            DB::transaction(function () use ($zip, $countryCode, $onProgress) {
                // A. Sincronizar Tabla 1: phytosanitary_lookups
                $onProgress && $onProgress('Actualizando tabla phytosanitary_lookups (Enums y listas cortas)...');
                $this->syncLookups($zip, $countryCode);

                // B. Sincronizar Tabla 2: pests_and_diseases
                $onProgress && $onProgress('Actualizando tabla pests_and_diseases (Hongos, Plagas, Malezas)...');
                $this->syncPestsAndDiseases($zip, $countryCode);

                // C. Sincronizar Tabla 3: phytosanitary_products
                $onProgress && $onProgress('Actualizando tabla phytosanitary_products (Formulados y Registros)...');
                $this->syncPhytosanitaryProducts($zip, $countryCode);

                // D. Sincronizar Fertilizantes Oficiales: fertilizer_products (is_official = true)
                $onProgress && $onProgress('Actualizando fertilizantes oficiales en fertilizer_products...');
                $this->syncFertilizers($zip, $countryCode);
            });

            $zip->close();
            if (!$localZipPath) {
                @unlink($tempZipPath);
            }

            return [
                'success' => true,
                'elapsed_seconds' => round(microtime(true) - $startTime, 2)
            ];

        } catch (Exception $e) {
            if (!$localZipPath) {
                @unlink($tempZipPath);
            }
            Log::error("Error en sincronización SIEX: {$e->getMessage()}", ['exception' => $e]);
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    // =========================================================================
    // 1. SINCRONIZACIÓN DE phytosanitary_lookups
    // =========================================================================
    private function syncLookups(ZipArchive $zip, string $countryCode): void
    {
        $lookupsMap = [
            'Tipo de producto fitosanitario.csv' => [
                'type' => 'PRODUCT_TYPE',
                'code_col' => 'Código SIEX',
                'name_col' => 'Tipo de producto fitosanitario'
            ],
            'Justificación de la actuación.csv' => [
                'type' => 'ACTION_JUSTIFICATION',
                'code_col' => 'Código SIEX',
                'name_col' => 'Justificación de la actuación'
            ],
            'Eficacia del tratamiento.csv' => [
                'type' => 'TREATMENT_EFFICACY',
                'code_col' => 'Código SIEX',
                'name_col' => 'Eficacia del tratamiento'
            ],
            'Tipo de medida fitosanitaria.csv' => [
                'type' => 'MEASURE_TYPE',
                'code_col' => 'Código SIEX',
                'name_col' => 'Tipo de medida fitosanitaria'
            ],
            'Estado fenológico.csv' => [
                'type' => 'PHENOLOGICAL_STAGE',
                'code_col' => 'Código SIEX',
                'name_col' => 'Estado fenológico'
            ],
            'Medida preventiva - cultural.csv' => [
                'type' => 'PREVENTIVE_MEASURE',
                'code_col' => 'Código SIEX',
                'name_col' => 'Medida preventiva - cultural'
            ]
        ];

        $now = now();

        foreach ($lookupsMap as $csvFilename => $config) {
            $stream = $zip->getStream($csvFilename);
            if (!$stream) continue;

            $rows = $this->readCsvStream($stream);
            $batch = [];

            foreach ($rows as $row) {
                $code = trim($row[$config['code_col']] ?? '');
                $name = trim($row[$config['name_col']] ?? '');
                if ($code === '' || $name === '') continue;

                $isDischarged = !empty($row['Fecha de baja']);

                $batch[] = [
                    'country_code' => $countryCode,
                    'lookup_type' => $config['type'],
                    'lookup_code' => $code,
                    'description' => $name,
                    'is_active' => !$isDischarged,
                    'created_at' => $now,
                ];

                if (count($batch) >= self::CHUNK_SIZE) {
                    DB::table('phytosanitary_lookups')->upsert(
                        $batch,
                        ['country_code', 'lookup_type', 'lookup_code'],
                        ['description', 'is_active']
                    );
                    $batch = [];
                }
            }

            if (!empty($batch)) {
                DB::table('phytosanitary_lookups')->upsert(
                    $batch,
                    ['country_code', 'lookup_type', 'lookup_code'],
                    ['description', 'is_active']
                );
            }

            fclose($stream);
        }
    }

    // =========================================================================
    // 2. SINCRONIZACIÓN DE pests_and_diseases
    // =========================================================================
    private function syncPestsAndDiseases(ZipArchive $zip, string $countryCode): void
    {
        $pestsMap = [
            'Enfermedades.csv' => 'DISEASE',
            'Artrópodos y gasterópodos.csv' => 'ARTHROPOD',
            'Malas hierbas.csv' => 'WEED',
        ];

        $now = now();

        foreach ($pestsMap as $csvFilename => $category) {
            $stream = $zip->getStream($csvFilename);
            if (!$stream) continue;

            $rows = $this->readCsvStream($stream);
            $batch = [];

            foreach ($rows as $row) {
                $code = trim($row['Código SIEX'] ?? $row['Código'] ?? '');
                $scientificName = trim($row['Nombre científico'] ?? '');
                $commonName = trim($row['Categoría'] ?? '');

                if ($code === '' || ($scientificName === '' && $commonName === '')) continue;

                $isDischarged = !empty($row['Fecha de baja']);

                $batch[] = [
                    'country_code' => $countryCode,
                    'pest_type' => $category,
                    'code' => $code,
                    'scientific_name' => $scientificName ?: $commonName,
                    'common_name' => $commonName ?: $scientificName,
                    'eppo_code' => !empty($row['EPPO cd']) ? trim($row['EPPO cd']) : null,
                    'is_quarantine' => false,
                    'is_active' => !$isDischarged,
                    'created_at' => $now,
                ];

                if (count($batch) >= self::CHUNK_SIZE) {
                    DB::table('pests_and_diseases')->upsert(
                        $batch,
                        ['country_code', 'pest_type', 'scientific_name'],
                        ['eppo_code', 'common_name', 'code', 'is_active']
                    );
                    $batch = [];
                }
            }

            if (!empty($batch)) {
                DB::table('pests_and_diseases')->upsert(
                    $batch,
                    ['country_code', 'pest_type', 'scientific_name'],
                    ['eppo_code', 'common_name', 'code', 'is_active']
                );
            }

            fclose($stream);
        }
    }

    // =========================================================================
    // 3. SINCRONIZACIÓN DE phytosanitary_products
    // =========================================================================
    private function syncPhytosanitaryProducts(ZipArchive $zip, string $countryCode): void
    {
        $now = now();

        // Carga de Autorizaciones Excepcionales
        $stream = $zip->getStream('Autorizaciones excepcionales del producto fitosanitario.csv');
        if ($stream) {
            $rows = $this->readCsvStream($stream);
            $batch = [];

            foreach ($rows as $row) {
                $code = trim($row['Código SIEX'] ?? '');
                $commercialName = trim($row['Producto comercial'] ?? '');
                $activeSubstance = trim($row['Sustancia activa o formulado'] ?? '');

                if ($code === '' || $commercialName === '') continue;

                $regNumber = 'EXC-' . str_pad($code, 5, '0', STR_PAD_LEFT);
                $isDischarged = !empty($row['Fecha de baja']);

                $batch[] = [
                    'country_code' => $countryCode,
                    'official_register_number' => $regNumber,
                    'commercial_name' => $commercialName,
                    'holder' => 'Autorización Excepcional MAPA',
                    'active_substances' => $activeSubstance,
                    'formulation_type' => 'N/A',
                    'base_unit' => 'L',
                    'is_official' => true,
                    'is_active' => !$isDischarged,
                    'registration_expiry_date' => null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];

                if (count($batch) >= self::CHUNK_SIZE) {
                    DB::table('phytosanitary_products')->upsert(
                        $batch,
                        ['country_code', 'official_register_number'],
                        ['commercial_name', 'active_substances', 'is_active', 'updated_at']
                    );
                    $batch = [];
                }
            }

            if (!empty($batch)) {
                DB::table('phytosanitary_products')->upsert(
                    $batch,
                    ['country_code', 'official_register_number'],
                    ['commercial_name', 'active_substances', 'is_active', 'updated_at']
                );
            }

            fclose($stream);
        }
    }

    // =========================================================================
    // 4. SINCRONIZACIÓN DE fertilizer_products (OFICIALES SIEX)
    // =========================================================================
    private function syncFertilizers(ZipArchive $zip, string $countryCode): void
    {
        $stream = $zip->getStream('Detalle material fertilizante.csv');
        if (!$stream) return;

        $rows = $this->readCsvStream($stream);
        $now = now();
        $batch = [];

        foreach ($rows as $row) {
            $siexCode = trim($row['Código SIEX'] ?? '');
            $commercialName = trim($row['Nombre producto'] ?? '');
            if ($siexCode === '' || $commercialName === '') continue;

            $manufacturer = trim($row['Fabricante'] ?? 'Fabricante Oficial');
            $fertType = trim($row['Tipo material fertilizantes según lista SIEX'] ?? 'MINERAL');
            $isDischarged = !empty($row['Fecha de baja']);

            $batch[] = [
                'country_code' => $countryCode,
                'is_official' => true,
                'siex_code' => $siexCode,
                'commercial_name' => $commercialName,
                'manufacturer' => $manufacturer,
                'fertilizer_type' => $fertType,
                'physical_state' => 'SOLID',
                'base_unit' => 'KG',
                'nitrogen_pct' => 0.00,
                'phosphorus_pct' => 0.00,
                'potassium_pct' => 0.00,
                'organic_matter_pct' => 0.00,
                'is_active' => !$isDischarged,
                'created_at' => $now,
                'updated_at' => $now,
            ];

            if (count($batch) >= self::CHUNK_SIZE) {
                DB::table('fertilizer_products')->upsert(
                    $batch,
                    ['country_code', 'is_official', 'siex_code'],
                    ['commercial_name', 'manufacturer', 'fertilizer_type', 'is_active', 'updated_at']
                );
                $batch = [];
            }
        }

        if (!empty($batch)) {
            DB::table('fertilizer_products')->upsert(
                $batch,
                ['country_code', 'is_official', 'siex_code'],
                ['commercial_name', 'manufacturer', 'fertilizer_type', 'is_active', 'updated_at']
            );
        }

        fclose($stream);
    }

    // =========================================================================
    // UTILIDAD DE LECTURA DE STREAM CSV (Windows-1252 → UTF-8)
    // =========================================================================
    private function readCsvStream($stream): array
    {
        $rows = [];
        $header = null;

        while (($rawLine = fgets($stream)) !== false) {
            $utf8Line = mb_convert_encoding($rawLine, 'UTF-8', 'Windows-1252');
            $data = str_getcsv($utf8Line, ';', '"');

            if ($header === null) {
                $header = array_map('trim', $data);
                continue;
            }

            if (count($data) === count($header)) {
                $rows[] = array_combine($header, $data);
            }
        }

        return $rows;
    }
}
```
