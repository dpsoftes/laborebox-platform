# Auditoría de Implementación Frontend — Módulo Activos (Assets)

> **Alcance:** Verificación de la implementación real del módulo Activos en el frontend Angular 21, cruce de los DTOs contra el contrato OpenAPI (`swagger_es.yml`) y validación frente a las buenas prácticas definidas en `analisis_tecnico_hoja-ruta.md` (§5).
>
> **Estado:** Informe de auditoría. No implica cambios aplicados.

---

## Fuentes auditadas

| Fuente | Ubicación |
| :--- | :--- |
| Especificación funcional | `documentation/activos/analisis_funcional_activos.md` |
| Especificación técnica | `documentation/activos/analisis_tecnico_activos.md` |
| Contratos DTO / Signals | `documentation/activos/dtos-entitysignals.md` |
| Diseño de store | `documentation/activos/store.md` |
| Datos de simulación | `documentation/activos/mockups.md` |
| Contrato BE (OpenAPI) | `documentation/swagger_es.yml` — schemas `2781-3544`, paths `8367-9057` |
| Buenas prácticas | `documentation/analisis_tecnico_hoja-ruta.md` §5 |
| Código frontend | `src/app/dtos/assets/*`, `src/app/core/store/assets.store.ts`, `src/app/services/EndPoints.ts`, `src/app/mockData/mock-registry.ts` |

**Cobertura del swagger:** el dominio Assets está **plenamente documentado** — 18 paths, 18 schemas propios, tags `Assets`, `AssetInsurance` y `AssetAmortizations`.

---

## Veredicto

**La capa de datos está bien construida; el módulo no existe como producto.**

Existen DTOs, store, endpoints y mocks — y **cero UI**: ni componentes, ni rutas, ni entrada de menú. El `AssetsStore` no se inyecta en ningún sitio (`core/store/assets.store.ts:44`).

Existe además un problema estructural: **los mocks se escribieron leyendo los `.md`, no el swagger**. Por eso todo "pasa" en desarrollo y fallará en la primera integración real.

---

## 1. Qué hay realmente implementado

| Capa | Estado | Evidencia |
| :--- | :---: | :--- |
| DTOs | ✅ Completos | `src/app/dtos/assets/` (5 ficheros) |
| Store | ✅ Completo (15 métodos) | `core/store/assets.store.ts` |
| Endpoints | ⚠️ 10 claves, 1 huérfana | `services/EndPoints.ts:130-142` |
| Mocks | ✅ 4 activos + 3 pólizas + 2 amortizaciones | `mockData/mock-registry.ts:349-623` |
| **UI / rutas / menú** | ❌ **NO EXISTE** | `app.routes.ts`, `sidebar-menu.config.ts` |

`AppModule.ASSETS` está definido (`dtos/core/enums.ts:44`) y con label i18n (`:72`), pero **no se usa en el menú** (el slot de stock usa `WAREHOUSES`, `sidebar-menu.config.ts:79-83`).

---

## 2. Cruce DTOs frontend ↔ swagger

**Punto de partida positivo:** `AssetInsurancePolicy` y `AssetAmortization` **coinciden campo a campo con el swagger**. Esas dos están correctas.

El resto presenta divergencias:

| # | Elemento | Swagger | Frontend | Impacto |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `subject` en **detalle** | `{id, tax_name, tax_code}` (`3255-3369`) | `AssetSubjectInfo {id, name, tax_code, role}` (`asset-subject-info.ts:4`) | 🔴 El nombre del titular llega como `tax_name`; el FE lee `name` → **vacío** |
| 2 | `subject` en **listado** | `{id, name, tax_code, role}` (`3158-3253`) | igual ✅ | — (el propio swagger se contradice: `name` en lista, `tax_name` en detalle) |
| 3 | `AssetDetailDto` | incluye `accumulated_amortization`, `net_book_value` | `Asset` no los modela | 🟠 2 campos perdidos |
| 4 | `AssetDetailDto` | **no** incluye `insurance_policies[]` | `Asset.insurance_policies[]` | 🟠 Array que nunca se llenará |
| 5 | `AssetSimpleDto` | `{id, code, name}` (`3145-3156`) | `+ nature, activity` como `string` (`asset-dtos.ts:12-13`) | 🟡 2 campos que llegan vacíos + tipos sin enum |
| 6 | `GenerateAmortizationPlanRequest` | required `[acquisition_value, amortization_years, start_date]` (`3033-3062`) | `start_year` ≠ `start_date`; los required marcados como opcionales | 🔴 Nombre distinto → el BE la rechaza |
| 7 | Respuesta generate-plan | `AmortizationPlanResponse {annual_quota, hourly_rate, periods_count, plan_items[]}` (`3064-3111`) | store tipa `AssetAmortization[]` (`assets.store.ts:337`) | 🔴 **Tipo de respuesta equivocado** |
| 8 | `ProjectAmortizationSummaryDto` | `total_period_quota`, `total_accumulated`, `total_acquisition_value`, `project_id` (`3509-3544`) | `total_depreciation_quota`, `total_accumulated_depreciation`, `+ assets_breakdown[]` | 🔴 2 renombrados, 2 ausentes, 1 inventado |
| 9 | PATCH `/amortizations/{id}` | existe (`8907-8960`) | Endpoint sin método de store ni handler en mock | 🔴 Funcionalidad no implementada |
| 10 | `PostAssetAmortizationRequest` | `operational_absorbed_amount`, `idle_capacity_amount`, `notes` (`3129-3143`) | El store envía `{ notes }` a secas (`assets.store.ts:359`) | 🟠 Payload incompleto |
| 11 | `CreateAssetRequest` | required 5 campos + `initial_policy` (`3371-3440`) | No hay DTO de request: envía `Asset.toDto()` completo | 🟠 Manda `id:0`, `created_at`, `subject`, arrays; no puede crear con póliza inicial |
| 12 | `UpdateAssetRequest` | acepta `current_policy` (`3442-3507`) | `AssetSignal.toPatch()` **lo borra siempre** (`asset.ts:120-131`) | 🟠 Esa vía del contrato queda muerta |

---

## 3. Bugs de integración que rompen

No son cosméticos; rompen en la primera conexión contra el backend real.

### a) El PATCH de activo corrompe la lista

El swagger devuelve `data: {id, updated_at}` (`swagger_es.yml:8576-8584`). El store tipa `Asset` y ejecuta:

```ts
assetsList: store.assetsList().map(a => a.id === id ? updated : a)
```

`updated` sería `{id, updated_at}` → **todos los campos del activo en la tabla quedan vacíos**. El mock devuelve el activo completo, por lo que **en local no se detecta**.

### b) Dirty-check roto en la clase base

