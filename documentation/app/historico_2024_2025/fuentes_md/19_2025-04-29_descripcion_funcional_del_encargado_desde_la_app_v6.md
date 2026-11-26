---

source: DESCRIPCION FUNCIONAL DEL ENCARGADO DESDE LA APP V6.docx

modified: 2025-04-29

---



# DESCRIPCION FUNCIONAL DEL ENCARGADO DESDE LA APP V6



DESCRIPCION FUNCIONAL

DEL ENCARGADO DESDE LA APP

# 1.ACCESO

![image1.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image1.png)

## 1.1 Login

El usuario podrá acceder a la app mediante un login clásico donde deberá introducir su usuario y contraseña.

## 1.2 Recuperar contraseña

Sino recuerda la contraseña, se le habilitará una pantalla donde deberá introducir la cuenta de correos con el que está registrado y pulsar el botón.

Le llegará a su cuenta, un email con la validación para poder cambiar y acceder a la app.

# 2. HOME

Una vez acceda el usuario a la app, lo primero que le aparecerá será la pantalla principal o home desde el cual podrá navegar al resto de las pantallas y funcionalidades.

En esta versión MVP se podrá realizar las siguientes funciones:

- El mapa será únicamente orientativo sin funcionalidades propias, solo en modo ilustración.

- Botón hamburguesa incluirá:

- Notificación tratamiento: indica que el técnico a enviado la notificación que se debe aplicar un tratamiento específico. Al pulsar sobre éste le llevará a la pantalla TAREAS.

- Muestras: al pulsar sobre éste llevará a un resumen de lo que se ha almacenado.

Dividido en dos grandes clasificaciones:

- Temporales (últimas 24 horas, última semana, último mes)

- Por campaña

Mostrando los datos básicos recopilados en muestras y Puntos fijos.

NOTA: La información que se recoge del pluviómetro está bajo el periodo de Campaña de Riego, que va desde el 1 octubre hasta 30 septiembre.

- Reporte de partes: permite crear una nueva de parte/incidencia indicando los siguientes campos: tipo, descripción, añadiendo la geolocalización donde se encuentre el dispositivo y permite subir una imagen o fotografía.

- Puntos fijos: permite introducir los datos de las muestras establecidas.

- Menú fijo incluirá:

- Inicio: desde cualquier punto de la app, al pulsar sobre este botón permitirá volver al home.

- Diario: área que le permitirá cumplimentar toda la información sobre las tareas que ha realizado.

- Incidencias: área que le permitirá tanto visualizar como crear entradas a modo de incidencia, notificación o parte.

- Tratamientos: área que le permitirá visualizar a modo histórico, los tratamientos aplicados.

Este icono cambiara de color y se añadirá un globito con el nº de tratamientos activos, siempre que haya alguno dentro de la clasificación de “ACTIVOS”.

- Almacenes: área que le permitirá gestionar los almacenes registrados en el proyecto.

- Perfil:

Área donde el usuario podrá visualizar su nombre, email, rol asignado, el proyecto y la campaña actual.

## 2.1 Diario / Tareas

Se podrá acceder desde el menú fijo del home, pulsando sobre DIARIOS.

El apartado incluye todas las tareas básicas que debe realizar y contabilizar el usuario encargado diariamente.

Se diferencia entre tres tipos:

- Tratamientos

- Diario del encargado

- Diario de cuadrillas

- Validaciones

- Diario del trabajador

### 2.1.1 Aplicación de tratamientos

En el caso de que en la pantalla de Diario le aparezca la notificación de tratamiento en el home, el usuario podrá pinchar sobre el icono que lo representa y le llevará a la pantalla Tareas, desde la que podrá seleccionar el tratamiento deseado entre todos los que estén activos:

Sobre cada selección podrá determinar los usuarios (exclusivamente los considerados tractoristas que tenga la documentación pertinente y en regla para la conducción del vehículo necesario) a los que desea asignar para aplicar dicho tratamiento, incluido el mismo.

