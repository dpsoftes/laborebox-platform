# Fase 5.4: `TasksCubit` (`store_cubits/`) y Convivencia Strangler Fig

> **Anterior:** [5.3 Repositorio y SyncHandler](./5_3_repositorio_y_sync_handler.md) | [Índice](./00_indice.md) | **Siguiente:** [5.5 Vistas UI, Cierre Legacy y Verificación](./5_5_vistas_ui_cierre_legacy_y_verificacion.md)

---

## 5. `TasksCubit` y Puente Dinámico (`lib/core/store_cubits/tasks/`)

> **Arquitectura Strangler Fig (`store_cubits/` ↔ `cubits/`):**
> - El nuevo `TasksCubit` y `TasksState` viven en `lib/core/store_cubits/tasks/` y se exportan en `lib/core/store_cubits.dart`.
> - Registrar `TasksRepository` y `TasksCubit` en DI / `MultiBlocProvider`.
> - Mientras vistas no migradas en Fase 5 (`validate_tasks_page.dart`, etc.) sigan consumiendo el cubit antiguo, renombrar `lib/core/cubits/tasks/tasks_cubit.dart` a `LegacyTasksCubit` para evitar colisión de símbolos (mismo patrón que `LegacyCrewsDiaryCubit` en Fase 3).

### `tasks_state.dart`

```dart
import '../../models/master/master_models.dart';
import '../../models/tasks/task_log_dto.dart';

enum TaskWizardStep {
  machineryFuel, // requiresVehicle || requiresImplement || requiresFuel
  refilling,     // isFillings (bucle cuadrilla + parcela + %)
  treatment,     // isTreatment
  hours,         // regularHours + extraHours
  plotMap,       // !isUnproductive && !isFillings
}

enum PlotLayerMode { crop, irrigation }

class TasksState {
  final bool isLoading;
  final bool isSubmitting;
  final String selectedDate;
  final List<TaskLogMonthDaySummaryDto> monthSummary;
  final List<TaskLogPendingItemDto> dayPendingLogs;
  final double totalHoursDay;
  final TaskTypeDto? activeTaskType;
  final TaskDto? activeTask;
  final PlotLayerMode plotLayerMode;
  final List<AssetDto> allowedVehicles;
  final List<AssetDto> allowedImplements;
  final List<TaskWizardStep> activeSteps;
  final TaskLogDto? draftLog;
  final String? errorMessage;

  const TasksState({
    this.isLoading = false,
    this.isSubmitting = false,
    this.selectedDate = '',
    this.monthSummary = const [],
    this.dayPendingLogs = const [],
    this.totalHoursDay = 0.0,
    this.activeTaskType,
    this.activeTask,
    this.plotLayerMode = PlotLayerMode.crop,
    this.allowedVehicles = const [],
    this.allowedImplements = const [],
    this.activeSteps = const [],
    this.draftLog,
    this.errorMessage,
  });

  TasksState copyWith({
    bool? isLoading,
    bool? isSubmitting,
    String? selectedDate,
    List<TaskLogMonthDaySummaryDto>? monthSummary,
    List<TaskLogPendingItemDto>? dayPendingLogs,
    double? totalHoursDay,
    TaskTypeDto? activeTaskType,
    TaskDto? activeTask,
    PlotLayerMode? plotLayerMode,
    List<AssetDto>? allowedVehicles,
    List<AssetDto>? allowedImplements,
    List<TaskWizardStep>? activeSteps,
    TaskLogDto? draftLog,
    String? errorMessage,
  }) {
    return TasksState(
      isLoading: isLoading ?? this.isLoading,
      isSubmitting: isSubmitting ?? this.isSubmitting,
      selectedDate: selectedDate ?? this.selectedDate,
      monthSummary: monthSummary ?? this.monthSummary,
      dayPendingLogs: dayPendingLogs ?? this.dayPendingLogs,
      totalHoursDay: totalHoursDay ?? this.totalHoursDay,
      activeTaskType: activeTaskType ?? this.activeTaskType,
      activeTask: activeTask ?? this.activeTask,
      plotLayerMode: plotLayerMode ?? this.plotLayerMode,
      allowedVehicles: allowedVehicles ?? this.allowedVehicles,
      allowedImplements: allowedImplements ?? this.allowedImplements,
      activeSteps: activeSteps ?? this.activeSteps,
      draftLog: draftLog ?? this.draftLog,
      errorMessage: errorMessage,
    );
  }
}
```

