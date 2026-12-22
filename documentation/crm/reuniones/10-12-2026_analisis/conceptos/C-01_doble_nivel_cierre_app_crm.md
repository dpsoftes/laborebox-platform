# C-01. Doble nivel de cierre (App vs. CRM)

## 1. Regla vigente (SSoT)
- La app móvil opera **exclusivamente con unidades físicas** (horas, litros, kilos, hectáreas) y **nunca muestra ni calcula importes en euros**.
- El cierre que ejecuta el encargado en la app móvil es un **cierre operativo parcial**; la conversión a euros y los apuntes de coste directo en analítica se generan únicamente al **validar y cerrar** la jornada en el CRM.

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Cierre diario desde app móvil | Registra asistencia, tareas, parcelas, horas y consumos físicos. | Si hay trabajador de alta rápida sin contrato en oficina, la app permite el cierre operativo parcial y el CRM bloquea el cierre económico (`[C-08]`). |
| Validación económica en CRM | Aplica costes contractuales de personal, tarifas de proveedor/ETT y PMP de stock sobre cada centro de coste. | Si la tarifa de maquinaria externa es por kilo, el coste económico llega en diferido al entrar el ticket de almazara (`[C-10]`). |

## 3. Correcciones durante la reunión
- Sin correcciones durante la sesión; criterio ratificado desde el inicio `[00:05:23 – 00:05:35]` y reforzado al revisar el cierre del encargado `[01:15:02 – 01:16:28]`.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-03]`, `[C-08]`, `[C-10]`, `[C-11]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L149–173 (`5:23 – 5:35`), L2193–2249 (`1:15:02 – 1:16:28`).
