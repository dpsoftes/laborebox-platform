# Informe de Situación: Sujetos Generales y Entes Administrativos (Frontend vs Backend & Swagger)

**Fecha:** 17 de Agosto de 2026  
**Módulo:** Sujetos / Entes Administrativos (`src/app/pages/subjects`, `src/app/dtos/subjects`)  
**Autor:** Antigravity AI Assistant  

---

## 1. Resumen Ejecutivo

Este informe evalúa el estado actual de implementación de la gestión de **Sujetos Generales** (multirrol: Ente Administrativo, Proveedor, Cliente, Empleado) y **Entes Administrativos** en el frontend, verificando la adherencia al patrón reactivo DTO/Signals (`createDtoSignal.md`), el uso de `SubjectsStore`, la definición en `EndPoints.ts` y la alineación con la especificación OpenAPI (`documentation/swagger.yml`) y el backend de producción (`api_2026`).

---

## 2. Análisis del Patrón DTO y EntitySignals (`createDtoSignal.md`)

### 2.1 `Subject` y `SubjectSignal` (`src/app/dtos/subjects/subject.ts`)
- **Herencia**: `Subject` extiende `BaseDto<Subject, SubjectSignal>` y `SubjectSignal` extiende `BaseSignal<Subject, SubjectSignal>`.
- **Atributos y Tipado**: Fuertemente tipado. Incluye las propiedades requeridas: `id`, `person_type`, `tax_name`, `commercial_name`, `tax_code`, `internal_code`, `phone`, `email`, `email_verified`, `iban`, `is_active`, `app_role`, `roles`, `roles_formatted`.
- **Mapeos Anidados (`_mappings`)**:
  - `address`: `Address` / `AddressSignal`
  - `administrative_profile`: `AdministrativeEntity` / `AdministrativeEntitySignal`
  - `customer_profile`, `supplier_profile`, `employee_profile`
  - `contacts`: `[ContactPerson]` / `[ContactPersonSignal]`
- **Alias de Compatibilidad (`_aliases`)**:
  - Configurado `{ administrative_profile: 'administrative_entity_profile' }` para convertir automáticamente la clave devuelta por el backend al nombre canónico del DTO.
- **Métodos requeridos**: Implementa correctamente `copyFrom()`, `toDto()`, `toSignal()`, `persist()`, `toPatch()`, y `clear()`.

### 2.2 `AdministrativeEntity` y `AdministrativeEntitySignal` (`src/app/dtos/subjects/administrative-entities/administrative-entity.ts`)
- **Herencia**: `AdministrativeEntity` extiende `BaseDto<AdministrativeEntity, AdministrativeEntitySignal>` y `AdministrativeEntitySignal` extiende `BaseSignal<AdministrativeEntity, AdministrativeEntitySignal>`.
- **Atributos**: `id`, `subject_id`, `validated`, `created_at`, `updated_at`, `subject`.
- **Mapeo**: Resuelve la relación anidada hacia `Subject` / `SubjectSignal`.

### 2.3 `SubjectsStore` (`src/app/core/store/subjects.store.ts`)
- **Gestión de Estado**: Utiliza `signalStore` de `@ngrx/signals` con estado inmutable `SubjectsState`.
- **Integración con Redux DevTools**: Registrado mediante `withDevtools('SubjectsStore')`.
- **Operaciones Asíncronas**:
  - `loadSubjects(event)` -> `api.postList<Subject>` sobre `EndPoints.subjectsList` (pidiendo `withTotals`).
  - `loadSubjectById(id)` -> `api.get<Subject>` sobre `EndPoints.subjectDetail`.
  - `createSubject(subject)` -> `api.post<Subject>` sobre `EndPoints.subjects`.
  - `updateSubject(id, patchData)` -> `api.patch<Subject>` sobre `EndPoints.subjectDetail` con `toPatch()`.
  - `deleteSubjects(ids)` -> `api.delete` múltiple sobre `EndPoints.subjectDetail`.

### 2.4 Tratamiento de Subobjetos y Perfiles Anidados (Nested Profiles)

El `SubjectsStore` no maneja estructuras de datos planas o desconectadas, sino objetos raíz `Subject` completos que encapsulan todo su árbol de subobjetos de perfil (`administrative_profile`, `customer_profile`, `supplier_profile`, `employee_profile`, `address` y `contacts`). El tratamiento en la capa de datos opera de la siguiente manera:

1. **Hidratación Automática en Recepción HTTP (`ApiService` + `BaseDto.copyFrom`)**:
   - Cuando `SubjectsStore` ejecuta `loadSubjectById` o `loadSubjects`, le pasa el constructor `Subject` a `ApiService`.
   - Al recibir la respuesta JSON del servidor, `BaseDto.copyFrom()` lee la propiedad `_mappings` de `Subject`:
     ```typescript
     protected override get _mappings(): Record<string, any> {
       return {
         address: Address,
         administrative_profile: AdministrativeEntity,
         customer_profile: CustomerProfile,
         supplier_profile: SupplierProfile,
         employee_profile: EmployeeProfile,
         contacts: [ContactPerson],
       };
     }
     ```
   - Si la respuesta del backend incluye un objeto no nulo en `administrative_profile`, `copyFrom` instancia automáticamente `new AdministrativeEntity(data.administrative_profile)`. Si el sujeto no posee ese perfil, preserva el `null` explícito.

2. **Transformación Reactiva a Signals (`SubjectSignal`)**:
   - Al seleccionar un sujeto en la vista, se llama a `selectedSubject.toSignal()`.
   - `SubjectSignal` lee su propia tabla `_mappings` e instancía los subobjetos reactivos equivalentes (`AdministrativeEntitySignal`, `AddressSignal`, `ContactPersonSignal[]`).
   - Esto permite que en la interfaz los datos de subobjetos se consuman de forma completamente reactiva mediante señales anidadas (ej. `subject().administrative_profile()?.validated()`).

3. **Serialización y Dirty Checking de Subobjetos en Guardado (`toDto()` / `toPatch()`)**:
   - **Alta (`createSubject`)**: `SubjectSignal.toDto()` llama de forma recursiva a `toDto()` sobre los subobjetos de perfiles activos, empaquetando el objeto completo `CreateSubjectRequest` para el `POST`.
   - **Edición Parcial (`updateSubject`)**: `SubjectSignal.toPatch()` efectúa un *dirty check* recursivo comparando con el snapshot cargado en `persist()`. Si se modifica una propiedad dentro de un subobjeto (ej. la casilla `validated` del `administrative_profile`), `toPatch()` genera el objeto parcial del subobjeto incluyendo únicamente los cambios para enviarlo en el `PATCH` atómico hacia `/api/subjects/{id}`. Si el subobjeto no sufrió modificaciones, se omite automáticamente del payload para optimizar el tráfico HTTP.

**Veredicto DTO/Signals & Subobjetos**: **100% Conforme y Alineado** con las reglas del proyecto (`context.md` y `createDtoSignal.md`).

### 2.5 Análisis del Componente de Listado (`SubjectsListComponent`)

