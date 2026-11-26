---

source: Lógica del diario de cuadrillas.docx

modified: 2024-10-04

---



# Lógica del diario de cuadrillas



Lógica del diario de cuadrillas:

La primera opción debe ser la tarea principal de la cuadrilla y de acuerdo a ella se tendrán en cuenta los siguientes aspectos:

Si la tarea seleccionada pertenece a un grupo de tareas de tipo refillingTask (grupo 1, pj. Tarea 104), no se mostrará la sección del mapa, ya que el dato ha de obtenerse de lo que haya metido el operario que haya realizado la tarea de ese tipo. Este tipo de tareas no podrá ser validada mientras no haya datos metidos por un operario que haya incluido previamente una tarea del grupo 1 asociada a la cuadrilla en curso.

En caso contrario se creará una sección de parcelas, en la cual se podrá añadir una o mas parcelas, en cada parcela se debe informar de nº de árboles y remolques, aclarar si se solicitan hectáreas o kilos.

La sección de trabajadores Eventuales por defecto a todos los trabajadores se le asignarán las horas según el proyecto y la tarea indicada en la cuadrilla, se podrá, como hasta ahora, cambiar el número de horas y la tarea. También hay que barajar la posibilidad de traslado de trabajador a otra cuadrilla y ver las implicaciones de esto.

Tanto Servicios externos (personas) como Serv. Externos (Veh. y maqu.) no cambia con respecto al funcionamiento actual.

Los datos diarios no se meterán los camiones y el número de olivos o hectáreas vendrán según los datos introducidos anteriormente.

El botón actual sería conveniente desdoblarlo en dos, uno para guardar y otro para validar.

En la reunión con el cliente ha salido la posibilidad de que exista un dato faltante al rellenar la “tarea 104”, ya que solo se informa del porcentaje de llenado y podría ser necesario informar además del nº de árboles, hectáreas o kilos, esto debe aclararlo el cliente.

Implicaciones de todo lo anterior:

En el CRM al definir el tipo de tareas principal hay que definir también el comportamiento en el diario de cuadrillas, indicando si los datos vienen de refillingTask o no, si se necesita informar de parcelas o no.

Desde backend se necesita al consultar un diario de cuadrillas que vengan datos ya calculados en base a todo lo anterior, teniendo en cuenta si la tarea es del grupo 1 aplicar lo que viene del operador de tractor y si no es el caso que vengan calculados de lo introducido en las distintas parcelas.
