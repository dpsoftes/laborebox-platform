# Fase 5.5: Adaptación de Vistas UI, Cierre Legacy (`app-2025/`) y Verificación

> **Anterior:** [5.4 TasksCubit y Strangler Fig](./5_4_tasks_cubit_y_strangler_fig.md) | [Índice](./00_indice.md)

---

## 6. Adaptación In-Place de Vistas y Puente Strangler Fig

Todas las pantallas listadas abajo dejan de consumir `SharedService.tasks` (`lib/core/cubits/tasks/`) y pasan a leer el nuevo **`TasksCubit`** (`lib/core/store_cubits/tasks/`) junto con **`MasterCubit`** (`lib/core/store_cubits/master/`):

| Paso / Pantalla | Archivo en `agrogenil-app/lib/screens/` | Store Cubit (`store_cubits/`) | Comportamiento en Fase 5 |
| :--- | :--- | :--- | :--- |
| **Contenedor Wizard** | `pages/impute_task_page.dart` | `TasksCubit` (`activeSteps`, `plotLayerMode`) + `MasterCubit` | Sustituir `SharedService.tasks`, `NeedType` y `tabOrders` fijos por `TasksCubit.resolveWizardSteps(task)` (navegación dinámica `back`/`next`). |
| **1. Calendario (`TAREAS - 1`)** | `components/task-proccess/calendar_tab_one.dart` | `TasksCubit.loadMonthSummary(...)` | Pintar días con horas y color por estado (`DRAFT`/`PENDING_VALIDATION`/`VALIDATED`/`REJECTED`) y total mensual desde Drift. Al elegir día → `loadDayPendingLogs` y pasa a `TASKLIST`. |
| **2. Listado día (`TAREAS - 2`)** | `components/task-proccess/tasks_day_tab_two.dart` | `TasksState.dayPendingLogs`, `totalHoursDay` | Solo muestra `DRAFT` y `REJECTED` (con `plotNames` de cultivo y riego). Acciones: **Añadir** → `TASKSELECTOR`, **Editar** → `loadDraftForEdit(localId)`, **Borrar** (`canDelete`) → `deleteTaskLogOffline(localId)`, **Enviar a validación** → `submitDayForValidation` → `END`. |
| **3. Tipo/Subtarea (`TAREAS - 3`)** | `components/task-proccess/choose_task_tab_three.dart` | `MasterState.taskTypes`, `MasterState.tasks` | Filtrar `tasks` por `taskTypeId`. Si `(task.isTreatment ?? false)`, mostrar aviso controlado (*"Módulo de tratamientos disponible en Fase 6"*) sin avanzar. En el resto, `TasksCubit.startTaskFlow(taskType, task, initialDraft)` y `loadAllowedAssets(...)` si requiere maquinaria. |
| **4. Maquinaria (`TAREAS - 4`)** | `components/task-proccess/need_tackle_step_four.dart` | `TasksState.allowedVehicles`, `allowedImplements` + `MasterState.tanks` | Visible si `requiresVehicle \|\| requiresImplement \|\| requiresFuel`. Filtra vehículo (`VEHICLE`) y apero (`IMPLEMENT`) vía `Assets` + `ProjectAssetTasks`. Combustible (`fuelTankId`, `fuelLiters`) solo si `requiresFuel`. |
| **5. Portes (`TAREAS - alt.`)** | `components/task-proccess/refilling_tab_five.dart` + `unloading_percent_buton_list.dart` | `CrewsDiaryCubit` + `MasterState.cropParcels` + `TasksCubit` | Solo si `task.isFillings`. Botones `%` `{25, 50, 75, 100}`, suma $\le 100\%$, pareja única `(crewDailyId, layerParcelCropId)`, guarda `recordedAt` en cada `TaskLogPlotDto`. Sin campo de kg. |
| **6. Horas (`TAREAS - 6/7`)** | `components/task-proccess/register_time_step_six.dart` | `TasksState.draftLog` (`regularHours`, `extraHours`) | Horas normales y extra. Si es último paso (`isUnproductive` o `isFillings`): guardado incremental `saveDraftAndRefresh` con **Terminar** / **Seleccionar otra tarea**. Si no, avanza a `PLOT`. |
| **7. Mapa (`TAREAS - 8`)** | `components/task-proccess/choose_plot_step_seven.dart` + `components/maps/plots_maps_component.dart` | `TasksState.plotLayerMode` + `MasterState.cropParcels` / `layerParcelIrrigations` | Solo si `!isUnproductive && !isFillings && !isTreatment`. `PlotLayerMode.crop` pinta `cropParcels` (`layerParcelCropId`); `PlotLayerMode.irrigation` pinta `layerParcelIrrigations` (`layerParcelIrrigationId`, `layerParcelCropId = null`). Al confirmar → `saveDraftAndRefresh`. |
| **8. Cierre (`RESUMEN - 9/10`)** | `components/task-proccess/all_ok_step_eight_tab.dart` | `TasksCubit.submitDayForValidation` (`bool allSynced`) | Muestra `RESUMEN - 9` **solo** si `allSynced == true` (confirmado por servidor); si es `false`, muestra `RESUMEN - 10` (*Cerrar* / *Volver a enviar*) manteniendo los partes visibles en `TAREAS - 2`. |
| **Encargado** | `pages/manager/manager_worker_diary_screen.dart` | `TasksCubit` + `MasterState.workers` | Reutiliza el nuevo `TasksCubit` pasando el `subjectId` del operario seleccionado (`currentUserId` sigue siendo el del encargado para respetar la regla de autoría en borrado). |
| **Tratamientos (`TRA-01..07`)** | *(Diferido a Fase 6)* | Depende de `RecipesCubit` + `WarehousesCubit` (`store_cubits/`) | Tablas Drift, DTOs y hook `TaskWizardStep.treatment` listos en Fase 5; bloqueo informativo en `TAREAS - 3` hasta conectar UI en Fase 6 usando `Assets.capacityLiters`. |

