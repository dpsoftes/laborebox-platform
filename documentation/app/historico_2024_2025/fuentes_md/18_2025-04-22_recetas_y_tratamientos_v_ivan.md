---

source: Recetas y tratamientos V IVAN.docx

modified: 2025-04-22

---



# Recetas y tratamientos V IVAN



## Recetas y Tratamientos

Técnico:

En la pantalla inicial se selecciona un proyecto y se pasa al mapa, que a modo informativo muestra las parcelas/cultivos pertenecientes al proyecto.

La barra de botones corresponde a:

- Inicio (vuelve a la pantalla de selección de proyectos)

- Incidencias, llevará a la pantalla de incidencias que aparece en el resto de la aplicación.

- Muestras, es necesario definir a que muestras se refiere esta opción, ya que no están definidos en el diseño las pantallas correspondientes a los muestreos correspondientes al técnico, los muestreos existentes corresponden a muestreos climatológicos y no parece coherente con el técnico.

- Stock, lleva a la pantalla de stock, tal como aparece en el resto de la aplicación.

- Tareas, se definen en el resto de este documento.

Esta pantalla aparece al pulsar el botón tarea, dando las opciones de acceder a la definición de las recetas (definición de tratamientos) y Tratamientos que nos lleva a los tratamientos pendientes de validar o rechazar.

Al pulsar en recetas se muestran las recetas existentes, así como información de esta.

(Paco:) Los botones de edición de los ingredientes hay que aclarar la forma de modificación de esto, si es posible desde esta pantalla. No se observa la opción de modificarla, a no ser que sea el botón “Utilizar receta”, debe aclararse, en caso de no corresponder a editarla y sea una opción para duplicarla como una nueva.

(Iván:) El listado de recetas serán considerados como plantillas para su reutilización. En este listado no veo la utilidad del Rango de Fecha de aplicación ya que ese dato sería específico para el “Tratamiento” generado a partir de la receta.

Cuando se pulse sobre “Utilizar receta” se llevará a cabo el flujo completo de creación, a excepción de los productos los cuales ya estarían añadidos, puesto que es la “Receta” como tal. Tendrá que seleccionar proyecto (Que no sea Multiselección), cultivo, etc...

Cuando se finaliza el proceso de crear/utilizar receta, esto genera un “Tratamiento”, el cual sí es específico por proyecto. En el caso de ser una nueva Receta se añadiría al listado de Plantillas de Recetas.

El botón “Mas información muestra el modal que aparece en la imagen con los datos de creación y rango de aplicación.

Creación de una receta/tratamiento:

Se podrá seleccionar proyectos, cultivos, variedades y parcelas, todas las opciones son multiselección.

El mapa muestra las parcelas que engloban los parámetros definidos en la pantalla anterior.

(Iván:) Si selecciona varios proyectos.

Se le tendría que mostrar el mapa correspondiente a cada proyecto para realizar las selecciones.

El cálculo sería por cada proyecto y explotación seleccionados. Si selecciona dos proyectos habría que mostrar dos cálculos diferentes porque seguro que ambos proyectos no van a tener la misma área total.

Cuando llegue a la parte de selección de apero, en caso de que cada proyecto tenga asociados sus aperos tendría que seleccionar los aperos por cada proyecto que haya seleccionado. Esto también afectaría a los cálculos.

En resumen, tal como está el flujo de pantallas no veo la ventaja de que pueda crear una receta para más de un proyecto. Al crear una receta debería ser sobre un sólo proyecto a la vez el cual vendría dado por la primera pantalla del flujo del técnico en la cual selecciona el proyecto. O, que cuando esté en el proceso de crear/utilizar una receta, la selección del proyecto sea única y no multiselección.

La pantalla de Fecha de aplicación define el intervalo de fechas en el que el técnico considera que debe aplicarse los tratamientos objeto de la receta.

La siguiente pantalla dispone de un campo solo lectura de Área total, este campo se rellena con los datos obtenidos de las parcelas seleccionadas, dado que cada parcela tiene guardado su área, se ofrece la suma de áreas de todas las parcelas seleccionadas.

El volumen de caldo (l/ha) es referido a la base sobre la que se aplicará el tratamiento, este dado es importante ya que es el que servirá como base de aplicación para los ingredientes, es decir, la cantidad de cada ingrediente se aplicará por cada cantidad indicada en este campo, este campo debe indicarlo explícitamente el Técnico.

Cantidad total de la mezcla, es un campo calculado que resulta de multiplicar el área total por el volumen de caldo, así tenemos el número total de litros de caldo necesarios para cubrir las parcelas seleccionadas.

Capacidad del remolque es un campo para rellenar por el técnico para hacer un cálculo inicial de la cantidad de tanques necesarios, esta cantidad podrá ser cambiada en el momento del tratamiento. Esta cantidad puede introducirse como un dato en litros directamente o mediante la selección de un apero, el apero al tener indicada su capacidad nos ofrece también el dato en litros para el cálculo global del número de tanques.

El número de tanques resulta de la cantidad total de la mezcla dividido por la capacidad del tanque indicado en el párrafo anterior, es un dato calculado ad-doc.

Cantidad del último tanque. Dado que el número de tanques totales difícilmente será un número exacto, la cantidad de este dato es el resto de la división entre la cantidad total y la cantidad de tanques, dando el dato del contenido de caldo que deberá haber en el último tanque, en resumen, si el número de tanques es de 12.51 tanques, realmente se necesitarán 12 tanques completos y un 13º tanque con la cantidad que aparezca en este campo para completar la cantidad total de la mezcla.

Tal como se indicó anteriormente, los componentes que aquí se indican son referentes a la cantidad de componente por cada volumen de caldo, a modo de ejemplo, si en la pantalla correspondiente se ha indicado como “volumen de caldo”: 800 L/ha, según esta pantalla en cada 800 litros se incluirán 300ml de metano (no incluyo el otro porque en la pantalla aparece dos veces a modo de ejemplo por parte del diseñador).

Esta pantalla también indicará el nombre que deberá tener la receta, así como posibilitar el añadir o editar un componente.

Una vez se le pulse sobre el botón crear, en la pantalla de ingredientes, se realizará una llamada al servidor para hacer comprobaciones sobre cumplimiento de la legislación, en caso de incumplimiento se mostrará la pantalla de aviso dando la posibilidad de seguir con el proceso, obviando el aviso o volver a las pantallas anteriores para corregir los datos.

Una vez enviada la receta se enviará la receta a los encargados a los que les afecte la receta según lo indicado en la primera pantalla de selección de proyectos y se mostrará pantalla resumen de los ingredientes utilizados.
