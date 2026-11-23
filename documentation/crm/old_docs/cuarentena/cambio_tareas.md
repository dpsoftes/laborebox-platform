# Cambio Estructural: Unidades de Coste en Catálogo de Tareas

> **Fecha:** Mayo 2026
> **Tipo:** Refactor de modelo de datos y contrato API
> **Origen:** Clarificación semántica "Unidades de Coste" vs "Tipo de Coste" tras revisión de Figma + AF V2

---

## Motivación

El dropdown **"Unidades de coste"** del modal Figma (Pop up - Añadir nueva tarea) se malinterpretó inicialmente como "Tipo de Coste" (`€/hora`, `€/kg`, etc.). La realidad es:

- **Unidad de Coste** (`CostUnit`): Dimensión base de medición → `hora, kg, unidad, hectárea, metro`
- **Tipo de Coste**: Combinación moneda + unidad → `€/hora`, `€/kg`, `€/unidad`, `€/hectárea`

Además, el AF V2 establece que **una tarea puede tener varios tipos de coste simultáneamente** ("Puede llevar varios tipos"), lo que el modelo anterior no soportaba (campo único `unit_of_measure`).

---

## Cambios Realizados

### 1. Enum `TaskUnit` → `CostUnit`

| Antes | Después |
|---|---|
| `HOURS` (€/h) | `HOUR` |
| `KG` (€/kg) | `KG` |
| `TREES` (€/árbol) | `TREES` |
| `UNITS` (€/unidad) | `UNIT` |
| — | `HECTARE` |
| — | `METER` |

### 2. Tabla `tasks`
- **Eliminado** campo `unit_of_measure` (era singular)
- Añadida relación M:N vía nueva tabla `task_cost_units`

### 3. Nueva tabla `task_cost_units`

```
task_cost_units
├── task_id (FK -> tasks.id)
├── cost_unit (CostUnit)
└── PK: (task_id, cost_unit)
```

Define qué unidades de coste **aplican** a una tarea del catálogo global. Una tarea puede tener 1..N.

### 4. Nueva tabla `project_task_rates`
Reemplaza el campo `rate` que estaba en `project_tasks`:

```
project_task_rates
├── project_id (FK -> projects.id)
├── task_id (FK -> tasks.id)
├── cost_unit (CostUnit)
├── rate decimal(10,2) [nullable]
└── PK: (project_id, task_id, cost_unit)
```

Cuando un proyecto asigna una tarea del catálogo, puede:
- Seleccionar **qué unidades** de las definidas en el catálogo quiere habilitar
- Asignar un `rate` (precio) a cada unidad seleccionada
- Dejar `rate` a `null` si no aplica tarifa para esa unidad

### 5. Tabla `project_tasks`
- **Eliminado** campo `rate`
- Conserva los campos `project_id`, `task_id`, `is_enabled`, `assigned_at`

---

## Impacto en API (Swagger)

| Schema | Cambio |
|---|---|
| `TaskUnit` | Renombrado a `CostUnit`. Valores: `HOUR, KG, UNIT, HECTARE, METER` |
| `TaskDto.unit_of_measure` | → `cost_units: CostUnit[]` |
| `CreateTaskRequest.unit_of_measure` | → `cost_units: CostUnit[]` (requerido, ≥1) |
| `UpdateTaskRequest.unit_of_measure` | → `cost_units: CostUnit[]` |
| `ProjectTaskDto.rate` | → `rates: ProjectCostUnitRateDto[]` |
| `SetProjectTaskRateRequest` | → Acepta array de `{ cost_unit, rate, is_enabled }` |

Nuevos schemas:
- `ProjectCostUnitRateDto { cost_unit: CostUnit, rate: number | null, is_enabled: boolean }`

---

## Impacto en DBML

| Elemento | Cambio |
|---|---|
| `enum TaskUnit { HOURS, KG, TREES, UNITS }` | → `enum CostUnit { HOUR, KG, UNIT, HECTARE, METER }` |
| `tasks.unit_of_measure` | Eliminado |
| — | Nueva tabla `task_cost_units` (M:N) |
| `project_tasks.rate` | Eliminado |
| — | Nueva tabla `project_task_rates` |

---

## Impacto en Frontend

| Archivo | Cambio |
|---|---|
| `src/app/dtos/core/enums.ts` | `TaskUnit` → `CostUnit`. Valores: `HOUR, KG, UNIT, HECTARE, METER`. Renombrar `TaskUnitDescription` → `CostUnitDescription` |
| `src/app/dtos/tasks/task.ts` | `unit_of_measure` → `cost_units: CostUnit[]`. Actualizar `Task` y `TaskSignal` |
| Claves i18n | `enums.task_unit.*` → `enums.cost_unit.*`. Añadir `hectare`, `meter` |

---

## Impacto en UI (Figma)

- **"Unidades de coste"** en modal "Añadir nueva tarea": pasar de dropdown único a **multi-select/checkboxes** con: `hora, kg, unidad, hectárea, metro`
- **Etapa 7 (Tarifas)**: Por cada `cost_unit` definida en la tarea, mostrar:
  - Checkbox para habilitar/deshabilitar la unidad en el proyecto
  - Input `rate` (opcional) por cada unidad habilitada
