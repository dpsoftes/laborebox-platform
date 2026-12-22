# C-06. Gasoil (maquinaria propia vs. externa)

## 1. Regla vigente (SSoT)
- El consumo de gasoil se vincula siempre a la **máquina**, con independencia de los operarios que la conduzcan durante el día.
- **Maquinaria propia:** criterio pragmático diario (~90 % de precisión, dado que el gasoil supone ~5 % del gasto): el repostaje del día se reparte entre las **actividades/horas realizadas por esa máquina ese día** (no por superficie de parcelas). Los consumos no productivos (p. ej. ir al mecánico) pasan a una **partida genérica repartible**.
- **Maquinaria de servicios externos:** el gasoil retirado del depósito propio **no** se reparte a parcelas; en la pantalla de *Servicios Externos Maquinaria* **sí se mantiene el campo de litros de gasoil** para registrarlo contra el **proveedor/máquina** y alimentar un proceso aparte en el CRM que controle cuántos litros ha consumido cada proveedor y cuántos ha devuelto/repuesto (control del plafón fiscal de gasoil agrícola).
- **Pendiente de aclarar:** confirmar si se retira el campo de combustible del **parte individual de operario de maquinaria propia** para registrar litros exclusivamente en *Depósitos (Repostar)* y evitar doble cómputo (no afecta a maquinaria externa en el cierre de cuadrilla).

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Dos operarios usan la misma máquina en el día | El consumo se imputa a la máquina y se reparte entre todas sus actividades productivas del día. | Si una actividad sincronizó y el repostaje sigue offline en otro móvil, el reparto queda incompleto hasta sincronizar. |
| Máquina externa reposta en depósito propio | Se anota contra proveedor/máquina para reposición/abono. | Exigencia fiscal por plafón de gasoil agrícola por sociedad y hectárea. |

## 3. Correcciones durante la reunión
- `[00:46:04 – 00:56:45]` Se descarta el reparto por superficie de parcela y el saldo exacto de tanque entre días, optando por reparto diario según actividades/horas de la máquina.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-02]`, `[C-09]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L1329–1353 (`46:04 – 46:35`), L1769 (`56:45`), L3297–3309 (`1:47:57 – 1:48:28`).