`BaseSignal.toPatch()` compara contra `originalData[key]` sin aplicar `_wireKey()` (`dtos/core/base.dto.ts:248`), mientras `BaseDto.toPatch()` sí lo aplica (`:118`). Cualquier DTO con `_aliases` enviará un patch incorrecto. **Es transversal a todo el CMS, no solo a Activos.**

### c) Editar titular o póliza desde la ficha nunca se guarda

`AssetSignal.toPatch()` (`asset.ts:120-131`) elimina incondicionalmente `subject`, `current_policy`, `insurance_policies` y `amortizations`.

### d) Generación del cuadro de amortización

Derivado de los puntos #6 y #7 de la tabla anterior: `start_year` vs `start_date` y el tipo de respuesta del plan. Fallará en cuanto se conecte al BE real.

---

## 4. Cumplimiento del estándar §5 de la hoja de ruta

| Regla | Estado |
| :--- | :--- |
| §5.1 Headers `Authorization` + `LANG` | ✅ `core/interceptors/auth.interceptor.ts:27-40` |
| §5.3 Envelope `error/message/data/totalRegs` | ✅ Funcional, ⚠️ pero el swagger **repite el envelope inline** en assets en vez de `$ref: BaseResponse` |
| §5.4 `ListRequest` (page/rows/search/order/filters/withTotals) | ✅ Usado en el listado |
| §5.5 `{controlador}/simple-list/{type?}` + `SimpleListItemDto` | ⚠️ Desviación: assets usa `/api/projects/{projectId}/assets/simple-list` y `AssetSimpleDto` propio. Defendible (son *project-scoped*), pero **no está documentado como excepción** |
| §5.6 Files polimórfico (`owner_type: "asset"`) | ➖ `FileOwnerType` incluye `asset` (`swagger_es.yml:130`), pero el FE no lo usa |
| Retorno de ID en creación | ✅ |
| Éxito siempre HTTP 200 | ⚠️ El swagger usa **201** en los POST de creación. **Contradicción doc-vs-doc** |

---

## 5. Deuda en la propia documentación

Los documentos de `documentation/activos/` **se contradicen entre sí** (20 incoherencias detectadas). Las tres de mayor impacto:

1. **Dos versiones incompatibles de `Asset`:** `analisis_tecnico_activos.md:811-849` (sin `subject`, sin `insurance_policies`) frente a `dtos-entitysignals.md:315-371`. El código siguió `dtos-entitysignals.md` — **decisión correcta**, es la versión completa. Pero la otra queda desactualizada y engañará al siguiente lector.
2. **`assetAmortizationPlan`** (`analisis_tecnico_activos.md:863`) frente a **`assetAmortizationGeneratePlan`** (usado en store y mocks). Clave inexistente en el registro de endpoints.
3. **`assets.project_id`:** `not null` en `analisis_funcional_activos.md:81` frente a `NULL` para Flota Central en `clickup-publish.md:38` y en el mock id4. **Si el BE aplica el `not null`, la Flota Central Global es imposible** — y es un requisito del cliente (`analisis_tecnico_hoja-ruta.md` §3.4).

### Código muerto detectado

- `AssetsStore` completo: nunca inyectado.
- `AssetsState.selectedPolicy` (`assets.store.ts:23,37`): declarado, jamás asignado ni leído.
- `simpleAssetsList` + `loadSimpleList()`: se puebla, sin consumidor.
- Endpoint `assetAmortizationDetail` (`EndPoints.ts:140`): sin método de store y sin handler mock.
- `Asset.last_amortization_date` (`asset.ts:41`): declarado, nunca asignado en store ni mocks.

---

## 6. Orden de trabajo recomendado

1. **Fijar el contrato.** Alinear los DTOs con el swagger (puntos 1, 3, 6, 7, 8, 9 de la tabla de §2). Sin esto, cualquier UI que se construya encima nace rota.
2. **Arreglar el PATCH (§3.a)** y el `_wireKey` de `BaseSignal` (§3.b) — este último es transversal a todo el CMS.
3. **Actualizar los mocks al swagger real**, no a los `.md`. Mientras los mocks cuenten otra historia, se seguirán obteniendo verdes falsos.
4. **Reescribir `analisis_tecnico_activos.md`** desde `dtos-entitysignals.md` para eliminar la duplicidad contradictoria.
5. **Construir la UI** (componentes, rutas, entrada de menú, i18n) — solo después de los pasos anteriores.

---

## 7. Desviaciones del swagger respecto al estándar

Hallazgos que afectan al contrato, no al frontend:

- Las respuestas de assets **repiten el envelope inline** (`error`/`message`/`data`) en lugar de componer con `$ref: BaseResponse` como exige el esquema padre de §5.3.
- Solo el listado paginado (`swagger_es.yml:8400-8412`) devuelve `totalRegs`; el resto de listados no.
- **No existe** `/api/assets/list` ni `/api/assets/simple-list` global; todo el dominio está *project-scoped*.
- `AssetSimpleDto` es un schema propio en vez del `SimpleListItemDto` estándar.
- **Inconsistencia interna del propio swagger:** `AssetListItemDto.subject` usa `name`, `AssetDetailDto.subject` usa `tax_name` para el mismo concepto.

---

## Propuesta de corrección (Revisada):

A continuación se detalla la propuesta técnica revisada que subsana todas las observaciones de la auditoría y los 8 puntos señalados en la revisión:

---

### 0. Prerrequisito — Corrección en la capa compartida (`ApiService`)

> **Va primero y es obligatorio.** Las ramas de error que escribe §3 no se ejecutarán nunca sin esto.
> **No es "fuera de alcance" ni "un asunto de otro módulo":** es el motivo de que el 404 de activo y el de amortización no funcionen, y por el que los mocks de §3 devuelven hoy respuestas de éxito con el error dentro de `data`.

#### 0.1 `src/app/services/api.service.ts` — propagar `error` desde el mock (bloqueante)

Hoy la rama de mock fuerza `error: false` (`api.service.ts:134-148`). Los handlers de §3 devuelven `{error: true, message: 'ASSET_NOT_FOUND', statusCode: 404}`, que acaba como `data` de una respuesta **exitosa** y construye un DTO vacío en lugar de propagar el error.

> **Alcance: esto NO es solo cosa de desarrollo.** La interceptación de mocks en `api.service.ts:113-118` **no tiene guard de `environment`**: se aplica también en producción. Por eso §0.1 afecta al comportamiento real, no solo al simulador.

> **Métodos de Activos cuyo resultado cambia** (de "DTO vacío pero truthy" a `null` tras el `throw`): `assets.store.ts:93-118` (`loadAssetDetail`), `:175-204` (`updateAsset`), `:359-375` (`postAmortizationPeriod`). Los tres están en `try/catch` y degradan a `null`, pero conviene confirmar que el `catch` no deja estado sucio antes de implementar la UI.

