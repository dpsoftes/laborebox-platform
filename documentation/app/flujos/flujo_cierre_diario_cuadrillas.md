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
    S2 --> S3["Paso 3: Pantalla Diario de Cuadrilla<br/>• Parcela única (centro de coste)<br/>• Tarea por defecto PRL<br/>• Eventuales (+ icono recuperar)<br/>• Serv. Externo Personas (ETT precargado)<br/>• Serv. Externo Veh. y Maq. (sub-lista tareas + gasoil)<br/>• Nº de Plantas"]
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
- **Principio Rector Innegociable — Modelo Único de `task_logs`:**
  - El cierre de cuadrilla cubre exclusivamente los casos en los que los sujetos no introducen su parte individual en la app (**eventuales**, **ETT** y **vehículos/maquinaria externa**).
  - Internamente **todo son `task_logs` idénticos** a los generados por imputación individual; la pantalla es únicamente una vista/editor agrupada por parcela y esos 3 grupos, construida siempre a partir de los `task_logs` existentes o por crear.
- **Navegación al pulsar una cuadrilla (Crear vs. Modificar bloque):**
  - **Si tiene `0` bloques creados:** entra directamente al **Paso 3 en modo "Nuevo bloque"** precargando eventuales y proveedores ETT asignados a esa cuadrilla con sus horas pendientes.
  - **Si tiene `1..N` bloques creados:** muestra una vista intermedia con:
    1. **Bloques ya creados (con su `TaskLogStatus`):** los bloques en `DRAFT` o `REJECTED` se abren en **Paso 3 en modo edición/borrado**; los `PENDING_VALIDATION` y `VALIDATED` se abren en **solo lectura** (`TASK_LOG_LOCKED_BY_ADMIN` si está validado).
    2. **Saldo de horas pendientes:** desglose de qué eventuales y proveedores ETT tienen aún horas por imputar.
    3. **Botón `+ Nuevo bloque` (siempre disponible):** abre el **Paso 3 en modo "Nuevo bloque"** precargando por defecto solo a quienes conservan `horas_pendientes > 0` con su diferencial (se mantiene siempre visible aunque las horas de personal estén al 100 %, para permitir imputar maquinaria externa en otras parcelas).

---

### Paso 3 — Pantalla Diario de Cuadrilla (`CrewComponent`)

*Referencia visual: `Diario de cuadrillas - 3` y modales en [encargado_10_diario_cuadrilla_detalle.png](../af_deducido/capturas/encargado_10_diario_cuadrilla_detalle.png) y [encargado_11_diario_cuadrilla_servicios.png](../af_deducido/capturas/encargado_11_diario_cuadrilla_servicios.png).*

#### Cabecera fija

- Fecha seleccionada + Nombre de la cuadrilla.
- **Manijero** asignado y **Código de cuadrilla**.
- Botón **Documentos** → abre modal con el resumen de todos los albaranes adjuntos (ETT y servicios externos de maquinaria) y opción de agregar/eliminar documentos.

#### Bloque 3.1 — Parcela / Centro de Coste (`[C-04]`)

- Selector de parcela (`layer_parcel_crops`, que aporta automáticamente su `campaign_id` y `worked_area_ha` desde la superficie de la parcela).
- **Regla de unicidad:** **no puede haber dos bloques contra la misma parcela** en una misma cuadrilla y día (`DUPLICATE_PARCEL_BATCH`).

#### Bloque 3.2 — Tipo de tarea cuadrilla (Tarea Global PRL, `[C-04]`)

- Selector de la **tarea por defecto** del bloque.
- **Filtro obligatorio de cuadrilla y PRL:** solo muestra tareas marcadas con el check de cuadrilla (`requires_crew = true`) y compatibles con PRL (`requires_vehicle = false` y `requires_implement = false`).

#### Bloque 3.3 — Eventuales (`[C-04]`)

- **Icono `+` al inicio de la sección:** permite volver a añadir un eventual que se hubiera quitado por error (o recuperar alguno con horas pendientes).
- **En creación:** precarga los eventuales asociados a esa cuadrilla con sus **horas pendientes de asignar** (descontando otros bloques del día), mostrando **Horas** y **Tarea** (por defecto la tarea global). En cada ítem se pueden editar las horas (`regular_hours`, sin horas extra), cambiar la tarea PRL o eliminar el ítem.
- **En edición:** muestra **únicamente los eventuales ya guardados en ese bloque** (editables/borrables en `DRAFT` o `REJECTED`).

#### Bloque 3.4 — Servicios Externos (Personas / ETT) (`[C-05]`)

- **En creación:** se precargan inicialmente los proveedores ETT cuyos trabajadores hayan pasado lista **y estén asignados a esa cuadrilla** (`crew_daily_workers`), con sus horas completas (o el diferencial pendiente si ya hubo otro bloque) y la **tarea por defecto del bloque** siempre que pertenezca al proveedor en ese proyecto (`project_provider_rates`); si no pertenece, queda **vacía con aviso visual** para asignarle una tarea válida.
- Cada ítem muestra: **nombre del proveedor**, **n.º de trabajadores**, **horas diarias asignadas**, **código de tarea** (o aviso) e **icono para visualizar el albarán subido**. Se puede editar, eliminar o añadir ítems, validando que `n.º trabajadores <= asistentes ETT en Pasar Lista`.
- **En edición:** muestra **únicamente los ítems ETT guardados en el bloque**.
- **Albarán:** obligatorio adjuntar **1 albarán por proveedor ETT y cuadrilla** al enviar a `PENDING_VALIDATION`.

