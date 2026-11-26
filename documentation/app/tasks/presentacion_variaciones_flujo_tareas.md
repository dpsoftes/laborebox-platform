---
description: Presentación visual paso a paso de todas las variaciones del flujo de imputación de tareas (Rol Operario) con capturas reales de Figma APP
---

# Presentación de Variaciones — Flujo de Imputación de Tareas (Operario)

Este documento recorre **pantalla a pantalla** todas las rutas posibles dentro del flujo de imputación de tareas del rol **Operario**, combinando las pantallas de **Imputar Tareas Propias** y **Aplicar Tratamiento** extraídas de la página `APP` de Figma, y conectando cada paso con los flags de `task_types` / `tasks` y el modelo propuesto (`task_logs*`) en [`flujo_y_modelo_imputacion_tareas.md`](./flujo_y_modelo_imputacion_tareas.md).

---

## 1. Matriz de rutas y variaciones (por combinación de booleanos de `tasks`)

| Variante | Ejemplo de tarea | Combinación exacta de booleanos (`tasks`) | Pantallas que recorre | Tablas que rellena |
| :--- | :--- | :--- | :--- | :--- |
| **A. Labor mecanizada con V/A** | `102. Maq. Vibro/Bugy/Pluma` | `(requires_vehicle \|\| requires_implement \|\| requires_fuel) = true`, `is_treatment = false`, `is_fillings = false`, `is_unproductive = false` | `01` → `02` → `03` → `04` → `06` → `07` → `08` → `09` | `task_logs` + `task_log_plots` |
| **B. Porte / Llenado (`is_fillings`)** | `104. Carga de remolques` | `is_fillings = true`, `requires_crew = true`, `is_treatment = false`, `is_unproductive = false` *(si además marca V/A = `true`, pasa por `04` antes de `04b`)* | `01` → `02` → `03` → (`04`) → `04b` → `06` → `07` → `09` | `task_logs` + `task_log_plots` (`crew_daily_id`, `allocated_percentage`) |
| **C. Aplicación de tratamiento** | `501`–`503`, `504-B`, `505` | `is_treatment = true`, `is_fillings = false`, `is_unproductive = false` | `01` → `02` → `03b` → `03c` → `11` → `14` → `12` → `13` → `15` | `task_logs` + `task_log_treatments` + `task_log_treatment_products` + `task_log_plots` + `stock_movements` |
| **D. Labor manual productiva** | `101`, `201`, `202` | `requires_vehicle = false`, `requires_implement = false`, `requires_fuel = false`, `is_treatment = false`, `is_fillings = false`, `is_unproductive = false` | `01` → `02` → `03` → `06` → `07` → `08` → `09` | `task_logs` + `task_log_plots` |
| **E. Tarea improductiva (sin parcela)** | `701`, `703`–`717`, `797` *(y `702` si `requires_* = true`)* | `is_unproductive = true`, `is_treatment = false`, `is_fillings = false` *(si `requires_vehicle \|\| requires_implement`, ej. `702`, muestra `04` antes de `06`)* | `01` → `02` → `03` → (`04`) → `06` → `07` → `09` | `task_logs` *(0 filas en `task_log_plots`)* |
| **F. Fallo de envío / Reintento** | Cualquier variante al pulsar *Enviar para validación* | Error de red / validación backend | `02` → `10` (*Cerrar* / *Volver a enviar*) | Mantiene `task_logs.status = DRAFT` en Outbox |

---

## 2. Tronco común de entrada (todas las variantes)

### Paso 1 — Calendario mensual (`TAREAS - 1`)
El operario entra en **Tarea**, visualiza sus días imputados por estado de color y el total mensual (`80 horas`), y selecciona el día a imputar (`Lunes 17, Ag.`).

<img src="./capturas/01_tareas_calendario.png" width="240" alt="TAREAS - 1 Calendario" />

### Paso 2 — Listado diario de tareas (`TAREAS - 2`)
Muestra el total acumulado del día (`5H30M`) y las tareas ya registradas con opción de editar o eliminar. Desde aquí pulsa **Añadir nueva tarea** para iniciar cualquiera de las variantes, o **Enviar para validación** cuando termine su jornada.