### `tasks_cubit.dart`

```dart
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../models/master/master_models.dart';
import '../../models/tasks/task_log_dto.dart';
import '../../repositories/tasks_repository.dart';
import 'tasks_state.dart';

class TasksCubit extends Cubit<TasksState> {
  final TasksRepository repository;

  TasksCubit({required this.repository}) : super(const TasksState());

  /// Calcula dinámicamente los pasos del wizard según los booleanos `bool?` de TaskDto.
  static List<TaskWizardStep> resolveWizardSteps(TaskDto task) {
    final steps = <TaskWizardStep>[];
    if ((task.requiresVehicle ?? false) ||
        (task.requiresImplement ?? false) ||
        (task.requiresFuel ?? false)) {
      steps.add(TaskWizardStep.machineryFuel);
    }
    if (task.isFillings ?? false) {
      steps.add(TaskWizardStep.refilling);
    }
    if (task.isTreatment ?? false) {
      steps.add(TaskWizardStep.treatment);
    }
    steps.add(TaskWizardStep.hours);
    if (!(task.isUnproductive ?? false) &&
        !(task.isFillings ?? false) &&
        !(task.isTreatment ?? false)) {
      steps.add(TaskWizardStep.plotMap);
    }
    return steps;
  }

  /// Carga partes del día: hidrata desde servidor si hay red (best-effort) y lee SSoT SQLite.
  Future<void> loadDayPendingLogs({
    required int campaignId,
    required String workDate,
    required int subjectId,
    required int currentUserId,
  }) async {
    emit(state.copyWith(isLoading: true, selectedDate: workDate, errorMessage: null));
    try {
      try {
        await repository.syncPendingFromServer(
          campaignId: campaignId,
          workDate: workDate,
          subjectId: subjectId,
        );
      } catch (_) {
        // Offline o error de red: se continúa leyendo el SSoT local SQLite
      }
      final items = await repository.getPendingDayLogs(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
        currentUserId: currentUserId,
      );
      final total = items.fold<double>(0.0, (acc, i) => acc + i.totalHours);
      emit(state.copyWith(
        isLoading: false,
        dayPendingLogs: items,
        totalHoursDay: total,
      ));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  Future<void> loadMonthSummary({
    required int campaignId,
    required String yearMonth,
    required int subjectId,
  }) async {
    emit(state.copyWith(isLoading: true, errorMessage: null));
    try {
      final summary = await repository.loadMonthSummary(
        campaignId: campaignId,
        yearMonth: yearMonth,
        subjectId: subjectId,
      );
      emit(state.copyWith(isLoading: false, monthSummary: summary));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  Future<void> loadAllowedAssets({
    required int projectId,
    required int taskId,
  }) async {
    final vehicles = await repository.getAllowedAssets(
      projectId: projectId,
      taskId: taskId,
      category: AssetCategory.vehicle,
    );
    final implementsList = await repository.getAllowedAssets(
      projectId: projectId,
      taskId: taskId,
      category: AssetCategory.implement,
    );
    emit(state.copyWith(
      allowedVehicles: vehicles,
      allowedImplements: implementsList,
    ));
  }

  Future<void> loadDraftForEdit(
    int localId,
    TaskTypeDto taskType,
    TaskDto task, {
    int? serverId,
  }) async {
    var draft = await repository.loadFullTaskLog(localId);
    if ((draft == null || draft.plots.isEmpty) && serverId != null) {
      try {
        draft = await repository.fetchAndCacheTaskLogDetail(serverId) ?? draft;
      } catch (_) {}
    }
    if (draft == null) return;
    startTaskFlow(taskType, task, draft);
  }

  Future<void> deleteTaskLogOffline({
    required int localId,
    required int campaignId,
    required String workDate,
    required int subjectId,
    required int currentUserId,
  }) async {
    emit(state.copyWith(isSubmitting: true, errorMessage: null));
    try {
      await repository.deleteTaskLogOffline(localId, currentUserId: currentUserId);
      await loadDayPendingLogs(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
        currentUserId: currentUserId,
      );
      emit(state.copyWith(isSubmitting: false));
    } catch (e) {
      emit(state.copyWith(isSubmitting: false, errorMessage: e.toString()));
    }
  }

  void startTaskFlow(TaskTypeDto taskType, TaskDto task, TaskLogDto initialDraft) {
    emit(state.copyWith(
      activeTaskType: taskType,
      activeTask: task,
      plotLayerMode: (taskType.isIrrigation ?? false)
          ? PlotLayerMode.irrigation
          : PlotLayerMode.crop,
      activeSteps: resolveWizardSteps(task),
      draftLog: initialDraft,
      errorMessage: null,
    ));
  }

  Future<void> saveDraftAndRefresh(
    TaskLogDto dto, {
    required int currentUserId,
  }) async {
    emit(state.copyWith(isSubmitting: true, errorMessage: null));
    try {
      await repository.saveTaskLogOffline(dto);
      await loadDayPendingLogs(
        campaignId: dto.campaignId,
        workDate: dto.workDate,
        subjectId: dto.subjectId,
        currentUserId: currentUserId,
      );
      emit(state.copyWith(isSubmitting: false));
    } catch (e) {
      emit(state.copyWith(isSubmitting: false, errorMessage: e.toString()));
    }
  }

  /// Envía a validación y devuelve `true` solo si el servidor confirmó (para mostrar RESUMEN - 9 vs RESUMEN - 10).
  Future<bool> submitDayForValidation({
    required int campaignId,
    required String workDate,
    required int subjectId,
    required int currentUserId,
  }) async {
    emit(state.copyWith(isSubmitting: true, errorMessage: null));
    try {
      final allSynced = await repository.submitDayForValidation(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
      );
      await loadDayPendingLogs(
        campaignId: campaignId,
        workDate: workDate,
        subjectId: subjectId,
        currentUserId: currentUserId,
      );
      emit(state.copyWith(isSubmitting: false));
      return allSynced;
    } catch (e) {
      emit(state.copyWith(isSubmitting: false, errorMessage: e.toString()));
      return false;
    }
  }
}
```