#### Bloque 3.5 — Servicios Externos (Vehículos y Maquinaria) (`[C-06]`, `[C-09]`, `[C-10]`)

- Inicialmente aparece **vacío** y con botón **Añadir servicio externo** que abre el modal **Servicio Externo (Veh. y Maqu.)**:
  1. **Proveedor** (cabecera, primer selector).
  2. **Activo del proveedor:** desplegable filtrado por los **activos dados de alta para ese proveedor** (**nunca texto libre ni alta rápida**).
  3. **Conductor (`subject_id`, opcional):** selector precargado con `assets.employee_subject_id` (vacío si es apero/remolque sin conductor), filtrando sus opciones exclusivamente a trabajadores **`MACHINERY_OPERATOR` de ese proveedor**.
  4. **Tarea y Horas (sub-lista inferior):** seleccionar **Tarea** (de las asignadas al proveedor en ese proyecto) y **horas operativas** (nunca kg ni €). Al añadirlas pasan a un **pequeño listado inferior** dentro del mismo modal, permitiendo añadir **más tareas y horas al mismo vehículo**, con edición y borrado por línea.
  5. **Combustible (solo si el activo es `VEHICLE`):** introducir **Gasoil (L)** + check *"Combustible regularizado desde almacén"* + **Depósito origen (`fuel_tank_id`)** obligatorio si está marcado. Al guardar, el total de combustible del vehículo se **reparte proporcionalmente por `regular_hours`** entre las tareas del vehículo en el bloque (ajustando redondeo en la última línea); al reabrir en edición se reconstruye sumando los `fuel_liters` de esas líneas.
  6. **Albarán (`file_id`)** + **Guardar**.

#### Bloque 3.6 — `Nº de Plantas` y Botones de Bloque (`[C-04]`)

- Sin sección *Datos diarios*: al final del formulario se muestra únicamente el campo **`Nº de Plantas`** (`trees_count`), de carácter estadístico (`worked_area_ha` se toma automáticamente de la parcela).
- **Botones de acción:** **Guardar** (`DRAFT`), **Guardar y validar** (`PENDING_VALIDATION`) y, en edición (`DRAFT`/`REJECTED`), **`Anular`** (con diálogo de confirmación de eliminación del bloque). Si el bloque está en `PENDING_VALIDATION` o `VALIDATED`, permanece en solo lectura.

#### Elementos del diseño Figma / legacy que se ELIMINAN (`[C-03]`, `[C-04]`)

- **Sección `Trabajadores fijos` y lápiz de edición de fijos:** se eliminan del Diario de Cuadrilla (los fijos imputan en su app y se validan en *Validaciones*).
- **Sección `Datos diarios` como bloque, `N.º Remolques` y `N.º Camiones`:** se eliminan (dejando solo el campo único `Nº de Plantas` abajo del todo).

---

### Paso 4 — Guardar / Enviar bloque (`DRAFT → PENDING_VALIDATION`, `[C-01]`, `[C-08]`, `[C-11]`)

- Al pulsar **Guardar y validar** en un bloque, la app ejecuta las comprobaciones locales:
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
  - `Sync/Pull` sincroniza los **últimos 7 días activos con movimientos** (`crew_daily`, `crew_daily_workers` y `task_logs` de cuadrillas) **y además** todos los **días pendientes de cierre** y **partes/bloques en `DRAFT`, `PENDING_VALIDATION` o `REJECTED`** (sin límite de antigüedad) para operar 100 % offline incluso entre encargado limitado y encargado principal hasta que queden cerrados y `VALIDATED`.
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
| **Parcela + Tarea Global**         | 1 parcela + tarea + añadir tarea                          | `layer_parcel_crops` única por cuadrilla/día (`DUPLICATE_PARCEL_BATCH`) + filtro cuadrilla (`requires_crew = true`) / PRL (sin vehículo/apero) | Pendiente                                                             |
| **Eventuales**                     | Lista con horas y tarea extra                              | Igual, heredado de *Pasar lista*, bajo filtro PRL                                                                          | Pendiente                                                             |
| **Serv. Externo (Personas / ETT)** | Proveedor + horas + personas libre + albarán              | **Horas nominales + n.º trabajadores `<=` Pasar Lista** (partes internos) + 1 albarán/cuadrilla                    | Pendiente                                                             |
| **Serv. Externo (Veh. y Maq.)**    | Nombre texto libre + proveedor + horas + gasoil + albarán | **Proveedor → Desplegable activos proveedor (sin alta rápida) → Tarea → Horas + Gasoil (L) + Depósito (`fuel_tank_id`) + Albarán** (genera `task_log` `EXTERNAL_MACHINERY`) | Pendiente                                                             |
| **Pie de formulario (Plantas)**    | Sección Datos diarios: N.º Olivos, N.º Remolques, N.º Camiones | **Eliminar sección Datos diarios, Remolques y Camiones**; dejar solo campo único **`Nº de Plantas`** (`worked_area_ha` desde parcela) | Pendiente                                                             |
| **Trabajadores fijos**             | Sección editable en Diario de Cuadrilla                   | **Eliminada** del Diario de Cuadrilla (va por *Diario de Trabajador* y *Validaciones*)                             | Pendiente                                                             |
