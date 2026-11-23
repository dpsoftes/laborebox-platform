# Matriz de Verificación y Garantía de No-Rotura entre Fases (Flujo Reordenado)

**Fecha de Análisis:** 8 de Octubre de 2026  
**Objetivo:** Demostrar y certificar que la finalización de **cualquiera de las 8 fases** permite compilar (`flutter analyze`), arrancar y probar la aplicación (`flutter run`) sin errores de compilación ni caídas en tiempo de ejecución.

---

## 1. Análisis de Dependencias Cruzadas entre Fases

```mermaid
graph TD
    subgraph F0["Fase 0: Red"]
        API[ApiClient + AuthInterceptor + MockInterceptor]
    end

    subgraph F1["Fase 1: Drift SQLite SSoT & WebSockets"]
        DB[AppDatabase + SyncEngine Outbox + ReverbSocket]
    end

    subgraph F2["Fase 2: Auth, Perfil & Sync Bootstrap"]
        USER[UserDto + RoleDto]
        GLOB[GlobalCubit & Persistencia Sesión SQLite]
        SCR_AUTH[Login / Restore / Profile]
    end

    subgraph F3["Fase 3: Cuadrillas & Asistencia Manual"]
        CREW[CrewsDiaryCubit + Pase Lista Manual + SQLite Outbox]
    end

    subgraph F4["Fase 4: Maestros & Proyectos"]
        MAST[MasterCubit & DTOs + Tablas SQLite]
        MAPS[PlotsMapsComponent / ChooseProject]
    end

    subgraph F5["Fase 5: Tareas & Flujo 104"]
        TASK[TasksCubit + Wizard 8 Pasos + Descargas]
    end

    subgraph F6["Fase 6: Módulos de Campo"]
        FIELD[Incidents + Recipes + Warehouses]
    end

    subgraph F7["Fase 7: Cierre & Traslado app-2025/"]
        CLEAN[0 Advertencias flutter analyze / GetIt]
    end

    F0 --> F1 --> F2 --> F3 --> F4 --> F5 --> F6 --> F7
```

---

## 2. Auditoría de Seguridad por Fase (Garantía de Compilación)

---

### 🛡️ Fin de FASE 0: Capa de Red y Mocks
* **Riesgo Potencial:** Ninguno.
* **Por qué NO se rompe la app:**
  * Es puramente aditiva: se crea `lib/core/network/` (`ApiClient`, `ApiResponse`, `AuthInterceptor`, `MockInterceptor`).
  * No se elimina ni traslada ningún archivo existente.
  * El cliente `BaseHttpServices` legacy sigue funcionando exactamente igual.
  * Se añade `exclude: ["app-2025/**"]` en `analysis_options.yaml`.
* **Comprobación:** `flutter analyze` $\rightarrow$ **0 errores**.

---

### 🛡️ Fin de FASE 1: Base de Datos Local Drift (SQLite), Motor Outbox y WebSockets
* **Riesgo Potencial:** Ninguno en vistas (capa de infraestructura base).
* **Por qué NO se rompe la app:**
  * Crea `AppDatabase` (tablas `LocalAuthUsers`, `LocalProjects`, `LocalCropParcels`, `LocalWorkers`, `SyncOutboxTable`), `ReverbSocketClient` y `SyncEngine`.
  * Opera en segundo plano mediante `NativeDatabase.createInBackground` para no bloquear el hilo UI.
* **Comprobación:** Generación `build_runner` limpia (`flutter pub run build_runner build`) y registro de servicios en `GetIt`.

---

### 🛡️ Fin de FASE 2: Autenticación, Roles, Perfil y Bootstrap de Sincronización
* **Riesgo Potencial:** Que módulos legacy posteriores (`ticket_services.dart`, `BaseHttpServices`) fallen al trasladar `SessionServices` a `app-2025/` o al no encontrar `GlobalState.hasNet` / `currentProyectId`.
* **Garantía Aplicada:**
  1. **Getters de compatibilidad en `GlobalState`:** Conservamos en `GlobalState` los getters que consumen los módulos siguientes:
     ```dart
     bool get hasNet => isOnline;
     String get currentProyectId => activeProjectId?.toString() ?? '';
     String get currentCampainId => activeCampaignId?.toString() ?? '';
     ```
  2. **Persistencia inmediata en SQLite:** El login guarda credenciales en SecureStorage y persiste la sesión en `LocalAuthUsers` (Drift).
  3. **Conexión automática a WebSocket:** Abre el socket Reverb para escuchar cambios en tiempo real.
* **Comprobación:** Login operativo contra Backend 2026, sesión guardada en SQLite, socket conectado y redirección al Home del rol correspondiente.

---

### 🛡️ Fin de FASE 3: Cuadrillas, Asistencia y Pase de Lista Manual
* **Riesgo Potencial:** Que las vistas de cuadrillas rompan al interactuar con servicios legacy o al archivar el reconocimiento facial.
* **Garantía Aplicada:**
  1. `CrewsDiaryCubit` asume la gestión reactiva de operarios y cuadrillas con persistencia local en SQLite y encolado en `SyncOutboxTable`.
  2. `auto_face_scanner_page.dart` se traslada a `app-2025/` y se desvincula de las rutas activas.
  3. `crew_services.dart` y `worker_contract_services.dart` se trasladan a `app-2025/lib/services/`.