Podrá ser multiselección, es decir, podrá haber desde uno a ilimitados usuarios, aplicando un mismo tratamiento.

En el caso que el encargado asigne a uno o varios operarios para dicha tarea, le aparecerá en su home la misma notificación y podrá registrar la operación desde la tarea grupo 5, y que a continuación se describe, con excepción para los operarios, que solo el encargado será el único que podrá finalizar un tratamiento, el resto, solo podrá indicar el nº de cubas, las zonas afectadas (con el nº de hectáreas tratadas por cada parcela) y las horas que se han implicado en dicha tarea.

La pantalla donde se introducen los datos mostrará un resumen con los productos y cantidades que deberían conformar, el nº de cubas indicado por el usuario. Esa información podrá ser editable, con el fin de poder regularizar el stock, pero deberán cumplimentar el campo “Observaciones” donde indicar el porqué de dicha modificación (Ej: se ha derramado el contenido en el suelo…).

Quedará reflejado en el apartado de almacén, esta información, junto al nombre del usuario que ha realizado la modificación.

Para el encargado el flujo de registro será el siguiente:

Mostrará el resumen del tratamiento a aplicar, desde sus componentes, la fecha o periodo a realizarlo y el resumen de volúmenes. En esa pantalla deberá seleccionar el vehículo y apero. En función a la selección, en el apartado inferior le mostrará un resumen del nº de cubas que se debe aplicar y las cantidades de cada uno de los productos que contiene la receta en base a una cuba. Este dato es dinámico, dependiente de la selección primera.

Esta pantalla, al igual que en los operarios, tendrá el resumen de las cantidades en litros o kg de los productos utilizados, podrán ser editados, pero deberán cumplimentar el campo “Observaciones” donde indicar el porqué de dicha modificación (Ej.: se ha derramado el contenido en el suelo…). Dicha información podrá visualizarse desde el detalle de dicho producto en el apartado Almacenes.

Al pulsar sobre continuar, le aparecerá un mapa, sobre el que podrá indicar sobre que parcela se ha realizado la aplicación, al seleccionarla, le aparecerá un modal indicando el nº de hectáreas por cada parcela que se han tratado, es decir, para que el usuario indique si se ha tratado al completo o solamente una parte.

Al pulsar enviar se habilitará una nueva pantalla donde el usuario verá la identificación de la parcela que acaba de seleccionar y un campo donde pueda poner el nº de tanques que se han usado para dicha labor. Y finalmente guardar los datos introducidos.

NOTA: cuando le llega el aviso de tratamiento al encargado, automáticamente a los usuarios operarios (exclusivamente los usuario tractoristas indicado anteriormente), que accedan a la tarea del grupo 5: Aplicación de Fito y Ferti, le aparecerá un mensaje indicando los tratamiento que hay accesibles (cambiará de color al amarillo para que también sea una alerta visual) y si quiere asignarse a él mismo la aplicación de uno de ellos. En caso de indiciar que sí, podrá visualizar un resumen con el tratamiento, nº de cubas a aplicar, hectáreas totales y podrá registrar horas, cubas e indicar desde el mapa las parcelas implicadas indicando el nº de hectáreas que se han tratado por cada una de ellas. También llevan incorporadas el apartado con la edición de los productos usados con la misma casuística indicada a lo largo de este apartado.

NOTA 2: Se tomará los datos de la Junta que indica la cantidad de caldo por hectárea de los tratamiento, con el objetivo de advertir al usuario que si se ha aplicado más de lo indicado no esta respetando la legislación.

NOTA 3: Desde el rol “Operario”, el flujo de “Aplicar un tratamiento será el siguiente”:

![image2.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image2.png)

- Pulsando sobre la tarea del grupo 5, le llevará a la primera pantalla que muestra la imagen anterior:

