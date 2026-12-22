# Fase 6.5: Vistas UI, Cableado de Pantallas y Verificación

> **Anterior:** [6.4 Cubits y Strangler Fig](./6_4_cubits_y_strangler_fig.md) | [Índice](./00_indice.md)

---

## 1. Pantallas a Cablear e Implementar (`lib/screens/pages/manager/roll_call_crew_diary_main/`)

Capturas Figma de referencia en `./capturas/`:
- [`encargado_09_diario_cuadrilla_seleccion.png`](./capturas/encargado_09_diario_cuadrilla_seleccion.png)
- [`encargado_10_diario_cuadrilla_detalle.png`](./capturas/encargado_10_diario_cuadrilla_detalle.png)
- [`encargado_11_diario_cuadrilla_servicios.png`](./capturas/encargado_11_diario_cuadrilla_servicios.png)

### 1.1. Menú Principal (`views/crew_diary_main_component.dart`)
- En `RollCallCrewDiaryMainComponent`, reemplazar el callback vacío `() {}` del botón **Diario de cuadrillas** por la navegación a `CrewCalendarPage`.

### 1.2. Paso 1 — Calendario (`crew_diary/calendar/views/crew_calendar_component.dart`)
- Reemplazar el *stub* actual por el selector mensual conectado a `CrewDailyBatchesCubit`.
- Pintar el indicador de estado diario (`RED`, `ORANGE`, `GREEN`, `VALIDATED`).
- Al pulsar un día, navegar a `CrewsDiaryCrewsListPage` pasando la fecha seleccionada.

### 1.3. Paso 2 — Lista de Cuadrillas y Bloques (`crew_diary/crews_list/views/crews_diary_crews_list_component.dart`)
- Reemplazar el *stub* actual por la lista de cuadrillas con pase de lista ese día (código, nombre, n.º asistentes, estado calculado al vuelo).
- Al seleccionar una cuadrilla:
  - Si tiene **`0` bloques**, abrir directamente `CrewPage` en modo **Nuevo bloque**.
  - Si tiene **`>= 1` bloque**, mostrar:
    1. Tarjetas de **bloques existentes** con su `TaskLogStatus` (`DRAFT`, `PENDING_VALIDATION`, `VALIDATED`, y **`REJECTED`** mostrando el `rejectionReason` para reabrirlo en edición/borrado).
    2. Resumen al vuelo de **horas pendientes** (eventuales + proveedores ETT).
    3. Botón **`+ Nuevo bloque`** (precarga pendientes).

### 1.4. Paso 3 — Pantalla Diario de Cuadrilla (`crew_diary/crew/views/crew_component.dart`)
Implementar los 6 bloques respetando el modo solo lectura cuando `status` sea `PENDING_VALIDATION` o `VALIDATED`:

1. **Cabecera fija:** fecha, nombre y código de cuadrilla, manijero y botón **Documentos** (modal resumen de albaranes adjuntos de ETT y maquinaria).
2. **Bloque 3.1 y 3.2 — Parcela (`layer_parcel_crops`) + Tarea Global PRL:**
   - Selector/mapa de parcela (aporta `campaign_id`), botón ágil **Añadir parcela** (crea nuevo lote heredando pendientes) y selector de tarea global filtrado por `requiresCrew == true && !requiresVehicle && !requiresImplement`.
3. **Bloque 3.3 — Eventuales:**
   - Lista de eventuales del pase de lista con `regularHours` (sin horas extras) y tarea individual (modal *Modificar horas trabajador* / cambio de tarea PRL / añadir tarea extra / quitar).
4. **Bloque 3.4 — Servicios Externos (Personas / ETT):**
   - Modal *Servicio Externo (Personas)*: `Proveedor ETT`, `Tarea PRL`, `Horas nominales por trabajador`, `N.º trabajadores` (validado `<=` asistentes ETT en pase de lista) y adjunto de albarán (`file_id`).
5. **Bloque 3.5 — Servicios Externos (Vehículos y Maquinaria):**
   - Modal *Servicio Externo (Veh. y Maqu.)*: `Proveedor` → `Activo` del proveedor (desplegable, **nunca texto libre ni alta rápida**) → `Tarea` (`ProjectAssetTasks`, preseleccionada si es 1:1) → `Horas operativas` (nunca kg ni €) → `Conductor` opcional (precargado con `employeeSubjectId`, editable a otro `MACHINERY_OPERATOR` del mismo proveedor en pase de lista, o vacío para aperos/remolques) → `Gasoil (L)` + check *"Combustible regularizado desde almacén"* + selector obligatorio de **Depósito (`fuel_tank_id`)** cuando el check está activo → adjunto de albarán (`file_id`).
6. **Bloque 3.6 — Datos diarios (estadísticos) y Acciones:**
   - Campo **N.º Árboles / Plantas** (`treesCount`, renombrado desde *N.º Olivos*) o **Hectáreas** (`workedAreaHa`).
   - Botones de acción por bloque: **Guardar borrador** (`DRAFT`), **Validar y enviar** (`PENDING_VALIDATION`) y **Eliminar bloque** (solo en `DRAFT`/`REJECTED`).

### 1.5. Elementos Legacy a NO Implementar / Eliminar del Diario de Cuadrilla
- **Eliminar** sección *Trabajadores fijos* y su lápiz de edición.
- **Eliminar** *N.º Remolques* y *N.º Camiones*.
- Si durante la integración se detectan componentes o servicios antiguos de cierre diario en `lib/services/http_services/` o `lib/views/` que queden huérfanos tras migrar estas pantallas, trasladarlos a `app-2025/` manteniendo la misma ruta relativa (Strangler Fig).

---

## 2. Checklist de Verificación

- [ ] `dart run build_runner build --delete-conflicting-outputs` ejecutado sin errores tras migrar Drift a `schemaVersion => 11`.
- [ ] `flutter analyze` con **0 errores** y **0 usos de `dynamic`** en DTOs/Cubits/Repositorios nuevos.
- [ ] `flutter test` pasando pruebas unitarias de:
  - Cálculo al vuelo de horas pendientes (eventuales + bolsa ETT, excluyendo `MACHINERY_OPERATOR` y sin horas extra).
  - Validación ETT (`workersCount <= asistentes ETT` y expansión determinista por menor `SUM(regularHours)` + `subjectId ASC`).
  - Maquinaria externa con `subjectId == null` (apero/remolque) y con `fuelFromOwnWarehouse == true` + `fuelTankId`.
  - Encolado FIFO en `SyncOutboxTable`: `UPLOAD_FILE` antes de `UPSERT_CREW_BATCH`.
  - Manejo de `409 TASK_LOG_LOCKED_BY_ADMIN`, `422 ETT_WORKERS_EXCEED_ROLL_CALL` y reapertura de bloque `REJECTED`.
- [ ] Prueba manual E2E offline → online en emulador con creación, edición en `DRAFT`, envío a `PENDING_VALIDATION` y bloqueo en `VALIDATED`.
