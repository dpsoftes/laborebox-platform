# Fase 6.5: Vistas UI, Recuperación/Reutilización Legacy (`app-2025/` + `e078c66`) y Verificación

> **Anterior:** [6.4 Cubits y Strangler Fig](./6_4_cubits_y_strangler_fig.md) | [Índice](./00_indice.md)

---

## 1. Protección Obligatoria de Fase 3 (Pase de Lista)

> [!CAUTION]
> **No tocar las pantallas activas de Pase de Lista (Fase 3):**
> En `agrogenil-app/lib/`, los siguientes archivos pertenecen al flujo vivo de **Pasar lista** (`CrewsDiaryCubit`, ruta `/crew`):
> - `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/crew_page.dart`
> - `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/views/crew_component.dart`
> - `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/workers_list_tasks/workers_with_tasks_list.dart`
> - `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/workers_list_tasks/worker_with_task_card.dart`
>
> **Prohibido sobrescribirlos.** En Fase 3 (`cd2616a`/`3753334`), las pantallas antiguas de cierre de diario fueron sustituidas por Pase de Lista o movidas a `app-2025/`. Por tanto, en Fase 6 **recuperamos y adaptamos** ese código legacy hacia `crew_diary/batch_editor/` sin colisionar con `crew_diary/crew/`.

---

## 2. Cableado DI, Sync y Navegación (5 archivos existentes en `lib/`)

### 2.1. `lib/core/sync/sync_engine.dart` (L31)

Registrar el handler de lotes de cuadrilla junto a `TasksSyncHandler`:

```dart
registerHandler(CrewDailyBatchesSyncHandler(db: db, api: apiClient));
```

### 2.2. `lib/core/cubits.dart` (`BlocDependency.setBlocs()`)

Registrar las dependencias de Fase 6 en `getIt` y añadir `BlocProvider<CrewDailyBatchesCubit>` en el `MultiBlocProvider`. **Importante:** usar el `MasterCubit` nuevo con alias `master.MasterCubit` (`lib/core/store_cubits/master/master_cubit.dart`), **nunca** el legacy `lib/core/cubits/masters/master_cubit.dart`:

```dart
    if (!getIt.isRegistered<CrewDailyBatchesReadService>()) {
      getIt.registerLazySingleton<CrewDailyBatchesReadService>(
        () => CrewDailyBatchesReadService(getIt<AppDatabase>()),
      );
    }
    if (!getIt.isRegistered<CrewDailyBatchesRepository>()) {
      getIt.registerLazySingleton<CrewDailyBatchesRepository>(
        () => CrewDailyBatchesRepository(
          db: getIt<AppDatabase>(),
          api: getIt<ApiClient>(),
          syncEngine: getIt<SyncEngine>(),
          readService: getIt<CrewDailyBatchesReadService>(),
        ),
      );
    }
    if (!getIt.isRegistered<CrewDailyBatchDraftLoader>()) {
      getIt.registerLazySingleton<CrewDailyBatchDraftLoader>(
        () => CrewDailyBatchDraftLoader(
          db: getIt<AppDatabase>(),
          readService: getIt<CrewDailyBatchesReadService>(),
        ),
      );
    }
    if (!getIt.isRegistered<CrewDailyBatchValidator>()) {
      getIt.registerLazySingleton<CrewDailyBatchValidator>(
        () => CrewDailyBatchValidator(db: getIt<AppDatabase>()),
      );
    }
    if (!getIt.isRegistered<CrewDailyBatchesCubit>()) {
      getIt.registerLazySingleton<CrewDailyBatchesCubit>(
        () => CrewDailyBatchesCubit(
          repository: getIt<CrewDailyBatchesRepository>(),
          draftLoader: getIt<CrewDailyBatchDraftLoader>(),
          validator: getIt<CrewDailyBatchValidator>(),
        ),
      );
    }
```

Y dentro de la lista retornada de `BlocProvider`:

```dart
      BlocProvider<CrewDailyBatchesCubit>(
        create: (_) => getIt<CrewDailyBatchesCubit>(),
      ),
```

