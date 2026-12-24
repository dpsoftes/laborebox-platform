---
description: Revisión v2 del flujo de cierre de diario de cuadrillas en agrogenil-app con conclusiones técnicas y consecuencias por capa sobre Fase 6, contratos y backend.
---
# Revisión v2 — Flujo de Cierre de Diario de Cuadrillas, Conclusiones y Consecuencias

> [!NOTE]
> Documento de análisis previo a la propagación. Recoge literalmente el flujo revisado del cierre de diario de cuadrillas y detalla las conclusiones técnicas y consecuencias sobre `agrogenil-app` (Fase 6), `database_schema.dbml`, `swagger_es.yml` y las tareas de Backend en `clickup/`.

---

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

---

## 3. Consecuencias por Capa y Documentos a Actualizar

### 3.1. Base de Datos (`database_schema.dbml`)

- **0 tablas nuevas y 0 columnas nuevas** respecto a lo ya modificado:
  - `task_logs` y `task_log_plots` ya soportan múltiples filas con el mismo `closure_batch_uuid` y distinto `task_id` para un mismo `vehicle_asset_id`.
  - `assets.category` (`VEHICLE | IMPLEMENT | OTHER`) ya existe para condicionar si un activo admite combustible.
- **Cambio de regla de integridad (lógica de negocio, no necesariamente `UNIQUE` física por `is_deleted` / `REJECTED`):**
  - Debe garantizarse que no existan dos bloques activos (`is_deleted = false`) en el mismo `crew_daily_id` apuntando al mismo `layer_parcel_crop_id`.

### 3.2. API / Swagger (`swagger_es.yml`) y Backend (`clickup_endpoints_cierre_diario_cuadrillas.md`)

1. **Unicidad de parcela por cuadrilla y día:**
   - En `POST /api/projects/{projectId}/crews/daily/{crewDailyId}/batches` (y `PUT` si permite cambiar parcela): validar que no exista otro bloque activo (`is_deleted = false`, distinto `closure_batch_uuid`) con el mismo `layer_parcel_crop_id` en ese `crew_daily_id`. Devolver error determinista `409` / `422` (`DUPLICATE_PARCEL_BATCH`).
2. **Payload unificado (`cabecera de bloque + task_logs[]`):**
   - `POST/PUT .../batches` recibe la cabecera común del bloque (`closure_batch_uuid`, `campaign_id`, `layer_parcel_crop_id`, `trees_count`, `worked_area_ha`, `status`, `row_version`) y el array plano **`task_logs[]`** (cada ítem con `client_uuid`, `billing_source`, `subject_id`, `provider_subject_id`, `vehicle_asset_id`, `task_id`, `regular_hours`, `fuel_liters`, `fuel_from_own_warehouse`, `fuel_tank_id`, `file_id`), eliminando sub-estructuras separadas (`eventuals[]`, `ett[]`, `external_machinery[]`).
   - El backend valida en servidor: parcela única (`DUPLICATE_PARCEL_BATCH`), `workers_count <= asistentes ETT`, combustible solo si `asset.category == VEHICLE`, bloque no `VALIDATED` (`TASK_LOG_LOCKED_BY_ADMIN`), y persiste los `task_logs` + `task_log_plots` + `stock_movements` (`OUT_EXTERNAL_FUEL`) en una única transacción.
3. **Filtro de tareas de vehículo:**
   - Las tareas seleccionables en el modal son las asignadas al proveedor en ese proyecto (`SupplierDto.taskIds` / `project_provider_rates`).

### 3.3. App Móvil (`agrogenil-app` — Fase 6 en `documentation/app/fases/fase_06_entrega/`)

