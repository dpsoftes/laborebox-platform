# Plan de Homogeneización Arquitectónica: `toDto()` vs `toPatch()` en LaboreBox CMS

- **Fecha**: 22 de octubre de 2026
- **Estado del repositorio**: Tras la integración de `bluumi/feature/sujetosPantallaPrincipal` en `main-pre` (commit `19427b3`)
- **Ubicación del documento**: `documentation/correcciones/conflicto_toPatch_toDto.md`
- **Responsable de Auditoría**: Senior Architect

---

## 1. Diagnóstico Actual Post-Merge

Con la consolidación en `main-pre` de los últimos cambios de Daniel Villalta (commits `3f9b752`, `fa1b1b6` y `8536787`), conviven en el proyecto **cuatro formas incompatibles** de interactuar con el backend de Laravel (`api_2026`):

```text
                                  ┌── 1. Canónico (toDto en POST, toPatch en PATCH) -> Tareas, Usuarios, Productos
                                  ├── 2. Bypass Manual (Objeto plano { ... } en Store) -> Proyectos, Campañas
Arquitectura de Envío de Datos ───┼── 3. Método Paralelo (toRequestPayload() ad-hoc) -> Depósitos, Almacenes
                                  └── 4. Híbrido Inconsistente (toPatch() de CreateRequest) -> Activos, Sujetos
```

### El Conflicto de Base en `BaseSignal` (`base.dto.ts`)

