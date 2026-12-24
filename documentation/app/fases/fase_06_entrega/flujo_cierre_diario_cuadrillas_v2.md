---
description: Flujo funcional revisado v2 del cierre de diario de cuadrillas en agrogenil-app (Principio Rector, paso a paso y decisiones cerradas).
---
# Revisión v2 — Flujo de Cierre de Diario de Cuadrillas y Decisiones Cerradas

> [!IMPORTANT]
> **Principio Rector Innegociable — Modelo Único de `task_logs`:**
>
> 1. **Alcance único:** el cierre de cuadrilla cubre exclusivamente los casos en los que los sujetos no introducen su parte individual en la app (**eventuales**, **ETT** y **vehículos/maquinaria externa**).
> 2. **Identidad de datos:** internamente **todo son `task_logs` idénticos** a los generados por imputación individual de tareas; no existe ningún modelo paralelo ni entidad separada.
> 3. **Rol de la pantalla:** el Diario de Cuadrilla es **únicamente una interfaz de introducción masiva y visualización** que agrupa esos `task_logs` por parcela (`layer_parcel_crop_id` / `closure_batch_uuid`) y por los 3 grupos de imputación (`OWN_WORKER`, `ETT_WORKER`, `EXTERNAL_MACHINERY`).
> 4. **Construcción obligatoria desde partes:** tanto en creación como en edición, la pantalla **debe construirse siempre a partir de los `task_logs` existentes o por crear**, nunca sobre estructuras paralelas desacopladas del modelo de partes.

## 1. Flujo de Cierre Definido (Paso a Paso)

1. **Acceso a Diario de Cuadrillas**

   - El encargado entra en **Diario de cuadrillas** desde el menú principal (`RollCallCrewDiaryMainComponent`).
2. **Selección de Fecha en Calendario**

   - Se muestra el calendario mensual (`CrewCalendarComponent`) coloreado correctamente según el estado agregado de las cuadrillas de cada día (`RED`, `ORANGE`, `GREEN`, `VALIDATED`).
   - El encargado selecciona una fecha.
3. **Listado y Selección de Cuadrilla del Día**

   - Se listan las cuadrillas que han pasado lista (`crew_daily`) en el día seleccionado (`CrewsDiaryCrewsListComponent`).
   - El encargado selecciona una cuadrilla.
4. **Selección de Bloque Existente o Creación de Nuevo Bloque**

   - Si no existe ningún bloque previo, entra a crear un bloque nuevo.
   - Si existe al menos un bloque de parte (`closure_batch_uuid`), se muestra la pantalla intermedia para seleccionar uno de los bloques de ese día/cuadrilla **y siempre la opción de crear un nuevo bloque (`+ Nuevo bloque`)**, incluso si la cuadrilla ya tiene completas las horas de Eventuales y ETT (por ejemplo, para imputar maquinaria externa en otra parcela).
