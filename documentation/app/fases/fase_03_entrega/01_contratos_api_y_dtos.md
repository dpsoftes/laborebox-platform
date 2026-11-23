# 01. Contratos API Reales (`api_2026`) y DTOs Inmutables

## 1. Endpoints Reales en `api_2026`

| Acción                                    | Método y Ruta                                                  | Idempotencia / Concurrencia                                            |
| :----------------------------------------- | :-------------------------------------------------------------- | :--------------------------------------------------------------------- |
| Listar cuadrillas activas del proyecto     | `GET /api/projects/{projectId}/crews`                         | Solo lectura                                                           |
| Crear cuadrilla                            | `POST /api/projects/{projectId}/crews`                        | `Idempotency-Key` + `client_uuid`                                  |
| Leer diario de cuadrilla (Smart Clone)     | `GET /api/campaigns/{campaignId}/crews/{crewId}/daily/{date}` | Solo lectura                                                           |
| Guardar pase de lista completo             | `POST /api/campaigns/{campaignId}/crews/{crewId}/daily`       | `Idempotency-Key` + `client_uuid` + `row_version` (si actualiza) |
| Añadir / actualizar un operario en diario | `POST /api/crews/daily-workers`                               | `Idempotency-Key` + `client_uuid` + `row_version`                |
| Desasignar operario del diario             | `DELETE /api/crews/daily-workers/{id}`                        | `Idempotency-Key` + `row_version`                                  |
| Alta rápida de operario                   | `POST /api/workers/quick-create`                              | `Idempotency-Key` + `client_uuid` (Merge & Attach por DNI)         |

> **Advertencia de Enrutado:** No usar las constantes legacy `CREWS_*` de `lib/config/routing.dart`. Añadir estas rutas en `lib/core/network/api_endpoints.dart` dentro de `ApiEndpoints`:

```dart
  // Crews & Daily Roll Call (Fase 3)
  static const projectCrews = '/api/projects/{projectId}/crews';
  static const crewDailyRead = '/api/campaigns/{campaignId}/crews/{crewId}/daily/{date}';
  static const crewDailySave = '/api/campaigns/{campaignId}/crews/{crewId}/daily';
  static const crewDailyWorkers = '/api/crews/daily-workers';
  static const crewDailyWorkerDelete = '/api/crews/daily-workers/{id}';
  static const workerQuickCreate = '/api/workers/quick-create';
```

---

## 2. DTOs Inmutables (`lib/core/models/crews/`)

### `lib/core/models/crews/crew_dto.dart`

```dart
class CrewDto {
  final int? id;
  final String? clientUuid;
  final int projectId;
  final String code;
  final String name;
  final String? description;
  final bool isActive;
  final int rowVersion;

  const CrewDto({
    this.id,
    this.clientUuid,
    required this.projectId,
    required this.code,
    required this.name,
    this.description,
    this.isActive = true,
    this.rowVersion = 1,
  });

  CrewDto copyWith({
    int? id,
    String? clientUuid,
    int? projectId,
    String? code,
    String? name,
    String? description,
    bool? isActive,
    int? rowVersion,
  }) {
    return CrewDto(
      id: id ?? this.id,
      clientUuid: clientUuid ?? this.clientUuid,
      projectId: projectId ?? this.projectId,
      code: code ?? this.code,
      name: name ?? this.name,
      description: description ?? this.description,
      isActive: isActive ?? this.isActive,
      rowVersion: rowVersion ?? this.rowVersion,
    );
  }

  factory CrewDto.fromJson(Map<String, dynamic> json) {
    return CrewDto(
      id: json['id'] as int?,
      clientUuid: json['client_uuid'] as String?,
      projectId: json['project_id'] as int,
      code: json['code'] as String? ?? '',
      name: json['name'] as String? ?? '',
      description: json['description'] as String?,
      isActive: json['is_active'] as bool? ?? true,
      rowVersion: json['row_version'] as int? ?? 1,
    );
  }

  Map<String, dynamic> toCreateJson() => {
    if (clientUuid != null) 'client_uuid': clientUuid,
    'name': name,
    if (description != null) 'description': description,
  };
}
```

### `lib/core/models/crews/crew_daily_worker_dto.dart`

