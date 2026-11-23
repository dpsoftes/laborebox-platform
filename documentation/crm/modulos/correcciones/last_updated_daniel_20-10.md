# Auditoría Técnica y Propuesta de Corrección: Commits de Daniel Villalta (15/10 - 20/10)

- **Fecha de análisis**: 21 de octubre de 2026
- **Rama origen**: `remotes/bluumi/feature/sujetosPantallaPrincipal`
- **Commits auditados**:
  - `3f9b752` (15/10/2026): *sujetos cambio a tabla con modal*
  - `fa1b1b6` (20/10/2026): *cambios requeridos en la pantalla de sujetos*
- **Archivo de destino**: `documentation/correcciones/last_updated_daniel_20-10.md`

---

## 1. Resumen Ejecutivo

Los cambios introducidos en los commits del 15 y 20 de octubre abordan la gestión de personas de contacto en Sujetos y la administración de tarifas en Contratos. Aunque resuelven requerimientos funcionales y desacoplan visualmente secciones pesadas en componentes dedicados, **introducen importantes desviaciones arquitectónicas y antipatrones respecto a las directrices de Angular 21, DTOs reactivos (`BaseSignal`), `ngrx/signals` y el entorno de mocks**.

A continuación se detallan de forma exhaustiva los antipatrones detectados, el código involucrado, el impacto técnico y la propuesta concreta de refactorización para cada uno.

---

## 2. Antipatrón 1: Paso de `WritableSignal` en `@Input` (`input.required<WritableSignal<T>>`)

### 2.1 Ubicación y Código Actual
- **Archivo**: `src/app/pages/subjects/subject-detail/contacts-tab/contacts-tab.component.ts`

```typescript
// Código actual en contacts-tab.component.ts:
@Component({ ... })
export class ContactsTabComponent {
  subjectId = input.required<number>();
  // ANTIPATRÓN: Se inyecta una señal mutable como input
  contacts = input.required<WritableSignal<ContactPersonSignal[]>>();

  // Para leer hay que invocar dos veces: this.contacts()()
  rows = computed<ContactRow[]>(() =>
    this.contacts()().map((c, i) => Object.assign(c.toDto(), { _index: i }))
  );

  async onSave(): Promise<void> {
    ...
    // Mutación directa de la señal del padre desde el hijo:
    this.contacts().set(saved.map(c => new ContactPersonSignal(c)));
  }

  onCreate(): void {
    ...
    this.contacts().update(list => [...list, new ContactPersonSignal(result)]);
  }

  onEdit(row: ContactRow): void {
    ...
    this.contacts().update(list =>
      list.map((c, i) => (i === row._index ? new ContactPersonSignal(result) : c))
    );
  }

  onDelete(row: ContactRow): void {
    ...
    this.contacts().update(list => list.filter((_, i) => i !== row._index));
  }
}
```

### 2.2 Por qué es un antipatrón
1. **Ruptura del flujo unidireccional de datos**: En Angular, los inputs representan datos descendentes (*data down*). Pasar una referencia mutable (`WritableSignal`) permite que el componente hijo mute el estado interno del componente padre a sus espaldas, sin emitir eventos ni dejar rastro en el árbol de componentes.
2. **Sintaxis forzada y confusa**: Obliga a utilizar una doble llamada `this.contacts()()` para desempaquetar el valor (`this.contacts()` obtiene la señal, y `()` obtiene el array).
3. **Imposibilidad de usar ChangeDetection OnPush de forma predecible**: El padre no es notificado de cambios estructurales por vía formal de Angular.
4. **Acoplamiento innecesario**: El componente hijo ya no es reutilizable con una simple lista de contactos; exige que el consumidor cree y mantenga una `WritableSignal` exactamente con la misma firma.