* **Comprobación:** La pantalla de cuadrillas lista el personal, permite crear cuadrillas, pasar lista manualmente (marcado de operarios presentes/ausentes y ajuste de horas) y guardar el parte offline u online.

---

### 🛡️ Fin de FASE 4: Contexto Operativo y Datos Maestros
* **Riesgo Potencial:** Que los dropdowns o vistas de tareas que aún no han sido refactorizadas intenten leer `MasterState` antiguo.
* **Garantía Aplicada:**
  1. `MasterCubit` almacena los nuevos `ProjectDto`, `CropParcelDto`, `AssetDto`, `TaskDto` consumiendo Backend 2026 y guardando por lotes en Drift SQLite.
  2. Los widgets de selección (`ChooseProjectPage`, `PlotsMapsComponent`) se actualizan en esta misma fase para leer los nuevos DTOs y GeoJSON SIGPAC.
  3. `project_services.dart` y `campaign_services.dart` se trasladan a `app-2025/lib/services/`.
* **Comprobación:** `ChooseProjectPage` lista fincas y campañas, el mapa dibuja los polígonos GeoJSON y los datos quedan persistidos en SQLite para modo desconectado.

---

### 🛡️ Fin de FASE 5: Diario de Tareas, Imputación de Jornadas y Flujo 104
* **Riesgo Potencial:** Que la imputación de recolección de aceituna quede huérfana al integrar el antiguo Flujo 104 en el wizard de 8 pasos.
* **Garantía Aplicada:**
  1. Se adaptan las 8 pestañas de `impute_task_page.dart` y se integra la captura de pesajes y descargas dentro de `TasksCubit`.
  2. Las mutaciones se guardan directamente en `SyncOutboxTable` si no hay cobertura.
  3. Las vistas legacy de `task_104/` y `worker_diary_services.dart` se trasladan a `app-2025/`.
* **Comprobación:** Un operario o encargado puede iniciar un parte de trabajo, añadir labores ordinarias o pesajes de aceituna, guardar en SQLite offline y enviar al backend.

---

### 🛡️ Fin de FASE 6: Módulos de Campo (Incidencias, Recetas y Almacenes)
* **Riesgo Potencial:** Que queden llamadas residuales a `TicketServices`, `RecipeServices` o `WarehousesServices`.
* **Garantía Aplicada:**
  1. Se crean `IncidentsCubit`, `RecipesCubit` y `WarehousesCubit`.
  2. Se adaptan in-place las vistas de incidencias con fotos GPS, consulta de recetas fitosanitarias y control de stock de almacenes.
  3. Los servicios legacy correspondientes se mueven a `app-2025/lib/services/`.
* **Comprobación:** 100% de los módulos de campo operan con arquitectura reactiva BLoC/Cubit y soporte offline.

---

### 🛡️ Fin de FASE 7: Traslado Final a `app-2025/` y Cierre de Arquitectura
* **Riesgo Potencial:** Que queden imports rotos o dependencias sin registrar en el contenedor `GetIt`.
* **Garantía Aplicada:**
  1. Se trasladan las 24 entidades contables/financieras residuales y `base_http_services.dart` a `app-2025/`.
  2. Inyección centralizada completa en `lib/core/di/injection_container.dart`.
  3. Ejecución de `flutter analyze` validando 0 errores y 0 advertencias.
* **Comprobación:** Build exitoso en Release (`flutter build apk --release`).

---

## 3. Matriz Resumen de Compilación y Estado por Fase

| Fase | Funcionalidad Principal | Modo Offline | Endpoints 2026 | Estado Compilación |
| :---: | :--- | :---: | :---: | :---: |
| **0** | Capa HTTP, JWT dual y Mocks | — | ✅ Real + Mock | ✅ **Compila (0 errores)** |
| **1** | Drift SQLite + Outbox Engine + WebSockets | ✅ Total (Infra) | ⚙️ Capa Local | ✅ **Compila (0 errores)** |
| **2** | Login, Recuperar Contraseña, Perfil & Sync | ✅ Total (Tokens/BD) | ✅ 100% Real | ✅ **Compila (0 errores)** |
| **3** | Cuadrillas, Asistencia, Pase Lista Manual | ✅ Total (Outbox) | ❌ Mock Local | ✅ **Compila (0 errores)** |
| **4** | Proyectos, Fincas, Parcelas GeoJSON, Activos | ✅ Total (SSoT) | ✅ 100% Real | ✅ **Compila (0 errores)** |
| **5** | Imputación Tareas, Wizard 8 pasos, Flujo 104 | ✅ Total (Outbox) | ❌ Mock Local | ✅ **Compila (0 errores)** |
| **6** | Incidencias (Fotos GPS), Recetas, Almacenes | ✅ Total (Outbox) | ❌ Mock Local | ✅ **Compila (0 errores)** |
| **7** | Inyección GetIt y Cierre Total | ✅ Total (SSoT) | 🏁 Integración Total | ✅ **Compila (0 errores / Release)** |
