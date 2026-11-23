# Propuesta Técnica de Mejora y Refactorización (Fase 0)

**Destinatario:** Tomás (Desarrollador)  
**Revisor:** Paco Rodríguez (Arquitectura LaboreBox)  
**Fecha:** 20 de Octubre de 2026  
**Objetivo:** Mejorar los estándares arquitectónicos, mantenibilidad y eficiencia de memoria de la infraestructura de red, estableciendo un **Catálogo Canónico con resolución de rutas** y un **Registro Declarativo de Mocks** desacoplado.

---

# BLOQUE 1: Catálogo Canónico y Resolución de Parámetros (`pathParams`)

### 1.1. Diagnóstico del Código Actual
* **Ausencia de catálogo tipado:** Las rutas se escriben como cadenas mágicas literales dispersas (`'/api/auth/login'`, `'/api/warehouses/campaign/1'`).
* **Sin resolución de parámetros dinámicos:** Si un Cubit necesita invocar una ruta con variables (ej. `/api/crew-diaries/campaign/{campaignId}`), el código actual obliga a concatenar strings a mano en cada punto de llamada (`'/api/crew-diaries/campaign/$id'`).
* **Riesgo:** Si el backend cambia la estructura de una ruta, hay que rastrear y modificar decenas de archivos en Cubits, repositorios y tests.

