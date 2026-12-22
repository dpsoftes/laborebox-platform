---
description: Flujo funcional y operativo completo paso a paso para el cierre de un diario de cuadrilla en agrogenil-app y su posterior validación económica en laborebox-crm.
---
# Flujo Completo — Cierre de Diario de Cuadrilla

Documento guía paso a paso del proceso completo de cierre de un **Diario de Cuadrilla**, desde la selección del día y cuadrilla en la aplicación móvil (`agrogenil-app`) hasta su validación económica en el CRM (`laborebox-crm`).

**Fuentes de referencia:**

- Reglas de negocio y conceptos (`C-01`–`C-13`): [00_indice_conceptos.md](../../crm/reuniones/10-12-2026_analisis/00_indice_conceptos.md)
- Estudio de tareas y esquemas (`task_logs`, `is_fillings`, `project_asset_tasks`): [00_indice_estudio_tareas.md](../tasks/00_indice_estudio_tareas.md)
- Capturas Figma de referencia: [encargado_09_diario_cuadrilla_seleccion.png](../af_deducido/capturas/encargado_09_diario_cuadrilla_seleccion.png) · [encargado_10_diario_cuadrilla_detalle.png](../af_deducido/capturas/encargado_10_diario_cuadrilla_detalle.png) · [encargado_11_diario_cuadrilla_servicios.png](../af_deducido/capturas/encargado_11_diario_cuadrilla_servicios.png)

> [!NOTE]
> **Estado real actual en `agrogenil-app`:**
> Hoy solo está implementado el **Pase de Lista (`OPEN`)** en `crew_component.dart` y `crews_diary_cubit.dart`. En el menú `RollCallCrewDiaryMainComponent`, el botón **Diario de cuadrillas** está sin acción (`() {}`), y `CrewCalendarComponent` y `CrewsDiaryCrewsListComponent` actúan como *stubs* que devuelven el menú principal. Todo el flujo de cierre descrito aquí (`OPEN → CLOSED`) está pendiente de implementación.

---

## 1. Visión General (End-to-End)

```mermaid
flowchart TD
    P0["Precondición Oficina (CRM)<br/>Cuadrillas, tareas PRL, contratos Personal<br/>Proveedor → Activo (alta previa) → Tarea + Tarifa"] --> P1["Mañana en Campo: Pasar Lista (OPEN)<br/>Eventuales cuadrilla + ETT + conductores externos (PRL)<br/>(Fijos opcional; eventuales sueltos por Diario Trabajador)"]
    P1 --> S0["Paso 0: Menú Diario de Cuadrillas<br/>Botón 'Diario de cuadrillas'"]
    S0 --> S1["Paso 1: Selección de Día<br/>Calendario mensual con estado por color"]
    S1 --> S2["Paso 2: Selección de Cuadrilla<br/>Cuadrillas activas ese día (código, personas, estado)"]
    S2 --> S3["Paso 3: Pantalla Diario de Cuadrilla<br/>• Parcela + Añadir parcela<br/>• Tarea global PRL<br/>• Eventuales (horas/tarea individual)<br/>• Serv. Externo Personas (ETT)<br/>• Serv. Externo Veh. y Maq. (Proveedor → Activo → Tarea → Horas → Gasoil)<br/>• Datos diarios (Árboles/Plantas)"]
    S3 --> S4["Paso 4: Guardar / Enviar bloque (DRAFT → PENDING_VALIDATION)<br/>Cierre operativo por bloque sin euros ni kilos<br/>Outbox offline FIFO (UPLOAD_FILE → UPSERT_CREW_BATCH)"]
    S4 --> S5["Paso 5: Validación Económica por Bloque en CRM (VALIDATED | REJECTED)<br/>Si REJECTED: vuelve abierto al móvil para editar/borrar<br/>Bloqueos: albarán sin precio (PMP) / alta rápida sin contrato"]
```

---

## 2. Precondiciones antes de abrir el Diario

### 2.1. Configuración previa en Oficina ("precocinado", `[C-09]`, `[C-11]`)

Para que el encargado en campo no tenga sobrecarga operativa, el CRM debe tener configurado previamente:

- **Cuadrillas (`crews`)** activas del proyecto y su **Manijero / Encargado**.
- **Catálogo de tareas (`tasks`)** habilitadas en el proyecto: únicamente son seleccionables en el Diario de Cuadrilla las tareas marcadas con el check de cuadrilla (`requires_crew = true`), que por normativa PRL no incluyen vehículo ni apero (`requires_vehicle = false`, `requires_implement = false`).
- **Contratos y costes en Personal** para los trabajadores habituales.
- **Maquinaria de Servicios Externos / Alquiler:** cada proveedor debe tener dados de alta sus **activos/vehículos** previamente en oficina (**no existe alta rápida de máquina externa en campo**; si falta, el encargado debe avisar o esperar a que oficina la registre), con su **tarea** (`project_asset_tasks`) y **tarifa** (`€/h`, `€/ha` o `€/kg`). En el alta de activo en el CRM, si se trata de maquinaria de alquiler/externa, debe poder seleccionarse un **sujeto de tipo empleado asignado a ese activo**; este sujeto **no es personal ETT**, sino un **externo vinculado al activo** que también debe pasar lista en campo (control/PRL, sin generar coste personal adicional).

### 2.2. Pase de Lista matinal (`status = OPEN`, `[C-03]`, `[C-05]`, `[C-11]`)

- El pase de lista es **por proyecto y fecha** (`crew_daily` sin `campaign_id`).
- **Quién entra:** eventuales en cuadrilla, personal ETT y conductores de maquinaria externa (solo por control de presencia/PRL; sus horas personales no imputan coste).
- **Fijos y eventuales individuales:**
  - **Fijos y fijos discontinuos (`FIXED`):** pasar lista es **opcional** (no está prohibido); en todo caso, imputan su jornada en su propia app (*Diario de Trabajador*) y el encargado los valida aparte en *Validaciones*.
  - **Eventuales individuales fuera de cuadrilla / sin app:** no pasan lista de cuadrilla; el encargado les crea y valida su parte en *Diario de Trabajador*.
- En fincas grandes, el pase de lista matinal puede hacerlo un **encargado limitado**, quedando disponible para que el **encargado principal** cierre la jornada al final del día.
- Si se da de alta un trabajador mediante **alta rápida en campo** (`PENDING_VALIDATION`), puede incluirse en la cuadrilla y cerrarse operativamente el día en la app.

---

## 3. Recorrido Paso a Paso en la App Móvil (`OPEN → CLOSED`)

### Paso 0 — Acceso desde el Menú (`RollCallCrewDiaryMainComponent`)

El encargado entra en **Diario de cuadrillas** y dispone de dos accesos:

1. **Pasar lista** (operativo actualmente).
2. **Diario de cuadrillas** (acceso al flujo de cierre de jornada).

---

### Paso 1 — Selección de Día (`CrewCalendarComponent`)

*Referencia visual: `Diario de cuadrillas - 2` en [encargado_09_diario_cuadrilla_seleccion.png](../af_deducido/capturas/encargado_09_diario_cuadrilla_seleccion.png).*

- Muestra el calendario mensual con el mes/año seleccionable y un indicador visual por colores según el estado agregado de las cuadrillas de ese día:
  - **Verde:** todas las cuadrillas del día cerradas/validadas.
  - **Naranja / Amarillo:** cierre parcial o pendiente de completar.
  - **Rojo:** jornadas abiertas sin cerrar.
- Al pulsar un día, el encargado avanza a la selección de cuadrilla para esa fecha.

---

### Paso 2 — Selección de Cuadrilla (`CrewsDiaryCrewsListComponent`)

*Referencia visual: `Diario de cuadrillas - 1` en [encargado_09_diario_cuadrilla_seleccion.png](../af_deducido/capturas/encargado_09_diario_cuadrilla_seleccion.png).*

