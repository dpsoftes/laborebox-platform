---
description: Propuesta de arquitectura unificada de imputación de costes operativos (partes de trabajo, cuadrillas, ETT, eventuales y alquiler de activos) hacia el Libro Mayor Analítico (analytical_cost_ledger).
---

# Imputación de Costes Operativos y Conversión a Libro Mayor Analítico

**Fecha:** 2026-11-26  
**Estado:** Borrador de trabajo (previo a actualización de `database_schema.dbml` y generación de tareas ClickUp)  
**Referencias:**
- [`../database_schema.dbml`](../database_schema.dbml)
- [`../laborebox-arquitectura-integracion-movil-crm-v3.md`](../laborebox-arquitectura-integracion-movil-crm-v3.md) (`analytical_cost_ledger`)
- [`../../backend/cuadrillas/clickup_crew_daily_sin_campana.md`](../../backend/cuadrillas/clickup_crew_daily_sin_campana.md)

---

## 1. Principio Rector: Embudo Único vía `task_logs`

Toda la imputación operativa de horas, maquinaria, combustible y consumos en campo debe converger en un **único modelo de parte de trabajo estándar (`task_logs` + `task_log_plots`)**, independientemente de si el trabajador es fijo, eventual o de ETT/externo, y con independencia de si el apunte se realiza directamente como parte individual o desde el diario de cuadrillas (`crew_daily`).

De este modo:
- No se mantiene lógica paralela ni tratamientos especiales para eventuales o ETT en el motor de cálculo económico.
- El motor analítico del CRM (`analytical_cost_ledger`) consume de forma homogénea partes validados (`task_logs`) y movimientos de stock (`stock_movements`).

---

## 2. Fuentes de Imputación de Costes

### 2.1. Parte de trabajo estándar (`task_logs`)
- **Estado actual en `database_schema.dbml`:** Ya cubre el recorrido operativo completo en campo (`task_logs`, `task_log_plots`, `task_log_treatments`, `task_log_treatment_products`): horas normales y extras (`regular_hours`, `extra_hours`), mediciones (`measured_quantity`, `measured_unit`), vehículo (`vehicle_asset_id`), apero (`implement_asset_id`), combustible (`fuel_tank_id`, `fuel_liters`), reparto espacial a parcelas/sectores/cuadrillas y productos consumidos.
- **Uso en costes:** Al validarse definitivamente en el CRM, el parte sirve como origen para calcular y asentar los apuntes en `analytical_cost_ledger` congelando `unit_cost` y `total_cost` en el momento de la validación.

### 2.2. Trabajadores ETT / Externos
- **Definición de tarifas en CRM:**
  - Vinculación del proveedor al proyecto: `project_providers` (`project_id`, `subject_id`).
  - Relación de tareas asignables al proveedor en ese proyecto y precios por vigencia: `project_provider_rates` (`project_provider_id`, `task_id`, `start_date`, `end_date`, `prices` JSON).
  - Contrato del trabajador externo: `contracts` (`contract_type = 'EXTERNAL'`, `relationship_type = 'ETT'`, `provider_subject_id`).
- **Imputación desde el diario de cuadrillas (`crew_daily`):**
  - Al identificar a los trabajadores ETT/externos en el diario de cuadrillas, el sistema debe **generar automáticamente un parte de imputación de horas (`task_logs` + `task_log_plots`) por cada trabajador**, como si fuera un trabajador estándar más.
  - En el `task_logs` generado se informará `subject_id`, `contract_id` y `provider_subject_id` (tomado del contrato `EXTERNAL`, aunque `tasks.is_external` sea `false`), permitiendo cruzar directamente con `project_provider_rates` para obtener su coste/hora en esa tarea y proyecto.

### 2.3. Trabajadores Eventuales
- **Doble vía de captura:** Pueden imputar horas directamente mediante un parte de trabajo (`task_logs`) o mediante el diario de cuadrillas (`crew_daily` / `crew_daily_workers`).
- **Unificación desde el diario de cuadrillas:**
  - Si el apunte de horas se realiza directamente desde el diario de cuadrillas, el sistema **genera automáticamente un parte de imputación de horas estándar (`task_logs` + `task_log_plots`) por cada trabajador eventual**.
  - De este modo recibe exactamente el mismo tratamiento que un trabajador fijo o un trabajador con parte propio, cruzando sus horas con `contract_rates` vigente en `work_date` (`hourly_rate`, `overtime_rate`, pluses).

