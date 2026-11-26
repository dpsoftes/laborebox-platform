---

source: evolutivo trabajadores externos\Evolutivo trabajadores externos v2.docx

modified: 2025-01-14

---



# Evolutivo trabajadores externos v2



Evolutivo trabajadores externos

Se requiere modificar la aplicación para que admita el detalle de trabajadores externos en el diario de cuadrillas, para lo cual se necesitan realizar los siguientes cambios:

- Opción pasar lista:

- En la opción de búsqueda manual de trabajadores ( no en reconocimiento facial ) deben aparecer además de los trabajadores correspondientes a la campaña todos los trabajadores externos existentes en la aplicación, estos trabajadores previamente deben estar enlazados a un proveedor de servicios (ett, etc)

- Para el caso de que el trabajador no exista se debe dar la posibilidad de añadir un trabajador externo usando la misma pantalla de alta de trabajadores con la salvedad de que en este caso no se solicita fotografía y en lugar de indicar empresa se indicará el proveedor de servicios.

- Diario de cuadrillas:

- Cuando se seleccione una tarea global a la cuadrilla, además de asignársela a los trabajadores eventuales se le asignará esa misma tarea a los trabajadores externos.

- En la zona del diario de cuadrilla perteneciente a “Sev.Externo (Personas)” tal como está ahora aparecerá acumulado por cada proveedor las horas y nº de trabajadores asociados al mismo según se hayan incluido en pasar lista, el número de horas se calculará en los mismos términos que en los trabajadores eventuales según el proyecto/país de la campaña.

- En cada línea de proveedor se dispondrá de dos botones, uno para añadir el albarán correspondiente y otro para desplegar los trabajadores asignados.

![image1.png](./imagenes/12_2025-01-14_evolutivo_trabajadores_externos_evolutivo_trabajadores_externos_v2/image1.png)

- En el desplegable de los trabajadores asignados se tendrá la posibilidad de cambiar las horas trabajadas de forma individual de un trabajador en concreto o la tarea del mismo.

- Los servicios Externos (Personas) obligatoriamente deben ser calculados, es decir, se elimina la opción de introducir manualmente el número de personas y las horas, todos lo trabajadores externos deben pasar por “pasar lista”, con esto se consigue una mayor coherencia de datos y un control mas exhaustivo.

- En la sección de “Serv.Externo (Veh. Y Maqu.) el comportamiento será igual que el actual con la salvedad de que se dispondrá de un campo más de búsqueda de trabajador, donde se desplegarán los trabajadores que hayan pasado por “pasar lista” del proveedor del servicio, pudiéndose seleccionar al mismo para asociarlo a la maquinaria objeto del servicio. En caso de que se seleccione un trabajador, a este trabajador se le cambiará automáticamente el código de tarea, por una que se defina para este fin. Es necesario aclarar si el trabajador asignado a una maquinaria debe desaparecer de la zona de Servicios Externos (Personas) y por tanto también del cálculo o si por el contrario se mantiene en para ambos cálculos.

Implicaciones y necesidades para llevarlo a cabo:

- A nivel de back-end:

- Desarrollo de tablas de “sujetos” y enlace de la misma con proveedores.

- Endpoint de alta de trabajadores externos con asociación a proveedor.

- Endpoint de devolución de todos los trabajadores externos del sistema.

- Modificación Endpoint de asignación de trabajador a cuadrilla permitiendo la incorporación de trabajadores externos.

- Modificación de Endpoint de recuperación de diario de cuadrilla, recibiendo además de los datos actuales, el listado de trabajadores externos con sus horas individuales y sus tipos de tareas correspondientes. Además, en servicios externos maquinaria deberá venir el id del trabajador asignado en su caso a la máquina en concreto.

- Endpoint para modificar las horas y tareas de un trabajador externo en concreto o de un grupo completo de trabajadores mediante un array de ids de trabajadores externos.

- Modificación del endpoint de asignación de tarea global del diario de cuadrilla para que afecte además a los trabajadores externos a los que no se le haya modificado manualmente el tipo de tarea.

- Modificación del endpoint de servicios externos maquinaria para que se pueda incorporar el id del trabajador asociado.

- A nivel de front-end:

- Modificación del cubit de diario de cuadrilla, esto implica lo siguiente:

- Definición de modelos de trabajadores externos.

- Modificación modelo servicios externos maquinarias.

- Modificación del diario de cuadrilla y del Estado para la adicción de los datos extras.

- Creación de los dtos de los nuevos endpoints y las llamadas a los endpoints correspondientes incluyendo las validaciones pertinentes, aquí se resume todo lo relativo a diario de cuadrillas.