### 2.3 Propuesta de Corrección
Utilizar el modelo canónico de Angular 21: **`model()`** (si se desea two-way binding reactivo formal) o **`input()` + `output()`**. Dado que `ContactsTabComponent` ya gestiona su propia persistencia mediante `updateSubjectContacts()`, lo más limpio y desacoplado es que reciba los datos como `input<ContactPersonSignal[]>` y emita los cambios o actualice vía `model()`:

```typescript
// PROPUESTA CORREGIDA (contacts-tab.component.ts):
@Component({ ... })
export class ContactsTabComponent {
  subjectId = input.required<number>();
  // Two-way signal model nativo de Angular
  contacts = model.required<ContactPersonSignal[]>();

  // Lectura directa y limpia con una sola invocación
  rows = computed<ContactRow[]>(() =>
    this.contacts().map((c, i) => Object.assign(c.toDto(), { _index: i }))
  );

  async onSave(): Promise<void> {
    this.isSaving.set(true);
    try {
      const saved = await this.subjectsStore.updateSubjectContacts(
        this.subjectId(),
        this.contacts().map(c => c.toDto())
      );
      if (!saved) {
        this.popoverService.showError(this.lang.translate('APP.ERROR_GENERIC'));
        return;
      }
      // Actualización limpia a través de la API de model()
      this.contacts.set(saved.map(c => new ContactPersonSignal(c)));
      this.popoverService.showSuccess(this.lang.translate('SUBJECTS.DETAIL.CONTACTS_SAVE_SUCCESS'));
    } finally {
      this.isSaving.set(false);
    }
  }

  onCreate(): void {
    const ref = this.dialogService.open(ContactFormModalComponent, { contact: null });
    ref.onClose$.subscribe((result: ContactPerson | null) => {
      if (!result) return;
      this.contacts.update(list => [...list, new ContactPersonSignal(result)]);
    });
  }
}
```

En la plantilla del padre (`subject-detail.component.html`):
```html
<!-- Binding two-way formal con signals: [(contacts)]="subject().contacts" -->
<app-contacts-tab 
  [subjectId]="subjectId()!" 
  [(contacts)]="subject().contacts" 
/>
```

---

## 3. Antipatrón 2: Inyección y Mutación de EntitySignal en Subcomponente (`ContractRatesComponent`)

### 3.1 Ubicación y Código Actual
- **Archivo**: `src/app/pages/subjects/subject-detail/contracts-tab/contract-rates/contract-rates.component.ts`

```typescript
// Código actual:
export class ContractRatesComponent {
  // Recibe la entidad completa del contrato
  contract = input.required<ContractSignal>();

  async saveRate(): Promise<void> {
    ...
    if (!this.isPersisted()) {
      // Modifica la señal interna de la entidad padre directamente:
      this.contract().rates.update(list => ...);
      return;
    }
    ...
  }

  private async refreshRates(): Promise<void> {
    const rates = await this.store.loadContractRates(this.contract().id());
    if (rates) {
      // Reemplaza la señal interna del contrato:
      this.contract().rates.set(rates.map(r => new ContractRatePeriodSignal(r)));
    }
  }
}
```

### 3.2 Por qué es un antipatrón
1. **Acoplamiento de entidad**: `ContractRatesComponent` solo necesita el identificador del contrato (`contractId`) y la lista de tarifas para trabajar. Exigir la instancia completa de `ContractSignal` acopla fuertemente el componente a la implementación interna de contratos.
2. **Mutación cruzada**: El subcomponente muta `contract().rates` en memoria cuando no está persistido, pero llama a endpoints de backend `/contracts/{id}/rates` cuando sí lo está, manteniendo una lógica dual asimétrica.

### 3.3 Propuesta de Corrección
Pasar únicamente los datos requeridos (`contractId: input.required<number>()` y `rates = model<ContractRatePeriodSignal[]>([])`). El componente de tarifas debe operar como un sub-módulo autónomo:

