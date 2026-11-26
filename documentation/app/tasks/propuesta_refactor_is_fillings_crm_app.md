---
description: Propuesta de refactorización completa en laborebox-crm (Angular 21) y agrogenil-app (Flutter) derivada de los cambios en tablas maestras (tasks, assets, project_asset_tasks y layer_parcel_crop_irrigations)
---

# Propuesta de Refactorización — Tablas Maestras (`laborebox-crm` ↔ `agrogenil-app`)

Documento de análisis previo a cualquier edición de código, basado en el estado real verificado en `laborebox-crm/src/` y `agrogenil-app/lib/`, cubriendo **todos** los cambios propuestos en [`analisis_configuraciones_tareas_y_esquema.md`](./analisis_configuraciones_tareas_y_esquema.md):

1. `tasks`: nuevo flag `is_fillings` e índice único `(country_code, code)`.
2. `assets`: nuevos campos `category` (`AssetCategory`: `VEHICLE` | `IMPLEMENT` | `OTHER`) y `capacity_liters`.
3. `project_asset_tasks`: nueva tabla pivote `(project_asset_id, task_id)`.
4. `layer_parcel_crop_irrigations`: nueva tabla pivote de reparto geométrico `(layer_parcel_crop_id, layer_parcel_irrigation_id, overlap_area_ha, percentage)`.

---

## 1. Impacto y Refactorización en `laborebox-crm` (Angular 21 + Signals)

En el CRM, la arquitectura ya sigue el patrón `DTO ↔ WritableSignal ↔ TasksStore ↔ DpForm`, por lo que el impacto es acotado y directo:

### 1.1. DTO y Signal Mirror (`src/app/dtos/tasks/task.ts`)
- **`Task` (línea 23):** Añadir `is_fillings: boolean = false;` justo debajo de `split_by_plots: boolean = false;`.
- **`TaskSignal` (línea 61):** Añadir `is_fillings: WritableSignal<boolean> = signal(false);` justo debajo de `split_by_plots: WritableSignal<boolean> = signal(false);`.

### 1.2. Store (`src/app/core/store/tasks.store.ts`)
- **Sin cambios estructurales:** `loadTasks`, `loadTaskById`, `createTask` y `updateTask` ya serializan/deserializan genéricamente usando `Task` y `TaskSignal` (`toDto()` / `toSignal()`), por lo que `is_fillings` viajará automáticamente en `POST /api/tasks/list`, `POST /api/tasks`, `GET /api/tasks/{id}` y `PATCH /api/tasks/{id}`.

### 1.3. Diálogo de Detalle (`src/app/pages/tasks/task-globals/task-global-detail-dialog/`)
- **`task-global-detail-dialog.component.html` (líneas 111–130, bloque `.switches-longs-column`):** Añadir el switch debajo de `split_by_plots`:
  ```html
  <d-input
    [field]="task().is_fillings"
    [label]="lang.translate('TASKS.DETAIL.IS_FILLINGS_LABEL')"
    type="switch"
    labelPosition="right"
  />
  ```
- **`task-global-detail-dialog.component.ts`:** Sin cambios obligatorios (opcional: validar/deshabilitar si `is_unproductive` o `is_treatment` están activos).
- **`task-globals-list.component.html`:** Actualmente no muestra columnas de flags booleanos (solo `code`, `country_code`, `task_type_id`, `cost_units`, `concept`, `_project_count`, `is_active`), por lo que no requiere cambios.

### 1.4. Traducciones i18n (`public/assets/i18n/`)
- **`es.json` (bloque `TASKS.DETAIL`, junto a línea 1121):**
  `"IS_FILLINGS_LABEL": "Requiere bucle de llenado / portes (%)"`
- **`en.json` (bloque `TASKS.DETAIL`, junto a línea 354):**
  `"IS_FILLINGS_LABEL": "Requires filling loop (%)"`

---

## 2. Impacto y Refactorización en `agrogenil-app` (Flutter)

En la app móvil conviven dos capas (patrón *Strangler Fig*):

