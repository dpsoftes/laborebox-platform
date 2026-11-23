# Fase 3: Creación de Cuadrillas, Asistencia y Pase de Lista Manual

**Objetivo:** Abordar el flujo de **creación de cuadrillas, asignación de trabajadores y pase de lista manual diario**, adaptando in-place los componentes existentes en `lib/screens/pages/manager/roll_call_crew_diary_main/` para conectarlos a `CrewsDiaryCubit`, persistiendo en **Drift SQLite** y encolando cambios en el **SyncOutbox**.

> [!NOTE]
> El reconocimiento facial biométrico queda retirado y archivado en `app-2025/`. El pase de lista se realiza de forma **100% manual** mediante selección y verificación de operarios en cuadrilla.

---

## 1. Endpoints Involucrados (Mock Local / OpenAPI 2026)

- `GET /api/crew-diaries/campaign/{id}/{date}`
- `GET /api/crews/campaign/{id}/workers`
- `POST /api/crews/quick-create`
- `POST /api/workers/quick-create`
- `POST /api/crew-diaries/{id}/save`

---

## 2. Pantallas y Componentes a Adaptar In-Place

- 📄 [`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary_main_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary_main_page.dart)
- 📄 [`lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/crews_list/views/crews_list_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/crews_list/views/crews_list_component.dart)
- 📄 [`lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/search_worker/views/search_worker_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/search_worker/views/search_worker_component.dart)
- 📄 [`lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_crew/views/new_crew_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_crew/views/new_crew_component.dart)
- 📄 [`lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_worker/views/new_worker_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/new_worker/views/new_worker_component.dart)
- 📄 [`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/views/crew_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/views/crew_component.dart)
- 📄 [`lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/workers_list_tasks/workers_with_tasks_list.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/screens/pages/manager/roll_call_crew_diary_main/crew_diary/crew/widgets/workers_list_tasks/workers_with_tasks_list.dart)

---

## 3. DTOs Inmutables (`lib/core/models/crews/`)

```dart
class WorkerAttendanceDto {
  final int id;
  final String name;
  final String surname;
  final String? avatarUrl;
  final String? nationalId; // DNI/NIE
  final bool isPresent;
  final double regularHours;
  final double extraHours;

  const WorkerAttendanceDto({
    required this.id,
    required this.name,
    required this.surname,
    this.avatarUrl,
    this.nationalId,
    this.isPresent = false,
    this.regularHours = 8.0,
    this.extraHours = 0.0,
  });

  String get fullName => '$name $surname'.trim();

  WorkerAttendanceDto copyWith({
    bool? isPresent,
    double? regularHours,
    double? extraHours,
  }) {
    return WorkerAttendanceDto(
      id: id,
      name: name,
      surname: surname,
      avatarUrl: avatarUrl,
      nationalId: nationalId,
      isPresent: isPresent ?? this.isPresent,
      regularHours: regularHours ?? this.regularHours,
      extraHours: extraHours ?? this.extraHours,
    );
  }

  factory WorkerAttendanceDto.fromJson(Map<String, dynamic> json) {
    return WorkerAttendanceDto(
      id: json['id'] as int? ?? 0,
      name: json['name']?.toString() ?? '',
      surname: json['surname']?.toString() ?? '',
      avatarUrl: json['avatar_url']?.toString(),
      nationalId: json['national_id']?.toString(),
      isPresent: json['is_present'] == true,
      regularHours: (json['regular_hours'] as num?)?.toDouble() ?? 8.0,
      extraHours: (json['extra_hours'] as num?)?.toDouble() ?? 0.0,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'name': name,
    'surname': surname,
    'avatar_url': avatarUrl,
    'national_id': nationalId,
    'is_present': isPresent,
    'regular_hours': regularHours,
    'extra_hours': extraHours,
  };
}

class CrewDto {
  final int id;
  final String name;
  final String? code;
  final List<WorkerAttendanceDto> members;

  const CrewDto({
    required this.id,
    required this.name,
    this.code,
    this.members = const [],
  });

  factory CrewDto.fromJson(Map<String, dynamic> json) {
    return CrewDto(
      id: json['id'] as int? ?? 0,
      name: json['name']?.toString() ?? '',
      code: json['code']?.toString(),
      members: (json['members'] as List<dynamic>?)
              ?.map((w) => WorkerAttendanceDto.fromJson(w as Map<String, dynamic>))
              .toList() ??
          [],
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'name': name,
    'code': code,
    'members': members.map((m) => m.toJson()).toList(),
  };
}
```

---

## 4. `CrewsDiaryCubit` con SSoT SQLite & Outbox (`lib/cubits/crews_diary/`)

```dart
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../core/network/http_client.dart';
import '../../core/database/app_database.dart';
import '../../core/sync/sync_engine.dart';
import '../../core/models/crews/crew_dto.dart';
import '../../core/models/crews/worker_attendance_dto.dart';

class CrewsDiaryState {
  final bool isLoading;
  final List<CrewDto> crews;
  final List<WorkerAttendanceDto> availableWorkers;
  final String? errorMessage;
  final DateTime selectedDate;

  const CrewsDiaryState({
    this.isLoading = false,
    this.crews = const [],
    this.availableWorkers = const [],
    this.errorMessage,
    required this.selectedDate,
  });

  CrewsDiaryState copyWith({
    bool? isLoading,
    List<CrewDto>? crews,
    List<WorkerAttendanceDto>? availableWorkers,
    String? errorMessage,
    DateTime? selectedDate,
  }) {
    return CrewsDiaryState(
      isLoading: isLoading ?? this.isLoading,
      crews: crews ?? this.crews,
      availableWorkers: availableWorkers ?? this.availableWorkers,
      errorMessage: errorMessage,
      selectedDate: selectedDate ?? this.selectedDate,
    );
  }
}

class CrewsDiaryCubit extends Cubit<CrewsDiaryState> {
  final ApiClient apiClient;
  final AppDatabase db;
  final SyncEngine syncEngine;

  CrewsDiaryCubit({
    required this.apiClient,
    required this.db,
    required this.syncEngine,
  }) : super(CrewsDiaryState(selectedDate: DateTime.now()));

  Future<void> loadDailyRollCall(int projectId, int campaignId, DateTime date) async {
    emit(state.copyWith(isLoading: true, errorMessage: null, selectedDate: date));
    try {
      // 1. Consulta reactiva a SQLite Local (Drift) evaluando el contexto temporal de calendario:
      // Se seleccionan trabajadores cuyo contrato esté vigente en la fecha de operación (selectedDate)
      final workers = await (db.select(db.workers)
            ..where((tbl) =>
                tbl.projectId.equals(projectId) &
                tbl.contractStartDate.isSmallerOrEqualValue(date) &
                (tbl.contractEndDate.isNull() | tbl.contractEndDate.isBiggerOrEqualValue(date))))
          .get();

      final workers = workers.map((w) => WorkerAttendanceDto(
        id: w.id,
        name: w.name,
        surname: w.surname,
        nationalId: w.nationalId,
        avatarUrl: w.avatarUrl,
        isPresent: false,
        regularHours: 8.0,
      )).toList();

      emit(state.copyWith(isLoading: false, availableWorkers: workers));
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
    }
  }

  void toggleWorkerAttendance(int workerId) {
    final updated = state.availableWorkers.map((w) {
      if (w.id == workerId) {
        return w.copyWith(isPresent: !w.isPresent);
      }
      return w;
    }).toList();

    emit(state.copyWith(availableWorkers: updated));
  }

  void updateWorkerHours(int workerId, {double? regularHours, double? extraHours}) {
    final updated = state.availableWorkers.map((w) {
      if (w.id == workerId) {
        return w.copyWith(
          regularHours: regularHours,
          extraHours: extraHours,
        );
      }
      return w;
    }).toList();

    emit(state.copyWith(availableWorkers: updated));
  }

  Future<void> saveCrewDiary(int projectId, int campaignId) async {
    emit(state.copyWith(isLoading: true));
    final clientUuid = DateTime.now().microsecondsSinceEpoch.toString(); // O uuid.v4()
    final payload = {
      'client_uuid': clientUuid,
      'project_id': projectId,
      'campaign_id': campaignId,
      'date': state.selectedDate.toIso8601String().split('T').first,
      'attendances': state.availableWorkers.map((w) => w.toJson()).toList(),
    };

    try {
      await apiClient.client.post('/api/crew-diaries/save', data: payload);
      emit(state.copyWith(isLoading: false));
    } catch (e) {
      // Offline fallback: Encolar en Outbox transaccional con client_uuid idempotente
      await syncEngine.enqueueMutation(
        endpoint: '/api/crew-diaries/save',
        method: 'POST',
        payload: payload,
        correlationId: clientUuid,
      );
      emit(state.copyWith(isLoading: false));
    }
  }
}
```

---

## 5. Traslado a `app-2025/` en esta Fase

```bash
mkdir -p app-2025/lib/services
mkdir -p app-2025/lib/entities
mkdir -p app-2025/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/scan

git mv lib/services/crew_services.dart app-2025/lib/services/crew_services.dart 2>/dev/null || true
git mv lib/services/worker_contract_services.dart app-2025/lib/services/worker_contract_services.dart 2>/dev/null || true
git mv lib/entities/crew.dart app-2025/lib/entities/crew.dart 2>/dev/null || true
git mv lib/entities/crew_worker.dart app-2025/lib/entities/crew_worker.dart 2>/dev/null || true
git mv lib/entities/worker_contract.dart app-2025/lib/entities/worker_contract.dart 2>/dev/null || true
git mv lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/scan/auto_face_scanner_page.dart app-2025/lib/screens/pages/manager/roll_call_crew_diary_main/roll_call/scan/ 2>/dev/null || true
```

---

## 6. Criterio de Verificación

- [ ] Creación de nueva cuadrilla manual operativa en `NewCrewComponent`.
- [ ] Búsqueda y pase de lista manual (presente/ausente, horas) funcionando con `CrewsDiaryCubit`.
- [ ] Guardado con soporte offline automático en `SyncOutboxTable`.