```typescript
// PROPUESTA CORREGIDA (contract-rates.component.ts):
export class ContractRatesComponent {
  contractId = input<number | null>(null);
  rates = model<ContractRatePeriodSignal[]>([]);

  isPersisted = computed(() => (this.contractId() ?? 0) > 0);

  async saveRate(): Promise<void> {
    const form = this.rateForm();
    if (form && !form.validate()) return;

    if (!this.isPersisted()) {
      const newRate = new ContractRatePeriodSignal(this.draft().toDto());
      const idx = this.editingIndex();
      this.rates.update(list =>
        idx === null ? [...list, newRate] : list.map((r, i) => (i === idx ? newRate : r))
      );
      this.cancelEdit();
      return;
    }

    const cid = this.contractId()!;
    // Lógica contra el store...
  }
}
```

---

## 4. Antipatrón 3: Bypass Manual de `toPatch()` y Pérdida de Snapshot en `SubjectDetailComponent`

### 4.1 Ubicación y Código Actual
- **Archivo**: `src/app/pages/subjects/subject-detail/subject-detail.component.ts`
- **Archivo**: `src/app/dtos/subjects/subject.ts`

```typescript
// Código actual en subject-detail.component.ts:
async onSaveBasic() {
  ...
  if (this.isEdit()) {
    // ANTIPATRÓN: Destructuración manual para saltarse el dirty checking del DTO
    const { contacts, ...patchData } = this.subject().toPatch();
    const success =
      Object.keys(patchData).length > 0
        ? await this.store.updateSubject(this.subjectId()!, patchData)
        : true;
    ...
    this.snapshot(this.subject());
    ...
  }
}
```

Y en `subject.ts`:
```typescript
// Código actual en SubjectSignal (subject.ts):
override toPatch(): Partial<Subject> {
  const patch = super.toPatch() as any;

  // Calcula diferencias con originalData para contacts:
  const currentContacts = this.contacts().map(c => c.toDto());
  const originalContacts = (this.originalData as Subject | undefined)?.contacts ?? [];
  const contactsChanged = JSON.stringify(currentContacts) !== JSON.stringify(originalContacts);

  if (contactsChanged) {
    patch.contacts = currentContacts;
  } else {
    delete patch.contacts;
  }

  return patch;
}
```

### 4.2 Por qué es un antipatrón
1. **Contradicción conceptual**: `SubjectSignal.toPatch()` implementa explícitamente dirty checking manual para `contacts` (líneas 151-160 de `subject.ts`). Sin embargo, en el componente de consumo, Daniel añade `{ contacts, ...patchData }` para suprimirlo deliberadamente porque decidió crear un botón "Guardar" independiente en la pestaña de contactos.
2. **Pérdida de coherencia en el snapshot**: En `ContactsTabComponent.onSave()`, tras guardar los contactos mediante `updateSubjectContacts()`, **no se llama a `persist()`** sobre el árbol del sujeto. Si el usuario modifica un contacto, pulsa "Guardar" en la pestaña de contactos, y luego vuelve a "Información básica" y guarda, el snapshot queda en un estado inconsistente.
3. **Fragilidad**: Si mañana se añade otra propiedad o pestaña que decida guardarse aparte, el componente se llenará de exclusiones manuales (`const { foo, bar, ...rest } = toPatch()`).

### 4.3 Propuesta de Corrección
Definir claramente el contrato del DTO:
- Si los contactos se persisten **exclusivamente** desde su pestaña mediante el método específico del store, `SubjectSignal.toPatch()` **no debe incluirlos** en el payload de actualización general del sujeto, eliminando el código duplicado y la destructuración en el componente:

```typescript
// PROPUESTA CORREGIDA (subject.ts):
override toPatch(): Partial<Subject> {
  const patch = super.toPatch();
  // contacts se gestionan como sub-recurso independiente; no viajan en el patch de datos generales
  delete (patch as any).contacts;
  return patch;
}
```

