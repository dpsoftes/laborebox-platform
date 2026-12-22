# Conclusiones y Reglas de Negocio — Diario de Cuadrillas y Costes Directos

**Fecha de reunión**: 10 de diciembre de 2026
**Fuente**: [Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md](<./Laborebox%20-%20L%C3%B3gica%20de%20negocio%20de%20diario%20de%20cuadrillas%20y%20PyG.md>)
**Resumen ejecutivo**: [resumen_diario_cuadrillas_y_pyg_10-12-2026.md](./resumen_diario_cuadrillas_y_pyg_10-12-2026.md)

---

## 1. Trabajadores fijos y módulo "Pasar lista" <small style="color: #6b7280;">[01:24:31 – 01:30:54]</small>

* Los trabajadores **fijos** (y **fijos discontinuos**) **no entran en el Diario de Cuadrilla** ni pasan por el módulo **Pasar lista**.
* Registran su jornada mediante su propia aplicación móvil (**Diario de Trabajador**) y el encargado valida sus partes por un flujo independiente.
* Su asistencia diaria queda acreditada por el propio parte validado, sin necesidad de pasar lista matinal.
* El módulo **Pasar lista** queda reservado exclusivamente para quienes integran una **cuadrilla** (generación del borrador que luego valida el encargado).

---

## 2. Partes individuales rellenados por el encargado <small style="color: #6b7280;">[01:14:48 – 01:28:38]</small>

* Los trabajadores **eventuales** que trabajan fuera de cuadrilla o el personal sin perfil tecnológico disponen de partes creados y validados directamente por el encargado en el **Diario de Trabajador**, fuera del flujo de cierre de cuadrilla.
* En el **CRM**, la pantalla de cierre económico (actualmente denominada *Diario de Cuadrilla*) debe generalizarse (p. ej., **Diario**) para validar y convertir a euros tanto cuadrillas como partes individuales de trabajadores fijos o eventuales.

---

## 3. Estructura del Diario de Cuadrilla (parcela y tareas) <small style="color: #6b7280;">[01:33:49 – 01:40:19]</small>

* El cierre diario de cuadrilla se realiza por **centro de coste (parcela)** con una tarea global seleccionada por defecto.
* **No todos los miembros tienen que tener la misma tarea**: la pantalla permite modificar la tarea de forma individual para trabajadores concretos dentro de la misma cuadrilla.
* Por normativa de Prevención de Riesgos Laborales (PRL), las tareas genéricas de cuadrilla/ETT **no pueden incluir vehículos ni aperos** (solo requieren parcela y horas).
* Si una cuadrilla cambia de parcela durante la jornada, se genera un nuevo diario/reparto de horas por parcela.

---

## 4. Maquinaria externa / alquiler, conductor externo y tarificación <small style="color: #6b7280;">[01:46:47 – 02:37:30]</small>

* El conductor aportado por el proveedor de maquinaria externa pasa lista físicamente (control de presencia/PRL), pero **sus horas personales no imputan coste**: el coste lo genera la maquinaria según la tarifa pactada para **proveedor + tarea**.
* La tarifa asociada a la tarea puede estar definida **por hora, por hectárea o por kilo** (cuando se tarifa por kilo no computan las horas sino los kilos del ticket de almazara, manteniendo separación estricta: 1 proveedor por tolva/ticket).
* En la pantalla de **Servicios Externos Maquinaria** falta incorporar la **tarea** asociada a la maquinaria; además, el vehículo debe seleccionarse desde un desplegable vinculado a los activos del proveedor (no texto libre).
* **Criterio cerrado**: al activo se le asigna un trabajador en el CRM y, en el cierre de cuadrilla (*Servicios Externos Maquinaria*), se asigna a esa máquina una tarea definida en el proveedor a nivel de proyecto con su tarifa. Queda pendiente únicamente el enlace con tickets de almazara para la liquidación por kilo.

---

## 5. Imputación de consumos de carburante (gasoil) <small style="color: #6b7280;">[00:45:38 – 00:56:45 · 01:47:59 – 01:48:58]</small>

