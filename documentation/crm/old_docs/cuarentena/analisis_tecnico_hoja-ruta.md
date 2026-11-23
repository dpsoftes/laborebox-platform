# Documento de Alcance y Condiciones de Partida: Proyecto LABOREBOX

## 1. Estudio de Situación Inicial

El presente documento define el marco de ejecución técnica y operativa para el sistema **LABOREBOX**. Se establece de manera taxativa que el **Análisis Funcional (AF)** es el único documento maestro y definitivo que rige la lógica del sistema, las jerarquías de datos y los flujos de negocio. 

> [!IMPORTANT]
> **Actualización AF V2:** El término **"Sociedad"** ha sido reemplazado por **"Ente Administrativo"** en toda la documentación del AF. Este documento de hoja de ruta se actualiza para reflejar dicho cambio.

Para esta fase, se ha tomado como referencia visual el material "**Proyecto Olivo 2023 / PDF Agrogenil (57 páginas)**". Dichos diseños se definen formalmente como **bocetos o prototipos no vinculantes** cuya función es ilustrar una intención estética. No determinan el alcance funcional final ni obligan al cumplimiento de flujos de navegación (UX flow) allí mostrados. Toda implementación técnica se valida exclusivamente contra el AF para asegurar la integridad del núcleo del sistema.

## 2. Auditoría de Coherencia y Deuda Técnica

Tras contrastar el Análisis Funcional con el diseño visual propuesto, se ha detectado una brecha técnica que constituye la "Deuda de Diseño" inicial. El objetivo de esta sección es informar sobre las incoherencias detectadas para evitar desviaciones en el desarrollo.

### 2.1. Resumen de Incoherencias por Módulo

| Módulo | Estado en Diseño | Estado en FE | Incoherencia Detectada / Observación Crítica |
| :--- | :---: | :---: | :--- |
| **M01: Acceso** | Parcial | ✅ | Login + Forgot Password implementados. La recuperación de contraseña tiene endpoints BE documentados (auth/forgot-password, verify-code, reset-password). |
| **M02-03: Sujetos** | Parcial | ❌ | **Faltan campos críticos**: NUS (Seguridad Social) e IBAN bancario. AF V2 añadió Suspensión, Actividad y Tipo I/G. |
| **M06-07: Activos** | Parcial | ❌ | Faltan campos de Amortización y alertas visuales de Seguros. |
| **M08: Cuadrillas** | Error | ❌ | Error de etiquetado (Pág. 14: "Añadir campaña" en lugar de "Cuadrilla"). |
| **M09-10: Tickets** | Parcial | ❌ | Falta selector de báscula (Finca vs Ind.) y diseño de alerta de humedad. |
| **M10.1: Liquidac.** | **FALTA** | ❌ | El módulo de liquidaciones de cosecha no existe en el diseño actual. |
| **M12: Admin** | Parcial | ❌ | La matriz de permisos y el Cuaderno de Campo WEB están ausentes. |
| **M13: Alta Ext.** | Parcial | ❌ | No existe interfaz para la carga masiva (CSV) de empleados externos. AF V2 lo documenta como landing page ETT. |

### 2.2. Campos Críticos Faltantes en Base de Datos (UI)
Se identifica la ausencia de los siguientes campos obligatorios según normativa y AF:
*   **NUS (Número de la Seguridad Social):** Imprescindible para el alta de empleados.
*   **IBAN / Datos Bancarios:** Necesario para pagos a proveedores y empleados.
*   **Nº Registro (ROPO):** Obligatorio para la trazabilidad de productos fitosanitarios.
*   **Campos de Amortización:** Valor de compra y vida útil para el inventario de activos.