Y en `subject-detail.component.ts`:
```typescript
// PROPUESTA CORREGIDA (subject-detail.component.ts):
async onSaveBasic() {
  if (this.isEdit()) {
    const patchData = this.subject().toPatch();
    const success = Object.keys(patchData).length > 0
      ? await this.store.updateSubject(this.subjectId()!, patchData)
      : true;

    if (!success) {
      this.popoverService.showError(this.lang.translate('APP.ERROR_GENERIC'));
      return;
    }
    this.snapshot(this.subject());
    this.popoverService.showSuccess(this.lang.translate('SUBJECTS.DETAIL.SAVE_SUCCESS'));
  }
}
```

---

## 5. Antipatrón 4: Mutilación de DTO en `ContractSignal.toPatch()` (`delete patch.rates`)

### 5.1 Ubicación y Código Actual
- **Archivo**: `src/app/dtos/contracts/contract.ts`

```typescript
// Código actual:
override toPatch(): Partial<Contract> {
  const patch = super.toPatch();
  // En un contrato existente las tarifas se guardan una a una con /contracts/{id}/rates, y
  // BaseSignal.toPatch() las reduciría además a una lista de ids.
  delete patch.rates;

  const currentSchedule = [ ... ];
  ...
  return patch;
}
```

### 5.2 Por qué es un antipatrón
`BaseSignal.toPatch()` asume que cualquier array de entidades es una lista de relaciones M:N y lo reduce a un array de enteros `[id1, id2]`. Para evitar que viaje `rates: [1, 2]` al endpoint de contratos (que no lo soporta), se muta el objeto con `delete patch.rates`.

Este es un síntoma de que el framework base (`BaseSignal`) carece de metadatos para declarar **relaciones hijas / sub-recursos excluidos de patch**.

### 5.3 Propuesta de Corrección
En `src/app/dtos/core/base.dto.ts`, añadir soporte en `_mappings` o una lista `_excludeFromPatch`:
```typescript
// En ContractSignal:
protected override get _excludeFromPatch(): string[] {
  return ['rates'];
}
```
Esto permite que `BaseSignal.toPatch()` ignore automáticamente las propiedades declaradas como sub-recursos sin necesidad de parches manuales imperativos en cada clase hija.

---

## 6. Antipatrón 5: Degradación de `ContractsStore` a Cliente HTTP Pasivo

### 6.1 Ubicación y Código Actual
- **Archivo**: `src/app/core/store/contracts.store.ts`

```typescript
// Código actual:
const loadContractRates = async (contractId: number): Promise<ContractRatePeriod[] | null> => {
  try {
    const url = buildUrl(EndPoints.contractDetail, { id: contractId });
    const data = await api.get<Contract>({ url, queryParams: { withRates: true } }, Contract);
    return data?.rates ?? []; // RETORNA DIRECTAMENTE SIN ACTUALIZAR EL STORE
  } catch (error) {
    console.error('Error loading contract rates:', error);
    return null;
  }
};
```

### 6.2 Por qué es un antipatrón
1. **Violación del principio de Single Source of Truth**: En `ngrx/signals`, el Store debe almacenar el estado de la aplicación. Un método que simplemente envuelve una llamada HTTP y devuelve una promesa convierte al Store en un servicio Angular tradicional, perdiendo la reactividad y la capacidad de inspección en Redux DevTools (`withDevtools`).
2. **Estado huérfano**: El componente `ContractRatesComponent` tiene que encargarse de almacenar las tarifas en un signal local y refrescarlas manualmente cada vez.

### 6.3 Propuesta de Corrección
Incorporar las tarifas activas en el estado del store (`ratesList: ContractRatePeriod[]`) y sincronizarlas mediante `patchState`:

