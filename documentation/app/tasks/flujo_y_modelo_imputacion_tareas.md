---
description: Borrador de mapa de flujo dinámico y modelo de datos para la imputación de tareas y aplicación de tratamientos (Rol Operario)
---

# Flujo y Modelo de Datos — Imputación de Tareas (`task_logs`)

> [!NOTE]
> Documento de trabajo basado en [`02_rol_operario.md`](../af_deducido/02_rol_operario.md), [`05_flujos_reglas_mensajes.md`](../af_deducido/05_flujos_reglas_mensajes.md), [`database_schema.dbml`](../../contratos/database_schema.dbml) y [`ESTADO_CONTRATOS_Y_FLUJOS.md`](../../contratos/ESTADO_CONTRATOS_Y_FLUJOS.md).
> Los catálogos `task_types` y `tasks` ya existen en `database_schema.dbml`; las tablas transaccionales `task_logs*` son una **propuesta de diseño** pendiente de contrato formal en `documentation/contratos/`.

---

## 1. Flags existentes que gobiernan las variantes

En [`database_schema.dbml`](../../contratos/database_schema.dbml#L619-L716), la definición de una tarea seleccionada determina qué pantallas y campos se solicitan durante la imputación:

- **`task_types`**:
  - `is_harvest`: Recolección en campo.
  - `is_pruning`: Poda.
  - `is_accounting`: Contabilidad.
  - `is_irrigation`: Riego (imputa sobre `layer_parcel_irrigations`).
  - `is_active`: Tipo activo.
- **`tasks`**:
  - **Medios y consumos:** `requires_vehicle`, `requires_implement`, `requires_fuel`.
  - **Tratamiento:** `is_treatment` (despliega el subflujo de *Aplicar tratamiento* `TRA-01`..`TRA-07` desde `TAR-04`).
  - **Organización y externos:** `requires_crew`, `split_by_crews`, `is_external`, `generates_delivery_note`, `next_campaign`.
  - **Imputación espacial:** `is_unproductive`, `split_by_plots`.
  - **Unidades de coste (`CostUnit`):** `cost_units` JSON (`HOUR`, `KG`, `UNIT`, `TREES`, `HECTARE`, `METER`).

---

## 2. Mapa de flujo dinámico (Imputación + Tratamiento)

```mermaid
flowchart TD
    A["1. Contexto diario (TAR-01/02)<br/>campaign_id + work_date + user_id/subject_id"] --> B["2. Selección de tarea (TAR-03)<br/>task_types (categoría) → tasks (subtarea)"]
    B --> C{"¿requires_crew<br/>o split_by_crews?"}
    C -->|Sí| C1["Seleccionar/repartir cuadrilla<br/>(crew_daily)"]
    C -->|No| D
    C1 --> D{"¿requires_vehicle /<br/>implement / fuel?"}
    D -->|Sí| D1["Seleccionar vehículo/apero (project_assets)<br/>+ combustible / % llenado (TAR-05)"]
    D -->|No| E
    D1 --> E{"¿tasks.is_treatment<br/>== true? (TAR-04)"}
    E -->|Sí| E1["Subflujo Aplicar Tratamiento (TRA-01..05)<br/>• Receta (treatment_recipes) opcional<br/>• Nº tanques, último tanque, caldo total<br/>• Productos por cuba + origen (WAREHOUSE/TANK)<br/>• Observaciones"]
    E -->|No| F
    E1 --> F{"¿is_harvest o cost_units<br/>!= solo HOUR?"}
    F -->|Sí| F1["Capturar cantidad producida/medida<br/>(kilos, unidades, árboles, m) (TAR-05)"]
    F -->|No| G
    F1 --> G["3. Tiempos (TAR-06/07)<br/>Horas normales + Horas extra"]
    G --> H{"¿is_unproductive == false<br/>y !is_fillings y !is_treatment?"}
    H -->|Sí| H1["4. Selección en mapa (TAR-08)<br/>1 parcela (layer_parcel_crops o layer_parcel_irrigations)<br/>+ Popup confirmación"]
    H -->|No| I
    H1 --> I["5. Guardado incremental y Envío (TAR-07)<br/>DRAFT → Enviar a validación (PENDING_VALIDATION)"]
```

---

## 3. Propuesta de tablas transaccionales (1 cabecera + 3 satélites)

### 3.1. `task_logs` (Cabecera única de imputación)
Un registro por cada tarea imputada en el parte diario, con campos condicionales según los flags de `tasks`:

| Grupo | Campos propuestos | Notas / FK |
|---|---|---|
| **Identidad y sync** | `id`, `client_uuid`, `row_version` | Idempotencia offline y concurrencia optimista |
| **Contexto** | `campaign_id`, `work_date`, `subject_id`, `contract_id`, `task_id`, `target_campaign_id` | FKs a `campaigns`, `subjects`, `contracts`, `tasks`. `target_campaign_id` si `next_campaign = true` |
| **Cuadrilla y externos** | `crew_daily_id`, `provider_subject_id`, `delivery_note_id` | Nullable; según `requires_crew`, `is_external`, `generates_delivery_note` |
| **Maquinaria y combustible** | `vehicle_asset_id`, `implement_asset_id`, `fuel_tank_id`, `fuel_liters` | FKs a `assets` y `tanks`; según `requires_vehicle`, `requires_implement`, `requires_fuel` |
| **Tiempos y unidades** | `regular_hours`, `extra_hours`, `measured_quantity`, `measured_unit` | `measured_unit` usa enum `CostUnit` (`HOUR`, `KG`, `UNIT`, `TREES`, `HECTARE`, `METER`) |
| **Lote / Prorrateo (`is_fillings`)** | `lot_uuid`, `recorded_at` | Agrupa o marca descargas de remolque con hora del dispositivo; los orígenes (`cuadrilla + parcela + %`) van en `task_log_plots` |
| **Estado y validación** | `status`, `submitted_at`, `validated_by_user_id`, `validated_at`, `notes` | `DRAFT` \| `PENDING_VALIDATION` \| `VALIDATED` \| `REJECTED` |

### 3.2. `task_log_plots` (Reparto espacial 1:N)
Resuelve tanto 0 parcelas (`is_unproductive = true`), como 1 parcela o múltiples parcelas (`split_by_plots = true`, `is_fillings = true` o `TRA-06`/`TRA-07`):

- `id`, `client_uuid`, `task_log_id` (`> task_logs.id`)
- `layer_parcel_crop_id` (`> layer_parcel_crops.id`, nullable)
- `layer_parcel_irrigation_id` (`> layer_parcel_irrigations.id`, nullable)
- `crew_daily_id` (`> crew_daily.id`, nullable — obligatorio en líneas de origen de `is_fillings = true`, sin repetir la pareja `crew_daily_id + layer_parcel_crop_id` en el mismo parte)
- `worked_area_ha` (`decimal(10, 4)`)
- `allocated_percentage` (`decimal(5, 2)` — en `is_fillings`, cada origen usa `{25, 50, 75, 100}` y la suma de líneas del parte es $\le 100\%$; las horas por parcela se derivan multiplicando `task_logs` por este `%`)
- `recorded_at` (`timestamp`, nullable — hora exacta del dispositivo en cada descarga/origen de `is_fillings`)

### 3.3. `task_log_treatments` (Extensión 1:1 opcional)
Solo se crea cuando `tasks.is_treatment = true` (`TAR-04` + `TRA-01`..`TRA-05`):

- `id`, `client_uuid`, `task_log_id` (`> task_logs.id`, unique)
- `treatment_recipe_id` (`> treatment_recipes.id`, nullable)
- `tanks_count` (`integer`)
- `tank_capacity_liters` (`decimal(10, 2)`)
- `last_tank_liters` (`decimal(10, 2)`)
- `total_broth_liters` (`decimal(12, 2)`)
- `observations` (`text`)

### 3.4. `task_log_treatment_products` (Detalle 1:N de productos/agua por cuba)
Enlaza el consumo real del tratamiento con `stock_movements`:

- `id`, `client_uuid`, `task_log_treatment_id` (`> task_log_treatments.id`)
- **Producto (polimórfico igual que `stock_movements`):** `phytosanitary_product_id`, `fertilizer_product_id`, `general_product_id`
- **Origen de stock:** `source_type` (`StockTargetType`: `WAREHOUSE` \| `TANK`), `source_id`
- **Cantidades:** `dose_per_tank` (`decimal(10, 4)`), `total_quantity` (`decimal(12, 4)`), `unit_measure` (`BaseUnit`)

> [!IMPORTANT]
> Al confirmarse/validarse el tratamiento, cada línea de `task_log_treatment_products` (y el consumo de combustible si aplica) debe generar su correspondiente movimiento negativo `OUT_TASK` en `stock_movements` con `origin_type = 'TASK_LOG'` y `origin_id = task_logs.id`.

---

## 4. Reglas operativas y de ciclo de vida (Rol Operario)

1. **Centro de coste = Parcela de cultivo (1:1):** Cada parcela de cultivo (`layer_parcel_crops`) tiene un único `cost_center_name` asociado (no existe un centro de coste con más de una parcela).
2. **Visibilidad, edición y borrado por estado (`TAREAS - 2`):**
   - El operario solo visualiza en su listado diario las tareas en estado **`DRAFT`** (borrador) o **`REJECTED`** (rechazada); las **`VALIDATED`** no se muestran.
   - Una tarea **solo puede ser borrada por quien la introdujo**. El encargado puede rechazarla (pasa a `REJECTED`), pero nunca borrarla.
   - Una vez **`VALIDATED`**, la tarea es **inmutable para el operario** (solo el encargado puede editarla o añadir observaciones).
   - El botón **Enviar para validación** es exclusivo del entorno del operario.
3. **Reglas específicas del flujo `is_fillings` (Porte Remolques a Tolva):**
   - Bucle de orígenes mediante botón **Siguiente origen / Añadir** (`crew_daily_id` + `layer_parcel_crop_id` + `allocated_percentage` + hora del dispositivo) y **Continuar** para pasar a horas; debajo muestra **"Descargas del día:"** (sin campo de kg: el `5000 kg` de Figma era placeholder).
   - No permite repetir la pareja `(cuadrilla + parcela)` en el mismo remolque/lote, y la suma de `allocated_percentage` no puede superar `100%`.
   - `allocated_percentage` se guarda como fuente de verdad (no se guardan kg estimados) para derivar horas y repartir posteriormente los kg reales del Ticket de Báscula.
   - El botón **Seleccionar otra tarea** aparece ya en `TAREAS - 6` (sin pasar por `TAREAS - 8`, ya que cada origen lleva su parcela) y vuelve directo al selector de tareas dando el parte actual por finalizado.
4. **Guardado incremental y diálogo de confirmación:**
   - Cada tarea se intenta guardar de forma independiente **cada vez que se finaliza**, aunque el operario encadene varias con *Seleccionar otra tarea*.
   - Al pulsar **Terminar / Finalizar**, se muestra el diálogo **`"¿ENVIAR DATOS PARA QUE SEAN VALIDADOS?"` (Sí / No)**.
5. **Combustible independiente:** El control de combustible contempla también un contador/repostaje independiente no ligado directamente a una tarea (módulo de **Depósitos** `DEP-02`).