- Lista las cuadrillas que tienen pase de lista (`crew_daily`) en la fecha seleccionada, mostrando:
  - Nombre de la cuadrilla.
  - Código (`CUA-XX` / `CUxxxxx`).
  - Número de personas que pasaron lista.
  - Estado de completitud calculado al vuelo:
    - **Rojo (`Sin bloques`):** `0` bloques creados.
    - **Naranja / Amarillo (`Parcial / Rechazado`):** `>= 1` bloque creado, pero quedan eventuales/ETT con horas pendientes o algún bloque en `REJECTED` / `DRAFT`.
    - **Verde `✓` (`Completo`):** todas las horas asignadas y bloques enviados (`PENDING_VALIDATION` o `VALIDATED`).
- **Modelo de Bloques de Cierre (`closure_batch_uuid`) y Partes (`task_logs`):**
  - `crew_daily` (`1` por cuadrilla y fecha) representa únicamente el **Pase de Lista** (quién asistió y su jornada esperada).
  - **El encargado cierra/envía bloques, no días; el CRM valida o rechaza bloques, no días.** Cada envío del Diario de Cuadrilla crea o actualiza un **bloque** (`TaskLogStatus`: `DRAFT`, `PENDING_VALIDATION`, `REJECTED`, `VALIDATED`) que agrupa todos los **partes de trabajo (`task_logs`)** generados contra un centro de coste (sin límite de partes por eventual o ETT —pueden tener `2` o `500` partes— y sin restricción de 1 solo bloque por parcela).
  - **En el Diario de Cuadrilla no existen horas extra** (solo `regular_hours`).
- **Cálculo al vuelo de horas pendientes (Eventuales + ETT, sin persistir):**
  - Excluyendo a los conductores externos vinculados a maquinaria (cuyo coste va por máquina), se calcula al vuelo mediante consulta agregada sobre `crew_daily_workers` y `task_logs` filtrados por `crew_daily_id` (`SUM(regular_hours)`), contemplando `EVENTUAL` y `ETT` (y si algún `FIXED` pasó lista, cruzando también sus `task_logs` del día):
    - **Por eventual:** `horas_pendientes = max(0, standard_hours - horas_asignadas)`.
    - **Por proveedor ETT:** `horas_ett_pendientes = max(0, bolsa_ett - horas_ett_asignadas)`, donde `bolsa_ett` es la suma de `standard_hours` de los asistentes de ese proveedor ETT en `crew_daily_workers`.
- **Navegación al pulsar una cuadrilla (Crear vs. Modificar bloque):**
  - **Si tiene `0` bloques creados:** entra directamente al **Paso 3 en modo "Nuevo bloque"** precargando todos los eventuales y ETT con sus horas de jornada.
  - **Si tiene `1..N` bloques creados:** muestra una vista intermedia con:
    1. **Bloques ya creados (con su `TaskLogStatus`):** los bloques en `DRAFT` o `REJECTED` se abren en **Paso 3 en modo edición/borrado**; los `PENDING_VALIDATION` y `VALIDATED` se abren en **solo lectura** (`TASK_LOG_LOCKED_BY_ADMIN` si está validado).
    2. **Saldo de horas pendientes:** desglose de qué eventuales y proveedores ETT tienen aún horas por imputar.
    3. **Botón `+ Nuevo bloque`:** abre el **Paso 3 en modo "Nuevo bloque"** precargando por defecto solo a quienes conservan `horas_pendientes > 0` con su diferencial (permitiendo crear tantos bloques como hagan falta).

---

### Paso 3 — Pantalla Diario de Cuadrilla (`CrewComponent`)

*Referencia visual: `Diario de cuadrillas - 3` y modales en [encargado_10_diario_cuadrilla_detalle.png](../af_deducido/capturas/encargado_10_diario_cuadrilla_detalle.png) y [encargado_11_diario_cuadrilla_servicios.png](../af_deducido/capturas/encargado_11_diario_cuadrilla_servicios.png).*

#### Cabecera fija

- Fecha seleccionada + Nombre de la cuadrilla.
- **Manijero** asignado y **Código de cuadrilla**.
- Botón **Documentos** → abre modal con el resumen de todos los albaranes adjuntos (ETT y servicios externos de maquinaria) y opción de agregar/eliminar documentos.

#### Bloque 3.1 — Parcela / Centro de Coste + Cambio de Parcela (`[C-04]`)