<img src="./capturas/02_tareas_listado_dia.png" width="240" alt="TAREAS - 2 Listado diario" />

### Paso 3 — Selección de categoría y subtarea (`TAREAS - 3`)
El operario selecciona primero el **Tipo de tarea** (`task_types`: *1. Recolección*, *2. Poda y desvareto*, *3. Labores de suelo*, *4. Platación y Rep.*, *5. Aplicación de Fito y Ferti*, *6. Riego*, *7. Varios*) y debajo la **Subtarea** (`tasks`). **A partir de esta selección se bifurca el flujo.**

<img src="./capturas/03_tareas_tipo.png" width="240" alt="TAREAS - 3 Selección tipo y subtarea" />

---

## 3. Recorridos completos por variante

### Variante A — Labor mecanizada con vehículo, apero y combustible
**Ejemplo:** `1. Recolección` → `102. Maq. Vibro/Bugy/Pluma`
**Combinación de booleanos:** `(requires_vehicle || requires_implement || requires_fuel) = true` · `is_treatment = false` · `is_fillings = false` · `is_unproductive = false` · `generates_delivery_note = false`.

1. **Datos de maquinaria (`TAREAS - 4`):** Selecciona `Nº Apero`, `Nº Vehiculo` y registra `Combustible (Litros gasoil)` (`27`). Pulsa **Continuar**.
2. **Añadir horas (`TAREAS - 6`):** Indica horas y minutos normales de trabajo. Puede pulsar **Añadir horas extra** o **Terminar** / **Seleccionar otra tarea**.
3. **Añadir horas extra (`TAREAS - 7`):** Muestra el resumen acumulado (`1H30M`) y permite sumar horas/minutos extra antes de pulsar **Terminar**.
4. **Selección de parcela o centro de coste (`TAREAS - 8`):** Selecciona sobre el mapa satélite la parcela trabajada.

| 1. Maquinaria (`TAREAS - 4`) | 2. Horas (`TAREAS - 6`) | 3. Horas extra (`TAREAS - 7`) | 4. Parcela en mapa (`TAREAS - 8`) |
| :---: | :---: | :---: | :---: |
| <img src="./capturas/04_tareas_apero_maquinaria.png" width="200" /> | <img src="./capturas/06_tareas_horas.png" width="200" /> | <img src="./capturas/07_tareas_parcela_mapa.png" width="200" /> | <img src="./capturas/08_tareas_resumen.png" width="200" /> |

> **Persistencia en BD:** Crea 1 fila en `task_logs` (`vehicle_asset_id`, `implement_asset_id`, `fuel_liters`, `regular_hours`, `extra_hours`) + 1 fila en `task_log_plots` (`layer_parcel_crop_id`).

---

### Variante B — Transporte / Porte a tolva con cuadrilla y % de llenado
**Ejemplo:** `1. Recolección` → `104. Carga de remolques recolección`
**Combinación de booleanos:** `is_fillings = true` · `requires_crew = true` · `is_treatment = false` · `is_unproductive = false` *(si además `requires_vehicle/implement/fuel = true`, pasa por `TAREAS - 4` antes del bucle)*.

1. **Registro operativo específico (`TAREAS - alternativa` / `RefillingTab`):** En lugar de pedir apero/combustible tras `TAREAS - 4`, abre un bucle de inserción con **Siguiente origen / Añadir** que registra cada fracción del remolque bajo **"Descargas del día:"**:
   - `Cuadrilla de la que viene` (`crew_daily_id`)
   - `Parcela` (`layer_parcel_crop_id` — centro de coste 1:1, sin repetir la pareja cuadrilla+parcela)
   - `Porcentaje de llenado`: **`25%`, `50%`, `75%` y `100%`** con suma máxima de `100%` por parte *(nota: el `5000 kg` y `70%` de la captura son solo texto de maqueta de Figma; la app no guarda kg en este paso)*.
   - **Hora exacta del teléfono** en el momento de la inserción. Pulsando **Continuar** pasa a horas.