### 2.3. `lib/screens/routes.dart` (L65–67) y `lib/screens/screenBarrel.dart`

| Ruta en `lib/screens/routes.dart` | Widget (`lib/screens/screenBarrel.dart`) | Estado | Acción |
| :--- | :--- | :--- | :--- |
| `"/crews_diary_calendar"` | `CrewCalendarPage` | Ya registrada (`routes.dart:65`) | Mantener ruta; actualizar wrapper en `crew_calendar_page.dart`. |
| `"/crews_diary_crews_list"` | `CrewsDiaryCrewsListPage` | Ya registrada (`routes.dart:67`) | Mantener ruta; actualizar wrapper en `crews_diary_crews_list_page.dart`. |
| `"/crew_batches_list"` | `CrewBatchesListPage` | **Nueva** | Registrar en `lib/screens/routes.dart` y exportar en `lib/screens/screenBarrel.dart`. |
| `"/crew_batch_editor"` | `CrewBatchEditorPage` | **Nueva** | Registrar en `lib/screens/routes.dart` y exportar en `lib/screens/screenBarrel.dart`. |

### 2.4. `lib/screens/pages/manager/roll_call_crew_diary_main/views/crew_diary_main_component.dart` (L29)

- Dejar intacto el botón **Pasar lista** (`() => Navigator.of(context).pushNamed('/crews_list')`).
- Cambiar el callback vacío `() {}` del botón **Diario de cuadrillas** por:
  `() => Navigator.of(context).pushNamed('/crews_diary_calendar')`.

---

## 3. Guía Archivo por Archivo — Pantallas, Widgets y Diálogos (18 archivos)

> [!TIP]
> **Ya pre-extraído y preparado en `app-2025/fase_06_recuperado/crew_diary/`:**
> Los **12 archivos** de la sección `3.1` (3 extraídos de `git e078c66` + 9 copiados de `app-2025/`) ya están en `agrogenil-app/app-2025/fase_06_recuperado/crew_diary/` con sus nombres y subcarpetas finales (excluidos de `flutter analyze` por `analysis_options.yaml` hasta moverlos a `lib/`).
> **No hace falta ejecutar `git show`:** mueve/copia cada archivo a su destino bajo `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/`, aplica su ficha, y elimina `app-2025/fase_06_recuperado/` al terminar.

### 3.1. Los 12 archivos pre-extraídos (1 ficha por archivo)

1. **`calendar/views/crew_calendar_component.dart`**
   - **Mover:** `app-2025/fase_06_recuperado/crew_diary/calendar/views/crew_calendar_component.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/calendar/views/crew_calendar_component.dart` *(reemplaza stub)*
   - **Cubits:** `CrewDailyBatchesCubit`, `GlobalCubit` (para obtener `projectId` activo).
   - **Modelos / DTOs:** `CrewDailyBatchesState`, `CrewDailyCalendarItemDto`, `CrewCalendarDayStatus` (`red`, `orange`, `green`, `validated`).
   - **Eliminar (legacy):** `core/cubits/...`, `entities/...`, `components_services.dart`.
   - **Qué hacer:** al iniciar mes, llamar `loadCalendarMonth(projectId: ..., yearMonth: ...)`; pintar días según `CrewCalendarDayStatus`; al pulsar fecha, llamar `loadDayCrews(projectId: ..., workDate: ...)` y navegar a `'/crews_diary_crews_list'`.

2. **`crews_list/views/crews_diary_crews_list_component.dart`**
   - **Mover:** `app-2025/fase_06_recuperado/crew_diary/crews_list/views/crews_diary_crews_list_component.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crews_list/views/crews_diary_crews_list_component.dart` *(reemplaza stub)*
   - **Cubits:** `CrewDailyBatchesCubit`.
   - **Modelos / DTOs:** `CrewDailyBatchesState`, `CrewDailyByDateItemDto`, `CrewDayCompletionStatus`, `CrewDailyBatchSummaryDto`.
   - **Eliminar (legacy):** `core/cubits/...`, `entities/...`, `components_services.dart`, `navigation_servides.dart`.
   - **Qué hacer:** listar `state.crewsOfDay` (reutilizando `CrewSummaryCard` si aplica) con sus horas pendientes y estado (`CrewDayCompletionStatus`); al pulsar una cuadrilla, si `crew.batches.isEmpty` llamar `startNewBatch(projectId: ..., crewSummary: crew, workDate: state.selectedDate)` y navegar a `'/crew_batch_editor'`, y si `crew.batches.isNotEmpty` navegar a `'/crew_batches_list'` pasando `crew` en `arguments` (`Navigator.of(context).pushNamed('/crew_batches_list', arguments: crew)`).