### 2.4. Alquileres de Vehículos y Maquinaria (Activos de Proveedor)
- **Estado actual en `database_schema.dbml`:**
  - Un activo externo se registra en `assets` con `nature = 'EVENTUAL'` y `subject_id` apuntando al proveedor.
  - Al asignarlo a un proyecto (`project_assets`), se habilitan las tareas que puede realizar mediante `project_asset_tasks` (`project_asset_id`, `task_id`).
- **Propuesta de ajuste para el precio de alquiler:**
  - Al añadir un activo a un proyecto en `project_assets`, poder asignarle su **precio/hora de alquiler** cuando el activo pertenezca a un proveedor (`assets.nature = 'EVENTUAL'`).
  - Campo propuesto en `project_assets`: `hourly_rental_rate decimal(10, 2) NULL` (aplicable a activos `EVENTUAL`; los activos `FIXED` mantienen `NULL` y continúan valorándose mediante `assets.hourly_amortization_rate`).

---

## 3. Matriz Unificada de Conversión a `analytical_cost_ledger`

| Recurso / Concepto | Origen operativo | Tabla de tarifa / valoración | Categoría analítica (`cost_category`) |
| :--- | :--- | :--- | :--- |
| **Mano de obra propia** (`FIXED` / `EVENTUAL`) | `task_logs` (propio o autogenerado desde `crew_daily`) | `contract_rates` vigente en `work_date` (`hourly_rate`, `overtime_rate`, pluses) | `LABOR_OWN` |
| **Mano de obra ETT / externa** (`EXTERNAL`) | `task_logs` (autogenerado desde `crew_daily` o directo) | `project_provider_rates` por `(project_id, provider_subject_id, task_id)` vigente en `work_date` | `LABOR_ETT` |
| **Maquinaria / Vehículo propio** (`FIXED`) | `task_logs.vehicle_asset_id` / `implement_asset_id` | `assets.hourly_amortization_rate` | `MACHINERY_INTERNAL` |
| **Maquinaria / Vehículo alquilado** (`EVENTUAL`) | `task_logs.vehicle_asset_id` / `implement_asset_id` | `project_assets.hourly_rental_rate` *(nuevo campo)* | `MACHINERY_EXTERNAL` |
| **Combustible** | `task_logs.fuel_liters` / `fuel_tank_id` | `tanks.average_unit_cost` (+ `stock_movements` `OUT_TASK`) | `FUEL` |

---

## 4. Cambios Necesarios en `database_schema.dbml` (Resumen)

1. **`project_assets`:** Añadir `hourly_rental_rate decimal(10, 2) NULL` para el precio hora de alquiler cuando `assets.nature = 'EVENTUAL'`.
2. **`task_logs`:**
   - Añadir `crew_daily_id bigint NULL` (FK a `crew_daily.id`) para trazar los partes autogenerados desde un diario de cuadrillas, permitir su regeneración/anulación atómica si se reabre el diario y evitar duplicados por `(crew_daily_id, subject_id)`.
   - Permitir poblar `provider_subject_id` desde `contracts.provider_subject_id` cuando el trabajador tenga contrato `EXTERNAL`, con independencia de `tasks.is_external`.
