# Directorio de Fases de Integración y Refactorización In-Place (Flujo Reordenado)

Este directorio contiene las **10 guías técnicas de implementación paso a paso** ordenadas según la arquitectura Offline-First y el flujo funcional de negocio:
1. **Fase 0:** Cimientos de Red, JWT Dual, Envelopes y Mocks.
2. **Fase 1:** Base de Datos Local SSoT con Drift (SQLite), Motor Outbox y WebSockets (Reverb).
3. **Fase 2:** Autenticación, Roles, Perfil de Usuario y Bootstrap de Sincronización Inicial.
4. **Fase 2bis:** Segregación Arquitectónica de Cubits (`store_cubits/`) y Doble Barrel.
5. **Fase 3:** Creación de Cuadrillas, Asistencia y Pase de Lista Manual.
6. **Fase 4:** Contexto Operativo y Datos Maestros (`MasterCubit`, Proyectos, Parcelas GeoJSON SIGPAC).
7. **Fase 5:** Diario de Tareas e Imputación de Jornadas (`TasksCubit` + Wizard 8 pasos + Flujo 104).
8. **Fase 6:** Cierre de Diario de Cuadrillas (`CrewDailyBatchesCubit` + bloques `task_logs` + gasoil externo).
9. **Fase 7:** Módulos de Campo (`IncidentsCubit`, `RecipesCubit`, `WarehousesCubit`).
10. **Fase 8:** Traslado Final de Entidades Restantes a `app-2025/` y Cierre de Arquitectura.

---

## 📑 Índice de Fases de Implementación

| Fase | Documento de Implementación | Módulos & Pantallas Adaptadas | Endpoints Backend 2026 | Destino Código Legacy |
| :---: | :--- | :--- | :---: | :--- |
| **0** | 📄 [`fase_00_red_jwt_envelopes_mocks.md`](fase_00_red_jwt_envelopes_mocks.md) | `ApiClient`, `AuthInterceptor`, `MockInterceptor` | ✅ Real + Mock | — |
| **1** | 📄 [`fase_01_base_datos_local_drift_sqlite_sync_sockets.md`](fase_01_base_datos_local_drift_sqlite_sync_sockets.md) | `AppDatabase`, `SyncEngine` (SQLite + Outbox), `ReverbSocketClient` | ⚙️ Local SSoT | `HiveBoxes` volátiles |
| **2** | 📄 [`fase_02_autenticacion_roles_perfil_sync_bootstrap.md`](fase_02_autenticacion_roles_perfil_sync_bootstrap.md) | `login_page.dart`, `restore_password_page.dart`, `profile_page.dart` | ✅ 100% Real | `app-2025/lib/services/`, `app-2025/lib/entities/` |
| **2bis**| 📄 [`fase_02bis_segregacion_store_cubits_doble_barrel.md`](fase_02bis_segregacion_store_cubits_doble_barrel.md) | `GlobalCubit` $\rightarrow$ `store_cubits/`, nuevo barrel `store_cubits.dart` | ⚙️ Arquitectura BLoC | Re-export transitorio en `cubits.dart` |
| **3** | 📄 [`fase_03_cuadrillas_asistencia_pase_lista.md`](fase_03_cuadrillas_asistencia_pase_lista.md) *(y [`fase_03_entrega/`](fase_03_entrega/00_indice.md))* | `crew_diary_main_page.dart`, `crew_component.dart`, Pase de lista manual | ✅ Real en `api_2026` | `app-2025/lib/services/`, `app-2025/.../scan/` |
| **4.1** | 📄 [Fase 4.1: Datos Maestros — DTOs, Tablas Drift y `ContextSyncService`](fase_04_1_datos_maestros_dtos_drift_sync.md) | 9 DTOs, 7 tablas Drift con índices, `ContextSyncService` |
| **4.2** | 📄 [Fase 4.2: `MasterCubit`, Vistas y Verificación](fase_04_2_master_cubit_y_vistas.md) | `MasterCubit` (SSoT SQLite), Proyectos, Parcelas SIGPAC |
| **5** | 📄 [`fase_05_entrega/00_indice.md`](fase_05_entrega/00_indice.md) *(5.0–5.5)* | `impute_task_page.dart` (8 tabs), `refilling_tab_five.dart` (`is_fillings`) | ⚠️ BD + OpenAPI / Mock | `app-2025/lib/core/cubits/tasks/`, `app-2025/lib/services/` |
| **5bis** | 📄 [`fase_05bis_mover_is_irrigation_a_tasks.md`](fase_05bis_mover_is_irrigation_a_tasks.md) | Corrección Delta Fase 5: `is_irrigation` en `TaskDto`/`Tasks` y `TasksCubit` | ✅ Alineado con `api_2026` | — |
| **5-2bis** | 📄 [`fase_05_2bis_filtro_activos_fijos_y_proveedor.md`](fase_05_2bis_filtro_activos_fijos_y_proveedor.md) | Delta `5_3`/`5_5`: `getAllowedAssets` (`FIXED` libres + `EVENTUAL` por tarea de proveedor) | 📐 Listo para `agrogenil-app` | — |
| **6** | 📄 [`fase_06_entrega/00_indice.md`](fase_06_entrega/00_indice.md) *(6.0–6.5, resumen [`fase_06_cierre_diario_cuadrillas.md`](fase_06_cierre_diario_cuadrillas.md))* | `crew_diary_main_component.dart`, `CrewCalendarComponent`, `CrewsDiaryCrewsListComponent`, `CrewComponent` | 📐 Contratos en `swagger_es.yml` / Mock | — |
| **7** | 📄 [`fase_07_nuevos_cubits_incidencias_recetas_almacenes.md`](fase_07_nuevos_cubits_incidencias_recetas_almacenes.md) | `incidents_page.dart`, `new_recipe_page.dart`, `warehouses_page.dart`, `sample_page.dart` | ❌ Mock / OpenAPI | `app-2025/lib/services/`, `app-2025/lib/entities/` |
| **8** | 📄 [`fase_08_traslado_final_app_2025_cierre.md`](fase_08_traslado_final_app_2025_cierre.md) | `InjectionContainer` (GetIt), Certificación de Linter y Release | 🏁 Integración Total | Traslado final a `app-2025/` de todas las entidades restantes |