* El consumo de gasoil se vincula a la **máquina**, con independencia de los operarios que la conduzcan durante el día.
* En maquinaria propia, el repostaje diario **no se reparte proporcionalmente a la superficie de las parcelas**, sino entre las **actividades/horas que haya realizado esa máquina ese día** (criterio pragmático diario ~90 % de precisión). Los consumos no productivos (p. ej., desplazamiento al mecánico) pasan a una partida genérica repartible.
* En maquinaria de **servicios externos**, el gasoil retirado del depósito propio no se reparte a parcelas: se registra contra el proveedor/máquina para su posterior **reposición o abono** (control del plafón fiscal de gasoil agrícola).

---

## 6. Valoración de stocks por PMP y bloqueos de cierre <small style="color: #6b7280;">[01:00:11 – 01:10:55]</small>

* En todos los consumos de stock (incluidos fitosanitarios) se utilizará siempre el **PMP (Precio Medio Ponderado)** para la imputación del coste, descartando FIFO y FEFO.
* Las regularizaciones por caducidad, deterioro o robo salen valoradas a PMP contra una **partida genérica de pérdida, deterioro o robo**, sin alterar el PMP del stock restante.
* El cierre analítico en el CRM queda **bloqueado** si un parte consume un producto cuyo albarán de compra aún no tiene precio introducido (sin PMP calculable) o si un trabajador dado de alta rápida en campo no tiene completados sus datos contractuales/coste en Personal.

---

## Resumen Operativo

| Área | Regla acordada | Estado / Pendiente |
| :--- | :--- | :--- |
| **Fijos y fijos discontinuos** | Sin *Pasar lista* ni Diario de Cuadrilla; usan Diario de Trabajador con validación del encargado | Cerrado |
| **Eventuales fuera de cuadrilla** | Parte creado y validado por el encargado en Diario de Trabajador; vista CRM unificada (**Diario**) | Cerrado |
| **Diario de cuadrilla** | Por parcela (centro de coste); tarea modificable por persona; prohibidos vehículos/aperos (PRL) | Cerrado |
| **Maquinaria externa** | Trabajador asignado al activo en CRM; en cierre de cuadrilla se asigna tarea del proveedor (proyecto + tarifa) | Cerrado (pendiente enlace con tickets) |
| **Carburante (gasoil)** | Reparto diario por actividades/horas de la máquina propia; servicios externos para reposición | Cerrado |
| **Stocks y validaciones** | Valoración siempre por **PMP**; mermas a partida genérica; bloqueo sin precio de albarán o alta rápida | Cerrado |

---

## Otras Conclusiones

1. **Doble nivel de cierre: operativo en app móvil vs. económico en CRM** <small style="color: #6b7280;">[00:05:31 – 00:06:57 · 01:15:56 – 01:16:58]</small>:
   * La app móvil nunca maneja importes ni euros, solo unidades físicas (horas, litros, kilos, hectáreas).
   * El cierre que hace el encargado en campo es un **cierre operativo parcial**; los apuntes de coste en analítica se generan únicamente al **validar y cerrar** el diario en el CRM.
2. **Alcance del cierre actual: solo costes directos de producción** <small style="color: #6b7280;">[00:26:38 – 00:44:25]</small>:
   * El cierre diario y la validación del CRM calculan exclusivamente el **coste directo de producción** (margen bruto).
   * Gastos generales/estructurales, impuestos (IBI, canon de riego, Impuesto de Sociedades por ente administrativo) y PyG integral pasan a un **módulo independiente posterior**.
   * En el PyG analítico, la línea que ya incluye amortizaciones debe denominarse **EBIT**, no EBITDA.
3. **Amortizaciones y seguros fuera del cierre diario (cierre de periodo + tolerancias)** <small style="color: #6b7280;">[00:09:07 – 00:20:06 · 00:23:39 – 00:25:36]</small>:
   * No se imputan amortizaciones ni seguros en el cierre diario de cuadrilla porque distorsionarían el coste en meses de poco uso.
   * Se imputan en **cierre de periodo** con criterio analítico (horas de vida útil + horquilla mínima/máxima €/h + bolsa de reparación para maquinaria de producción; resto a amortización general), generando un **anexo de conciliación** para las desviaciones frente a la contabilidad general.
