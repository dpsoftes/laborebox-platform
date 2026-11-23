# Estado y Lista de Tareas: Alineación del Módulo de Contratación

**Fecha de revisión:** 2026-08-25  
**Documento base:** [`propuesta_alineacion_dtos_swagger.md`](./propuesta_alineacion_dtos_swagger.md)  
**Alcance:** DBML (`database_schema.dbml`), Swagger (`swagger_es.yml`), DTOs/Signals (`contract.ts`), EndPoints (`EndPoints.ts`), Mocks (`mock-registry.ts`), Store (`contracts.store.ts`), Componentes UI (`contracts-tab/`), e Internacionalización (`i18n`).

---

## 📊 Resumen Ejecutivo del Estado Actual

* **Base de Datos (`database_schema.dbml`):** ✅ **100% Completado** (tablas `contracts`, `contract_rates` y `job_positions` definidas con todos los campos nuevos).
* **Contrato API (`swagger_es.yml`):** ✅ **100% Completado** (schemas `ContractDto`, `ContractRateDto`, `CreateContractRequest`, `UpdateContractRequest`, etc., y todas las rutas `/api/contracts*` y `/api/subjects/{id}/contracts`).
* **Frontend DTOs y Signals (`contract.ts`):** ✅ **100% Completado** (alineados con DBML/Swagger, deserialización reactiva de `weekly_schedule`, frontDtos `ContractRequest` y `ContractRateRequest`).
* **EndPoints (`EndPoints.ts`):** ✅ **100% Completado** (añadidas rutas `subjectContracts`, `contractRates`, `contractRateDetail`).
* **Mock Data (`mock-registry.ts`):** ✅ **100% Completado** (`mockContracts` y handlers adaptados al nuevo esquema y gestión de tarifas).
* **Store de Contratos (`contracts.store.ts`):** ✅ **100% Completado** (migrado a `loadContractsBySubject`, uso de frontDtos y métodos de gestión de tarifas `addRate`, `updateRate`, `deleteRate`).
* **Vistas y Formulario UI (`contracts-tab/`):** ✅ **100% Completado** (formulario adaptado con datos de entidad pagadora, cuenta analítica PyG, puesto CNO-11, jornada reactiva y sección de tarifas con `hourly_rate`; listado sin dependencias legacy).
* **Internacionalización (`es.json`, `en.json`):** ✅ **100% Completado** (traducciones completas en español e inglés).

---

## 📋 Lista Detallada de Tareas

### Fase 1: Especificación y Contratos de Datos (Backend / Specs)
- [x] **1.1 DBML:** Tabla `contracts` actualizada con `entity_subject_id`, `has_app_access`, `position_id`, `pyg_account`, `weekly_schedule` (JSON array) y campos de proveedor.
- [x] **1.2 DBML:** Tabla `contract_rates` creada con `start_date`, `end_date`, `hourly_rate`, `overtime_rate`, `day_bonus`, `month_bonus`, `car_bonus`.
- [x] **1.3 DBML:** Tabla `job_positions` creada para el catálogo oficial de puestos CNO-11.
- [x] **1.4 Swagger:** Schemas `ContractDto` y `ContractRateDto` actualizados.
- [x] **1.5 Swagger:** Schemas de petición `CreateContractRequest`, `UpdateContractRequest`, `CreateContractRateRequest`, `UpdateContractRateRequest` definidos.
- [x] **1.6 Swagger:** Endpoint `GET /api/subjects/{subjectId}/contracts` documentado.
- [x] **1.7 Swagger:** Endpoints `/api/contracts` (POST) y `/api/contracts/{id}` (GET, PATCH) documentados.
- [x] **1.8 Swagger:** Endpoints `/api/contracts/{contractId}/rates` (POST) y `/api/contracts/{contractId}/rates/{rateId}` (PATCH, DELETE) documentados.

---

### Fase 2: DTOs, Signals y Serialización Frontend
- [x] **2.1 `ContractRatePeriod` / `ContractRatePeriodSignal`:**
  - Renombrado `period_start` → `start_date`, `period_end` → `end_date`, `overtime_hour_rate` → `overtime_rate`, `daily_bonus` → `day_bonus`, `monthly_bonus` → `month_bonus`.
  - Añadidos campos `contract_id` y `hourly_rate` (movido desde el contrato raíz).
- [x] **2.2 `ContractRateRequest` (Nuevo frontDto):**
  - Clase de serialización para `CreateContractRateRequest` / `UpdateContractRateRequest`.
- [x] **2.3 `Contract` / `ContractSignal`:**
  - Eliminados campos obsoletos: `suspension_date`, `gross_annual_salary`, `hourly_rate` (de la raíz), `activity_id`, `expense_type_id`, `tasks` (G1-G9).
  - Renombrados `provider_id` → `provider_subject_id`, `position: string` → `position_id: number | null`.
  - Añadidos campos: `entity_subject_id` (obligatorio), `has_app_access`, `layer_parcel_crop_id`, `pyg_account`.
  - Adaptada jornada laboral: `ContractDto` contiene `weekly_schedule: number[]`, mientras que `ContractSignal` mantiene los 7 signals individuales (`monday_hours` … `sunday_hours`) con sincronización bidireccional en `copyFrom()` y `toDto()`.
