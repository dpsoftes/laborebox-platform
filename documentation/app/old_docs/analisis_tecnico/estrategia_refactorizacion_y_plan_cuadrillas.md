# Estrategia de Refactorización Flutter y Plan de Implementación de Cuadrillas

> **Tipo de Documento:** Documento Estratégico y Plan Técnico de Ejecución  
> **Ubicación:** `agrogenil-app/documentation/analisis_tecnico/estrategia_refactorizacion_y_plan_cuadrillas.md`  
> **Fecha:** Noviembre 2026  
> **Proyecto:** `agrogenil-app` (Flutter 3.x / Dart)

---

## 1. Diagnóstico del Estado Real del Código (Fases 0 a 2)

Se ha auditado la base de código real en `agrogenil-app/lib/` para contrastar lo que ya está construido frente a lo que sigue anclado en arquitectura legacy.

### 🟢 Lo que ya está implementado y modernizado (Cimientos Sólidos):
1. **Fase 0 (Capa de Red Moderna):**
   - Implementado el cliente HTTP centralizado en `lib/core/network/http_client.dart` con gestión de envelopes `{ error, message, data }` (`api_response.dart`).
   - `AuthInterceptor` activo gestionando cabeceras `Authorization: Bearer <token>` y `LANG: es`.
   - `MockInterceptor` con registro declarativo (`mock_registry.dart`) y feature flags (`mock_definitions.dart`) para alternar entre backend real y mocks locales.
2. **Fase 1 (Persistencia Offline-First & Sincronización):**
   - Base de datos relacional local en SQLite mediante **Drift** (`lib/core/database/app_database.dart`).
   - Tablas base generadas: `master_tables.dart` (proyectos, campañas, usuarios), `local_key_values.dart` y `sync_outbox_table.dart`.
   - Motor de sincronización `SyncEngine` en background y cliente WebSocket para **Laravel Reverb** (`reverb_socket_client.dart`).
3. **Fase 2 (Autenticación y Sesión):**
   - `GlobalCubit` modernizado (`lib/core/cubits/global/`) consumiendo la nueva capa de red y almacenando tokens en `auth_token_store.dart`.
   - DTOs limpios e inmutables en `lib/core/models/auth/` (`login_response_dto.dart`, `user_dto.dart`, `role_dto.dart`).

---

### 🔴 La Deuda Técnica Remanente (La Frontera de la Fase 3):
1. **`app-2025/` está completamente vacío:** Solo contiene el archivo `README.md`. No se ha trasladado aún ningún modelo ni servicio antiguo.
2. **Modelos Duplicados:** Coexisten `lib/core/models/` (nuevo, solo auth) con `lib/core/models-dtos/` (legacy, con 30+ archivos mutables con getters y setters).
3. **`CrewsDiaryCubit` Monolítico:** El archivo `lib/core/cubits/crews/crews_diary_cubit.dart` (414 líneas) continúa invocando a `HttpService` con Hive y usando los DTOs viejos de `lib/core/models-dtos/crewDiary/`.
4. **`MasterCubit` Monolítico:** Sigue actuando como un saco gigante en memoria cargando maestros de una sola vez sin apoyarse en la base de datos Drift.

---

## 2. Estrategia: "Conservar la Chapa, Reemplazar el Motor"

La propuesta de **NO refactorizar *in-place* los Cubits existentes** sino crear **Cubits nuevos paralelos** es la mejor decisión arquitectónica posible (*Strangler Fig Pattern*):

```
┌────────────────────────────────────────────────────────┐
│     PANTALLAS / VISTAS EXISTENTES ("La Chapa")         │
│  lib/screens/pages/manager/roll_call_crew_diary_main/   │
└───────────────────────────┬────────────────────────────┘
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
    (Antes de Migrar)            (Nuevo Motor Fase 3)
┌───────────────────────┐   ┌───────────────────────────┐
│   CrewsDiaryCubit     │   │      CrewDailyCubit       │
│  (lib/core/cubits/)   │   │(lib/core/store_cubits/)   │
├───────────────────────┤   ├───────────────────────────┤
│ • HttpService + Hive  │   │ • Drift SQLite (Local DB) │
│ • models-dtos/ mutables│  │ • ApiClient 2026 (Network)│
│ • Acoplado a tareas   │   │ • models/crews/ inmutables│
└───────────┬───────────┘   └─────────────┬─────────────┘
            │                             │
    [Traslado Seguro]              [Activo en lib/]
            ▼
┌───────────────────────┐
│ app-2025/lib/core/    │
│ cubits/crews/         │
└───────────────────────┘
```