3. **`batch_editor/views/crew_batch_editor_component.dart`**
   - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/views/crew_batch_editor_component.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/views/crew_batch_editor_component.dart` *(NO tocar `crew_diary/crew/views/crew_component.dart`)*
   - **Cubits:** `CrewDailyBatchesCubit`, `master.MasterCubit`.
   - **Modelos / DTOs:** `CrewDailyBatchesState`, `CrewDailyBatchDraft`, `TaskLogStatus`.
   - **Eliminar (legacy):** `core/cubits/...`, `entities/...`, `components_services.dart`, `dialog_services.dart`, `navigation_servides.dart`, `toast_services.dart`, y por completo las secciones/imports de `diary_data_*` (*Datos diarios*) y *Trabajadores fijos*.
   - **Qué hacer:** leer `state.activeBatch`; mostrar banner de `batch.rejectionReason` cuando `batch.status == TaskLogStatus.rejected` y bloquear inputs si `batch.isReadOnly`; botón **Documentos** abre `BatchDocumentsDialog`; renderizar en orden estricto: `BatchParcelDropdown` → `ChooseCrewTaskDialog` → `BatchEventualsDropdown` → `BatchEttDropdown` → `BatchMachineryDropdown` → `BatchFooterActions`.

4. **`batch_editor/widgets/batch_parcel_dropdown.dart`**
   - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/widgets/batch_parcel_dropdown.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/widgets/batch_parcel_dropdown.dart`
   - **Cubits:** `CrewDailyBatchesCubit`, `master.MasterCubit`.
   - **Modelos / DTOs:** `CropParcelDto` (`MasterState.cropParcels`), `CrewDailyBatchDraft`.
   - **Eliminar (legacy):** `plot_map_dto.dart`, `dialog_services.dart`, `toast_services.dart`.
   - **Qué hacer:** listar `MasterState.cropParcels`, deshabilitar u ocultar las parcelas incluidas en `state.blockedParcelIds` (regla `DUPLICATE_PARCEL_BATCH`), y al seleccionar llamar `selectParcel(layerParcelCropId: p.id, campaignId: campaignId, areaHa: p.areaHa)` (resolviendo `campaignId` desde el `FarmDto` asociado en `MasterState.farms` o la campaña activa en `GlobalCubit`, y respetando `isReadOnly`).

5. **`batch_editor/dialogs/choose_crew_task_dialog.dart`**
   - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/dialogs/choose_crew_task_dialog.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/dialogs/choose_crew_task_dialog.dart`
   - **Cubits:** `CrewDailyBatchesCubit`, `master.MasterCubit`.
   - **Modelos / DTOs:** `TaskDto` (`MasterState.tasks`).
   - **Eliminar (legacy):** `core/cubits/...`, `entities/...`, `toast_services.dart`.
   - **Qué hacer:** filtrar tareas estrictamente con `task.isCrewManualTask` (`requiresCrew && !requiresVehicle && !requiresImplement`) y llamar `updateDefaultTask(task.id)` al confirmar.

6. **`batch_editor/widgets/batch_eventuals_dropdown.dart`**
   - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/widgets/batch_eventuals_dropdown.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/widgets/batch_eventuals_dropdown.dart`
   - **Cubits:** `CrewDailyBatchesCubit`.
   - **Modelos / DTOs:** `CrewDailyBatchDraft`, `EventualLineDraft`.
   - **Eliminar (legacy):** `workers_with_tasks_list.dart`, `core/cubits/...`, `entities/...`.
   - **Qué hacer:** añadir icono **`+`** en la cabecera de la sección (visible si `!batch.isReadOnly`); al pulsarlo, llamar `loadRestorableEventuals()` y mostrar selector para recuperar cualquier eventual borrado o pendiente llamando `restoreOrAddEventual(item)`; renderizar `BatchEventualCard` por cada elemento de `batch.eventuals`.

