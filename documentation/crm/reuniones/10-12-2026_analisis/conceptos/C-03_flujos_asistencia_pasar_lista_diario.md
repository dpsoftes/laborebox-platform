# C-03. Flujos de asistencia ("Pasar lista" vs. Diario)

## 1. Regla vigente (SSoT)
- **Trabajadores fijos y fijos discontinuos:** **no** entran en el Diario de Cuadrilla ni pasan por *Pasar lista*; registran su jornada en su propia app (**Diario de Trabajador**) y el encargado valida sus partes en un flujo independiente.
- **Eventuales fuera de cuadrilla o personal sin app:** el encargado crea y valida directamente sus partes individuales en el **Diario de Trabajador**.
- **Pasar lista:** reservado exclusivamente para los integrantes de una **cuadrilla** (eventuales de cuadrilla y personal ETT), generando el borrador del Diario de Cuadrilla.
- **Vista CRM:** la pantalla actual de cierre económico (*Diario de Cuadrilla*) debe generalizarse (p. ej. **Diario**) para validar y convertir a euros tanto cuadrillas como partes individuales.

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Trabajador fijo / fijo discontinuo | Imputa en su app (*Diario de Trabajador*); asistencia acreditada por parte validado. | Si está offline al fin de jornada, el encargado no puede validar su parte hasta que sincronice. |
| Eventual dentro de cuadrilla / ETT | Pasa lista matinal con encargado (o encargado limitado en fincas grandes) y cierra en Diario de Cuadrilla. | Conductor de maquinaria externa pasa lista solo por control/PRL, sin imputar coste personal (`[C-09]`). |
| Eventual individual sin app | El encargado le crea y valida el parte en *Diario de Trabajador*. | En CRM entra en la misma vista unificada **Diario**. |

## 3. Correcciones durante la reunión
- `[01:13:56 – 01:30:54]` Se aclara la confusión inicial entre *Pasar lista* y partes individuales: *Pasar lista* es exclusivamente el borrador de cuadrillas; fijos y eventuales individuales operan por *Diario de Trabajador*, y el CRM debe unificar ambos en **Diario**.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-01]`, `[C-04]`, `[C-05]`, `[C-11]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L2181–2249 (`1:13:56 – 1:16:28`), L2429–2681 (`1:21:23 – 1:30:54`), L2733 (`1:32:18`).