- Creación de los dtos para la creación de trabajadores externos, validaciones y envío a backend.

- Modificación de los endpoints y dtos que se modifican en el backend y modificación de las validaciones.

- Modificación del Cubit master:

- Creación de modelo de trabajadores externos y métodos de consulta, búsqueda y filtrado de los mismos, por nombre y por proveedor.

- Maquetación y visualización:

- Modificación lógica de alta de operario para que contemple la posibilidad de añadir operario externo.

- Modificación de listado de nº de trabajadores por cuadrilla para filtrar los externos de los internos.

- Modificación de interface de visualización del diario de cuadrillas, esto incluye el cambio de visualización en la zona de Servicios Externos (personas).

- Modificación asignación de tareas y horas para admisión de trabajadores externos en la pantalla de entrada.

- Modificación de pantalla de Servicios externos maquinaria para incorporación de búsqueda de trabajador.

- Reuniones, testings y elabaración de este informe.

Desglose de costos Front-end:

| Tech. | Entorno | Módulo | Descripción | Horas | Costo |
| --- | --- | --- | --- | --- | --- |
| Flutter /Dart | CUBIT/STATE (dart) | cubit de diario de cuadrilla | Definición de modelos de trabajadores externos. | 1 | 27.00 |
|  |  | cubit de diario de cuadrilla | Modificación modelo servicios externos maquinarias. | 1 | 27.00 |
|  |  | cubit de diario de cuadrilla | Modificación del diario de cuadrilla y del Estado para la adicción de los datos extras. | 6 | 162.00 |
|  |  | cubit de diario de cuadrilla | Creación de los dtos de los nuevos endpoints y las llamadas a los endpoints correspondientes incluyendo las validaciones pertinentes, aquí se resume todo lo relativo a diario de cuadrillas. | 15 | 405.00 |
|  |  | cubit de diario de cuadrilla | Creación de los dtos para la creación de trabajadores externos, validaciones y envío a backend. | 4 | 108.00 |
|  |  | cubit de diario de cuadrilla | Modificación de los endpoints y dtos que se modifican en el backend y modificación de las validaciones. | 8 | 216.00 |
|  |  | Cubit Master | Creación de modelo de trabajadores externos y métodos de consulta, búsqueda y filtrado de los mismos, por nombre y por proveedor. | 2 | 54.00 |
|  | Maquetación y visualización (flutter) | Pasar lista | Modificación lógica de alta de operario para que contemple la posibilidad de añadir operario externo. | 3 | 81.00 |
|  |  | Pasar lista | Modificación de listado de nº de trabajadores por cuadrilla para filtrar los externos de los internos. | 2 | 54.00 |
|  |  | Diario de cuadrilla | Modificación de interface de visualización del diario de cuadrillas, esto incluye el cambio de visualización en la zona de Servicios Externos (personas). | 10 | 270.00 |
|  |  | Diario de cuadrilla | Modificación asignación de tareas y horas para admisión de trabajadores externos en la pantalla de entrada. | 3 | 81.00 |
|  |  | Diario de cuadrilla | Modificación de pantalla de Servicios externos maquinaria para incorporación de búsqueda de trabajador. | 4 | 108.00 |
|  |  |  | Reuniones, testings y elabaración de informe. | 5 | 135.00 |
|  |  |  | Total presupuesto | 64 | 1,728.00 |
|  |  |  | Forma de pago |  |  |
|  |  |  | A la aceptación | 50% | 864.00 |
|  |  |  | A la finalización del plazo y puesta a disposición para testing | 40% | 691.20 |
|  |  |  | * Importes sin iva incluido |  |  |
|  |  |  | A la aceptación del proyecto y dado por terminado por el cliente | 10% | 172.80 |
|  |  |  | Plazo de entrega, 3 semanas |  |  |
|  |  |  | Importante |  |  |
|  |  |  | De forma excepcional se hace una rebaja del precio hora de 5 euros, pasando de 32 a 27, solo y exclusivamente para garantizar la viabilidad económica de este presupuesto en concreto y por motivos de solidaridad entre DPSoft - Bluumi, siendo ambas partes  conscientes de que se realiza con vistas al mantenimiento de futuros hitos, que estos si irán al precio normal acordado de 32 euros hora.  El plazo de entrega comienza a partir de la aceptación del funcional definitivo y de recepción de la transferencia bancaria del primer pago, es decir, el último día que se cumplan los 2 requisitos. (funcional y pago) |  |  |