7. **`batch_editor/widgets/batch_eventual_card.dart`**
   - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/widgets/batch_eventual_card.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/widgets/batch_eventual_card.dart`
   - **Cubits:** `CrewDailyBatchesCubit`, `master.MasterCubit`.
   - **Modelos / DTOs:** `EventualLineDraft`, `TaskDto`.
   - **Eliminar (legacy):** import a `roll_call_crew_diary_main/cubit/crews_diary_cubit.dart` y UI de horas extra.
   - **Qué hacer:** reutilizar `WorkerAvatar`; permitir editar `regularHours` y tarea PRL (`TaskDto.isCrewManualTask`) llamando `updateEventualLine(subjectId: ..., taskId: ..., regularHours: ...)`, y eliminar el ítem llamando `removeEventualLine(line.subjectId)`; deshabilitar controles si `isReadOnly`.

8. **`batch_editor/widgets/batch_ett_dropdown.dart`**
   - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/widgets/batch_ett_dropdown.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/widgets/batch_ett_dropdown.dart`
   - **Cubits:** `CrewDailyBatchesCubit`, `master.MasterCubit`.
   - **Modelos / DTOs:** `EttLineDraft`, `SupplierDto`, `TaskDto`.
   - **Eliminar (legacy):** `workers_with_tasks_list.dart`, `dialog_services.dart`, `navigation_servides.dart`, `entities/...`.
   - **Qué hacer:** listar `batch.ettItems` mostrando proveedor, `workersCount`, `nominalHours`, código/nombre de tarea (o aviso visual si `item.hasInvalidDefaultTaskWarning || item.taskId == null`), botón añadir → abrir `EttItemDialog`, editar/borrar por `item.lineId` (`upsertEttLine` / `removeEttLine(item.lineId)`), e icono visor de albarán → `resolveAttachment(...)` (ruta local o `url` + `fileName`).

9. **`batch_editor/dialogs/ett_item_dialog.dart`**
   - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/dialogs/ett_item_dialog.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/dialogs/ett_item_dialog.dart`
   - **Cubits:** `CrewDailyBatchesCubit`, `master.MasterCubit`.
   - **Modelos / DTOs:** `EttLineDraft`, `SupplierDto`, `SupplierType`, `TaskDto`.
   - **Eliminar (legacy):** `core/cubits/...`, `entities/...`, `dialog_services.dart`.
   - **Qué hacer:** selector de proveedor ETT (`SupplierType.ett` con asistentes en cuadrilla), inputs `workersCount` (`> 0` y `<= maxRollCallWorkers`) y `nominalHours` (`> 0`), selector de tarea filtrado por `TaskDto.isCrewManualTask && supplier.taskIds.contains(task.id)`, adjuntar/ver albarán (`localFilePath` / `fileId` / `fileName`), y al guardar devolver `EttLineDraft` para `upsertEttLine(...)`.

10. **`batch_editor/widgets/batch_machinery_dropdown.dart`**
    - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/widgets/batch_machinery_dropdown.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/widgets/batch_machinery_dropdown.dart`
    - **Cubits:** `CrewDailyBatchesCubit`, `master.MasterCubit`.
    - **Modelos / DTOs:** `ExternalMachineryAssetDraft`, `ExternalMachineryTaskLineDraft`, `AssetDto`, `TaskDto`.
    - **Eliminar (legacy):** `core/cubits/...`, `entities/...`.
    - **Qué hacer:** iniciar vacío con botón **Añadir servicio externo** → abrir `MachineryAssetDialog`; listar tarjetas de `batch.machineryItems` (activo, conductor si hay, tareas/horas, combustible si `isVehicle`), editar → `MachineryAssetDialog` + `upsertExternalMachineryAsset(...)`, borrar → `removeExternalMachineryAsset(item.vehicleAssetId)`, visor de albarán → `resolveAttachment(...)`.

