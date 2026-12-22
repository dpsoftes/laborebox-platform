# Fase 5bis: Corrección de `is_irrigation` (`task_types` $\rightarrow$ `tasks`) en `agrogenil-app`

**Objetivo:** Documento complementario a [Fase 5: Diario de Tareas, Imputación (`task_logs*`), Tratamientos y Flujo `is_fillings`](fase_05_diario_tareas_imputacion_flujo_104.md) que traslada el flag booleano `is_irrigation` desde `TaskTypeDto` / `TaskTypes` hacia `TaskDto` / `Tasks`, alineando la app móvil con la actualización de contratos y backend.

> **Contratos actualizados:** [`swagger_es.yml`](../../contratos/swagger_es.yml) · [`database_schema.dbml`](../../contratos/database_schema.dbml) · [`clickup_mover_is_irrigation_a_tasks.md`](../../clickup/backend/tasks/clickup_mover_is_irrigation_a_tasks.md)

---

## 1. Motivo del cambio

En la redacción original de Fase 5, `is_irrigation` se definió a nivel de `task_types` (`TaskTypeDto` / `TaskTypes`), mientras que todos los flags que gobiernan el comportamiento del wizard y la validación de partes (`is_unproductive`, `is_treatment`, `is_fillings`, `split_by_plots`, etc.) viven en `tasks`.

Además, `is_irrigation = true` (imputa sobre `layer_parcel_irrigations` con `layer_parcel_crop_id = null`) es **mutuamente excluyente** con `is_fillings = true` (imputa sobre `crew_daily_id + layer_parcel_crop_id + allocated_percentage > 0`). Al mover `is_irrigation` a `tasks`:

1. Backend blinda la exclusión mutua en la misma tabla (`CHECK (NOT (is_irrigation = 1 AND is_fillings = 1))` y error `422` en `POST/PATCH /api/tasks`).
2. `TasksCubit` y `TaskDto` concentran en una sola entidad todas las decisiones de flujo del wizard sin depender de `taskType.isIrrigation`.

---

## 2. Sustitución de la Tarea 0 (Sección 0 de Fase 5, puntos 1–4)

