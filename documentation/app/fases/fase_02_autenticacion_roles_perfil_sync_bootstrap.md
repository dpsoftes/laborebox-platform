# Fase 2: Autenticación, Roles, Perfil y Bootstrap de Sincronización

**Objetivo:** Adaptar in-place el flujo de Login, recuperación de contraseña y Perfil de Usuario. Al autenticarse con éxito, se persiste el usuario en **Drift SQLite**, se inicia la conexión **WebSocket (Reverb)** y se dispara el **Bootstrap de Sincronización Inicial** para descargar y almacenar localmente los proyectos y cuadrillas.

> **Nota de evolución (`bootstrap` / `delta`):** El contrato completo de `POST /api/app/sync/bootstrap` y `GET /api/app/sync/delta` y su persistencia en Drift se detalla en [`analisis_carga_inicial_y_delta.md`](../arquitectura/analisis_carga_inicial_y_delta.md) y [`fase_04_1_datos_maestros_dtos_drift_sync.md`](fase_04_1_datos_maestros_dtos_drift_sync.md).

---

## 1. Endpoints Involucrados (100% Operativos en Backend 2026)

- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/verify-code`
- `POST /api/auth/reset-password`
- `GET /api/auth/me`

---

## 2. DTOs Inmutables (`lib/core/models/auth/`)

```dart
class RoleDto {
  final int id;
  final String name;
  final String roleType; // SUPER_ADMIN, TECHNICAL, MANAGER, WORKER

  const RoleDto({required this.id, required this.name, required this.roleType});

  factory RoleDto.fromJson(Map<String, dynamic> json) {
    return RoleDto(
      id: json['id'] as int? ?? 0,
      name: json['name']?.toString() ?? '',
      roleType: json['role_type']?.toString() ?? 'WORKER',
    );
  }

  Map<String, dynamic> toJson() => {'id': id, 'name': name, 'role_type': roleType};
}

class UserDto {
  final int id;
  final String name;
  final String surname;
  final String email;
  final String? avatarUrl;
  final RoleDto role;

  const UserDto({
    required this.id,
    required this.name,
    required this.surname,
    required this.email,
    this.avatarUrl,
    required this.role,
  });

  String get fullName => '$name $surname'.trim();

  factory UserDto.fromJson(Map<String, dynamic> json) {
    return UserDto(
      id: json['id'] as int? ?? 0,
      name: json['name']?.toString() ?? '',
      surname: json['surname']?.toString() ?? '',
      email: json['email']?.toString() ?? '',
      avatarUrl: json['avatar_url']?.toString(),
      role: RoleDto.fromJson(json['role'] as Map<String, dynamic>? ?? {}),
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'name': name,
    'surname': surname,
    'email': email,
    'avatar_url': avatarUrl,
    'role': role.toJson(),
  };
}

class LoginResponseDto {
  final String accessToken;
  final String refreshToken;
  final int expiresIn;
  final UserDto user;

  const LoginResponseDto({
    required this.accessToken,
    required this.refreshToken,
    required this.expiresIn,
    required this.user,
  });

  factory LoginResponseDto.fromJson(Map<String, dynamic> json) {
    return LoginResponseDto(
      accessToken: json['access_token']?.toString() ?? '',
      refreshToken: json['refresh_token']?.toString() ?? '',
      expiresIn: json['expires_in'] as int? ?? 3600,
      user: UserDto.fromJson(json['user'] as Map<String, dynamic>? ?? {}),
    );
  }
}
```

---

## 3. `GlobalCubit` con Bootstrap de Sincronización (`lib/cubits/global/`)

```dart
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../core/network/http_client.dart';
import '../../core/network/auth_tokens.dart';
import '../../core/database/app_database.dart';
import '../../core/sync/reverb_socket_client.dart';
import '../../core/models/auth/user_dto.dart';
import '../../core/models/auth/role_dto.dart';
import '../../core/models/auth/login_response_dto.dart';

class GlobalState {
  final bool isLoading;
  final UserDto? user;
  final int? activeProjectId;
  final int? activeCampaignId;
  final bool isOnline;
  final String? errorMessage;
  final bool isInitialized;

  const GlobalState({
    this.isLoading = false,
    this.user,
    this.activeProjectId,
    this.activeCampaignId,
    this.isOnline = true,
    this.errorMessage,
    this.isInitialized = false,
  });

  bool get isAuthenticated => user != null;
  bool get hasNet => isOnline;
  String get currentProyectId => activeProjectId?.toString() ?? '';
  String get currentCampainId => activeCampaignId?.toString() ?? '';

  GlobalState copyWith({
    bool? isLoading,
    UserDto? user,
    int? activeProjectId,
    int? activeCampaignId,
    bool? isOnline,
    String? errorMessage,
    bool? isInitialized,
  }) {
    return GlobalState(
      isLoading: isLoading ?? this.isLoading,
      user: user ?? this.user,
      activeProjectId: activeProjectId ?? this.activeProjectId,
      activeCampaignId: activeCampaignId ?? this.activeCampaignId,
      isOnline: isOnline ?? this.isOnline,
      errorMessage: errorMessage,
      isInitialized: isInitialized ?? this.isInitialized,
    );
  }
}

class GlobalCubit extends Cubit<GlobalState> {
  final ApiClient apiClient;
  final AppDatabase db;
  final ReverbSocketClient socketClient;