```typescript
// PROPUESTA CORREGIDA (contracts.store.ts):
interface ContractsState {
  contractsList: Contract[];
  totalContracts: number;
  selectedContract: Contract | null;
  // Estado reactivo centralizado para tarifas:
  currentContractRates: ContractRatePeriod[];
  isLoadingRates: boolean;
  ...
}

export const ContractsStore = signalStore(
  { providedIn: 'root' },
  withState<ContractsState>({
    ...initialState,
    currentContractRates: [],
    isLoadingRates: false,
  }),
  withMethods((store, api = inject(ApiService)) => ({
    async loadContractRates(contractId: number): Promise<void> {
      patchState(store, { isLoadingRates: true });
      try {
        const url = buildUrl(EndPoints.contractDetail, { id: contractId });
        const data = await api.get<Contract>({ url, queryParams: { withRates: true } }, Contract);
        patchState(store, { currentContractRates: data?.rates ?? [] });
      } catch (error) {
        console.error('Error loading contract rates:', error);
        patchState(store, { currentContractRates: [] });
      } finally {
        patchState(store, { isLoadingRates: false });
      }
    },
    ...
  }))
);
```

---

## 7. Antipatrón 6: Omisión de Handlers en `mockData` (`mock-registry.ts`)

### 7.1 Ubicación y Diagnóstico
- **Archivo**: `src/app/mockData/mock-registry.ts`
- **Situación**:
  - En el commit `cd99766` (Depósitos), Daniel registró exhaustivamente los endpoints en `MOCK_DATA_REGISTRY` (`projectTanksList`, `projectTanks`, `tankDetail`).
  - Sin embargo, en el commit `fa1b1b6`:
    - `EndPoints.contractRates` (`/contracts/{contractId}/rates`) **no existe** en `mock-registry.ts`.
    - No hay soporte mock para peticiones `POST`, `PUT` o `DELETE` de tarifas de contratos.
    - El `PATCH` de `updateSubjectContacts` no actualiza `contacts` en `mockSubjects`.

### 7.2 Impacto
Cualquier desarrollador que inicie la aplicación en modo desarrollo local con mocks (`api-and-mocking.md`) experimentará errores HTTP 404 o peticiones bloqueadas al interactuar con la gestión de tarifas o guardado de contactos.

### 7.3 Propuesta de Corrección
Registrar los handlers en `src/app/mockData/mock-registry.ts`:

```typescript
// Registrar en mock-registry.ts:
[EndPoints.contractRates]: ({ routeParams, method, body }) => {
  const contractId = Number(routeParams?.['contractId']);
  const contract = mockContracts.find(c => c.id === contractId);
  if (!contract) return null;

  if (method === 'POST') {
    const newId = Date.now();
    const newRate = { ...body, id: newId, contract_id: contractId };
    contract.rates = [...(contract.rates ?? []), newRate];
    return { id: newId };
  }
  return contract.rates ?? [];
},
```

---

## 8. Tabla Resumen de Acciones Correctivas

| # | Antipatrón | Archivo Principal | Acción Requerida | Prioridad |
|---|---|---|---|---|
| 1 | `input.required<WritableSignal>` | `contacts-tab.component.ts` | Migrar a `model.required<ContactPersonSignal[]>()`. | **ALTA** |
| 2 | Inyección de `ContractSignal` | `contract-rates.component.ts` | Inyectar `contractId` y `rates` desacoplados. | **MEDIA** |
| 3 | Bypass manual de `toPatch()` | `subject-detail.component.ts` | Centralizar exclusión en el DTO `SubjectSignal`. | **MEDIA** |
| 4 | Mutilación `delete patch.rates` | `contract.ts` | Añadir lista de exclusión formal en `BaseSignal`. | **MEDIA** |
| 5 | Store como cliente HTTP | `contracts.store.ts` | Incorporar `currentContractRates` en el estado del store. | **ALTA** |
| 6 | Ausencia de Mocks | `mock-registry.ts` | Implementar handlers para `contractRates` y `contacts`. | **ALTA** |
