# Acta y Resumen Ejecutivo — Lógica de Negocio de Diario de Cuadrillas y PyG

**Fecha**: 10 de diciembre de 2026 · 2 h 40 min 42 s
**Participantes**: Francisco Javier Rodríguez (Paco), José Ramón Martín (con Miriam en sala), Iván Castillo Calle, Estanislao Asián, Daniel Villalta.
**Transcripción completa**: [Laborebox - Lógica de negocio de diario de cuadrillas y PyG.vtt](<./Laborebox%20-%20L%C3%B3gica%20de%20negocio%20de%20diario%20de%20cuadrillas%20y%20PyG.vtt>)

---

## 1. Objetivo y Resumen General

Sesión de trabajo centrada en revisar el documento elaborado por Paco sobre la lógica de negocio extremo a extremo —desde la captura de unidades operativas en la aplicación móvil (horas, litros, kilos, hectáreas) y el cierre diario de cuadrillas y trabajadores, hasta la validación económica en el CRM y la cuenta de Pérdidas y Ganancias (PyG) analítica— para resolver las inconsistencias detectadas al cruzar el análisis funcional del CRM con el de la aplicación móvil.

Balance global: se acuerda acotar la fase actual a los **costes directos de producción** (posponiendo gastos generales/estructurales, fiscalidad y PyG integral a un módulo independiente), adoptar el **PMP** para la valoración de stocks y fitosanitarios, establecer bloqueos de validación en el CRM ante albaranes sin precio o trabajadores de alta rápida incompletos, clarificar los tres flujos de asistencia ("pasar lista" solo para cuadrillas) y prohibir el uso de vehículos o aperos en tareas genéricas de cuadrilla/ETT por normativa PRL. Quedan abiertos y emplazados para la sesión del día siguiente el enlace de **tickets de almazara con la tarea 104 y centros de coste**, el modelo definitivo de **servicios externos de maquinaria** (tarifas por hora/hectárea/kilo y vínculo del operario sin duplicar costes) y el resto de dudas pendientes del documento.

---

## 2. Puntos Clave Tratados

### 2.1. Flujo de Datos: Unidades en Campo vs. Conversión Económica en CRM

* En la aplicación móvil nunca se introducen importes ni euros, únicamente unidades físicas (horas, kilos, litros, hectáreas). La conversión económica se produce cuando el cierre diario llega al CRM y se valida, aplicando el coste del trabajador o las tarifas pactadas con el proveedor/ETT sobre cada centro de coste. <small style="color: #6b7280;">[00:01:57 – 00:06:57]</small>
* José Ramón sugiere apoyarse en inteligencia artificial (Claude) para acelerar el desarrollo de vistas y controles. Paco explica que el documento de reglas de negocio ya se ha elaborado cruzando ambos análisis funcionales con apoyo de IA, pero requiere definiciones cerradas donde no queda claro el origen del dato o su criterio de reparto. <small style="color: #6b7280;">[00:02:59 – 00:05:17]</small>
* José Ramón introduce el concepto de "cajas" de gastos que se distribuyen mediante reglas de negocio: aunque el coste de mano de obra de campo sea menor frente a partidas como recolección, fitosanitarios o riego, aporta las unidades clave para repartir posteriormente los costes externos. <small style="color: #6b7280;">[00:07:10 – 00:08:48]</small>

### 2.2. Amortizaciones, Cierre de Periodo y Alcance de la Cuenta de PyG