11. **`batch_editor/dialogs/machinery_asset_dialog.dart`**
    - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/dialogs/machinery_asset_dialog.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/dialogs/machinery_asset_dialog.dart`
    - **Cubits:** `CrewDailyBatchesCubit`, `master.MasterCubit`.
    - **Modelos / DTOs:** `ExternalMachineryAssetDraft`, `ExternalMachineryTaskLineDraft`, `SupplierDto`, `AssetDto`, `AssetCategory`, `TankDto`, `TaskDto`, `LocalCrewDailyWorker`.
    - **Eliminar (legacy):** `core/cubits/...`, `entities/...`, `dialog_services.dart`, cualquier alta rápida de activo/texto libre.
    - **Qué hacer:** selector **Proveedor → Activo** (`MasterState.assets`); al elegir activo, llamar `loadExternalMachineryOperators(crewDailyLocalId: ..., providerSubjectId: ..., assetEmployeeSubjectId: asset.employeeSubjectId)` para precargar/filtrar conductor opcional (`MACHINERY_OPERATOR`); sub-lista inferior editable y borrable de `(Tarea ∩ supplier.taskIds ∩ asset.taskIds, Horas > 0)`; sección combustible (`totalFuelLiters`, `fuelFromOwnWarehouse`, selector `fuelTankId` de `MasterState.tanks`) **visible únicamente si `asset.category == AssetCategory.vehicle`**; adjuntar/ver albarán y confirmar con `upsertExternalMachineryAsset(...)`.

12. **`batch_editor/dialogs/batch_documents_dialog.dart`**
    - **Mover:** `app-2025/fase_06_recuperado/crew_diary/batch_editor/dialogs/batch_documents_dialog.dart` → `lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/dialogs/batch_documents_dialog.dart`
    - **Cubits:** `CrewDailyBatchesCubit`.
    - **Modelos / DTOs:** `CrewDailyBatchDraft`, `EttLineDraft`, `ExternalMachineryAssetDraft`.
    - **Eliminar (legacy):** `core/cubits/...`, `entities/...`, `navigation_servides.dart`, `toast_services.dart`.
    - **Qué hacer:** listar todos los albaranes adjuntos de `batch.ettItems` y `batch.machineryItems` (mostrando `fileName` o nombre de proveedor/activo) y abrir cada uno mediante `resolveAttachment(...)` (ruta local o `url` + `fileName`).

### 3.2. Wrappers `*Page` (4 archivos: 2 existentes + 2 nuevos)

13. **`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/calendar/crew_calendar_page.dart`** *(existente)*
    - Envolver el `Scaffold` con `CrewFlowStyle.theme(context)` y mantener `CrewCalendarComponent()`.
14. **`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crews_list/crews_diary_crews_list_page.dart`** *(existente)*
    - Envolver el `Scaffold` con `CrewFlowStyle.theme(context)` y mantener `CrewsDiaryCrewsListComponent()`.
15. **`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batches/crew_batches_list_page.dart`** *(nuevo)*
    - `StatelessWidget` envuelto en `CrewFlowStyle.theme(context)` que renderiza `CrewBatchesListComponent()`.
16. **`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/crew_batch_editor_page.dart`** *(nuevo)*
    - `StatelessWidget` envuelto en `CrewFlowStyle.theme(context)` que renderiza `CrewBatchEditorComponent()`.

### 3.3. Componentes UI Nuevos desde Cero (2 archivos)

17. **`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batches/views/crew_batches_list_component.dart`** *(Paso 4 del Flujo v2)*
    - **Cubits:** `CrewDailyBatchesCubit`.
    - **Modelos / DTOs:** `CrewDailyBatchesState`, `CrewDailyByDateItemDto`, `CrewDailyBatchSummaryDto`, `TaskLogStatus`.
    - **Qué hacer:** recibir `crew` (`CrewDailyByDateItemDto`) vía `ModalRoute.of(context)?.settings.arguments` (y resolver la versión actualizada por `crewDailyLocalId` desde `state.crewsOfDay` al volver); mostrar resumen de horas pendientes de la cuadrilla, listado de `crew.batches` con estado (`TaskLogStatus`) y `rejectionReason` si `REJECTED`; al pulsar un bloque, llamar `openExistingBatch(projectId: ..., crewSummary: crew, workDate: state.selectedDate, closureBatchUuid: b.closureBatchUuid)` y navegar a `'/crew_batch_editor'`; botón **`+ Nuevo bloque` siempre visible** (aunque no queden horas pendientes de eventuales/ETT) que llama `startNewBatch(projectId: ..., crewSummary: crew, workDate: state.selectedDate)` y navega a `'/crew_batch_editor'`.

18. **`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/batch_editor/widgets/batch_footer_actions.dart`** *(Pasos 5.6–5.7 del Flujo v2)*
    - **Cubits:** `CrewDailyBatchesCubit`.
    - **Modelos / DTOs:** `CrewDailyBatchDraft`, `TaskLogStatus`.
    - **Qué hacer:** campo numérico único **`Nº de Plantas`** (`updateTreesCount(...)`, nunca mostrar *Olivos*, *Remolques* ni *Camiones*); si `!batch.isReadOnly`, mostrar **Guardar** (`saveDraft()`), **Guardar y validar** (`submitForValidation()`) y, si `batch.canDelete` (`!batch.isNew && (DRAFT || REJECTED)`), botón **`Anular`** con diálogo de confirmación previa que llama `deleteActiveBatch()`. Si `batch.isReadOnly` (`PENDING_VALIDATION` o `VALIDATED`), mostrar banner de solo lectura.

### 3.4. Descartar de `app-2025/` y Widgets Compartidos en `lib/`

- **No recuperar de `app-2025/`:** `diary_data_dialog.dart`, `diary_data_card.dart`, `diary_data_dropdown.dart`, `workers_with_tasks_list.dart` (de `app-2025/`) y `crew_new_document_dialog.dart`.
- **Reutilizar desde `lib/screens/pages/manager/roll_call_crew_diary_main/widgets/`:** `CrewFlowStyle`, `CrewsSyncNotice`, `CrewSummaryCard` y `WorkerAvatar`.

---

## 4. Desviaciones Obligatorias respecto a Capturas Figma

Capturas Figma de referencia en `./capturas/`:
- [`encargado_09_diario_cuadrilla_seleccion.png`](./capturas/encargado_09_diario_cuadrilla_seleccion.png)
- [`encargado_10_diario_cuadrilla_detalle.png`](./capturas/encargado_10_diario_cuadrilla_detalle.png)
- [`encargado_11_diario_cuadrilla_servicios.png`](./capturas/encargado_11_diario_cuadrilla_servicios.png)

> [!IMPORTANT]
> **Prevalece esta tabla** frente a lo dibujado en `encargado_09`..`11.png`:
>
> | # | Pantalla / Captura | Qué muestra Figma | Qué se debe implementar (Regla vigente) |
> | :---: | :--- | :--- | :--- |
> | **1** | **Paso 4 (`encargado_09`)** | Al pulsar cuadrilla entra directo al detalle. | Si tiene `>= 1` bloque, mostrar `CrewBatchesListPage` con **bloques existentes**, **saldo pendiente** y **`+ Nuevo bloque` siempre visible**. |
> | **2** | **Parcela y Tarea (`encargado_10`)** | 1 parcela y selector genérico de tarea. | Parcela única `layer_parcel_crops` (bloquea `blockedParcelIds`; aporta `campaign_id` y `worked_area_ha`) + filtro PRL (`TaskDto.isCrewManualTask`). |
> | **3** | **Trabajadores fijos (`encargado_10`)** | Sección editable *Trabajadores fijos* con lápiz. | **Eliminada por completo**. |
> | **4** | **ETT (`encargado_11`)** | N.º de personas libre. | **Precarga automática en creación** por cuadrilla (validando `SupplierDto.taskIds` ∩ PRL o aviso visual) + visor de albarán; en edición solo lo guardado. |
> | **5** | **Maquinaria Externa (`encargado_11`)** | Texto libre, sin tarea, sin conductor ni depósito. | Vacío + añadir: `Proveedor → Activo (sin alta rápida) → Conductor MACHINERY_OPERATOR → sub-lista (Tarea + Horas) → Combustible solo si VEHICLE + depósito → Albarán`. |
> | **6** | **Datos diarios (`encargado_10`)** | Sección *Datos diarios* (*Olivos*, *Remolques*, *Camiones*). | **Eliminar sección "Datos diarios"**, *Remolques* y *Camiones*; dejar solo **`Nº de Plantas`** (`treesCount`) abajo. |
> | **7** | **Botones (`encargado_10`)** | Botón único de cierre de jornada. | **Guardar** (`DRAFT`), **Guardar y validar** (`PENDING_VALIDATION`), **Anular** con confirmación (`DRAFT`/`REJECTED`) y **solo lectura** (`PENDING_VALIDATION`/`VALIDATED`). |

---

## 5. Cierre Legacy (`app-2025/`)

- Cualquier archivo recuperado de `app-2025/` debe quedar **100 % limpio** de imports hacia `app-2025/`, `lib/core/http_services/`, `lib/services/`, `lib/core/cubits/`, `lib/core/models-dtos/`, `lib/entities/` o `lib/views/`.
- Si durante la integración quedan servicios, entidades o componentes legacy huérfanos en `lib/`, trasladarlos a `app-2025/` manteniendo la misma ruta relativa.

---

## 6. Checklist de Verificación

- [ ] **No regresión Fase 3:** el flujo de **Pasar lista** (`crew_diary/crew/crew_component.dart` y `CrewsDiaryCubit`) sigue intacto y operativo.
- [ ] `dart run build_runner build --delete-conflicting-outputs` ejecutado sin errores tras migrar Drift a `schemaVersion => 11`.
- [ ] `flutter analyze` con **0 errores** y **0 usos de `dynamic`** en DTOs/Repositorios/SyncHandlers/Cubits/Vistas de Fase 6.
- [ ] `flutter test` pasando pruebas unitarias de:
  - Migración Drift `v10 → v11` preservando `TaskLogs` existentes y permitiendo `subjectId = null`.
  - Calculadoras puras (`CrewBatchCalculators`): reparto proporcional exacto de `fuelLiters` por `regularHours` en `VEHICLE`, `resolveCrewCompletionStatus` y `resolveCalendarDayStatus`.
  - Cálculo al vuelo de horas pendientes (`OWN_WORKER` + `ETT_WORKER`, excluyendo `MACHINERY_OPERATOR`, cruce `FIXED` con `crewDailyId IS NULL`).
  - Unicidad de parcela por cuadrilla/día (`DUPLICATE_PARCEL_BATCH` en app y en sync).
  - Loader/Validator: creación vs. edición, `loadRestorableEventuals`, `Suppliers.taskIds` ∩ PRL, `ProjectAssetTasks`, tope agregado ETT por proveedor, `workersCount <= 0` y `MACHINERY_OPERATOR`.
  - Encolado FIFO en `SyncOutboxTable`: `UPLOAD_FILE` (Base64 + reconciliación `serverFileId`) antes de `UPSERT_CREW_BATCH`, y confirmación en **Anular**.
  - Manejo en `CrewDailyBatchesSyncHandler` de `409 TASK_LOG_LOCKED_BY_ADMIN` (refrescando estado real), `409 DUPLICATE_PARCEL_BATCH`, `409 ROW_VERSION_CONFLICT` y `422 ETT_WORKERS_EXCEED_ROLL_CALL`.
- [ ] Prueba manual E2E offline → online en emulador con creación, edición en `DRAFT`, envío a `PENDING_VALIDATION`, rechazo `REJECTED` y bloqueo en `VALIDATED`.
