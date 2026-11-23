# 04. Vistas UI (*In-Place*) y Cierre Legacy (`app-2025/`)

## 1. Adaptación *In-Place* por Vista

| Vista | Qué lee de `CrewsDiaryState` | Qué método de `CrewsDiaryCubit` invoca | Qué legacy sustituye |
| :--- | :--- | :--- | :--- |
| `crew_diary_main_page.dart` | `isLoading`, `errorMessage`, `conflictErrorCode` | `loadCrews(projectId, hasNet: ...)` al iniciar | Llamadas directas a `CrewServices` / `GlobalCubit` legacy |
| `crews_list_component.dart` | `crews` (`List<CrewDto>`) | Selección de cuadrilla activa y carga de su diario | Listado desde entidades `Crew` antiguas |
| `new_crew_component.dart` | `isLoading` | `createCrew(projectId: ..., name: ..., description: ...)` | `CrewServices.createCrew(...)` |
| `crew_component.dart` | `currentDaily` (`CrewDailyDto?`) | `saveDaily(daily: ..., hasNet: ...)` al pulsar guardar | `CrewDiaryServices.save(...)` |
| `search_worker_component.dart` | `currentDaily?.workers` | Añadir `CrewDailyWorkerDto` y llamar `saveDaily(...)` | Servicios legacy de búsqueda de trabajadores |
| `new_worker_component.dart` | `isLoading` | `quickCreateWorker(...)` (`POST /api/workers/quick-create`) | Alta legacy de trabajador |
| `workers_list_tasks/...` | `currentDaily?.workers` | `unassignWorker(workerId: ..., rowVersion: ...)` al eliminar | `CrewDiaryWorkerServices.delete(...)` |

### Patrón de Conexión en UI
```dart
BlocConsumer<CrewsDiaryCubit, CrewsDiaryState>(
  listener: (context, state) {
    if (state.conflictErrorCode != null) {
      // Mostrar diálogo determinista según conflictErrorCode (ej. DIARY_LOCKED_BY_ADMIN)
    }
  },
  builder: (context, state) {
    if (state.isLoading) return const Center(child: CircularProgressIndicator());
    // Renderizar state.crews / state.currentDaily
  },
)
```

---

## 2. Regla de Oro: Traslado a `app-2025/`
Al cerrar la Fase 3, mover los servicios y entidades legacy de cuadrillas/trabajadores a `app-2025/` (excluido en `analysis_options.yaml`):
- `lib/services/crew*.dart` $\rightarrow$ `app-2025/lib/services/`
- `lib/entities/crew*.dart` $\rightarrow$ `app-2025/lib/entities/`

Verificar compilación limpia:
```bash
flutter analyze
flutter test
```
