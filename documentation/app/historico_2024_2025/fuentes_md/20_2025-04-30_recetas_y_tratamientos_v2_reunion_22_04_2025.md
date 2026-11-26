---

source: Recetas y tratamientos V2 reunión 22-04-2025.docx

modified: 2025-04-30

---



# Recetas y tratamientos V2 reunión 22-04-2025



Técnico:

![image1.png](./imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image1.png)

En la pantalla inicial se selecciona un proyecto y se pasa al mapa, que a modo informativo muestra las parcelas/cultivos pertenecientes al proyecto.

La barra de botones corresponde a:

- Inicio (vuelve a la pantalla de selección de proyectos)

- Incidencias, llevará a la pantalla de incidencias que aparece en el resto de la aplicación.

- Muestras, es necesario definir a que muestras se refiere esta opción, ya que no están definidos en el diseño las pantallas correspondientes a los muestreos correspondientes al técnico, los muestreos existentes corresponden a muestreos climatológicos y no parece coherente con el técnico.

- Stock, lleva a la pantalla de stock, tal como aparece en el resto de la aplicación.

- Tareas, se definen en el resto de este documento.

![image2.png](./imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image2.png)

Esta pantalla aparece al pulsar el botón tarea, dando las opciones de acceder a la definición de las recetas (definición de tratamientos) y Tratamientos que nos lleva a los tratamientos pendientes de validar o rechazar.

![image3.png](./imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image3.png)

Al pulsar en recetas se muestran las recetas existentes así como información de la misma. Los botones de edición de los ingredientes hay que aclara la forma de modificación de esto, si es posible desde esta pantalla. No se observa la opción de modificarla, a no ser que sea el botón “Utilizar receta”, debe aclararse, en caso de no corresponder a editarla y sea una opción para duplicarla como una nueva. El botón “Mas información muestra el modal que aparece en la imagen con los datos de creación y rango de aplicación.

Creación de una receta/tratamiento:

![image4.png](./imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image4.png)

Se podrá seleccionar proyectos, cultivos, variedades y parcelas, todas las opciones son multiselección.

El mapa muestra las parcelas que engloban los parámetros definidos en la pantalla anterior.

La pantalla de Fecha de aplicación define el intervalo de fechas en el que el técnico considera que debe aplicarse los tratamientos objeto de la receta.

![image5.png](./imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image5.png)

La siguiente pantalla dispone de un campo solo lectura de Area total, este campo se rellena con los datos obtenidos de las parcelas seleccionadas, dado que cada parcela tiene guardado su área, se ofrece la suma de áreas de todas las parcelas seleccionadas.

El volumen de caldo (l/ha) es referido a la base sobre la que se aplicará el tratamiento, este dado es importante ya que es el que servirá como base de aplicación para los ingredientes, es decir, la cantidad de cada ingrediente se aplicará por cada cantidad indicada en este campo, este campo debe indicarlo explícitamente el Técnico.

Cantidad total de la mezcla, es un campo calculado que resulta de multiplicar el total área por el volumen de caldo, así tenemos el número total de litros de caldo necesarios para cubrir las parcelas seleccionadas.

Capacidad del remolque es un campo a rellenar por el técnico para hacer un cálculo inicial de la cantidad de tanques necesarios, esta cantidad podrá ser cambiada en el momento del tratamiento. Esta cantidad puede introducirse como un dato en litros directamente o mediante la selección de un apero, el apero al tener indicada su capacidad nos ofrece también el dato en litros para el cálculo global del número de tanques.

El número de tanques resulta de la cantidad total de la mezcla dividido por la capacidad del tanque indicado en el párrafo anterior, es un dato calculado ad-doc.

Cantidad del último tanque. Dado que el número de tanques totales difícilmente será un número exacto, la cantidad de este dato es el resto de la división entre la cantidad total y la cantidad de tanques, dando el dato del contenido de caldo que deberá haber en el último tanque, en resumen, si el número de tanques es de 12.51 tanques, realmente se necesitarán 12 tanques completos y un 13º tanque con la cantidad que aparezca en este campo para completar la cantidad total de la mezcla.

![image6.png](./imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image6.png)

Tal como se indicó anteriormente, los componentes que aquí se indican son referentes a la cantidad de componente por cada volumen de caldo, a modo de ejemplo, si en la pantalla correspondiente se ha indicado como “volumen de caldo”: 800 L/ha, según esta pantalla en cada 800 litros se incluirán 300ml de metano (no incluyo el otro por que en la pantalla aparece dos veces a modo de ejemplo por parte del diseñador).

Esta pantalla también indicará el nombre que deberá tener la receta, así como posibilitar el añadir o editar un componente.

![image7.png](./imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image7.png)

Una vez se le de al botón crear, en la pantalla de ingredientes, se realizará una llamada al servidor para hacer comprobaciones sobre cumplimiento de la legislación, en caso de incumplimiento se mostrará la pantalla de aviso dando la posibilidad de seguir con el proceso, obviando el aviso o volver a las pantallas anteriores para corregir los datos.

El proceso creará una tarea interna de tratamiento en cada una de las parcelas/cultivos afectadas, con el fin de que puedan imputarse los posteriores partes de trabajo a esas tareas, estas tareas además están enlazadas con las parcelas sigpac, parcelas que serán objetos posterior para la creación del diario de campo que es el que al final será el documento oficial de cara a las autoridades.

Una vez creadas se les enviará a los encargados las tareas internas para su asignación en su caso.

![image8.png](./imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image8.png)

La pantalla de consulta de tratamiento ofrecerá los borradores de los diarios de campos activos, pudiéndose filtrar por proyecto y dentro de este por el tratamiento/receta.

José Ramón indica que deberían tener una marca aquellos diarios de campos que hayan vencido sus periodos de aplicación y no se hayan rellenado y salga a modo de aviso o alerta en la línea correspondiente.

De un principio, estos datos serán calculados en base a los partes introducidos, en caso de que no existan partes introducidos los datos aparecerán a 0,

El check forzar finalización de un borrador de diario de campo, llamará a la pantalla

![image9.png](./imagenes/20_2025-04-30_recetas_y_tratamientos_v2_reunion_22_04_2025/image9.png)

En esta pantalla se crearán los partes de trabajo que falten para finalizar el diario de campo y dará por validadas las tareas internas correspondientes y creará el diario de campo definitivo, pasando el diario de campo a la pestaña inactivos.

El botón validar y finalizar creará el diario de campo definitivo, dando por cerradas las tareas internas creadas.

En el proceso de aplicación de tratamiento se tendrá en cuenta lo siguiente:

El tratamiento previa selección de la receta mostrará las parcelas pertenecientes a las tareas internas de tratamiento que como ya se indicó arriba están creadas por parcelas, en la aplicación del tratamiento se ve necesario que por parcela se informe además de las cubas aplicadas, el porcentaje total de aplicación por cada parcela seleccionada con el fin de controlar el estado de la tarea interna para poder llevar un control del estado del borrador del diario de campo.
