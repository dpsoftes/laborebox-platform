# 03b. Rol Encargado (Parte 2 de 2)

## 4. Descripción funcional del rol Encargado — continuación

Continuación del rol Encargado. Cada apartado se referencia con su tabla de identificadores y su captura de referencia.

> [!NOTE]
> **Parte 2 (este fichero):** apartados **4.7 a 4.12** — cuadrillas, diario del trabajador, imputación de tareas propias, validaciones, stock e incidencias.
> Viene de **[Rol Encargado (Parte 1 de 2)](./03_rol_encargado.md)**, apartados 4.1 a 4.6.

> [!NOTE]
> Los identificadores funcionales (ENC-CUA, ENC-TRAJ, ENC-PRO, ENC-VAL, ENC-STO, ENC-INC) se describen por módulo en la tabla de cada apartado.

---

### 4.7. Diario de cuadrillas y reconocimiento facial

El encargado puede crear cuadrillas, asignar trabajadores, utilizar reconocimiento facial para identificar personas, registrar servicios externos, datos diarios y documentación asociada.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-CUA-01 | Listado y creación de cuadrillas | Muestra cuadrillas existentes con código y número de personas, y permite crear una nueva. | El encargado administra grupos de trabajo. |
| ENC-CUA-02 | Reconocimiento facial | Permite reconocer a un trabajador y asignarlo a una cuadrilla. | La app agiliza la identificación y asignación de trabajadores. |
| ENC-CUA-03 | Alta manual | Si no se reconoce al trabajador, permite buscarlo en base de datos o crearlo manualmente. | El flujo contempla casos sin reconocimiento automático. |
| ENC-CUA-04 | Diario de cuadrilla | Permite seleccionar fecha y cuadrilla, registrar manijero, parcela, tipo de tarea, eventuales, servicios externos, datos diarios y trabajadores fijos. | El parte de cuadrilla queda completo para su validación. |
| ENC-CUA-05 | Documentación | Permite añadir albaranes o documentos asociados a servicios externos. | Los justificantes quedan adjuntos al registro. |

> [!IMPORTANT]
> El reconocimiento facial implica tratamiento de datos biométricos. Debe validarse expresamente a nivel legal (permisos, consentimiento, conservación de datos y medidas de seguridad) antes del desarrollo. Ver [Premisas](./06_planificacion_premisas.md).

![Crear cuadrillas y reconocimiento facial](./capturas/encargado_08_cuadrillas_reconocimiento.png)

*Captura de referencia: creación de cuadrillas y reconocimiento facial.*

![Diario de cuadrilla - selección](./capturas/encargado_09_diario_cuadrilla_seleccion.png)

*Captura de referencia: diario de cuadrilla - selección.*

![Diario de cuadrilla - detalle](./capturas/encargado_10_diario_cuadrilla_detalle.png)

*Captura de referencia: diario de cuadrilla - detalle.*

![Diario de cuadrilla - servicios, documentos y parcela](./capturas/encargado_11_diario_cuadrilla_servicios.png)

*Captura de referencia: diario de cuadrilla - servicios, documentos y parcela.*

---

### 4.8. Diario del trabajador

El encargado puede consultar operarios, imputarles tareas, modificar tareas existentes y enviar el parte para validación. El flujo replica parte de la imputación de tareas del operario, pero aplicado a un trabajador seleccionado.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-TRAJ-01 | Selección de trabajador | Muestra listado de operarios con código y acceso al detalle. | El encargado elige a quién imputar tareas. |
| ENC-TRAJ-02 | Calendario y lista | Permite seleccionar día, revisar tareas y añadir una nueva. | El encargado controla el diario individual del trabajador. |
| ENC-TRAJ-03 | Alta y edición de tarea | Permite seleccionar categoría, subtarea, apero, vehículo, parcela, porcentaje, horas y horas extra. | La tarea del trabajador queda registrada o modificada. |
| ENC-TRAJ-04 | Envío | Muestra pantalla de confirmación tras enviar tareas correctamente. | El parte queda remitido para validación. |

![Diario de trabajador - selección y alta](./capturas/encargado_12_diario_trabajador_alta.png)

*Captura de referencia: diario de trabajador - selección y alta.*

![Diario de trabajador - continuación y confirmación](./capturas/encargado_13_diario_trabajador_cierre.png)

*Captura de referencia: diario de trabajador - continuación y confirmación.*

---

### 4.9. Imputación de tareas propias