- En esa pantalla deberá seleccionar el vehículo y apero. En función a la selección, en el apartado inferior le mostrará un resumen del nº de cubas que se debe aplicar y las cantidades de cada uno de los productos que contiene la receta en base a una cuba. Este dato es dinámico, dependiente de la selección primera.

- Al pulsar continuar, le llevará a la 2da pantalla, donde indicará el nº de cubas que a aplicado en ese momento, lo que hará que el apartado inferior le devuelva por cada producto, la cantidad que ha debido usar de cada uno de ellos, para todas las cubas indicadas. Estos datos son editables, por lo que si lo ve pertinente, podrá ser modificado con el objetivo de regularizar el stock, pero deberá rellenar el campo observaciones con el motivo de dicho cambio, sino, no le permitirá continuar.

- Tras pulsar continuar, lanzará la siguiente pantalla mapa, donde podrá seleccionar una o varios parcelas sobre las que se ha aplicado el tratamiento. Al pulsar enviar le lanzará la última pantalla.

- Esta le muestra un resumen de la/s parcela/s seleccionadas y el total de hectáreas que ocupa cada una y sobre el apartado inferior, le permitirá al usuario indicar el nº de hectáreas que se ha tratado sobre cada una de ellas.

- Pulsando finalizar, se registrará todos los datos introducidos.

Nota 4: Para finalizar un tratamiento se ha modificado para que se haga desde el histórico. Dejo la traza completa como muestra anterior:

Se dispondrá un botón denominado FIN TRATAMIENTO, que si se pulsa (con doble confirmación) se indicará que se ha terminado con la aplicación de todo el tratamiento. Esta opción solo estará habilitada en el caso que el usuario haya indicado que el número de tanques aplicados sea igual al nº de tanques indicados por el técnico.

Puede darse algún caso excepcional, en el que se requiera forzar dicho cierre aunque no cumpla con las reglas establecidas, en dicho caso se contará con un check próximo al botón FIN TRATAMIENTO, que al pulsarlo con doble confirmación, habilita el cierre del tratamiento, pero rellenando obligatoriamente el campo Observaciones indicando el porqué de dicha acción.

Una vez se pulse el botón de fin de tratamiento, la tarea se desanclará tanto del home como del diario. Y le desaparecerá a todos los operarios.

Pero llega la fecha límite o aplicado el nº de cubas que requiere el tratamiento según el técnico, el icono del menú que indica histórico de tratamiento cambiará de color, con el que indicará en modo notificación de este estado del tratamiento.

### 2.1.2 Diario del encargado

La primera pantalla que aparece es la del calendario que le permite indicar sobre qué día que desea realizar el registro.

Se puede navegar por los distintos meses del calendario.

En la misma pantalla el usuario puede ver el computo de horas registradas en el mes en curso.

El calendario posee un código de colores que le permite al usuario distinguir estados de registro de cada uno de los días:

- Blanco: días venideros sobre los que aún no se ha trabajado.

- Rojo completo: días pasado que ya se han trabajado, pero no se ha registrado ninguna entrada.

- Círculo rojo: día actual en el que se encuentra el usuario.

- Verde: días anteriores registrados y que ha cerrado el día el usuario como todo correcto.

- Amarillo: borrador.

Pulsando sobre cualquier día del calendario, le lanzará una nueva pantalla con el computo de las tareas.

Esta pantalla está formada por las tareas que debe realizar diariamente el encargado:

- Registro de riego (Obligatoria)

- Registro de pluviómetro (Obligatoria)

- Tarea 717 “Encargado”, se mostrará visible para una navegación rápida, pero no se activará salvo que el usuario la seleccione con un check

- Otras tareas (Opcional)

### 2.1.2.1 Registro de riego

Desde este apartado, el usuario podrá anotar los datos necesarios de la tarea del registro de riego diariamente.

