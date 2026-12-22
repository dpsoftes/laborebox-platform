# C-07. Valoración PMP, mermas y almacén en tratamientos

## 1. Regla vigente (SSoT)
- Todos los consumos de stock (incluidos fitosanitarios) se valoran siempre por **PMP (Precio Medio Ponderado)**, descartando FIFO y FEFO.
- Las regularizaciones por **caducidad, deterioro o robo** salen valoradas a PMP contra una **partida genérica de pérdida, deterioro o robo**, **sin alterar el PMP** del stock restante.
- En proyectos con varios almacenes o depósitos, las pantallas de aplicación de tratamientos (fitosanitarios/sulfatos) deben indicar el **almacén/depósito de origen** para descontar stock y aplicar el PMP correcto.
- **Pendiente (bloque aparte Técnico/Recetas/Tratamientos):** definir quién y en qué paso selecciona el almacén/depósito de origen en tratamientos y abono de riego.

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Consumo de fitosanitario en tratamiento | Salida de stock valorada al PMP del almacén de origen. | Si el albarán de compra del producto no tiene precio en CRM, se bloquea el cierre analítico (`[C-08]`). |
| Producto caducado, deteriorado o robado | Salida a PMP hacia partida genérica; el PMP del resto del almacén no cambia. | La partida genérica se reparte en cierre de periodo (`[C-02]`). |

## 3. Correcciones durante la reunión
- `[00:58:31 – 01:00:33]` Se detecta la ausencia de selector de almacén/depósito en las pantallas de tratamientos cuando hay múltiples almacenes.
- `[01:05:11 – 01:09:41]` Se descartan FIFO/FEFO en favor de **PMP** y se define la salida de mermas sin alterar el PMP restante.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-02]`, `[C-08]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L1777–1849 (`58:31 – 1:00:33`), L1881–2113 (`1:01:32 – 1:09:41`).
