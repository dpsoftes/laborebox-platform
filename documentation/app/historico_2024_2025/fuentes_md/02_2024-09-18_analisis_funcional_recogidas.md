---

source: Análisis funcional recogidas.docx

modified: 2024-09-18

---



# Análisis funcional recogidas



Agrogenil

Análisis funcional proceso de recolección

Entrada en la aplicación común:

Login común y recuperación de contraseña

![image1.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image1.png)

Pantalla principal para operarios y encargado, el menú inferior cambia según el role del mismo.

![image2.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image2.png)

PROCESO DE INTRODUCCIÓN DE TAREAS

Pantalla de tareas, común para el Operario y para el Encargado como tareas propias y como imputación de tareas a trabajadores por parte del encargado:

En la pantalla calendario aparecerán las tareas coloreadas según el siguiente criterio:

| ![image3.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image3.png) | ![image4.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image4.png) Existen tareas y todas las tareas están validadas ![image5.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image5.png) Hay tareas pendientes de validación o envio. ![image6.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image6.png) Hay tareas con incidencias. ![image7.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image7.png) No existen tareas en este día ![image8.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image8.png) El día en cuestión no ha llegado aun, por tanto no hay nada. ![image9.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image9.png) Dia actual Aclaraciones especiales según el contexto: Operarios: El calendario es relativo al usuario en curso Encargado: - Diario del encargado, aparecerán todas las tareas de todos los trabajadores de la campaña del encargado, - Validaciones, aparecerán igualmente todas las tareas de todos los trabajadores de la campaña del encargado, - Diario del trabajador (encargado) aparecerán las tareas del trabajador seleccionado en la vista previa. - Imputar tareas propias, aparecerán solo las tareas correspondientes al encargado. |
| --- | --- |

Listado de tareas

Una vez seleccionado un día en el calendario aparecerán las tareas correspondientes al día

| ![image10.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image10.png) | Las tareas listadas son en base al mismo contexto del calendario y dependiendo también de las mismas opciones de que provenga: Diario del encargado Validaciones Diario del trabajador (encargado) Imputar tareas propias, Para el caso de los operarios, aparecerán solo las tareas que están en estado de borrador o rechazadas, las tareas validadas no aparecerán Para el caso del Encargado aparecerán las tareas pendientes de validación El botón Enviar para validación aparecerá solamente en el entorno del operario. El lápiz llevará a la modificación de una tarea, siguiendo el mismo curso que en la creación pero con los datos rellenados previamente. La tarea solo puede ser borrada por la persona que la introdujo, si una tarea no es conforme será rechazada por parte del encargado pero no borrada, será el operario quien deba borrarla. |
| --- | --- |

Tarea

| ![image11.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image11.png) | La zona superior se compone de unos botones que corresponden a tipos de tareas disponibles, según el botón que se pulse se actualizarán las tareas diponible para el tipo de tarea seleccionada. En la parte inferior se muestra la posibles tareas seleccionables. El botón siguiente avanzará al primer paso configurado previamente en el CRM para la tarea seleccionada. |
| --- | --- |
| ![image12.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image12.png) | Si la tarea seleccionada tiene como requisito informar sobre datos de aperos y vehículos aparecerá esta pantalla donde se solicitan los mismos. |
| ![image13.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image13.png) | Si la tarea seleccionada tiene como requisito informar sobre datos de cuadrillas y parcela esta pantalla donde se solicitan los mismos. El botón insertar rellenará el listado inferior con las parcelas y cuadrillas que se vayan añadiendo. El porcentaje es referido al total, solo se introduce una vez, los porcentajes individuales se calculan en función de la parcela selecionada El botón continuar termina el bucle de insersión y pasa a la siguiente pantalla. |

| ![image14.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image14.png) | En cualquier caso al final siempre saldrá esta pantalla solicitando las horas realizadas, independientemente de los pasos anteriores. Para el caso de que la tarea sea del tipo remolque a torva o cualquier otro tipo que se defina con esa finalizdad, en las tareas creadas en el mismo lote se prorrateará las horas aquí incluidas distribuyéndolas proporcinalmente. El botón seleccionar otra tarea aparecerá solo en los casos que la tarea sea del tipoi remolque a torva, para el resto de los casos habrá que ir a la pantalla siguiente para seleccionar la parcela correspondiente. En caso de que aparezca este botón, la aplicación llevará a la pantalla de selección de tareas, dando la actual como finalizada y comenzando el flujo desde la selección de tareas. |
| --- | --- |

.

| ![image15.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image15.png) | Para el caso de que la tarea no sea del tipo remolques a torva hay que informar la parcela correspondiente al centro de coste El botón sleccionar otra tarea dará como finalizada la tarea actual previa selección de la parcela y volverá a la pantalla de selección de tipos de tareas El botón finalizar, dará por finalizado el proceso de introducción de tareas. |
| --- | --- |