Pulsando sobre éste, se habilitará una pantalla con una mapa donde se podrá seleccionar el sector de riego sobre el que se ha realizado la tarea.

Sobre la selección se habilitará un modal que permita indicar las horas implicadas en la tarea.

Además, se permitirá indicar si dicho riego lleva incluido la aplicación de un tratamiento de abono.

En el caso, de ser la respuesta afirmativa, se habilitará una nueva pantalla donde se indicará los siguientes datos:

- Selector con los artículos/productos que están almacenados bajo la clasificación “Abonos”. Se indica que tipo de abono se ha aplicado.

- Velocidad con la que se ha aplicado el tratamiento de abono, pudiéndose elegir entre 25/50/75/100 o con un campo libre donde introducir un número entero.

- Resumen de los kg de abono aplicados en proporción a los litros/horas consumidos.

Campo editable que permite regularizar el stock, en caso de no se correcta la cantidad. Requiere de rellenar el campo Observaciones para poder realizar la modificación.

Tras introducir ambos datos e indicar guardar, aparecerá un resumen de lo registrado.

![image3.jpeg](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image3.jpeg)

Este registro se puede realizar tantas veces como sean necesarios en un mismo día. Siendo todos los datos acumulativos.

Nota: Los datos de la bomba que posee cada punto de riego son: nombre y/o identificador, m3/hora. A continuación, dejamos como muestra una imagen donde se muestra varios sectores y puntos de regiego. Los puntos de riego son independientes a los sectores, pero los sectores dependente de un punto de riego siempre. Un mismo punto de riego se ocupa de varios sectores a la vez.

### 2.1.2.2 Registro de pluviómetro

Este apartado mostrará por defecto, el pluviómetro que desde el cms se haya tratado como pluviómetro referente o base y estará siempre fijo en el modal para que pueda ser rellenado por el usuario.

El dato cantidad, podrá ir añadiéndose sobre el mismo pluviómetro tantas veces sea necesario durante el mismo día y se irá acumulando en un solo resultado.

### 2.1.2.3 Puntos fijos

Al pulsar sobre ellos aparecerá un seleccionable con todos los puntos disponibles para registrar. Dependiendo del elegido, los datos que se deben almacenar serán distintos:

- Contador de Agua

- Tipo: opcional

- Descripción: guardar información sobre el contador/res disponibles al diferentes puntos de la parcela. Obteniendo los m3 que se extraen.

- Campos almacenados:

- Nombre contador: texto libre.

- Geolocalización: punto donde se encuentre el dispositivo o marcándolo en el mapa.

- M3: cantidad en metros cúbicos.

- Imagen/Fotográfica: adjuntará imagen.

- Fecha y hora del sistema.

- Pluviometría

- Nombre: obligatorio

- Tipo: obligatorio

- Descripción: guardar información sobre el contenido obtenido de los pluviómetros disponibles al diferentes puntos de la parcela. Obteniendo los MM=litros/m2 que se extraen.

- Campos almacenados:

- Nombre pluviómetro: texto libre.

- Geolocalización: punto donde se encuentre el dispositivo o marcándolo en el mapa.

- MM: cantidad de litros en metros cuadrados (máxima entrada 99 MM).

- Imagen/Fotográfica: adjuntará imagen.

- Fecha y hora del sistema.

Se pueden crear tantos tipos de pluviómetros como se desee, identificándolos individualmente por un nombre.

- Contador insectos

- Tipo: opcional

- Descripción: guardar información sobre la cantidad de insectos que se contean en la generación de cada plaga, disponibles al diferentes puntos de la parcela.

- Campos almacenados:

- Nombre insecto: texto libre.

- Geolocalización: punto donde se encuentre el dispositivo o marcándolo en el mapa.

- Nº insectos: cantidad numérica sin límites.

- Imagen/Fotográfica: adjuntará imagen.

- Fecha y hora del sistema.

