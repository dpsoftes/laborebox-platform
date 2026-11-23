## 6. Ejecución de Fases de Desarrollo

### 6.1. Fase I: Módulo de Usuarios (Manual Técnico e Implementación)

La implementación del Módulo de Usuarios y Seguridad en **LaboreBox** se encuentra completada y plenamente estabilizada tanto en el Backend (Laravel modular) como en el Frontend (Angular 21 reactivo). A continuación se documenta su arquitectura y flujos operativos como manual técnico de referencia:

#### 6.1.1. Contrato de Endpoints y APIs (Backend - Laravel)

Todas las rutas están encapsuladas y aisladas por dominios lógicos dentro del directorio `api_2026/app/Users/`:

##### A. Endpoints de Seguridad y Sesión (`Route::prefix('auth')`)
*   `POST /api/auth/login`: Autentica al usuario en el sistema. Retorna el token JWT de acceso (`accessToken`), el tiempo de expiración y los datos básicos del perfil (incluyendo el rol asignado).
*   `POST /api/auth/refresh-token`: Renueva el token de acceso JWT utilizando la persistencia física del refresh token.
*   `POST /api/auth/forgot-password`: Inicia el flujo de recuperación. Valida el email y envía un código numérico temporal de 8 dígitos de recuperación.
*   `POST /api/auth/verify-code`: Valida si el código numérico de 8 dígitos proporcionado por el usuario es correcto y no ha expirado.
*   `POST /api/auth/reset-password`: Aplica el cambio físico de contraseña tras validar el token de verificación del flujo de recuperación.
*   `POST /api/auth/logout` (Protegido por `auth:api`): Inactiva de forma inmediata el token de sesión activo y limpia la persistencia física.

##### B. Endpoints de la Entidad de Usuarios (`Route::middleware('auth:api')`)
*   `POST /api/users`: Crea un nuevo usuario en el sistema. El payload recibe datos de perfil e imagen en Base64.
*   `PATCH /api/users/{id}`: Modificación parcial del usuario mediante lógica "Patch". Solo se envían al servidor las propiedades que hayan cambiado realmente (dirty checking en front).
*   `POST /api/users/list`: Listado tabulado, paginado y ordenable de usuarios del sistema. Cumple de forma estricta el estándar de `ListRequest` (filtros avanzados de columna, orden ascendente/descendente y paginado).
*   `GET /api/users/{id}`: Obtiene los detalles completos del perfil de un usuario por ID.
*   `DELETE /api/users/{id}`: Baja lógica (desactivación del estado `is_active`) del usuario para proteger la integridad e histórico contable de partes y tickets.

##### C. Endpoints de Roles y Permisos (`Route::middleware('auth:api')`)
*   `POST /api/roles`: Crea un perfil de rol y asigna su rango de permisos.
*   `PATCH /api/roles/{id}`: Actualiza la matriz de permisos y nivel del rol.
*   `POST /api/roles/list`: Listado paginado de roles del sistema.
*   `GET /api/roles/{id}`: Obtiene la matriz granular de acciones del rol.
*   `DELETE /api/roles/{id}`: Elimina lógicamente un perfil de rol.

---

#### 6.1.2. Enums Utilizados en Base de Datos y Código
La integridad jerárquica del sistema se apoya en los siguientes enums declarados a nivel de persistencia y compartidos mediante TypeScript:

```yaml
  RoleType:
    - TOTAL_ADMIN       # U1: Administrador General del sistema.
    - PARTIAL_ADMIN     # U2: Soporte administrativo parcial.
    - TECHNICIAN        # U3: Técnico agrícola / Ingeniero de campo.
    - MANAGER           # U4: Encargado / Responsable técnico de proyecto.
    - LIMITED_MANAGER   # U4.1: Manijero o jefe de cuadrilla.
    - WORKER            # U5: Operario de campo / Trabajador manual.
    - MANAGEMENT        # U6: Perfil de dirección y gerencia.
    - TEMP_AGENCY       # U7: Gestor de Empresa de Trabajo Temporal (ETT).

  Environment:
    - CMS               # Acceso restringido exclusivamente a la Web del CRM.
    - APP               # Acceso restringido exclusivamente a la App móvil de campo.
    - CMS_APP           # Acceso dual (CMS y App de campo).

  ActionType:
    - READ              # Permiso de lectura/visualización.
    - WRITE             # Permiso de edición de datos.
    - CREATE            # Permiso de inserción de nuevos registros.
    - DELETE            # Permiso de desactivación o baja lógica.
    - EXPORT            # Permiso de exportación masiva a Excel/PDF.
```

---

#### 6.1.3. Procesos del Frontend Angular 21
El flujo de desarrollo en el frontend sigue una arquitectura basada en Signals, DTOs inteligentes y componentes altamente atómicos:

*   **Página del Listado (`UsersListComponent`):**
    *   Implementa de forma declarativa el componente corporativo `as-data-table`.
    *   La carga de datos es totalmente reactiva en base a eventos de red (`onLoadData`).
    *   Consume el endpoint de paginado avanzado `/api/users/list` enviando la interfaz `LoadDataEvent`.
*   **Página del Detalle/Ficha (`UserDetailComponent`):**
    *   Incorpora los componentes de la librería compartida `dp-form` y `dp-input`.
    *   Utiliza la clase espejo `UserSignal` (que hereda de `BaseSignal`). Al cargar los datos del usuario, ejecuta el método `persist()` para tomar un snapshot de memoria.
    *   Al guardar los cambios mediante `onSave()`, ejecuta la función `toPatch()` para enviar en una petición `PATCH` únicamente los campos modificados (dirty checking) optimizando el ancho de banda y la velocidad en redes móviles de campo.
    *   Controla la carga polimórfica de ficheros (Base64) para el avatar mediante el evento `onAvatarChange`.

---

#### 6.1.4. Esquemas de Pantalla (UI Layouts)

> **Nota de Arquitectura:** Los esquemas presentados a continuación representan mapas técnicos y conceptuales diseñados exclusivamente para describir la distribución funcional de componentes, la vinculación de datos (bindings) y la lógica de negocio en el frontend. Tienen un fin estrictamente de ingeniería de software, por lo que no predeterminan ni tienen correspondencia obligatoria con el diseño visual, estético o artístico final (UI/UX) de la aplicación.

##### A. Listado de Usuarios (`/users`)
![Plano Técnico y Estructura del Grid - Listado de Usuarios](designs/technical/listado_usuarios_technical_1779096337096.png)

##### B. Detalle / Ficha del Usuario (`/users/:id` o `/users/new`)
![Plano Técnico y Enlaces de Datos (Signals) - Detalle de Usuario](designs/technical/ficha_usuario_technical_1779096350021.png)
