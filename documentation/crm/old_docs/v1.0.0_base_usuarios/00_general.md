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

---

## 4. Flujo de Desarrollo Integral

La implementación de LABOREBOX se ejecutará bajo un enfoque modular ascendente, priorizando la estructura global antes de la operativa de campo. Se utilizarán estándares de codificación extraídos del contexto, como el formato de referencia de proyectos (PR20230212AA).

### Tabla de Fases de Desarrollo

| Fase | Módulo | Submódulo | Progreso | Descripción |
| :--- | :--- | :--- | :---: | :--- |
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
