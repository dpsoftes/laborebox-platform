# Propuesta de Alineación: Contratos → Swagger

**Fecha:** 2026-08-24
**Rama sugerida:** `feat/contracts-swagger-alignment`
**Alcance:** `contract.ts`, `mock-registry.ts`, `contracts.store.ts`, `contract-form.*`, `EndPoints.ts`
**Fuentes:** `swagger_es.yml`, `alta_contrato_trabajador.md`, Acta 19-08-2026

> Las **Tareas G1-G9** quedan **fuera de scope** por decisión explícita.

---

## Índice

1. [Decisiones de Arquitectura Adoptadas](#1-decisiones-de-arquitectura-adoptadas)
2. [Tarea 1 — `contract.ts`: DTOs y Signals](#2-tarea-1--contractts-dtos-y-signals)
3. [Tarea 2 — `EndPoints.ts`](#3-tarea-2--endpointsts)
4. [Tarea 3 — `mock-registry.ts`](#4-tarea-3--mock-registryts)
5. [Tarea 4 — `contracts.store.ts`](#5-tarea-4--contractsstoreets)
6. [Tarea 5 — `contract-form.*`](#6-tarea-5--contract-form)
7. [Orden de commits](#7-orden-de-commits)
8. [Decisiones pendientes no bloqueantes](#8-decisiones-pendientes-no-bloqueantes)
9. [Hallazgos adicionales contra el swagger](#9-hallazgos-adicionales-contra-el-swagger)

---

## 1. Decisiones de Arquitectura Adoptadas

### 1.1 Capas y responsabilidades

El proyecto distingue tres capas con responsabilidades estrictas:

```
API Backend
    │ wire (JSON)
    ▼
ContractDto / ContractRatePeriodDto     ← espejo FIEL de lo que llega o sale al servidor
    │ fromDto() / toSignal()
    ▼
ContractSignal / ContractRatePeriodSignal  ← estado reactivo de la UI (WritableSignal)
    │ toDto()
    ▼
ContractDto                              ← para persist() / toPatch() / dirty-check
    │ toRequest() en ContractRequest
    ▼
ContractRequest / ContractRateRequest   ← frontDto: shape EXACTO de CreateContractRequest
    │                                      del Swagger, aquí ocurre la única transformación
    ▼
API Backend
```

**Reglas:**

- El DTO nunca tiene lógica de UI. Es un espejo del servidor.
- El Signal es la única fuente de verdad en pantalla. El form solo escribe sobre signals.
- El `ContractRequest` (frontDto) es el único lugar donde se transforma `monday_hours … sunday_hours` → `weekly_schedule: number[]`.
- Nunca se envía el DTO crudo directamente al store; siempre se pasa por el frontDto.
- Si `contract_type = EXTERNAL`, `provider_subject_id` es **obligatorio**: el form debe forzar la selección de un proveedor.

### 1.2 Dirty-tracking con `persist()` / `toPatch()`

- Al cargar un contrato del servidor: `contractSignal.persist()` → guarda snapshot en `originalData`.
- Al guardar un PATCH: `contractSignal.toDto()` → `ContractRequest` → store llama a `toPatch()` del DTO → solo viajan los campos que cambiaron.
- En creación (POST): no hay `originalData`, se usa el DTO completo serializado como `ContractRequest`.

### 1.3 Jornada semanal

- **`ContractDto`** tendrá `weekly_schedule: number[]` (fiel al servidor).
- **`ContractSignal`** tendrá 7 signals individuales (`monday_hours` … `sunday_hours`) para el form.
- **`ContractSignal.copyFrom()`** deserializa: `weekly_schedule[0]` → `monday_hours`, etc.
- **`ContractRequest`** serializa: 7 campos → `weekly_schedule: [mon, tue, wed, thu, fri, sat, sun]`.

### 1.4 Campos `activity_id` / `expense_type_id`

Se **eliminan**. El módulo PyG no existe aún. Se reemplazan por `pyg_account: string` (código analítico libre), que es lo que exige el Swagger.

---

## 2. Tarea 1 — `contract.ts`: DTOs y Signals

**Archivo:** `src/app/dtos/contracts/contract.ts`

---

### 2.1 `ContractRatePeriod` / `ContractRatePeriodSignal`

#### Campos a renombrar

| Campo actual           | Campo nuevo       | Motivo                                    |
| :--------------------- | :---------------- | :---------------------------------------- |
| `period_start`       | `start_date`    | Swagger:`ContractRateDto.start_date`    |
| `period_end`         | `end_date`      | Swagger:`ContractRateDto.end_date`      |
| `overtime_hour_rate` | `overtime_rate` | Swagger:`ContractRateDto.overtime_rate` |
| `daily_bonus`        | `day_bonus`     | Swagger:`ContractRateDto.day_bonus`     |
| `monthly_bonus`      | `month_bonus`   | Swagger:`ContractRateDto.month_bonus`   |

#### Campos a añadir

| Campo           | Tipo       | Obligatorio | Motivo                                                            |
| :-------------- | :--------- | :---------: | :---------------------------------------------------------------- |
| `contract_id` | `number` |     No     | Presente en`ContractRateDto`; útil en respuesta del GET        |
| `hourly_rate` | `number` |     ✅     | Movido desde`Contract`; el €/h vive en cada período de tarifa |

#### Estructura resultante

```typescript
// ContractRatePeriod
{
  id: number;
  contract_id: number;
  start_date: string;           // era period_start
  end_date: string | null;      // era period_end
  hourly_rate: number;          // nuevo (movido desde Contract)
  overtime_rate: number;        // era overtime_hour_rate
  day_bonus: number;            // era daily_bonus
  month_bonus: number;          // era monthly_bonus
  car_bonus: number;            // sin cambios
}
```

#### `ContractRateRequest` (nuevo frontDto)

Espejo exacto de `CreateContractRateRequest` / `UpdateContractRateRequest` del Swagger.
Es el objeto que se envía al POST/PATCH de tarifas.

```typescript
// ContractRateRequest (frontDto de serialización)
{
  start_date: string;      // obligatorio en creación
  hourly_rate: number;     // obligatorio en creación
  overtime_rate?: number;
  day_bonus?: number;
  month_bonus?: number;
  car_bonus?: number;
}
```

---

### 2.2 `Contract` / `ContractSignal`

#### Campos a eliminar

| Campo                   | Motivo                                                          |
| :---------------------- | :-------------------------------------------------------------- |
| `suspension_date`     | Eliminado en Acta 19-08-2026; absorbido por`termination_date` |
| `gross_annual_salary` | Eliminado en Acta 19-08-2026; retribución por tarifas/hora     |
| `hourly_rate`         | Movido a`ContractRatePeriod.hourly_rate`                      |
| `activity_id`         | Reemplazado por`pyg_account`                                  |
| `expense_type_id`     | Reemplazado por`pyg_account`                                  |
| `tasks`               | Fuera de scope                                                  |

#### Campos a renombrar

| Campo actual         | Campo nuevo                    | Motivo                                      |
| :------------------- | :----------------------------- | :------------------------------------------ |
| `provider_id`      | `provider_subject_id`        | Swagger:`ContractDto.provider_subject_id` |
| `position: string` | `position_id: number \| null` | Swagger usa FK al catálogo de puestos      |

#### Campos a añadir

| Campo                    | Tipo              | Obligatorio | Motivo                                                      |
| :----------------------- | :---------------- | :---------: | :---------------------------------------------------------- |
| `entity_subject_id`    | `number`        |     ✅     | Obligatorio en`CreateContractRequest`; sociedad pagadora  |
| `has_app_access`       | `boolean`       | Condicional | Obligatorio para tipo`FIXED`                              |
| `layer_parcel_crop_id` | `number \| null` |     No     | Centro de coste / finca                                     |
| `pyg_account`          | `string`        |     ✅     | Código analítico; obligatorio en`CreateContractRequest` |

#### Jornada semanal en el DTO

El `ContractDto` **no tendrá los 7 campos individuales**. Tendrá:

```typescript
weekly_schedule: number[]; // [mon, tue, wed, thu, fri, sat, sun] — fiel al servidor
```

El `ContractSignal` **sí tendrá los 7 signals individuales** para el form:

```typescript
monday_hours: WritableSignal<number>;
tuesday_hours: WritableSignal<number>;
// ...etc
```

La conversión ocurre en:

- `ContractSignal.copyFrom(dto)` → descompone `weekly_schedule[0..6]` a los 7 signals.
- `ContractRequest` → recompone los 7 signals en `weekly_schedule`.

#### Estructura resultante del `ContractDto`

```typescript
// Contract (DTO — espejo del servidor)
{
  id: number;
  subject_id: number;
  entity_subject_id: number;          // nuevo
  is_active: boolean;
  has_app_access: boolean;            // nuevo
  contract_type: ContractType;
  project_id: number | null;
  layer_parcel_crop_id: number | null; // nuevo
  position_id: number | null;          // era position: string
  pyg_account: string;                 // nuevo
  start_date: string;
  termination_date: string | null;
  termination_reason: string | null;
  provider_subject_id: number | null;  // era provider_id
  relationship_type: ProviderRelationType | null;
  provider_link_start_date: string | null;
  provider_link_end_date: string | null;
  weekly_hours: number;
  weekly_schedule: number[];           // [L,M,X,J,V,S,D] — fiel al servidor
  rates: ContractRatePeriod[];
  created_at: string;
  updated_at: string;
}
```

#### Estructura resultante del `ContractSignal`

```typescript
// ContractSignal (UI — estados reactivos)
{
  id: WritableSignal<number>;
  subject_id: WritableSignal<number>;
  entity_subject_id: WritableSignal<number>;
  is_active: WritableSignal<boolean>;
  has_app_access: WritableSignal<boolean>;
  contract_type: WritableSignal<ContractType>;
  project_id: WritableSignal<number | null>;
  layer_parcel_crop_id: WritableSignal<number | null>;
  position_id: WritableSignal<number | null>;
  pyg_account: WritableSignal<string>;
  start_date: WritableSignal<string>;
  termination_date: WritableSignal<string | null>;
  termination_reason: WritableSignal<string | null>;
  provider_subject_id: WritableSignal<number | null>;
  relationship_type: WritableSignal<ProviderRelationType | null>;
  provider_link_start_date: WritableSignal<string | null>;
  provider_link_end_date: WritableSignal<string | null>;
  weekly_hours: WritableSignal<number>;
  // 7 signals individuales de jornada (resultado de deserializar weekly_schedule)
  monday_hours: WritableSignal<number>;
  tuesday_hours: WritableSignal<number>;
  wednesday_hours: WritableSignal<number>;
  thursday_hours: WritableSignal<number>;
  friday_hours: WritableSignal<number>;
  saturday_hours: WritableSignal<number>;
  sunday_hours: WritableSignal<number>;
  rates: WritableSignal<ContractRatePeriodSignal[]>;
  created_at: WritableSignal<string>;
  updated_at: WritableSignal<string>;
}
```

El `toDto()` del Signal incluirá:

```typescript
dto.weekly_schedule = [
  this.monday_hours(), this.tuesday_hours(), this.wednesday_hours(),
  this.thursday_hours(), this.friday_hours(), this.saturday_hours(), this.sunday_hours()
];
```

#### `ContractRequest` (nuevo frontDto)

Espejo exacto de `CreateContractRequest` / `UpdateContractRequest` del Swagger.

```typescript
// ContractRequest (frontDto de serialización para POST/PATCH)
{
  subject_id?: number;
  entity_subject_id: number;           // obligatorio
  contract_type: ContractType;         // obligatorio
  has_app_access?: boolean;
  position_id?: number | null;
  project_id?: number | null;
  layer_parcel_crop_id?: number | null;
  pyg_account: string;                 // obligatorio
  provider_subject_id?: number | null;
  weekly_schedule: number[];           // obligatorio (transformado desde signals)
  start_date: string;                  // obligatorio en creación
  termination_date?: string | null;
  termination_reason?: string | null;
  rates: ContractRateRequest[];        // obligatorio en creación (min 1)
}
```

---

## 3. Tarea 2 — `EndPoints.ts`

**Archivo:** `src/app/services/EndPoints.ts`

### Rutas a añadir

```typescript
// --- Subsección: Contratos (Empleados) ---
subjectContracts = '/api/subjects/{subjectId}/contracts',
// GET → ContractDto[] | query: ?withInactives=true&withRates=true

// Mantener las existentes:
contracts = '/api/contracts',          // POST CreateContractRequest
contractDetail = '/api/contracts/{id}', // GET | PATCH UpdateContractRequest

// NUEVO — Tarifas:
contractRates      = '/api/contracts/{contractId}/rates',              // POST CreateContractRateRequest
contractRateDetail = '/api/contracts/{contractId}/rates/{rateId}',    // PATCH | DELETE
```

> **Nota:** `contractsList = '/api/contracts/list'` era un endpoint de conveniencia del mock que no existe en el Swagger real. Se mantiene solo para uso interno del mock mientras no se elimine por completo.

---

## 4. Tarea 3 — `mock-registry.ts`

**Archivo:** `src/app/mockData/mock-registry.ts`

### 4.1 Datos mock (`mockContracts`)

Ambos objetos de ejemplo deben actualizarse así:

#### Eliminar de cada contrato

- `suspension_date`
- `gross_annual_salary`
- `hourly_rate` *(raíz del contrato)*
- `activity_id`, `expense_type_id`
- `tasks`

#### Renombrar en cada contrato

| Antes                    | Después                |
| :----------------------- | :---------------------- |
| `provider_id`          | `provider_subject_id` |
| `position: 'Operario'` | `position_id: 3`      |

#### Añadir en cada contrato

```typescript
entity_subject_id: 1,
has_app_access: true,
pyg_account: '6400001',
layer_parcel_crop_id: null,
weekly_schedule: [8, 8, 8, 8, 8, 0, 0],  // reemplaza los 7 campos individuales
```

> Los campos `monday_hours … sunday_hours` se **eliminan** del objeto mock (ahora viven en `weekly_schedule`).

#### Actualizar `rates[]` en cada contrato

```typescript
rates: [
  {
    id: 1,
    contract_id: 1,        // nuevo
    start_date: '2022-04-12',   // era period_start
    end_date: '2022-06-12',     // era period_end
    hourly_rate: 12,            // nuevo (movido desde raíz)
    overtime_rate: 14,          // era overtime_hour_rate
    day_bonus: 20,              // era daily_bonus
    month_bonus: 16,            // era monthly_bonus
    car_bonus: 30,
    created_at: '2022-04-12T09:00:00Z',
  }
]
```

### 4.2 Handlers mock

#### Eliminar / reemplazar

- **`[EndPoints.contractsList]`** → reemplazar por `[EndPoints.subjectContracts]`.

#### Nuevo handler `subjectContracts`

```typescript
[EndPoints.subjectContracts]: ({ routeParams, queryParams }) => {
  const subjectId = Number(routeParams?.['subjectId']);
  const withInactives = queryParams?.['withInactives'] === 'true';
  const withRates = queryParams?.['withRates'] === 'true';

  let filtered = mockContracts.filter(c => c.subject_id === subjectId);
  if (!withInactives) filtered = filtered.filter(c => c.is_active);

  return {
    error: false,
    message: null,
    data: filtered.map(c => withRates ? c : { ...c, rates: c.rates.filter(r => !r.end_date) })
  };
},
```

#### Actualizar handler `contracts` (POST)

El body que llega ya será un `ContractRequest` con `weekly_schedule[]`.
El mock almacena en el mismo shape del servidor:

```typescript
[EndPoints.contracts]: ({ body }) => {
  const newId = mockContracts.length > 0 ? Math.max(...mockContracts.map(c => c.id)) + 1 : 1;
  const now = new Date().toISOString();
  const newContract = {
    id: newId,
    ...body,
    created_at: now,
    updated_at: now,
  };
  mockContracts.push(newContract);
  return { error: false, message: 'CONTRACT_CREATED_SUCCESSFULLY', data: { id: newId } };
},
```

#### Actualizar handler `contractDetail` (GET/PATCH)

```typescript
[EndPoints.contractDetail]: ({ body, routeParams, method }) => {
  const id = Number(routeParams?.['id']);
  const index = mockContracts.findIndex(c => c.id === id);
  if (index === -1) throw new Error(`Contract with id ${id} not found`);

  if (method === 'PATCH' && body) {
    mockContracts[index] = { ...mockContracts[index], ...body, updated_at: new Date().toISOString() };
    return { error: false, message: 'CONTRACT_UPDATED_SUCCESSFULLY', data: { id } };
  }

  return { error: false, message: null, data: mockContracts[index] };
},
```

#### Añadir handler `contractRates` (POST nueva tarifa)

```typescript
[EndPoints.contractRates]: ({ body, routeParams }) => {
  const contractId = Number(routeParams?.['contractId']);
  const index = mockContracts.findIndex(c => c.id === contractId);
  if (index === -1) throw new Error(`Contract ${contractId} not found`);

  // Cierra la tarifa activa previa
  mockContracts[index].rates = mockContracts[index].rates.map((r: any) =>
    !r.end_date ? { ...r, end_date: getPreviousDay(body.start_date) } : r
  );

  const newRateId = mockContracts[index].rates.length > 0
    ? Math.max(...mockContracts[index].rates.map((r: any) => r.id)) + 1 : 1;

  const newRate = { id: newRateId, contract_id: contractId, ...body, created_at: new Date().toISOString() };
  mockContracts[index].rates.push(newRate);

  return { error: false, message: 'RATE_ADDED_SUCCESSFULLY', data: { id: newRateId } };
},
```

#### Añadir handler `contractRateDetail` (PATCH / DELETE)

```typescript
[EndPoints.contractRateDetail]: ({ body, routeParams, method }) => {
  const contractId = Number(routeParams?.['contractId']);
  const rateId = Number(routeParams?.['rateId']);
  const contractIdx = mockContracts.findIndex(c => c.id === contractId);
  if (contractIdx === -1) throw new Error(`Contract ${contractId} not found`);

  const rateIdx = mockContracts[contractIdx].rates.findIndex((r: any) => r.id === rateId);
  if (rateIdx === -1) return { error: true, message: 'RATE_NOT_FOUND', data: null };

  if (method === 'DELETE') {
    mockContracts[contractIdx].rates.splice(rateIdx, 1);
    return { error: false, message: 'RATE_DELETED_SUCCESSFULLY', data: true };
  }

  // PATCH
  mockContracts[contractIdx].rates[rateIdx] = { ...mockContracts[contractIdx].rates[rateIdx], ...body };
  return { error: false, message: 'RATE_UPDATED_SUCCESSFULLY', data: { id: rateId } };
},
```

---

## 5. Tarea 4 — `contracts.store.ts`

**Archivo:** `src/app/core/store/contracts.store.ts`

### Estado — sin cambios estructurales

```typescript
export interface ContractsState {
  contractsList: Contract[];
  totalContracts: number;
  selectedContract: Contract | null;
  isLoading: boolean;
}
```

### Métodos a modificar / añadir

| Método                          | Cambio                                                                                                             |
| :------------------------------- | :----------------------------------------------------------------------------------------------------------------- |
| `loadContracts`                | Renombrar a`loadContractsBySubject(subjectId, withRates?)`. Cambiar de POST a GET sobre `subjectContracts`.    |
| `loadContractById`             | Añadir`?withRates=true` en la URL. Llamar a `persist()` sobre el contrato cargado para habilitar dirty-check. |
| `createContract`               | Recibir`Contract`, construir `ContractRequest` y enviar ese body. Respuesta: `{ id }`.                       |
| `updateContract`               | Recibir`Contract`, usar `toPatch()` para enviar solo los campos cambiados.                                     |
| **Añadir** `addRate`    | POST a`contractRates` con `ContractRateRequest`.                                                               |
| **Añadir** `updateRate` | PATCH a`contractRateDetail` con `ContractRateRequest`.                                                         |
| **Añadir** `deleteRate` | DELETE a`contractRateDetail`.                                                                                    |

### Pseudocódigo de los métodos clave

```typescript
// Carga contratos del sujeto
loadContractsBySubject(subjectId: number, withRates = false): Promise<void>
  → GET /api/subjects/{subjectId}/contracts?withInactives=true&withRates={withRates}
  → patchState({ contractsList: data, totalContracts: data.length })

// Carga detalle y habilita dirty-check
loadContractById(id: number): Promise<void>
  → GET /api/contracts/{id}?withRates=true
  → const signal = Contract.fromDto(data).toSignal()
  → signal.persist()   ← snapshot para toPatch()
  → patchState({ selectedContract: signal.toDto() })

// Crea contrato: DTO → ContractRequest (con weekly_schedule)
createContract(signal: ContractSignal): Promise<boolean>
  → body = new ContractRequest(signal.toDto())
  → POST /api/contracts { body }
  → return !!res?.data?.id

// Actualiza: solo envía lo que cambió
updateContract(id: number, signal: ContractSignal): Promise<boolean>
  → dto = signal.toDto()
  → patch = dto.toPatch()   ← solo campos modificados
  → body = new ContractRequest(patch)   ← transforma weekly_schedule si es necesario
  → PATCH /api/contracts/{id} { body }

// Gestión de tarifas
addRate(contractId, rateSignal): Promise<boolean>
  → body = new ContractRateRequest(rateSignal.toDto())
  → POST /api/contracts/{contractId}/rates { body }

updateRate(contractId, rateId, rateSignal): Promise<boolean>
  → body = new ContractRateRequest(rateSignal.toDto())
  → PATCH /api/contracts/{contractId}/rates/{rateId} { body }

deleteRate(contractId, rateId): Promise<boolean>
  → DELETE /api/contracts/{contractId}/rates/{rateId}
```

---

## 6. Tarea 5 — `contract-form.*`

**Archivos:**

- `src/app/pages/subjects/subject-detail/contracts-tab/contract-form/contract-form.component.ts`
- `src/app/pages/subjects/subject-detail/contracts-tab/contract-form/contract-form.component.html`

### 6.1 TypeScript — eliminar

- Import de `TasksStore`, `TaskGroup`, `TaskGroupDescription`
- Propiedad `taskGroupLabel()`
- Computed `taskOptions`
- Properties `activityOptions`, `expenseTypeOptions`
- `tasksStore.loadSimpleTasks()` del `ngOnInit`

### 6.2 TypeScript — añadir

- Inject de `SubjectsStore` → para poblar el selector de entidad administrativa.
- Computed `entityOptions`:
  ```typescript
  entityOptions = computed(() =>
    this.subjectsStore.subjectsSimple()
      .map(s => ({ value: s.id, label: s.tax_name }))
  );
  ```
- Computed `positionOptions` (mockeado hasta que exista el catálogo):
  ```typescript
  readonly positionOptions = [
    { value: 1, label: 'Operario' },
    { value: 2, label: 'Capataz' },
    { value: 3, label: 'Técnico' },
  ];
  ```
- Carga en `ngOnInit`: `this.subjectsStore.loadSimpleSubjects()` o similar.

### 6.3 HTML — bindings a eliminar

| Binding eliminado                                | Motivo                         |
| :----------------------------------------------- | :----------------------------- |
| `[field]="contract().suspension_date"`         | Campo obsoleto                 |
| `[field]="contract().gross_annual_salary"`     | Campo obsoleto                 |
| `[field]="contract().hourly_rate"` *(raíz)* | Movido a sección tarifas      |
| `[field]="contract().activity_id"`             | Reemplazado por`pyg_account` |
| `[field]="contract().expense_type_id"`         | Reemplazado por`pyg_account` |
| Sección entera`TASKS_SECTION`                 | Fuera de scope                 |

### 6.4 HTML — bindings a renombrar

| Binding actual                        | Binding nuevo                                                                              |
| :------------------------------------ | :----------------------------------------------------------------------------------------- |
| `[field]="contract().provider_id"`  | `[field]="contract().provider_subject_id"`                                               |
| `[field]="contract().position"`     | `[field]="contract().position_id"` + `type="select"` + `[options]="positionOptions"` |
| `[field]="rate.period_start"`       | `[field]="rate.start_date"`                                                              |
| `[field]="rate.period_end"`         | `[field]="rate.end_date"`                                                                |
| `[field]="rate.overtime_hour_rate"` | `[field]="rate.overtime_rate"`                                                           |
| `[field]="rate.daily_bonus"`        | `[field]="rate.day_bonus"`                                                               |
| `[field]="rate.monthly_bonus"`      | `[field]="rate.month_bonus"`                                                             |

### 6.5 HTML — campos a añadir

**Sección Datos Básicos:**

```html
<d-input [field]="contract().entity_subject_id" type="select"
         [options]="entityOptions()" [label]="'...'" required id="contract-entity" />
<d-input [field]="contract().has_app_access" type="switch"
         [label]="'...'" id="contract-app-access" />
```

**Nueva sección Información Contable:**

```html
<d-input [field]="contract().pyg_account" [label]="'...'" required id="contract-pyg-account" />
<d-input [field]="contract().layer_parcel_crop_id" type="select"
         [options]="[]" [label]="'...'" id="contract-crop" />
```

**Sección Tarifas — añadir `hourly_rate` en cada rate-row:**

```html
<d-input [field]="rate.hourly_rate" type="number"
         [label]="'...'" [id]="'rate-hourly-' + $index" required />
```

**Corrección de validación de `termination_reason`:**

```html
<!-- Antes (incorrecto): -->
[required]="!!contract().termination_date() || !!contract().suspension_date()"
<!-- Después (correcto): -->
[required]="!!contract().termination_date()"
```

---

## 7. Orden de commits

| # | Mensaje de commit                                                                    | Archivos               |  Riesgo  |
| :-: | :----------------------------------------------------------------------------------- | :--------------------- | :------: |
| 1 | `refactor(contracts): rename fields in ContractRatePeriod to match swagger`        | `contract.ts`        | 🟢 Bajo |
| 2 | `feat(contracts): add ContractRateRequest frontDto`                                | `contract.ts`        | 🟢 Bajo |
| 3 | `refactor(contracts): align Contract DTO with swagger schema`                      | `contract.ts`        | 🟡 Medio |
| 4 | `feat(contracts): add ContractRequest frontDto with weekly_schedule serialization` | `contract.ts`        | 🟡 Medio |
| 5 | `feat(endpoints): add subject-contracts and rate endpoints`                        | `EndPoints.ts`       | 🟢 Bajo |
| 6 | `fix(mocks): align contract mock data and handlers with swagger schema`            | `mock-registry.ts`   | 🟡 Medio |
| 7 | `refactor(contracts-store): align methods with real API routes and request DTOs`   | `contracts.store.ts` | 🟡 Medio |
| 8 | `refactor(contract-form): remove obsolete fields and fix bindings`                 | `contract-form.*`    | 🟡 Medio |
| 9 | `feat(contract-form): add missing swagger fields to form`                          | `contract-form.*`    | 🟡 Medio |

---

## 8. Decisiones pendientes no bloqueantes

| Punto | Descripción | Impacto |
| :--- | :--- | :---: |
| `relationship_type` auto-completado | `relationship_type` es `ProviderRelationType` (ETT/SUBCONTRACT); solo aplica con `contract_type = EXTERNAL`, que obliga a seleccionar proveedor. | Bajo |
| Catálogo de puestos (`position_id`) | Se creará un mock y una tabla de puestos antes de implementar el selector. | Medio |
| `layer_parcel_crop_id` selector | Según el proyecto seleccionado: buscar campañas activas y, de ellas, sus crops. | Medio |
| `provider_subject_id` selector | `GET /api/subjects/simple-list?role=PROVIDER` ya existe. | Bajo |
| Vinculación única de proveedor | Backend. Un contrato solo puede vincularse a un único proveedor. | N/A (backend) |
| Unicidad de contrato activo | Backend: al crear un contrato activo nuevo, finaliza el anterior automáticamente. | N/A (backend) |

---

## 9. Hallazgos adicionales contra el swagger

> Revisión complementaria de `swagger_es.yml` y del código actual (`contract.ts`, `mock-registry.ts`). Estos puntos no se contemplan en las tareas anteriores y no implican eliminar nada de lo ya propuesto.

### 9.1 Campos legacy de vínculo a proveedor

El código actual (`contract.ts` líneas 124–126 y 188–190) y los mocks (`mock-registry.ts` líneas 194–196 y 230–232) contienen estos campos, que **no existen en el `ContractDto` del swagger** (el swagger solo define `provider_subject_id`):

| Campo                        | En código actual | En swagger |
| :--------------------------- | :---------------: | :--------: |
| `relationship_type`        |        Sí        |     No     |
| `provider_link_start_date` |        Sí        |     No     |
| `provider_link_end_date`   |        Sí        |     No     |

**Conclusión:**

- `relationship_type` **no es el tipo de contrato**: en el código es `ProviderRelationType` = `ETT | SUBCONTRACT` (`enums.ts:246`), distinto de `ContractType` = `FIXED | EVENTUAL | EXTERNAL` (`enums.ts:234`). Es una sub-clasificación del **vínculo con proveedor**, que solo aplica cuando `contract_type = EXTERNAL`.
- `provider_link_start_date` y `provider_link_end_date` duplican `start_date` y `termination_date` (fecha de alta/baja del vínculo).

Los tres campos siguen **ausentes del swagger** (que solo expone `provider_subject_id`, descrito como "ETT/Subcontrata, solo en EXTERNAL"). Decisión pendiente: mantenerlos como feature aparte del vínculo a proveedor o reemplazarlos por `provider_subject_id`. **No se eliminan** en esta propuesta.

### 9.2 `subject_id` obligatorio en `ContractRequest`

`CreateContractRequest` del swagger incluye `subject_id` en su lista `required`. El `ContractRequest` de la sección 2.2 lo declara opcional (`subject_id?: number`). Para la creación (POST) debe tratarse como **obligatorio**. 

### 9.3 `termination_date` / `termination_reason` solo en `UpdateContractRequest`

El swagger define `termination_date` y `termination_reason` únicamente en `UpdateContractRequest`; no forman parte de `CreateContractRequest`. El `ContractRequest` único de la sección 2.2 los incluye para ambas operaciones: en POST deben omitirse (o ir a `null`), en PATCH pueden viajar. Conviene dejarlo explícito al implementar.