2. **Horas y cierre (`TAREAS - 6` → `TAREAS - 7`):** Como la parcela ya se informó en cada origen, el botón **Seleccionar otra tarea** aparece aquí directamente (sin pasar por `TAREAS - 8`) y devuelve al selector de tareas.

| 1. Porte y llenado (`TAREAS - alternativa`) | 2. Horas (`TAREAS - 6`) | 3. Horas extra / Fin (`TAREAS - 7`) |
| :---: | :---: | :---: |
| <img src="./capturas/04b_tareas_alternativa.png" width="220" /> | <img src="./capturas/06_tareas_horas.png" width="220" /> | <img src="./capturas/07_tareas_parcela_mapa.png" width="220" /> |

> **Persistencia en BD:** Crea 1 fila en `task_logs` (`regular_hours`, `extra_hours`, `recorded_at`) + 1..N filas en `task_log_plots` (`crew_daily_id`, `layer_parcel_crop_id`, `allocated_percentage` cuya suma es $\le 100\%$). Los kilos reales llegan posteriormente vía Ticket de Báscula y se reparten con ese `%`.

---

### Variante C — Aplicación de tratamiento (Fito / Ferti)
**Ejemplo:** `5. Aplicación de Fito y Ferti` → `Tratamiento 1` (`501`–`503`, `504-B`, `505`)
**Combinación de booleanos:** `is_treatment = true` · `is_fillings = false` · `is_unproductive = false`.

1. **Selección de categoría Tratamiento (`TAREAS - 3 - 2`):** Al pulsar *5. Aplicación de Fito y Ferti*, se resalta la categoría con aviso.
2. **Despliegue de tratamientos asignados (`TAREAS - 3 - 3`):** Se despliega la lista (`Tratamiento 1`..`Tratamiento 4`) y el botón **Aplicar tratamiento**, que lanza el subflujo embebido.
3. **Vehículo, apero y resumen de cuba (`aplicar tratamiento - 1`):** Selecciona `Apero` y `Vehículo`, revisa `Resumen por cuba` (`Caldo total: 800.000 litros`, `Número de tanques: 13`, `Cantidad del último tanque: 204.000`) y `Productos por cuba` (`Metano 300 ml`, etc.). Pulsa **Continuar**.
4. **Tanques utilizados y observaciones (`aplicar tratamiento - 7`):** Indica `Nº de tanques utilizados` (`3`), revisa el `Resumen de productos utilizados` (`Sulfatos (L): 1,3`, `Agua (L): 0,5`) y añade `Observaciones`. Pulsa **Continuar**.
5. **Selección de parcelas en mapa (`aplicar tratamiento - 5`):** Selecciona una o varias parcelas/centros de coste en el mapa satélite y pulsa **Enviar**.
6. **Hectáreas trabajadas por parcela (`aplicar tratamiento - 6`):** Confirma las parcelas seleccionadas (`Parcela A: 17 ha totales`, `Parcela B: 8 ha totales`), introduce `Nº de hectáreas trabajadas` por cada una y pulsa **Finalizar**.
7. **Confirmación (`registro correcto - modal`):** Muestra *"El registro ha sido completado correctamente"* con botón **Volver a inicio**.

| 1. Categoría (`3-2`) | 2. Selector (`3-3`) | 3. Cuba (`tratamiento - 1`) | 4. Tanques (`tratamiento - 7`) |
| :---: | :---: | :---: | :---: |
| <img src="./capturas/03b_tareas_subtipo.png" width="180" /> | <img src="./capturas/03c_tareas_tratamiento_selector.png" width="180" /> | <img src="./capturas/11_tratamiento_paso1.png" width="180" /> | <img src="./capturas/14_tratamiento_paso4.png" width="180" /> |