El componente [`SubjectsListComponent`](file:///d:/program/node/laborebox/src/app/pages/subjects/subjects-list.component.ts) gobierna la vista principal de consulta, filtrado y operaciones masivas de sujetos. Se analiza su acoplamiento técnico con los DTOs, Stores y librerías compartidas:

1. **Integración con `as-data-table` y Paginación en Servidor**:
   - `[localData]="false"`: Configura la tabla avanzada para trabajar en modo servidor.
   - `(loadData)="onLoadData($event)"`: Transfiere los eventos de paginación, ordenación por columna y filtros hacia `SubjectsStore.loadSubjects(event)`.
   - `store.subjectsList()` y `store.totalSubjects()`: Consumen la fuente de datos reactiva e hidratada y el número total de registros devuelto por `api.postList<Subject>` sobre `EndPoints.subjectsList`.

2. **Transformación Reactiva de Datos y Visualización**:
   - **Chips de Roles (`roleLabels`)**: Mapea el array `row.roles` de cada `Subject` mediante `SubjectRoleDescription[role]`, traduciéndolo reactivamente con `LanguageStore` para representarlo en fichas visuales (`.role-chip`).
   - **Badges de Acceso (`app_role`)**: Renderiza la etiqueta del rol de sistema (`admin`, etc.) si el sujeto tiene credenciales de acceso al CMS.

3. **Operaciones de Selección y Borrado Masivo**:
   - `selectedSubjects`: Signal que almacena la selección activa realizada desde la tabla (`[selectable]="true"`).
   - `onBulkDelete()` / `confirmDelete()`: Utiliza `DpDialogService.showConfirm()` para mostrar modales de confirmación traducidos (`SUBJECTS.LIST.DELETE_CONFIRM`). Al confirmar, delega en `store.deleteSubjects(ids)` pasando los IDs seleccionados y notifica el resultado mediante `DpPopoverService`.

4. **Pendientes de Integración Backend en Listado**:
   - **Verificación de Email (`confirm-email`)**: La tabla muestra condicionalmente el botón de confirmación cuando `row.email && !row.email_verified`. En el manejador `onActionClick`, está registrado el evento como pendiente (`console.warn('Confirmar email: endpoint no disponible aún para el sujeto')`), a la espera de que el backend defina un endpoint específico (ej. `/api/subjects/{id}/resend-verification` o `/api/subjects/{id}/verify-email`).

---

## 3. Coincidencia de Endpoints con `swagger.yml`

Los endpoints registrados en `src/app/services/EndPoints.ts` coinciden estructuralmente con la especificación `swagger.yml`. A continuación se detalla la matriz de correspondencia y el análisis técnico de cada contrato API:

### 3.1 Matriz Global de Endpoints

| Categoría | Endpoint en `EndPoints.ts` | Método HTTP | Swagger Path | Estado / Payload Swagger |
| :--- | :--- | :--- | :--- | :--- |
| **Sujetos Lista** | `EndPoints.subjectsList` | `POST` | `/api/subjects/list` | Coincide (`ListRequest` + `withEntity`, `withAddress`) |
| **Sujetos Alta** | `EndPoints.subjects` | `POST` | `/api/subjects` | Coincide (`CreateSubjectRequest`) |
| **Sujetos Detalle** | `EndPoints.subjectDetail` | `GET` | `/api/subjects/{id}` | Coincide (`withEntity`, `withAddress` query params) |
| **Sujetos Edición** | `EndPoints.subjectDetail` | `PATCH` | `/api/subjects/{id}` | Coincide (Edición atómica parcial con `CreateSubjectRequest`) |
| **Sujetos Borrado** | `EndPoints.subjectDetail` | `DELETE` | `/api/subjects/{id}` | Coincide (Verificación previa de claves foráneas) |
| **Sujetos Estado** | N/A (invocación vía ApiService) | `PATCH` | `/api/subjects/{id}/toggle-status` | Coincide (Toggle de `is_active`) |
| **Entes Admin Lista** | `EndPoints.administrativeEntitiesList` | `POST` | `/api/administrative-entities/list` | Coincide |
| **Entes Admin Simple** | `EndPoints.administrativeEntitiesSimpleList` | `GET` | `/api/administrative-entities/simple-list` | Coincide (`AdministrativeEntitySimpleDto[]`) |
| **Entes Admin Detalle** | `EndPoints.administrativeEntityDetail` | `GET/PATCH/DELETE` | `/api/administrative-entities/{id}` | Coincide |

---

### 3.2 Desglose Detallado de Contratos API (`/api/subjects`)

#### A. Listado Paginado de Sujetos (`POST /api/subjects/list`)
- **Endpoint Frontend**: `EndPoints.subjectsList` (`/api/subjects/list`)
- **Estructura del Request Body**:
  - `page`: Número de página (0-indexed).
  - `rows`: Cantidad de registros por página.
  - `search`: Término de búsqueda global (aplica sobre `tax_name`, `commercial_name`, `tax_code`, `email`).
  - `filters`: Objeto con filtros específicos por campo (ej. `roles`, `is_active`).
  - `withEntity` (boolean, default `true`): Si es `false`, excluye del objeto de respuesta los perfiles anidados (`administrative_profile`, `customer_profile`, `supplier_profile`, `employee_profile`).
  - `withAddress` (boolean, default `true`): Si es `false`, excluye el objeto de dirección `address`.
- **Estructura de la Respuesta**:
  - `data`: Array de `SubjectListItemDto` / `Subject`.
  - `totalRegs`: Total absoluto de registros para la paginación del grid (`as-data-table`).

#### B. Alta de Sujeto Multirrol (`POST /api/subjects`)
- **Endpoint Frontend**: `EndPoints.subjects` (`/api/subjects`)
- **Payload (`CreateSubjectRequest`)**:
  - **Campos Requeridos**: `tax_name`, `tax_code`, `person_type` (`NATURAL` \| `JURIDICAL`).
  - **Campos Opcionales de Sujeto**: `commercial_name`, `internal_code`, `phone`, `email`, `iban`, `is_active`, `roles` (`SubjectRole[]`).
  - **Objeto de Dirección**: `address` (`Address`).
  - **Perfiles Anidados Condicionales**:
    - `administrative_profile`: Obligatorio instanciar `{ validated: boolean }` si `roles` incluye `'ADMINISTRATIVE_ENTITY'`.
    - `customer_profile`: Datos comerciales y contables si `roles` incluye `'CUSTOMER'`.
    - `supplier_profile`: Actividad y cuenta PyG si `roles` incluye `'PROVIDER'`.
    - `employee_profile`: Datos de persona física (`gender`, `birth_date`, `nationality`, `social_security_number`) si `roles` incluye `'EMPLOYEE'`.
    - `contacts`: Array de personas de contacto `ContactPerson[]`.

#### C. Detalle de Sujeto (`GET /api/subjects/{id}`)
- **Endpoint Frontend**: `EndPoints.subjectDetail` con `buildUrl(EndPoints.subjectDetail, { id })`
- **Query Parameters**:
  - `withEntity` (boolean, default `true`): Incluye los perfiles anidados.
  - `withAddress` (boolean, default `true`): Incluye la dirección.

#### D. Actualización Atómica Parcial (`PATCH /api/subjects/{id}`)
- **Endpoint Frontend**: `EndPoints.subjectDetail` con verb HTTP `PATCH`.
- **Funcionamiento con DTO/Signals**: Utiliza el método `toPatch()` generado por `SubjectSignal` para enviar únicamente las propiedades modificadas respecto al snapshot inicial (`persist()`). Permite actualizar datos fiscales del sujeto, asignación de roles y perfiles anidados en una única transacción atómica en el backend.

#### E. Eliminación Física y Reglas de Negocio (`DELETE /api/subjects/{id}`)
- **Regla de Negocio Swagger**: Antes de eliminar físicamente un sujeto, el backend ejecuta verificaciones de integridad referencial. Si el sujeto posee referencias activas en proyectos, fincas, liquidaciones, tickets o contratos, la eliminación se bloquea devolviendo un error `400 ValidationError`. En su lugar, el sistema recomienda utilizar el endpoint `/toggle-status` para desactivado lógico (`is_active: false`).

---

### 3.3 Endpoints Específicos para Entes Administrativos (`/api/administrative-entities`)

Cuando se requiere consultar o listar Entes Administrativos de forma independiente fuera del flujo multirrol de Sujetos Generales, Swagger define los siguientes endpoints dedicados:

1. **Selector Lúgaro / Dropdown (`GET /api/administrative-entities/simple-list`)**:
   - Devuelve un listado ligero `AdministrativeEntitySimpleDto[]` conteniendo únicamente `id`, `tax_name`, `commercial_name`, `tax_code`, `internal_code` y `validated`.
   - Utilizado por selectores de la aplicación que necesitan vincular un Ente Administrativo a un Proyecto u operación sin cargar todo el árbol de relaciones.

2. **Listado Paginado Específico (`POST /api/administrative-entities/list`)**:
   - Retorna la lista de entes administrativos con soporte de filtros y parámetros `withSubject` y `withAddress`.

---

### 3.4 Ajuste de Nombres de Propiedades (`_aliases`) - RESUELTO

- **Situación Previa**: El DTO `Subject` en `src/app/dtos/subjects/subject.ts` incluía un `_aliases` mapeando `administrative_profile` a `administrative_entity_profile`.
- **Estado Actual**: Se ha eliminado el mapeo `_aliases` tanto en `Subject` como en `SubjectSignal`. De este modo, al serializar con `toDto()` o `toPatch()`, la clave JSON enviada por HTTP es exactamente `administrative_profile`, asegurando un acoplamiento perfecto al 100% con la especificación `swagger.yml`.

---

## 4. Estado de Implementación en Backend (`api_2026`) vs Swagger y Frontend

Al inspeccionar el código fuente del backend (`api_2026`), se identifican las siguientes conclusiones técnicas:

1. **Standalone `AdministrativeEntityController` existente**:
   - En `api_2026/app/AdministrativeEntities/AdministrativeEntity/Controllers/AdministrativeEntityController.php` existe un endpoint básico `POST /api/administrative-entities`.
   - Utiliza una tabla plana `administrative_entities` que incluye directamente `tax_name`, `tax_code`, `email`, etc.

2. **Rutas `/api/subjects` pendientes de implementación en Laravel**:
   - La arquitectura multirrol documentada en `swagger.yml` (`/api/subjects`, `/api/subjects/list`, `/api/subjects/{id}`) que unifica Sujetos + Perfiles (`administrative_entity_profiles`, `customer_profiles`, etc.) **aún no se ha desarrollado en el backend `api_2026`** (no existe `SubjectController.php` ni las rutas en `routes/api.php`).

3. **Simulación Local en Frontend (`mock-registry.ts`)**:
   - El frontend cuenta con mocks completos en `src/app/mockData/mock-registry.ts` que responden en desarrollo local para `EndPoints.subjectsList`, `EndPoints.subjects` y `EndPoints.subjectDetail`, permitiendo probar toda la interfaz de `SubjectDetailComponent` sin depender del backend aún no migrado.

---

## 5. Funcionalidades y Campos de UI Pendientes de Extensión en Backend / Swagger

Tanto en la vista de detalle ([`SubjectDetailComponent`](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/subject-detail.component.ts)) como en el listado ([`SubjectsListComponent`](file:///d:/program/node/laborebox/src/app/pages/subjects/subjects-list.component.ts)), existen las siguientes funcionalidades marcadas temporalmente a la espera de definición o extensión en el backend:

1. **Campos locales en Formulario de Detalle**:
   - `profileImage` (Imagen de perfil del sujeto).
   - `employeeRiskCertificate` (Certificado PRL en PDF para empleados).
   - `administrativeEntityTaxDocument` (Documento acreditativo NIF/CIF).
   - `gender`, `birthDate`, `nationality`, `nus` (Datos personales específicos de personas físicas).
   - `contactPersons` (Gestión de personas de contacto asociadas al sujeto).

2. **Acciones en Listado**:
   - `confirm-email`: Botón visible cuando `row.email_verified === false`. Actualmente registra un aviso por consola (`console.warn`) a la espera de que el backend exponga un endpoint de reenvío/confirmación de email (ej. `POST /api/subjects/{id}/verify-email`).

### 5.1 Nota de Arquitectura Futura: Vinculación Sujeto-Usuario y Accesos de Login (Fase Empleados)

De acuerdo con la especificación del Análisis Funcional ([`.agents/workflows/af/02_sujetos_empleados.md`](file:///d:/program/node/laborebox/.agents/workflows/af/02_sujetos_empleados.md) y [`.agents/workflows/af/11_facturas_incidencias_admin.md`](file:///d:/program/node/laborebox/.agents/workflows/af/11_facturas_incidencias_admin.md)):
- **Entes Administrativos**: En la fase actual, los Entes Administrativos operan exclusivamente como entidades fiscales/jurídicas y operacionales sin requerir credenciales de usuario ni acceso directo de login al sistema.
- **Sujetos de tipo Empleado (Postergado)**: La vinculación entre el objeto **Sujeto** y la cuenta de **Usuario de aplicación** (asignación de roles de sistema U1 a U7, gestión de credenciales de login y flujo de confirmación/activación de email) queda registrada como un hito a abordar y desarrollar de forma completa cuando se implemente la fase dedicada a **Sujetos de tipo Empleado**.

---

## 6. Conclusión y Próximos Pasos

1. **Frontend**: Toda la capa DTO (`Subject`, `SubjectSignal`, `AdministrativeEntity`), el store `SubjectsStore` y la vista `SubjectDetailComponent` están **completamente construidos, estructurados y adaptados** a la especificación oficial de `swagger.yml`.
2. **Backend**: Se requiere crear en `api_2026` el controlador `SubjectController` y sus servicios asociados para dar soporte a `/api/subjects` de acuerdo al modelo multirrol de `swagger.yml`.