4. **Partidas analíticas genéricas para costes no atribuibles directamente** <small style="color: #6b7280;">[00:23:20 · 01:07:38 – 01:10:55]</small>:
   * Utillaje/reparación común de maquinaria (bolsa repartida por horas máquina), gasoil de desplazamientos no productivos y mermas/caducidades de stock deben acumularse en **partidas genéricas** con regla de reparto configurable en el cierre de periodo (por horas, hectáreas, etc.).
5. **Necesidad de almacén/depósito de origen en consumos de tratamientos** <small style="color: #6b7280;">[00:56:45 – 01:00:11]</small>:
   * En proyectos con varios almacenes, las pantallas de aplicación de tratamientos (fitosanitarios/sulfatos) deben indicar de qué almacén sale el producto para descontar stock y aplicar el PMP correcto en el cierre.
6. **Cambio de parcela en la misma jornada dentro del cierre de cuadrilla** <small style="color: #6b7280;">[01:36:27 – 01:40:19]</small>:
   * Como el cierre de cuadrilla es por parcela, el flujo debe soportar de forma ágil que una cuadrilla trabaje en varias parcelas el mismo día (botón **Añadir parcela** / copiar cuadrilla y repartir horas, o detección automática de horas diferenciales pendientes).
7. **Limpieza de campos sin impacto económico en el cierre de cuadrilla** <small style="color: #6b7280;">[01:40:19 – 01:45:00]</small>:
   * El conteo de árboles (renombrar *olivos* a **árboles/plantas**, o hectáreas en superintensivo) es solo estadístico/trazabilidad, sin impacto económico directo.
   * Deben retirarse del diario de cuadrilla el *lápiz de edición* de trabajadores fijos, *número de remolques* (redundante con la tarea 104) y *número de camiones* (no aplicable por cuadrilla).
8. **Conciliación de ETT: un albarán por cuadrilla y personas heredadas de "Pasar lista"** <small style="color: #6b7280;">[01:45:03 – 01:46:47]</small>:
   * El número de personas ETT en el diario debe heredarse de *Pasar lista* (sin reintroducirlo manualmente) y cada proveedor ETT debe entregar **un albarán por cuadrilla** para poder cuadrar y cerrar el coste.
9. **Costes por kilo en diferido y regla de tolva exclusiva por proveedor (pendiente enlace con Tarea 104)** <small style="color: #6b7280;">[02:31:09 – 02:39:56]</small>:
   * Cuando una maquinaria externa cobra **por kilo**, el cierre diario de cuadrilla solo registra horas operativas; el coste real llega **en diferido** al entrar el ticket de almazara.
   * Exige la regla operativa **1 proveedor = 1 tolva = 1 camión = 1 ticket** (sin mezclar proveedores), y queda pendiente definir el enlace funcional entre **Tickets, Tarea 104 y centros de coste** para poder cerrar el cálculo económico.

---

## Decisiones de Alcance y Bloques Separados

* **Maquinaria externa / alquiler (cerrado):** al activo se le asigna un trabajador en el CRM y, en el cierre de cuadrilla (*Servicios Externos Maquinaria*), se asigna a esa máquina una tarea definida en el proveedor a nivel de proyecto con su tarifa.
* **Cierre de periodo (conclusión unificada):** siempre existirá un momento de cierre de periodo en el que entran las partidas que quedan fuera del cierre diario (amortizaciones, seguros, reparto de gastos generales y partidas genéricas). Sus reglas de detalle (fórmula exacta de reparto, activos propios con `0` horas en el periodo y bloqueo de edición tras el cierre) se abordarán en ese módulo posterior.
* **Bloque aparte — Técnico, Recetas y Aplicación de Tratamientos:** se tratará de forma independiente todo el procedimiento del técnico, la comparativa receta vs. aplicación real y la definición de quién selecciona el almacén/depósito de origen en tratamientos y abono de riego.

---

## Pendientes de Aclarar (Cierre de Cuadrillas y Costes Directos)