* Amortizaciones y seguros: Paco expone que no pueden imputarse directamente en el parte diario de una máquina sin conocer su volumen total de uso (un mes con 5 horas frente a otro con 100 horas distorsionaría el coste). José Ramón propone un cálculo analítico basado en horas totales de vida útil (p. ej., 5.000–7.000 horas) con horquillas de tolerancia mínima y máxima (p. ej., 20–30 €/h) más una bolsa de reparación; Paco advierte que cualquier desviación respecto a la amortización contable deberá reflejarse en un anexo de conciliación. <small style="color: #6b7280;">[00:09:07 – 00:20:06]</small>
* Revisión del esquema de PyG analítico presentado por José Ramón: incluye gastos de cultivo, gastos generales/estructurales, amortizaciones diferenciadas entre producción y estructura (p. ej., fotocopiadora), subvenciones e impuestos (IBI, canon de riego, Impuesto de Sociedades por ente administrativo repartible por hectáreas o facturación). Se detecta que la línea "EBITDA" está mal nombrada si ya incorpora amortizaciones (corresponde a EBIT). <small style="color: #6b7280;">[00:20:08 – 00:32:56]</small>
* Frontera con el ERP: Estanislao recuerda que la contabilidad general reside en el ERP (Business Central) y que LaboreBox debe integrarse con él sin replicar un ERP completo. José Ramón defiende que el valor diferencial de LaboreBox es traducir la contabilidad anual (1 de enero – 31 de diciembre) a campañas agrícolas reales. <small style="color: #6b7280;">[00:33:53 – 00:40:12]</small>
* **Acuerdo de alcance**: se decide posponer los gastos generales/estructurales, el reparto fiscal y la configuración por ente administrativo a un **módulo independiente de PyG al final**, y centrar el esfuerzo actual exclusivamente en la imputación de **costes directos de producción**. <small style="color: #6b7280;">[00:40:12 – 00:44:25]</small>

### 2.3. Combustible (Gasoil) y Repostajes de Depósitos

* El consumo de gasoil se imputa a la máquina, con independencia del trabajador que la conduzca (puesto que dos operarios distintos pueden utilizar la misma máquina en una jornada). <small style="color: #6b7280;">[00:45:38 – 00:50:31]</small>
* En maquinaria propia, el repostaje diario se reparte entre las actividades realizadas por esa máquina en el día (y los consumos no productivos, como desplazamientos al mecánico, van a una partida genérica repartible). En maquinaria de **servicios externos**, el gasoil retirado del depósito propio se registra contra el proveedor/máquina para su posterior **reposición o abono**, dado el plafón fiscal de gasoil agrícola asignado por sociedad y hectárea. <small style="color: #6b7280;">[00:47:10 – 00:50:02 · 01:47:59 – 01:48:58]</small>
* Criterio pragmático: dado que el combustible supone aproximadamente un 5 % del gasto total, se acuerda aplicar una lógica diaria sencilla (en torno al 90 % de precisión) sin complicar la operativa con casuísticas marginales de saldo exacto en tanque entre jornadas. <small style="color: #6b7280;">[00:50:32 – 00:56:45]</small>

### 2.4. Almacenes, Valoración de Stocks (PMP) y Bloqueos en Validación

* Se detecta que en las pantallas de aplicación de tratamientos (fitosanitarios/sulfatos) no aparece el selector del almacén o depósito de origen, necesario cuando un proyecto gestiona múltiples almacenes. <small style="color: #6b7280;">[00:56:45 – 01:00:11]</small>
* **Bloqueos en la validación analítica del CRM**:
  1. Impedir el cierre analítico de un diario si alguno de sus partes consume un producto cuyo albarán de compra aún no tiene precio introducido en el CRM (sin PMP disponible). <small style="color: #6b7280;">[01:00:11 – 01:03:12]</small>
  2. Impedir la validación analítica final en el CRM si un trabajador se dio de alta mediante *alta rápida* en campo y todavía no tiene completados sus datos contractuales/coste en Personal (el encargado sí puede realizar el cierre parcial en la app móvil y en el CRM aparece un indicador de pendiente). José Ramón valida ambos controles. <small style="color: #6b7280;">[01:03:14 – 01:05:27]</small>
* **Criterio de valoración de stocks**: se descartan FIFO y FEFO y se adopta **PMP (Precio Medio Ponderado)**. Las mermas, robos o productos fitosanitarios caducados se regularizan dando salida a PMP contra una **partida genérica de pérdida, deterioro o robo** (sin alterar el PMP del stock restante) para su reparto posterior. <small style="color: #6b7280;">[01:05:27 – 01:10:55]</small>

### 2.5. "Pasar Lista", Trabajadores Fuera de Cuadrilla y Validación en Diario

