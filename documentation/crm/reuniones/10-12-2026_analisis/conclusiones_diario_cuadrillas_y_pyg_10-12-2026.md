# Conclusiones y Reglas de Negocio — Diario de Cuadrillas y PyG

**Fecha**: 10 de diciembre de 2026
**Transcripción literal**: [Laborebox - Lógica de negocio de diario de cuadrillas y PyG.md](<./Laborebox%20-%20L%C3%B3gica%20de%20negocio%20de%20diario%20de%20cuadrillas%20y%20PyG.md>)
**Acta / Resumen ejecutivo**: [resumen_diario_cuadrillas_y_pyg_10-12-2026.md](./resumen_diario_cuadrillas_y_pyg_10-12-2026.md)

---

## 1. Doble nivel de cierre: operativo en app vs. económico en CRM <small style="color: #6b7280;">[00:05:31 – 00:06:57 · 01:15:56 – 01:16:58]</small>
* La app móvil opera exclusivamente con unidades físicas (horas, litros, kilos, hectáreas) y nunca maneja importes ni euros.
* El cierre en campo del encargado es un **cierre operativo parcial**; los apuntes de coste directo en analítica se generan únicamente al **validar y cerrar** el diario en el CRM.

## 2. Alcance inmediato: costes directos y PyG analítico <small style="color: #6b7280;">[00:09:07 – 00:44:25]</small>
* La fase actual se acota exclusivamente a **costes directos de producción**; gastos generales/estructurales, impuestos y PyG integral pasan a un **módulo independiente posterior**.
* Amortizaciones y seguros de maquinaria quedan fuera del cierre diario y se imputan en **cierre de periodo** (criterio analítico con horquillas y anexo de conciliación).
* En el PyG analítico, la línea que ya incluye amortizaciones debe denominarse **EBIT**, no EBITDA.

## 3. Flujos de asistencia, "Pasar lista" y Diario unificado en CRM <small style="color: #6b7280;">[01:11:00 – 01:30:54]</small>
* **Fijos y fijos discontinuos:** no pasan por *Pasar lista* ni por Diario de Cuadrilla; imputan en su app (*Diario de Trabajador*) y el encargado valida sus partes aparte.
* **Eventuales fuera de cuadrilla / sin app:** partes individuales creados y validados por el encargado en *Diario de Trabajador*.
* **Pasar lista:** reservado exclusivamente a quienes integran una **cuadrilla** (eventuales de cuadrilla y personal ETT) como borrador para el Diario de Cuadrilla.
* En el CRM, la vista de validación económica debe generalizarse (p. ej. **Diario**) para validar y convertir a euros tanto cuadrillas como partes individuales.

## 4. Estructura del Diario de Cuadrilla, parcelas y PRL <small style="color: #6b7280;">[01:33:49 – 01:46:47]</small>
* El cierre diario de cuadrilla es por **parcela (centro de coste)** con una tarea global por defecto, modificable individualmente por trabajador.
* Si la cuadrilla trabaja en varias parcelas el mismo día, el flujo debe permitir añadir otra parcela y repartir horas ágilmente.
* **Normativa PRL:** las tareas de cuadrilla/ETT tienen prohibido incluir vehículos o aperos (solo parcela y horas).
* Limpieza de campos en pantalla: sustituir *olivos* por **árboles/plantas** (solo estadístico, sin impacto económico) y retirar *lápiz de edición de fijos*, *n.º de remolques* y *n.º de camiones*.
* El n.º de personas ETT se hereda de *Pasar lista* y requiere **un albarán por cuadrilla** de cada proveedor ETT. En la pantalla ETT del cierre (aclaración posterior a la sesión) se introducen **horas nominales por trabajador** y **n.º de trabajadores** (`<=` trabajadores de ese proveedor ETT que pasaron lista), generando internamente partes de trabajo por cada trabajador hasta alcanzar esa cantidad.

## 5. Carburante (gasoil), valoración por PMP y bloqueos de cierre <small style="color: #6b7280;">[00:45:38 – 01:10:55 · 01:47:57 – 01:48:58]</small>
* El gasoil se imputa a la **máquina** (no al operario): en maquinaria propia se reparte entre sus actividades/horas del día; en maquinaria externa, se mantiene el registro de litros en *Servicios Externos Maquinaria* contra proveedor/máquina para controlar en un proceso aparte del CRM los litros consumidos frente a los devueltos/repuestos.
* Todos los consumos de stock (incluidos fitosanitarios) se valoran por **PMP** (descartando FIFO y FEFO); mermas, robos y caducidades salen a PMP contra una **partida genérica**.
* El cierre analítico en el CRM queda **bloqueado** si falta precio en el albarán de compra de un producto consumido (sin PMP) o si un trabajador de alta rápida en campo no tiene completados sus datos contractuales/coste en Personal.

## 6. Servicios Externos de Maquinaria y tarificación <small style="color: #6b7280;">[01:46:47 – 02:38:05]</small>
* El conductor de maquinaria externa pasa lista por control/PRL, pero **sus horas personales no imputan coste**: el coste lo genera la máquina según tarifa de **Proveedor + Tarea** a nivel de proyecto (`HOUR`, `HECTARE` o `KG`).
* En la pantalla de *Servicios Externos Maquinaria* debe seleccionarse el **vehículo desde los activos del proveedor** (no texto libre) —con alta obligatoria previa en oficina, sin alta rápida en campo— e incorporar el selector de **tarea** asociada a la máquina y los **litros de gasoil** retirados del depósito propio.
* La configuración base viene predefinida desde oficina (`Proveedor + Tarea + Tarifa + Máquina + Persona`) y, en principio, una misma máquina externa realiza una única tarea específica.
* Si la tarifa es por **kilo**, el encargado solo registra horas operativas; el coste se calcula en diferido al llegar el **ticket de almazara**, bajo la regla estricta **1 proveedor = 1 tolva = 1 camión = 1 ticket**.

---

## Pendientes / Temas abiertos

1. **Enlace Tickets de Almazara ↔ Tarea 104 ↔ Centros de Coste:** definir en la sesión del día siguiente cómo se vinculan los tickets de almazara con la tarea 104 y los centros de coste para liquidar servicios por kilo/unidad y cuadrar el PyG.
2. **Modelo definitivo de Servicios Externos de Maquinaria y conductor externo:** cerrar la tipificación técnica en Sujetos/Activos para el conductor externo (evitar doble coste y huecos por sustituciones).
3. **Selector de almacén/depósito origen en tratamientos:** definir en el bloque de Técnico/Recetas/Tratamientos quién y dónde selecciona el almacén o depósito de salida de producto.
4. **Módulo independiente de PyG integral y cierre de periodo:** definir reglas de reparto de partidas genéricas (gasoil no productivo, mermas, bolsa de reparación), amortizaciones con `0` horas, gastos generales/fiscales y bloqueo tras cierre de periodo.
5. **Dudas operativas pendientes del documento de lógica de negocio (emplazadas a la siguiente reunión):**
   - Coste del agua de riego (`€/m³` vs. facturas/apuntes manuales en CRM).
   - Imputación de tareas improductivas sin parcela (gastos generales vs. prorrateo entre parcelas).
   - Posible retirada del campo combustible en el **parte individual de operario de maquinaria propia** para evitar doble cómputo con *Depósitos (Repostar)*.
   - Visibilidad y gestión del cierre en dos tiempos por modo offline (partes de fijos, encargados limitados y repostajes pendientes de sincronizar).
