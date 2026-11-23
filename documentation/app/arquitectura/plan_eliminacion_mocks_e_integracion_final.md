# Plan de Desactivación y Eliminación Definitiva de Mocks e Integración Real con Backend 2026

**Fecha de Creación:** 8 de Octubre de 2026  
**Objetivo:** Definir el protocolo técnico, la arquitectura de conmutación (**Mock Feature Flags**) y el procedimiento paso a paso para sustituir los 26 endpoints simulados por los endpoints reales de Backend 2026 a medida que el equipo de backend los vaya desplegando, hasta la **retirada y purga total del `MockInterceptor`**.

---

## 1. Arquitectura de Conmutación por Feature Flags (`lib/core/config/api_mock_config.dart`)

Para evitar recompilar o tocar código en los Cubits cuando un endpoint real esté disponible, la app utiliza un registro centralizado de flags de mock:

```dart
class ApiMockConfig {
  /// Flag global: si es false, NINGÚN mock se ejecuta (Modo Producción Estricto)
  static bool enableGlobalMocks = true;

  /// Flags granulares por módulo para conmutación individual inmediata
  static final Map<String, bool> mockModules = {
    'crew_diaries': true,   // GET/POST /api/crew-diaries/*
    'crews': true,          // GET/POST /api/crews/*
    'worker_diaries': true, // POST /api/worker-diaries/*
    'incidents': true,      // GET/POST /api/incidents/*
    'recipes': true,        // GET/POST /api/recipes/*
    'warehouses': true,     // GET/POST /api/warehouses/*
  };

  /// Determina si una ruta específica debe ser interceptada por el mock
  static bool shouldMock(String path) {
    if (!enableGlobalMocks) return false;
    for (final entry in mockModules.entries) {
      if (path.contains('/api/${entry.key}') && entry.value) {
        return true;
      }
    }
    return false;
  }

  /// Desactiva el mock de un módulo cuando el backend lo despliega en Staging/Prod
  static void enableRealBackendFor(String moduleKey) {
    if (mockModules.containsKey(moduleKey)) {
      mockModules[moduleKey] = false;
    }
  }
}
```

---

## 2. Matriz de Conmutación de los 26 Endpoints Pendientes

| Módulo | Endpoint OpenAPI Backend 2026 | Estado Actual | Conmutador en `ApiMockConfig` | Criterio de Activación Real |
| :--- | :--- | :---: | :---: | :--- |
| **Cuadrillas & Asistencia** | `GET /api/crew-diaries/campaign/{id}/{date}`<br>`POST /api/crew-diaries/{id}/save`<br>`GET /api/crews/campaign/{id}/workers`<br>`POST /api/crews/quick-create`<br>`POST /api/workers/quick-create` | 🟡 Mock Local | `mockModules['crews'] = false`<br>`mockModules['crew_diaries'] = false` | Despliegue de migraciones y controladores de cuadrillas en Laravel Backend 2026. |
| **Diario de Tareas** | `POST /api/worker-diaries/calendar`<br>`GET /api/worker-diaries/{id}`<br>`POST /api/worker-diaries/save`<br>`POST /api/worker-diaries/change-status` | 🟡 Mock Local | `mockModules['worker_diaries'] = false` | Endpoint `/worker-diaries/save` acepta JSON transaccional con subtareas. |
| **Flujo 104 (Aceituna)** | `POST /api/worker-diaries/harvest-subtasks`<br>`POST /api/olive-discharges/save` | 🟡 Mock Local | `mockModules['worker_diaries'] = false` | Tabla de pesajes y descargas vinculada a albaranes de báscula. |
| **Incidencias (Tickets)** | `GET /api/incidents`<br>`POST /api/incidents/save`<br>`POST /api/incidents/{id}/photos`<br>`POST /api/incidents/{id}/comments` | 🟡 Mock Local | `mockModules['incidents'] = false` | Almacenamiento S3/MinIO para adjuntos GPS activo en backend. |
| **Recetas Fitosanitarias** | `GET /api/recipes/campaign/{id}`<br>`POST /api/recipes/apply-treatment`<br>`GET /api/active-substances/list` | 🟡 Mock Local | `mockModules['recipes'] = false` | Catálogo de productos fitosanitarios sincronizado con el Vademécum. |
| **Almacenes y Stock** | `GET /api/warehouses/campaign/{id}`<br>`GET /api/warehouses/{id}/products`<br>`POST /api/warehouses/{id}/adjust-stock`<br>`GET /api/fuel-tanks/list` | 🟡 Mock Local | `mockModules['warehouses'] = false` | Control de stock por lotes y depósitos de gasóleo operativo. |

---

## 3. Protocolo de Transición Paso a Paso (Integración Backend Real)

A medida que el equipo de Backend libere cada uno de los módulos:

```mermaid
sequenceDiagram
    autonumber
    participant BE as Backend 2026 (Staging)
    participant CFG as ApiMockConfig
    participant MOCK as MockInterceptor
    participant APP as App (Cubit + SQLite)

    Note over BE,APP: 1. Backend despliega un módulo (ej. Cuadrillas)
    BE-->>APP: Swagger / OpenAPI validado
    Note over CFG: 2. Conmutar flag en ApiMockConfig
    CFG->>MOCK: mockModules['crews'] = false
    APP->>BE: Petición HTTP Real (GET /api/crews/campaign/1/workers)
    BE-->>APP: Response 200 { error: false, message: "OK", data: [...] }
    Note over APP: 3. Validación de contrato OpenAPI y guardado en Drift SQLite
```

### Pasos de Validación por Endpoint:
1. **Prueba de Humo (Smoke Test):** Ejecutar `curl` / Postman contra el endpoint desplegado para validar que la respuesta cumple con el envelope `{ error: false, message: String, data: T }`.
2. **Conmutación del Flag:** En `lib/core/config/api_mock_config.dart`, poner a `false` el módulo correspondiente.
3. **Validación en la App:** Realizar una operación completa en la app (ejemplo: pasar lista o guardar un parte de trabajo) y verificar que los datos llegan al servidor y se almacenan en la base de datos PostgreSQL de Backend 2026.
4. **Verificación Offline/Online:** Probar la operación en Modo Avión (encolado en `SyncOutboxTable`) y reconectar a red para confirmar que el `SyncEngine` vacía la cola contra el backend real sin errores `422 Unprocessable Entity`.

---

## 4. Retirada y Eliminación Definitiva de Mocks (Paso Final a Producción)

Una vez que los **26 endpoints** estén 100% desplegados y validados contra el backend real:

### 1. Desconexión en el Cliente HTTP:
En `lib/core/network/http_client.dart`:
```dart
// Eliminar el MockInterceptor de la cadena de interceptores de Dio
dio.interceptors.addAll([
  authInterceptor,
  // mockInterceptor, <- RETIRAR DEFINITIVAMENTE
  LogInterceptor(responseBody: true),
]);
```

### 2. Traslado de Archivos de Mock a `app-2025/`:
```bash
mkdir -p app-2025/lib/core/network/mocks
git mv lib/core/network/mock_interceptor.dart app-2025/lib/core/network/mocks/
git mv lib/core/config/api_mock_config.dart app-2025/lib/core/network/mocks/
```

### 3. Certificación de Release:
```bash
flutter analyze
flutter build apk --release
```

- [ ] **0 referencias a `MockInterceptor`** en el árbol de código activo.
- [ ] La aplicación opera de forma nativa e integral contra **Backend 2026 en Staging/Producción**.
- [ ] Funcionamiento Offline-First garantizado mediante **Drift SQLite + Outbox Engine**.
