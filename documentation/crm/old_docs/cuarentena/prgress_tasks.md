# Estado de Avance y Hoja de Ruta - LABOREBOX CMS/CRM

Este documento representa la hoja de ruta técnica y el checklist de desarrollo unificado para la plataforma **LaboreBox CMS/CRM**. Vincula y contrasta los requisitos del **Análisis Funcional (AF)** con las definiciones técnicas del [analisis_tecnico_hoja-ruta.md](file:///d:/program/node/laborebox/documentation/analisis_tecnico_hoja-ruta.md) y el esquema físico de base de datos detallado en [database_schema.dbml](file:///d:/program/node/laborebox/documentation/database_schema.dbml).

> [!IMPORTANT]  
> El **Análisis Funcional (AF)** es el único documento maestro que rige la lógica de negocio y las jerarquías de datos. Todo desarrollo se valida contra el AF. Los diseños visuales de Agrogenil son bocetos conceptuales no vinculantes.

---

## 📊 Matriz de Avance General por Fases

A continuación se presenta el estado de implementación de cada módulo en las dos capas del sistema:

| Fase | Módulo / Submódulo | Estado Backend (BE) | Estado Frontend (FE) | Estado Global |
| :--- | :--- | :---: | :---: | :---: |
| **Fase I** | **Estructura Global** | | | |
| | 🌐 Países, Idiomas y Configuración Regional | 🟢 Completado | 🟢 Completado | **Completado** |
| | 🔑 Roles y Matriz de Permisos (U1 - U7) | 🟢 Completado | ⚪ No Aplica | **Completado (BE)** |
| | 👤 Gestión de Usuarios y Accesos | 🟢 Completado | 🟢 Completado | **Completado** |
| **Fase II** | **Gestión de Entidades** | | | |
| | 👥 Sujetos (Personas/Entidades Multi-rol) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 🚜 Proveedores (Insumos, ETTs, Servicios) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 🤝 Clientes (Cartera Comercial y Tarifas) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 🏢 Sociedades / Entidades Administrativas | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 📋 Catálogo Maestro de Tareas (G1 - G9) | 🟡 Diseño DB Listo | 🔴 Pendiente | **En Diseño** |
| **Fase III**| **Operativa de Proyectos** | | | |
| | 📂 Proyectos (Ref: PR20230212AA) | 🟡 Parcial | 🔴 Pendiente | **En Desarrollo** |
| | 📅 Campañas Agrícolas (Ciclos Productivos) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 🗺️ Fincas y Planos de Explotación | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 📍 Integración SIGPAC (GeoJSON/IFAP) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 🧬 Capas de Cultivo y Riego (Multicultivo) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 💰 Centros de Coste | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| **Fase IV** | **Control de Recursos** | | | |
| | 🧑‍🌾 Personal y Fichas Técnicas Laborales | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 👥 Cuadrillas (Estructura de Campo) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 🚚 Activos (Maquinaria, Seguros y Amort.) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 📦 Stock y Almacenes (Insumos, Depósitos) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| **Fase V**  | **Gestión Operativa** | | | |
| | ⚠️ Incidencias (Averías y Reportes) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 🎫 Tickets de Cosecha (Almendra, Aceituna, Cereal) | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |
| | 🧾 Proceso de Liquidación de Cosecha | 🔴 Pendiente | 🔴 Pendiente | **Pendiente** |

---

## 📝 Checklist Detallado de Desarrollo

### 🟢 Fase I: Estructura Global y Seguridad
Fase orientada a sentar las bases del sistema, seguridad, internacionalización y control de accesos.

- [x] **Seguridad y Sesión (Backend)**
  - [x] Autenticación JWT y refresco de tokens (`POST /api/auth/login`, `/auth/refresh-token`).
  - [x] Control de cierre de sesión (`POST /api/auth/logout`).
  - [x] Flujo de recuperación de contraseña con código de verificación de 8 dígitos (`/auth/forgot-password`, `/auth/verify-code`, `/auth/reset-password`).
- [x] **Seguridad y Sesión (Frontend)**
  - [x] Integración de [AppStore](file:///d:/program/node/laborebox/src/app/core/store/app.store.ts) como única fuente de verdad y guardado en `localStorage`.
  - [x] Guardianes activos (`authGuard` y `noAuthGuard`) e interceptor para inyección automática del token de portador (`auth.interceptor.ts`).
  - [x] Pantallas de Login y Recuperación de Contraseña implementadas reactivamente.
- [x] **Módulo de Usuarios - CMS (Backend & Frontend)**
  - [x] CRUD completo de la entidad de usuarios (`users` en DB).
  - [x] Listado tabular avanzado mediante `as-data-table` consumiendo `/api/users/list` (soporte de paginación, filtros de columna, ordenación y buscador global).
  - [x] Detalle de usuario (`/users/:id`) implementado con `UserSignal` (herencia de `BaseSignal`) y lógica de *dirty checking* con `persist()` y `toPatch()`.
  - [x] Carga y almacenamiento polimórfico de avatares en Base64 vinculados a la tabla `files` mediante UUID.
- [x] **Módulo de Roles y Permisos (Completado - Solo Backend)**
  - [x] **Backend**: Endpoints de CRUD y asignación de matriz granular de permisos (`/api/roles`, `/api/roles/list`, etc.) estabilizados.
  - [x] **Frontend (No Aplica)**: Gestión directa en base de datos/backend; sin panel visual de administración en el cliente según especificación final.
- [x] **Configuración Regional e Idioma (i18n)**
  - [x] Estructuración de traducciones dinámicas con `LanguageStore` en el frontend.
  - [x] Cabecera obligatoria `LANG` enviada en cada petición al backend.

---

### 🔴 Fase II: Gestión de Entidades
Fase dedicada al registro de agentes y estructuras societarias. Clave para evitar la duplicidad de registros mediante el concepto "Sujeto".

- [ ] **Módulo de Sujetos (Core Multi-rol)**
  - [ ] **Base de Datos**: Verificar tablas de soporte de sujetos y sus relaciones polimórficas de roles.
  - [ ] **Backend**: Endpoints CRUD y lógica de "Sujeto Único con Múltiples Roles" sin duplicar filas de base de datos.
  - [ ] **Frontend**: Diseño de la ficha `/subjects/:id` con dos etapas secuenciales:
    - [ ] **Etapa 1: Información Básica** (Imagen, datos fiscales, NUS obligatorio si aplica, datos bancarios con IBAN verificado, dirección centralizada en `addresses`).
    - [ ] **Etapa 2: Marcador de Roles** (Activadores de Empleado, Proveedor, Cliente o Sociedad).
- [ ] **Módulo de Proveedores (ETTs y Suministradores)**
  - [ ] **Backend**: Integración de contratos, albaranes, facturas asociadas y cuenta de Pérdidas y Ganancias (PyG).
  - [ ] **Frontend**: Habilitación de pestaña o ficha de proveedor para configurar tarifas específicas por tarea/proyecto y asociar albaranes/facturas (PDFs centralizados en `files`).
- [ ] **Módulo de Clientes (Destinatarios de Cosecha)**
  - [ ] **Backend**: Endpoints para la gestión comercial y vinculación a Sociedad contable interna.
  - [ ] **Frontend**: Listado y vista de detalle de cliente. Pestaña de tarifas comerciales configuradas por proyecto, cultivo y variedad.
- [ ] **Módulo de Sociedades (Entidades Administrativas)**
  - [ ] **Backend**: Relación de parcelas SIGPAC adscritas a cada CIF societario.
  - [ ] **Frontend**: Creación de ficha societaria (Nombre fiscal, CIF, dirección centralizada, IBAN opcional, código ERP de sincronización).
- [ ] **Catálogo Maestro de Tareas (G1 a G9)**
  - [x] **Base de Datos**: Tablas `tasks` y `project_tasks` de DBML declaradas e indexadas.
  - [x] **Frontend (Infraestructura)**: Enums `GlobalTaskGroup` (G1-G9) y `TaskUnit` (HOURS/KG/TREES/UNITS) con sus `*Description` para i18n en [enums.ts](file:///d:/program/node/laborebox/src/app/dtos/core/enums.ts), DTO y clase espejo `Task`/`TaskSignal` en [tasks/task.ts](file:///d:/program/node/laborebox/src/app/dtos/tasks/task.ts), y claves de traducción `enums.global_task_group.*` / `enums.task_unit.*` añadidas en `es.json` y `en.json`.
  - [ ] **Backend**: Endpoints de Catálogo Maestro y asignación con tarifas (`POST /api/tasks`, `/api/tasks/list`, `/api/projects/{id}/tasks`).
  - [ ] **Frontend**: Interfaz `/tasks` para administración de tareas por grupos G1-G9 (Recolección, Poda, Suelos, Fitosanitarios, Abonado, Riego, Personal, Mantenimiento, Improductivas).
  - [ ] **Frontend**: Pantalla de Tarifas por Tarea en la etapa 7 del proyecto, adaptando sufijos dinámicos basados en la unidad de medida (`HOURS` -> €/h, `KG` -> €/kg, `TREES` -> €/árbol).

---

### 🟡 Fase III: Operativa de Proyectos
Fase enfocada a la definición técnica de las explotaciones agrarias, cartografía y campañas.

- [ ] **Asistente Guiado de Creación de Proyectos (Frontend)**
  - [ ] Creación secuencial y bloqueante de proyectos estructurado en 7 pestañas:
    - [ ] **Etapa 1: Zona de Actuación** (Selector España vs Portugal).
    - [ ] **Etapa 2: Datos Generales** (Nombre, dirección centralizada, huso horario, logo en base64).
    - [ ] **Etapa 3: Fincas** (Nombres de fincas y localizaciones).
    - [ ] **Etapa 4: Planos de Explotación (SIGPAC)** (Subida de archivos GeoJSON/XML de parcelas oficiales y asignación obligatoria de Sociedad por parcela).
    - [ ] **Etapa 5: Capas (Dibujo Cartográfico)** (Capa de cultivo con marco de plantación, naturaleza y riego; Capa de riego con caudal y velocidad de inyección).
    - [ ] **Etapa 6: Campañas** (Asociación de centros de coste y asignación de nombre de campaña ej.: *Olivar 2024*).
    - [ ] **Etapa 7: Tareas** (Configuración de tarifas € por tarea permitida en el proyecto con dirty checking).
- [ ] **Integración SIGPAC y Cartografía Satelital**
  - [ ] Lector de archivos GeoJSON e interactividad del mapa (dibujo manual de parcelas si no hay SIGPAC).
  - [ ] Lógica de **reparto porcentual societario equilibrado** automático cuando una capa de cultivo o riego involucre a parcelas de distintas sociedades (ej. reparto 50%-50%).
- [ ] **Mapeo Genérico y Evitación de Verticalización (Multicultivo)**
  - [ ] Abstracción en base de datos para no verticalizar código por cultivo (evitar especializar tablas para Aceituna, Almendra, Trigo). Lógica polimórfica en DTOs.
- [ ] **Mantenimiento e Histórico**
  - [ ] Desactivación lógica de proyectos (is_active) para preservar trazabilidad contable.
  - [ ] Función de "Duplicar Planos" para agilizar el inicio de una nueva campaña a partir de la anterior.

---

### 🔴 Fase IV: Control de Recursos
Fase de organización del personal, cuadrillas en campo, inventario de maquinaria y existencias en almacenes.

- [ ] **Gestión de Personal y Fichas Laborales**
  - [ ] Activación de la pestaña "Empleado" en el flujo del sujeto.
  - [ ] Gestión del historial de contratos laborales (solo un contrato activo a la vez; el sistema cierra automáticamente el anterior si se inserta uno nuevo).
  - [ ] Vinculación obligatoria a un Proveedor (ETT) para empleados con tipo de contrato "Externo".
  - [ ] Configuración de tarifas por contrato (precio hora, pluses de coche, peonadas).
  - [ ] Vista visual en calendario del "Resumen de Horas y Peonadas" mensuales.
  - [ ] Gestión de documentación laboral obligatoria con alertas de expiración (validación U1/U2 automática; validación manual si es subido por ETT/U7).
- [ ] **Gestión de Cuadrillas**
  - [ ] Definición de cuadrilla asociada a Proyecto y Sociedad.
  - [ ] Asignación de Encargado (U4) o Manijero (U4.1) como responsable técnico.
  - [ ] Asignación múltiple de operarios (un operario puede pertenecer a un máximo de **dos cuadrillas simultáneas**).
  - [ ] Soporte para la aplicación móvil: descarga de cuadrilla y prefiltrado de tareas asignadas en campo.
  - [ ] Panel web para validación de partes de trabajo de la cuadrilla y asistencia manual.
- [ ] **Gestión de Activos (Maquinaria y Equipos)**
  - [ ] Ficha detallada de activos (Vehículo propio, apero, equipos fijos/eventuales).
  - [ ] Registro de campos de amortización (valor de adquisición, vida útil, amortización acumulada).
  - [ ] Alertas visuales y de fecha para vencimientos de seguros de maquinaria en el CMS.
- [ ] **Gestión de Stock, Almacenes y Depósitos**
  - [ ] Control de existencias e inventario en almacenes (fitosanitarios, abonos, repuestos).
  - [ ] Registro del Nº de Registro de Plaguicidas (**ROPO**) para productos químicos (normativa obligatoria).
  - [ ] Control de depósitos técnicos de gasoil, agua y fertilizantes (capacidad, nivel actual, trazabilidad de cargas y descargas).

---

### 🟡 Fase V: Gestión Operativa y Cosecha
Fase de producción agrícola en campo, recolección de cosecha, control de báscula e industria, y liquidaciones contables.

- [ ] **Módulo de Incidencias**
  - [ ] Registro de incidencias (averías de activos, roturas de riego, meteorología) reportadas desde la App o el CMS, con geolocalización y fotografía adjunta en `files`.
- [ ] **Módulo de Tickets de Cosecha**
  - [ ] Formulario dinámico de ticket de báscula según el cultivo:
    - [ ] **Almendra**: Pesos (Bruto, Tara, Neto), selector de báscula (Finca vs Industria), % Humedad (alerta si > 6%), % impurezas, % rendimiento, calidades de grano (sano, vano, picado, calibre).
    - [ ] **Aceituna Molino**: Rendimiento industrial, rendimiento sobre seco, acidez (º) para clasificación de aceite (AOVE, Virgen, Lampante), índice de madurez.
    - [ ] **Aceituna Mesa (Verdeo)**: Calibre medio (frutos/kg), % perdigón, % morada/molida, categoría (Extra, Fina, Corriente).
    - [ ] **Cereales/Extensivos**: Variedad, humedad, proteína, índice Hagberg, vitrosidad, impurezas.
  - [ ] **Funcionalidades del Ticket**:
    - [ ] Captura de fotografía del ticket de pesada física incrustada directamente en la ficha.
    - [ ] División clara entre datos introducidos en la creación (pesada inicial) y datos de análisis de laboratorio posteriores.
    - [ ] Trazabilidad geográfica asociando cada ticket a la parcela SIGPAC de origen.
    - [ ] Importación masiva de tickets desde ficheros CSV suministrados por cooperativas e industrias.
- [ ] **Módulo de Liquidaciones de Cosecha**
  - [ ] Panel de Liquidaciones agrupadas por Sociedad, Campaña y Cliente/Proveedor.
  - [ ] Flujo de liquidación por lotes seleccionados mediante casillas de verificación.
  - [ ] Bloqueo de liquidación si los tickets seleccionados están marcados como "Pendiente de Análisis".
  - [ ] **Acierto de Precio**: Capacidad de realizar correcciones posteriores si el precio final de facturación difiere de la estimación de liquidación inicial de báscula.
  - [ ] Generación de facturas de venta asociadas y exportación contable masiva en formato Excel y PDF.

---

## 🛠️ Directrices Técnicas Obligatorias para la Implementación

1. **Nomenclatura**: Todo el código (variables, métodos, clases) se escribirá en **Inglés**. La comunicación con el usuario en el chat será en **Español**.
2. **Arquitectura Angular**: Absolutamente prohibido utilizar plantillas u hojas de estilo inline. Separar siempre `.ts`, `.html` y `.css`.
3. **Flujo de Datos**: Todo formulario debe estructurarse usando el componente corporativo `d-form`. Las tablas de datos complejas deben heredar de `as-data-table`.
4. **DTOs y Signals**: Los DTOs del frontend deben reflejar exactamente el contrato JSON del backend (snake_case por norma general). Utilizar obligatoriamente las clases espejo `BaseSignal` con `persist()` y `toPatch()` para optimizar llamadas.
5. **No Mutar Backend**: La carpeta `api_2026` es sagrada y solo de consulta. Ninguna mutación se aplicará allí.