### 1.2. Referencia en Frontend Angular
Angular centraliza las rutas en [`EndPoints.ts`](file:///d:/program/node/laborebox/src/app/services/EndPoints.ts) y utiliza la utilidad [`buildUrl`](file:///d:/program/node/laborebox/src/app/services/EndPoints.ts#L228):
```typescript
const url = buildUrl(EndPoints.projectAssetDetail, { projectId, id });
```
Los desarrolladores nunca escriben URLs literales ni las concatenan a mano.

### 1.3. Solución Técnica Propuesta

Este cambio sienta la base de toda la red, **SOLO afecta a [`http_client.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/core/network/http_client.dart)** y es **100% retrocompatible**:
* No afecta a `auth_interceptor.dart`, `auth_token_store.dart` ni `api_response.dart`.
* No rompe ninguno de los 16 tests existentes porque `pathParams` es un parámetro opcional con valor por defecto `null`.

#### A. Nuevo Archivo: `lib/core/network/api_endpoints.dart`
Catálogo centralizado de rutas usando `abstract final class` con `static const String`.  
> [!NOTE]
> En Dart, los `const String` se **canonicalizan en tiempo de compilación** y viven en la tabla de símbolos de la VM, consumiendo **0 bytes en el heap dinámico**.

```dart
/// Catálogo Centralizado de Endpoints de Backend 2026.
/// Constantes de compilación inmutables y de coste cero en heap.
abstract final class ApiEndpoints {
  // Autenticación
  static const login = '/api/auth/login';
  static const logout = '/api/auth/logout';
  static const refreshToken = '/api/auth/refresh-token';
  static const forgotPassword = '/api/auth/forgot-password';
  static const verifyCode = '/api/auth/verify-code';
  static const resetPassword = '/api/auth/reset-password';

  // Datos Maestros y Operativa
  static const taskTypesSimpleList = '/api/task-types/simple-list';
  static const crewDiariesCampaign = '/api/crew-diaries/campaign/{campaignId}';
  static const workerDiariesSave = '/api/worker-diaries/save';
  static const warehousesCampaign = '/api/warehouses/campaign/{campaignId}';
  static const recipesCampaign = '/api/recipes/campaign/{campaignId}';
}
```

#### B. Modificación en `lib/core/network/http_client.dart`
Añadir el helper privado `_resolvePath` y el parámetro opcional `pathParams` a `request` y a todos los verbos HTTP (`get`, `post`, `put`, `patch`, `delete`):

```dart
  /// Sustituye parámetros de ruta de tipo '{param}' por su valor codificado para URL.
  static String _resolvePath(String path, Map<String, Object>? pathParams) {
    if (pathParams == null || pathParams.isEmpty) return path;
    var resolved = path;
    pathParams.forEach((key, value) {
      resolved = resolved.replaceAll('{$key}', Uri.encodeComponent(value.toString()));
    });
    return resolved;
  }

  Future<ApiResponse<T>> request<T>(
    String path, {
    required String method,
    Map<String, Object>? pathParams, // <- NUEVO (Opcional)
    Object? data,
    Map<String, dynamic>? queryParameters,
    Options? options,
    T Function(dynamic json)? fromJson,
    CancelToken? cancelToken,
  }) async {
    final effectivePath = _resolvePath(path, pathParams);
    var statusCode = 0;
    try {
      final response = await _dio.request<dynamic>(
        effectivePath, // <- Usa la ruta resuelta
        data: data,
        queryParameters: queryParameters,
        options: (options ?? Options()).copyWith(method: method),
        cancelToken: cancelToken,
      );
      // ... resto del método exactamente igual
```

Y en los atajos de verbos (`get`, `post`, etc.):
```dart
  Future<ApiResponse<T>> get<T>(
    String path, {
    Map<String, Object>? pathParams, // <- NUEVO
    Map<String, dynamic>? queryParameters,
    Options? options,
    T Function(dynamic json)? fromJson,
    CancelToken? cancelToken,
  }) => request(
    path,
    method: 'GET',
    pathParams: pathParams,
    queryParameters: queryParameters,
    options: options,
    fromJson: fromJson,
    cancelToken: cancelToken,
  );
```

#### C. Ejemplo de Uso en un Cubit (Fases 2 en adelante)
```dart
// En lugar de concatenar cadenas a mano:
final response = await apiClient.get<CrewDiaryDto>(
  ApiEndpoints.crewDiariesCampaign,
  pathParams: {'campaignId': campaignId},
);
```

---

# BLOQUE 2: Arquitectura Declarativa de Mocks (Desacoplamiento Total)

Una vez establecido `ApiEndpoints` en el Bloque 1, construimos sobre él el sistema de simulación.

### 2.1. Diagnóstico del Código Actual
En [`mock_interceptor.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/core/network/mock_interceptor.dart), el interceptor asume responsabilidades que no le corresponden:
* **Conoce rutas y métodos HTTP:** Contiene expresiones regulares y rutas cableadas a mano (`/api/crew-diaries/campaign/(\d+)`, `/api/worker-diaries/save`, etc.).
* **Empotra datos de prueba:** Los payloads JSON de respuesta residen dentro de bloques `if/else` en el método `onRequest`.
* **Recompila expresiones regulares en cada petición:** Cada llamada HTTP evalúa y compila nuevos objetos `RegExp`, generando sobrecarga innecesaria de CPU y memoria en el dispositivo móvil.

### 2.2. Referencia en Frontend Angular
En Angular ([`mock-registry.ts`](file:///d:/program/node/laborebox/src/app/mockData/mock-registry.ts) y [`api.service.ts`](file:///d:/program/node/laborebox/src/app/services/api.service.ts#L69-L125)):
* El cliente de red es **100% ciego**: no sabe qué endpoints están mockeados.
* Existe un **único archivo de registro** (`MOCK_DATA_REGISTRY`). Si un endpoint está en el registro, se intercepta; si el backend lo implementa en producción, **simplemente se comenta o borra de ese registro** y la llamada viaja automáticamente a internet sin tocar una sola línea del servicio ni del interceptor.

### 2.3. Solución Técnica Propuesta

#### A. Nuevo Archivo: `lib/core/network/mock_registry.dart`
**Es el único archivo que se toca** para añadir un mock nuevo o para retirarlo cuando el backend despliegue el endpoint real. Utiliza las constantes ya definidas en `ApiEndpoints`:

```dart
import 'api_endpoints.dart';

/// Contexto con parámetros extraídos automáticamente de la URL y la petición.
class MockContext {
  final String method;
  final Map<String, String> routeParams;
  final Map<String, dynamic> queryParameters;
  final dynamic body;

  const MockContext({
    required this.method,
    required this.routeParams,
    required this.queryParameters,
    this.body,
  });
}

typedef MockHandler = dynamic Function(MockContext context);

/// Entrada de mock con precompilación de expresión regular (cero allocs en runtime).
class MockEntry {
  final String method;
  final String endpointTemplate;
  final MockHandler handler;
  final bool enabled;
  final RegExp _regex;
  final List<String> _paramNames;

  MockEntry({
    required this.method,
    required this.endpointTemplate,
    required this.handler,
    this.enabled = true,
  })  : _paramNames = _extractParams(endpointTemplate),
        _regex = _compileRegex(endpointTemplate);

  static List<String> _extractParams(String template) {
    return RegExp(r'\{([^}]+)\}')
        .allMatches(template)
        .map((m) => m.group(1)!)
        .toList(growable: false);
  }

  static RegExp _compileRegex(String template) {
    final pattern = template.replaceAllMapped(
      RegExp(r'\{[^}]+\}'),
      (_) => r'([^/]+)',
    );
    return RegExp('^$pattern\$');
  }

  MockContext? match({
    required String requestMethod,
    required String requestPath,
    required Map<String, dynamic> queryParameters,
    required dynamic body,
  }) {
    if (!enabled || method != requestMethod) return null;
    final match = _regex.firstMatch(requestPath);
    if (match == null) return null;

    final routeParams = <String, String>{};
    for (var i = 0; i < _paramNames.length; i++) {
      routeParams[_paramNames[i]] = Uri.decodeComponent(match.group(i + 1)!);
    }

    return MockContext(
      method: requestMethod,
      routeParams: routeParams,
      queryParameters: queryParameters,
      body: body,
    );
  }
}

/// REGISTRO GLOBAL DE SIMULACIÓN (Equivalente exacto a mock-registry.ts)
abstract final class MockRegistry {
  /// Lista de endpoints simulados.
  /// Si el backend despliega un endpoint en producción, SOLO se comenta o borra
  /// su entrada aquí (o se pone 'enabled: false'). Cero impacto en el resto del código.
  static final List<MockEntry> entries = [
    // 1. Diario de Cuadrillas
    MockEntry(
      method: 'GET',
      endpointTemplate: ApiEndpoints.crewDiariesCampaign,
      handler: (ctx) => {
        'id': 101,
        'campaign_id': int.tryParse(ctx.routeParams['campaignId'] ?? '') ?? 1,
        'date': ctx.queryParameters['date'] ??
            DateTime.now().toIso8601String().split('T').first,
        'status': 'DRAFT',
        'crews': <dynamic>[],
      },
    ),

    // 2. Guardado de Tareas
    MockEntry(
      method: 'POST',
      endpointTemplate: ApiEndpoints.workerDiariesSave,
      handler: (ctx) {
        final body = ctx.body;
        return {
          'id': 501,
          'status': 'REGISTERED',
          if (body is Map && body['client_uuid'] is String)
            'client_uuid': body['client_uuid'],
        };
      },
    ),

    // 3. Almacenes
    MockEntry(
      method: 'GET',
      endpointTemplate: ApiEndpoints.warehousesCampaign,
      handler: (ctx) => [
        {
          'id': 1,
          'name': 'Almacén Central Finca',
          'code': 'ALM-01',
          'products_count': 14,
        },
      ],
    ),

    // 4. Recetas
    MockEntry(
      method: 'GET',
      endpointTemplate: ApiEndpoints.recipesCampaign,
      handler: (ctx) => <dynamic>[],
    ),
  ];

  /// Busca coincidencia en el registro.
  static ({MockEntry entry, MockContext context})? findMatch({
    required String method,
    required String path,
    required Map<String, dynamic> queryParameters,
    required dynamic body,
  }) {
    for (final entry in entries) {
      final context = entry.match(
        requestMethod: method,
        requestPath: path,
        queryParameters: queryParameters,
        body: body,
      );
      if (context != null) {
        return (entry: entry, context: context);
      }
    }
    return null;
  }
}
```

#### B. Refactorización de `lib/core/network/mock_interceptor.dart`
El interceptor queda **100% genérico, ciego y limpio** (sin strings de rutas, sin datos y sin enums de módulos):

```dart
import 'package:dio/dio.dart';
import 'mock_registry.dart';

class MockInterceptor extends Interceptor {
  final bool enableMocks;
  final Uri apiOrigin;

  MockInterceptor({
    required this.apiOrigin,
    this.enableMocks = false,
  });

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    if (!enableMocks || options.uri.origin != apiOrigin.origin) {
      return handler.next(options);
    }

    final match = MockRegistry.findMatch(
      method: options.method.toUpperCase(),
      path: options.uri.path,
      queryParameters: options.queryParameters,
      body: options.data,
    );

    if (match == null) {
      return handler.next(options);
    }

    final responseData = match.entry.handler(match.context);

    handler.resolve(
      Response<dynamic>(
        requestOptions: options,
        statusCode: 200,
        extra: {'isMock': true},
        data: {
          'error': false,
          'message': 'MOCK_OK',
          'data': responseData,
        },
      ),
    );
  }
}
```

---

## 3. Resumen de Impacto y Secuencia de Aplicación para Tomás

El orden de trabajo para aplicar la mejora sin romper dependencias es el siguiente:

| Paso | Archivo | Acción | Impacto |
| :---: | :--- | :---: | :--- |
| **1** | `lib/core/network/api_endpoints.dart` | **NUEVO** | Se crea el catálogo de constantes `const` (Cero impacto en heap). |
| **2** | `lib/core/network/http_client.dart` | **AMPLIACIÓN** | Se añade soporte de `pathParams` (100% retrocompatible). |
| **3** | `lib/core/network/mock_registry.dart` | **NUEVO** | Se crea el registro consumiendo `ApiEndpoints`. |
| **4** | `lib/core/network/mock_interceptor.dart` | **REFACTOR** | Se simplifica el interceptor para consultar `MockRegistry`. |
| **5** | `test/core/network/http_client_test.dart` | **SIN CAMBIOS** | Los 16 tests existentes siguen pasando intactos. |
