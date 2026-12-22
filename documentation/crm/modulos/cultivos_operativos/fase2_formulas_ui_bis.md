# Fase 2 bis — Adelgazamiento de Code-Behind hacia `CalculationFormulasStore`

Refactorización puntual de Fase 2 para cumplir al 100% la directiva **§2.8 (Code-behind mínimo / *Thin Components, Fat Store*)** de [`index.md`](index.md#2-est%C3%A1ndares-obligatorios-de-calidad-arquitectura-y-enlaces-todas-las-fases), moviendo la lógica de dominio, validaciones, armado de payloads, recarga automática y valores por defecto desde los dos contenedores UI hacia [`CalculationFormulasStore`](../../../../laborebox-crm/src/app/core/store/calculation-formulas.store.ts).

> **Alcance acotado:** Solo se modifican 3 archivos `.ts`. No se tocan plantillas `.html`, estilos `.css`, ni ninguno de los 3 subcomponentes presentacionales (`formula-step-editor`, `formula-token-palette`, `formula-simulator`).

---

## 1. Archivos a Modificar (3 archivos `.ts`)

| Archivo en `laborebox-crm/` | Qué cambia |
| :--- | :--- |
| `src/app/core/store/calculation-formulas.store.ts` | Asume `lastLoadEvent` + `reloadFormulas()`, `buildStepsPayload`, `validateFormulaSteps`, `saveFormulaFromSignal`, `simulateFromSignal` y `mergeDefaultSampleValues` |
| `src/app/pages/operational-crops/formulas/formulas-list/formulas-list.component.ts` | Elimina `lastLoadEvent` y `reload()`; delega mutaciones directamente al Store |
| `src/app/pages/operational-crops/formulas/formula-builder-modal/formula-builder-modal.component.ts` | Elimina `buildStepsPayload()`, `validateSteps()`, `seedSampleValues()`, `ensureSampleKey()` y el armado manual de `CreateRequest`/`PatchRequest` |

---

## 2. Cambios Exactos en `CalculationFormulasStore` (`calculation-formulas.store.ts`)

1. **Recarga automática de tabla (`lastLoadEvent`):**
   - Mantener `let lastLoadEvent: LoadDataEvent | null = null;` dentro de `withMethods(...)`.
   - En `loadFormulas(event: LoadDataEvent)`: guardar `lastLoadEvent = event;`.
   - Añadir helper privado `reloadFormulas(): Promise<void>` que, si `lastLoadEvent` existe, ejecute `await loadFormulas(lastLoadEvent)`.
   - Invocar `await reloadFormulas()` automáticamente tras éxito en `createFormula`, `updateFormula` y `cloneFormula` *(como `toggleFormulaActive` delega en `updateFormula`, no recarga dos veces)*.

2. **Construcción de pasos y validación de dominio:**
   ```ts
   const buildStepsPayload = (
     formulaSignal: CalculationFormulaSignal
   ): CalculationFormulaStepPayload[] =>
     formulaSignal.steps().map((stepSig, index) => ({
       step_order: index + 1,
       result_key: stepSig.result_key().trim(),
       label: stepSig.label().trim(),
       scope: stepSig.scope(),
       output_role: stepSig.output_role(),
       expression_tokens: [...stepSig.expression_tokens()],
     }));

   const validateFormulaSteps = (steps: CalculationFormulaStepPayload[]): string | null => {
     if (steps.length === 0) return 'CALCULATION_FORMULAS.MODAL.VALIDATION_EMPTY_STEPS';
     const seenKeys = new Set<string>();
     for (const step of steps) {
       if (!step.result_key || step.expression_tokens.length === 0) {
         return 'CALCULATION_FORMULAS.MODAL.VALIDATION_EMPTY_TOKENS';
       }
       if (seenKeys.has(step.result_key)) {
         return 'CALCULATION_FORMULAS.MODAL.VALIDATION_DUPLICATE_KEY';
       }
       for (const tok of step.expression_tokens) {
         if (tok.kind === 'step' && !seenKeys.has(tok.stepKey)) {
           return 'CALCULATION_FORMULAS.MODAL.VALIDATION_STEP_ORDER';
         }
       }
       seenKeys.add(step.result_key);
     }
     return null;
   };
   ```

3. **Guardado y simulación desde `EntitySignal`:**
   - **`saveFormulaFromSignal(formulaSignal: CalculationFormulaSignal, id: number | null)`** → `Promise<{ formula: CalculationFormula | null; validationErrorKey: string | null }>`:
     - Construye `stepsPayload = buildStepsPayload(formulaSignal)` y valida con `validateFormulaSteps(stepsPayload)`. Si hay error, devuelve `{ formula: null, validationErrorKey }`.
     - Si `id !== null`: arma `CalculationFormulaPatchRequest` usando `formulaSignal.toPatch()` + `steps: stepsPayload` y llama a `updateFormula(id, patch)`.
     - Si `id === null`: arma `CalculationFormulaCreateRequest` usando `formulaSignal.toDto()` + `steps: stepsPayload` y llama a `createFormula(createPayload)`.
     - Devuelve `{ formula: result, validationErrorKey: null }`.
   - **`simulateFromSignal(formulaSignal: CalculationFormulaSignal, sampleValues: Record<string, number>)`** → `Promise<{ ok: boolean; validationErrorKey: string | null }>`:
     - Valida con `buildStepsPayload` + `validateFormulaSteps`. Si falla, devuelve `{ ok: false, validationErrorKey }`.
     - Llama a `simulateFormula({ steps: stepsPayload, sample_values: sampleValues })` y devuelve `{ ok: true, validationErrorKey: null }`.

4. **Valores por defecto para simulación:**
   - **`getDefaultSampleValue(key: string): number`**: `kg_*` → `1000`, `*price*` → `3.5`, resto → `10`.
   - **`mergeDefaultSampleValues(fieldKeys: string[], current: Record<string, number>): Record<string, number>`**: devuelve un nuevo objeto añadiendo los defaults solo para las claves ausentes en `current`.

---

## 3. Adelgazamiento de `FormulasListComponent` (`formulas-list.component.ts`)

- **Eliminar:** `private lastLoadEvent: LoadDataEvent | null = null;` y `private reload(): void`.
- **Conservar únicamente:**
  - `onLoadData(event: LoadDataEvent)` → `void this.store.loadFormulas(event);`.
  - Apertura de `FormulaBuilderModalComponent` (sin recarga manual al cerrar, porque `saveFormulaFromSignal` ya recarga el Store).
  - `handleClone` / `handleToggleActive` (solo muestran el diálogo de confirmación y el popover de feedback; la recarga la hace el Store).
  - Configuraciones visuales (`ChipConfig`, `BooleanConfig`, `ActionConfig`, `stepsCountLabel`, `lastStepPreview`, `usageLabels`).

---

## 4. Adelgazamiento de `FormulaBuilderModalComponent` (`formula-builder-modal.component.ts`)

- **Eliminar:** `buildStepsPayload()`, `validateSteps()`, `seedSampleValues()`, `ensureSampleKey()`, e imports no usados (`CalculationFormulaCreateRequest`, `CalculationFormulaPatchRequest`, `CalculationFormulaStepPayload`).
- **Dejar solo orquestación visual y llamadas al Store:**
  - En `ngOnInit` (edición) y `onInsertToken`: actualizar `sampleValues` con `this.store.mergeDefaultSampleValues(this.referencedFieldKeys(), this.sampleValues())`.
  - En `onSimulate()`:
    ```ts
    const { validationErrorKey } = await this.store.simulateFromSignal(
      this.formulaSignal,
      this.sampleValues()
    );
    if (validationErrorKey) {
      this.popoverService.showError(this.lang.translate(validationErrorKey));
    }
    ```
  - En `onSave()`:
    ```ts
    const formValid = this.metaForm()?.validate() ?? true;
    if (!formValid) return;

    const { formula, validationErrorKey } = await this.store.saveFormulaFromSignal(
      this.formulaSignal,
      this.formulaId()
    );
    if (validationErrorKey) {
      this.popoverService.showError(this.lang.translate(validationErrorKey));
      return;
    }
    if (formula) {
      this.popoverService.showSuccess(this.lang.translate('CALCULATION_FORMULAS.MODAL.SAVE_SUCCESS'));
      this.dialogRef.close(formula);
    } else {
      this.popoverService.showError(this.lang.translate('APP.ERROR_GENERIC'));
    }
    ```

---

## 5. Criterios de Aceptación de Fase 2 bis

1. `FormulasListComponent` no mantiene `lastLoadEvent` ni `reload()`.
2. `FormulaBuilderModalComponent` no valida reglas de pasos, no arma `CreateRequest`/`PatchRequest` ni calcula valores por defecto de simulación.
3. Cero `any`, cero cambios en `.html`/`.css` ni en los 3 presentacionales.
4. `npm run build` en `laborebox-crm/` finaliza con exit code `0`.
