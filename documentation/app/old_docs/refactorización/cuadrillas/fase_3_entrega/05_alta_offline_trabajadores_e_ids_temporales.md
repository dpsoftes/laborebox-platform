# 05. Plan de Alta Offline de Trabajadores, IDs Temporales e Imagen

Este documento resuelve de forma cerrada las brechas del alta rápida (`POST /api/workers/quick-create`) en entorno 100% offline, usando el patrón de **IDs negativos temporales** (`-1`, `-2`, ...).

---

## 1. Patrón de IDs Negativos Temporales (`id < 0`)

1. **Generación local:** Cuando se crea un trabajador (o entidad padre) offline sin `subject_id` del servidor, Drift le asigna un `id` negativo secuencial (`min(id, 0) - 1`, ej. `-1`, `-2`).
2. **Integridad en modelos y tablas:** `subjectId` sigue siendo `int` **no nullable** en `CrewDailyWorkersTable`, `CrewDailyWorkerDto` y futuros módulos (tareas). Si `subjectId < 0`, el registro es local pendiente de sincronizar.
3. **Reconciliación en cascada al sincronizar:**
   - `SyncEngine.dispatchPending()` despacha en orden FIFO (`quick-create` siempre va antes que el pase de lista o tareas que lo referencien).
   - Al recibir `201 Created` de `POST /api/workers/quick-create` con `subject_id` real (ej. `315`) y `contract_id` (ej. `142`):
     1. Actualiza `LocalWorkersTable` (`id: -1` $\rightarrow$ `315`, `contractId: 142`).
     2. Actualiza las referencias locales en Drift (`CrewDailyWorkersTable.subjectId`: `-1` $\rightarrow$ `315`).
     3. Reemplaza `"subject_id":-1` por `"subject_id":315` en los `payloadJson` `PENDING` de `SyncOutboxTable` antes de continuar con el siguiente ítem de la cola.

---

## 2. DTOs Tipados (`lib/core/models/crews/worker_quick_create_dto.dart`)

```dart
class WorkerQuickCreateRequestDto {
  final String clientUuid;
  final int projectId;
  final int campaignId;
  final String name;
  final String lastNames;
  final String nationalId;
  final String? phone;
  final String workerType; // FIXED, EVENTUAL, EXTERNAL
  final int? supplierId;
  final double standardHours;
  final String contractStartDate; // YYYY-MM-DD
  final String? localPhotoPath; // Solo local, no se envía en quick-create

  const WorkerQuickCreateRequestDto({
    required this.clientUuid,
    required this.projectId,
    required this.campaignId,
    required this.name,
    required this.lastNames,
    required this.nationalId,
    this.phone,
    this.workerType = 'EVENTUAL',
    this.supplierId,
    this.standardHours = 8.0,
    required this.contractStartDate,
    this.localPhotoPath,
  });

  Map<String, dynamic> toJson() => {
    'client_uuid': clientUuid,
    'project_id': projectId,
    'campaign_id': campaignId,
    'name': name,
    'last_names': lastNames,
    'national_id': nationalId,
    if (phone != null) 'phone': phone,
    'worker_type': workerType,
    if (supplierId != null) 'supplier_id': supplierId,
    'standard_hours': standardHours,
    'contract_start_date': contractStartDate,
  };
}

class WorkerQuickCreateDto {
  final int subjectId;
  final int contractId;
  final String? clientUuid;
  final String name;
  final String lastNames;
  final String nationalId;

  const WorkerQuickCreateDto({
    required this.subjectId,
    required this.contractId,
    this.clientUuid,
    required this.name,
    required this.lastNames,
    required this.nationalId,
  });

  factory WorkerQuickCreateDto.fromJson(Map<String, dynamic> json) {
    return WorkerQuickCreateDto(
      subjectId: json['subject_id'] as int,
      contractId: json['contract_id'] as int,
      clientUuid: json['client_uuid'] as String?,
      name: json['name'] as String? ?? '',
      lastNames: json['last_names'] as String? ?? '',
      nationalId: json['national_id'] as String? ?? '',
    );
  }
}
```

---

## 3. Persistencia Local en Drift (`LocalWorkers` en `master_tables.dart`)

**Ampliar** la tabla `LocalWorkers` ya existente en `lib/core/database/tables/master_tables.dart` (que ya incluye `avatarUrl`) añadiendo los 3 campos de soporte offline:

```dart
  // Añadir a class LocalWorkers extends Table (master_tables.dart):
  TextColumn get clientUuid => text().nullable().unique()();
  TextColumn get localPhotoPath => text().nullable()();
  BoolColumn get photoPendingUpload => boolean().withDefault(const Constant(false))();
```

*(Nota: `LocalWorkers.id` acepta valores negativos temporales `-1`, `-2`, ... para altas offline hasta reconciliar con `subject_id` del servidor).*

---

## 4. Estrategia de Imagen Asociada y Endpoint (`ApiEndpoints`)

- Añadir en `lib/core/network/api_endpoints.dart` (complemento al documento `01`):
  ```dart
  static const uploadFile = '/api/files/upload';
  ```

- **Sin descarga inicial masiva:** Las imágenes existentes en el servidor se cargan directamente por `avatarUrl` cuando hay cobertura (si no hay red o no tiene foto, se muestran iniciales/icono por defecto).
- `/api/workers/quick-create` **no** acepta imagen en su payload JSON.
- Si el encargado toma una foto en campo:
  1. Se guarda en directorio persistente (`<appDocsDir>/avatars/worker_<clientUuid>.jpg`) y se registra en `LocalWorkersTable.localPhotoPath` con `photoPendingUpload = true` (la UI la pinta con `Image.file`).
  2. Tras reconciliar el `subject_id` real (`id > 0`), se envía **`POST /api/files/upload`** (sin `PATCH` posterior al sujeto) con el payload polimórfico del backend:
     ```json
     {
       "owner_type": "subject",
       "owner_id": 315,
       "name": "avatar.jpg",
       "custom_type": "AVATAR",
       "file": "<base64>"
     }
     ```
  3. Al recibir `200`/`201`, se guarda la `avatarUrl` devuelta, se limpia `localPhotoPath` (borrando el fichero temporal local) y se marca `photoPendingUpload = false`.

---

## 5. Método Tipado en `CrewsDiaryCubit`

Sustituir `quickCreateWorker({required Map<String, dynamic> payload, ...})` por:

```dart
  Future<int> quickCreateWorker({
    required WorkerQuickCreateRequestDto request,
    bool hasNet = false,
  }) async {
    final minRow = await (db.selectOnly(db.localWorkersTable)
          ..addColumns([db.localWorkersTable.id.min()]))
        .getSingleOrNull();
    final minId = minRow?.read(db.localWorkersTable.id.min()) ?? 0;
    final tempId = minId < 0 ? minId - 1 : -1;

    await db.into(db.localWorkersTable).insert(
      LocalWorkersTableCompanion.insert(
        id: Value(tempId),
        clientUuid: Value(request.clientUuid),
        name: request.name,
        lastNames: request.lastNames,
        nationalId: request.nationalId,
        phone: Value(request.phone),
        workerType: Value(request.workerType),
        localPhotoPath: Value(request.localPhotoPath),
        photoPendingUpload: Value(request.localPhotoPath != null),
      ),
    );

    await syncEngine.enqueueMutation(
      endpoint: '/api/workers/quick-create',
      method: 'POST',
      payload: request.toJson(),
      clientUuid: request.clientUuid,
    );
    if (hasNet) unawaited(syncEngine.dispatchPending());
    return tempId;
  }
```

