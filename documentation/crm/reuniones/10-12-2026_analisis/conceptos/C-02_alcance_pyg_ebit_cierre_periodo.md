# C-02. Alcance PyG, EBIT y cierre de periodo

## 1. Regla vigente (SSoT)
- La fase actual se acota exclusivamente a los **costes directos de producción** (margen bruto).
- Gastos generales/estructurales, impuestos (IBI, canon de riego, Impuesto de Sociedades por ente administrativo) y el PyG integral pasan a un **módulo independiente posterior**.
- Amortizaciones y seguros de maquinaria **quedan fuera del cierre diario** y se imputan en **cierre de periodo** mediante criterio analítico (horas de vida útil, horquilla mínima/máxima €/h y bolsa de reparación para maquinaria de producción; resto a amortización general), con anexo de conciliación frente a contabilidad general.
- En el PyG analítico, la línea que ya incluye amortizaciones debe denominarse **EBIT**, no EBITDA.
- **Pendiente (aplazado al módulo de cierre de periodo):** fórmula exacta de reparto de partidas genéricas, activos propios con `0` horas en el periodo y bloqueo de edición tras cierre de periodo.

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Uso diario de maquinaria propia | No se imputa amortización ni seguro en el parte diario para evitar distorsiones entre meses de poco o mucho uso. | Se consolida en el cierre de periodo según horas totales trabajadas. |
| Partidas genéricas (reparación común, gasoil no productivo, mermas) | Se acumulan en partida genérica analítica y se reparten en cierre de periodo. | Regla de reparto configurable pendiente de definir en el módulo de PyG. |
| Línea de resultado tras amortizaciones | Se etiqueta como **EBIT**. | Corrección explícita sobre el esquema que la nombraba EBITDA. |

## 3. Correcciones durante la reunión
- `[00:20:08 – 00:32:56]` Revisión del PyG analítico: se detecta que "EBITDA" es incorrecto si incluye amortizaciones → se corrige a **EBIT**.
- `[00:40:12 – 00:44:25]` Ante la complejidad de gastos generales, impuestos y entes administrativos → se acuerda acotar la entrega actual a **costes directos** y posponer el PyG integral a un módulo final independiente.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-06]`, `[C-07]`, `[C-12]`, `[C-13]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L345–409 (`9:25 – 11:29`), L1081 (`32:56`), L1249–1305 (`40:12 – 44:39`).