* Se clarifican los tres flujos de asistencia y registro de partes:
  1. **Personal en cuadrilla (eventuales de cuadrilla y ETT/externos)**: pasan lista por la mañana con el encargado para generar el borrador que se valida en el **Diario de Cuadrilla**.
  2. **Trabajadores fijos y fijos discontinuos**: disponen de su propia aplicación móvil, registran su **Diario de Trabajador** y el encargado valida sus partes (no pasan por el "pasar lista" de cuadrilla).
  3. **Eventuales individuales fuera de cuadrilla o personal no tecnológico**: no usan aplicación; el encargado les crea y valida directamente su **Diario de Trabajador**. <small style="color: #6b7280;">[01:11:00 – 01:30:54]</small>
* Pantalla de cierre en el CRM: la vista actual denominada "Diario de Cuadrilla" debe generalizarse (p. ej., **Diario**) para permitir validar y convertir a euros tanto cuadrillas como partes individuales de trabajadores; el resumen mensual exportable para el cálculo de nóminas reside en la pantalla de Personal. <small style="color: #6b7280;">[01:14:48 – 01:23:30]</small>
* Regla PRL en tareas de cuadrilla: queda totalmente prohibido que personal ETT o de cuadrilla genérica maneje vehículos o aperos de la empresa por normativa de Prevención de Riesgos Laborales (PRL). En consecuencia, las tareas genéricas de cuadrilla únicamente requieren **parcela y horas**. <small style="color: #6b7280;">[01:34:38 – 01:36:16]</small>

### 2.6. Operativa del Diario de Cuadrilla: Cambio de Parcela, Datos Estadísticos y Albaranes ETT

* Cambio de parcela en la misma jornada: dado que el diario de cuadrilla se estructura por parcela y tipo de tarea, si una cuadrilla trabaja en varias parcelas en un mismo día (situación frecuente), Paco propone detectar horas pendientes al volver a seleccionar la cuadrilla y ofrecer editar o abrir un nuevo diario con el diferencial, mientras que José Ramón sugiere un botón ágil de **"Añadir parcela"** que copie los datos del grupo y permita repartir las horas. <small style="color: #6b7280;">[01:36:27 – 01:40:19]</small>
* Datos estadísticos del diario: tienen carácter informativo y de trazabilidad, sin repercusión directa en el asiento económico. Se acuerda sustituir el término *olivos* por **número de árboles/plantas** (o hectáreas en superintensivo), señalar que *número de remolques* es redundante respecto a la tarea 104 (*remolques a tolva*) y que *número de camiones* no aplica por cuadrilla (un camión/tolva puede agrupar producción de varias cuadrillas). <small style="color: #6b7280;">[01:40:19 – 01:43:30]</small>
* Albaranes ETT: el número de personas ya se conoce desde el pase de lista matinal; los proveedores ETT deben entregar un albarán diferenciado por cada cuadrilla. <small style="color: #6b7280;">[01:45:03 – 01:46:47]</small>

### 2.7. Servicios Externos de Maquinaria, Operarios, Tarifas, IA vs. Determinismo y Tickets