```dart
class CrewDailyWorkerDto {
  final int? id;
  final String? clientUuid;
  final int? crewDailyId;
  final int subjectId;
  final int? contractId;
  final String workerType; // FIXED, EVENTUAL, EXTERNAL
  final String attendanceStatus; // PRESENT, ABSENT, JUSTIFIED, LATE
  final double standardHours;
  final double actualHours;
  final double extraHours;
  final String? notes;
  final int rowVersion;

  const CrewDailyWorkerDto({
    this.id,
    this.clientUuid,
    this.crewDailyId,
    required this.subjectId,
    this.contractId,
    this.workerType = 'EVENTUAL',
    this.attendanceStatus = 'PRESENT',
    this.standardHours = 8.0,
    this.actualHours = 8.0,
    this.extraHours = 0.0,
    this.notes,
    this.rowVersion = 1,
  });

  CrewDailyWorkerDto copyWith({
    int? id,
    String? clientUuid,
    int? crewDailyId,
    int? subjectId,
    int? contractId,
    String? workerType,
    String? attendanceStatus,
    double? standardHours,
    double? actualHours,
    double? extraHours,
    String? notes,
    int? rowVersion,
  }) {
    return CrewDailyWorkerDto(
      id: id ?? this.id,
      clientUuid: clientUuid ?? this.clientUuid,
      crewDailyId: crewDailyId ?? this.crewDailyId,
      subjectId: subjectId ?? this.subjectId,
      contractId: contractId ?? this.contractId,
      workerType: workerType ?? this.workerType,
      attendanceStatus: attendanceStatus ?? this.attendanceStatus,
      standardHours: standardHours ?? this.standardHours,
      actualHours: actualHours ?? this.actualHours,
      extraHours: extraHours ?? this.extraHours,
      notes: notes ?? this.notes,
      rowVersion: rowVersion ?? this.rowVersion,
    );
  }

  factory CrewDailyWorkerDto.fromJson(Map<String, dynamic> json) {
    return CrewDailyWorkerDto(
      id: json['id'] as int?,
      clientUuid: json['client_uuid'] as String?,
      crewDailyId: json['crew_daily_id'] as int?,
      subjectId: json['subject_id'] as int,
      contractId: json['contract_id'] as int?,
      workerType: json['worker_type'] as String? ?? 'EVENTUAL',
      attendanceStatus: json['attendance_status'] as String? ?? 'PRESENT',
      standardHours: (json['standard_hours'] as num?)?.toDouble() ?? 8.0,
      actualHours: (json['actual_hours'] as num?)?.toDouble() ?? 8.0,
      extraHours: (json['extra_hours'] as num?)?.toDouble() ?? 0.0,
      notes: json['notes'] as String?,
      rowVersion: json['row_version'] as int? ?? 1,
    );
  }

  Map<String, dynamic> toJson({bool includeRowVersion = false}) => {
    if (clientUuid != null) 'client_uuid': clientUuid,
    if (crewDailyId != null) 'crew_daily_id': crewDailyId,
    'subject_id': subjectId,
    if (contractId != null) 'contract_id': contractId,
    'worker_type': workerType,
    'attendance_status': attendanceStatus,
    'standard_hours': standardHours,
    'actual_hours': actualHours,
    'extra_hours': extraHours,
    if (notes != null) 'notes': notes,
    if (includeRowVersion) 'row_version': rowVersion,
  };
}
```

### `lib/core/models/crews/crew_daily_dto.dart`

```dart
import 'crew_daily_worker_dto.dart';

class CrewDailyDto {
  final int? id;
  final String? clientUuid;
  final int crewId;
  final int campaignId;
  final String date; // YYYY-MM-DD
  final int? foremanSubjectId;
  final String status; // OPEN, CLOSED, VALIDATED
  final String? notes;
  final int rowVersion;
  final List<CrewDailyWorkerDto> workers;

  const CrewDailyDto({
    this.id,
    this.clientUuid,
    required this.crewId,
    required this.campaignId,
    required this.date,
    this.foremanSubjectId,
    this.status = 'OPEN',
    this.notes,
    this.rowVersion = 1,
    this.workers = const [],
  });

  CrewDailyDto copyWith({
    int? id,
    String? clientUuid,
    int? crewId,
    int? campaignId,
    String? date,
    int? foremanSubjectId,
    String? status,
    String? notes,
    int? rowVersion,
    List<CrewDailyWorkerDto>? workers,
  }) {
    return CrewDailyDto(
      id: id ?? this.id,
      clientUuid: clientUuid ?? this.clientUuid,
      crewId: crewId ?? this.crewId,
      campaignId: campaignId ?? this.campaignId,
      date: date ?? this.date,
      foremanSubjectId: foremanSubjectId ?? this.foremanSubjectId,
      status: status ?? this.status,
      notes: notes ?? this.notes,
      rowVersion: rowVersion ?? this.rowVersion,
      workers: workers ?? this.workers,
    );
  }

  factory CrewDailyDto.fromJson(Map<String, dynamic> json) {
    return CrewDailyDto(
      id: json['id'] as int?,
      clientUuid: json['client_uuid'] as String?,
      crewId: json['crew_id'] as int,
      campaignId: json['campaign_id'] as int,
      date: json['date'] as String? ?? '',
      foremanSubjectId: json['foreman_subject_id'] as int?,
      status: json['status'] as String? ?? 'OPEN',
      notes: json['notes'] as String?,
      rowVersion: json['row_version'] as int? ?? 1,
      workers: (json['workers'] as List<dynamic>? ?? const [])
          .map((w) => CrewDailyWorkerDto.fromJson(w as Map<String, dynamic>))
          .toList(),
    );
  }

  Map<String, dynamic> toSyncJson({bool includeRowVersion = false}) => {
    if (clientUuid != null) 'client_uuid': clientUuid,
    if (foremanSubjectId != null) 'foreman_subject_id': foremanSubjectId,
    'status': status,
    if (notes != null) 'notes': notes,
    if (includeRowVersion) 'row_version': rowVersion,
    'workers': workers
        .map((w) => w.toJson(includeRowVersion: includeRowVersion))
        .toList(),
  };
}
```
