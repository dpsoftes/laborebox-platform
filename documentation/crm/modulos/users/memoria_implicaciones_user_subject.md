# Memoria Técnica: Implicaciones de la Relación 1:1 `User` ⟷ `Subject`

**Documento de Análisis de Arquitectura y Diseño Frontend (Angular 21 + Signals + SignalStore)**  
**Ubicación:** `documentation/users/memoria_implicaciones_user_subject.md`  
**Fecha:** 12 de Noviembre de 2026  
**Contexto:** Incorporación de `users.subject_id` (nullable, unique, 1:1) en base de datos y su repercusión en la capa de frontend.

---

## 1. Resumen Ejecutivo y Motivación

Históricamente en LaboreBox, la entidad **`User`** (`users`) modelaba exclusivamente la cuenta de credenciales y acceso al sistema (CMS o App móvil), mientras que **`Subject`** (`subjects`) constituía la entidad madre para personas físicas y jurídicas (empleados, proveedores, clientes y entidades administrativas).

La vinculación anterior se resolvía de forma indirecta e inferida por coincidencia de email (p. ej. en la sincronización de contratos laborales en `UsersStore.syncContractUser` o `checkUserByEmail`). Con la introducción de:

```dbml
subject_id integer [ref: - subjects.id, unique, null]
```

Se formaliza una **asociación determinista, bidireccional y de cardinalidad 1:1 (opcional)**. Esto permite:
1. Conocer de forma inmediata si un usuario autenticado o listado en el CMS tiene ficha de sujeto asociada (y de qué tipo: Empleado, Encargado, Contacto, etc.).
2. Identificar desde la ficha de un Sujeto si dicho sujeto dispone o no de credenciales de acceso activas en el CMS o la App móvil, sin depender de búsquedas heurísticas por email.
3. Garantizar que un sujeto no pueda ser vinculado a múltiples usuarios distintos (principio de identidad unívoca).

---

## 2. Implicaciones en Capa de Dominio y Modelos (DTOs)

### 2.1. DTO `User` (`src/app/dtos/account/user.ts`)

#### Modificaciones Requeridas:
- **Atributos de identidad de sujeto:**
  - `subject_id: number | null = null;`
  - `subject: Subject | null = null;` (para soportar respuestas con *eager loading* desde el backend si se incluye el objeto completo).
- **Mapeos de relación (`_mappings`):**
  - Añadir `subject: Subject` al diccionario `_mappings` de `BaseDto`.
- **Sincronización bidireccional DTO ↔ Signal:**
  - En el constructor de `User`, sincronizar `this.subject_id = this.subject?.id ?? this.subject_id;`.

```typescript
export class User extends BaseDto<User, UserSignal> {
  // ... campos existentes ...
  subject_id: number | null = null;
  subject: Subject | null = null;

  constructor(data?: Partial<User> | UserSignal) {
    super();
    if (data) {
      this.copyFrom(data);
      if (this.role?.id) this.role_id = this.role.id;
      if (this.subject?.id) this.subject_id = this.subject.id;
    }
  }

  protected override get _mappings() {
    return {
      role: Role,
      address: Address,
      assigned_projects: [Project],
      subject: Subject, // <-- nuevo mapeo
    };
  }
}
```

### 2.2. DTO `Subject` (`src/app/dtos/subjects/subject.ts`)

#### Modificaciones Requeridas:
- Dado que la relación inversa es `1:1 (hasOne)`, el backend puede devolver opcionalmente los datos del usuario en la respuesta del sujeto (`user` o `user_id` / `has_user_account`).
- **Atributos nuevos en `Subject`:**
  - `user_id?: number | null = null;`
  - `user?: User | null = null;`
- **Mapeos:**
  - Añadir `user: User` en `_mappings` (teniendo en cuenta dependencias circulares mediante imports diferidos o interfaces ligeras si aplica).

---

## 3. Implicaciones en EntitySignals (`UserSignal` y `SubjectSignal`)

En LaboreBox los formularios y vistas reactivas se enlazan mediante clases `*Signal` extendiendo `BaseSignal`.

### 3.1. `UserSignal`
- **Nuevas señales reactivas:**
  ```typescript
  export class UserSignal extends BaseSignal<User, UserSignal> {
    // ...
    subject_id: WritableSignal<number | null> = signal(null);
    subject: WritableSignal<SubjectSignal | null> = signal(null);

    protected override get _mappings() {
      return {
        role: RoleSignal,
        address: AddressSignal,
        assigned_projects: [ProjectSignal],
        subject: SubjectSignal, // <-- soporte de copia profunda reactiva
      };
    }

    override toDto(): User {
      const user = new User(this);
      user.role_id = this.role_id();
      user.subject_id = this.subject_id();
      return user;
    }
  }
  ```

### 3.2. `SubjectSignal`
- Incorporar señal reactiva `user_id: WritableSignal<number | null>` y `user: WritableSignal<UserSignal | null>`.
- Permite que los computed signals de la vista de detalle del sujeto deriven de forma instantánea el estado de acceso (`hasAccount = computed(() => !!this.editingSubject.user_id() || !!this.editingSubject.user())`).

---

## 4. Implicaciones en Stores (`UsersStore` y `SubjectsStore`)

### 4.1. `UsersStore` (`src/app/core/store/users.store.ts`)