- **`6_1_contratos_api_dtos_y_mocks.md`:** alinear `CrewDailyBatchUpsertRequestDto` a `cabecera + List<CrewBatchTaskLogItemDto> taskLogs`, añadir `DUPLICATE_PARCEL_BATCH`, y dejar `treesCount` como único campo estadístico editable en formulario (`workedAreaHa` desde `CropParcels.areaHectares`).
- **`6_3_repositorio_y_sync_handler.md`:**
  - Validar unicidad de `layerParcelCropId` por `crewDailyLocalId` antes de guardar.
  - Implementar reparto proporcional de `fuelLiters` por `regularHours` entre los `TaskLogs` de un mismo `vehicleAssetId` dentro del bloque (con ajuste de redondeo en la última línea).
  - Reconstruir las 3 zonas visuales (`OWN_WORKER`, `ETT_WORKER`, `EXTERNAL_MACHINERY`) leyendo directamente los `TaskLogs` de `closureBatchUuid`, y manejar `deleteBatch` con confirmación (`Anular`).
- **`6_4_cubits_y_strangler_fig.md`:**
  - Diferenciar explícitamente carga en **creación** (pendientes) vs. **edición** (solo `TaskLogs` guardados del bloque) para *Eventuales* y *ETT*.
  - Añadir acción `restoreOrAddEventual()` para el icono `+` de *Eventuales*.
  - Precarga automática de proveedores *ETT* asignados a la cuadrilla en creación (con `código de tarea`, `n.º trabajadores`, `horas`), comprobando `supplier.taskIds`: si la tarea por defecto no está asignada a ese proveedor en el proyecto, dejar `taskId = null` con aviso y bloquear `PENDING_VALIDATION` hasta que se seleccione una válida.
  - Sub-estado/controlador del modal de vehículo con selector opcional de conductor (`MACHINERY_OPERATOR` del proveedor, precargado con `assets.employee_subject_id`), sub-lista editable/borrable de `(taskId, regularHours)`, combustible visible solo cuando `asset.category == AssetCategory.vehicle`, y reparto proporcional al guardar.
  - Mantener siempre disponible el botón `+ Nuevo bloque` en la lista de bloques de la cuadrilla.
- **`6_5_vistas_ui_cierre_legacy_y_verificacion.md`:** actualizar tabla de desviaciones Figma y pasos `1.3`, `1.4` y `1.5` con el botón `+ Nuevo bloque` siempre visible, los botones (`Guardar`, `Guardar y validar`, `Anular` con diálogo de confirmación), el campo `Nº de Plantas`, el icono `+` de eventuales, la precarga ETT (con aviso visual de tarea no asignada e icono para visualizar el albarán subido) y el modal de vehículos con selector de conductor `MACHINERY_OPERATOR` y sub-lista inferior.

### 3.4. Resumen de Documentos a Actualizar tras Confirmación

| Documento                                                                                                                                                                                       | Motivo                                                                                                       |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| [flujo_cierre_diario_cuadrillas.md](file:///d:/program/node/laborebox-platform/documentation/app/flujos/flujo_cierre_diario_cuadrillas.md)                                                       | Alinear Paso 2 y Paso 3 (`3.1`–`3.6`) con la v2                                                         |
| [cambios_contratos_cierre_diario_cuadrillas.md](file:///d:/program/node/laborebox-platform/documentation/app/flujos/cambios_contratos_cierre_diario_cuadrillas.md)                               | Añadir unicidad parcela/bloque, `category = VEHICLE` para combustible y payload unificado `task_logs[]` |
| [fase_06_entrega/6_1`..`6_5](file:///d:/program/node/laborebox-platform/documentation/app/fases/fase_06_entrega/00_indice.md)                                                                  | Actualizar DTOs, Repositorio (reparto gasoil), Cubit y UI (`6_5`)                                          |
| [clickup_endpoints_cierre_diario_cuadrillas.md](file:///d:/program/node/laborebox-platform/documentation/clickup/backend/cierre_diario_cuadrillas/clickup_endpoints_cierre_diario_cuadrillas.md) | Añadir validación de parcela única y payload unificado `task_logs[]`                                    |
| [swagger_es.yml](file:///d:/program/node/laborebox-platform/documentation/contratos/swagger_es.yml)                                                                                              | Alinear `CrewDailyBatchUpsertRequest` al array `task_logs[]` y documentar `DUPLICATE_PARCEL_BATCH`     |
