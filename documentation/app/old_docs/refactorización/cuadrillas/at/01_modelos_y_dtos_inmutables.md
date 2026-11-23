# Especificación Técnica: Modelos de Datos y DTOs Inmutables (Cuadrillas)

> **Tipo de Documento:** Especificación Técnica de Código (DTOs y Enums)  
> **Ubicación:** `agrogenil-app/documentation/refactorización/cuadrillas/at/01_modelos_y_dtos_inmutables.md`  
> **Directorio Destino en Código:** `lib/core/models/crews/`  
> **Alineación:** 100% idéntico a [`swagger_es.yml`](file:///d:/program/node/laborebox/documentation/swagger_es.yml) y ClickUp (`endpoints_clickup.md` y `db_clickup.md`)

---

## 1. Principios de Arquitectura para el Desarrollador

1. **Inmutabilidad Absoluta:** Todas las clases deben ser `immutable`, con campos `final` y constructores `const`.
2. **Comparabilidad por Valor:** Implementar `Equatable` en todos los modelos para optimizar las reconstrucciones de BLoC/Cubit.
3. **Mapeo de Red (`snake_case` $\leftrightarrow$ `camelCase`):** Los métodos `fromJson` y `toJson` deben mapear exactamente contra las claves del backend 2026.
4. **Soporte Offline (`client_uuid`):** Todo DTO susceptible de crearse o editarse offline debe incorporar el campo `client_uuid` para reconciliar con Drift y el backend.

---

## 2. Catálogo de Enums (`lib/core/models/crews/crew_enums.dart`)

```dart
/// Estado de la jornada diaria de cuadrilla
enum CrewDailyStatus {
  open('OPEN'),
  closed('CLOSED'),
  validated('VALIDATED');

  final String value;
  const CrewDailyStatus(this.value);

  static CrewDailyStatus fromString(String? val) {
    return CrewDailyStatus.values.firstWhere(
      (e) => e.value == (val ?? '').toUpperCase(),
      orElse: () => CrewDailyStatus.open,
    );
  }
}

/// Estado de asistencia individual del trabajador
enum AttendanceStatus {
  present('PRESENT'),
  absent('ABSENT'),
  justifiedAbsence('JUSTIFIED_ABSENCE');

  final String value;
  const AttendanceStatus(this.value);

  static AttendanceStatus fromString(String? val) {
    return AttendanceStatus.values.firstWhere(
      (e) => e.value == (val ?? '').toUpperCase(),
      orElse: () => AttendanceStatus.absent,
    );
  }
}

/// Tipología de relación laboral del operario en la cuadrilla
enum WorkerType {
  fixed('FIXED'),
  eventual('EVENTUAL'),
  external('EXTERNAL');

  final String value;
  const WorkerType(this.value);

  static WorkerType fromString(String? val) {
    return WorkerType.values.firstWhere(
      (e) => e.value == (val ?? '').toUpperCase(),
      orElse: () => WorkerType.eventual,
    );
  }
}

/// Estado de validación por RRHH para operarios dados de alta en campo
enum HrValidationStatus {
  pendingValidation('PENDING_VALIDATION'),
  validated('VALIDATED'),
  rejected('REJECTED');

  final String value;
  const HrValidationStatus(this.value);

  static HrValidationStatus fromString(String? val) {
    return HrValidationStatus.values.firstWhere(
      (e) => e.value == (val ?? '').toUpperCase(),
      orElse: () => HrValidationStatus.pendingValidation,
    );
  }
}
```

---

## 3. DTO de Cuadrilla Maestra (`lib/core/models/crews/crew_dto.dart`)

Representa la cuadrilla permanente del proyecto (`GET /api/projects/{projectId}/crews`).

```dart
import 'package:equatable/equatable.dart';

class CrewDto extends Equatable {
  final int id;
  final String clientUuid;
  final int projectId;
  final String code; // CUA-01
  final String name;
  final bool isActive;

  const CrewDto({
    required this.id,
    required this.clientUuid,
    required this.projectId,
    required this.code,
    required this.name,
    this.isActive = true,
  });

  factory CrewDto.fromJson(Map<String, dynamic> json) {
    return CrewDto(
      id: json['id'] as int? ?? 0,
      clientUuid: json['client_uuid']?.toString() ?? '',
      projectId: json['project_id'] as int? ?? 0,
      code: json['code']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      isActive: json['is_active'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'client_uuid': clientUuid,
    'project_id': projectId,
    'code': code,
    'name': name,
    'is_active': isActive,
  };

  CrewDto copyWith({
    int? id,
    String? clientUuid,
    int? projectId,
    String? code,
    String? name,
    bool? isActive,
  }) {
    return CrewDto(
      id: id ?? this.id,
      clientUuid: clientUuid ?? this.clientUuid,
      projectId: projectId ?? this.projectId,
      code: code ?? this.code,
      name: name ?? this.name,
      isActive: isActive ?? this.isActive,
    );
  }

  @override
  List<Object?> get props => [id, clientUuid, projectId, code, name, isActive];
}
```

---

## 4. DTO de Trabajador en Cuadrilla (`lib/core/models/crews/crew_daily_worker_dto.dart`)

Representa la asistencia individual y las horas de un trabajador en la jornada.

```dart
import 'package:equatable/equatable.dart';
import 'crew_enums.dart';

class CrewDailyWorkerDto extends Equatable {
  final int id;
  final String clientUuid;
  final int crewDailyId;
  final int subjectId;
  final int? contractId;
  final String workerName;
  final String workerSurname;
  final String? workerDni;
  final String? avatarUrl;
  final WorkerType workerType;
  final AttendanceStatus attendanceStatus;
  final double regularHours;
  final double extraHours;

  const CrewDailyWorkerDto({
    required this.id,
    required this.clientUuid,
    required this.crewDailyId,
    required this.subjectId,
    this.contractId,
    required this.workerName,
    required this.workerSurname,
    this.workerDni,
    this.avatarUrl,
    this.workerType = WorkerType.eventual,
    this.attendanceStatus = AttendanceStatus.present,
    this.regularHours = 8.0,
    this.extraHours = 0.0,
  });

  String get fullName => '$workerName $workerSurname'.trim();
  bool get isPresent => attendanceStatus == AttendanceStatus.present;

  factory CrewDailyWorkerDto.fromJson(Map<String, dynamic> json) {
    return CrewDailyWorkerDto(
      id: json['id'] as int? ?? 0,
      clientUuid: json['client_uuid']?.toString() ?? '',
      crewDailyId: json['crew_daily_id'] as int? ?? 0,
      subjectId: json['subject_id'] as int? ?? 0,
      contractId: json['contract_id'] as int?,
      workerName: json['worker_name']?.toString() ?? '',
      workerSurname: json['worker_surname']?.toString() ?? '',
      workerDni: json['worker_dni']?.toString(),
      avatarUrl: json['avatar_url']?.toString(),
      workerType: WorkerType.fromString(json['worker_type']?.toString()),
      attendanceStatus: AttendanceStatus.fromString(json['attendance_status']?.toString()),
      regularHours: (json['regular_hours'] as num?)?.toDouble() ?? 8.0,
      extraHours: (json['extra_hours'] as num?)?.toDouble() ?? 0.0,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'client_uuid': clientUuid,
    'crew_daily_id': crewDailyId,
    'subject_id': subjectId,
    'contract_id': contractId,
    'worker_name': workerName,
    'worker_surname': workerSurname,
    'worker_dni': workerDni,
    'avatar_url': avatarUrl,
    'worker_type': workerType.value,
    'attendance_status': attendanceStatus.value,
    'regular_hours': regularHours,
    'extra_hours': extraHours,
  };

  CrewDailyWorkerDto copyWith({
    int? id,
    String? clientUuid,
    int? crewDailyId,
    int? subjectId,
    int? contractId,
    String? workerName,
    String? workerSurname,
    String? workerDni,
    String? avatarUrl,
    WorkerType? workerType,
    AttendanceStatus? attendanceStatus,
    double? regularHours,
    double? extraHours,
  }) {
    return CrewDailyWorkerDto(
      id: id ?? this.id,
      clientUuid: clientUuid ?? this.clientUuid,
      crewDailyId: crewDailyId ?? this.crewDailyId,
      subjectId: subjectId ?? this.subjectId,
      contractId: contractId ?? this.contractId,
      workerName: workerName ?? this.workerName,
      workerSurname: workerSurname ?? this.workerSurname,
      workerDni: workerDni ?? this.workerDni,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      workerType: workerType ?? this.workerType,
      attendanceStatus: attendanceStatus ?? this.attendanceStatus,
      regularHours: regularHours ?? this.regularHours,
      extraHours: extraHours ?? this.extraHours,
    );
  }

  @override
  List<Object?> get props => [
    id, clientUuid, crewDailyId, subjectId, contractId,
    workerName, workerSurname, workerDni, avatarUrl,
    workerType, attendanceStatus, regularHours, extraHours,
  ];
}
```

---

## 5. DTO de Jornada Diaria (`lib/core/models/crews/crew_daily_dto.dart`)

Representa la jornada transaccional de una cuadrilla en una fecha dada.

```dart
import 'package:equatable/equatable.dart';
import 'crew_enums.dart';
import 'crew_daily_worker_dto.dart';

class CrewDailyDto extends Equatable {
  final int id;
  final String clientUuid;
  final int crewId;
  final int campaignId;
  final String date; // YYYY-MM-DD
  final int? foremanSubjectId;
  final String? foremanName;
  final CrewDailyStatus status;
  final List<CrewDailyWorkerDto> workers;

  const CrewDailyDto({
    required this.id,
    required this.clientUuid,
    required this.crewId,
    required this.campaignId,
    required this.date,
    this.foremanSubjectId,
    this.foremanName,
    this.status = CrewDailyStatus.open,
    this.workers = const [],
  });

  factory CrewDailyDto.fromJson(Map<String, dynamic> json) {
    return CrewDailyDto(
      id: json['id'] as int? ?? 0,
      clientUuid: json['client_uuid']?.toString() ?? '',
      crewId: json['crew_id'] as int? ?? 0,
      campaignId: json['campaign_id'] as int? ?? 0,
      date: json['date']?.toString() ?? '',
      foremanSubjectId: json['foreman_subject_id'] as int?,
      foremanName: json['foreman_name']?.toString(),
      status: CrewDailyStatus.fromString(json['status']?.toString()),
      workers: (json['workers'] as List<dynamic>?)
          ?.map((e) => CrewDailyWorkerDto.fromJson(e as Map<String, dynamic>))
          .toList() ?? [],
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'client_uuid': clientUuid,
    'crew_id': crewId,
    'campaign_id': campaignId,
    'date': date,
    'foreman_subject_id': foremanSubjectId,
    'foreman_name': foremanName,
    'status': status.value,
    'workers': workers.map((w) => w.toJson()).toList(),
  };

  CrewDailyDto copyWith({
    int? id,
    String? clientUuid,
    int? crewId,
    int? campaignId,
    String? date,
    int? foremanSubjectId,
    String? foremanName,
    CrewDailyStatus? status,
    List<CrewDailyWorkerDto>? workers,
  }) {
    return CrewDailyDto(
      id: id ?? this.id,
      clientUuid: clientUuid ?? this.clientUuid,
      crewId: crewId ?? this.crewId,
      campaignId: campaignId ?? this.campaignId,
      date: date ?? this.date,
      foremanSubjectId: foremanSubjectId ?? this.foremanSubjectId,
      foremanName: foremanName ?? this.foremanName,
      status: status ?? this.status,
      workers: workers ?? this.workers,
    );
  }

  @override
  List<Object?> get props => [
    id, clientUuid, crewId, campaignId, date, foremanSubjectId, foremanName, status, workers,
  ];
}
```

---

## 6. DTO de Respuesta Smart Clone (`lib/core/models/crews/crew_daily_proposal_response.dart`)

Respuesta del endpoint `GET /api/campaigns/{campaignId}/crews/{crewId}/daily/{date}`.

```dart
import 'package:equatable/equatable.dart';
import 'crew_daily_dto.dart';

class CrewDailyProposalResponse extends Equatable {
  final bool isClonedSuggestion;
  final CrewDailyDto daily;

  const CrewDailyProposalResponse({
    required this.isClonedSuggestion,
    required this.daily,
  });

  factory CrewDailyProposalResponse.fromJson(Map<String, dynamic> json) {
    return CrewDailyProposalResponse(
      isClonedSuggestion: json['is_cloned_suggestion'] as bool? ?? false,
      daily: CrewDailyDto.fromJson(json['daily'] as Map<String, dynamic>? ?? {}),
    );
  }

  Map<String, dynamic> toJson() => {
    'is_cloned_suggestion': isClonedSuggestion,
    'daily': daily.toJson(),
  };

  @override
  List<Object?> get props => [isClonedSuggestion, daily];
}
```

---

## 7. DTO de Sincronización Masiva (`lib/core/models/crews/crew_daily_sync_request.dart`)

Payload enviado por la app en `POST /api/campaigns/{campaignId}/crews/{crewId}/daily` al guardar o cerrar la asistencia.

```dart
import 'crew_enums.dart';

class CrewDailySyncRequest {
  final String clientUuid;
  final int? foremanSubjectId;
  final CrewDailyStatus status;
  final List<CrewDailyWorkerSyncItem> workers;

  const CrewDailySyncRequest({
    required this.clientUuid,
    this.foremanSubjectId,
    this.status = CrewDailyStatus.open,
    required this.workers,
  });

  Map<String, dynamic> toJson() => {
    'client_uuid': clientUuid,
    if (foremanSubjectId != null) 'foreman_subject_id': foremanSubjectId,
    'status': status.value,
    'workers': workers.map((w) => w.toJson()).toList(),
  };
}

class CrewDailyWorkerSyncItem {
  final String clientUuid;
  final int subjectId;
  final int? contractId;
  final WorkerType workerType;
  final AttendanceStatus attendanceStatus;
  final double regularHours;
  final double extraHours;

  const CrewDailyWorkerSyncItem({
    required this.clientUuid,
    required this.subjectId,
    this.contractId,
    required this.workerType,
    required this.attendanceStatus,
    required this.regularHours,
    required this.extraHours,
  });

  Map<String, dynamic> toJson() => {
    'client_uuid': clientUuid,
    'subject_id': subjectId,
    if (contractId != null) 'contract_id': contractId,
    'worker_type': workerType.value,
    'attendance_status': attendanceStatus.value,
    'regular_hours': regularHours,
    'extra_hours': extraHours,
  };
}
```

---

## 8. DTO de Alta Rápida en Campo (`lib/core/models/crews/worker_quick_create_dto.dart`)

Payloads para `POST /api/workers/quick-create` (registro de operario en 30s sin foto).

```dart
import 'package:equatable/equatable.dart';
import 'crew_enums.dart';

class WorkerQuickCreateRequest {
  final String clientUuid;
  final String name;
  final String surname;
  final String nationalId; // DNI/NIE
  final WorkerType workerType;
  final int? supplierId; // Opcional, solo si es EXTERNAL ETT

  const WorkerQuickCreateRequest({
    required this.clientUuid,
    required this.name,
    required this.surname,
    required this.nationalId,
    this.workerType = WorkerType.eventual,
    this.supplierId,
  });

  Map<String, dynamic> toJson() => {
    'client_uuid': clientUuid,
    'name': name,
    'surname': surname,
    'national_id': nationalId,
    'worker_type': workerType.value,
    if (supplierId != null) 'supplier_id': supplierId,
  };
}

class WorkerQuickCreateDto extends Equatable {
  final int subjectId;
  final int contractId;
  final String name;
  final String surname;
  final String nationalId;
  final HrValidationStatus hrValidationStatus;
  final bool isExistingSubject; // True si se aplicó Merge & Attach

  const WorkerQuickCreateDto({
    required this.subjectId,
    required this.contractId,
    required this.name,
    required this.surname,
    required this.nationalId,
    required this.hrValidationStatus,
    required this.isExistingSubject,
  });

  factory WorkerQuickCreateDto.fromJson(Map<String, dynamic> json) {
    return WorkerQuickCreateDto(
      subjectId: json['subject_id'] as int? ?? 0,
      contractId: json['contract_id'] as int? ?? 0,
      name: json['name']?.toString() ?? '',
      surname: json['surname']?.toString() ?? '',
      nationalId: json['national_id']?.toString() ?? '',
      hrValidationStatus: HrValidationStatus.fromString(json['hr_validation_status']?.toString()),
      isExistingSubject: json['is_existing_subject'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() => {
    'subject_id': subjectId,
    'contract_id': contractId,
    'name': name,
    'surname': surname,
    'national_id': nationalId,
    'hr_validation_status': hrValidationStatus.value,
    'is_existing_subject': isExistingSubject,
  };

  @override
  List<Object?> get props => [
    subjectId, contractId, name, surname, nationalId, hrValidationStatus, isExistingSubject,
  ];
}
```

