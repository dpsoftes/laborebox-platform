# Acta y Resumen Ejecutivo — Lógica de Negocio de Diario de Cuadrillas y PyG

**Fecha**: 10 de diciembre de 2026 · 2 h 40 min 42 s
**Participantes**: Francisco Javier Rodríguez (Paco), José Ramón Martín, Iván Castillo Calle, Estanislao Asián, Daniel Villalta.
**Transcripción original (.vtt)**: [Laborebox - Lógica de negocio de diario de cuadrillas y PyG.vtt](<./Laborebox%20-%20L%C3%B3gica%20de%20negocio%20de%20diario%20de%20cuadrillas%20y%20PyG.vtt>)

---

## 1. Objetivo y Resumen General

Sesión de trabajo para revisar el documento de lógica de negocio extremo a extremo —desde la captura de unidades físicas en la app móvil (horas, litros, kilos, hectáreas) y el cierre diario de cuadrillas y trabajadores, hasta la validación económica en el CRM y la cuenta de PyG analítica— y resolver las inconsistencias detectadas al cruzar los análisis funcionales del CRM y de la app móvil.

Balance global: se acota el alcance inmediato a los **costes directos de producción** (posponiendo gastos generales/estructurales, fiscalidad y PyG integral a un módulo independiente al final), se adopta el **PMP** para valorar stocks y fitosanitarios, se fijan bloqueos deterministas en el CRM ante albaranes sin precio o trabajadores de alta rápida sin datos contractuales, se clarifican los tres flujos de asistencia ("pasar lista" solo para cuadrillas) y se prohíbe el uso de vehículos o aperos en tareas de cuadrilla/ETT por normativa PRL. Quedan emplazados para la sesión del día siguiente (10:00 h) el enlace de **tickets de almazara con la tarea 104 y centros de coste**, el cierre definitivo de **servicios externos de maquinaria** y el resto de dudas del documento.

---

## 2. Puntos Clave Tratados

### 2.1. Unidades en Campo vs. Conversión Económica en CRM `[00:01:57 – 00:08:48]`
* La app móvil nunca maneja importes ni euros, solo unidades físicas (horas, litros, kilos, hectáreas).
* La conversión a euros se realiza únicamente al validar el diario en el CRM, aplicando el coste del trabajador o la tarifa pactada con el proveedor/ETT sobre cada centro de coste.
* José Ramón introduce el concepto de "cajas" de gastos repartibles mediante reglas de negocio: aunque la mano de obra pese menos que recolección, fitosanitarios o riego, aporta las unidades operativas clave para repartir costes externos.

### 2.2. Amortizaciones, Cierre de Periodo y Alcance de la Cuenta de PyG `[00:09:07 – 00:44:25]`
* Amortizaciones y seguros no se imputan en el parte diario de una máquina para evitar distorsiones entre meses de poco o mucho uso; se propone cálculo analítico en cierre de periodo (horas de vida útil con horquilla €/h + bolsa de reparación) y anexo de conciliación frente a contabilidad general.
* Se revisa la estructura del PyG analítico (gastos de cultivo, gastos generales, amortizaciones diferenciadas entre producción y estructura, subvenciones e impuestos por ente administrativo) y se corrige que la línea que ya incluye amortizaciones es **EBIT**, no EBITDA.
* Se recuerda la frontera con el ERP (Business Central) y se acuerda posponer gastos generales/estructurales, impuestos y PyG integral a un **módulo independiente final**, centrando la fase actual en **costes directos de producción**.

### 2.3. Combustible (Gasoil) y Repostajes de Depósitos `[00:45:38 – 00:56:45 · 01:47:57 – 01:48:58]`
* El consumo de gasoil se imputa a la **máquina**, con independencia de los operarios que la conduzcan durante el día.
* En maquinaria propia se aplica un criterio pragmático diario (~90 % de precisión): reparto entre las actividades/horas realizadas por la máquina ese día; los consumos no productivos van a una partida genérica repartible.
* En maquinaria de **servicios externos**, el gasoil retirado del depósito propio se registra contra el proveedor/máquina para su **reposición o abono** (control del plafón fiscal de gasoil agrícola).