- Cada lote imputa todos sus partes contra el centro de coste seleccionado (`layer_parcel_crops`, vía selector/mapa), que aporta automáticamente el `campaign_id`.
- **Cambio de parcela / nuevo lote en el mismo día:** si la cuadrilla trabajó en varias parcelas (o necesita agrupar otro conjunto de partes), se crea un nuevo lote desde el Paso 2 (`+ Nuevo cierre`) o mediante el botón ágil **Añadir parcela** (que copia la estructura pendiente para repartir horas sin reintroducir datos desde cero).

#### Bloque 3.2 — Tipo de tarea cuadrilla (Tarea Global PRL, `[C-04]`)

- Selector de la **tarea global por defecto** para toda la cuadrilla en esa parcela.
- **Filtro obligatorio de cuadrilla y PRL:** solo muestra tareas marcadas con el check de cuadrilla (`requires_crew = true`) y compatibles con PRL (`requires_vehicle = false` y `requires_implement = false`).

#### Bloque 3.3 — Eventuales (`[C-04]`)

- Listado de trabajadores eventuales heredados del *Pasar lista* de esa cuadrilla, mostrando **Horas** y **Tarea** asignada (por defecto la tarea global).
- Acciones permitidas por trabajador:
  - **Editar horas/minutos** (modal *Modificar horas trabajador*).
  - **Cambiar tarea individual** si un trabajador realizó una labor distinta a la global (siempre bajo filtro de cuadrilla `requires_crew = true` / PRL).
  - **Añadir tarea extra** al trabajador dentro de la jornada.
  - **Quitar/desasignar** si procede antes del cierre.

#### Bloque 3.4 — Servicios Externos (Personas / ETT) (`[C-05]`)

- Lista de bloques ETT añadidos y botón para añadir/editar mediante el modal **Servicio Externo (Personas)**:
  1. **Proveedor ETT** (selector de proveedor).
  2. **Horas nominales por trabajador**.
  3. **Número de trabajadores:** validado obligatoriamente para que **no pueda superar** el número de operarios de ese proveedor ETT que pasaron lista en la cuadrilla (`<=` asistentes en `crew_daily_workers`).
  4. **Generación interna de partes:** al guardar, internamente se generan partes de trabajo individuales por cada trabajador hasta completar la cantidad indicada, asignando los operarios de ese proveedor ETT ordenados por menor `SUM(regular_hours)` acumulada ese día (desempate por `subject_id ASC`).
  5. **Agregar albarán:** obligatorio adjuntar **1 albarán por proveedor ETT y cuadrilla**.

#### Bloque 3.5 — Servicios Externos (Vehículos y Maquinaria) (`[C-06]`, `[C-09]`, `[C-10]`)

- Lista de máquinas externas imputadas y botón **Añadir servicio externo** que abre el modal **Servicio Externo (Veh. y Maqu.)** con este orden obligatorio:
  1. **Proveedor** (cabecera, primer selector).
  2. **Vehículo / Maquinaria:** desplegable filtrado por los **activos dados de alta para ese proveedor** (**nunca texto libre**; si una máquina no aparece, no hay alta rápida en app y debe esperarse a que oficina la dé de alta).
  3. **Tarea:** selector de tareas del proveedor vinculadas a la máquina (`project_asset_tasks`); si viene configurada 1:1 desde oficina ("precocinado"), aparece **preseleccionada** ("en principio" una máquina externa realiza una única tarea).
  4. **Horas operativas:** el encargado **nunca elige unidad de cobro (`€/h`, `€/ha`, `€/kg`) ni introduce kilos** (si la máquina tarifa por kilo, solo registra las horas operativas).
  5. **Gasoil (L)** + check *"Combustible regularizado desde almacén"* + **Depósito origen (`fuel_tank_id`):** si el check está marcado, es obligatorio seleccionar el **depósito (`fuel_tank_id`)** de donde sale el combustible para descontar el stock real (`stock_movements`, `OUT_EXTERNAL_FUEL`, `provider_subject_id`) y alimentar el control posterior de consumo vs. devolución por proveedor en el CRM. Mientras el bloque esté en `DRAFT` o `REJECTED`, editarlo o eliminarlo modifica o elimina estos movimientos recalculando el depósito.
  6. **Agregar albarán** + **Guardar**.
  7. **Generación de parte de trabajo unificado (`task_log`):** cada línea de maquinaria externa genera igualmente un **`task_log`** (`billing_source = EXTERNAL_MACHINERY`) con `crew_daily_id`, `closure_batch_uuid`, `layer_parcel_crop_id`, `provider_subject_id`, `vehicle_asset_id`, `task_id`, `regular_hours`, `fuel_liters`, `fuel_from_own_warehouse`, `fuel_tank_id`, `file_id` y `subject_id` (precargado con el empleado asignado al activo si existe —permitiendo seleccionar un sustituto del mismo proveedor que haya pasado lista—, o **`null`** si se trata de un apero o remolque alquilado sin conductor). De este modo:
     - Queda conciliado el pase de lista del conductor externo sin generar doble coste de mano de obra (el CRM liquida exclusivamente por `provider_subject_id + task_id`).
     - Los `fuel_liters` alimentan el control de consumo vs. devolución de gasoil del proveedor en el CRM.