### 2.1. Diagnóstico del estado actual
1. **Capa Legacy (`lib/core/models-dtos/` + `lib/screens/`):**
   - `TaskDefinition` (`lib/core/models-dtos/taskDefinition.dart`) depende de `List<NeedType> needs` (`NONE`, `CONTAINERDATA`, `TREATMENT`, `LOCATIONDATA` en `lib/core/models-dtos/enums.dart:87`).
   - `ImputeTaskPage` (`lib/screens/pages/impute_task_page.dart:106-124`) decide el orden de pestañas (`tabOrders`) comprobando `_tc.currentTaskNeed.contains(NeedType.CONTAINERDATA / LOCATIONDATA / TREATMENT)`. Cuando contiene `NeedType.LOCATIONDATA`, abre `RefillingTab` (`lib/screens/components/task-proccess/refilling_tab_five.dart`) y salta `STEPSTASK.PLOT`.
2. **Capa Nueva Drift + Sync (`lib/core/database/` + `lib/core/repositories/`):**
   - `master_tables.dart` contiene `AuthUsers`, `Projects`, `Campaigns`, `CropParcels`, `Suppliers`, `Workers`, `SyncStates`, pero **aún no existen las tablas Drift `TaskTypes` ni `Tasks`** para persistir el catálogo de `POST /api/app/sync/bootstrap`.

### 2.2. Propuesta de refactorización por fases

1. **Drift SSoT (`lib/core/database/tables/master_tables.dart` + `app_database.dart`):**
   - Añadir las tablas `TaskTypes` y `Tasks` reflejando 1:1 `database_schema.dbml`, incluyendo en `Tasks`:
     ```dart
     BoolColumn get isFillings => boolean().withDefault(const Constant(false))();
     ```
   - Regenerar `app_database.g.dart` (`build_runner`).

2. **Sync Bootstrap (`lib/core/repositories/context_sync_repository_impl.dart` + `lib/core/network/sync_mock_definitions.dart`):**
   - Mapear `task_types` y `tasks` de la respuesta de `/api/app/sync/bootstrap` hacia Drift, leyendo `json['is_fillings'] as bool? ?? false`.
   - Actualizar los mocks de `sync_mock_definitions.dart` para incluir `is_fillings`.

3. **Puente Strangler Fig para el flujo de imputación (`TaskDefinition` / `ImputeTaskPage`):**
   - En lugar de esperar el array legacy `needs[]` del backend, calcular los pasos del flujo directamente desde los flags de la tabla `Tasks`:
     - `requiresVehicle || requiresImplement || requiresFuel` $\rightarrow$ activa `STEPSTASK.VEHICLE` (`NeedTackleStepFour`).
     - **`isFillings`** $\rightarrow$ activa `STEPSTASK.LOCATION` (`RefillingTab`, bucle de portes + prorrateo de horas) y salta `STEPSTASK.PLOT`.
     - `isTreatment` $\rightarrow$ activa el subflujo de tratamiento.
     - `!isUnproductive && !isFillings` $\rightarrow$ activa `STEPSTASK.PLOT` (`ChoosePlotStepOne`).

4. **Alineación funcional pendiente en `RefillingTab` / `Task104`:**
   - Revisar `lib/screens/components/task-proccess/refilling_tab_five.dart` y `lib/auxiliaires/task_104.dart` para asegurar que los porcentajes correspondan a `25 / 50 / 75 / 100` y se registre la hora del dispositivo (`recordedAt`) en cada porte.

---

## 3. Refactorización adicional derivada de `assets`, `project_asset_tasks` y `layer_parcel_crop_irrigations`

### 3.1. `assets` (`category` + `capacity_liters`)
- **`laborebox-crm`:**
  - `src/app/dtos/core/enums.ts` (`@core/enums`): añadir `AssetCategory` (`VEHICLE`, `IMPLEMENT`, `OTHER`) y `AssetCategoryDescription`.
  - `src/app/dtos/assets/asset.ts` (`Asset`, `AssetSignal`) y `src/app/dtos/assets/asset-dtos.ts` (`AssetListItemDto`, `CreateAssetRequest`, `UpdateAssetRequest`, `AvailableAssetDto`): añadir `category` y `capacity_liters` (`number | null`).
  - `src/app/pages/assets/asset-form-modal/asset-form-modal.component.ts/.html`: añadir selector de `category` y campo numérico `capacity_liters` (visible/opcional cuando `category === AssetCategory.IMPLEMENT`).
  - `public/assets/i18n/es.json` y `en.json`: claves para `AssetCategory` y `capacity_liters`.