```diff
-          let wrapped: ApiResponse<T>;
-          if (rawMockResponse && typeof rawMockResponse === 'object' && 'data' in rawMockResponse) {
-            wrapped = new ApiResponse<T>({
-              error: false,
-              message: 'SUCCESS',
-              data: rawMockResponse.data,
-              totalRegs: rawMockResponse.totalRegs
-            }, constructorT);
-          } else {
-            wrapped = new ApiResponse<T>({
-              error: false,
-              message: 'SUCCESS',
-              data: rawMockResponse
-            }, constructorT);
-          }
-
-          // Simular latencia de red (150ms)
-          await new Promise(resolve => setTimeout(resolve, 150));
-          return wrapped;
+          const isMockError = !!rawMockResponse?.error;
+          let wrapped: ApiResponse<T>;
+          if (rawMockResponse && typeof rawMockResponse === 'object' && 'data' in rawMockResponse) {
+            wrapped = new ApiResponse<T>({
+              error: rawMockResponse.error ?? false,
+              message: rawMockResponse.message ?? 'SUCCESS',
+              data: rawMockResponse.data,
+              totalRegs: rawMockResponse.totalRegs ?? rawMockResponse.total
+            }, constructorT);
+          } else {
+            wrapped = new ApiResponse<T>({
+              error: isMockError,
+              message: rawMockResponse?.message ?? 'SUCCESS',
+              data: isMockError ? null : rawMockResponse
+            }, constructorT);
+          }
+
+          // Simular latencia de red (150ms)
+          await new Promise(resolve => setTimeout(resolve, 150));
+
+          // Propaga el error simulado. El catch de request() ya lo relanza
+          // (ver `if (error instanceof ApiResponse) throw error`).
+          if (wrapped.error) throw wrapped;
+          return wrapped;
```

#### 0.2 `src/app/dtos/core/api-response.dto.ts` — leer también `total` (recomendado)

No es bloqueante para Activos —su listado sí devuelve `totalRegs` (`swagger_es.yml:8406`)—, pero es **la misma edición de fichero** que necesita el módulo de Proveedores y conviene hacerla en el mismo commit: hoy el constructor solo recoge `data.totalRegs` (`api-response.dto.ts:25`) y descarta cualquier `total`.

```diff
       this.throwError = data.throwError;
-      this.totalRegs = data.totalRegs ?? null;
+      this.totalRegs = data.totalRegs ?? data.total ?? null;
```

#### 0.3 `src/app/services/api.service.ts` — query embebida en la URL: hay que **matchearla y pasarla**

`loadAmortizationSummary()` llama a `${projectAmortizationSummary}?fiscal_year=${year}` con la query **dentro** de la URL (`assets.store.ts:383`). El match de `getMockEndpoint` es contra el path completo, así que no coincide; y aunque se arreglara el match, el handler lee `queryParams?.['fiscal_year']` (`mock-registry.ts:588`), que `api.get({ url })` no envía → **ignoraría el año solicitado y usaría el actual**.

Son dos cambios, no uno:

```diff
-    let path = urlPath.replace(this.baseUrl, '');
+    // El match va contra el path del endpoint: la query no forma parte de él
+    let path = urlPath.replace(this.baseUrl, '').split('?')[0];
```

```diff
+          // La query puede venir embebida en la URL (?fiscal_year=2025). Se parsea y se
+          // fusiona con la de options para que el handler la reciba en queryParams.
+          const embeddedQuery = Object.fromEntries(
+            new URLSearchParams(url.split('?')[1] ?? '')
+          );
+          const effectiveQueryParams = { ...embeddedQuery, ...(options.queryParams ?? {}) };
+
           let rawMockResponse;
           try {
             rawMockResponse = mockHandler({
               body,
-              queryParams: options.queryParams,
+              queryParams: effectiveQueryParams,
               routeParams,
               method
             });
```

> **Complemento recomendado:** enviar `queryParams: { fiscal_year: year }` en lugar de embeber la query en la URL (`assets.store.ts:383`).

---

### 1. Corrección de DTOs (`src/app/dtos/assets/`)

#### 1.1 `asset-subject-info.ts` (Reconciliación limpia `name` / `tax_name` mediante `_aliases` en DTO y Signal sin hacks)
```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { SubjectRole } from '@core/enums';

export class AssetSubjectInfo extends BaseDto<AssetSubjectInfo, AssetSubjectInfoSignal> {
  id: number = 0;
  name: string = '';
  tax_code: string = '';
  role?: SubjectRole; // Sin default forzado para no inventar ADMINISTRATIVE_ENTITY si el backend no lo envía

  constructor(data?: Partial<AssetSubjectInfo> | AssetSubjectInfoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _aliases(): Record<string, string> {
    return {
      name: 'tax_name', // Mapea transparentemente tax_name del backend a name en frontend
    };
  }

  static fromDto(data: Partial<AssetSubjectInfo> | AssetSubjectInfoSignal): AssetSubjectInfo {
    return new AssetSubjectInfo(data);
  }

  override toSignal(): AssetSubjectInfoSignal {
    return new AssetSubjectInfoSignal(this);
  }
}

export class AssetSubjectInfoSignal extends BaseSignal<AssetSubjectInfo, AssetSubjectInfoSignal> {
  id: WritableSignal<number> = signal(0);
  name: WritableSignal<string> = signal('');
  tax_code: WritableSignal<string> = signal('');
  role: WritableSignal<SubjectRole | undefined> = signal(undefined);

  constructor(data?: AssetSubjectInfo | AssetSubjectInfoSignal | Partial<AssetSubjectInfo>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _aliases(): Record<string, string> {
    return {
      name: 'tax_name',
    };
  }

  static fromDto(data: AssetSubjectInfo | AssetSubjectInfoSignal | Partial<AssetSubjectInfo>): AssetSubjectInfoSignal {
    return new AssetSubjectInfoSignal(data);
  }

  override toDto(): AssetSubjectInfo {
    return new AssetSubjectInfo(this);
  }

  override toSignal(): AssetSubjectInfoSignal {
    return new AssetSubjectInfoSignal(this);
  }
}
```