> **Reemplaza** los puntos 1 al 4 de la [Sección 0 de Fase 5](fase_05_diario_tareas_imputacion_flujo_104.md#0-tarea-0-primera-tarea-de-fase-5-delta-sobre-fase-4). El punto 5 (`SyncEntityHandler` + `SyncEngine`) **se mantiene sin cambios**.

1. **NO modificar `TaskTypeDto` ni `TaskTypes`:**
   - `lib/core/models/master/task_type_dto.dart` y `class TaskTypes` en `lib/core/database/tables/master_tables.dart` **no llevan `isIrrigation`**.

2. **`lib/core/models/master/task_dto.dart`:**
   - Añadir `final bool isIrrigation;` (valor por defecto `this.isIrrigation = false` en constructor).
   - En `fromJson`: `isIrrigation: json['is_irrigation'] as bool? ?? false,`.
   - En `toJson()`: `'is_irrigation': isIrrigation,`.

   ```dart
   final bool isFillings;
   final bool isIrrigation;

   const TaskDto({
     // ...
     this.isFillings = false,
     this.isIrrigation = false,
   });
   ```

3. **`lib/core/database/tables/master_tables.dart` (`class Tasks`):**
   - Añadir la columna junto a `isFillings`:

   ```dart
   BoolColumn get isFillings => boolean().withDefault(const Constant(false))();
   BoolColumn get isIrrigation => boolean().withDefault(const Constant(false))();
   ```

4. **`lib/core/database/app_database.dart` (`schemaVersion => 9`):**
   - En `if (from < 9)`, añadir `tasks.isIrrigation` (en lugar de `taskTypes.isIrrigation`) junto con la creación de las 4 tablas transaccionales de `task_logs*`:

   ```dart
   if (from < 9) {
     await m.addColumn(tasks, tasks.isIrrigation);
     // + creación de TaskLogs, TaskLogPlots, TaskLogTreatments, TaskLogTreatmentProducts
   }
   ```

   > **Nota si un entorno local de desarrollo ya migró a `schemaVersion = 9` con `task_types.is_irrigation`:** dado que `lib/core/database/app_database.dart` en `main` sigue en `schemaVersion => 8` y ni `TaskTypes` ni `TaskTypeDto` tienen aún `isIrrigation`, basta aplicar `schemaVersion => 9` directamente sobre `tasks`. Si algún desarrollador hubiera aplicado un prototipo previo en un emulador local, debe limpiar datos de la app / reinstalar en el emulador (o subir a `v10` en local) antes de probar.

5. **`lib/core/mappers/context_sync_mapper.dart`:**
   - Mapear `isIrrigation: Value(dto.isIrrigation)` dentro de `TasksCompanion` al persistir `tasks[]` (`bootstrap`, `delta` y `catalogs`), y **no** en `TaskTypesCompanion`.

---

## 3. Ajuste en `TasksCubit::startTaskFlow` (Sección 6 de Fase 5)

**Reemplaza** las líneas 1360–1371 de la Sección 6 en [Fase 5](fase_05_diario_tareas_imputacion_flujo_104.md):

```dart
void startTaskFlow(TaskTypeDto taskType, TaskDto task, TaskLogDto initialDraft) {
  emit(state.copyWith(
    activeTaskType: taskType,
    activeTask: task,
    plotLayerMode: task.isIrrigation
        ? PlotLayerMode.irrigation
        : PlotLayerMode.crop,
    activeSteps: resolveWizardSteps(task),
    draftLog: initialDraft,
    errorMessage: null,
  ));
}
```

### Invariante de dominio (`isIrrigation` vs `isFillings`)

- Si `task.isIrrigation == true`, el backend garantiza que `task.isFillings == false` (restricción `CHECK` en MySQL y `422` en `POST/PATCH /api/tasks`).
- Por tanto, `TaskWizardStep.refilling` (`task.isFillings`) y `PlotLayerMode.irrigation` (`task.isIrrigation`) nunca compiten en un mismo flujo.

---

## 4. Ajuste en `TaskLogDto` / Respuestas y `bootstrap` (Sección 8 de Fase 5)

1. **`GET /api/app/task-logs/{id}` y `POST /api/app/task-logs`:**
   - El objeto anidado `data.task` serializado por `TaskLogAppResource` expone `'is_irrigation': <bool>` (junto a `'is_fillings'`), consumido directamente por `TaskDto.fromJson`.
   - En los mocks temporales de la Sección 8 (`mock_definitions.dart`), incluir `'is_irrigation': false` dentro de `data.task` en la respuesta mock de `GET /api/app/task-logs/{id}`.
2. **Recordatorio de contrato en `POST /api/app/sync/bootstrap`:**
   - Enviar únicamente `{"project_id": <int>}` (sin `campaign_id`, que el backend no valida ni utiliza en `SyncBootstrapRequest`).

---

## 5. Checklist de verificación actualizado (sustituye el primer ítem de la Sección 7)

- [ ] **Tarea 0 (Delta Fase 4 corregida):** `TaskDto.isIrrigation`, `Tasks.isIrrigation`, migración `if (from < 9)` con `addColumn(tasks, tasks.isIrrigation)` + mapeo en `ContextSyncMapper` (`tasks[]`), sin tocar `TaskTypeDto` ni `TaskTypes`.
- [ ] **`TasksCubit.startTaskFlow`:** resuelve `PlotLayerMode.irrigation` leyendo `task.isIrrigation` (no `taskType.isIrrigation`).
- [ ] **`dart run build_runner build --delete-conflicting-outputs`** regenera `app_database.g.dart` sin errores y `flutter analyze` / `flutter test` pasan en verde.