- **`agrogenil-app`:**
  - Hoy no existe tabla `Assets` en Drift (`master_tables.dart`); solo el modelo legacy `Active` (`lib/core/models-dtos/active.dart`) con `capacity` y `type`. Al crear `Assets` en Drift + `SyncBootstrap`, incluir `category` y `capacityLiters` para filtrar `TAREAS - 4` y calcular tanques en `G5`.

### 3.2. `project_asset_tasks` (Activo ↔ Tareas por Proyecto)
- **`laborebox-crm`:**
  - `src/app/dtos/assets/asset-dtos.ts` (`AssignProjectAssetRequest` y DTO de listado de activos del proyecto): añadir `task_ids: number[]`.
  - `src/app/pages/projects/project-detail/resources-tab/asset-link-modal/asset-link-modal.component.ts/.html` (y edición en `resources-tab`): permitir seleccionar las tareas habilitadas para ese activo en el proyecto (`TasksStore.tasksByProject`).
  - `src/app/core/store/assets.store.ts`: soporte para guardar/actualizar `task_ids` del `project_asset`.
- **`agrogenil-app`:**
  - Al implementar `ProjectAssets` + `ProjectAssetTasks` en Drift + `SyncBootstrap`, filtrar los desplegables de vehículo y apero en `TAREAS - 4` y `aplicar tratamiento - 1` por `(project_id, task_id, category)`.

### 3.3. `layer_parcel_crop_irrigations` (Solape Riego → Cultivo)
- **`laborebox-crm`:**
  - `src/app/dtos/projects/layer-parcel-irrigation.ts` (`LayerParcelIrrigation`, `LayerParcelIrrigationSignal`): añadir `crop_overlaps` (análogo a `sigpac_overlaps: CropSigpacPlotOverlap[]`) con `layer_parcel_crop_id`, `overlap_area_ha` y `percentage` precalculados por el backend.
  - `src/app/pages/campaigns/editor/irrigation/campaign-irrigation.component.ts/.html`: mostrar en modo lectura el reparto `%` calculado sobre parcelas de cultivo al guardar/consultar la capa.
- **`agrogenil-app`:**
  - Sin impacto en campo (la app solo imputa al sector `layer_parcel_irrigations`; el reparto por `%` hacia `layer_parcel_crops` se resuelve en backend/CRM).

---

## 4. Resumen de archivos afectados

| Proyecto | Archivo | Tipo de cambio |
| :--- | :--- | :--- |
| **CRM** | `src/app/dtos/tasks/task.ts` | Añadir `is_fillings` en `Task` y `TaskSignal` |
| **CRM** | `src/app/pages/tasks/task-globals/task-global-detail-dialog/task-global-detail-dialog.component.html` | Añadir `<d-input type="switch">` para `is_fillings` |
| **CRM** | `src/app/dtos/core/enums.ts` + `src/app/dtos/assets/asset.ts` + `asset-dtos.ts` | Añadir `AssetCategory`, `category`, `capacity_liters` y `task_ids` en `project_assets` |
| **CRM** | `src/app/pages/assets/asset-form-modal/` + `resources-tab/asset-link-modal/` + `assets.store.ts` | Campos `category` / `capacity_liters` y selector de tareas por activo-proyecto |
| **CRM** | `src/app/dtos/projects/layer-parcel-irrigation.ts` + `campaign-irrigation.component.*` | Mostrar `crop_overlaps` (`overlap_area_ha`, `percentage`) |
| **CRM** | `public/assets/i18n/es.json` y `en.json` | Claves `IS_FILLINGS_LABEL`, `AssetCategory` y `capacity_liters` |
| **App** | `lib/core/database/tables/master_tables.dart` + `app_database.dart` | Añadir tablas Drift `TaskTypes`, `Tasks` (`isFillings`), `Assets` (`category`, `capacityLiters`), `ProjectAssets`, `ProjectAssetTasks` |
| **App** | `lib/core/repositories/context_sync_repository_impl.dart` (+ `sync_mock_definitions.dart`) | Persistir maestros de tareas y activos desde `syncBootstrap` |
| **App** | `lib/core/models-dtos/taskDefinition.dart` + `lib/screens/pages/impute_task_page.dart` | Derivar flujo desde flags de `Tasks` (`isFillings` $\rightarrow$ `RefillingTab`) y filtrar activos por `(task_id, category)` |
| **App** | `lib/screens/components/task-proccess/refilling_tab_five.dart` + `lib/auxiliaires/task_104.dart` | Alinear porcentajes `25/50/75/100` y timestamp por porte |