La causa raíz no es la falta de disciplina de los desarrolladores, sino que [BaseSignal](file:///d:/program/node/laborebox/src/app/dtos/core/base.dto.ts) tiene limitaciones intrínsecas:
1. **Asunción errónea sobre Arrays**: Línea 256 de `base.dto.ts` fuerza que cualquier array se reduzca a una lista de IDs relacionales (`val.map(item => item.id)`). Esto rompe arrays de sub-objetos embebidos (como `contacts`) y arrays de primitivos (como `files: string[]` o `weekly_schedule: number[]`).
2. **Cero soporte para campos de solo lectura**: En Laravel, los Resources devuelven campos calculados (`annual_amortization`, `net_book_value`, `created_at`, `updated_at`). Al hacer `toPatch()`, `BaseSignal` los incluye si tienen valor, provocando que los `UpdateRequest` de Laravel fallen o requieran borrados manuales masivos.
3. **Falta de exclusión de sub-recursos REST**: Endpoints como `/contracts/{id}/rates` gestionan las tarifas de forma independiente. Si el DTO padre tiene la relación `rates`, `toPatch()` intenta enviarla en el contrato.
4. **`persist()` no recursivo**: Forzó a crear funciones manuales como `snapshot()` en `subject-detail.component.ts`.

---

## 2. Mapa de Estado del Código en `main-pre`

| Módulo | Creación (POST) | Edición (PATCH) | Diagnóstico | Deuda Técnica / Conflicto |
|---|---|---|---|---|
| **Tareas** | `toDto()` | `toPatch()` | **Canónico** | Ninguna. Es el modelo a replicar. |
| **Usuarios** | `toDto()` | `toPatch()` | **Parcheado** | `toPatch()` borra a mano `profile_image_url`, `role` y `address` vacío. |
| **Proyectos** | `toDto()` | `toDto()` | **Bypass** | `toPatch()` implementado pero muerto. Store envía objeto plano `{ ... }`. |
| **Campañas** | `toDto()` | `toDto()` | **Bypass** | `toPatch()` implementado pero muerto. Store envía objeto plano `{ ... }`. |
| **Activos** | `toDto()` | `toPatch()` | **Antipatrón** | Modal usa `CreateAssetRequestSignal.toPatch()`, borra `initial_policy`, y store hace `toDto()`. DTO `asset.ts` borra 11 campos a mano. |
| **Sujetos** | `toDto()` | `toPatch()` | **Bypass Parcial** | Componente destructura `{ contacts, ...patch }` anulando el diff de `SubjectSignal`. |
| **Contratos** | `ContractRequest` | `toPatch()` | **Parcheado** | DTO reconstruye `weekly_schedule` y hace `delete patch.rates`. |
| **Depósitos** | `toRequestPayload()` | `toRequestPayload()` | **Cisma** | No usa `toDto()` ni `toPatch()`. Envía objeto propio estático. |
| **Almacenes** | `toRequestPayload()` | `toRequestPayload()` | **Cisma** | No usa `toDto()` ni `toPatch()`. Envía objeto propio estático. |
| **Productos** | `toDto()` | `toPatch()` | **Canónico** | Limpio y consistente. |

---

## 3. Plan de Acciones de Corrección y Homogeneización

---

### Acción 1: Refactorización Core de `BaseSignal` (`src/app/dtos/core/base.dto.ts`)

Dotar a la clase base de capacidades declarativas para eliminar de raíz todos los borrados manuales e imperativos.

#### Modificaciones a introducir en `BaseSignal`:

```typescript
export abstract class BaseSignal<T extends object, S> {
  protected originalData?: T;

  protected get _mappings(): Record<string, any> { return {}; }
  protected get _aliases(): Record<string, string> { return {}; }

  /**
   * NUEVO: Campos que nunca deben enviarse en toPatch() (calculados, timestamps, id).
   */
  protected get _readOnlyFields(): string[] {
    return ['id', 'created_at', 'updated_at'];
  }

  /**
   * NUEVO: Sub-recursos o relaciones que se gestionan en endpoints REST separados
   * y que deben excluirse del patch del recurso padre.
   */
  protected get _excludeFromPatch(): string[] {
    return [];
  }

  /**
   * NUEVO: persist() profundamente recursivo.
   */
  persist(): void {
    this.originalData = this.toDto();
    
    // Recorrer propiedades registradas en _mappings y sincronizar sus snapshots
    Object.keys(this._mappings).forEach(key => {
      const prop = (this as any)[key];
      if (typeof prop === 'function' && isSignal(prop)) {
        const val = prop();
        if (val && typeof val.persist === 'function') {
          val.persist();
        } else if (Array.isArray(val)) {
          val.forEach(item => {
            if (item && typeof item.persist === 'function') item.persist();
          });
        }
      }
    });
  }

  toPatch(): Partial<T> {
    const patch: any = {};
    const hasOriginal = !!this.originalData;

    Object.keys(this).forEach(key => {
      // 1. Filtrar campos de solo lectura y exclusiones declarativas
      if (this._readOnlyFields.includes(key) || this._excludeFromPatch.includes(key)) {
        return;
      }

      const prop = (this as any)[key];
      if (typeof prop === 'function' && isSignal(prop)) {
        let val = prop();
        if (val === undefined) return;
        if (typeof val === 'string') val = val.trim();

        const wireKey = this._wireKey(key);

        // 2. Dirty Check contra originalData
        if (hasOriginal) {
          const originalVal = (this.originalData as any)[key];
          if (val === originalVal) return;
          if (val === '' && (originalVal === null || originalVal === undefined)) return;
        }

        if (val === '' && !hasOriginal) return;

        // 3. Manejo inteligente de Arrays según metadatos en _mappings
        if (Array.isArray(val)) {
          const mapping = this._mappings[key];

          // Caso A: Array de tipos primitivos (string[], number[])
          if (!mapping || typeof mapping === 'string') {
            if (hasOriginal) {
              const orig = (this.originalData as any)[key] || [];
              if (JSON.stringify(val) === JSON.stringify(orig)) return;
            }
            patch[wireKey] = val;
            return;
          }

          // Caso B: Array de Sub-objetos embebidos (ej. contacts: [ContactPersonSignal])
          if (Array.isArray(mapping) && mapping[0]?.prototype instanceof BaseSignal) {
            const currentObjs = val.map(item => typeof item.toDto === 'function' ? item.toDto() : item);
            if (hasOriginal) {
              const origObjs = (this.originalData as any)[key] || [];
              if (JSON.stringify(currentObjs) === JSON.stringify(origObjs)) return;
            }
            patch[wireKey] = currentObjs;
            return;
          }

          // Caso C: Array de relaciones relacionales Many-to-Many -> Lista de IDs
          const ids = val.map(item => {
            if (typeof item === 'function' && isSignal(item)) return item();
            if (item && typeof item.id === 'function') return item.id();
            return (item && typeof item === 'object' && 'id' in item) ? item.id : item;
          });

          if (hasOriginal) {
            const originalIds = (this.originalData as any)[key] || [];
            if (JSON.stringify(ids) === JSON.stringify(originalIds)) return;
          }
          if (ids.length > 0) patch[wireKey] = ids;
          return;
        }

        // 4. Objetos anidados
        if (val && typeof val.toPatch === 'function') {
          const nested = val.toPatch();
          if (nested && Object.keys(nested).length > 0) patch[wireKey] = nested;
          return;
        }

        patch[wireKey] = val;
      }
    });

    return patch as Partial<T>;
  }
}
```

---

### Acción 2: Limpieza y Saneamiento de DTOs (`src/app/dtos`)

Con la nueva infraestructura de `BaseSignal`, eliminamos todos los parches manuales:

#### 1. `AssetSignal` ([asset.ts](file:///d:/program/node/laborebox/src/app/dtos/assets/asset.ts))
Se eliminan las 11 líneas de `delete (patch as any).xxx`:
```typescript
// ANTES (Líneas 134-148): 11 deletes manuales
// AHORA:
export class AssetSignal extends BaseSignal<Asset, AssetSignal> {
  protected override get _readOnlyFields(): string[] {
    return [
      ...super._readOnlyFields,
      'subject',
      'current_policy',
      'insurance_policies',
      'amortizations',
      'assigned_projects',
      'annual_amortization',
      'accumulated_amortization',
      'net_book_value',
      'last_amortization_date',
    ];
  }
  // toPatch() ya no necesita override imperativo
}
```

#### 2. `ContractSignal` ([contract.ts](file:///d:/program/node/laborebox/src/app/dtos/contracts/contract.ts))
Se elimina `delete patch.rates`:
```typescript
export class ContractSignal extends BaseSignal<Contract, ContractSignal> {
  protected override get _excludeFromPatch(): string[] {
    return ['rates'];
  }
  
  // Solo mantiene la transformación de los 7 campos de horas a weekly_schedule
}
```

#### 3. `ProjectSignal` y `CampaignSignal`
Se eliminan por completo los métodos `override toPatch()` en ambos archivos; la clase base ya excluye `created_at` y `updated_at`.

#### 4. `TankSignal` y `WarehouseSignal`
Se eliminan los métodos `toRequestPayload()` y se implementa `_readOnlyFields: ['current_stock_liters', 'created_at', 'updated_at']`. Las pantallas usarán `toDto()` en alta y `toPatch()` en edición.

---

### Acción 3: Homogeneización de Stores (`src/app/core/store`)

Establecer un contrato unificado para todas las operaciones de escritura en los stores:

```typescript
// REGLA UNIVERSAL DE STORE:
// Alta (POST):
async createX(request: CreateXRequest | X | XSignal): Promise<X | null> {
  const body = request instanceof BaseSignal ? request.toDto() : request;
  return await api.post({ url: EndPoints.x, body }, X);
}

// Edición (PATCH):
async updateX(id: number, patchData: Partial<X>): Promise<boolean> {
  if (Object.keys(patchData).length === 0) return true; // Evitar peticiones vacías
  return !!(await api.patch({ url: buildUrl(EndPoints.xDetail, { id }), body: patchData }));
}
```

#### Cambios específicos en Stores:
1. **[projects.store.ts](file:///d:/program/node/laborebox/src/app/core/store/projects.store.ts)**:
   * Eliminar la construcción manual de `body = { name: p.name, ... }`.
   * Enviar `p.toDto()` en alta y `patchData` en edición.
2. **[campaigns.store.ts](file:///d:/program/node/laborebox/src/app/core/store/campaigns.store.ts)**:
   * En `updateCampaign`, aceptar `patchData: Partial<Campaign>` en lugar de forzar el objeto completo `Campaign`.
3. **[assets.store.ts](file:///d:/program/node/laborebox/src/app/core/store/assets.store.ts)**:
   * En `updateGlobalAsset`, aceptar `patchData: Partial<Asset>` directamente, eliminando la conversión intermedia a `UpdateAssetRequest`.
4. **[tanks.store.ts](file:///d:/program/node/laborebox/src/app/core/store/tanks.store.ts)** y **[warehouses.store.ts](file:///d:/program/node/laborebox/src/app/core/store/warehouses.store.ts)**:
   * Reemplazar `tank.toRequestPayload()` por `toDto()` en creación y `toPatch()` en edición.
5. **[contracts.store.ts](file:///d:/program/node/laborebox/src/app/core/store/contracts.store.ts)**:
   * Incorporar `currentContractRates: ContractRatePeriod[]` en el estado del store (`withState`), gestionando la reactividad centralizada en lugar de retornar promesas planas.

---

### Acción 4: Corrección de Antipatrones en Componentes UI (`src/app/pages`)

#### 1. [ContactsTabComponent](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/contacts-tab/contacts-tab.component.ts)
* Sustituir `contacts = input.required<WritableSignal<ContactPersonSignal[]>>()` por:
  ```typescript
  contacts = model.required<ContactPersonSignal[]>();
  ```
* En [subject-detail.component.html](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/subject-detail.component.html):
  ```html
  <app-contacts-tab [subjectId]="subjectId()!" [(contacts)]="subject().contacts" />
  ```

#### 2. [ContractRatesComponent](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/contracts-tab/contract-rates/contract-rates.component.ts)
* Sustituir la inyección de la entidad padre completa (`contract = input.required<ContractSignal>()`) por:
  ```typescript
  contractId = input<number | null>(null);
  rates = model<ContractRatePeriodSignal[]>([]);
  ```

#### 3. [SubjectDetailComponent](file:///d:/program/node/laborebox/src/app/pages/subjects/subject-detail/subject-detail.component.ts)
* Eliminar `const { contacts, ...patchData } = this.subject().toPatch()`.
* Al estar `contacts` excluido de `toPatch()` vía `_excludeFromPatch`, se usa directamente:
  ```typescript
  const patchData = this.subject().toPatch();
  ```
* Eliminar el método manual privado `snapshot(sig)`: al ser `persist()` recursivo, basta con invocar `this.subject().persist()`.

#### 4. [asset-form-modal.component.ts](file:///d:/program/node/laborebox/src/app/pages/assets/asset-form-modal/asset-form-modal.component.ts)
* Separar claramente los modelos:
  * Si está en modo alta: usa `CreateAssetRequestSignal` y envía `this.request.toDto()`.
  * Si está en modo edición: el formulario trabaja sobre `AssetSignal` y envía `this.asset.toPatch()`.

---

## 4. Orden de Ejecución Recomendado

```text
Paso 1: Core BaseSignal ────> Paso 2: Limpieza DTOs ────> Paso 3: Stores ────> Paso 4: Componentes UI
(base.dto.ts)                (asset, contract, ...)     (assets, tanks...)     (contacts-tab, modals...)
```

1. **Paso 1**: Refactorizar `BaseSignal` con `_readOnlyFields`, `_excludeFromPatch`, persistencia recursiva y arrays enriquecidos.
2. **Paso 2**: Simplificar los DTOs que tenían parches manuales (`asset.ts`, `contract.ts`, `user.ts`, `project.ts`, `campaign.ts`, `tank.ts`, `warehouse.ts`).
3. **Paso 3**: Estandarizar métodos `createX` y `updateX` en los Stores afectados.
4. **Paso 4**: Corregir componentes UI (`ContactsTabComponent`, `ContractRatesComponent`, `AssetFormModalComponent`).
5. **Paso 5**: Añadir los endpoints faltantes en `src/app/mockData/mock-registry.ts` para asegurar compatibilidad en entorno local de desarrollo.