**Retirada a `app-2025/`:** Cuando `lib/core/cubits/tasks/` (`LegacyTasksCubit`) y los servicios legacy de partes (`worker_diary_services.dart`, etc.) queden con **0 referencias** en `lib/`, trasladarlos a `app-2025/lib/core/cubits/tasks/` y `app-2025/lib/services/`, retirándolos de `lib/core/cubits.dart`.

---

---

## 7. Criterio de Verificación

- [ ] **Tarea 0 (Delta Fase 4):** `TaskTypeDto.isIrrigation`, `TaskTypes.isIrrigation` y migración `if (from < 9)` con `schemaVersion => 9` en `AppDatabase`.
- [ ] **4 tablas Drift:** `TaskLogs` (`id` autoincremental + `serverId` nullable), `TaskLogPlots` (con `recordedAt`), `TaskLogTreatments` y `TaskLogTreatmentProducts` registradas en `AppDatabase` (`schemaVersion => 9`).
- [ ] **Strangler Fig Cubits:** Nuevo `TasksCubit` en `lib/core/store_cubits/tasks/` exportado en `store_cubits.dart`, coexistiendo con `LegacyTasksCubit` y retirando a `app-2025/` cuando quede sin referencias.
- [ ] **Sync Outbox:** `TasksRepository` coalesciendo mutaciones pendientes, invocando `SyncEngine.enqueueMutation` con `endpoint` + `method` y `TasksSyncHandler.prepare()`/`onSuccess()` conciliando `serverId`, `rowVersion` y `syncStatus` sin mutar PK local.
- [ ] **Blindaje `SyncEngine`:** `SyncEntityHandler` + `PreparedSyncRequest` operativos; los tests existentes de Fase 3 (`CrewsSyncHandler` / `SyncEngine`) pasan sin cambios y 1 test de cola mixta (`daily` + `task_log` + `task_log_delete`) verifica aislamiento independiente de `scopeKey` ante `409`/error.
- [ ] **Hidratación y Autoría:** `syncPendingFromServer`, `fetchAndCacheTaskLogDetail` y `deleteTaskLogOffline` validando `createdByUserId` + estado `DRAFT`/`REJECTED` + `DELETE /api/app/task-logs/{id}`.
- [ ] **Wizard completo (8 tabs):** Variantes `A` maquinaria, `B` `is_fillings` (`{25,50,75,100}` + `recordedAt` por línea), `C` `is_treatment` (hook + tests unitarios en Fase 5; UI en Fase 6), `D` manual (`Horas → Mapa` 1 parcela), `E` improductiva y `G6` con `PlotLayerMode.irrigation` operativas 100% offline, junto con `loadMonthSummary`, `loadDraftForEdit` y activos filtrados por `(project_id, task_id, category)`.


---

---

> **Anterior:** [5.4 TasksCubit y Strangler Fig](./5_4_tasks_cubit_y_strangler_fig.md) | [Índice](./00_indice.md)