| 5. Parcelas en mapa (`tratamiento - 5`) | 6. Hectáreas (`tratamiento - 6`) | 7. Registro OK (`modal`) |
| :---: | :---: | :---: |
| <img src="./capturas/12_tratamiento_paso2.png" width="200" /> | <img src="./capturas/13_tratamiento_paso3.png" width="200" /> | <img src="./capturas/15_tratamiento_registro_ok.png" width="200" /> |

> **Persistencia en BD:** Crea `task_logs` + `task_log_treatments` (`treatment_recipe_id`, `tanks_count`, `total_broth_liters`, `observations`) + `task_log_treatment_products` (que al confirmar generan salidas `OUT_TASK` en `stock_movements`) + N filas en `task_log_plots` con `worked_area_ha`.

---

### Variante D — Labor manual productiva (sin maquinaria ni tratamiento)
**Ejemplo:** `2. Poda y desvareto` o `1. Recolección` → `101. Recolección cuadrilla`
**Combinación de booleanos:** `requires_vehicle = false` · `requires_implement = false` · `requires_fuel = false` · `is_treatment = false` · `is_fillings = false` · `is_unproductive = false` · `generates_delivery_note = false`.

1. **Entrada (`TAREAS - 1` → `TAREAS - 2` → `TAREAS - 3`):** Selecciona el día, pulsa **Añadir nueva tarea** y elige categoría y subtarea manual. **Salta** las pantallas de maquinaria (`TAREAS - 4`) y tratamiento.
2. **Horas y horas extra (`TAREAS - 6` → `TAREAS - 7`):** Introduce las horas normales y extra.
3. **Selección de parcela (`TAREAS - 8`):** Al final, selecciona en el mapa la(s) parcela(s) trabajada(s) (si `split_by_plots = true`, permite repartir entre varias parcelas) y confirma.
4. **Envío a validación (`RESUMEN - 9`):** Envía el parte diario para validación.

| 1. Calendario (`01`) | 2. Listado (`02`) | 3. Tipo/Subtarea (`03`) | 4. Horas (`06`) |
| :---: | :---: | :---: | :---: |
| <img src="./capturas/01_tareas_calendario.png" width="180" /> | <img src="./capturas/02_tareas_listado_dia.png" width="180" /> | <img src="./capturas/03_tareas_tipo.png" width="180" /> | <img src="./capturas/06_tareas_horas.png" width="180" /> |

| 5. Horas extra (`07`) | 6. Parcela en mapa (`08`) | 7. Envío OK (`09`) |
| :---: | :---: | :---: |
| <img src="./capturas/07_tareas_parcela_mapa.png" width="200" /> | <img src="./capturas/08_tareas_resumen.png" width="200" /> | <img src="./capturas/09_tareas_envio_ok.png" width="200" /> |

> **Persistencia en BD:** Crea 1 fila en `task_logs` (con los campos de maquinaria a `null`) + 1 o N filas en `task_log_plots`.

---

### Variante E — Tarea improductiva (sin parcela productiva)
**Ejemplo:** `7. Varios` *(ej. `701`, `704`, `715`, `797`, o `702. Limpieza máquinas/aperos y vehículos`)*
**Combinación de booleanos:** `is_unproductive = true` · `is_treatment = false` · `is_fillings = false` *(si además `(requires_vehicle || requires_implement || requires_fuel) = true`, como en `702`, muestra `TAREAS - 4` antes de `TAREAS - 6` y solo salta `TAREAS - 8`)*.

1. **Entrada (`TAREAS - 1` → `TAREAS - 2` → `TAREAS - 3`):** Selecciona el día, pulsa **Añadir nueva tarea** y elige una tarea marcada como improductiva. **Salta** maquinaria (`TAREAS - 4`), tratamiento y selección de parcela en mapa (`TAREAS - 8`).
2. **Horas y horas extra (`TAREAS - 6` → `TAREAS - 7`):** Introduce únicamente las horas normales y extra, y pulsa **Terminar**.
3. **Envío a validación (`RESUMEN - 9`):** Envía el parte diario para validación.