* Pantalla de *Servicio Externo Vehículo*: el proveedor debe seleccionarse en la cabecera y el vehículo debe ser un selector desplegable vinculado a los activos dados de alta para ese proveedor (no un campo de texto libre). <small style="color: #6b7280;">[01:46:47 – 01:47:54]</small>
* Operario de maquinaria externa y fricción UX vs. determinismo: la máquina externa acude con su conductor, quien pasa lista físicamente por control y PRL, pero el coste se imputa **por máquina, no por persona**. Paco advierte que en Sujetos solo existen *Fijo, Eventual y ETT* (falta distinguir el personal de maquinaria externa) y propone asociarlo en la pantalla para evitar duplicar costes o dejar operarios sin parte ante sustituciones; José Ramón insiste en que la asignación venga **"precocinada" desde oficina** (proveedor → máquina + persona + tarea/tarifa) para no sobrecargar al encargado en campo, y finalmente delega en Paco la resolución técnica manteniendo la máxima simplicidad operativa. <small style="color: #6b7280;">[01:48:58 – 02:13:56]</small>
* Debate sobre IA vs. reglas deterministas: José Ramón expone desarrollos propios recientes creados con Claude (validados por Orisha y conectados a Business Central) y automatizaciones con OCR y voz para albaranes y asientos de nómina, advirtiendo que LaboreBox no puede salir pesado ni obsoleto para el usuario de campo. Paco coincide en incorporar voz/OCR como capa de entrada futura, pero defiende que el **núcleo de validaciones deterministas** es irrenunciable por integridad contable y responsabilidad jurídica (especialmente en el cuaderno de campo). <small style="color: #6b7280;">[02:07:40 – 02:20:55]</small>
* Tarifas (hora, hectárea, kilo) y Tickets de almazara: la maquinaria externa de recolección/derribo (*buggy*, *cajón*, cosechadora de 6 m o 12 m) tarifa por **proveedor + tarea** (euros/hora, euros/hectárea o euros/kilo), pero la pantalla actual de *Servicio Externo Maquinaria* carece del selector de tarea. Cuando se factura por **kilo**, el encargado en campo no introduce kilos (solo horas operativas): los kilos llegan posteriormente desde el **ticket de almazara** (exigiendo trazabilidad estricta: 1 proveedor = 1 tolva exclusiva = 1 camión = 1 ticket, sin mezclar proveedores). Paco detecta que el análisis funcional actual no enlaza **Tickets** con la **tarea 104** ni con los centros de coste, y reconoce haber confundido inicialmente estas máquinas de derribo con transporte. <small style="color: #6b7280;">[02:21:06 – 02:39:56]</small>

---

## 3. Aciertos

1. **Separación entre unidades en campo y conversión económica en CRM** <small style="color: #6b7280;">[00:05:31 – 00:06:57]</small>:
   * La aplicación móvil opera exclusivamente con unidades operativas (horas, litros, kilos, hectáreas) y el CRM realiza la valoración económica al validar el cierre diario.
2. **Acotación del alcance inmediato a costes directos de producción** <small style="color: #6b7280;">[00:40:12 – 00:44:25]</small>:
   * Posponer los gastos generales, amortizaciones estructurales e impuestos a un módulo independiente permite desbloquear la entrega operativa del diario de cuadrillas y costes directos.
3. **Adopción del PMP y regularización de mermas/caducidades en partida genérica** <small style="color: #6b7280;">[01:05:27 – 01:10:55]</small>:
   * Evita la complejidad de lotes FIFO/FEFO en campo y permite absorber deterioros o caducidades a PMP sin distorsionar el precio medio del stock disponible.
4. **Bloqueos deterministas en la validación analítica del CRM** <small style="color: #6b7280;">[01:00:11 – 01:05:27]</small>:
   * Impedir el cierre económico cuando faltan precios en albaranes o datos contractuales de empleados de alta rápida garantiza la integridad de los costes sin frenar el parte en campo.
5. **Clarificación definitiva de los tres flujos de asistencia** <small style="color: #6b7280;">[01:24:31 – 01:30:54]</small>:
   * Se delimita que "pasar lista" corresponde a cuadrillas, mientras fijos/fijos discontinuos y eventuales individuales operan mediante Diario de Trabajador validado por el encargado.
6. **Prohibición estricta de vehículos/aperos en tareas de cuadrilla/ETT por PRL** <small style="color: #6b7280;">[01:34:38 – 01:36:16]</small>:
   * Cumple la normativa de prevención de riesgos y simplifica la pantalla de cuadrilla a únicamente parcela y horas.
7. **Criterio pragmático en gasoil y control de reposición a terceros** <small style="color: #6b7280;">[00:49:30 – 00:56:45 · 01:47:59 – 01:48:58]</small>:
   * Imputación diaria sencilla (~90 % de precisión) para un coste que representa ~5 % del total, manteniendo trazabilidad del gasoil cedido a maquinaria externa para su reposición por plafón fiscal.

---

## 4. Errores Detectados en Reunión

1. **Ausencia de selector de almacén/depósito en aplicaciones de tratamientos** <small style="color: #6b7280;">[00:56:45 – 01:00:11]</small>:
   * Las pantallas de tratamientos fitosanitarios no permiten indicar de qué almacén o depósito se descuenta el producto cuando el proyecto tiene más de uno.