#### 1.2 `asset.ts` (Modelado estricto, `start_date: string | null`, retención de `toPatch` limpio y `toCreatePayload`)
```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { AssetActivity, AssetNature } from '@core/enums';
import { AssetSubjectInfo, AssetSubjectInfoSignal } from './asset-subject-info';
import { AssetInsurancePolicy, AssetInsurancePolicySignal } from './asset-insurance-policy';
import { AssetAmortization, AssetAmortizationSignal } from './asset-amortization';

export class Asset extends BaseDto<Asset, AssetSignal> {
  id: number = 0;
  project_id: number | null = null;
  code: string = '';
  name: string = '';
  technical_id: string | null = null;
  activity: AssetActivity = AssetActivity.PRODUCTION;
  nature: AssetNature = AssetNature.FIXED;
  subject_id: number = 0;
  subject: AssetSubjectInfo | null = null;
  start_date: string | null = null; // Nullable para soportar activos eventuales
  end_date: string | null = null;
  amortization_years: number | null = null;
  acquisition_value: number | null = null;
  residual_value: number = 0;
  estimated_annual_hours: number = 800; // Valor documentado por defecto en análisis funcional
  hourly_amortization_rate: number | null = null;
  pyg_account: string | null = null;
  is_active: boolean = true;
  notes: string | null = null;
  created_at: string = '';
  updated_at: string = '';

  // Campos calculados y agregados del detalle según OpenAPI
  accumulated_amortization: number = 0;
  net_book_value: number = 0;
  annual_amortization: number = 0;
  current_policy: AssetInsurancePolicy | null = null;
  insurance_policies: AssetInsurancePolicy[] = [];
  amortizations: AssetAmortization[] = [];

  constructor(data?: Partial<Asset> | AssetSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return {
      subject: AssetSubjectInfo,
      current_policy: AssetInsurancePolicy,
      insurance_policies: [AssetInsurancePolicy],
      amortizations: [AssetAmortization],
    };
  }

  static fromDto(data: Partial<Asset> | AssetSignal): Asset {
    return new Asset(data);
  }

  override toSignal(): AssetSignal {
    return new AssetSignal(this);
  }
}

export class AssetSignal extends BaseSignal<Asset, AssetSignal> {
  id: WritableSignal<number> = signal(0);
  project_id: WritableSignal<number | null> = signal(null);
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');
  technical_id: WritableSignal<string | null> = signal(null);
  activity: WritableSignal<AssetActivity> = signal(AssetActivity.PRODUCTION);
  nature: WritableSignal<AssetNature> = signal(AssetNature.FIXED);
  subject_id: WritableSignal<number> = signal(0);
  subject: WritableSignal<AssetSubjectInfoSignal | null> = signal(null);
  start_date: WritableSignal<string | null> = signal(null);
  end_date: WritableSignal<string | null> = signal(null);
  amortization_years: WritableSignal<number | null> = signal(null);
  acquisition_value: WritableSignal<number | null> = signal(null);
  residual_value: WritableSignal<number> = signal(0);
  estimated_annual_hours: WritableSignal<number> = signal(800);
  hourly_amortization_rate: WritableSignal<number | null> = signal(null);
  pyg_account: WritableSignal<string | null> = signal(null);
  is_active: WritableSignal<boolean> = signal(true);
  notes: WritableSignal<string | null> = signal(null);
  created_at: WritableSignal<string> = signal('');
  updated_at: WritableSignal<string> = signal('');

  accumulated_amortization: WritableSignal<number> = signal(0);
  net_book_value: WritableSignal<number> = signal(0);
  annual_amortization: WritableSignal<number> = signal(0);
  current_policy: WritableSignal<AssetInsurancePolicySignal | null> = signal(null);
  insurance_policies: WritableSignal<AssetInsurancePolicySignal[]> = signal([]);
  amortizations: WritableSignal<AssetAmortizationSignal[]> = signal([]);

  constructor(data?: Asset | AssetSignal | Partial<Asset>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return {
      subject: AssetSubjectInfoSignal,
      current_policy: AssetInsurancePolicySignal,
      insurance_policies: [AssetInsurancePolicySignal],
      amortizations: [AssetAmortizationSignal],
    };
  }

  static fromDto(data: Asset | AssetSignal | Partial<Asset>): AssetSignal {
    return new AssetSignal(data);
  }

  override toDto(): Asset {
    return new Asset(this);
  }

  /**
   * Genera el payload de creación según CreateAssetRequest de OpenAPI (#3371-3440)
   */
  toCreatePayload(): Record<string, any> {
    const dto = this.toDto();
    const payload: Record<string, any> = {
      code: dto.code,
      name: dto.name,
      technical_id: dto.technical_id,
      activity: dto.activity,
      nature: dto.nature,
      subject_id: dto.subject_id,
      start_date: dto.start_date,
      end_date: dto.end_date,
      amortization_years: dto.amortization_years,
      acquisition_value: dto.acquisition_value,
      residual_value: dto.residual_value,
      estimated_annual_hours: dto.estimated_annual_hours ?? 800,
      hourly_amortization_rate: dto.hourly_amortization_rate,
      pyg_account: dto.pyg_account,
      notes: dto.notes,
    };

    if (dto.current_policy) {
      payload['initial_policy'] = dto.current_policy.toDto();
    }

    return payload;
  }

  /**
   * Limpia los campos de solo lectura y exclusiones para UpdateAssetRequest
   */
  override toPatch(): Partial<Asset> {
    const patch = super.toPatch();
    delete (patch as any).created_at;
    delete (patch as any).updated_at;
    delete (patch as any).subject; // Solo subject_id es aceptado en update
    delete (patch as any).insurance_policies;
    delete (patch as any).amortizations;
    delete (patch as any).accumulated_amortization;
    delete (patch as any).net_book_value;
    delete (patch as any).annual_amortization;
    return patch;
  }

  override toSignal(): AssetSignal {
    return new AssetSignal(this);
  }
}
```