### 2.3. Verificación de Comentarios Técnicos
Se han auditado los 26 comentarios técnicos del coordinador (Ivan Castillo Calle). Se destaca que:
*   **Incumplimiento Crítico**: El campo "Humedad" sigue apareciendo en el ticket (Pág. 54) a pesar de la instrucción #09 de moverlo exclusivamente a analítica.
*   **Pendiente**: La lógica de "Sociedad en Liquidación" (#21) y "Facturas Rectificativas" (#23) no tiene respaldo visual.

## 3. Matriz de Riesgos y Gestión de Expectativas

La arquitectura de LABOREBOX debe protegerse contra el crecimiento descontrolado del alcance (*scope creep*) derivado de elementos puramente visuales.

### 3.1. Riesgos de Arquitectura (Verticalización)
La presencia de botones específicos para **"Aceituna", "Almendro" y "Trigo"** en el diseño sugiere una especialización de código no contemplada en el AF global. 
*   **Decisión Técnica**: Se implementará una lógica de **"Cultivo Genérico"**. Forzar la verticalización visual sin una base de datos polimórfica incrementaría el retrabajo en un 40%.

### 3.2. Funcionalidades "Fuera de Alcance" (Ghost Modules)
Se clasifican como módulos no amparados por el presupuesto de la Fase 1:

1.  **Motor Contable de PyG**: Dashboarding financiero con reglas de imputación complejas.
    > **ADVERTENCIA DE COHERENCIA:** El AF (`12_pyg_configuracion_global.md`) describe este módulo con detalle (EBITDA, dimensiones, drill-down, exportación Excel). Existe una **contradicción**: el AF lo incluye como parte del sistema, pero la hoja de ruta lo marca como fuera de alcance. **Decisión pendiente** con el cliente.
2.  **Analítica Avanzada (OLAP/BI)**: Gráficas dinámicas que requieran capas de procesamiento externo.
3.  **Cuaderno de Campo Automatizado**: Basado en eventos en tiempo real (solo se contempla el registro manual).
    > El AF (`12`) también lo menciona como "pendiente de definición normativa por la Junta de Andalucía". Coherente con estar fuera de alcance. 

### 3.3. Catálogo Maestro de Diseños Faltantes
Para el éxito de las Fases IV y V, el equipo de diseño **debe** entregar las siguientes interfaces antes de su desarrollo:
1.  **Matriz de Permisos Granular**: Gestión de roles CMS vs App (AF U1-U7 documentado).
2.  **Módulo de Liquidaciones**: Listado central y Generador de Liquidación (Tickets + Precios) — documentado en AF `10_tickets_cereal_otros_liquidaciones.md`.
3.  **Gestión de Seguros y Amortización**: Ficha técnica ampliada de maquinaria.
4.  **Interfaz de Carga Masiva (ETT)**: Drag-and-drop para archivos CSV/Excel — documentado en AF `13_alta_empleados_externos.md` como landing page.
5.  **Flujo de Recuperación de Credenciales**: Pantallas de seguridad de usuario — endpoints BE documentados en Fase I, frontend pendiente de diseño final.

### 3.4. Pendiente de Definición: Configuración Global y Ente Administrativo Global

> [!IMPORTANT]
> **Definición de Tenencia de Flota y Recursos Globales:**
> Se identifica como requerimiento estructural pendiente de definición en la interfaz de **Datos Globales / Configuración Global** (`12_pyg_configuracion_global.md`) un apartado específico para la selección del **Ente Administrativo Global (Empresa Gestora Matriz)**.
> 
> - **Objetivo:** Diferenciar las sociedades patrimoniales propietarias de fincas (que pertenecen a proyectos individuales) de la **Empresa Gestora Central** que opera y mueve su parque de maquinaria pesada, tractores y recursos humanos entre múltiples proyectos concurrentes.
> - **Funcionalidad requerida:**
>   1. Formulario/selector en Configuración Global para designar qué Ente Administrativo registrado en el sistema actúa como la **Entidad Matriz Global**.
>   2. Los activos sin proyecto asignado (`project_id = null`) y de titularidad de este Ente Administrativo Global conformarán el **Catálogo / Flota Central de Recursos**, disponible para ser utilizado en los partes diarios de trabajo de cualquiera de los proyectos gestionados.

---

## 4. Flujo de Desarrollo Integral

La implementación de LABOREBOX se ejecutará bajo un enfoque modular ascendente, priorizando la estructura global antes de la operativa de campo. Se utilizarán estándares de codificación extraídos del contexto, como el formato de referencia de proyectos (PR20230212AA).

### Tabla de Fases de Desarrollo

| Fase | Módulo | Submódulo | Progreso | Descripción |
| :--- | :--- | :--- | :---: | :--- |
| Fase I | Estructura Global | Configuración Global | 📄 AF | Selección del Ente Administrativo Global (Empresa Gestora) y parámetros generales del sistema. |
| Fase I | Estructura Global | País | ✅ FE | Configuración de parámetros regionales, moneda y zonas horarias base. |
| Fase I | Estructura Global | Roles | ✅ FE | Definición de jerarquías de acceso y matriz de permisos del sistema. |
| Fase I | Estructura Global | Usuarios | ✅ FE + BE | Gestión de credenciales, perfiles y logs de acceso al CRM. |
| Fase II | Gestión de Entidades | Sujetos | 📄 AF | Registro maestro de personas físicas y jurídicas vinculadas al sistema. |
| Fase II | Gestión de Entidades | Proveedores | 📄 AF | Administración de suministradores (ej. "New Holland Azul") y sus servicios. |
| Fase II | Gestión de Entidades | Clientes | 📄 AF | Gestión de la cartera de clientes y destinatarios finales de la producción. |
| Fase II | Gestión de Entidades | Entes Administrativos | 📄 AF | Configuración de entidades legales y estructuras administrativas propietarias. |
| Fase II | Gestión de Entidades | Tareas | 📄 AF + BE | Planificación, asignación y seguimiento de actividades agrícolas. |
| Fase III | Operativa de Proyectos | Proyectos | 📄 AF | Creación de proyectos marco siguiendo el estándar "Ref: PR20230212AA". |
| Fase III | Operativa de Proyectos | Campañas | 📄 AF | Gestión de ciclos agrícolas (ej. Olivo 2022) vinculados a proyectos. |
| Fase III | Operativa de Proyectos | Fincas | 📄 AF | Delimitación técnica y ubicación geográfica (ej. "Dos Hermanas", Sevilla). |
| Fase III | Operativa de Proyectos | Centros de Coste | 📄 AF | Estructura para el seguimiento financiero futuro de las campañas. |
| Fase III | Operativa de Proyectos | Cultivos | 📄 AF | Clasificación y gestión de variedades (ej. Picual) bajo lógica genérica. |
| Fase IV | Control de Recursos | Personal | 📄 AF | Gestión de la base de datos de trabajadores y sus fichas técnicas. |
| Fase IV | Control de Recursos | Cuadrillas | 📄 AF | Organización y asignación de grupos de trabajo operativos en campo. |
| Fase IV | Control de Recursos | Activos | 📄 AF | Control de maquinaria y equipos (ej. Activo "New Holland Azul"). |
| Fase IV | Control de Recursos | Stock | 📄 AF | Gestión de inventario de suministros, albaranes y movimientos de almacén. |
| Fase V | Gestión Operativa | Incidencias | 📄 AF | Registro y control de desviaciones u obstáculos en la operativa diaria. |
| Fase V | Gestión Operativa | Tickets | 📄 AF | Sistema de tickets por tipo de cultivo (Almendra, Aceituna, Cereal, etc.). |
| Fase V | Gestión Operativa | Liquidaciones | 📄 AF | Proceso de liquidación de tickets con acierto de precio. |
| Fase V | Gestión Operativa | Albaranes/Facturas | 📄 AF | Tramitación de albaranes y facturas con Drag & Drop. |
| — | **M13** | **Alta Empleados Externos** | 📄 AF | Landing page para ETTs + validación admin. No asignado a fase. |

**Leyenda:** ✅ FE = Frontend implementado · ✅ BE = Backend implementado · 📄 AF = Documentado en AF, pendiente de implementar · 🔄 En desarrollo · ❌ Sin iniciar

> **Nota:** Los submódulos de Fase I (País y Roles) están implementados parcialmente en el Frontend como parte de la estructura base del layout, stores y guards. El submódulo Usuarios está completo (Frontend + Backend).

## 5. Reglas de Comunicación y Seguridad Backend ↔ Frontend

Para garantizar un rendimiento óptimo, manejo de errores predecible y estandarización en las masivas tablas de datos (DataTables) del CMS, se establece el siguiente contrato de API REST:

### 5.1. Estándares de Petición y Seguridad (Headers)

El Backend se construirá como una API REST protegida mediante un sistema de autenticación por Token (con política de renovación/refresh token). Toda petición enviada desde el Frontend al Backend deberá incluir obligatoriamente las siguientes cabeceras (Headers), con la única excepción de los endpoints de Login y Recuperación de contraseña:

*   **Authorization**: Se enviará el token de sesión en formato `Bearer {token}`.
*   **LANG**: Se enviará la clave del idioma configurado para el usuario (ej. `LANG = "es"`) para garantizar la internacionalización de las respuestas y los mensajes de error. (Este campo se alimenta del selector de "Idioma" de la ficha del usuario).

### 5.2. Reglas de Respuesta y Códigos HTTP

El Backend tiene estrictamente prohibido devolver errores de servidor no controlados (códigos 500 o superiores). El servidor debe capturar cualquier excepción y devolver siempre una respuesta estructurada en formato JSON.

El estándar de códigos HTTP a utilizar será:
*   **Éxito**: Siempre devolverá `HTTP Code 200 OK`.
*   **Error**: Devolverá la familia de `HTTP Code 40x` (ej. 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found).

### 5.3. Estructura unificada del JSON de Respuesta

Cualquier endpoint del sistema devolverá un JSON con la siguiente interfaz inmutable (Esquema Padre):
-   **Campos de Control**:
    -   `error` (boolean): `true` si hubo un fallo, `false` en caso de éxito.
    -   `message` (string | array): Mensaje informativo o lista de errores de validación.
    -   `totalRegs` (integer, opcional): Solo para listados paginados.
    -   `data` (mixed): Objeto o array con los datos reales de la petición.

#### Estándares de Base de Datos y API
- **Retorno de ID en Creación**: Todas las peticiones `POST` de creación deben retornar en el objeto `data` el `id` generado por el sistema.
- **Normalización de Direcciones**: Se utilizará una tabla única `addresses` para centralizar la localización de Usuarios, Proyectos, Sociedades y Fincas. Ninguna tabla maestra contendrá campos de dirección embebidos.
- **Formato ISO**: Los códigos de país y de idioma se manejarán siempre en minúsculas (formato ISO).

**Reglas de Respuesta según el Resultado HTTP**:
*   Si `error: true` y el error es general, `message` será un **String**. Este string estará tipado mediante un Enum acordado entre Backend y Frontend (ej. `AUTH_EXPIRED`, `USER_NOT_FOUND`).
*   Si `error: true` y ocurre en una petición de mutación o creación (POST / PATCH), `message` será un **Array de objetos** para indicar errores de validación de campos. La clave (key) será el nombre exacto del campo erróneo o faltante, y el valor (value) será el texto del error a mostrar en la UI.
    *   *Ejemplo*: `[{"email": "El formato del documento es inválido"}, {"password": "Este campo es obligatorio"}]`.

**Manejo de la propiedad `data`:**
Contendrá la carga útil (payload) real de la petición. En el caso de endpoints de listados, la `data` será siempre un Array de objetos. Para llamadas de detalle, será un Objeto único. En endpoints transaccionales (ej. borrados o validación de códigos), puede devolver un boolean.

### 5.4. Estándar para Peticiones de Listados (Filtros y Paginación)

Dado que LABOREBOX cuenta con tablas de datos complejas en casi todos sus módulos (Sujetos, Albaranes, Tickets), todas las peticiones POST destinadas a obtener un listado deberán soportar la siguiente estructura de parámetros en la petición:

*   **page** (number, opcional): Página solicitada, basada en índice 0. Si se omite, el sistema asume que se piden todos los registros.
*   **rows** (number, opcional): Cantidad de registros por página. Si no se indica la propiedad `page`, este parámetro se ignora.
*   **search** (string, opcional): Cadena de texto para la búsqueda genérica (el buscador global de la tabla que busca coincidencias en cualquier campo visible del objeto).
*   **order** (string, opcional): Nombre de la columna/campo por la que se ordenará la tabla.
    *   *Comportamiento natural*: Orden ascendente (menor a mayor / A-Z).
    *   *Comportamiento inverso*: Si el string incluye el prefijo `-` (ej. `-fecha_alta`), el orden será descendente (mayor a menor / Z-A).
*   **filters** (array de objetos, opcional): Estructura para los filtros específicos por columnas de la tabla. Su formato será `{[nombre del campo]: valor, full: boolean}`.
    *   Si `full: false` (o se omite): La búsqueda será parcial (equivalente a un `LIKE %valor%` en SQL).
    *   Si `full: true`: La búsqueda exigirá una coincidencia exacta de inicio a fin.
*   **withTotals** (boolean, opcional): Flag de control para la paginación del Frontend. Si se envía a `true`, el Backend está obligado a calcular y devolver en la respuesta la propiedad `totalRegs` con el número total de registros que cumplen la condición actual de búsqueda/filtros en la base de datos, independientemente del límite impuesto por `rows` o `page`.

#### Ejemplos de uso del Estándar de Listados

**Ejemplo 1: Búsqueda básica con paginación (Petición POST)**
*   **Request URL**: `POST /api/employees/list`
*   **Payload**:
```json
{
  "page": 0,
  "rows": 5,
  "search": "carlos",
  "withTotals": true
}
```
*   **Response**:
```json
{
  "error": false,
  "message": null,
  "data": [
    {
      "id": 1,
      "name": "Carlos López",
      "role": "Worker",
      "status": "active"
    },
    {
      "id": 2,
      "name": "Juan Carlos Pérez",
      "role": "Technician",
      "status": "active"
    },
    {
      "id": 3,
      "name": "Carlos García",
      "role": "Worker",
      "status": "active"
    },
    {
      "id": 4,
      "name": "Carlos Alberto Ruiz",
      "role": "Manager",
      "status": "active"
    },
    {
      "id": 5,
      "name": "José Carlos Marín",
      "role": "Worker",
      "status": "inactive"
    }
  ],
  "totalRegs": 45
}
```

**Ejemplo 2: Filtros avanzados y ordenación inversa (Petición POST)**
*   **Request URL**: `POST /api/tickets/list`
*   **Payload**:
```json
{
  "page": 1,
  "rows": 5,
  "order": "-date_created",
  "filters": {
    "status": { "value": "pending", "full": true },
    "project_name": { "value": "Olivo", "full": false }
  },
  "withTotals": true
}
```
*   **Response**:
```json
{
  "error": false,
  "message": null,
  "data": [
    {
      "id": 104,
      "subject": "Avería tractor",
      "date_created": "2023-10-25",
      "status": "pending"
    },
    {
      "id": 103,
      "subject": "Falta suministro",
      "date_created": "2023-10-24",
      "status": "pending"
    },
    {
      "id": 102,
      "subject": "Rotura tubería",
      "date_created": "2023-10-23",
      "status": "pending"
    },
    {
      "id": 101,
      "subject": "Mantenimiento preventivo",
      "date_created": "2023-10-22",
      "status": "pending"
    },
    {
      "id": 100,
      "subject": "Revisión niveles",
      "date_created": "2023-10-21",
      "status": "pending"
    }
  ],
  "totalRegs": 120
}
```

### 5.5. Estándar para Selectores (Simple Lists)

Todas las entidades maestras susceptibles de ser utilizadas en selectores (ej. Clientes, Proveedores, Sujetos, Proyectos, Sociedades, etc.) deben exponer un endpoint específico denominado `{controlador}/simple-list/{type?}`.

Este endpoint podrá recibir un parámetro opcional `/{type}` en la URL para filtrar los resultados por una categoría específica en caso de que el contexto del controlador lo permita (ej. traer solo "Workers" en un selector de personal de obra).

Este endpoint retornará siempre un listado de objetos simplificados con la siguiente interfaz:
*   **id** (number): Identificador único del registro.
*   **name** (string): Nombre descriptivo (label). En el caso de personas físicas (Sujetos), este campo se compondrá mediante la concatenación de `apellidos` + `nombre`.
*   **type** (string, opcional): Categoría o identificación especial del registro (ej. "Worker", "Client", "Provider").

**Ejemplo 3a: Obtención de listado simplificado básico (Petición GET)**
*   **Request URL**: `GET /api/projects/simple-list`
*   **Response**:
```json
{
  "error": false,
  "message": null,
  "data": [
    {
      "id": 1,
      "name": "Proyecto Olivo Poniente"
    },
    {
      "id": 2,
      "name": "Campaña Almendro 2024"
    }
  ]
}
```

**Ejemplo 3b: Obtención de listado simplificado con categorización (Petición GET)**
*   **Request URL**: `GET /api/subjects/simple-list`
*   **Response**:
```json
{
  "error": false,
  "message": null,
  "data": [
    {
      "id": 1,
      "name": "García López, Juan",
      "type": "Worker"
    },
    {
      "id": 2,
      "name": "Martínez Ruiz, Maria",
      "type": "Client"
    },
    {
      "id": 3,
      "name": "López Pérez, Carlos",
      "type": "Provider"
    },
    {
      "id": 4,
      "name": "Rodríguez García, Ana",
      "type": "Worker"
    },
    {
      "id": 5,
      "name": "Sánchez Fernández, José",
      "type": "Worker"
    }
  ]
}
```

**Ejemplo 3c: Obtención de listado simplificado filtrado por tipo (Petición GET)**
*   **Request URL**: `GET /api/subjects/simple-list/Worker`
*   **Response**:
```json
{
  "error": false,
  "message": null,
  "data": [
    {
      "id": 1,
      "name": "García López, Juan",
      "type": "Worker"
    },
    {
      "id": 4,
      "name": "Rodríguez García, Ana",
      "type": "Worker"
    },
    {
      "id": 5,
      "name": "Sánchez Fernández, José",
      "type": "Worker"
    }
  ]
}
```

### 5.6. Estándar de Gestión de Archivos (Almacenamiento Polimórfico)

Para garantizar una gestión eficiente, segura y escalable de la documentación y material gráfico vinculado a cualquier entidad (Usuarios, Proyectos, Clientes, etc.), se establece un sistema centralizado de archivos basado en las siguientes reglas:

#### 5.6.1. Lógica de Subida y Registro
- **Formato de Carga**: El Frontend enviará los archivos mediante peticiones JSON estándar, utilizando una propiedad de tipo **String Base64**.
- **Registro en Base de Datos**: Cada subida genera un registro único en la tabla `files`.
- **Relación Polimórfica**: Se utiliza el par de campos `owner_type` (nombre de la tabla origen) y `owner_id` (ID del registro padre) para vincular el archivo sin necesidad de claves foráneas múltiples.
- **Categorización Específica**: El campo `custom_type` permite distinguir la función del archivo dentro de una misma entidad (ej. diferenciar un "avatar" de una "galería_fotos" en la ficha de un usuario).

#### 5.6.2. Almacenamiento Físico y Nomenclatura
Para evitar duplicidad de nombres, colisiones y riesgos de seguridad, se seguirá estrictamente este flujo:
1. El sistema genera un **UUID (GUID)** único para cada archivo.
2. El archivo se guarda en el storage físico utilizando dicho **UUID como nombre de archivo**, manteniendo la extensión original.
3. El nombre original proporcionado por el usuario se conserva únicamente en la base de datos para su visualización en la interfaz.

**Ejemplo 4: Subida de archivo (Avatar de Usuario)**
*   **Request URL**: `POST /api/files/upload`
*   **Payload**:
```json
{
  "owner_type": "user",
  "owner_id": 101,
  "custom_type": "avatar",
  "name": "foto_perfil_carlos.jpg",
  "file": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ..."
}
```
*   **Response**:
```json
{
  "error": false,
  "message": "FILE_UPLOAD_SUCCESS",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "foto_perfil_carlos.jpg",
    "extension": "jpg",
    "custom_type": "avatar",
    "mime_type": "image/jpeg",
    "size": 1024576,
    "created_at": "2023-10-25T10:00:00Z"
  }
}
```


---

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


---

### 6.2. Fase II: Módulo de Tareas y Tarifación de Proyectos

La incorporación del Módulo de Tareas (Fase II) y su vinculación con la Etapa 7 del asistente de Proyectos se detalla a continuación como especificación del diseño técnico de persistencia y propuesta de frontend:

#### 6.2.1. Estructura de Base de Datos y Persistencia

Para dar soporte contable y de registro a las operaciones agrícolas, se definen las siguientes tablas de control en base de datos:

##### A. Tabla de Tipos de Tareas (`task_types`)
Nueva tabla que almacena las categorías/agrupaciones dinámicas de tareas parametrizadas de acuerdo con el diseño de Figma:
*   `id` (integer, PK, auto-increment).
*   `country_code` (varchar(2), not null): Código ISO del país al que pertenece el tipo (ej.: `"es"`, `"pt"`).
*   `name` (varchar, not null): Nombre descriptivo del tipo de tarea (ej.: `"Recolección"`, `"Poda"`).
*   `is_harvest` (boolean, default `false`): Si aplica para labores de recolección en campo.
*   `is_pruning` (boolean, default `false`): Si aplica para labores de poda estructural.
*   `is_accounting` (boolean, default `false`): Si tiene implicaciones directas en la contabilidad y PyG.
*   `is_active` (boolean, default `true`): Estado lógico (activo/inactivo).
*   `created_at` / `updated_at` (timestamps).

> **⚠️ ACTUALIZACIÓN / CAMBIO EN NUEVA VERSIÓN (Mayo 2026):** Se introduce esta nueva tabla para posibilitar una gestión dinámica de los Tipos de Tarea, reemplazando el enum cerrado `GlobalTaskGroup` original de la Fase II. Incluye los parámetros de comportamiento del tipo mapeados desde el diseño de Figma (`is_harvest`, `is_pruning`, `is_accounting`).

##### B. Tabla de Catálogo Maestro (`tasks`)
Almacena la definición de las tareas a nivel general del CMS:
*   `id` (integer, PK, auto-increment).
*   `country_code` (varchar(2), not null): Asociación regional de país (ej.: `"es"`, `"pt"`).
*   `code` (varchar, unique, not null): Código de negocio único (ej.: `"101"`).
*   `concept` (varchar, not null): Nombre descriptivo de la tarea (ej.: `"Recolección manual"`).
*   `task_type_id` (integer, FK -> `task_types.id`, not null): Clave foránea al tipo de tarea dinámico.
*   `is_unproductive` (boolean, default `false`): Flag para tareas improductivas.
*   `requires_vehicle` / `requires_implement` / `requires_fuel` (boolean, default `false`): Flags requeridos por la App móvil para el inicio de jornada en campo.
*   `is_treatment` (boolean, default `false`): Determina si la tarea es de tipo fitosanitario (para el Cuaderno de Campo).
*   `is_external` (boolean, default `false`): Si puede ser realizada por personal externo/ETTs.
*   `generates_delivery_note` (boolean, default `false`): Si el inicio de la tarea genera un albarán de entrada de cosecha de forma automática.
*   `requires_crew` (boolean, default `false`): Si la tarea exige la asociación de una cuadrilla de trabajadores.
*   `split_by_crews` (boolean, default `false`): Si se reparte la duración/coste de la labor entre las cuadrillas existentes en el día.
*   `next_campaign` (boolean, default `false`): Flag si se ejecutará en la campaña siguiente.
*   `split_by_plots` (boolean, default `false`): Si la tarea requiere reparto proporcional por parcelas.
*   `notes` (varchar, nullable): Indicaciones o especificaciones internas.
*   `is_active` (boolean, default `true`): Baja lógica de la tarea.
*   `created_at` / `updated_at` (timestamps).

> **⚠️ ACTUALIZACIÓN / CAMBIO EN NUEVA VERSIÓN (Mayo 2026):** Se modifica la relación de tipo de tarea reemplazando la columna string `global_group` por `task_type_id` (FK a la nueva tabla `task_types`). Además, se incorporan 8 nuevos flags booleanos (`is_treatment`, `is_external`, `generates_delivery_note`, `requires_crew`, `split_by_crews`, `next_campaign`, `split_by_plots`) y `country_code` para cumplir de forma estricta con el diseño visual de Figma para añadir tareas específicas.

##### C. Tabla de Unidades de Coste por Tarea (`task_cost_units`)
Mantiene la relación M:N de multiselección de unidades de coste permitidas para cada tarea del catálogo global:
*   `task_id` (integer, FK -> `tasks.id`).
*   `cost_unit` (CostUnit, not null): Unidades de coste aplicables (`HOUR`, `KG`, `UNIT`, `TREES`, `HECTARE`, `METER`).
*   *Clave Primaria Compuesta*: `(task_id, cost_unit)`.

##### D. Tabla de Configuración en Proyecto (`project_tasks`)
Vincula de forma general las tareas habilitadas en un proyecto concreto:
*   `project_id` (integer, FK -> `projects.id`).
*   `task_id` (integer, FK -> `tasks.id`).
*   `is_enabled` (boolean, default `true`): Si está activa en el proyecto actual.
*   *Clave Primaria Compuesta*: `(project_id, task_id)`.

##### E. Tabla de Tarifas por Unidad de Coste en Proyecto (`project_task_rates`)
Asigna tarifas individuales a cada unidad de coste habilitada para una tarea dentro de un proyecto:
*   `project_id` (integer, FK -> `projects.id`).
*   `task_id` (integer, FK -> `tasks.id`).
*   `cost_unit` (CostUnit, not null): Unidad de coste a tarificar.
*   `rate` (decimal(10,2), nullable): Importe de la tarifa. Null indica habilitada sin tarifa.
*   *Clave Primaria Compuesta*: `(project_id, task_id, cost_unit)`.

> [!NOTE]
> **NOTAS DE CAMBIO PARA EL DESARROLLADOR DE BACKEND (`api_2026`):**
> Para dar soporte a la refactorización dinámica del catálogo de tareas, se deben aplicar las siguientes modificaciones estructurales:
> 1. **Eliminar el Enum `GlobalTaskGroup`** en código y base de datos.
> 2. **Crear la tabla `task_types`** con sus columnas de parametrización (`country_code`, `name`, `is_harvest`, `is_pruning`, `is_accounting`, `is_active`).
> 3. **Modificar la tabla `tasks`**:
>    * Reemplazar la columna string `global_group` por `task_type_id` (FK a `task_types.id`).
>    * Agregar la columna `country_code`.
>    * Inyectar los 7 nuevos flags booleanos de Figma: `is_treatment`, `is_external`, `generates_delivery_note`, `requires_crew`, `split_by_crews`, `next_campaign`, `split_by_plots`.
> 4. **Actualizar el API controller y requests**: Adaptar las validaciones de `TaskController` para validar la clave foránea `task_type_id` y procesar los nuevos campos en `store` y `update`.
> 5. **Crear el CRUD API de `TaskTypeController`** expuesto bajo el path `/api/task-types`.

##### F. Contrato de Endpoints y APIs (Backend - Laravel)
Todas las rutas están expuestas modularmente en el sistema de enrutamiento del backend (`api_2026/app/Tasks/Task/Routes/api.php`):

###### 1. Endpoints de Tipos de Tareas (Catálogo Dinámico)
*   `GET /api/task-types/simple-list`: Obtiene un listado simplificado (id, name) de todos los tipos de tareas activos para selectores.
*   `POST /api/task-types/list`: Listado paginado de tipos de tareas con filtros de búsqueda y ordenación.
*   `POST /api/task-types`: Registra un nuevo tipo de tarea configurando sus parámetros de comportamiento (`country_code`, `name`, `is_harvest`, `is_pruning`, `is_accounting`, `is_active`).
*   `GET /api/task-types/{id}`: Obtiene el detalle de un tipo de tarea por ID.
*   `PATCH /api/task-types/{id}`: Modificación parcial de los flags o nombre del tipo de tarea.
*   `DELETE /api/task-types/{id}`: Baja lógica (desactivación del flag `is_active`) del tipo de tarea.

###### 2. Endpoints de Catálogo Maestro de Tareas
*   `POST /api/tasks/list`: Listado paginado y ordenable del catálogo global de tareas.
*   `POST /api/tasks`: Crea una nueva tarea maestra en el catálogo y la relaciona con un tipo de tarea (`task_type_id`).
*   `GET /api/tasks/{id}`: Obtiene los detalles de una tarea del catálogo.
*   `PATCH /api/tasks/{id}`: Modificación parcial de la tarea maestra.
*   `DELETE /api/tasks/{id}`: Desactivación lógica de la tarea.

###### 3. Endpoints de Tareas en Proyectos y Tarifas
*   `POST /api/projects/{projectId}/tasks`: Asigna tareas al proyecto indicando la tarifa (`rate`) y si está habilitada (`is_enabled`).
*   `DELETE /api/projects/{projectId}/tasks/{taskId}`: Desvincula una tarea del proyecto.
*   `GET /api/projects/{projectId}/tasks`: Devuelve el listado de tareas asignadas al proyecto.
*   `GET /api/projects/{projectId}/tasks/active`: Retorna el listado de tareas del proyecto marcadas como habilitadas.
*   `GET /api/tasks/simple-list/project/{projectId}/{task_type_id?}`: Obtiene un listado simplificado de las tareas asociadas al proyecto, filtrable por el tipo de tarea (`task_type_id`).

---

#### 6.2.2. Diseño de Flujo y Procesos en el Frontend Angular 21

La integración en el CRM se ejecutará mediante tres interfaces y lógicas reactivas principales:

##### A. Administración del Catálogo Maestro
*   Ubicada en una nueva sección general de administración del CMS (`/tasks`).
*   Muestra un listado paginado avanzado (`as-data-table`) de la tabla `tasks` con filtros de búsqueda por código, concepto, grupo global (`GlobalTaskGroup`) y estado lógico.
*   Permite crear y editar las tareas controlando las reglas de validación y la asignación del tipo de métrica (`TaskUnit`).

##### B. Configuración de Tarifas en el Proyecto (Etapa 7 del Asistente)
Durante el asistente guiado de creación/edición de proyectos (pestaña 7: Tareas):
*   Se inyecta el `AppStore` para guardar el estado del proyecto temporal en el flujo secuencial de pestañas.
*   Se cargan las tareas del catálogo general en una cuadrilla tabular.
*   Para cada tarea del listado, el usuario tiene un interruptor de habilitación (`is_enabled`) y un campo de entrada numérica interactivo (`d-input` tipo número) para definir el `rate` (Tarifa €).
*   Al activar una tarea, el sistema lee dinámicamente la propiedad `unit_of_measure` de la tarea y muestra una etiqueta de sufijo en la caja de texto del precio (ej. si es `HOURS` muestra `"€ / h"`, si es `KG` muestra `"€ / Kg"`).
*   El componente utiliza Signals de tipo array para realizar la acumulación local de datos reactiva, y al finalizar la etapa, invoca el endpoint `POST /api/projects/{projectId}/tasks` enviando el payload unificado para persistir en `project_tasks`.

##### C. Selectores Contextuales de Tarea en Partes de Trabajo y Cuadrillas
*   Cuando la App de campo o el panel de incidencias requiere seleccionar una tarea para un operario en un proyecto específico, se invoca el selector contextual con prefijo limpio: `/api/tasks/simple-list/project/{projectId}`.
*   Este selector únicamente autopoblará los dropdowns con los nombres formateados (`SimpleListItemDto`: `id`, `name: "Código - Concepto"`, `type: GlobalTaskGroup`) de aquellas tareas que tengan la relación activa en `project_tasks`.

---

#### 6.2.3. Esquemas de Pantalla (UI Layouts)

> **Nota de Arquitectura:** Los esquemas presentados a continuación representan mapas técnicos y conceptuales diseñados exclusivamente para describir la distribución funcional de componentes, la vinculación de datos (bindings) y la lógica de negocio en el frontend. Tienen un fin estrictamente de ingeniería de software, por lo que no predeterminan ni tienen correspondencia obligatoria con el diseño visual, estético o artístico final (UI/UX) de la aplicación.

##### A. Administración del Catálogo Maestro (`/tasks`)
![Plano Técnico y Estructura del Catálogo - Administración de Tareas](designs/technical/catalogo_tareas_technical_1779096528376.png)

##### B. Ficha de Tarea - Crear / Editar en Catálogo Maestro (Modal Dialog)
![Plano Técnico y Formulario de Tarea Maestro - Crear / Editar](designs/technical/ficha_tarea_maestro_technical_1779096706750.png)

##### C. Configuración de Tarifas en el Proyecto (Etapa 7 del Asistente)
![Plano Técnico y Asignación de Tarifas - Etapa 7 del Asistente de Proyectos](designs/technical/asistente_tareas_technical_1779096542680.png)

---

### 6.3. Fase III: Módulo de Proyectos

El Módulo de Proyectos constituye el núcleo organizativo de la operativa agrícola en LaboreBox. Un proyecto representa un marco de ejecución que agrupa fincas, parcelas catastrales (SIGPAC), capas cartográficas, cultivos, riego, campañas y tareas, siguiendo el estándar de referencia `PR20230212AA`.

#### 6.3.1. Estructura de Base de Datos y Persistencia

Para dar soporte a la jerarquía de datos territorial y operativa, se definen las siguientes tablas distribuidas en los módulos backend `Projects/`, `Layers/` y `Farms/`:

##### A. Tabla de Proyectos (`projects`)
Almacena los datos marco de cada proyecto:
- `id` (integer, PK, auto-increment).
- `name` (varchar, not null): Nombre descriptivo (ej.: `"Proyecto Olivo 2023"`).
- `address_id` (integer, FK -> `addresses.id`, nullable): Dirección fiscal/administrativa del proyecto.
- `timezone` (varchar, not null, default `"Europe/Madrid"`): Huso horario sincronizado automáticamente con el país de la dirección (`Europe/Madrid` para España, `Europe/Lisbon` para Portugal).
- `logo` (varchar, nullable): Imagen del logo en Base64.
- `is_active` (boolean, default `true`): Baja lógica del proyecto.
- `created_at` (timestamp): Fecha de creación.

> **Nota de Arquitectura:** El modelo `Project` no dispone de `updated_at` (`UPDATED_AT = null`). Las relaciones se gestionan mediante `BelongsToMany` con la tabla pivote `user_projects` (usuarios), `project_tasks` (tareas del catálogo) y `HasMany` a `ProjectTaskRate`.

##### B. Tabla de Direcciones Normalizadas (`addresses`)
Tabla única compartida por todo el sistema para almacenar direcciones postales con geolocalización:
- `id` (integer, PK, auto-increment).
- `address` (varchar, not null): Dirección completa (calle, número, etc.).
- `postal_code` (varchar, not null).
- `city` (varchar, not null).
- `region` (varchar, not null).
- `country` (varchar(2), not null): Código ISO del país (`"es"`, `"pt"`).
- `lat` / `lng` (decimal, not null): Coordenadas de geolocalización.

##### C. Tabla Pivote de Asignación de Usuarios (`user_projects`)
- `user_id` (integer, FK -> `users.id`).
- `project_id` (integer, FK -> `projects.id`).
- `assigned_at` (timestamp).
- *Clave Primaria Compuesta*: `(user_id, project_id)`.

##### D. Tabla de Fincas (`farms`)
Cada proyecto puede contener múltiples fincas (parcelas rústicas con dirección propia):
- `id` (integer, PK, auto-increment).
- `project_id` (integer, FK -> `projects.id`, not null).
- `name` (varchar, not null): Nombre de la finca (ej.: `"Dos Hermanas"`).
- `address` (varchar): Dirección de la finca.

> **Cambio respecto a versión inicial:** Se elimina `entity_id` de `farms`. El titular catastral se asigna exclusivamente a nivel de parcela SIGPAC (`sigpac_plots.entity_id`), que es la fuente de verdad para el cálculo dinámico de participaciones en capas de cultivo y riego.

##### E. Tabla de Parcelas SIGPAC (`sigpac_plots`)
Almacena las parcelas catastrales con geometría vectorial para su visualización en mapa:
- `id` (integer, PK, auto-increment).
- `farm_id` (integer, FK -> `farms.id`, not null): Finca a la que pertenece.
- `name` (varchar): Identificador o nombre de la parcela catastral.
- `sigpac_type` (varchar): Tipo de parcela SIGPAC (ej.: `"polígono-parcela"`).
- `area_ha` (decimal(12,4), not null): Superficie en hectáreas.
- `geometry` (geometry / GeoJSON, not null): Polígono georreferenciado (almacenado como `GeoPolygon` en frontend).
- `entity_id` (integer, FK -> `entities.id`, nullable): Ente administrativo propietario.

##### F. Tabla de Capas Cartográficas (`layers`)
Define las capas temáticas que estructuran las parcelas de cultivo y riego dentro de un proyecto:
- `id` (integer, PK, auto-increment).
- `project_id` (integer, FK -> `projects.id`, not null).
- `layer_type` (enum: `CROP` | `IRRIGATION`, not null): Tipo de capa (cultivo o riego).
- `name` (varchar, not null): Nombre descriptivo de la capa (ej.: `"Cultivos Campaña 2023"`).
- `is_mandatory` (boolean, default `true`): Indica si la capa es obligatoria para la operativa.

##### G. Tabla de Parcelas de Cultivo / Riego (`layer_parcels`)
Contiene las parcelas asociadas a cada capa, con subtipado lógico según `layer_type`:

**Tipo CROP (LayerParcelCrop):**
- `id` (integer, PK, auto-increment).
- `farm_id` (integer, FK -> `farms.id`).
- `geometry` (geometry, not null): Polígono del recinto de cultivo.
- `area_ha` (decimal(12,4)): Superficie del recinto.
- `cost_center_name` (varchar): Nombre del centro de coste para seguimiento financiero.
- `sigpac_plot_ids` (relación M:N vía `layer_parcel_crop_sigpac_plots`): Múltiples parcelas catastrales que abarca este recinto de cultivo.
- `crop_type_id` (integer, FK -> `crop_types.id`): Tipo de cultivo (ej.: olivo, almendro).
- `variety_id` (integer, FK -> `varieties.id`): Variedad (ej.: Picual, Arbequina).
- `nature` (enum: `PRODUCTIVE` | `UNPRODUCTIVE`): Naturaleza productiva.
- `system` (enum: `TRADITIONAL` | `INTENSIVE` | `SUPERINTENSIVE`): Sistema de cultivo.
- `irrigation_type` (enum: `IRRIGATED` | `RAINFED`): Tipo de riego.
- `num_trees` (integer, nullable): Número de árboles.
- `planting_framework` (varchar, nullable): Marco de plantación (ej.: `"7x5"`).
- `planting_year` (integer, nullable): Año de plantación.

**Tipo IRRIGATION (LayerParcelIrrigation):**
- `id` (integer, PK, auto-increment).
- `farm_id` (integer, FK -> `farms.id`).
- `geometry` (geometry): Polígono del sector de riego.
- `area_ha` (decimal(12,4)).
- `name` (varchar): Nombre del sector de riego (ej.: `"Sector Norte"`).
- `sigpac_plot_ids` (relación M:N vía `layer_parcel_irrigation_sigpac_plots`): Múltiples parcelas catastrales que abarca este sector de riego.
- `flow_rate_m3h` (decimal): Caudal en m³/h.
- `injection_speed` (decimal): Velocidad de inyección.

**Tablas Pivote M:N:**
Cada capa de cultivo/riego puede abarcar múltiples recintos SIGPAC. Se definen dos tablas pivote:

**`layer_parcel_crop_sigpac_plots`:**
- `layer_parcel_crop_id` (integer, FK -> `layer_parcel_crops.id`, not null).
- `sigpac_plot_id` (integer, FK -> `sigpac_plots.id`, not null).
- *Clave Primaria Compuesta*: `(layer_parcel_crop_id, sigpac_plot_id)`.

**`layer_parcel_irrigation_sigpac_plots`:**
- `layer_parcel_irrigation_id` (integer, FK -> `layer_parcel_irrigations.id`, not null).
- `sigpac_plot_id` (integer, FK -> `sigpac_plots.id`, not null).
- *Clave Primaria Compuesta*: `(layer_parcel_irrigation_id, sigpac_plot_id)`.

> **Nota sobre `entity_shares` (reparto de propiedad):** Se elimina como columna almacenada en las tablas de capas. El reparto porcentual entre entidades administrativas se calcula **dinámicamente** en backend a partir del cruce geográfico de las `sigpac_plot_ids` asociadas. Cada parcela SIGPAC tiene su propio `entity_id` (titular catastral). Ante múltiples parcelas con distintos titulares, el reparto se computa de forma equitativa (mismo porcentaje para cada entidad) como primer corte funcional. Este cálculo no requiere almacenamiento persistente.

##### H. Tabla de Campañas en Proyecto (`project_campaigns`)
Vincula campañas del universo global a proyectos, asociando parcelas de cultivo como centros de coste:
- `id` (integer, PK, auto-increment).
- `project_id` (integer, FK -> `projects.id`).
- `layer_parcel_id` (integer, FK -> `layer_parcels.id`): Parcela de cultivo asociada (centro de coste).
- `campaign_id` (integer, FK -> `campaigns.id`): ID de la campaña global del universo.
- `start_date` (date, not null): Fecha de inicio (formato `YYYY-MM-DD`).
- `end_date` (date, nullable): Fecha de fin.
- `task_ids` (JSON, not null): Array de IDs de tareas del catálogo asignadas a la campaña.
- `duplicate_from_last` (boolean, default `false`): Flag para duplicar planos cartográficos de la campaña anterior.

##### I. Tablas de Tareas en Proyecto (`project_tasks`, `project_task_rates`)
Documentadas en la sección 6.2.2 (D y E). El proyecto las utiliza como pivote para la tarifación específica:
- `project_tasks`: Vincula tareas del catálogo global a un proyecto con estado `is_enabled`.
- `project_task_rates`: Asigna la tarifa económica (`rate`) a cada unidad de coste habilitada (`cost_unit`) para una tarea dentro del proyecto.

---

#### 6.3.2. Contrato de Endpoints y APIs (Backend - Laravel)

Las rutas están organizadas por módulos dentro de `api_2026/app/Projects/`, `api_2026/app/Farms/` y `api_2026/app/Layers/`:

##### A. Endpoints de Proyectos (`Route::prefix('projects')`, middleware `auth:api`)
- `POST /api/projects`: Crea un nuevo proyecto incluyendo dirección anidada (`address`).
- `PATCH /api/projects/{id}`: Modificación parcial del proyecto (nombre, dirección, timezone, logo, estado).
- `GET /api/projects/{id}`: Obtiene el detalle completo del proyecto con dirección asociada.
- `DELETE /api/projects/{id}`: Baja lógica (desactivación del flag `is_active`) del proyecto.
- `POST /api/projects/list`: Listado paginado y ordenable de proyectos (estándar `ListRequest`).

##### B. Endpoints de Tareas en Proyecto (`Route::prefix('projects/{projectId}')`)
- `POST /api/projects/{projectId}/tasks`: Asigna tareas al proyecto con tarifas y estado `is_enabled`.
- `GET /api/projects/{projectId}/tasks`: Listado de tareas asignadas al proyecto.
- `GET /api/projects/{projectId}/tasks/active`: Listado de tareas habilitadas.
- `DELETE /api/projects/{projectId}/tasks/{taskId}`: Desvincula una tarea del proyecto.

##### C. Endpoints de Fincas (`api_2026/app/Farms/`)
- `POST /api/farms`: Crea una finca vinculada a un proyecto.
- `PATCH /api/farms/{id}`: Modificación parcial de la finca.
- `GET /api/farms/{id}`: Detalle de finca.
- `POST /api/farms/list`: Listado paginado de fincas.

##### D. Endpoints de Parcelas SIGPAC
- `POST /api/sigpac-plots`: Crea una parcela catastral con geometría.
- `GET /api/sigpac-plots/{id}`: Detalle de parcela SIGPAC.
- `POST /api/sigpac-plots/list`: Listado paginado con filtro por `farm_id`.

##### E. Endpoints de Capas y Parcelas de Cultivo/Riego
- `POST /api/layer-parcels`: Crea una parcela de capa (cultivo o riego) con su geometría y datos específicos del subtipo.
- `GET /api/layer-parcels/{id}`: Detalle de parcela de capa.
- `POST /api/layer-parcels/list`: Listado paginado filtrable por `project_id` y `layer_type`.

##### F. Endpoints de Campañas en Proyecto
- `POST /api/projects/{projectId}/campaigns`: Asigna una campaña global al proyecto.
- `GET /api/projects/{projectId}/campaigns`: Campañas activas del proyecto.
- `DELETE /api/projects/{projectId}/campaigns/{id}`: Desvincula campaña del proyecto.

---

#### 6.3.3. Procesos del Frontend Angular 21

La implementación del Módulo de Proyectos sigue una arquitectura basada en Signals con un asistente de creación wizard de 5 pasos, un detalle con pestañas y un listado reactivo:

##### A. `ProjectsStore` (SignalStore con persistencia en IndexedDB)
*   **Estado Global**: Gestiona `projectsList`, `selectedProject`, `isLoading`, y el buffer completo del wizard (`wizardProject`, `wizardTasks`, `wizardFarms`, `wizardSigpacPlots`, `wizardCropParcels`, `wizardIrrigationParcels`, `wizardCampaigns`, `currentWizardStep`, `hasWizardInProgress`).
*   **Persistencia del Wizard**: El buffer completo del asistente se persiste en IndexedDB bajo la clave `LABOREBOX_WIZARD_DATA` mediante `StorageService`. En `onInit`, si existe un buffer guardado, se restaura automáticamente, verificando que el proyecto base siga existiendo en backend.
*   **Flujo `submitWizard()`**: Orquesta la creación completa del proyecto:
    1. Guarda tarifas de tareas (`POST /api/projects/{projectId}/tasks`).
    2. Crea fincas en backend con mapeo de IDs temporales.
    3. Crea parcelas SIGPAC con mapeo de IDs.
    4. Crea parcelas de cultivo (`layer_type: CROP`) con referencias reales.
    5. Crea parcelas de riego (`layer_type: IRRIGATION`).
    6. Limpia el buffer de IndexedDB al finalizar.
*   **Métodos del Wizard**: `saveWizardProjectBase()`, `addWizardTask()`, `saveWizardTask()`, `deleteWizardTask()`, `addWizardFarm()`, `setWizardSigpacPlots()`, `addWizardCropParcel()`, `addWizardIrrigationParcel()`, `setWizardCampaigns()`, `resetWizard()`, etc.
*   **Manejo de IDs Temporales**: Las entidades creadas localmente (fincas, parcelas) reciben IDs negativos (`-Math.random()`) hasta su persistencia en backend.

##### B. Listado de Proyectos (`ProjectsListComponent`)
*   Ruta: `/projects`.
*   Implementa `as-data-table` con paginación y filtros.
*   Consume `POST /api/projects/list` mediante `ProjectsStore.loadProjects(event)`.
*   Cada fila ofrece acciones de navegación a detalle y edición del wizard.

##### C. Asistente de Creación/Edición (`ProjectWizardComponent`)
*   Rutas: `/projects/new` y `/projects/:id/edit`.
*   Wizard secuencial de **5 pasos reales**:
    1. **General (Etapa 2)**: Formulario con `DpFormComponent`, `DpInputComponent` y `DpCoordsPickerComponent` para datos generales del proyecto (nombre, dirección con geocodificación y selector de coordenadas). El componente `WizardGeneral2Component` expone un método `validate()` que verifica el formulario y la selección de país.
    2. **Tareas (Etapa 7)**: Configuración de tarifas por tarea. El componente `WizardTasks7Component` carga el catálogo global (`tasksStore.loadSimpleTasks()`), permite asignar tareas al proyecto con tarifas por unidad de coste (`HOUR`, `KG`, `UNIT`, `TREES`, `HECTARE`, `METER`), editar tarifas existentes, habilitar/deshabilitar tareas (con confirmación al deshabilitar) y eliminar tarifas. Utiliza `DpDialogService` para confirmaciones y `DpPopoverService` para notificaciones de éxito/error.
    3. **SIGPAC**: Asignación y dibujo de parcelas catastrales sobre mapa interactivo (`dp-map`).
    4. **Cultivos**: Configuración de tipos de cultivo, variedades, sistema, marco de plantación y reparto de propiedad.
    5. **Riego**: Definición de sectores de riego con caudal y velocidad de inyección.
*   El buffer completo se persiste automáticamente en IndexedDB tras cada cambio, permitiendo retomar el wizard tras cierre de sesión.
*   La verificación de existencia del proyecto en backend protege contra datos huérfanos (ej. reinicio de base de datos mock).

##### D. Detalle de Proyecto (`ProjectDetailComponent`)
*   Ruta: `/projects/:id`.
*   Panel de navegación por pestañas con **8 tabs**:
    1. **Ficha**: Datos generales del proyecto (nombre, dirección, timezone, logo).
    2. **Fincas**: Listado y gestión de fincas asociadas.
    3. **SIGPAC**: Visualización de parcelas catastrales sobre mapa.
    4. **Cultivos**: Parcelas de cultivo con datos agronómicos.
    5. **Riego**: Sectores de riego con parámetros hidráulicos.
    6. **Campañas**: Ciclos agrícolas asociados al proyecto.
    7. **Tareas**: Tarifas configuradas para el proyecto.
    8. **Recursos**: Asignación de usuarios y roles al proyecto.

##### E. Sistema de DTOs y Signals
Todos los DTOs del módulo heredan de `BaseDto`/`BaseSignal` y siguen el patrón de dirty checking:
*   `Project`/`ProjectSignal`: Entidad principal con dirección anidada. El timezone se sincroniza automáticamente con el país (`toDto()` y `copyFrom()` calculan `getTimezoneForCountry()`).
*   `ProjectStub`/`ProjectStubSignal`: Versión ligera para listados (id, name, code).
*   `ProjectTask`/`ProjectTaskSignal`: Tarea asignada al proyecto con tarifas anidadas. `toPatch()` serializa correctamente objetos anidados (`task`) y arrays de value objects (`rates`).
*   `SetProjectTaskRatesRequest`: DTO específico para el endpoint de asignación masiva de tarifas.
*   `Farm`/`FarmSignal`: Finca vinculada al proyecto.
*   `SigpacPlot`/`SigpacPlotSignal`: Parcela catastral con geometría `GeoPolygon`.
*   `Layer`/`LayerSignal`: Capa cartográfica (CROP o IRRIGATION).
*   `LayerParcelCrop`/`LayerParcelCropSignal`: Parcela de cultivo con datos agronómicos detallados (variedad, sistema, marco, árboles).
*   `LayerParcelIrrigation`/`LayerParcelIrrigationSignal`: Parcela de riego con datos hidráulicos (caudal, velocidad de inyección).
*   `Campaign`/`CampaignSignal`: Campaña asociada al proyecto con fechas, parcelas y tareas asignadas.
*   `WizardBuffer`: Interface que agrupa todo el estado transitorio del asistente para persistencia en IndexedDB.

---

#### 6.3.4. Esquemas de Pantalla (UI Layouts)

> **Nota de Arquitectura:** Los esquemas presentados a continuación representan mapas técnicos y conceptuales diseñados exclusivamente para describir la distribución funcional de componentes, la vinculación de datos (bindings) y la lógica de negocio en el frontend. Tienen un fin estrictamente de ingeniería de software, por lo que no predeterminan ni tienen correspondencia obligatoria con el diseño visual, estético o artístico final (UI/UX) de la aplicación.

##### A. Listado de Proyectos (`/projects`)
![Plano Técnico y Estructura del Grid - Listado de Proyectos](designs/technical/listado_proyectos_technical_1779096337097.png)

##### B. Asistente de Creación de Proyecto - Paso General (`/projects/new`)
![Plano Técnico y Formulario - Paso General del Asistente](designs/technical/asistente_general_technical_1779096350022.png)

##### C. Asistente de Creación de Proyecto - Paso Tareas / Tarifas (Etapa 7)
![Plano Técnico y Asignación de Tarifas - Paso Tareas del Asistente](designs/technical/asistente_tareas_proyecto_technical_1779096542681.png)

##### D. Detalle de Proyecto - Pestaña de Ficha (`/projects/:id`)
![Plano Técnico y Pestañas - Detalle de Proyecto](designs/technical/detalle_proyecto_technical_1779096542682.png)