* **A. Enlace Tickets de Báscula ↔ Tarea 104 ↔ Centros de Coste y unidades de destajo:** definir cómo enlazan los tickets de almazara con la tarea 104 (portes a tolva) y los centros de coste para liquidar servicios facturados por `KG`, `UNIT` o `TREES`.
* **B. Coste del agua de riego:** confirmar si el volumen consumido (`m³/h × horas`) lleva una tarifa unitaria (`€/m³`) imputable a parcela o si agua y luz entran únicamente mediante facturas/apuntes manuales en el CRM.
* **C. Tareas improductivas sin parcela:** confirmar si labores sin parcela asignada (p. ej. limpieza de naves o talleres) se imputan a gastos generales del proyecto o se prorratean entre parcelas.
* **D. Evitar doble cómputo de combustible:** confirmar si se retira el campo de combustible del parte de trabajo para registrar litros exclusivamente en *Depósitos (Repostar)*.
* **E. Vehículo externo no registrado en catálogo:** definir el flujo cuando en campo entra una máquina externa que aún no existe en el catálogo de activos (alta rápida en campo y valoración posterior en CRM).
* **F. Trazabilidad ETT (nominal vs. agrupada):** alinear si el parte y la validación ETT se gestionan de forma nominal (heredados de *Pasar lista*) o agrupada por proveedor (`N.º personas × Horas`).

---

## Peligros y Dificultades Operativas por Desconexión (Modo Offline)

1. **El encargado no puede validar partes de trabajadores fijos que siguen offline:**
   * Los trabajadores fijos y fijos discontinuos registran su parte en su propio dispositivo. Si terminan la jornada sin cobertura, ese parte no existe todavía en el móvil del encargado, quien podrá cerrar sus cuadrillas locales pero no completar la validación de los fijos hasta que ambos dispositivos sincronicen.
2. **Descoordinación entre encargado limitado y encargado principal:**
   * En fincas grandes donde un encargado limitado pasa lista por la mañana y el encargado principal cierra al final del día, si el primero permanece sin cobertura, el encargado principal no verá el pase de lista ni las altas rápidas realizadas por la mañana hasta que ambos sincronicen.
3. **Falta de visibilidad en oficina sobre partes pendientes de sincronizar:**
   * Al entrar en el CRM para validar y cerrar el día, administración no tiene certeza de si han llegado todos los partes o si algún tractorista o encargado sigue sin cobertura con partes, repostajes o diarios pendientes. Si el CRM valida la jornada antes de tiempo, los envíos tardíos obligarán a reabrir el día o quedarán rechazados.
4. **Reparto diario de gasoil y consumos incompletos al cerrar:**
   * Dado que el gasoil se imputa a la máquina y pueden operarla o repostarla dos personas distintas en el mismo día, si la actividad de una ya sincronizó pero el repostaje de la otra sigue offline en su móvil, el cierre del día calculará un reparto incompleto o sin ese consumo.
5. **Imposibilidad de detectar duplicidades en el cierre de campo:**
   * Si un trabajador eventual participa en dos cuadrillas con dos encargados sin cobertura, o si un trabajador fijo registra su parte mientras el encargado lo incluye además en otro parte o cuadrilla, el conflicto no se detectará en campo y emergerá horas después al sincronizar.
6. **Falta de datos "precocinados" de oficina si el encargado salió sin cobertura:**
   * Si oficina da de alta una máquina externa, cambia un conductor o incorpora personal ETT cuando el encargado ya está en campo sin red, no podrá seleccionarlos para pasar lista ni cerrar la cuadrilla, viéndose obligado a usar alta rápida o posponer el cierre.
7. **Imposibilidad de contrastar portes a tolva (Tarea 104) en campo:**
   * El encargado de cuadrilla y el tractorista fijo que realiza portes a tolva operan en dispositivos independientes; sin cobertura, el encargado no puede contrastar los remolques o portes imputados antes de cerrar la jornada.
8. **Choque entre "cierre en el día" y la operativa offline (cierre en dos tiempos):**
   * En la práctica, el encargado no podrá cerrar el 100 % de la jornada en un único acto al salir de la finca: realizará un **cierre inmediato en campo** (sus diarios de cuadrilla y partes de eventuales propios) y una **validación diferida con cobertura** (partes de fijos, encargados limitados y resolución de incidencias/altas rápidas). En el CRM, el cierre definitivo deberá convivir con llegadas tardías (partes offline, precios de albarán y tickets de almazara).