#### 1.3 `asset-dtos.ts` (Incluye `AmortizationPlanItemDto` y `UpdateAssetAmortizationRequest` para PATCH de amortización)
```typescript
import { signal, WritableSignal } from '@angular/core';
import { BaseDto, BaseSignal } from '@core/base.dto';
import { AmortizationPeriodType, AssetActivity, AssetNature } from '@core/enums';

// 1. Selector Simple de Activos (AssetSimpleDto - OpenAPI #3145: {id, code, name})
export class AssetSimpleDto extends BaseDto<AssetSimpleDto, AssetSimpleDtoSignal> {
  id: number = 0;
  code: string = '';
  name: string = '';

  constructor(data?: Partial<AssetSimpleDto> | AssetSimpleDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AssetSimpleDto> | AssetSimpleDtoSignal): AssetSimpleDto {
    return new AssetSimpleDto(data);
  }

  override toSignal(): AssetSimpleDtoSignal {
    return new AssetSimpleDtoSignal(this);
  }
}

export class AssetSimpleDtoSignal extends BaseSignal<AssetSimpleDto, AssetSimpleDtoSignal> {
  id: WritableSignal<number> = signal(0);
  code: WritableSignal<string> = signal('');
  name: WritableSignal<string> = signal('');

  constructor(data?: AssetSimpleDto | AssetSimpleDtoSignal | Partial<AssetSimpleDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AssetSimpleDto | AssetSimpleDtoSignal | Partial<AssetSimpleDto>): AssetSimpleDtoSignal {
    return new AssetSimpleDtoSignal(data);
  }

  override toDto(): AssetSimpleDto {
    return new AssetSimpleDto(this);
  }

  override toSignal(): AssetSimpleDtoSignal {
    return new AssetSimpleDtoSignal(this);
  }
}

// 2. Request para Generar Plan (GenerateAmortizationPlanRequest - OpenAPI #3033)
export class GenerateAmortizationPlanRequest extends BaseDto<GenerateAmortizationPlanRequest, GenerateAmortizationPlanRequestSignal> {
  acquisition_value: number = 0;
  amortization_years: number = 0;
  start_date: string = ''; // OpenAPI exige fecha ISO start_date
  residual_value?: number = 0;
  estimated_annual_hours?: number | null = 800;
  period_type?: AmortizationPeriodType = AmortizationPeriodType.ANNUAL;

  constructor(data?: Partial<GenerateAmortizationPlanRequest> | GenerateAmortizationPlanRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<GenerateAmortizationPlanRequest> | GenerateAmortizationPlanRequestSignal): GenerateAmortizationPlanRequest {
    return new GenerateAmortizationPlanRequest(data);
  }

  override toSignal(): GenerateAmortizationPlanRequestSignal {
    return new GenerateAmortizationPlanRequestSignal(this);
  }
}

export class GenerateAmortizationPlanRequestSignal extends BaseSignal<GenerateAmortizationPlanRequest, GenerateAmortizationPlanRequestSignal> {
  acquisition_value: WritableSignal<number> = signal(0);
  amortization_years: WritableSignal<number> = signal(0);
  start_date: WritableSignal<string> = signal('');
  residual_value: WritableSignal<number | undefined> = signal(0);
  estimated_annual_hours: WritableSignal<number | null | undefined> = signal(800);
  period_type: WritableSignal<AmortizationPeriodType | undefined> = signal(AmortizationPeriodType.ANNUAL);

  constructor(data?: GenerateAmortizationPlanRequest | GenerateAmortizationPlanRequestSignal | Partial<GenerateAmortizationPlanRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: GenerateAmortizationPlanRequest | GenerateAmortizationPlanRequestSignal | Partial<GenerateAmortizationPlanRequest>): GenerateAmortizationPlanRequestSignal {
    return new GenerateAmortizationPlanRequestSignal(data);
  }

  override toDto(): GenerateAmortizationPlanRequest {
    return new GenerateAmortizationPlanRequest(this);
  }

  override toSignal(): GenerateAmortizationPlanRequestSignal {
    return new GenerateAmortizationPlanRequestSignal(this);
  }
}

// 3. Item individual del Plan de Amortización (OpenAPI #3075-3111)
export class AmortizationPlanItemDto extends BaseDto<AmortizationPlanItemDto, AmortizationPlanItemDtoSignal> {
  fiscal_year: number = 0;
  period_type: AmortizationPeriodType = AmortizationPeriodType.ANNUAL;
  period_number: number = 1;
  period_start_date: string = '';
  period_end_date: string = '';
  quota: number = 0;
  accumulated: number = 0;
  net_book_value: number = 0;

  constructor(data?: Partial<AmortizationPlanItemDto> | AmortizationPlanItemDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<AmortizationPlanItemDto> | AmortizationPlanItemDtoSignal): AmortizationPlanItemDto {
    return new AmortizationPlanItemDto(data);
  }

  override toSignal(): AmortizationPlanItemDtoSignal {
    return new AmortizationPlanItemDtoSignal(this);
  }
}

export class AmortizationPlanItemDtoSignal extends BaseSignal<AmortizationPlanItemDto, AmortizationPlanItemDtoSignal> {
  fiscal_year: WritableSignal<number> = signal(0);
  period_type: WritableSignal<AmortizationPeriodType> = signal(AmortizationPeriodType.ANNUAL);
  period_number: WritableSignal<number> = signal(1);
  period_start_date: WritableSignal<string> = signal('');
  period_end_date: WritableSignal<string> = signal('');
  quota: WritableSignal<number> = signal(0);
  accumulated: WritableSignal<number> = signal(0);
  net_book_value: WritableSignal<number> = signal(0);

  constructor(data?: AmortizationPlanItemDto | AmortizationPlanItemDtoSignal | Partial<AmortizationPlanItemDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: AmortizationPlanItemDto | AmortizationPlanItemDtoSignal | Partial<AmortizationPlanItemDto>): AmortizationPlanItemDtoSignal {
    return new AmortizationPlanItemDtoSignal(data);
  }

  override toDto(): AmortizationPlanItemDto {
    return new AmortizationPlanItemDto(this);
  }

  override toSignal(): AmortizationPlanItemDtoSignal {
    return new AmortizationPlanItemDtoSignal(this);
  }
}

// 4. Respuesta de Generación de Plan (AmortizationPlanResponse - OpenAPI #3064)
export class AmortizationPlanResponse extends BaseDto<AmortizationPlanResponse, AmortizationPlanResponseSignal> {
  annual_quota: number = 0;
  hourly_rate: number | null = null;
  periods_count: number = 0;
  plan_items: AmortizationPlanItemDto[] = [];

  constructor(data?: Partial<AmortizationPlanResponse> | AmortizationPlanResponseSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return {
      plan_items: [AmortizationPlanItemDto],
    };
  }

  static fromDto(data: Partial<AmortizationPlanResponse> | AmortizationPlanResponseSignal): AmortizationPlanResponse {
    return new AmortizationPlanResponse(data);
  }

  override toSignal(): AmortizationPlanResponseSignal {
    return new AmortizationPlanResponseSignal(this);
  }
}

export class AmortizationPlanResponseSignal extends BaseSignal<AmortizationPlanResponse, AmortizationPlanResponseSignal> {
  annual_quota: WritableSignal<number> = signal(0);
  hourly_rate: WritableSignal<number | null> = signal(null);
  periods_count: WritableSignal<number> = signal(0);
  plan_items: WritableSignal<AmortizationPlanItemDtoSignal[]> = signal([]);

  constructor(data?: AmortizationPlanResponse | AmortizationPlanResponseSignal | Partial<AmortizationPlanResponse>) {
    super();
    if (data) this.copyFrom(data);
  }

  protected override get _mappings() {
    return {
      plan_items: [AmortizationPlanItemDtoSignal],
    };
  }

  static fromDto(data: AmortizationPlanResponse | AmortizationPlanResponseSignal | Partial<AmortizationPlanResponse>): AmortizationPlanResponseSignal {
    return new AmortizationPlanResponseSignal(data);
  }

  override toDto(): AmortizationPlanResponse {
    return new AmortizationPlanResponse(this);
  }

  override toSignal(): AmortizationPlanResponseSignal {
    return new AmortizationPlanResponseSignal(this);
  }
}

// 5. Resumen de Amortizaciones del Proyecto (ProjectAmortizationSummaryDto - OpenAPI #3509)
export class ProjectAmortizationSummaryDto extends BaseDto<ProjectAmortizationSummaryDto, ProjectAmortizationSummaryDtoSignal> {
  project_id: number = 0;
  fiscal_year: number = new Date().getFullYear();
  total_assets_count: number = 0;
  total_period_quota: number = 0;
  total_operational_absorbed: number = 0;
  total_idle_capacity: number = 0;
  total_accumulated: number = 0;
  total_acquisition_value: number = 0;
  total_net_book_value: number = 0;

  constructor(data?: Partial<ProjectAmortizationSummaryDto> | ProjectAmortizationSummaryDtoSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<ProjectAmortizationSummaryDto> | ProjectAmortizationSummaryDtoSignal): ProjectAmortizationSummaryDto {
    return new ProjectAmortizationSummaryDto(data);
  }

  override toSignal(): ProjectAmortizationSummaryDtoSignal {
    return new ProjectAmortizationSummaryDtoSignal(this);
  }
}

export class ProjectAmortizationSummaryDtoSignal extends BaseSignal<ProjectAmortizationSummaryDto, ProjectAmortizationSummaryDtoSignal> {
  project_id: WritableSignal<number> = signal(0);
  fiscal_year: WritableSignal<number> = signal(new Date().getFullYear());
  total_assets_count: WritableSignal<number> = signal(0);
  total_period_quota: WritableSignal<number> = signal(0);
  total_operational_absorbed: WritableSignal<number> = signal(0);
  total_idle_capacity: WritableSignal<number> = signal(0);
  total_accumulated: WritableSignal<number> = signal(0);
  total_acquisition_value: WritableSignal<number> = signal(0);
  total_net_book_value: WritableSignal<number> = signal(0);

  constructor(data?: ProjectAmortizationSummaryDto | ProjectAmortizationSummaryDtoSignal | Partial<ProjectAmortizationSummaryDto>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: ProjectAmortizationSummaryDto | ProjectAmortizationSummaryDtoSignal | Partial<ProjectAmortizationSummaryDto>): ProjectAmortizationSummaryDtoSignal {
    return new ProjectAmortizationSummaryDtoSignal(data);
  }

  override toDto(): ProjectAmortizationSummaryDto {
    return new ProjectAmortizationSummaryDto(this);
  }

  override toSignal(): ProjectAmortizationSummaryDtoSignal {
    return new ProjectAmortizationSummaryDtoSignal(this);
  }
}

// 6. Asentamiento en PyG (PostAssetAmortizationRequest - OpenAPI #3129)
export class PostAssetAmortizationRequest extends BaseDto<PostAssetAmortizationRequest, PostAssetAmortizationRequestSignal> {
  operational_absorbed_amount?: number;
  idle_capacity_amount?: number;
  notes?: string;

  constructor(data?: Partial<PostAssetAmortizationRequest> | PostAssetAmortizationRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<PostAssetAmortizationRequest> | PostAssetAmortizationRequestSignal): PostAssetAmortizationRequest {
    return new PostAssetAmortizationRequest(data);
  }

  override toSignal(): PostAssetAmortizationRequestSignal {
    return new PostAssetAmortizationRequestSignal(this);
  }
}

export class PostAssetAmortizationRequestSignal extends BaseSignal<PostAssetAmortizationRequest, PostAssetAmortizationRequestSignal> {
  operational_absorbed_amount: WritableSignal<number | undefined> = signal(undefined);
  idle_capacity_amount: WritableSignal<number | undefined> = signal(undefined);
  notes: WritableSignal<string | undefined> = signal(undefined);

  constructor(data?: PostAssetAmortizationRequest | PostAssetAmortizationRequestSignal | Partial<PostAssetAmortizationRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: PostAssetAmortizationRequest | PostAssetAmortizationRequestSignal | Partial<PostAssetAmortizationRequest>): PostAssetAmortizationRequestSignal {
    return new PostAssetAmortizationRequestSignal(data);
  }

  override toDto(): PostAssetAmortizationRequest {
    return new PostAssetAmortizationRequest(this);
  }

  override toSignal(): PostAssetAmortizationRequestSignal {
    return new PostAssetAmortizationRequestSignal(this);
  }
}

// 7. Modificación de Periodo de Amortización (UpdateAssetAmortizationRequest - OpenAPI #8907-8960)
export class UpdateAssetAmortizationRequest extends BaseDto<UpdateAssetAmortizationRequest, UpdateAssetAmortizationRequestSignal> {
  operational_absorbed_amount?: number;
  idle_capacity_amount?: number;
  notes?: string;

  constructor(data?: Partial<UpdateAssetAmortizationRequest> | UpdateAssetAmortizationRequestSignal) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: Partial<UpdateAssetAmortizationRequest> | UpdateAssetAmortizationRequestSignal): UpdateAssetAmortizationRequest {
    return new UpdateAssetAmortizationRequest(data);
  }

  override toSignal(): UpdateAssetAmortizationRequestSignal {
    return new UpdateAssetAmortizationRequestSignal(this);
  }
}

export class UpdateAssetAmortizationRequestSignal extends BaseSignal<UpdateAssetAmortizationRequest, UpdateAssetAmortizationRequestSignal> {
  operational_absorbed_amount: WritableSignal<number | undefined> = signal(undefined);
  idle_capacity_amount: WritableSignal<number | undefined> = signal(undefined);
  notes: WritableSignal<string | undefined> = signal(undefined);

  constructor(data?: UpdateAssetAmortizationRequest | UpdateAssetAmortizationRequestSignal | Partial<UpdateAssetAmortizationRequest>) {
    super();
    if (data) this.copyFrom(data);
  }

  static fromDto(data: UpdateAssetAmortizationRequest | UpdateAssetAmortizationRequestSignal | Partial<UpdateAssetAmortizationRequest>): UpdateAssetAmortizationRequestSignal {
    return new UpdateAssetAmortizationRequestSignal(data);
  }

  override toDto(): UpdateAssetAmortizationRequest {
    return new UpdateAssetAmortizationRequest(this);
  }

  override toSignal(): UpdateAssetAmortizationRequestSignal {
    return new UpdateAssetAmortizationRequestSignal(this);
  }
}
```