| ![image16.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image16.png)    ![image17.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image17.png) | La pantalla de Gracias presenta un resumen de las tareas del día del trabajador dando por finalizado el proceso. La pantalla de error aparecerá en cualquier proceso que conlleve la finalización de una tarea, independientemente del tipo de la misma. Por seguridad, cada tarea se guarda cada vez que se finaliza, independientemente de las veces que se repita el proceso, se realiza el intento de guardar cada vez. |
| --- | --- |

Encargado

| ![image18.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image18.png) | Desde este menú el encargado puede acceder a las distintas opciones de las que dispone en cuanto a tareas. En diario del encargado se imputarán las tareas del encargado de igual forma que las imputa el operario, siendo estas las mismas pantallas. |
| --- | --- |

| ![image19.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image19.png)    ![image20.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image20.png)    ![image21.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image21.png) | Diario de cuadrillas tiene dos opciones: Pasar lista, Diario de cuadrilla Pasar lista. Aparecen las cuadrillas asociadas a la campaña del Encargado. Cada día las cuadrillas aparecen sin trabajadores y se deben ir seleccionando cada cuadrilla para incluir a los mismos. Mediante la opción de crear nueva cuadrilla se creará una nueva cuadrilla en la campaña |
| --- | --- |

PASAR LISTA

| ![image22.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image22.png)    ![image23.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image23.png)    ![image24.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image24.png)    ![image25.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image25.png)    ![image26.jpeg](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image26.jpeg) | Una vez seleccionada la cuadrilla aparece la opción de reconocimiento facial. Si el reconocimiento facial es correcto, se asigna automáticamente a la cuadrilla y se da una pantalla de enhorabuena, con la posibilidad de volver a la pantalla de reconocimiento facial, para reconocer a otro trabajador para la misma cuadrilla o finalizar, dando por concluida las personas asociadas a la cuadrilla seleccionada. Si el reconocimiento facial falla, se ofrece una pantalla de búsqueda, para buscar manualmente al trabajador. En caso de que tampoco aparezca el trabajador, se ofrece la posibilidad de crearlo en el mismo momento, mediante la pantalla Crear nuevo trabajador. Tanto si se ha seleccionado un trabajador en la búsqueda como si se ha creado el trabajador correctamente, automáticamente el trabajador pasa a estar asociado a la cuadrilla para ese día, apareciendo la pantalla de enhorabuena. |
| --- | --- |

DIARIO DE CUADRILLAS

| ![image27.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image27.png) | Diario de cuadrillas. Mediante el calendario se selecciona el día deseado. Una vez seleccionado aparecen las cuadrillas con las que se va a introducir los datos globales, servicios externos, trabajadores eventuales |
| --- | --- |

| ![image28.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image28.png)    ![image29.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image29.png)    ![image30.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image30.png)    ![image31.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image31.png)    ![image32.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image32.png)    ![image33.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image33.png) | Diario de cuadrillas. Una vez seleccionada la cuadrilla aparece la siguiente pantalla, en ella debemos informar de la parcela y de la tarea principal que se ha realizado en la cuadrilla que por defecto se asignarán a todos los eventuales de la cuadrilla. La sección de Eventuales da la posibilidad de cambiar de forma individualizada tanto las horas como la tarea de un trabajador en concreto, las tareas pueden ser de recolección, poda o plantación, según definidas en el CRM. En Servicios externos personas se pueden añadir contrataciones con empresas externas y asignar el proveedor, el nº de trabajadores y por defecto 7 horas de trabajo, además se ofrece la posibilidad de subir el albarán. Del mismo modo, en Servicios Externos (Veh. y Maqu.) se añadirá también respecto de vehículos y maquinaria prestados por proveedores externos. Por último se informará de los datos globales de la cuadrilla. |
| --- | --- |

VALIDACIONES

| ![image34.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image34.png) | Previa selección en el calendario según lo indicado en la sección de calendario, aparecerán las taras del día seleccionado,  dando la posibilidad de validar o cancelar validación de las tareas de cada trabajador, en caso de un trabajador concreto se muestra la opción de validar todas sus tareas. ![image35.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image35.png) |
| --- | --- |

DIARIO DEL TRABAJADOR

| ![image36.png](./imagenes/02_2024-09-18_analisis_funcional_recogidas/image36.png) | Diario del trabajador. Mediante esta opción el Encargado puede rellenar las tareas de los trabajadores que no disponen de la aplicación, ya sean trabajadores fijos o fijos discontinuos. Una vez seleccionado el trabajador aparecerá el mismo flujo de tareas igual que si estuviera rellenándolo el propio operario. |
| --- | --- |
