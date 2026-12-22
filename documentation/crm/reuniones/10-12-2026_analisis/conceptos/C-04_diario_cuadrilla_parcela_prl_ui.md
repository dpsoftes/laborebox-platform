# C-04. Diario de cuadrilla: parcela, PRL y limpieza UI

## 1. Regla vigente (SSoT)
- El cierre diario de cuadrilla se estructura por **parcela (centro de coste)** con una **tarea global por defecto**, pero **modificable individualmente** para trabajadores concretos dentro de la misma cuadrilla.
- Si una cuadrilla trabaja en varias parcelas el mismo día, el flujo debe soportar de forma ágil el cambio/reparto de parcela (botón **Añadir parcela** copiando la cuadrilla para repartir horas, o detección de horas diferenciales pendientes).
- **Normativa PRL:** queda estrictamente prohibido que tareas de cuadrilla o ETT incluyan vehículos o aperos; solo requieren **parcela y horas**.
- **Limpieza de UI:** renombrar *olivos* a **árboles/plantas** (o hectáreas en superintensivo) como dato meramente estadístico sin impacto económico; retirar *lápiz de edición de trabajadores fijos*, *n.º de remolques* (redundante con Tarea 104) y *n.º de camiones*.

## 2. Situaciones y casuísticas
| Situación / Escenario | Regla aplicada | Excepción / Edge case |
| :--- | :--- | :--- |
| Cuadrilla cambia de parcela en la jornada | Se abre/añade nueva parcela para repartir las horas del grupo por centro de coste. | Mecanismo exacto UX (copia con botón vs. detección de diferencial) queda abierto a implementación limpia. |
| Trabajador de cuadrilla hace labor distinta | Se sobreescribe su tarea individual respecto a la tarea global de la cuadrilla. | Siempre dentro de tareas sin vehículo ni apero (PRL). |
| Conteo de árboles/plantas | Se guarda solo a efectos estadísticos y de trazabilidad. | No genera cálculo económico en el cierre. |

## 3. Correcciones durante la reunión
- `[01:34:38 – 01:45:00]` Se depura el diseño previo de la pantalla de cuadrilla eliminando vehículos/aperos (PRL), edición de fijos, *remolques*, *camiones* y generalizando *olivos* a *árboles/plantas*.

## 4. Trazabilidad y cruces
- **Relacionados:** `[C-03]`, `[C-05]`, `[C-10]`, `[C-11]`
- **Líneas en transcripción literal (`../Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md`):** L2933–3077 (`1:37:48 – 1:42:57`).