3. **`analytical_cost_ledger`:** Incorporar oficialmente la tabla definida en [`laborebox-arquitectura-integracion-movil-crm-v3.md`](../laborebox-arquitectura-integracion-movil-crm-v3.md#L157-L178) al esquema maestro `database_schema.dbml`, ampliando `origin_type` con **`'MANUAL'`** (y `origin_id` nullable) para permitir **apuntes manuales** directos desde el CRM (facturas sin parte, regularizaciones, gastos generales).

---

## 5. Decisiones Pendientes antes de Pasar a Contrato Final y ClickUp

1. **Origen de `task_id` y `layer_parcel_crop_id` en `crew_daily`:** Hoy `crew_daily` y `crew_daily_workers` solo registran asistencia y horas, sin tarea ni parcela asignada. Falta definir en qué momento/pantalla se indican la tarea y parcela(s) para que puedan materializarse `task_logs` y `task_log_plots` desde el diario de cuadrillas.
2. **Resolución de `campaign_id`:** Dado que `crew_daily` se desacopló de `campaign_id` (ámbito por proyecto y fecha) y `task_logs.campaign_id` es `NOT NULL`, definir la regla para resolver la campaña al autogenerar el parte desde `crew_daily`.
3. **Mecánica de Pre-carga, Eventuales y Partes fuera de Diario de Cuadrilla:**
   - Al seleccionar `(fecha, cuadrilla, tarea, parcela)` en el Diario de Cuadrillas:
     - **(a) Pre-carga automática:** Aparecen rellenos por defecto los trabajadores de la cuadrilla que ya tengan un parte (`task_logs`) imputado para esa misma `(fecha, tarea, parcela)`.
     - **(b) Adición manual de eventuales:** Los eventuales sin parte previo se pueden añadir en esa misma pantalla (generando su `task_logs`), **bloqueando añadir a un trabajador si ya tiene un parte registrado** por otro sitio.
     - **(c) Trabajadores fuera de la selección:** Un trabajador que pasó lista (`PRESENT` en `crew_daily_workers`) puede haber realizado otra tarea/parcela no incluida en ese diario de cuadrilla; esos partes sueltos no entran en el cómputo de ese diario y debe definirse **cómo y dónde se muestran en el CRM** para validarlos.
     - **(d) Conciliación final:** Conviene contemplar un aviso si alguien pasó lista (`PRESENT`) y al final del día no quedó ni en ningún cierre de cuadrilla ni en ningún `task_logs` propio.
4. **Histórico de tarifas en `project_assets`:** Confirmar si basta con un único `hourly_rental_rate` vigente en `project_assets` (congelando `unit_cost` en `analytical_cost_ledger` al validar) o si se requiere histórico por fechas.

---

## 6. Mapa de Flujos de la App Móvil con Impacto en el Diario Analítico

Revisión de los 18 flujos definidos en [`app/flujos/flujos_trabajo.md`](../../app/flujos/flujos_trabajo.md), [`app/af_deducido/`](../../app/af_deducido) y [`app/tasks/flujo_y_modelo_imputacion_tareas.md`](../../app/tasks/flujo_y_modelo_imputacion_tareas.md) para identificar todos los puntos de captura que afectan al futuro diario analítico:

### 6.1. Imputación de tareas individuales (Flujos 1 y 10)
- **Operario (`Flujo 1`):** Registra horas normales/extra, tareas (`tasks`), vehículo/apero (`project_assets`), combustible (`fuel_liters`), parcelas (`task_log_plots`) y unidad medida (`HOUR`, `KG`, `UNIT`, `TREES`, `HECTARE`, `METER`).
- **Diario del Trabajador (`ENC-TRAJ`, dentro de `Flujo 1`):** El encargado imputa o edita partes en nombre de otro operario (`manager_worker_diary_screen.dart`).
- **Diario del Encargado (`Flujo 10` / `ENC-PRO`):** El encargado imputa sus propias tareas y horas.
- **Portes `is_fillings`:** Bucle de descargas por `(cuadrilla + parcela + %)` en `task_log_plots`. Ese `%` reparte posteriormente las horas del parte y los kg reales del Ticket de Báscula.

### 6.2. Pasar lista y Diario de Cuadrillas (Flujos 7 y 9)
Además de los trabajadores **fijos**, **eventuales** y **ETT/externos** (que convergerán generando un `task_logs` por trabajador), en el diario de cuadrillas existen 3 elementos adicionales con impacto directo en costes:
- **Servicio externo — Vehículos y Maquinaria (`external_service_vehicle_dialog.dart`) + Documentación/Albaranes (`crew_documents_dialog.dart`):** Si se registra maquinaria externa directamente en el diario de cuadrillas (sin parte de tractorista separado), debe contemplarse cómo genera el coste `MACHINERY_EXTERNAL` usando `project_assets.hourly_rental_rate`.
- **Añadir más tareas (`choose_task_dialog.dart`) y Selector de parcela/centro de coste (`parcel_dropdown.dart`):** Modales existentes en el diario de cuadrillas para asignar tarea y parcela a cuadrilla o eventuales.
- **Datos diarios (`diary_data_dialog.dart`):** Captura rendimientos físicos diarios de la cuadrilla (p. ej. unidades o kg recogidos), clave cuando la tarifa aplicable en `project_provider_rates` o `tasks.cost_units` no es `HOUR` sino `KG`/`UNIT`.

### 6.3. Validaciones en App (Flujo 8)
- El encargado puede **modificar horas, tarea, subtarea o parcela** (`Modificar horas trabajador - modal`) antes de validar (`VALIDATED`), rechazar (`REJECTED`), forzar validación o usar *Validar todo*.
- **Impacto analítico:** Requiere distinguir claramente entre la **1.ª validación** (Encargado en App) y la **2.ª validación** (Oficina en CRM) para definir en qué momento exacto se asientan o revierten apuntes en `analytical_cost_ledger`.

### 6.4. Aplicar Tratamiento e Histórico (Flujos 2 y 14)
- Registra **consumos reales de productos** (fitosanitarios, fertilizantes, agua/coadyuvantes) desde `WAREHOUSE` o `TANK` (`task_log_treatment_products` → `stock_movements` `OUT_TASK`), además de mano de obra, maquinaria y combustible del parte, repartidos entre parcelas por `worked_area_ha` / `%`.
- En el histórico (`ENC-TRA-04`), un tratamiento puede **finalizarse, forzarse o reabrirse**, lo que exige definir el comportamiento del apunte analítico ante una reapertura.

### 6.5. Registrar Riego (Flujo 15)
- Captura **sector de riego** (`layer_parcel_irrigations`), **horas/minutos** (normales y extra), velocidad de aplicación y **tratamiento/abonos de riego** (`Añadir tratamiento riego - modal`).
- **Impacto analítico:** El coste se origina sobre el **sector de riego** y debe prorratearse hacia las parcelas de cultivo (`layer_parcel_crops`, centros de coste) mediante `layer_parcel_crop_irrigations` (`overlap_area_ha` / `percentage`).

### 6.6. Depósitos, Almacenes y Repostaje independiente (Flujos 5 y 6)
- **Repostaje independiente (`DEP-02` / `Repostar - modal`):** Operario y encargado pueden registrar un repostaje en depósito **sin estar ligado a una tarea** (`warehouse_add_note_page.dart`). Hay que definir a qué centro de coste, vehículo o proyecto se imputa ese gasto `FUEL` cuando no proviene de un `task_logs`.
- **Entradas de stock / Directo a oficina (`ENC-STO-03` / `ENC-STO-04`):** Entradas con albarán/proveedor que actualizan el coste medio unitario (`average_unit_cost`) con el que se valoran las salidas de productos y combustible.

### 6.7. Flujos sin impacto directo en costes operativos
- **Flujo 3** (`Reportar Incidencia`), **Flujo 4** (`Registrar Muestreo y Pluviómetro`), **Flujo 17** (`Enviar una Receta` — planificación previa, no consumo real) y **Flujo 13** (`Autenticación y Perfil`).

---

## 7. Mapa Mental de Cálculo: Dato de Entrada × Multiplicador → Centro de Coste

Tabla de trazabilidad completa desde cada movimiento operativo (campo numérico de entrada) hasta su multiplicador económico y su imputación a centro de coste (`layer_parcel_crops.id` en `analytical_cost_ledger`):

| # | Fuente de Imputación (y Variante) | Origen del Dato de Entrada (Campo Numérico) | Origen del Importe Multiplicador (Tarifa / Coste Unitario) | Enlace con Centro de Coste (`layer_parcel_crops.id`) y Regla de Reparto |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Mano de Obra Propia — Fijo** *(parte directo `task_logs`)* | `task_logs.regular_hours`<br>`task_logs.extra_hours` | `contract_rates` vigente en `task_logs.work_date`:<br>• `hourly_rate` (hora normal)<br>• `overtime_rate` (hora extra) | `task_log_plots.layer_parcel_crop_id`.<br>**1 parte = 1 parcela única** (excepto riego, tratamientos multi-parcela y portes de remolque a tolva). |
| **2** | **Mano de Obra Propia — Eventual** *(parte `task_logs` o autogenerado desde `crew_daily`)* | `task_logs.regular_hours`<br>`task_logs.extra_hours`<br>*(si viene de `crew_daily_workers`: `actual_hours`, `extra_hours`)* | `contract_rates` vigente en `task_logs.work_date`:<br>• `hourly_rate` (hora normal)<br>• `overtime_rate` (hora extra) | `task_log_plots.layer_parcel_crop_id`.<br>**1 parte = 1 parcela única** (excepto riego, tratamientos multi-parcela y portes de remolque a tolva).<br>*(Pendiente definir origen de tarea/parcela cuando se imputa en `crew_daily`)*. |
| **3** | **Mano de Obra ETT / Externa — Por Hora** *(autogenerado desde `crew_daily` o parte directo)* | `task_logs.regular_hours`<br>`task_logs.extra_hours` | `project_provider_rates` vigente en `work_date` para `(project_id, provider_subject_id, task_id)`:<br>`prices["HOUR"]` *(y tarifa extra si se define en `prices`)* | `task_log_plots.layer_parcel_crop_id` (reparto por `allocated_percentage` / `worked_area_ha`). |
| **4** | **Mano de Obra ETT / Externa — Por Unidad Medida** *(`KG`, `UNIT`, `TREES`, `HECTARE`, `METER`)* | `task_logs.measured_quantity` *(o rendimiento en `diary_data_dialog`)* con `measured_unit` | `project_provider_rates.prices[measured_unit]` vigente en `work_date` para `(project_id, provider_subject_id, task_id)` | `task_log_plots.layer_parcel_crop_id` (reparto por `allocated_percentage` / `worked_area_ha`). |
| **5** | **Vehículo / Maquinaria Propia** *(`assets.nature = 'FIXED'`)* | Horas de uso en `task_logs` durante el periodo (`regular_hours + extra_hours` con `vehicle_asset_id` / `implement_asset_id`) | **Cierre Periódico en CRM** (mensual o a demanda): cuota de amortización (`asset_amortizations`) + seguro (`asset_insurance_policies`) — *ver Nota [5]* | `task_log_plots.layer_parcel_crop_id` (reparto periódico proporcional según regla de cierre definida en CRM — *ver Nota [5]*). |
| **6** | **Vehículo / Maquinaria Alquilada** *(`assets.nature = 'EVENTUAL'`, desde `task_logs`)* | `task_logs.regular_hours + task_logs.extra_hours` *(asociado a `vehicle_asset_id` y/o `implement_asset_id`)* | `project_assets.hourly_rental_rate` *(campo nuevo en `project_assets` para `(project_id, asset_id)`)* — *ver Nota [6 y 7]* | `task_log_plots.layer_parcel_crop_id` del mismo `task_logs` — *ver Nota [6 y 7]*. |
| **7** | **Vehículo / Maquinaria Externa en Cuadrilla** *(modal `external_service_vehicle_dialog` en `crew_daily`)* | Horas efectivas registradas en el modal de servicio externo de cuadrilla | `project_assets.hourly_rental_rate` *(si es activo registrado)* o tarifa pactada en `project_provider_rates` — *ver Nota [6 y 7]* | Parcela(s) asignada(s) a la cuadrilla en esa jornada/tarea — *ver Nota [6 y 7]*. |
| **8** | **Combustible en Parte** *(ligado a tarea)* | `task_logs.fuel_liters` *(con `fuel_tank_id`)* | `tanks.average_unit_cost` (€/L vigente en el depósito `fuel_tank_id`) | `task_log_plots.layer_parcel_crop_id` del mismo `task_logs` (reparto por `allocated_percentage` / `worked_area_ha`). |
| **9** | **Combustible — Repostaje Independiente** *(`DEP-02`, sin tarea)* | `stock_movements.quantity` *(salida `OUT_*` en depósito `tanks`)* | `tanks.average_unit_cost` (€/L del depósito) | **Sin `task_log_plots` directo.** ⚠️ **Riesgo de doble cómputo (parte + repostaje)** — *ver Nota [9]*. |
| **10** | **Productos de Tratamiento — Desde Depósito (`TANK`)** | `task_log_treatment_products.total_quantity` *(en `unit_measure`)* + horas del operario tras tratamiento | `tanks.average_unit_cost` (€/L o €/kg del depósito `source_id`) | `task_log_plots.layer_parcel_crop_id` del `task_logs` padre.<br>Reparto multi-parcela proporcional a **`worked_area_ha`** (`aplicar tratamiento - 6`) — *ver Nota [10]*. |
| **11** | **Productos de Tratamiento — Desde Almacén (`WAREHOUSE`)** | `task_log_treatment_products.total_quantity` *(en `unit_measure`)* + horas del operario tras tratamiento | `warehouse_stocks.average_unit_cost / warehouse_stocks.unit_capacity` *(ajustando conversión de `BaseUnit`, ej. `ML→L`, `G→KG`)* — *ver Nota [11]* | `task_log_plots.layer_parcel_crop_id` del `task_logs` padre.<br>Reparto multi-parcela proporcional a **`worked_area_ha`** — *ver Nota [11]*. |
| **12** | **Riego y Fertirrigación** *(Flujo 15 — `Registro de riego-2`)* | Horas (`nº Horas`, `nº Horas extra`), uno o varios sectores (`m3/h`), velocidad aplicación (`25/50/70/100%/custom`) y `Kilos de abono aplicado (kg)` | • Horas: `contract_rates` / `project_provider_rates`<br>• Abonos/agua: `warehouse_stocks` / `tanks` `average_unit_cost` | **Reparto indirecto multi-sector:** `task_log_plots.layer_parcel_irrigation_id` (uno o varios sectores) → cruza con **`layer_parcel_crop_irrigations`** y multiplica cada apunte por **`layer_parcel_crop_irrigations.percentage / 100`** (precalculado por `overlap_area_ha`) hacia cada `layer_parcel_crop_id` que conforma cada sector. |
| **13** | **Portes a Tolva (`tasks.is_fillings = true`)** | `task_logs.regular_hours` + `extra_hours` + maquinaria + combustible | `contract_rates` + `assets`/`project_assets` + `tanks.average_unit_cost` | Múltiples filas en `task_log_plots` con `(crew_daily_id, layer_parcel_crop_id, allocated_percentage)`. Cada parcela recibe `Coste_Total_Porte * (allocated_percentage / 100)`. |
| **14** | **Tareas Improductivas** *(`tasks.is_unproductive = true`)* | `task_logs.regular_hours` + `extra_hours` *(+ vehículo/combustible si aplica)* | `contract_rates` / `project_provider_rates` / `assets` | **Sin parcela (`task_log_plots` vacío).** Se imputa sin `layer_parcel_crop_id` (o a centro de coste general del `project_id` / `farm_id` en `analytical_cost_ledger`). |
| **15** | **Refacturación Inter-Empresas** *(Tarea `706`: trabajar en otra explotación)* | Sumatorio de costes (MO + maquinaria + combustible) | Suma de los apuntes calculados del parte | Genera apunte de refacturación (`CROSS_PROJECT_RECHARGE`) contra el `destination_project_id` / parcela destino en lugar de la sociedad origen. |

---

## 8. Notas y Análisis Pendientes por Fila

- **Nota [Validación Diaria vs. Cierre Periódico en CRM]:**
  - **Validación Diaria (Apuntes directos):** La app móvil solo captura cantidades y el encargado realiza el cierre previo diario (validando partes y diario de cuadrillas por tarea y centro de coste). Al validarse definitivamente en el CRM, se asientan en `analytical_cost_ledger` los apuntes por dos vías: **(a)** todo lo incluido en un **Diario de Cuadrilla** validado, y **(b)** los **partes sueltos** de operarios que imputaron ese día fuera de cuadrilla.
  - **Cierre Periódico (Mensual o bajo demanda):** En este cierre en CRM se calculan y reparten los costes fijos periódicos que no dependen de un parte diario aislado (amortizaciones y seguros).
- **Nota [5 — Amortización y Seguro de activos propios en Cierre Periódico]:** Tanto la amortización (`asset_amortizations`) como el seguro (`asset_insurance_policies`) de activos propios (`assets.nature = 'FIXED'`) presentan el mismo problema (costes fijos del periodo, no consumo horario exacto). Salen de la validación diaria y se imputan en el **Cierre Periódico en CRM**, quedando pendiente definir la regla exacta de reparto hacia `layer_parcel_crop_id` (p. ej. proporcional a horas trabajadas en el periodo y destino para activos sin uso o `GENERAL`).
- **Nota [6 y 7 — Maquinaria alquilada y externa en cuadrilla]:** Se requiere análisis aparte. Frente a la propuesta inicial del cliente (crear tareas genéricas tipo *"alquiler vehículo"* / *"recogida con vehículo"* en `project_provider_rates`), resulta más coherente asignar las tareas habilitadas (`project_asset_tasks`) y el precio de alquiler directamente sobre el activo en el proyecto (`project_assets.hourly_rental_rate`, o `project_asset_tasks` si variase por tarea), manteniendo limpio el catálogo `tasks` y diferenciando precios por máquina. Falta resolver cómo tratar vehículos externos añadidos al vuelo en `external_service_vehicle_dialog` si no están aún en `assets`.
- **Nota [9 — Riesgo de doble cómputo en repostaje]:** Analizar el flujo de repostaje independiente (`DEP-02`) frente al campo `fuel_liters` en los partes (`task_logs`), ya que existe el **riesgo de contabilizar dos veces el mismo combustible** (una vez al salir del depósito en el repostaje y otra vez al reportar litros en el parte de trabajo).
- **Nota [10 — Tratamientos en Figma `APP` y salto a horas]:** Verificado en Figma `APP` (`aplicar tratamiento - 5 / 6`, `6000:11297` / `6000:11542`): aunque el subtítulo dice *"Seleccionar porcentaje"*, el usuario selecciona múltiples parcelas e introduce **`Nº de hectáreas trabajadas` (`worked_area_ha`)** por cada una (no un `%` manual), por lo que el reparto es proporcional a `worked_area_ha`. Además, tras la ventana de tratamiento el flujo real **salta a la pestaña de horas de trabajo del operario** (`TAREAS - 6 / 7`), unificando horas y tratamiento en un mismo `task_logs`. Queda pendiente definir el selector de **Almacén (`WAREHOUSE`) o Depósito (`TANK`) origen** tanto en tratamientos como en los **kg de abono** de `Registro de riego-2` (`5848:8229`).
- **Nota [11 — Productos de tratamiento desde almacén (`WAREHOUSE`)]:** Se requiere un análisis específico aparte para validar el cálculo del coste unitario desde `warehouse_stocks` (envases, `unit_capacity`, conversiones de `BaseUnit`, lotes y precio medio ponderado).
- **Nota [ETT / Externos agrupados en Diario de Cuadrillas — Posible refactorización de tabla y endpoint]:** Verificado en Figma `APP` (`Diario de cuadrillas - 3`, `4242:1721`): el cliente agrupa los externos por proveedor (`HORAS` + `PERSONAS`, ej. `Randstand: 7h, 30 personas`) sin identificación nominal. Para mantener el embudo único en `task_logs` sin crear N partes genéricos ni perder el nº de personas, se plantea **1 único `task_logs` por bloque de proveedor/tarea** multiplicando `(regular_hours + extra_hours) * workers_count`. Esto implicará una **posible refactorización de la tabla `task_logs`** (añadir `workers_count integer NOT NULL DEFAULT 1` y pasar `subject_id` a `NULLABLE` cuando `provider_subject_id` esté informado en bloque agrupado) **y de los endpoints de `task_logs` / `crew_daily`** (validación condicional de `subject_id` vs. `provider_subject_id + workers_count` y autogeneración desde cierre de cuadrilla).

---

## 9. Preguntas para el Cliente

1. **Combustible — Repostaje en Depósitos (`DEP-02`) vs. Litros en Parte de Trabajo (`task_logs.fuel_liters`):**
   - ¿Cómo va a operar realmente el trabajador en campo: registra los litros al repostar en el depósito (`DEP-02`), los registra dentro del parte de la tarea (`TAREAS - 4`), o ambos?
   - Si ocurren ambos, ¿cómo evitamos el **doble cómputo** del mismo gasoil (una salida por repostaje y otra por parte)?
   - En caso de existir un repostaje independiente sin tarea asociada (p. ej. repostar un vehículo al inicio/fin del día), ¿a qué centro de coste, vehículo o cuenta general debe imputarse ese gasto?

2. **Stock (`WAREHOUSE` y `TANK`) — Valoración en CRM, Origen y Conversiones:**
   - **Contexto verificado (App vs. CRM):** En la App móvil (`ALMACENES - 2..6`, `DEPOSITOS - 1..2`) **no se introducen precios**, solo cantidades, lotes/envases y albaranes (*Directo a oficina*). Los precios viven en el CRM dentro de `delivery_note_items.unit_price` (por envase) y alimentan `average_unit_cost` en `warehouse_stocks` (por envase) y `tanks` (por L/kg).
   - **Desfase temporal al valorar:** Si campo consume un producto cuyo albarán aún no tiene `unit_price` en CRM (`average_unit_cost = 0`), ¿se debe bloquear la validación analítica hasta valorar el albarán, o permitir cálculo provisional y regularizar después?
   - **Almacén/Depósito origen en campo:** En Figma (`aplicar tratamiento` y `Registro de riego-2` para kg de abono) hoy no se selecciona de qué almacén o depósito concreto sale el producto. Si un proyecto tiene varios almacenes/depósitos, ¿lo elige el operario/encargado en la App o se asigna en el CRM al validar?
   - **Conversión envase → unidad base (`WAREHOUSE`):** Confirmar el criterio de valoración cuando el stock se compra por envase (`unit_capacity`, ej. Garrafa 5 L) y se consume en `ML`, `G` o `L` (`average_unit_cost / unit_capacity` + conversión `BaseUnit`), y qué lote (`batch_number`) se descuenta por defecto (FIFO/FEFO o selección manual) si hay varios lotes con distinto coste.

3. **Partes fuera del Diario de Cuadrilla — Validación por Encargado vs. Trabajadores por libre:**
   - Cuando un trabajador imputa un parte propio (`task_logs`) que no pertenece a ningún diario de cuadrillas (`crew_daily`), ¿el **encargado** lo valida previamente en la App (`VALIDAR TAREAS`), o esos trabajadores van **por libre sin encargado** y sus partes pasan directamente a la bandeja de validación del CRM?

---

## 10. Puntos Adicionales Aún Fuera de Definición (Inquietudes Abiertas)

1. **Roce Técnico (Recetas) vs. Campo (Aplicar Tratamiento):**
   - `treatment_recipes` hoy solo soporta 1 producto por fila en `database_schema.dbml`, mientras que la app maneja N componentes por cuba.
   - Una receta puede aplicarse en varios días/tandas o cerrarse/reabrirse (`ENC-TRA-04`): el coste real debe nacer exclusivamente de `task_log_treatments` validados (usando la receta solo para comparativa *teórico vs. real*).
   - Si en campo se aplican parcelas distintas a las prescritas en la receta, manda `task_log_plots` pero debe definirse si el CRM alerta la desviación.
2. **Gastos y facturas directas en CRM (sin parte en App móvil):**
   - Definir si `analytical_cost_ledger` recogerá también gastos que entran directo por factura en CRM (luz/bombeo de riego, canon de agua, reparaciones/talleres, arrendamientos, servicios externos no de campo) o solo costes operativos de campo.
3. **Coste del agua de riego y flujo de `Registro de riego`:**
   - `Registro de riego-2` captura `m3/h` × horas y `Kilos de abono aplicado (kg)`, pero falta definir si los `m3` de agua tienen un coste unitario (`€/m3` o bombeo) a prorratear por `layer_parcel_crop_irrigations`, y si `Registro de riego` materializa un `task_logs` estándar para su validación en CRM.
4. **Reapertura o anulación tras un Cierre Periódico:**
   - Qué ocurre si se anula un parte en CRM o se reabre un tratamiento en la app (`ENC-TRA-04`) sobre un periodo cuyo cierre mensual de amortización y seguros ya fue ejecutado (bloqueo de periodo vs. asiento de regularización).
5. **Cruce `is_fillings` (portes) ↔ Tickets de Báscula (`AF 09` / `AF 10`):**
   - Cómo enlaza el `%` de `task_log_plots` con los kilos reales del Ticket de Báscula cuando existan costes variables ligados a `KG` (p. ej. tarifas ETT por kilo recolectado).
6. **Validación en CRM de partes sueltos y conciliación de asistencia:**
   - Definir la pantalla/bandeja en CRM para cerrar partes `task_logs` fuera de `crew_daily`, y el aviso cuando un trabajador pasó lista (`PRESENT`) pero no quedó imputado ni en cuadrilla ni en parte propio.

---

## 11. Hallazgos en `crm/af/` e `historico_2024_2025/`

Revisión cruzada con [`crm/af/00_index.md`](../../crm/af/00_index.md) y [`app/historico_2024_2025/`](../../app/historico_2024_2025):

- **Apuntes manuales en Diario Analítico:** Aunque `crm/af/01_introduccion_acceso.md` cita `PyG` y `Analítica` en el menú lateral y `12_pyg_configuracion_global.md` define el **Módulo PYG** (con *drill-down* a factura, ticket o parte de horas), **no existe pantalla ni flujo definido para apuntes manuales en el Diario Analítico**. Se incorpora como requisito nuevo en `analytical_cost_ledger` (`origin_type = 'MANUAL'`).
- **Facturas, Incidencias con coste y Gastos Generales (`crm/af/`):** `11_facturas_incidencias_admin.md` contempla facturas a proveedores e **incidencias con coste asociado** vinculables a Analítica PyG / centros de coste / campañas, y `12_pyg_configuracion_global.md` incluye **gastos generales prorrateados**.
- **Depósitos de Agua y Ajustes (`crm/af/07_almacenes_depositos.md`):** Contempla depósitos de **Agua** (junto a Gasoil/Fertilizantes), consumo vinculable automáticamente a tareas (riego, fitosanitario, abono en riego) y **ajustes manuales** validados por administrador.
- **Repostaje con foto obligatoria (`historico_2024_2025/propuesta_anterior/05_almacenes_depositos_stock.md`):** En la propuesta anterior (V6), **Repostar** (`DEP-02`) exigía `vehículo + litros + foto del contador` para control físico del depósito, reforzando la necesidad de aclarar con el cliente cómo convive con `task_logs.fuel_liters` para evitar doble cómputo.
- **Maquinaria externa en Cuadrillas (`historico_2024_2025/propuesta_anterior/02_pasar_lista_y_cuadrillas.md`):** Contemplaba asociar un trabajador externo a la máquina alquilada, indicar si estaba incluido en el albarán del servicio y **si el combustible salía del almacén interno**.