1. **Fin de la heurística por Email como único criterio:**
   - Anteriormente `syncContractUser` invocaba `checkUserByEmail(cleanEmail)`.
   - **Nuevo flujo robusto:**
     - Si el contrato o empleado ya posee `subject_id`, la búsqueda o sincronización prioriza la comprobación por `subject_id` (`GET /api/users?subject_id=X`), garantizando que aunque el usuario o el sujeto cambien de correo, la identidad permanezca inmutable.
2. **Creación de usuario asociada a un Sujeto:**
   - En `createUser(userData)`, el payload incluirá explícitamente `subject_id: subjectId`.
3. **Validación de unicidad en UI / Store:**
   - Método auxiliar en el store para verificar si un `subject_id` ya está ocupado por otro usuario antes de someter el formulario (`checkUserBySubjectId(subjectId: number)`).

### 4.2. `SubjectsStore` (`src/app/core/store/subjects.store.ts`)

1. **Gestión de credenciales desde la ficha del Sujeto:**
   - Actualmente un sujeto (por ejemplo, con rol `EMPLOYEE`) puede requerir acceso a la App de campo.
   - En el `SubjectsStore` se puede habilitar un método específico o selector computado:
     - `subjectHasUser = computed(() => !!store.selectedSubject()?.user_id)`
     - Acciones de store para:
       - `linkUserToSubject(subjectId: number, userId: number)`
       - `unlinkUserFromSubject(userId: number)`
2. **Carga y caché de datos:**
   - En `getSubjectById(id)`, el endpoint puede traer el recurso expandido `withUser=true`, hidratando tanto el sujeto como su cuenta asociada sin llamadas REST suplementarias.

---

## 5. Implicaciones en la Experiencia de Usuario y Vistas (UI/UX)

### 5.1. Módulo de Gestión de Usuarios (`user-detail`)
- **Selector de Sujeto Asociado:**
  - En la ficha de usuario, se puede incorporar un autocompletado / combo selector (`as-select` o diálogo de búsqueda) para vincular el usuario a un Sujeto existente (filtrando sujetos no vinculados previamente para respetar la unicidad `1:1`).
- **Navegación cruzada:**
  - Si el usuario tiene `subject_id`, mostrar un badge o enlace directo: *"Ver Ficha de Sujeto (ID: #123 - Juan Pérez)"* con redirección a `/subjects/detail/123`.

### 5.2. Módulo de Gestión de Sujetos (`subject-detail`)
- **Pestaña o Sección "Acceso al Sistema":**
  - En sujetos de tipo persona física (especialmente con rol `EMPLOYEE` o encargados):
    - **Si no tiene usuario vinculado:** Botón *"Crear Cuenta de Usuario"* o *"Vincular Usuario Existente"*.
    - **Si tiene usuario vinculado:** Mostrar resumen de la cuenta (`email`, `environment_access`, `is_active`, último acceso) y enlace directo a la ficha del usuario (`/users/detail/45`).
- **Seguridad en la baja:**
  - Si se desactiva un sujeto (`is_active = false`), el sistema puede sugerir o coordinar la desactivación automática del usuario vinculado (`user.is_active = false`).

---

## 6. Matriz de Riesgos y Puntos de Atención

| Aspecto | Riesgo / Desafío | Mitigación Técnica |
| :--- | :--- | :--- |
| **Dependencia Circular en DTOs** | `User` importa `Subject` y `Subject` importa `User`, lo que en bundlers ES/TS puede generar `undefined` en tiempo de inicialización de clases. | Utilizar imports de solo tipo (`import type { Subject }`) donde sea posible o cargar las clases de mapeo de forma diferida (`get _mappings() { return { subject: require(...) } }` o interfaz desacoplada). |
| **Violación de Unicidad 1:1** | Intentar asociar en frontend un `subject_id` que ya pertenece a otro usuario provocará un error de BD (`idx_user_subject` Duplicate entry). | Filtrar en el selector de sujetos aquellos que ya tienen cuenta, y capturar de forma amigable el error HTTP 409 / 422 en el servicio del formulario. |
| **Borrado / Desvinculación de Sujetos** | El borrado físico de un sujeto deja `users.subject_id = NULL` (`ON DELETE SET NULL`). | Los DTOs y la UI deben asumir siempre que `subject_id` es nullable y manejar con elegancia estados huérfanos sin lanzar excepciones. |
| **Sincronización Offline (App Móvil)** | Si la app móvil crea un sujeto en campo (`created_from_app = true`), no debe asignar `subject_id` en usuarios locales hasta que el backend centralice y resuelva IDs definitivos. | La app móvil mantiene la creación en modo lectura/borrador y el CMS/Backend resuelve la vinculación de credenciales. |

---

## 7. Plan de Implementación Recomendado

1. **Fase 1 (Backend):** Aplicar migración de base de datos (`ALTER TABLE users ADD COLUMN subject_id...`) y actualizar endpoints REST (`GET/POST/PUT /api/users` y `GET /api/subjects/{id}`).
2. **Fase 2 (DTOs Core):** Actualizar `User`, `UserSignal`, `Subject` y `SubjectSignal` en el frontend para reconocer `subject_id` y `subject`.
3. **Fase 3 (Stores):** Ajustar `UsersStore` para soportar búsqueda y asignación por `subject_id` y refactorizar `syncContractUser`.
4. **Fase 4 (Vistas CMS):** Incorporar selector de vinculación en `user-detail` y widget de estado de credenciales en `subject-detail`.

