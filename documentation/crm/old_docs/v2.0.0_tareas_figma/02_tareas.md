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