- Ojo puede ser de los últimos 3 dias (añadir calendario y hacer la media)

- Otros

Este se queda libre para que se pueda registrar cualquier otro tipo de muestra no descrita anteriormente, gracias a los campos libres.

- Tipo: opcional

- Descripción: guardar información genérica sobre otras muestras como suelo, tierra, analítica de agua, hojas…, disponibles al diferentes puntos de la parcela.

- Campos almacenados:

- Nombre de la muestra: texto libre.

- Geolocalización: punto donde se encuentre el dispositivo o marcándolo en el mapa.

- Observaciones: texto libre.

- Imagen/Fotográfica: adjuntará imagen.

- Fecha y hora del sistema.

### 2.1.2.4 Otras tareas

En este apartado, el encargado podrá registrar tareas extra que pueda realizar en su día a día, con el mismo comportamiento que tiene el registro de tareas en el operario, con la excepción que no deberá pasar por ser validadas, ya que es el mismo encargado quien la imputa.

### 2.1.3 Diario del trabajador / Validaciones

Desde este apartado, el cliente podrá validar todas las tareas registradas por los usuarios operarios desde sus perfiles de las apps.

Al pulsar sobre el apartado le aparecerá un calendario que le mostrará todos los días donde se han registrado tareas por los operarios, con el siguiente código de colores:

- Verde: días que han sido validados todos los operarios.

- Rojo: días que quedan por validar operarios.

Si pulsa en días en Rojo, le saltará una pantalla con el resumen de todos lo operarios y pinchando sobre cada uno de ellos, podrá visualizar las tareas imputadas.

Si pulsa en días en Verde, le saltará la misma pantalla resumen, pero con la funcionalidad de edición abierta y la de validación. Cada vez que vaya validando un usuario, la caja del usuario se minimizará para que le resuelta más cómodo e intuitivo al usuario, quedando abierto solo los pendientes. Posee doble confirmación.

Al pulsar sobre la edición de alguna tarea, se le habilitará una nueva pantalla con el resumen para que pueda modificar los siguientes campos: parcela, tarea, subtarea y tiempo.

### 2.1.4 Diario de cuadrillas

Desde el apartado de Tareas, el encargado podrá acceder a:

- Reconocimiento de los operarios

- Diario de Cuadrillas.

### 2.1.4.1 Gestión de cuadrillas ya establecidas

Sobre el listado de cuadrillas existentes, se puede pulsar sobre cualquiera de ellas y dependiendo del estado previo, te llevará a una de las dos siguientes pantallas:

- Si en el día en curso aún no se ha registrado el fichaje de ningún operario, le lanzará la pantalla para realizar dicha tarea:

- Pantalla con calendario que posee el siguiente código de colores:

- Verdes: días que ya se han registrado trabajadores y validados sus tareas.

![image4.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image4.png)

Si pulsa sobre cualquier de estos, le llevará al resumen de lo registrado dicho día:

- Rojos: días que quedan pendientes sin terminar de registrar trabajadores y/o tareas pendientes de validar.

Si pulsa sobre cualquiera de ellos podrá llevarle a su vez a dos pantallas según su estado:

- Si aún no se ha registrado el estado de todos los componentes de la cuadrilla, le llevará a estas pantallas:

![image5.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image5.png)

- Listado con todos los operarios de la cuadrilla. Pulsamos “Empezar a reconocimiento facial”

- Se activa la cámara del teléfono y se pulsa reconocer.

- Va pasando de forma automática por todos los rostros de los operarios.

- Cuando finaliza, le muestra la última pantalla con un resumen de lo que ha captado el sistema:

![image6.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image6.png)

Verdes, han sido reconocidos y copta como fichados ese día.

- Rojos, no lo ha reconocido por fallo o simplemente por que no está presente. Para ello el usuario encargado puede realizar dos tareas:

- Fichar a mano, indicando que está presente.

- Indicar su ausencia dicho día, anotando comentarios si fuese necesario.