5. **Pantalla de Creación / Edición de Bloque (`CrewComponent`, en orden estricto)**

   1. **Parcela (Centro de Coste):**
      - Selector de parcela (`layer_parcel_crop_id`, que aporta su `campaign_id`).
      - **Regla de unicidad:** **no puede haber dos bloques contra la misma parcela** en una misma cuadrilla y día.
   2. **Tarea por defecto:**
      - Selector de tarea global del bloque (bajo filtro PRL de cuadrilla: `requires_crew = true`, `requires_vehicle = false`, `requires_implement = false`).
   3. **Eventuales:**
      - **Al inicio de la sección:** botón/icono **`+`** para volver a añadir un eventual que se hubiera quitado por error (o recuperar alguno con horas pendientes).
      - **En creación:** precarga los eventuales asociados a esa cuadrilla con sus **horas pendientes de asignar** (descontando las ya asignadas en otros bloques de ese día). En cada ítem se pueden cambiar las horas y la tarea, y se puede eliminar el ítem.
      - **En edición:** aparecen **únicamente los eventuales que ya se hubieran guardado en ese bloque** (también editables en horas/tarea y borrables mientras el bloque esté en `DRAFT` o `REJECTED`, más el icono `+` para añadir alguno si faltase).
   4. **Servicios Externos Personas (ETT):**
      - **En creación:** se precargan inicialmente los distintos proveedores ETT cuyos trabajadores hayan pasado lista **y estén asignados a esa cuadrilla** (`crew_daily_workers` de ese `crew_daily_id`), con sus **horas completas** (o, si ya existe otro bloque previo para ese proveedor, con las horas/trabajadores que falten por asignar) y la **tarea por defecto del bloque** siempre que esa tarea esté asignada a ese proveedor en el proyecto (`SupplierDto.taskIds`); si la tarea por defecto no pertenece a ese proveedor y proyecto, el campo tarea quedará **vacío con un aviso visual** para asignarle una tarea válida antes de validar.
      - Cada ítem muestra: **nombre del proveedor**, **n.º de trabajadores**, **horas diarias asignadas** (`7`, `8` o menos), **código de tarea** (o aviso si falta) e **icono para visualizar el albarán subido** (archivo local o `GET /api/files/{file_id}`).
      - Se puede **eliminar** un ítem, **editarlo** o **añadir** un ítem (y adjuntar su albarán).
      - **En edición:** en el listado aparece **únicamente lo que esté incluido en el bloque guardado**.
   5. **Servicios Externos Vehículos (Maquinaria Externa):**
      - Inicialmente aparece **vacío** y con botón para **añadir**.
      - En la pantalla/modal de añadir (o editar) un servicio externo de vehículo:
        1. Seleccionar **Proveedor**.
        2. En base al proveedor, listar y seleccionar el **Activo del proveedor** (`assets`).
        3. **Conductor (`subject_id`, opcional):** selector precargado por defecto con el empleado asignado al activo (`assets.employee_subject_id`, o vacío si es apero/remolque sin conductor), filtrando sus opciones exclusivamente a trabajadores que sean **`MACHINERY_OPERATOR` de ese proveedor**.
        4. Seleccionar **Tarea** (de las tareas que tenga asignadas el proveedor en ese proyecto) y **horas a imputar**.
        5. Al introducir tarea y horas, se añade a un **pequeño listado inferior** dentro del mismo modal; se pueden **añadir más tareas y horas al mismo vehículo**, y cada línea de ese listado inferior muestra **tarea y horas** siendo **editable y borrable**.
        6. **Combustible (solo si el activo es un vehículo):** se permite introducir el consumo de combustible (`fuel_liters`) y marcar si el combustible sale de depósito (`fuel_from_own_warehouse`); en caso de marcarlo, se selecciona el **depósito correspondiente (`fuel_tank_id`)**. Al guardar, el total de combustible del vehículo se **reparte proporcionalmente según las horas (`regular_hours`) de cada tarea** del vehículo en el bloque (ajustando el redondeo en la última línea para cuadrar el total exacto). Al reabrir en edición, el modal reconstruye las tareas y el total de combustible sumando los `fuel_liters` de los `task_logs` de ese vehículo; si se modifica el total o las horas, se vuelve a repartir.
        7. **Albarán:** subida/selección del albarán (`file_id`).
   6. **`Nº de Plantas`:**
      - Campo de texto/numérico al final del formulario para informar el número de plantas (`trees_count`). `worked_area_ha` se toma automáticamente de las hectáreas de la parcela (`layer_parcel_crops`), por lo que no se pide en el formulario.
   7. **Botones de acción:**
      - **Guardar** (`DRAFT`).
      - **Guardar y validar** (`PENDING_VALIDATION`).
      - **Si es una edición** (estado editable `DRAFT` o `REJECTED`): añadir botón **`Anular`** con un **aviso/confirmación previa de eliminación del bloque**.
      - *(Si el bloque está en `PENDING_VALIDATION` o `VALIDATED`, permanece en solo lectura).*

---

## 2. Conclusiones Técnicas

1. **Separación nítida entre Creación y Edición:**

   - Precargar solo lo pendiente en **creación** y mostrar estrictamente lo guardado en **edición** elimina por completo la confusión de ver trabajadores o ETT con `0h` o duplicados al reabrir un bloque ya guardado.
   - El icono **`+`** al inicio de *Eventuales* resuelve de forma inmediata los borrados accidentales sin necesidad de salir del bloque.
2. **Mejora sustancial en ETT (precarga automática y validación por proveedor):**

   - Al precargar los proveedores ETT asignados a esa cuadrilla ya con sus trabajadores y horas disponibles, en la mayoría de jornadas el encargado no tiene que abrir ningún modal para ETT; solo revisa, visualiza/adjunta el albarán y valida.
   - Validar la tarea por defecto contra las tareas asignadas al proveedor en el proyecto (`SyncSupplierItem.task_ids`) evita imputar por error una tarea sin tarifa en `project_provider_rates`: si no coincide, el campo queda vacío con aviso visual hasta que el encargado seleccione una tarea válida del proveedor.
3. **Modelo unificado de punta a punta (`task_logs` como único bloque):**

   - La pantalla de Diario de Cuadrilla es directamente una vista/editor sobre los **`task_logs` del bloque (`closure_batch_uuid`)**, tanto en creación como en edición, construidos y persistidos en Drift 100 % offline sin depender de que el backend esté disponible en ese momento.
   - El modal de vehículo con **sub-lista interna de `(Tarea, Horas)`** y **reparto proporcional de gasoil por horas** mantiene el modelo plano y homogéneo: $N$ tareas del vehículo generan $N$ `task_logs` (`EXTERNAL_MACHINERY`) cuya suma de `fuel_liters` equivale exactamente al total repostado por ese vehículo. Si se edita el total o las horas, se recalcula el reparto proporcional.
4. **Decisiones cerradas:**

   - **Botón `+ Nuevo bloque` siempre disponible:** aunque las horas de Eventuales y ETT estén al 100 %, el botón para añadir un nuevo bloque existe siempre (necesario para imputar servicios externos de maquinaria en otras parcelas).
   - **Conductor externo (`subject_id`) en el modal de vehículo:** selector visible y opcional, precargado con `assets.employee_subject_id`, mostrando únicamente trabajadores con `relationship_type = MACHINERY_OPERATOR` pertenecientes a ese proveedor.
   - **`Nº de Plantas` y superficie:** el formulario solo muestra `Nº de Plantas` (`trees_count`); `worked_area_ha` se toma automáticamente de la parcela (`layer_parcel_crops`).
   - **Payload unificado `task_logs[]`:** `POST/PUT .../batches` envía directamente la cabecera del bloque + `task_logs[]` ya construidos en Drift.