---

### 2. Corrección del Store (`src/app/core/store/assets.store.ts`)

Corrección en `createAsset`, `updateAsset`, `generateAmortizationPlan`, `updateAmortization` y `postAmortizationPeriod` (conmutando `isSaving` / `isLoading`, resolviendo `store.amortizations()` y la URL con `{ assetId, id }`):

```typescript
    /**
     * Crea un nuevo activo con su carga inicial de póliza si existe.
     */
    async createAsset(projectId: number): Promise<Asset | null> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.projectAssets, { projectId });
        const payload = store.editorAsset().toCreatePayload();
        const newAsset = await api.post<Asset>({ url, body: payload }, Asset);

        if (newAsset) {
          patchState(store, {
            assetsList: [newAsset, ...store.assetsList()],
            totalAssets: store.totalAssets() + 1,
            isSaving: false,
          });
          store.editorAsset().copyFrom(newAsset);
          store.editorAsset().persist();
        }
        return newAsset;
      } catch (error) {
        console.error('Error creando activo:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },

    /**
     * Actualiza un activo existente mediante PATCH sin corromper la lista.
     * Preserva la baseline del dirty-check con persist() y sincroniza selectedAsset.
     */
    async updateAsset(id: number, patchData?: Partial<Asset>): Promise<Asset | null> {
      const payload = patchData ?? store.editorAsset().toPatch();
      if (Object.keys(payload).length === 0) {
        return store.selectedAsset(); // Guarda de patch vacío
      }

      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.assetDetail, { id });
        const res = await api.patch<{ id: number; updated_at: string }>({ url, body: payload });
        
        let targetUpdatedAsset: Asset | null = null;
        const updatedList = store.assetsList().map(asset => {
          if (asset.id === id) {
            const merged = new Asset(asset);
            merged.copyFrom(payload);
            if (res?.updated_at) merged.updated_at = res.updated_at;
            targetUpdatedAsset = merged;
            return merged;
          }
          return asset;
        });

        if (targetUpdatedAsset) {
          store.editorAsset().copyFrom(targetUpdatedAsset);
          store.editorAsset().persist(); // Refresca baseline de dirty-check
        }

        patchState(store, {
          assetsList: updatedList,
          selectedAsset: targetUpdatedAsset ?? store.selectedAsset(),
          isSaving: false,
        });

        return targetUpdatedAsset;
      } catch (error) {
        console.error('Error actualizando activo:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },

    /**
     * Genera / simula el plan de amortización retornando AmortizationPlanResponse.
     */
    async generateAmortizationPlan(assetId: number, req: GenerateAmortizationPlanRequest): Promise<AmortizationPlanResponse | null> {
      patchState(store, { isLoading: true });
      try {
        const url = buildUrl(EndPoints.assetAmortizationGeneratePlan, { assetId });
        const plan = await api.post<AmortizationPlanResponse>({ url, body: req.toDto() }, AmortizationPlanResponse);
        patchState(store, { isLoading: false });
        return plan;
      } catch (error) {
        console.error('Error simulando plan de amortización:', error);
        patchState(store, { isLoading: false });
        return null;
      }
    },

    /**
     * Actualiza un periodo de amortización existente (PATCH /api/assets/{assetId}/amortizations/{id}).
     */
    async updateAmortization(assetId: number, id: number, req: UpdateAssetAmortizationRequest): Promise<AssetAmortization | null> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.assetAmortizationDetail, { assetId, id });
        const updated = await api.patch<AssetAmortization>({ url, body: req.toDto() }, AssetAmortization);
        if (updated) {
          const list = store.amortizations().map(a => (a.id === id ? updated : a));
          patchState(store, { amortizations: list, isSaving: false });
        } else {
          patchState(store, { isSaving: false });
        }
        return updated;
      } catch (error) {
        console.error('Error actualizando amortización:', error);
        patchState(store, { isSaving: false });
        return null;
      }
    },

    /**
     * Asienta un periodo en PyG enviando PostAssetAmortizationRequest con la URL completa {assetId, id}.
     */
    async postAmortizationPeriod(assetId: number, id: number, req?: PostAssetAmortizationRequest): Promise<boolean> {
      patchState(store, { isSaving: true });
      try {
        const url = buildUrl(EndPoints.assetAmortizationPost, { assetId, id });
        const payload = req ? req.toDto() : {};
        const updated = await api.post<AssetAmortization>({ url, body: payload }, AssetAmortization);
        if (updated) {
          const list = store.amortizations().map(a => (a.id === id ? updated : a));
          patchState(store, { amortizations: list, isSaving: false });
          return true;
        }
        patchState(store, { isSaving: false });
        return false;
      } catch (error) {
        console.error('Error asentando amortización en PyG:', error);
        patchState(store, { isSaving: false });
        return false;
      }
    },
```

