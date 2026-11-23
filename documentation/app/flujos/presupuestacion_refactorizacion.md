# Presupuestación y Valoración de Impacto — Refactorización `agrogenil-app`

## 1. Propósito del Proyecto

Renovación integral de `agrogenil-app` (Flutter) para operar bajo arquitectura **Offline-First** (Drift SQLite como SSoT, cola Outbox, `client_uuid` e idempotencia, `row_version` para concurrencia optimista y WebSockets con Laravel Reverb) y conectada a los nuevos contratos de **Backend 2026**, sustituyendo endpoints antiguos, DTOs mutables y Cubits legacy mediante migración progresiva (*Strangler Fig*) hacia `app-2025/`.

---

## 2. Definición Aproximada por Fases

### Bloque Realizado (Arquitectura + Ejecución)

- **Fase 0 — Cimientos de Red, JWT Dual, Envelopes y Mocks** *(✅ Realizada)*
  - Adaptación de `ApiClient` al envelope `{ error, message, data }`, gestión de `access_token` + `refresh_token`, serialización `snake_case` y configuración de `MockInterceptor` para desbloquear el desarrollo frente a endpoints pendientes en Backend 2026.
- **Fase 1 — Base de Datos Local SSoT (Drift), Outbox y WebSockets** *(✅ Realizada)*
  - Diseño e implementación de `AppDatabase` en Drift (SQLite), motor de sincronización `SyncEngine` con cola persistente `SyncOutboxTable` (FIFO + reintentos + manejo de `409 Conflict`) e integración de `ReverbSocketClient`.
- **Fase 2 — Autenticación, Roles, Perfil y Bootstrap Inicial** *(✅ Realizada)*
  - Renovación de `login_page.dart`, `restore_password_page.dart` y `profile_page.dart` contra endpoints reales de Backend 2026, junto con el bootstrap de sincronización inicial y traslado de servicios/entidades legacy a `app-2025/`.
- **Fase 2bis — Segregación Arquitectónica de Cubits (`store_cubits/`)** *(✅ Realizada)*
  - Desacoplamiento de `GlobalCubit` hacia `lib/core/store_cubits/` con patrón de doble barrel (`store_cubits.dart` + re-export transitorio en `cubits.dart`) para aislar la nueva arquitectura sin romper compilación.

### Bloque Mixto (Arquitectura Realizada / Ejecución Pendiente)

- **Fase 3 — Cuadrillas, Asistencia y Pase de Lista** *(📐 Planificada / ⏳ Pendiente de ejecución)*
  - **Arquitectura realizada**: Estudio funcional completo (`af_cuadrillas.md`, cruce CRM vs App), definición DDL/endpoints, contratos inmutables (`CrewDto`, `CrewDailyDto`, `CrewDailyWorkerDto`), diseño de tablas Drift, Smart Clone, alta rápida en campo (`PENDING_HR_REVIEW`) y guías de entrega (`fase_3_entrega/00..04`).
  - **Ejecución pendiente**: Implementación de DTOs, tablas Drift + `build_runner`, `CrewsDiaryCubit` + `SyncEngine`, adaptación de vistas de cuadrillas/pase de lista, traslado legacy a `app-2025/` y tests.

### Bloque Pendiente (Arquitectura + Ejecución)

- **Fase 4 — Contexto Operativo y Datos Maestros** *(⏳ Pendiente completa)*
  - Renovación de `MasterCubit`, selección de proyecto/campaña (`choose_project_page.dart`), parcelas GeoJSON SIGPAC (`plots_maps_component.dart`) y pantallas `home_*_page.dart` contra endpoints reales, más tablas Drift asociadas.
- **Fase 5 — Diario de Tareas, Imputación y Flujo 104** *(⏳ Pendiente completa)*
  - Rediseño de `TasksCubit` con soporte Offline-First, adaptación del wizard de imputación (`impute_task_page.dart`, 8 tabs) y migración del Flujo 104 de descargas (`104_flow_page.dart`) desde capa legacy a Cubit + mocks/OpenAPI.
- **Fase 6 — Nuevos Cubits de Campo (Incidencias, Recetas, Almacenes, Muestras)** *(⏳ Pendiente completa)*
  - Eliminación de I/O directo en vistas legacy mediante creación de `IncidentsCubit`, `RecipesCubit` y `WarehousesCubit`, integración de `sample_page.dart`, tablas Drift, contratos mock/OpenAPI y traslado a `app-2025/`.
- **Fase 7 — Traslado Final a `app-2025/`, Limpieza y Cierre** *(⏳ Pendiente completa)*
  - Purga de los 14 archivos de código muerto, limpieza final de `InjectionContainer` (`GetIt`), retirada de `MockInterceptor` según disponibilidad de Backend 2026, certificación de linter (`flutter analyze`), suite de tests y release.

---

## 3. Cuadro Resumen de Horas

| Fase | Estado | Horas Arquitectura | Horas Ejecución | Total |
| :--- | :--- | :---: | :---: | :---: |
| **Fase 0** — Red, JWT Dual, Envelopes y Mocks | ✅ Realizada | 12 h | 16 h | **28 h** |
| **Fase 1** — Drift SSoT, Outbox y WebSockets | ✅ Realizada | 20 h | 28 h | **48 h** |
| **Fase 2** — Auth, Roles, Perfil y Bootstrap | ✅ Realizada | 10 h | 18 h | **28 h** |
| **Fase 2bis** — Segregación `store_cubits/` | ✅ Realizada | 8 h | 12 h | **20 h** |
| **Fase 3** — Cuadrillas, Asistencia y Pase de Lista | 📐 Arq. hecha / ⏳ Ejec. pendiente | 24 h | 36 h | **60 h** |
| **Fase 4** — Contexto Operativo y Maestros (SIGPAC) | ⏳ Pendiente completa | 14 h | 24 h | **38 h** |
| **Fase 5** — Diario Tareas, Wizard (8 tabs) y Flujo 104 | ⏳ Pendiente completa | 24 h | 44 h | **68 h** |
| **Fase 6** — Nuevos Cubits (Incidencias, Recetas, Almacenes, Muestras) | ⏳ Pendiente completa | 22 h | 40 h | **62 h** |
| **Fase 7** — Traslado Final `app-2025/`, Limpieza y Cierre | ⏳ Pendiente completa | 8 h | 16 h | **24 h** |

---

## 4. Totalizador Final

| Concepto | Horas Arquitectura | Horas Ejecución | Total |
| :--- | :---: | :---: | :---: |
| **Subtotal Ya Realizado** *(Fases 0–2bis completas + Arq. Fase 3)* | 74 h | 74 h | **148 h** |
| **Subtotal Pendiente** *(Ejec. Fase 3 + Arq. y Ejec. Fases 4–7)* | 68 h | 160 h | **228 h** |
| **TOTAL GLOBAL DEL PROYECTO** | **142 h** | **234 h** | **376 h** |