### Reglas de Ejecución:
1. **Separación Estricta de Carpetas (`cubits/` vs `store_cubits/`):** 
   - `lib/core/cubits/` queda congelada como carpeta **LEGACY** (en proceso de extinción) para evitar romper los cientos de imports actuales.
   - `lib/core/store_cubits/` es la carpeta de la **NUEVA ARQUITECTURA**. Todo cubit nuevo nace aquí puro, desacoplado de Hive y respaldado por Drift y Repositorios.
2. **Creación Paralela:** El nuevo `CrewDailyCubit` nace en `lib/core/store_cubits/crews/crew_daily_cubit.dart`. No toca ni importa nada del cubit antiguo.
3. **Conmutación Progresiva:** Las pantallas de la Fase 3 repuntan su `BlocBuilder` y llamadas de contexto al nuevo Cubit de `store_cubits/`.
4. **Auditoría de Barrido:** Antes de tocar el cubit viejo, se ejecuta el script de barrido estático (`ripgrep`) para comprobar si alguna otra pantalla o modal lo sigue importando.
5. **Traslado Limpio:** Con **0 referencias** en `lib/`, `crews_diary_cubit.dart` y sus DTOs asociados se mueven a `app-2025/` mediante `git mv`. Cuando la refactorización finalice, la carpeta `lib/core/cubits/` quedará vacía y eliminada.

---

## 3. Plan de Acción: Módulo de Cuadrillas y Pasar Lista (Fase 3)