- Si ya se han registrado, porque previamente se ha realizado el punto anterior, automáticamente le llevará a la última pantalla resumen, que coincide con el siguiente punto 2.

![image7.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image7.png)

En el caso que ya se haya realizado el fichaje completo en el día en curso le aparecerá automáticamente la siguiente pantalla, saltándose el paso anterior:

![image8.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image8.png)

Desde esta pantalla y pulsando sobre “Ir a diario de cuadrilla”, le llevará a dicha pantalla:

Desde esta pantalla, se podrá gestionar datos de la cuadrilla y validar sus tareas registradas.

![image9.jpeg](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image9.jpeg)

Los datos que se pueden editar son los siguientes:

- Parcela

Cargará pantalla con mapa para indicar sobre que parcela o parcelas se ha realizados las tareas. O si ha sido sobre todo el centro de coste.

- Tipo de tarea cuadrilla

![image10.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image10.png)

Se tomará de forma automática, la tarea o tareas que haya registrado el encargado o manijero desde su app y el nº de horas implicadas en ella.

En el caso que no se tenga dicho dato, lo podrá realizar el encargado de forma manual desde este apartado.

- Listado operarios eventuales

![image11.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image11.png)

Mostrará los operarios registrado en dicha cuadrilla con el resumen de tareas y horas empleados en el día en sí.

Sobre ellos, podrá:

- Validar las tareas

- Editarlas

- Anotar detalles

![image12.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image12.png)

Servicios externos (personas)

En el caso de querer añadir personal externos podrá adjuntarlo mediante este modal, indicando los siguientes datos:

- Compañía, desplegable con las disponibles que estén registrados en el cms.

- Horas implicadas

- Nombre de la persona

- Adjuntar fotografía o imagen.

![image13.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image13.png)

- Servicios externos (vehículos y maquinaria)

En el caso de querer añadir personal externos podrá adjuntarlo mediante este modal, indicando los siguientes datos:

- Nombre del vehículo o maquinaria.

- Horas implicadas

- Combustible en litros usado (opcional se marca con un check en caso de ser interno para que se regularice con el almacén)

- Adjuntar fotografía o imagen.

![image14.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image14.png)

- Datos diarios

Este apartado permite al usuario registras los datos diarios pertinentes a la recolecta:

- Nº de olivos

- Nº de remolques

- Nº de camiones

![image15.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image15.png)

Trabajadores fijos

En el caso que dicha cuadrilla tenga asignado trabajadores fijos, este apartado mostrará solo a modo informativo los pertenecientes.

### 2.1.4.2 Reconocimiento de operarios

Desde este apartado, el usuario podrá configurar una cuadrilla desde 0 o actualizar información de esta.

Al acceder a este apartado, la primera pantalla que le aparece es la de seleccionar o crear cuadrillas.

A continuación, se muestra el flujo completo según se decida una de las dos opciones:

- Seleccionar cuadrilla existente:

Una vez se seleccione la cuadrilla sobre la que se desea pasar lista, se pulsa sobre el botón reconocer y lanza la siguiente pantalla

- Reconocimiento facial

Esta pantalla permite reconocer facialmente a un operario que previamente este registrado en el sistema. Al pulsar sobre reconocer puede darse dos tipos de salidas:

- Que reconozca al operario y muestre el detalle de la información registrada (Nombre, documento identidad…)

- Que no lo reconozca y le muestre una pantalla indicándose

- Crear una nueva cuadrilla

Al pulsar sobre el botón de crear una nueva cuadrilla, automáticamente le aparecerá activa la cámara del dispositivo:

Pinchando sobre “Reconocer” y enfocando sobre el rostro del operario, el sistema detectará al usuario y mostrará los datos de éste, permitiendo asignarlo a:

- Una cuadrilla ya existente.

