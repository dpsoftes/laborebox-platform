# Fase 5: Diario de Tareas e Imputación (Wizard 8 Pasos y Flujo 104)

**Objetivo:** Adaptar las pantallas existentes del wizard de tareas (`ImputeTaskPage`, 8 tabs de `task-proccess/` y `104_flow_page.dart`) para conectarlas a `TasksCubit` con persistencia offline en SQLite, **trasladando los servicios legacy de diario de trabajador y subtareas al directorio `app-2025/`**.

**Endpoints Backend 2026 Involucrados:**
- `POST /api/worker-diaries/calendar` (Mock Local / OpenAPI 2026)
- `GET /api/worker-diaries/{id}` (Mock Local / OpenAPI 2026)
- `POST /api/worker-diaries/save` (Mock Local / OpenAPI 2026)
- `POST /api/worker-diaries/change-status` (Mock Local / OpenAPI 2026)
- `POST /api/worker-diaries/harvest-subtasks` (Mock Local / OpenAPI 2026)

---

## 1. Traslado de Archivos Obsoletos a `app-2025/` (Fin de Fase 5)

```bash
mkdir -p app-2025/lib/services/http_services
mkdir -p app-2025/lib/views/pages/working_diary_page
mkdir -p app-2025/lib/views/pages
mkdir -p app-2025/lib/views/components/tabs/validate_imputed_task_tabs
mkdir -p app-2025/lib/entities

# Traslado de servicios
git mv lib/services/http_services/worker_diary_services.dart app-2025/lib/services/http_services/worker_diary_services.dart
git mv lib/services/http_services/worker_diary_subtask_services.dart app-2025/lib/services/http_services/worker_diary_subtask_services.dart

# Traslado de vistas obsoletas
git mv lib/views/pages/working_diary_page/worker_working_diary_page.dart app-2025/lib/views/pages/working_diary_page/worker_working_diary_page.dart
git mv lib/views/pages/validate_imputed_task_page.dart app-2025/lib/views/pages/validate_imputed_task_page.dart
git mv lib/views/components/tabs/validate_imputed_task_tabs/validate_imputed_task_tab_one.dart app-2025/lib/views/components/tabs/validate_imputed_task_tabs/validate_imputed_task_tab_one.dart

# Traslado de entidades
git mv lib/entities/unloading_entity.dart app-2025/lib/entities/unloading_entity.dart
git mv lib/entities/diario_tickets_ventas_*.dart app-2025/lib/entities/
git mv lib/entities/centro_coste.dart app-2025/lib/entities/centro_coste.dart
git mv lib/entities/coste_tipo.dart app-2025/lib/entities/coste_tipo.dart
```

---

## 2. Criterio de Verificación

- [ ] `ImputeTaskPage` (8 pasos) y `104_flow_page.dart` conservan su UI original exacta.
- [ ] Tareas guardadas en SQLite mediante `SyncEngine` encoladas para sincronización.
- [ ] Código histórico de tareas preservado en `app-2025/`.
