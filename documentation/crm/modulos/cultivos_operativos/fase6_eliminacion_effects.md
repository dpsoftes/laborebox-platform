# Fase 6 — Refactorización sin `effect()` (Angular 21 `linkedSignal` / `computed`)

Refactorización puntual para eliminar el 100% de las llamadas a `effect()` en `src/app/pages/operational-crops/`, cumpliendo estrictamente la regla de [`frontend-architecture.md`](../../../../laborebox-crm/.agents/rules/frontend-architecture.md) (*"Siempre intentar no usarlo, buscar alternativas según Angular 21"*).

> **Alcance acotado:** Solo se modifican los 4 componentes de `pages/operational-crops/` donde existe `effect()`. No se modifican Stores ni DTOs.

---

## 1. Inventario de `effect()` a Eliminar

| Archivo en `laborebox-crm/src/app/pages/operational-crops/` | Uso actual de `effect()` | Reemplazo Angular 21 |
| :--- | :--- | :--- |
| `formulas/formula-builder-modal/formula-simulator/formula-simulator.component.ts` | Sincroniza `signalCache` cuando cambia `sampleValues()` | `computed()` que construye el mapa `Record<string, WritableSignal<number>>` desde `fieldKeys()` y `sampleValues()` |
| `detail/tab-general/crop-general-tab.component.ts` | Ejecuta `cropSignal.copyFrom(crop)` + `persist()` al cambiar `crop()` | `ngOnChanges()` sobre instancia estable `readonly cropSignal = new AppCropSignal()` |
| `detail/tab-liquidation-formula/crop-liquidation-formula-tab.component.ts` | Sincroniza `selectedFormulaId` y llama a `loadSimpleFormulas` | `linkedSignal(() => this.crop().liquidation_formula_id)` + `ngOnInit()` |
| `detail/tab-varieties/crop-varieties-tab.component.ts` | Ejecuta `varietySignal.copyFrom(selected)` + `persist()` | `ngOnChanges()` + eventos explícitos sobre instancia estable `readonly varietySignal = new AppCropVarietySignal()` |

---

## 2. Especificación Exacta por Componente

### 2.1. `FormulaSimulatorComponent`
- **Eliminar:** `effect`, `untracked`, `signalCache` y el constructor.
- **Sustituir por:** instancias estables por clave usando `linkedSignal` dentro de un `computed()` que **solo depende de `fieldKeys()`** (nunca lee `sampleValues()` al construir el mapa, evitando recrear los `WritableSignal` al teclear):
  ```ts
  private readonly signalMap = new Map<string, WritableSignal<number>>();

  readonly sampleSignals = computed<Record<string, WritableSignal<number>>>(() => {
    const map: Record<string, WritableSignal<number>> = {};
    for (const key of this.fieldKeys()) {
      let sig = this.signalMap.get(key);
      if (!sig) {
        sig = linkedSignal<number>(() => this.sampleValues()[key] ?? 0);
        this.signalMap.set(key, sig);
      }
      map[key] = sig;
    }
    return map;
  });

  getSampleSignal(key: string): WritableSignal<number> {
    return this.sampleSignals()[key] ?? signal<number>(0);
  }
  ```
- De este modo, cada `<d-input [field]="...">` mantiene exactamente la misma referencia de `WritableSignal` en cada pulsación (sin pérdida de foco ni reseteo de hermanos), se sincroniza reactivamente con `sampleValues()[key]` mediante `linkedSignal`, y elimina por completo `effect()`.

### 2.2. `CropGeneralTabComponent`
- **Eliminar:** `effect`, `untracked` y el constructor.
- **Sustituir por:** `implements OnChanges` con `ngOnChanges()` hidratando la instancia estable `readonly cropSignal = new AppCropSignal();` (`copyFrom(this.crop())` + `persist()`), evitando `NG0600` (ya que `copyFrom` escribe en los `WritableSignal` internos de `BaseSignal`).

### 2.3. `CropLiquidationFormulaTabComponent`
- **Eliminar:** `effect`, `untracked` y el constructor.
- **Sustituir por:**
  ```ts
  readonly selectedFormulaId = linkedSignal<number>(() => this.crop().liquidation_formula_id);
  ```
- Implementar `OnInit` (`ngOnInit(): void`) ejecutando `void this.formulasStore.loadSimpleFormulas(FormulaTargetScope.LIQUIDATION, this.crop().id);`.

### 2.4. `CropVarietiesTabComponent`
- **Eliminar:** `effect`, `untracked` y el constructor.
- **Sustituir por:** `implements OnChanges` con `syncVarietySignal()` invocado desde `ngOnChanges()`, `onSelectVariety()` y `onActivateVariety()` sobre la instancia estable `readonly varietySignal = new AppCropVarietySignal();`.

---

## 3. Criterios de Aceptación de Fase 6

1. Búsqueda `\beffect\(` en `src/app/pages/operational-crops/` devuelve **0** coincidencias.
2. Cero `any`, `OnPush` y separación `.ts`/`.html`/`.css` intactos.
3. `npm run build` en `laborebox-crm/` finaliza con exit code `0`.
