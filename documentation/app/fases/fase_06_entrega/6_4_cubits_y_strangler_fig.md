# Fase 6.4: Cubits (`CrewsDiaryCubit` / `CrewDailyBatchesCubit`) y Strangler Fig

> **Anterior:** [6.3 Repositorio y SyncHandler](./6_3_repositorio_y_sync_handler.md) | [Índice](./00_indice.md) | **Siguiente:** [6.5 Vistas UI y Verificación](./6_5_vistas_ui_cierre_legacy_y_verificacion.md)

---

## 1. Arquitectura BLoC/Cubit (SSoT = Drift SQLite)

Todos los Cubits de esta fase viven en `lib/core/store_cubits/crews_diary/` y se exportan desde `lib/core/store_cubits/store_cubits.dart`:
- **Prohibido** llamar a `ApiClient` directamente desde la UI o desde métodos del Cubit para mutar datos de pantalla: toda lectura reacciona a streams de `AppDatabase` vía `CrewsRepository` / `CrewDailyBatchesRepository`, y toda escritura persiste en SQLite + `SyncOutboxTable`.
- **Convivencia Strangler Fig:** se conserva intacto el flujo de **Pasar lista** (Fase 3) en `CrewsDiaryCubit` y `roll_call/`. La extensión del cierre de jornada puede residir en un Cubit dedicado `CrewDailyBatchesCubit` (recomendado para mantener SRP y evitar engordar `CrewsDiaryCubit`) o en métodos segregados dentro de `lib/core/store_cubits/crews_diary/`.

---

## 2. Estado Inmutable (`CrewDailyBatchesState`)

Propiedades principales (tipado fuerte, `Equatable` o `copyWith` sin `dynamic`):
- `selectedMonth` (`DateTime`) y `calendarDays` (`Map<String, CrewDiaryCalendarDayDto>`)
- `selectedDate` (`String` `YYYY-MM-DD`) y `crewsOfDay` (`List<CrewDiaryDaySummaryDto>`)
- `activeBatch` (`CrewDailyBatchDraft` con `closureBatchUuid`, `crewDailyLocalId`, `crewDailyServerId`, `campaignId`, `layerParcelCropId`, `mainTaskId`, `treesCount`, `workedAreaHa`, `status`, `rejectionReason`, `rowVersion`, `eventuals`, `ettItems`, `externalMachineryItems`)
- `isReadOnly` (`status == TaskLogStatus.pendingValidation || status == TaskLogStatus.validated`)
- `pendingEventualHours` y `pendingEttHours` (calculados al vuelo)
- `validationError` (`String?`), `isSaving` (`bool`)

---

## 3. Reglas y Validaciones del Cubit antes de Guardar/Enviar

1. **Precarga inteligente al abrir `+ Nuevo bloque`:**
   - Si la cuadrilla tiene `0` bloques, precarga todos los eventuales y ETT del pase de lista con su `standardHours` (excluyendo `MACHINERY_OPERATOR`).
   - Si ya tiene `>= 1` bloque, precarga solo eventuales y ETT con `horas_pendientes > 0` usando su diferencial pendiente.
2. **Validación de `campaign_id`:**
   - `campaignId` es obligatorio y debe corresponder al de `layerParcelCropId` seleccionado (cada parcela pertenece a una única campaña).
3. **Cero horas extras:**
   - Todo tiempo imputado en eventuales, ETT o maquinaria va a `regularHours`. No existe input ni campo editable de `extraHours`.
4. **Filtro de tareas PRL:**
   - Para la tarea global y tareas individuales de eventuales/ETT, el Cubit filtra `Tasks` de `AppDatabase` con `requiresCrew == true && requiresVehicle != true && requiresImplement != true`.
5. **Validaciones ETT:**
   - `nominalHours > 0` y `workersCount >= 1`.
   - `workersCount <=` n.º de trabajadores de ese `providerSubjectId` presentes en `CrewDailyWorkersTable` para ese `crewDailyLocalId`.
   - Al enviar a **`PENDING_VALIDATION`**, exige `fileId != null` / `localFilePath != null` (1 albarán por proveedor ETT y cuadrilla). En **`DRAFT`** es opcional.
6. **Validaciones Maquinaria Externa (`EXTERNAL_MACHINERY`):**
   - Orden dependiente: `providerSubjectId` → `vehicleAssetId` (solo activos del proveedor en `Assets`, **sin alta rápida**) → `taskId` (de `ProjectAssetTasks` / `SupplierDto.taskIds`, preseleccionada si solo hay 1) → `regularHours > 0` (nunca kg ni €).
   - `subjectId`: si el activo tiene `employeeSubjectId`, se preselecciona; el encargado puede cambiarlo por otro `MACHINERY_OPERATOR` del mismo proveedor en pase de lista, o dejarlo `null` si es apero/remolque sin conductor.
   - Si `fuelFromOwnWarehouse == true`, `fuelLiters > 0` y `fuelTankId != null` son obligatorios.
   - Al enviar a **`PENDING_VALIDATION`**, exige albarán adjunto.
7. **Datos diarios estadísticos:**
   - Mostrar `treesCount` (*N.º Árboles / Plantas*) o `workedAreaHa` según el sistema de cultivo de `CropParcels`, nunca remolques ni camiones.
8. **Ciclo de vida por bloque (sin cierre de día):**
   - `saveDraft()` → persiste con `status = DRAFT`.
   - `submitForValidation()` → ejecuta todas las validaciones estrictas y persiste con `status = PENDING_VALIDATION`.
   - `deleteBatch()` → solo permitido si `status` es `DRAFT` o `REJECTED`.
