# Arquitectura de Cultivos: Catálogo Oficial vs Configuración Operativa de la App

> **Estado:** Documento de arquitectura funcional y de datos (provisional en esta carpeta; candidato a `documentation/contratos/` o `documentation/crm/analisis_tecnico/`).
> **Evidencia contrastada:** [`database_schema.dbml`](../../../../contratos/database_schema.dbml#L644-L685) y migraciones reales de `api_2026` ([`2026_09_07_000001_refactor_official_crops_catalog.php`](../../../../../api_2026/database/migrations/2026_09_07_000001_refactor_official_crops_catalog.php) y [`2026_09_28_000001_add_country_and_official_to_crop_types.php`](../../../../../api_2026/database/migrations/2026_09_28_000001_add_country_and_official_to_crop_types.php)).

---

## 1. Diagnóstico de la Situación Actual

En `api_2026` y `database_schema.dbml` ya existen dos tablas oficiales cargadas desde JSON (`ImportOfficialCropsJsonSeeder`):
- **`crop_types`:** `country_code` (`es`, `pt`), `code` (código oficial FEGA/MAPA/IFAP), `name`, `scientific_name`, `eppo_code`, `upov_code`, `is_official`, `is_active`.
- **`crop_varieties`:** `crop_type_id`, `code` (código oficial), `name`, `is_associated_aid_eligible`, `is_vinifiable`, `is_integrated`, `registered_at`, `deregistered_at`, `is_active`.

### Por qué NO basta con usar estas dos tablas directamente en toda la app
1. **Volumen inmanejable en UX:** El catálogo oficial contiene miles de especies y variedades. En Parcelas, Tickets y Tarifas de Clientes, los usuarios necesitan trabajar solo con las **15–40 variedades reales** de su explotación/empresa.
2. **Un mismo cultivo oficial puede tener distintos comportamientos comerciales:**
   - Ejemplo real: **Olivar** es una única especie oficial (`EPPO` / `FEGA`), pero en la operativa de **Tickets, Liquidaciones, Clientes y PYG** se comporta de forma distinta según sea **Olivar Aceite** (rendimiento graso, acidez, maquila, cuenta `700`) u **Olivar Mesa** (calibre, perdigón, morada).
3. **Necesidad de parametrización sin hardcoding:** Hoy no existe dónde definir qué **campos de análisis** (humedad, acidez, Hagberg), qué **categorías de liquidación** (`>16 mm`, `Mitades`, `Perdigón`) ni qué **conceptos de servicio** (`Descapotado`, `Secado`, `Maquila`) aplican a cada cultivo sin programarlos fijos en código.

---

## 2. Esquema Mental Recomendado (Modelo en 2 Capas + Herencia)

Separar de forma estricta **el Catálogo Oficial Normativo** (fuente de verdad europea/nacional, inmutable para Cuaderno de Campo y PAC) de **los Cultivos Operativos de la App** (configuración viva de negocio que hereda los códigos oficiales).

```mermaid
flowchart TD
    subgraph C1["CAPA 1 — Catálogo Oficial (Solo lectura / Sync MAPA-IFAP-EPPO)"]
        OCT["crop_types (Oficial)<br/>code, eppo_code, upov_code, scientific_name, country_code"]
        OCV["crop_varieties (Oficial)<br/>code, registered_at, is_vinifiable, is_integrated"]
        OCT --> OCV
    end

    subgraph C2["CAPA 2 — Configuración Operativa de la Solución (CRM Global)"]
        AC["app_crops (Cultivo Operativo)<br/>Hereda official_crop_type_id<br/>Ej: Olivar Aceite, Olivar Mesa, Almendro"]
        ACV["app_crop_varieties (Variedades habilitadas)<br/>Hereda official_crop_variety_id"]
        QF["app_crop_quality_fields<br/>(Atributos de análisis 24h)"]
        LC["app_crop_liquidation_categories<br/>(Categorías para precio en detalle)"]
        SC["app_crop_service_concepts<br/>(Servicios facturables por Cliente)"]

        OCT -. "Hereda códigos oficiales" .-> AC
        OCV -. "Hereda código oficial" .-> ACV
        AC --> ACV
        AC --> QF
        AC --> LC
        AC --> SC
    end

    subgraph C3["CAPA 3 — Consumo en Módulos de la App y CRM"]
        P["Parcelas de Cultivo (layer_parcel_crops)"]
        T["Tickets y Liquidaciones (AF 09-10)"]
        CL["Tarifas Comerciales de Clientes (AF 03)"]
        CC["Cuaderno de Campo (AF 12) -> lee códigos Capa 1"]
        PYG["Módulo PYG (AF 12) -> agrupa por app_crops"]
    end

    ACV --> P
    AC --> T
    AC --> CL
    P --> CC
    T --> PYG
```

---

## 3. Definición de Tablas Propuestas

### Capa 1: Catálogo Oficial (ya existente en `api_2026`, mantener como fuente maestra)
- **`crop_types`** (catálogo oficial por país `es`/`pt` con `code`, `eppo_code`, `upov_code`, `scientific_name`).
- **`crop_varieties`** (catálogo oficial de variedades vinculadas a `crop_types.id` con `code`, `registered_at`, etc.).
- *Regla:* El usuario normal **no edita ni borra** registros oficiales; únicamente se sincronizan/importan cuando cambia el registro oficial MAPA/IFAP/UE.

### Capa 2: Configuración de Cultivos de la App (Nuevas tablas)

#### 3.1. `app_crops` (Cultivos operativos / Perfiles comerciales)
Representa cada cultivo tal como lo opera la empresa en Parcelas, Tickets, Clientes y PYG.
- `id` (PK)
- `official_crop_type_id` (FK → `crop_types.id`, nullable solo si se permite cultivo genérico sin código oficial) — **de aquí hereda `code`, `eppo_code`, `upov_code`, `scientific_name` y `country_code`**.
- `name` (`varchar`, ej: `"Olivar Aceite"`, `"Olivar Mesa"`, `"Almendro"`, `"Trigo Duro"`)
- `code_internal` (`varchar`, código interno corto para filtros/ERP)
- `settlement_mode` (`enum`: `WEIGHT_DIRECT` | `OIL_YIELD` | `CATEGORY_SPLIT`) — define la fórmula base de liquidación sin hardcodear por nombre de cultivo.
- `pyg_account_code` (`varchar`, ej: `"700"` ES, `"712"` PT)
- `is_active` (`boolean`)

#### 3.2. `app_crop_varieties` (Subconjunto activo de variedades — Herencia + Override)
Filtra las miles de variedades oficiales a solo las que la empresa utiliza realmente y permite definir **características propias por variedad** heredando por defecto las reglas de `app_crops`:
- `id` (PK)
- `app_crop_id` (FK → `app_crops.id`)
- `official_crop_variety_id` (FK → `crop_varieties.id`, nullable solo si es variedad privada sin registro) — **hereda `code`, `is_associated_aid_eligible`, `is_vinifiable` e `is_integrated` para Cuaderno de Campo y PAC**.
- `display_name` (`varchar`, por defecto copia el nombre oficial, editable si usan alias comercial)
- `reference_yield_pct` (`decimal(5,2)`, nullable — rendimiento graso/pepita de referencia esperado para esa variedad, ej. *Picual* 23% vs *Arbequina* 18%)
- `pyg_account_override` (`varchar`, nullable — si la variedad imputa a una subcuenta PYG distinta a la de su `app_crop`)
- `extra_config` (`json`, nullable — overrides opcionales de campos de análisis o categorías específicas de esta variedad)
- `is_active` (`boolean`)
- *Índice único:* `(app_crop_id, official_crop_variety_id)`

#### 3.3. `app_crop_quality_fields` (Plantilla de análisis 24h en Tickets)
Define qué campos de laboratorio solicita el ticket para un `app_crop`.
- `id` (PK)
- `app_crop_id` (FK → `app_crops.id`)
- `field_key` (`varchar`, ej: `humidity`, `lab_yield`, `acidity`, `hagberg`)
- `label` (`varchar`, ej: `"Acidez del aceite"`)
- `data_type` (`enum`: `DECIMAL` | `PERCENTAGE` | `INTEGER` | `TEXT`)
- `unit` (`varchar`, ej: `"%"`, `"°"`, `"kg/hl"`)
- `required_for_liquidation` (`boolean`) — si es `true`, el ticket no pasa a `LISTO PARA LIQUIDAR` hasta tener este dato.
- `show_in_table_by_default` (`boolean`)
- `sort_order` (`integer`)

#### 3.4. `app_crop_liquidation_categories` (Desgloses de peso y Precio en Detalle)
Define las categorías por las que se puede desglosar el peso en el ticket y asignar precio individual al liquidar.
- `id` (PK)
- `app_crop_id` (FK → `app_crops.id`)
- `category_key` (`varchar`, ej: `cal_gt_16`, `mitades`, `rechazadas`, `calibre`, `perdigon`)
- `label` (`varchar`, ej: `"Calibre > 16 mm"`, `"Mitades"`, `"Perdigón"`)
- `is_rejected_bucket` (`boolean`, marca si corresponde al bloque de destrío/rechazadas)
- `sort_order` (`integer`)

#### 3.5. `app_crop_service_concepts` (Servicios de industria / Tarifas de Cliente)
Define qué conceptos comerciales puede configurar un Cliente para ese cultivo.
- `id` (PK)
- `app_crop_id` (FK → `app_crops.id`)
- `concept_key` (`varchar`, ej: `descapotado`, `secado`, `maquila_pct`, `acidity_ranges`)
- `label` (`varchar`, ej: `"Descapotado"`, `"Maquila (%)"`)
- `calc_type` (`enum`: `EUR_PER_KG_DIRTY` | `EUR_PER_KG_CLEAN` | `PERCENTAGE_DISCOUNT` | `RANGE_CLASSIFICATION`)
- `decimals` (`integer`, ej: `3` en descapotado, `2` en maquila)

---

## 4. Cómo Funciona en la Práctica (Flujo de Usuario)

1. **Configuración Global → Cultivos de la App (una sola vez al implantar o añadir cultivo nuevo):**
   - El administrador crea un cultivo operativo (ej. `Olivar Aceite`), lo **vincula al registro oficial** `OLIVAR` (`crop_types`), y selecciona de la lista oficial las 4 o 5 variedades que cultiva (`Picual`, `Arbequina`, `Hojiblanca`) para crear sus `app_crop_varieties`.
   - En las pestañas de ese cultivo configura sus **campos de análisis**, sus **categorías de liquidación** y sus **conceptos de tarifa**.
2. **En Parcelas de Cultivo (`campaigns/editor/crops`):**
   - El técnico solo ve los cultivos y variedades de `app_crops` / `app_crop_varieties` (lista limpia y manejable), pero la parcela queda trazada hasta los códigos oficiales heredados.
3. **En Cuaderno de Campo (`AF 12`):**
   - Al exportar el parte oficial para MAPA/IFAP, el sistema lee automáticamente `crop_types.code`, `eppo_code`, `upov_code` y `crop_varieties.code` desde la FK oficial heredada. **Cero trabajo manual y 100% cumplimiento normativo.**
4. **En Clientes, Tickets y Liquidaciones (`AF 03`, `AF 09`, `AF 10`):**
   - Todo el formulario de Tickets, las columnas específicas, las tarifas de Clientes y el "Precio en detalle" de Liquidaciones se construyen dinámicamente desde `app_crops`. Si mañana entra un cliente con **Pistacho** o **Aguacate**, solo se da de alta su configuración en `app_crops` sin tocar código.

---

## 5. Estrategia de Transición desde el `api_2026` Actual

Actualmente `layer_parcel_crops.variety_id` apunta directamente a `crop_varieties.id`. Para evolucionar sin romper lo que ya funciona:
1. Mantener `crop_types` y `crop_varieties` intactas como **Capa 1 (Oficial)**.
2. Crear las tablas de **Capa 2** (`app_crops`, `app_crop_varieties`, `app_crop_quality_fields`, `app_crop_liquidation_categories`, `app_crop_service_concepts`).
3. Añadir `app_crop_variety_id` (nullable inicialmente) en `layer_parcel_crops` y migrar/enlazar progresivamente, manteniendo la FK oficial para compatibilidad mientras se adapta el editor de campañas y antes de construir `harvest_tickets`.