#### Bloque 3.6 — Datos diarios (Estadísticos) (`[C-04]`)

- Campo informativo y de trazabilidad por lote, **sin impacto económico** (en consultas/informes se toma un valor por lote y nunca se hace `SUM` bruto fila a fila sobre los partes del lote):
  - **N.º Árboles / Plantas** (renombrado desde *N.º Olivos*) o **Hectáreas** en cultivo superintensivo.

#### Elementos del diseño Figma / legacy que se ELIMINAN (`[C-03]`, `[C-04]`)

- **Sección `Trabajadores fijos` y lápiz de edición de fijos:** se eliminan del Diario de Cuadrilla (los fijos imputan en su app y se validan en *Validaciones*).
- **Campo `N.º Remolques`:** se elimina por ser redundante con la Tarea `104` (`is_fillings`).
- **Campo `N.º Camiones`:** se elimina porque un camión/tolva no aplica a nivel de cuadrilla.

---

### Paso 4 — Guardar / Enviar bloque (`DRAFT → PENDING_VALIDATION`, `[C-01]`, `[C-08]`, `[C-11]`)

- Al pulsar **Validar y enviar** en un bloque, la app ejecuta las comprobaciones locales:
  - Al menos una parcela (`layer_parcel_crops`) con su `campaign_id` explícito (cada parcela pertenece a una única campaña) y tarea global PRL válida.
  - Horas coherentes en eventuales.
  - En ETT: `n.º trabajadores <= asistentes ETT en Pasar Lista`, horas nominales > 0 y albarán adjunto por proveedor/cuadrilla.
  - En Servicios Externos Maquinaria: proveedor + activo del catálogo + tarea + horas > 0 (y `fuel_tank_id` si marca combustible de almacén).
- **En el Diario de Cuadrilla no existen horas extra:** todos los tiempos se imputan como `regular_hours`.
- **Generación de partes de trabajo:** al guardar/enviar el bloque, cada ítem (eventual, trabajador ETT generado internamente y maquinaria externa) genera o actualiza su `task_log` + `task_log_plot` vinculado a `crew_daily_id` y `closure_batch_uuid`.
- **Ciclo de vida por bloque (`TaskLogStatus`, sin cierre de día):**
  - El encargado cierra/envía **bloques** (`DRAFT → PENDING_VALIDATION`), no días completos.
  - Un bloque enviado (`PENDING_VALIDATION`) queda bloqueado en app hasta que el CRM lo valide (`VALIDATED`) o lo rechace (`REJECTED`, momento en el que vuelve a quedar abierto en el móvil para modificarlo o borrarlo).
- **No bloquea por alta rápida:** si hay trabajadores creados por alta rápida en campo, la app permite enviar el bloque operativamente (`PENDING_VALIDATION`).
- **Offline-First y orden FIFO:**
  - `Sync/Pull` sincroniza los **últimos 7 días activos con movimientos** (`crew_daily`, `crew_daily_workers` y `task_logs` de cuadrillas) para operar 100 % offline incluso entre encargado limitado y encargado principal.
  - Al adjuntar albaranes offline, la app genera el `file_id` (UUID v4) en local y encola en `SyncOutboxTable` en orden FIFO estricto: `1.º UPLOAD_FILE` → `2.º UPSERT_CREW_BATCH` (`row_version`).