En este caso, quedará asignada de forma automática y le permitirá al usuario finalizar la tarea o continuar reconociendo a más operarios.

Si continua con el reconocimiento le lanzará de nuevo la primera pantalla (cámara del dispositivo) y volverá a realizar el mismo flujo.

- Crear una nueva y asignarlo automáticamente.

![image16.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image16.png)

En este caso, se habilitará una nueva pantalla, donde deberá añadir los siguientes datos:

- Nombre de la cuadrilla

- Código identificativo

- Dentro de un seleccionable, al personal responsable de dicha cuadrilla (manijero)

Pulsando sobre “Crear y Asignar”, le lanzará a la última pantalla con el resumen y le permitirá finalizar la tarea o continuar con el reconocimiento, comenzando de nuevo con el mismo flujo principal.

En el caso, que el dispositivo no consiga detectar al operario, podrá realizar el reconocimiento de forma manual:

![image17.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image17.png)

Le aparecerá la primera pantalla, indicando la posibilidad de hacerlo de forma manual, al pulsar, le lanzará la segunda, donde añadirá los siguientes datos:

- Nombre y apellido del operario

- Tipo de contrato (opcional)

- Documento de identificación

- Puesto (opcional)

- Sociedad en caso de pertenecer al alguna (opcional)

- Imagen del rostro o fotografía

- Imagen o fotografía del documento identificativo (DNI/Pasaporte…)

Al crear, lanzará ultima pantalla con listado de las cuadrillas existentes para poder asignarlo o le permitirá crear una nueva cuadrilla para dicha labor (mismo flujo anterior).

![image18.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image18.png)



![image19.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image19.png)

Una vez finalizado el reconocimiento y conformada la cuadrilla al completo, pulsando en el botón “Finalizar”, le aparecerá una pantalla con el resumen de todos los operarios registrados.

Desde ahí le permitirá ir al “Diario de cuadrilla”.

### 2.1.5 Diario del trabajador

![image20.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image20.png)

Desde esta apartado, el usuario podrá acceder a un desplegable con todos los operarios registrados en la app.

Al seleccionar sobre cada uno de ellos, el usuario encargado, podrá imputar tareas en nombre de dicho usuario operario, con el mismo flujo que tiene el operario en esta funcionalidad.

![image21.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image21.png)

## 2.2 Incidencias

![image22.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image22.png)



![image23.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image23.png)

![image24.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image24.png)

Mismo funcionamiento usuario Operario.

## 2.3 Tratamientos

Desde el menú principal, el usuario podrá acceder al área Tratamiento, que le permite visualizar un resumen a modo histórico de todos los tratamientos, divididos en dos áreas:

- Activos: tantos pendientes de aplicación, como los que se están tratando en el momento.

- Inactivos: todos aquellos que se hayan finalizado.

La información que se recopila sobre cada uno de los tratamientos será la siguiente:

- Usuarios que están realizando el tratamiento.

- Nº de cubas aplicadas hasta la fecha (sumatorio de todos los usuarios)

- Tiempo que queda restante para fin tratamiento

- En el caso de los activos, desde este apartado también podrá ser Finalizado un tratamiento.

Sobre los tratamiento inactivos el encargado puede volver a reabrirlos en el momento que lo desee. Con ello volverá al mismo flujo de inicio como si lo hubiera enviado de nuevo en técnico. Pero siempre aparecerá con fecha desfasada, es decir, se mantendrá la original establecida por el técnico.

Se incluye un filtro que permite sesgar la búsqueda por el tipo de cultivo sobre el que se debe aplicar dicho tratamiento.

Sobre los activos se podrá finalizar el tratamiento pulsando el botón si está habilitado (ver condiciones en apartado Aplicar tratamiento) y en caso contrario tendrá un check que pulsándolo le permitirá habilitar el botón para el cierre.

## 2.4 Muestras

![image25.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image25.png)



![image26.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image26.png)

## 2.5 Stock (antiguo almacenes)