El encargado también puede imputar sus propias tareas diarias mediante calendario, listado, selección de tarea/subtarea, datos operativos, horas, parcela y envío.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-PRO-01 | Calendario propio | Permite seleccionar día y consultar horas del mes. | El encargado accede a su parte propio. |
| ENC-PRO-02 | Alta de tarea propia | Permite seleccionar tarea, subtarea y tratamiento si procede. | La tarea se tipifica antes de registrar datos. |
| ENC-PRO-03 | Datos operativos | Incluye apero, vehículo, combustible, cuadrilla, parcela, porcentaje de llenado, horas y horas extra. | La tarea propia queda documentada. |
| ENC-PRO-04 | Resultado de envío | Contempla pantalla de éxito y pantalla de fallo con opción de reenviar. | El encargado sabe si el parte se ha enviado correctamente. |

![Imputar tareas propias del encargado](./capturas/encargado_14_imputar_tareas.png)

*Captura de referencia: imputar tareas propias del encargado.*

![Imputar tareas propias - detalle](./capturas/encargado_15_imputar_tareas_detalle.png)

*Captura de referencia: imputar tareas propias - detalle.*

![Imputar tareas propias - confirmación y error](./capturas/encargado_16_imputar_tareas_confirmacion.png)

*Captura de referencia: imputar tareas propias - confirmación y error.*

---

### 4.10. Validaciones

El encargado dispone de un módulo específico para revisar y validar tareas imputadas por trabajadores, con posibilidad de modificar datos antes de confirmar.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-VAL-01 | Calendario de pendientes | Muestra días con validaciones pendientes mediante colores. | El encargado identifica días que requieren revisión. |
| ENC-VAL-02 | Listado por trabajador | Muestra trabajadores y tareas pendientes, validadas o modificadas. | El encargado revisa el detalle antes de validar. |
| ENC-VAL-03 | Modificar datos | Permite cambiar parcela, tarea, subtarea, horas y horas extra. | El encargado corrige información antes de aceptar. |
| ENC-VAL-04 | Confirmación de validación | Solicita confirmación sobre la tarea de un trabajador. | La validación se ejecuta de forma deliberada. |
| ENC-VAL-05 | Validar todo | Acción para validar en bloque cuando proceda. | Se agiliza la validación de tareas revisadas. |

![Validaciones](./capturas/encargado_17_validaciones.png)

*Captura de referencia: validaciones del encargado.*

---

### 4.11. Stock, almacenes y depósitos

El módulo Stock agrupa la gestión de almacenes y depósitos. Permite consultar productos, añadir productos, editar cantidades/tamaños, revisar históricos y registrar movimientos o documentación.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-STO-01 | Acceso a almacenes y depósitos | Pantalla inicial con dos opciones principales. | El encargado decide qué tipo de stock gestionar. |
| ENC-STO-02 | Almacenes | Lista almacenes, productos y cantidades; permite añadir producto y consultar histórico. | Se mantiene control de inventario por almacén. |
| ENC-STO-03 | Añadir producto | Permite buscar producto, añadir cantidades, observaciones y albarán. | El inventario se actualiza con soporte documental. |
| ENC-STO-04 | Directo a oficina | Modal para agregar albarán, proveedor y enviar/continuar el proceso. | Se documentan movimientos administrativos de producto. |
| ENC-STO-05 | Depósitos | Lista depósitos, permite repostar, editar depósito, reponer litros, añadir documentos y consultar histórico. | Se trazan movimientos de combustible o producto en depósitos. |

![Stock, almacenes y depósitos](./capturas/encargado_18_stock_almacenes_depositos.png)

*Captura de referencia: stock, almacenes y depósitos.*

---

### 4.12. Incidencias y reporte de partes

El encargado puede consultar partes abiertos/cerrados, ver detalle de incidencias, cerrar partes y reportar nuevas incidencias con ubicación, descripción, imágenes, visibilidad y resumen previo al envío.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-INC-01 | Listado de partes | Muestra partes abiertos/cerrados con imagen, tipo, fecha, descripción, estado y acciones. | El encargado consulta y gestiona incidencias. |
| ENC-INC-02 | Detalle de parte | Incluye tipo, descripción, mapa e imagen asociada. | El encargado revisa la incidencia completa. |
| ENC-INC-03 | Nuevo parte | Permite seleccionar ubicación en mapa, rellenar campos, adjuntar imágenes, seleccionar visibilidad y enviar. | La incidencia queda registrada para verificación. |
| ENC-INC-04 | Confirmación | Muestra pantalla de agradecimiento tras enviar la incidencia. | El usuario confirma que el parte ha sido comunicado. |

![Reporte de partes encargado](./capturas/encargado_19_reporte_partes.png)

*Captura de referencia: reporte y detalle de partes del encargado.*

![Reportar nueva incidencia encargado](./capturas/encargado_20_reportar_incidencia.png)

*Captura de referencia: reportar nueva incidencia del encargado.*

---

> Viene de **[Rol Encargado (Parte 1 de 2)](./03_rol_encargado.md)**, apartados 4.1 a 4.6.