- **Cierre en dos tiempos:** si existen partes de fijos o pases de lista de encargados limitados aún sin cobertura, el encargado envía sus bloques locales y completa la validación de los pendientes cuando recuperen conexión.

---

## 4. Continuación en el CRM (`PENDING_VALIDATION → VALIDATED | REJECTED`, `[C-01]`, `[C-02]`, `[C-06]`, `[C-08]`, `[C-10]`)

1. Cada bloque enviado (`PENDING_VALIDATION`) llega a la vista unificada **Diario** del CRM (junto con los partes individuales de fijos y eventuales).
2. **Validación o rechazo por bloque:**
   - **Si se rechaza (`REJECTED`):** el bloque vuelve abierto al móvil para que el encargado lo modifique o lo borre.
   - **Bloqueos deterministas antes de validar (`VALIDATED`):** producto consumido cuyo albarán de compra aún no tiene precio (sin PMP), o trabajador de alta rápida sin datos contractuales/coste completados en Personal.
3. **Conversión económica (costes directos):**
   - Mano de obra propia/eventual y ETT (conciliada con 1 albarán por cuadrilla).
   - Maquinaria externa por `Proveedor + Tarea` (`€/h`, `€/ha`; y si es `€/kg`, liquidación diferida al entrar el ticket de almazara bajo *1 proveedor = 1 tolva = 1 camión = 1 ticket*).
   - Proceso aparte en CRM para controlar los **litros de gasoil consumidos vs. devueltos/repuestos** por cada proveedor de maquinaria externa.
4. Al pasar un bloque a `VALIDATED`, el backend bloquea toda escritura posterior desde campo sobre ese bloque (`TASK_LOG_LOCKED_BY_ADMIN`).

---

## 5. Resumen de Cambios sobre Figma / Diseño Legacy

| Pantalla / Bloque                        | Diseño Figma / Legacy                                     | Diseño Objetivo (Reglas Vigentes)                                                                                           | Estado en `agrogenil-app`                                           |
| :--------------------------------------- | :--------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| **Menú y Navegación**            | Botón Diario → Calendario → Lista cuadrillas → Diario  | Día → Cuadrilla (**lotes existentes / `+ Nuevo cierre` y saldo de horas**) → Diario                                       | Stubs en `CrewCalendarComponent` y `CrewsDiaryCrewsListComponent` |
| **Parcela + Tarea Global**         | 1 parcela + tarea + añadir tarea                          | `layer_parcel_crops` + **Añadir parcela** + filtro cuadrilla (`requires_crew = true`) / PRL (sin vehículo/apero) | Pendiente                                                             |
| **Eventuales**                     | Lista con horas y tarea extra                              | Igual, heredado de *Pasar lista*, bajo filtro PRL                                                                          | Pendiente                                                             |
| **Serv. Externo (Personas / ETT)** | Proveedor + horas + personas libre + albarán              | **Horas nominales + n.º trabajadores `<=` Pasar Lista** (partes internos) + 1 albarán/cuadrilla                    | Pendiente                                                             |
| **Serv. Externo (Veh. y Maq.)**    | Nombre texto libre + proveedor + horas + gasoil + albarán | **Proveedor → Desplegable activos proveedor (sin alta rápida) → Tarea → Horas + Gasoil (L) + Depósito (`fuel_tank_id`) + Albarán** (genera `task_log` `EXTERNAL_MACHINERY`) | Pendiente                                                             |
| **Datos diarios**                  | N.º Olivos, N.º Remolques, N.º Camiones                 | Solo **N.º Árboles/Plantas** (o ha) estadístico; **eliminar Remolques y Camiones**                            | Pendiente                                                             |
| **Trabajadores fijos**             | Sección editable en Diario de Cuadrilla                   | **Eliminada** del Diario de Cuadrilla (va por *Diario de Trabajador* y *Validaciones*)                             | Pendiente                                                             |