| 1. Calendario (`01`) | 2. Listado (`02`) | 3. Tipo/Subtarea (`03`) | 4. Horas (`06`) | 5. Horas extra (`07`) | 6. Envío OK (`09`) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| <img src="./capturas/01_tareas_calendario.png" width="150" /> | <img src="./capturas/02_tareas_listado_dia.png" width="150" /> | <img src="./capturas/03_tareas_tipo.png" width="150" /> | <img src="./capturas/06_tareas_horas.png" width="150" /> | <img src="./capturas/07_tareas_parcela_mapa.png" width="150" /> | <img src="./capturas/09_tareas_envio_ok.png" width="150" /> |

> **Persistencia en BD:** Crea 1 fila en `task_logs` con `0` filas en `task_log_plots`.

---

### Variante F — Fallo en envío y reintento
**Ejemplo:** Cualquier variante (A–E) en la que falla la comunicación o validación al pulsar **Enviar para validación** desde `TAREAS - 2`.

1. **Listado diario (`TAREAS - 2`):** El operario pulsa **Enviar para validación**.
2. **Error de envío (`RESUMEN - 10`):** La app muestra *"HA HABIDO UN FALLO EN EL ENVIO"* con las opciones **Cerrar** (mantiene el registro en local/Outbox) o **Volver a enviar**.
3. **Reintento exitoso (`RESUMEN - 9`):** Al restablecerse la conexión o corregirse el dato y pulsar **Volver a enviar**, muestra la confirmación *"¡GRACIAS PEDRO!"*.

| 1. Envío desde listado (`02`) | 2. Fallo en envío (`10`) | 3. Reintento OK (`09`) |
| :---: | :---: | :---: |
| <img src="./capturas/02_tareas_listado_dia.png" width="220" /> | <img src="./capturas/10_tareas_envio_error.png" width="220" /> | <img src="./capturas/09_tareas_envio_ok.png" width="220" /> |

> **Persistencia en BD:** Mientras falla el envío, los registros permanecen en SQLite local (`status = DRAFT`) y en `SyncOutboxTable` hasta completarse la sincronización.

---

## 4. Cierre común: envío a validación y gestión de errores

Al volver al listado diario (`TAREAS - 2`) y pulsar **Enviar para validación**, todas las tareas del día pasan de `DRAFT` a `PENDING_VALIDATION`:

- **Éxito (`RESUMEN DE TAREAS REPORTADAS - 2- 9`):** Confirma el envío con resumen de tareas reportadas y botón **Volver al inicio**.
- **Fallo (`RESUMEN DE TAREAS REPORTADAS - 3 - 10`):** Avisa del error y ofrece **Cerrar** o **Volver a enviar** (las tareas permanecen persistidas localmente en SQLite/Outbox hasta que la sincronización se complete).

| Envío correcto (`RESUMEN - 9`) | Fallo en envío (`RESUMEN - 10`) |
| :---: | :---: |
| <img src="./capturas/09_tareas_envio_ok.png" width="240" /> | <img src="./capturas/10_tareas_envio_error.png" width="240" /> |

---

## 5. Flujos detectados en catálogo sin pantalla definida todavía

Al cruzar la matriz de booleanos con el catálogo real de [`analisis_configuraciones_tareas_y_esquema.md`](./analisis_configuraciones_tareas_y_esquema.md), quedan **2 casos no contemplados** en las pantallas actuales de Figma:

1. **`706. IR A OTRA EXPLOTACIÓN` (y `G10. Ir a otra explotación`):**
   - Implica traspasar la imputación de la tarea a **otro proyecto / finca / parcela** diferente al del usuario (con observaciones / albarán interno). Hoy no hay un flag o pantalla específica en el flujo de tareas para seleccionar el proyecto destino.
2. **`801. PORTE CAMIÓN A FÁBRICA/INDUSTRIA` (`generates_delivery_note = true`):**
   - El catálogo prevé una pantalla complementaria (*"Pantalla foto tickets"*), ligada a tickets de cosecha/venta a industria. No existe pantalla definida en Figma para este paso dentro del flujo de imputación de tareas; queda pendiente de estudio aparte junto al módulo de Tickets.
