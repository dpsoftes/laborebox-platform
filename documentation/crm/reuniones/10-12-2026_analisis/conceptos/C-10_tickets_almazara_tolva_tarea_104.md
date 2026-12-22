# C-10. Tickets de almazara, tolva exclusiva y Tarea 104

## 1. Regla vigente (SSoT)
- Cuando una maquinaria externa tarifa **por kilo**, el encargado en campo **nunca introduce kilos** (solo horas operativas); el coste real llega **en diferido** al entrar el **ticket de almazara**.
- Exige trazabilidad estricta mediante la regla operativa: **1 proveedor = 1 tolva exclusiva = 1 camión = 1 ticket** (sin mezclar proveedores en la misma tolva/ticket).
- Si un mismo proveedor opera con varias máquinas (2, 3 o 4) ese día bajo tarifa por kilo, el reparto económico se hace sobre el total de kilos del ticket del proveedor.
- **Pendiente de definir (emplazado a la sesión del 11-12-2026):** enlace funcional entre **Tickets de almazara, Tarea 104 (portes a tolva) y centros de coste** para poder cerrar el cálculo económico por kilo/unidad.

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Cierre diario en campo con máquina a `€/kg` | Encargado solo registra horas; no hay ticket todavía en ese momento. | El CRM liquida en diferido cuando llega el ticket de almazara. |
| Varios proveedores trabajando por kilo el mismo día | Cada proveedor debe verter en una tolva exclusiva para generar un ticket independiente. | Si es por hora (`€/h`), pueden compartir operativa sin problema. |

## 3. Correcciones durante la reunión
- `[02:30:29 – 02:39:56]` Paco inicialmente interpreta que estas máquinas por kilo son de transporte y pregunta dónde mete el encargado los kilos; José Ramón aclara que son máquinas de **derribo** (no transporte), que el encargado solo mete horas y que los kilos entran después por el ticket de almazara. Se descubre el hueco en el AF entre **Tickets** y **Tarea 104**.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-01]`, `[C-04]`, `[C-09]`, `[C-11]`, `[C-13]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L4653–4941 (`2:31:09 – 2:39:27`).
