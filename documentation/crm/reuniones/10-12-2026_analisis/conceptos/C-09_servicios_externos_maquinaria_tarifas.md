# C-09. Servicios externos de maquinaria y tarifas

## 1. Regla vigente (SSoT)
- El conductor aportado por el proveedor de maquinaria externa pasa lista físicamente por control/PRL, pero **sus horas personales no imputan coste**: el coste lo genera la maquinaria según tarifa de **Proveedor + Tarea** a nivel de proyecto (`€/hora`, `€/hectárea` o `€/kilo`), distinguiéndolo del alquiler puro (donde la tarifa puede ir por máquina/activo).
- En la pantalla de *Servicios Externos Maquinaria* debe seleccionarse: **Proveedor → Vehículo (desplegable de activos del proveedor, nunca texto libre) → Tarea (del proveedor) → Horas operativas** + **litros de gasoil** retirados del depósito propio (para control posterior de reposición por proveedor en el CRM, `[C-06]`).
- **Alta obligatoria previa en oficina:** no existe alta rápida de vehículo externo en campo; si un activo no aparece en el desplegable, el encargado debe avisar o esperar a que oficina lo dé de alta en los activos del proveedor.
- La configuración viene **predefinida desde oficina** (`Proveedor + Tarea + Tarifa + Máquina + Persona` asignada al activo en CRM) y, **en principio, una misma máquina externa realiza una única tarea específica** (no varias tareas distintas).
- **Pendiente de cerrar:** tipificación técnica exacta del conductor externo en Sujetos/Activos (hoy solo existen *Fijo, Eventual y ETT*).

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Maquinaria de servicio externo con conductor | El coste se imputa por **Proveedor + Tarea**; las horas del conductor no generan doble coste. | Si en oficina cambia el conductor, debe evitarse que quede un operario colgado con pase de lista sin parte. |
| Tarifa por hora o por hectárea | El encargado registra horas; CRM multiplica por tarifa `€/h` o aplica `€/ha`. | — |
| Tarifa por kilo (`buggy`, `cajón`, derribo) | El encargado registra solo horas operativas; el coste se liquida por kilo con el ticket (`[C-10]`). | — |

## 3. Correcciones durante la reunión
- `[01:46:47 – 01:47:54]` Se corrige el orden y tipo de control en pantalla: proveedor primero y selector de activos del proveedor (no texto libre).
- `[02:21:06 – 02:26:53]` Paco propone poner precio en el activo para evitar muchas tareas; José Ramón aclara que en servicios de maquinaria el precio es por **Proveedor + Tarea** (alquiler puro sí puede ir por máquina) y que "en principio no" hace varias tareas una misma máquina.
- `[02:27:57 – 02:29:27]` Se detecta que falta el selector de **tarea** en la pantalla *Servicios Externos Maquinaria*.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-06]`, `[C-10]`, `[C-11]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L3301 (`1:47:59`), L4497–4593 (`2:26:21 – 2:29:27`).