![image27.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image27.png)

![image28.png](./imagenes/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6/image28.png)

Este apartado permite al usuario podrá acceder a una pantalla donde se muestran dos botones, que le llevan a dos flujos distintos:

- Almacenes

- Depósitos

Almacenes

En esta pantalla se muestran todos los almacenes vinculados al proyecto, en modo lista indicando el nombre asignado y el número total de productos almacenados en éste.

Al pulsar sobre cada uno de ellos, lanzará una nueva pantalla con los detalles del almacén, con una lista de todos los artículos y productos que contienen, con los siguientes campos:

- Nombre del producto.

- Tamaño: (Ej. Garrafa de 20 L)

- Cantidad

Los campos de tamaño y cantidad son editables, lo que permita que sea editable.

Por cada modificación que se realice se almacenará todos los cambios y se podrán visualizar dicho histórico.

El histórico contendrá un resumen con los siguientes datos:

- Fecha modificación

- Tamaño/Formato

- Cantidad

- Usuario que ha realizado la modificación

Se permite tanto crear nuevos artículos como actualizar el stock por entradas de albarán.

En el caso de artículos nuevos, se habilitará un modal donde registrar los campos: nombre, categoría, tamaño, cantidad e incluso un campo libre para comentarios.

Sobre dicha alta se puede adjuntar una imagen o fotografía realizada al albarán físico.

Para la actualización de artículos ya dados de alta, se podrá actualizar el stock y subir la misma imagen del albarán fotografiado.

Depósitos

En esta pantalla se muestra el listado de todos los depósitos disponibles.

Sobre cada uno de ellos se muestra un resumen de sus datos principales:

- Nombre

- Capacidad

- Stock actual

- Localización

Y además se pueden realizar las siguientes funciones:

- Editar stock: se podrá modificar el sctok actual siempre que se indique el motivo en el campo observaciones que incluye, además de adjuntar un fotografía.

- Repostar: modal donde deberá indicar el vehículo usado, la cantidad en litros y adjuntar obligatoriamente captura del contador de dicha depósito, indicando el stock.

- Histórico: muestra el resumen del histórico de movimiento realizados sobre dicho depósito, mostrando nombre del usuario, cantidad movida, fecha y vehículo implicado.

# 3. INDICE RAPIDO DE FUNCIONALIDADES

- Registro de riego: Permite al encargado documentar los detalles del riego, incluyendo el sector, las horas trabajadas, y si se aplicó tratamiento de abono.

- Registro de pluviómetro: Facilita el registro de las mediciones de precipitación, acumulando los datos a lo largo del tiempo.

- Registro de puntos fijos: Da la opción de registrar diferentes puntos fijos, como contadores de agua y pluviómetros, con detalles específicos como ubicación y mediciones.

- Registro de tareas comunes (grupos del 1 al 7): Permite al encargado anotar tareas adicionales ejecutadas, facilitando una gestión integral de las actividades diarias.

- Registro de tratamientos: Se pueden documentar los tratamientos aplicados, asignando tareas a otros usuarios y finalizando tratamientos según sea necesario.

- Registro de incidencias: Habilita el registro de incidencias o partes, incluyendo descripción, ubicación, y fotografías.

- Regularización de stock: Esta funcionalidad permite la actualización de los niveles de stock de productos, ajustando las cantidades según el uso reportado.

- Conformar cuadrillas: Permite la creación y gestión de cuadrillas, incluyendo el reconocimiento facial de operarios y asignación a tareas específicas.

- Registro de asistencia de operarios eventuales de una cuadrilla: Facilita el seguimiento de la asistencia de operarios eventuales, mejorando la gestión de recursos humanos.

- Registro de información completa de una cuadrilla: Proporciona una plataforma para documentar toda la información relevante de una cuadrilla, incluyendo tareas realizadas, horas trabajadas, y detalles adicionales.