Alineado estrictamente con los contratos de base de datos ([`database_schema.dbml`](file:///d:/program/node/laborebox/documentation/database_schema.dbml)) y Swagger ([`swagger_es.yml`](file:///d:/program/node/laborebox/documentation/swagger_es.yml)).

---

### Paso 1: Tablas Relacionales Locales en Drift SQLite
Modificar `lib/core/database/tables/` para crear las tablas necesarias para operar offline:

1. **`CrewsTable` (`crews`):**
   - `id` (Entero, autoincremental local o server).
   - `client_uuid` (Texto, clave única local).
   - `projectId` (Entero, clave foránea).
   - `code` (Texto, correlativo `CUA-XX`).
   - `name` (Texto).
   - `isActive` (Booleano).

2. **`CrewDailyTable` (`crew_daily`):**
   - `id`, `client_uuid`.
   - `crewId` (FK a `crews`).
   - `campaignId` (FK a `campaigns`).
   - `date` (Fecha de la jornada).
   - `foremanSubjectId` (Entero nullable, encargado transaccional del día).
   - `status` (Texto enum: `OPEN`, `CLOSED`, `VALIDATED`).
   - Restricción única local: `(crew_id, campaign_id, date)`.

3. **`CrewDailyWorkersTable` (`crew_daily_workers`):**
   - `id`, `client_uuid`.
   - `crewDailyId` (FK a `crew_daily`).
   - `subjectId` (FK a `subjects`).
   - `contractId` (FK a `contracts`).
   - `workerType` (`FIXED`, `EVENTUAL`, `EXTERNAL`).
   - `attendanceStatus` (`PRESENT`, `ABSENT`, `JUSTIFIED_ABSENCE`).
   - `regularHours` (Real, default 8.0).
   - `extraHours` (Real, default 0.0).

---

### Paso 2: DTOs Inmutables Tipados (`lib/core/models/crews/`)
Crear los modelos limpios con serialización `fromJson` y `toJson`:

- `CrewDto`: Representación de la cuadrilla maestra.
- `CrewDailyDto`: Representación de la jornada diaria.
- `CrewDailyWorkerDto`: Trabajador con su asistencia y horas.
- `CrewDailyProposalResponse`: Respuesta de la consulta diaria con flag `is_cloned_suggestion`.
- `CrewDailySyncRequest`: Payload masivo para cerrar/sincronizar la jornada con `foreman_subject_id`.
- `WorkerQuickCreateRequest` y `WorkerQuickCreateDto`: DTOs para alta rápida en 30s.

---

### Paso 3: Repositorio y DataSources (`lib/core/repositories/crew_repository.dart`)
Implementar el patrón Repository con soporte Offline-First:

```dart
abstract class CrewRepository {
  Future<List<CrewDto>> getProjectCrews(int projectId);
  Future<CrewDailyProposalResponse> getDailyCrew(int campaignId, int crewId, String date);
  Future<void> saveDailyAttendance(CrewDailySyncRequest request);
  Future<void> removeWorkerFromDaily(int workerDailyId);
  Future<WorkerQuickCreateDto> quickCreateWorker(WorkerQuickCreateRequest request);
}
```
- **Lectura:** Primero consulta SQLite local; si hay conectividad, refresca desde la API y persiste el delta en Drift.
- **Escritura:** Si no hay red, escribe en Drift y genera un registro en `SyncOutboxTable` con `client_uuid`.

---

### Paso 4: Implementación del Nuevo Cubit (`CrewDailyCubit`)
Ubicación: `lib/core/store_cubits/crews/crew_daily_cubit.dart`

**Estados Inmutables (`CrewDailyState`):**
- `CrewDailyInitial`
- `CrewDailyLoading`
- `CrewDailyLoaded` (contiene cuadrilla activa, propuesta del día, lista de trabajadores presentes/ausentes, si es sugerencia clonada y dirty flag).
- `CrewDailySaving` / `CrewDailySuccess`
- `CrewDailyConflictError` (Captura el error `409 Conflict` si se intenta eliminar a un operario con partes de trabajo ya imputados).

**Métodos Clave del Cubit:**
- `loadDailyDiary(int campaignId, int crewId, DateTime date)`
- `toggleWorkerAttendance(int subjectId, AttendanceStatus status)`
- `updateWorkerHours(int subjectId, double regular, double extra)`
- `addWorkerToDiary(SubjectDto worker)`
- `quickRegisterWorker(String name, String surname, String dni)`
- `removeWorker(int workerDailyId)` (maneja captura de error 409)
- `syncDailyDiary()` (dispara el guardado masivo hacia el Outbox/API)

---

### Paso 5: Conmutación de la UI ("La Chapa")
Adaptar los componentes de la interfaz gráfica sin rediseñar su aspecto visual:

1. **`crew_diary_main_page.dart`**: Inyectar `BlocProvider<CrewDailyCubit>`.
2. **`crews_list_component.dart`**: Listar las cuadrillas de la campaña/proyecto consumiendo el nuevo Cubit.
3. **`workers_with_tasks_list.dart`**: Renderizar los operarios del nuevo estado y conectar los toggles de presencia y controles de horas.
4. **`new_worker_component.dart`**: Conectar el formulario rápido con `quickRegisterWorker()`.

---

### Paso 6: Conexión y Pruebas del Módulo de Cuadrillas
1. Conectar las pantallas adaptadas al nuevo `CrewDailyCubit` y verificar la persistencia en base de datos local Drift SQLite.
2. Validar el funcionamiento sin conexión a internet (modo avión) y la sincronización mediante `SyncEngine` al recuperar cobertura.
3. Certificar que los componentes de `roll_call_crew_diary_main/` consumen exclusivamente `lib/core/store_cubits/` y `lib/core/models/crews/`.
4. Ejecutar `flutter analyze` para verificar 0 errores en el módulo.

*(Nota: La purga definitiva del barrel antiguo `cubits.dart` y el traslado final de carpetas se ejecutará de forma transversal en la **Fase 7 Global** del proyecto).*