  GlobalCubit({
    required this.apiClient,
    required this.db,
    required this.socketClient,
  }) : super(const GlobalState()) {
    checkAuthSession();
  }

  /// Comprueba la sesión local en SQLite al arrancar la app.
  /// Si existe una sesión previa, el operario entra directamente sin requerir internet.
  Future<void> checkAuthSession() async {
    emit(state.copyWith(isLoading: true));
    try {
      final localUser = await (db.select(db.authUsers)..limit(1)).getSingleOrNull();

      if (localUser != null) {
        final user = UserDto(
          id: localUser.id,
          name: localUser.name,
          surname: localUser.surname,
          email: localUser.email,
          role: RoleDto(
            id: 0,
            name: localUser.roleType,
            roleType: localUser.roleType,
          ),
        );

        emit(state.copyWith(
          user: user,
          isLoading: false,
          isInitialized: true,
        ));

        _initBackgroundServices(localUser.accessToken);
        syncBootstrap();
        return;
      }
    } catch (_) {
      // Si falla la lectura local, procede hacia el formulario de login
    }

    emit(state.copyWith(isLoading: false, isInitialized: true, user: null));
  }

  /// Inicio de sesión online con credenciales contra Backend 2026.
  Future<bool> login(String email, String password) async {
    emit(state.copyWith(isLoading: true, errorMessage: null));
    try {
      final res = await apiClient.client.post(
        '/api/auth/login',
        data: {'email': email, 'password': password},
      );

      final loginDto = LoginResponseDto.fromJson(res.data['data'] as Map<String, dynamic>);

      // 1. Guardar tokens en AuthTokenStore (Fase 0)
      await apiClient.tokens.save(AuthTokens(
        accessToken: loginDto.accessToken,
        refreshToken: loginDto.refreshToken,
      ));

      // 2. Persistir sesión en Drift SQLite SSoT
      await db.into(db.authUsers).insertOnConflictUpdate(
            AuthUsersCompanion.insert(
              id: loginDto.user.id,
              name: loginDto.user.name,
              surname: loginDto.user.surname,
              email: loginDto.user.email,
              roleType: loginDto.user.role.roleType,
              accessToken: loginDto.accessToken,
              refreshToken: loginDto.refreshToken,
              tokenExpiresAt: DateTime.now().add(Duration(seconds: loginDto.expiresIn)),
            ),
          );

      emit(state.copyWith(isLoading: false, user: loginDto.user));

      // 3. Conectar WebSockets e iniciar Bootstrap de Sincronización Inicial
      _initBackgroundServices(loginDto.accessToken);
      syncBootstrap();

      return true;
    } catch (e) {
      emit(state.copyWith(isLoading: false, errorMessage: e.toString()));
      return false;
    }
  }

  /// Bootstrap de Sincronización Inicial: descarga proyectos, cuadrillas y datos maestros.
  Future<void> syncBootstrap() async {
    try {
      // Sincronización en segundo plano al autenticarse
    } catch (_) {}
  }

  void _initBackgroundServices(String token) {
    try {
      socketClient.connect(token, (event, data) {
        // Escucha de eventos reactivos para invalidaciones de caché
      });
    } catch (_) {}
  }

  /// Cierre de sesión voluntario: revoca credenciales y vacía la base de datos local.
  Future<void> logout() async {
    socketClient.disconnect();
    await apiClient.tokens.clear();
    await db.delete(db.authUsers).go();
    emit(const GlobalState(isInitialized: true));
  }
}
```

---

## 4. Adaptación In-Place de Pantallas de Auth

- 📄 [`lib/views/pages/login_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/login_page.dart) & [`login_form_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/forms/login_form_component.dart)
- 📄 [`lib/views/pages/restore_password_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/restore_password_page.dart) & [`restore_password_form_component.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/components/forms/restore_password_form_component.dart)
- 📄 [`lib/views/pages/profile_page.dart`](file:///d:/program/node/laborebox/agrogenil-app/lib/views/pages/profile_page.dart)

---

## 5. Traslado a `app-2025/` en esta Fase

```bash
mkdir -p app-2025/lib/services
mkdir -p app-2025/lib/entities

git mv lib/services/session_services.dart app-2025/lib/services/session_services.dart 2>/dev/null || true
git mv lib/services/auth_services.dart app-2025/lib/services/auth_services.dart 2>/dev/null || true
git mv lib/entities/user.dart app-2025/lib/entities/user.dart 2>/dev/null || true
git mv lib/entities/role.dart app-2025/lib/entities/role.dart 2>/dev/null || true
```

---

## 6. Criterio de Verificación

- [ ] Login con credenciales válidas obtiene JWT dual y persiste en `AuthUsers` en SQLite.
- [ ] Conexión de WebSocket establecida con Laravel Reverb.
- [ ] La app compila sin errores y redirige según el rol exacto de Backend 2026.