2. **Denominación incorrecta de "EBITDA" en el PyG analítico** <small style="color: #6b7280;">[00:20:08 – 00:21:02 · 00:26:38 – 00:27:00]</small>:
   * El esquema incluye amortizaciones por encima de esa línea; su denominación correcta es **EBIT**, no EBITDA.
3. **Vista de cierre en CRM diseñada solo para cuadrillas** <small style="color: #6b7280;">[01:16:58 – 01:23:30]</small>:
   * La pantalla de validación económica en el CRM ("Diario de Cuadrilla") no contemplaba los partes individuales de trabajadores fijos o eventuales fuera de cuadrilla.
4. **Inconsistencias en la pantalla móvil de Diario de Cuadrilla** <small style="color: #6b7280;">[01:40:19 – 01:45:00]</small>:
   * Presencia de botón de edición (lápiz) en trabajadores fijos que ya traen su parte propio, campo *olivos* no generalizado a *árboles/plantas*, *número de remolques* redundante con la tarea 104 y *número de camiones* sin sentido a nivel de cuadrilla.
5. **Defectos en las pantallas de Servicio Externo Vehículo/Maquinaria** <small style="color: #6b7280;">[01:46:47 – 01:47:54 · 02:27:57 – 02:29:21]</small>:
   * Orden invertido de proveedor/vehículo, entrada de texto libre en lugar de selector de activos del proveedor y ausencia del campo de tarea necesario para enlazar las tarifas (hora/hectárea/kilo).
6. **Falta de tipología para operarios de maquinaria externa en Sujetos** <small style="color: #6b7280;">[01:52:12 – 01:56:49]</small>:
   * Solo existen *Fijo, Eventual y ETT*, lo que genera riesgo de duplicar el coste de la persona y de la máquina o dejar operarios sin parte si se produce una sustitución.
7. **Desconexión funcional entre Tickets de almazara, Tarea 104 y Centros de Coste** <small style="color: #6b7280;">[02:34:04 – 02:39:56]</small>:
   * El análisis funcional no enlaza los tickets de almazara con la tarea 104 ni con los centros de coste, impidiendo automatizar la imputación de ingresos y costes por kilo; además, existía confusión inicial entre maquinaria de derribo y transporte.
8. **Riesgo de sobrecarga operativa para el encargado en campo** <small style="color: #6b7280;">[01:59:28 – 02:07:29]</small>:
   * Exigir asignaciones manuales repetitivas al final de la jornada compromete la adopción de la app si los datos de proveedor, máquina, operario y tarifa no vienen preconfigurados desde oficina.

---

## 5. Plan para la Siguiente Reunión (Fijada para el 11 de diciembre de 2026 a las 10:00 h)

* Compromisos y temas a cerrar en la sesión de continuación: <small style="color: #6b7280;">[02:38:10 – 02:40:36]</small>
  1. **Enlace de Tickets de Almazara con Tarea 104 y Centros de Coste** <small style="color: #6b7280;">[02:38:36 – 02:39:27]</small>:
     * Definir cómo se vinculan los tickets de almazara con los centros de coste y la tarea 104 para cuadrar los kilos recogidos, la trazabilidad de tolvas y la imputación en PyG.
  2. **Cierre del modelo de Servicios Externos de Maquinaria** <small style="color: #6b7280;">[02:27:57 – 02:38:10]</small>:
     * Acordar la solución definitiva para la imputación por hora, hectárea y kilo (diferenciando proveedores por tolva/ticket), el selector de tarea y la gestión del conductor externo sin fricción en campo.
  3. **Resolución del resto de dudas del documento de lógica de negocio** <small style="color: #6b7280;">[02:38:10 – 02:40:36]</small>:
     * Completar los puntos pendientes del documento elaborado por Paco para dejar cerrada toda la cadena de costes directos de producción.
  4. **Módulo posterior de PyG integral y gastos generales** <small style="color: #6b7280;">[00:40:12 – 00:44:25 · 01:09:41 – 01:10:55]</small>:
     * Abordar en una fase independiente el cierre de periodo, las partidas genéricas de reparto, los gastos estructurales/fiscales y la configuración por ente administrativo.