### 2.4. Almacenes, Valoración de Stocks (PMP) y Bloqueos en Validación `[00:56:45 – 01:10:55]`
* Se detecta que en las pantallas de aplicación de tratamientos (fitosanitarios/sulfatos) falta el selector de **almacén/depósito de origen** cuando el proyecto tiene varios almacenes.
* **Bloqueos en la validación analítica del CRM:** impedir el cierre si un producto consumido tiene el albarán de compra sin precio (sin PMP) o si un trabajador de alta rápida en campo no tiene completados sus datos contractuales/coste en Personal.
* **Valoración de stocks:** se descartan FIFO y FEFO y se adopta **PMP**; las mermas, deterioros o robos salen a PMP contra una **partida genérica** sin alterar el PMP del stock restante.

### 2.5. "Pasar Lista", Trabajadores Fuera de Cuadrilla y Vista Diario en CRM `[01:11:00 – 01:36:16]`
* Se delimitan tres flujos de asistencia:
  1. **Eventuales en cuadrilla y ETT:** pasan lista por la mañana con el encargado y cierran en **Diario de Cuadrilla**.
  2. **Fijos y fijos discontinuos:** registran su jornada en su app (**Diario de Trabajador**) y el encargado valida sus partes aparte (no pasan por *Pasar lista* ni Diario de Cuadrilla).
  3. **Eventuales fuera de cuadrilla / personal no tecnológico:** el encargado crea y valida su **Diario de Trabajador**.
* La pantalla actual del CRM (*Diario de Cuadrilla*) debe generalizarse (p. ej. **Diario**) para validar tanto cuadrillas como partes individuales.
* **Regla PRL:** queda prohibido que tareas de cuadrilla/ETT incluyan vehículos o aperos (solo parcela y horas).

### 2.6. Operativa del Diario de Cuadrilla: Cambio de Parcela, Estadísticos y ETT `[01:36:27 – 01:46:47]`
* El diario de cuadrilla es por **parcela (centro de coste)** con tarea global modificable por trabajador; si la cuadrilla cambia de parcela en el día, debe soportarse ágilmente (botón **Añadir parcela** / copia de grupo y reparto de horas o detección de horas pendientes).
* Los campos estadísticos no tienen impacto económico: renombrar *olivos* a **árboles/plantas** (o hectáreas en superintensivo) y retirar *lápiz de edición de fijos*, *n.º de remolques* (redundante con Tarea 104) y *n.º de camiones*.
* El n.º de personas ETT se hereda de *Pasar lista* y cada proveedor ETT entrega **un albarán por cuadrilla**.

### 2.7. Servicios Externos de Maquinaria, Operarios, IA vs. Determinismo y Tickets `[01:46:47 – 02:40:36]`
* En *Servicios Externos Maquinaria* el vehículo debe seleccionarse desde un desplegable de activos del proveedor (no texto libre) y falta incorporar la **tarea** asociada a la máquina.
* El conductor externo pasa lista físicamente (control/PRL), pero **sus horas personales no imputan coste**: el coste se calcula por **Proveedor + Tarea** (`€/hora`, `€/hectárea` o `€/kilo`) y, en principio, cada máquina externa realiza su tarea específica sin mezclar tareas distintas por máquina.
* Debate IA vs. determinismo: José Ramón plantea automatizaciones futuras con voz/OCR/IA (citando pruebas propias en Business Central validadas por Orisha), mientras Paco defiende que las validaciones deterministas de base son irrenunciables por integridad contable y responsabilidad jurídica.
* Cuando la maquinaria externa tarifa **por kilo**, el encargado solo registra horas operativas y el coste llega en diferido vía **ticket de almazara** (exigiendo *1 proveedor = 1 tolva = 1 camión = 1 ticket*). Queda pendiente para el día siguiente enlazar **Tickets ↔ Tarea 104 ↔ Centros de coste**.