---

### 3. Corrección de Mocks (`src/app/mockData/mock-registry.ts`)

Código exacto y completo para los handlers en el Mock Registry:

```typescript
  // PATCH Activo: Devuelve únicamente { id, updated_at } según OpenAPI #8576-8584
  [EndPoints.assetDetail]: ({ routeParams, method, body }) => {
    const id = Number(routeParams?.['id']);
    const index = mockAssets.findIndex(a => a.id === id);
    if (index === -1) return { error: true, message: 'ASSET_NOT_FOUND', statusCode: 404 };

    if (method === 'PATCH' || method === 'PUT') {
      const now = new Date().toISOString();
      mockAssets[index] = {
        ...mockAssets[index],
        ...body,
        updated_at: now,
      };
      return {
        error: false,
        message: 'ASSET_UPDATED_SUCCESSFULLY',
        data: { id, updated_at: now },
      };
    }

    if (method === 'DELETE') {
      mockAssets[index].is_active = false;
      return { error: false, message: 'ASSET_DEACTIVATED_SUCCESSFULLY', data: true };
    }

    const asset = mockAssets[index];
    const policies = mockInsurancePolicies.filter(p => p.asset_id === id);
    const amortizations = mockAmortizations.filter(a => a.asset_id === id);

    return {
      error: false,
      message: 'SUCCESS',
      data: {
        ...asset,
        insurance_policies: policies,
        amortizations: amortizations,
      },
    };
  },

  // Generar Plan de Amortización: Devuelve AmortizationPlanResponse con AmortizationPlanItemDto[]
  [EndPoints.assetAmortizationGeneratePlan]: ({ routeParams, body }) => {
    const assetId = Number(routeParams?.['assetId']);
    const asset = mockAssets.find(a => a.id === assetId);
    if (!asset) return { error: true, message: 'ASSET_NOT_FOUND', statusCode: 404 };

    const years = Number(body?.amortization_years ?? asset.amortization_years ?? 10);
    const acqValue = Number(body?.acquisition_value ?? asset.acquisition_value ?? 0);
    const resValue = Number(body?.residual_value ?? asset.residual_value ?? 0);
    const annualQuota = years > 0 ? (acqValue - resValue) / years : 0;

    const startDateStr = body?.start_date || `${new Date().getFullYear()}-01-01`;
    const startYear = new Date(startDateStr).getFullYear();
    const planItems: any[] = [];
    let accumulated = 0;

    for (let i = 0; i < years; i++) {
      const fiscalYear = startYear + i;
      accumulated += annualQuota;
      const nbv = Math.max(0, acqValue - accumulated);
      planItems.push({
        fiscal_year: fiscalYear,
        period_type: body?.period_type ?? 'ANNUAL',
        period_number: 1,
        period_start_date: `${fiscalYear}-01-01`,
        period_end_date: `${fiscalYear}-12-31`,
        quota: annualQuota,
        accumulated: accumulated,
        net_book_value: nbv,
      });
    }

    return {
      error: false,
      message: 'PLAN_GENERATED_SUCCESSFULLY',
      data: {
        annual_quota: annualQuota,
        hourly_rate: (asset.estimated_annual_hours ?? 800) > 0 ? annualQuota / (asset.estimated_annual_hours ?? 800) : null,
        periods_count: years,
        plan_items: planItems,
      },
    };
  },

  // Detalle y modificación de Periodo de Amortización (PATCH /api/assets/{assetId}/amortizations/{id})
  [EndPoints.assetAmortizationDetail]: ({ routeParams, method, body }) => {
    const id = Number(routeParams?.['id']);
    const index = mockAmortizations.findIndex(a => a.id === id);
    if (index === -1) return { error: true, message: 'AMORTIZATION_NOT_FOUND', statusCode: 404 };

    if (method === 'PATCH' || method === 'PUT') {
      mockAmortizations[index] = {
        ...mockAmortizations[index],
        ...body,
        updated_at: new Date().toISOString(),
      };
      return { error: false, message: 'AMORTIZATION_UPDATED_SUCCESSFULLY', data: mockAmortizations[index] };
    }

    return { error: false, message: 'SUCCESS', data: mockAmortizations[index] };
  },

  // Resumen de Amortizaciones: Devuelve ProjectAmortizationSummaryDto canónico
  [EndPoints.projectAmortizationSummary]: ({ routeParams, queryParams }) => {
    const projectId = Number(routeParams?.['projectId']);
    const year = Number(queryParams?.['fiscal_year'] ?? new Date().getFullYear());

    const summary = {
      project_id: projectId,
      fiscal_year: year,
      total_assets_count: 2,
      total_period_quota: 16000.00,
      total_operational_absorbed: 11700.00,
      total_idle_capacity: 4300.00,
      total_accumulated: 48000.00,
      total_acquisition_value: 205000.00,
      total_net_book_value: 114000.00,
    };

    return { error: false, message: 'SUCCESS', data: summary };
  },

```

