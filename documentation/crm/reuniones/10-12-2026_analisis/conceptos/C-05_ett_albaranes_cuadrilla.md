# C-05. ETT y albaranes por cuadrilla

## 1. Regla vigente (SSoT)
- El número de personas de ETT en el Diario de Cuadrilla **se hereda automáticamente de "Pasar lista"** (no debe reintroducirse manualmente).
- Cada proveedor ETT debe entregar **un albarán diferenciado por cada cuadrilla** para poder cuadrar y cerrar su coste en el CRM.
- **Imputación y generación interna de partes (aclaración posterior a la sesión del 10-12-2026):** en la pantalla ETT del cierre se indican **horas nominales por trabajador** y **número de trabajadores** (validado `<=` trabajadores de ese proveedor ETT que pasaron lista en esa cuadrilla), e internamente se crean partes de trabajo por cada trabajador hasta alcanzar esa cantidad.

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Cuadrilla con personal ETT | Las personas fichadas en *Pasar lista* aparecen en el diario de esa cuadrilla con su proveedor ETT. | Por normativa PRL tampoco pueden usar vehículos ni aperos (`[C-04]`). |
| Imputación de horas ETT en el cierre | Se introducen horas nominales por trabajador y n.º de trabajadores; el sistema genera partes individuales internos hasta cubrir la cantidad. | El n.º de trabajadores nunca puede superar al de operarios de ese proveedor ETT que pasaron lista en la cuadrilla. |
| Proveedor ETT en varias cuadrillas el mismo día | Debe emitir un albarán por cada cuadrilla para conciliar horas e importes en el CRM. | — |

## 3. Correcciones durante la reunión
- `[01:45:03 – 01:46:47]` Se corrige la redundancia de pedir manualmente el n.º de personas ETT en el diario al ya existir en *Pasar lista*.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-03]`, `[C-04]`, `[C-11]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L3209 (`1:45:46`).