### Alcance de flags secundarios en Fase 5

| Flag en `TaskDto` | Uso en Fase 5 |
| :--- | :--- |
| `requiresVehicle`, `requiresImplement`, `requiresFuel` | Activan `TaskWizardStep.machineryFuel` (`TAREAS - 4`) |
| `isFillings` | Activa `TaskWizardStep.refilling` (`TAREAS - alternativa`) y omite `plotMap` |
| `isTreatment` | Activa `TaskWizardStep.treatment` (hook en Fase 5; UI en Fase 6) y omite `plotMap` |
| `isUnproductive` | Omite `plotMap` (`TAREAS - 8`) |
| `requiresCrew`, `splitByCrews` | En `isFillings` gobierna `crew_daily_id` por origen; fuera de `isFillings` (ej. `101`, `103`) el reparto por cuadrillas se resuelve en Backend/CRM |
| `nextCampaign`, `isExternal`, `generatesDeliveryNote`, `splitByPlots` | Metadatos de imputación/costes en Backend y CRM (en Fase 5 `targetCampaignId`, `providerSubjectId`, `deliveryNoteId` quedan `null`; `splitByPlots` no tiene tareas activas en el catálogo actual) |

---

---

> **Anterior:** [5.3 Repositorio y SyncHandler](./5_3_repositorio_y_sync_handler.md) | [Índice](./00_indice.md) | **Siguiente:** [5.5 Vistas UI, Cierre Legacy y Verificación](./5_5_vistas_ui_cierre_legacy_y_verificacion.md)