---

## Revisión Deepseek de propuesta de corrección

> **Nota de iteración:** esta revisión corresponde a la **sexta versión**. **El conflicto ha desaparecido**: la sección duplicada se ha eliminado y §0 queda como versión única y correcta del cambio de infraestructura.

**Veredicto:** el documento es coherente y **aplicable de principio a fin**. No quedan defectos abiertos en la propuesta: lo que resta es trabajo de implementación y la UI.

### A. Corregido en esta iteración

| # | Cambio | Estado |
| :---: | :--- | :--- |
| 1 | **Eliminada** la sección duplicada "Corrección Transversal de Infraestructura"; §3 es ahora solo la de Mocks | ✅ Resuelve el conflicto §0 / §3 que señalaba la v5 |
| 2 | §0.1 se mantiene con el discriminante `isMockError` en la rama `else` | ✅ Es la versión que **sí** propaga el 404 |
| 3 | §0.2 y §0.3 intactas (lectura de `total` y paso de la query) | ✅ |
| 4 | §2: `generateAmortizationPlan`, `updateAmortization` y `postAmortizationPeriod` conmutan `isLoading` / `isSaving` | ✅ (ya en la v5) |

### B. Lo que queda pendiente

Nada es ya un defecto del documento. Es trabajo de implementación:

1. **Implementar §0** — sin ello, las ramas de error de §3 (`ASSET_NOT_FOUND`, `AMORTIZATION_NOT_FOUND`) y el `fiscal_year` de `loadAmortizationSummary` no funcionan. Recordatorio: la interceptación de mocks **no tiene guard de `environment`** (`api.service.ts:113-118`), así que §0 no es solo cosa de desarrollo.
2. **#4 — `insurance_policies[]`**: la doble fuente de verdad sigue ahí (`loadAssetDetail` vs `loadInsurancePolicies`). El DTO conserva el campo aun sabiendo que el detalle no lo devuelve.
3. **§1 y §7 — La UI sigue sin existir** y la documentación sigue contradiciéndose: `analisis_tecnico_activos.md` contra `dtos-entitysignals.md`, que es la causa raíz de varias de las divergencias ya corregidas.

### D. Corrección a mi propio informe

El apartado **§3.b de esta auditoría está sobredimensionado** y conviene corregirlo:

Afirmé que "cualquier DTO con `_aliases` enviará un patch incorrecto" por la asimetría entre `this.originalData[wireKey]` (`base.dto.ts:118`) y `this.originalData[key]` (`:248`). Verificado el código, **hoy no se rompe**: `persist()` guarda `originalData = this.toDto()`, y los `toDto()` de estos DTOs devuelven **instancias de clase** (`new Asset(this)`), cuyos accesos por `[...]` usan las claves locales. La lectura por `key` acierta.

Es, por tanto, un **trap latente**, no un bug activo: la línea `:244` calcula `wireKey` y luego no lo usa para buscar. Solo se manifestaría si un `toDto()` de un Signal devolviera un objeto plano con claves de wire. Sigue mereciendo corrección (eliminar la asimetría), pero **no es un bug transversal en producción** y no debe usarse para justificar urgencia.

### E. Observaciones menores

- `PostAssetAmortizationRequest` y `UpdateAssetAmortizationRequest` son **estructuralmente idénticos**: los tres mismos campos. Es fiel al contrato —el swagger define ambos iguales— pero es duplicación; una clase base o un alias lo evitaría.
- El retorno de `toCreatePayload()` sigue siendo `Record<string, any>` en lugar de una clase de request. Es una excepción pragmática a la convención del proyecto ("todo contrato como clase pura"), pero conviene que sea una decisión consciente y no un descuido.
- Banderas mezcladas: `generateAmortizationPlan` usa `isLoading`, mientras `updateAmortization` y `postAmortizationPeriod` usan `isSaving`. Es defendible (lectura vs escritura), pero conviene fijarlo antes de que la UI dependa de ello.

### F. Recomendación

**El documento ya no requiere más iteraciones.** Orden de aplicación: **§0 → §1 → §2 → §3**.

Y después, lo que no pertenece al módulo:

1. **Construir la UI.** Es el hallazgo principal del informe y sigue sin aparecer en ninguna parte de la propuesta.
2. **Corregir `name`/`tax_name` en el backend** —no solo en el FE— y decidir si `insurance_policies[]` sale del DTO de detalle, dado que el contrato no lo devuelve.
3. **Unificar la documentación**: `analisis_tecnico_activos.md` contradice a `dtos-entitysignals.md`.