- [x] **2.4 `ContractRequest` (Nuevo frontDto):**
  - Clase para transformar y serializar los datos del contrato al shape exacto de `CreateContractRequest` / `UpdateContractRequest` del Swagger.

---

### Fase 3: Servicios y Endpoints
- [x] **3.1 `EndPoints.ts`:**
  - Añadido `subjectContracts = '/api/subjects/{subjectId}/contracts'`.
  - Añadido `contractRates = '/api/contracts/{contractId}/rates'`.
  - Añadido `contractRateDetail = '/api/contracts/{contractId}/rates/{rateId}'`.

---

### Fase 4: Mocks y Simulación
- [x] **4.1 `mock-registry.ts` (Estructura de datos):**
  - Actualizado `mockContracts` con el nuevo shape: `entity_subject_id`, `has_app_access`, `pyg_account`, `weekly_schedule`, y actualización de objetos en `rates[]`.
  - Eliminadas propiedades obsoletas en los mocks (`tasks`, `suspension_date`, etc.).
- [x] **4.2 `mock-registry.ts` (Handlers de simulación):**
  - Implementado handler para `EndPoints.subjectContracts` (GET con filtros `withInactives` y `withRates`).
  - Actualizado handler para `EndPoints.contracts` (POST) compatible con `ContractRequest`.
  - Actualizado handler para `EndPoints.contractDetail` (GET/PATCH).
  - Añadido handler para `EndPoints.contractRates` (POST con cierre de tarifa anterior).
  - Añadido handler para `EndPoints.contractRateDetail` (PATCH / DELETE).

---

### Fase 5: Store de Contratos (`contracts.store.ts`)
- [x] **5.1 Carga por Sujeto:**
  - Implementado `loadContractsBySubject(subjectId: number, withRates?: boolean, withInactives?: boolean)` sobre `subjectContracts`.
- [x] **5.2 Detalle y Dirty Tracking:**
  - Adaptado `loadContractById(id)` para soportar `withRates=true`.
- [x] **5.3 Mutaciones:**
  - Actualizado `createContract()` para utilizar `ContractRequest`.
  - Actualizado `updateContract()` para enviar el diff obtenido mediante `toPatch()`.
- [x] **5.4 Gestión de Tarifas:**
  - Implementado `addRate(contractId, rateSignal)`.
  - Implementado `updateRate(contractId, rateId, rateSignal)`.
  - Implementado `deleteRate(contractId, rateId)`.

---

### Fase 6: UI - Componentes de Contratos (`contracts-tab/`)
- [x] **6.1 `contracts-tab.component.ts`:**
  - Adaptada la carga de contratos para invocar `loadContractsBySubject` con el `subjectId`.
  - Eliminada la inicialización y manipulación de grupos de tareas (`tasks G1-G9`).
  - Adaptada la lógica de guardado / staging con los nuevos DTOs/Signals.
- [x] **6.2 `contracts-list/contracts-list.component.*`:**
  - Actualizadas columnas de la tabla: eliminados `gross_annual_salary` y `position`, añadido selector/badge de `position_id` y columna de tarifa base (€/h).
  - Ajustado el helper `statusOf()` sin dependencias de `suspension_date`.
- [x] **6.3 `contract-form/contract-form.component.ts`:**
  - Eliminada inyección y llamadas a `TasksStore` y opciones de tareas.
  - Eliminadas listas mock de `activityOptions` y `expenseTypeOptions`.
  - Añadido `entityOptions` (Sociedades/Entidades pagadoras), `providerOptions` y `cropOptions`.
  - Añadido `positionOptions` (catálogo temporal de puestos CNO-11).
- [x] **6.4 `contract-form/contract-form.component.html` & `.css`:**
  - **Datos Básicos:** Añadido selector de entidad pagadora (`entity_subject_id`), switch `has_app_access`, selector `position_id`.
  - **Información Contable:** Añadido input para cuenta analítica (`pyg_account`) y selector para `layer_parcel_crop_id`.
  - **Eliminado:** Campos `suspension_date`, `gross_annual_salary`, `hourly_rate` (nivel raíz), `activity_id`, `expense_type_id` y sección completa `TASKS_SECTION`.
  - **Tarifas:** Añadido input `hourly_rate` en cada fila de tarifa (`rate-row`) y actualizados nombres de campos (`start_date`, `end_date`, `overtime_rate`, `day_bonus`, `month_bonus`, `car_bonus`).
  - **Validación:** Actualizada regla `required` de `termination_reason` para depender únicamente de `termination_date`.
  - **Estilos:** Añadida clase `.form-grid-4` para la distribución de pluses en tarifas.

---

### Fase 7: Textos e Internacionalización (i18n)
- [x] **7.1 `es.json` & `en.json`:**
  - Añadidas claves para `ENTITY`, `APP_ACCESS`, `PYG_ACCOUNT`, `CROP`, `COL_HOURLY_RATE`, `ACCOUNTING_SECTION`, `DATES_SECTION`, `WORKDAY_SECTION`.
  - Limpiadas claves obsoletas de `SUSPENSION_DATE`, `GROSS_ANNUAL_SALARY` y `TASKS_SECTION`.
