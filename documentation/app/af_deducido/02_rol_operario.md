# 02. Rol Operario

## 3. Descripción funcional del rol Operario

El rol **Operario** dispone de una interfaz centrada en la ejecución diaria del trabajo de campo: consulta del entorno sobre mapa, imputación de sus tareas, aplicación de tratamientos, gestión de depósitos e incidencias. A continuación se detallan sus módulos y flujos.

> [!NOTE]
> Los identificadores funcionales (AJU, TAR, TRA, DEP, INC) se describen por módulo en la tabla de cada apartado. Los elementos comunes de interfaz se recogen en [Estructura de navegación común](./01_introduccion_alcance.md#21-estructura-de-navegación-común).

---

### 3.1. Inicio / mapa operativo

La pantalla de Inicio actúa como vista operativa principal del operario. Presenta la explotación sobre mapa satélite, con límites de parcelas y marcadores georreferenciados para representar elementos de trabajo.

- Visualización de parcelas o centros de coste sobre mapa.
- Marcadores diferenciados por tipo de elemento: tareas, incidencias, tratamientos, edificios o puntos de interés.
- Carrusel superior con accesos rápidos o elementos destacados de campaña.
- Controles flotantes para centrar ubicación, cambiar vista/capa y desplegar acciones rápidas.
- Menú de acciones rápidas con accesos visuales a incidencias y depósitos.

![Inicio / mapa operativo](./capturas/operario_01_inicio_mapa_operativo.png)

*Captura de referencia: Inicio / mapa operativo.*

---

### 3.2. Información personal y ajustes

El apartado de Ajustes recoge la información personal visible del operario y el contexto de proyecto/campaña asociado.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| AJU-01 | Datos personales | Muestra fotografía, nombre y apellidos, email y rol. | El usuario puede revisar la información asociada a su cuenta. |
| AJU-02 | Proyecto | Muestra el proyecto o explotación asignada y las campañas disponibles. | El usuario identifica el entorno de trabajo activo. |
| AJU-03 | Campañas | Las campañas aparecen como etiquetas seleccionables o informativas, por ejemplo Olivo 2023 y Olivo 2024. | La app deja visible el contexto temporal de trabajo. |

![Información personal del operario](./capturas/operario_02_informacion_personal_ajustes.png)

*Captura de referencia: Información personal del operario.*

---

### 3.3. Gestión e imputación de tareas propias

El módulo Tareas permite consultar la planificación diaria/mensual del operario, registrar nuevas tareas realizadas, imputar horas y enviar el parte para validación.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TAR-01 | Calendario mensual | Permite navegar por mes y día, mostrando marcadores de actividad y total de horas del mes. | El operario consulta su carga de trabajo y accede al detalle del día. |
| TAR-02 | Listado diario | Muestra total de horas del día y lista de tareas con parcela, nombre de tarea, subtarea y duración. | El operario revisa, edita o elimina tareas del día. |
| TAR-03 | Alta de tarea | El usuario selecciona una categoría de tarea y posteriormente una subtarea. | La tarea queda tipificada de forma homogénea. |
| TAR-04 | Aplicar tratamiento desde tarea | En tareas de tipo tratamiento se despliega selección de tratamientos y botón Aplicar tratamiento. | El flujo enlaza la imputación de tarea con el registro de tratamiento aplicado. |
| TAR-05 | Datos operativos | Según subtarea se solicitan apero, vehículo, combustible, cuadrilla, parcela, porcentaje de llenado, kilos u otros valores. | La información operativa queda completa antes de continuar. |
| TAR-06 | Horas y extras | Permite añadir horas y minutos, así como horas extra cuando proceda. | El parte diario refleja el tiempo real trabajado. |
| TAR-07 | Envío a validación | El listado diario incorpora acción Enviar para validación. | Las tareas quedan remitidas al encargado o responsable para su revisión. |

![Calendario, listado diario y selección de tarea](./capturas/operario_03_tareas_calendario_listado.png)

*Captura de referencia: calendario, listado diario y selección de tarea.*

![Datos operativos, porcentaje, horas y selección de parcela](./capturas/operario_04_tareas_datos_horas_parcela.png)

*Captura de referencia: datos operativos, porcentaje, horas y selección de parcela.*

---

### 3.4. Aplicar tratamiento

El flujo Aplicar tratamiento permite registrar una actuación agrícola sobre parcelas o centros de coste, indicando vehículo, apero, cubas, productos utilizados, observaciones y superficie trabajada.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TRA-01 | Vehículo y apero | El usuario selecciona apero y vehículo mediante campos desplegables. | El tratamiento queda asociado a los medios utilizados. |
| TRA-02 | Resumen por cuba | Se muestran datos de caldo total, número de tanques y cantidad del último tanque. | El operario revisa los volúmenes utilizados antes de continuar. |
| TRA-03 | Productos por cuba | Se muestra el detalle de productos/ingredientes y cantidades por cuba. | Queda trazabilidad sobre producto y dosis utilizada. |
| TRA-04 | Tanques | El usuario añade número de tanques utilizados y visualiza resumen de productos como sulfatos y agua. | La app calcula o resume el consumo asociado al tratamiento. |
| TRA-05 | Observaciones | Campo de descripción para añadir información libre. | El parte de tratamiento incluye contexto adicional. |
| TRA-06 | Parcela o centro de coste | Selección sobre mapa con marcadores y límites de parcela. | El tratamiento queda georreferenciado al área correcta. |
| TRA-07 | Hectáreas trabajadas | La pantalla final muestra parcelas seleccionadas y permite introducir hectáreas trabajadas por parcela. | El usuario confirma superficie ejecutada y finaliza el registro. |

![Flujo de aplicar tratamiento](./capturas/operario_05_aplicar_tratamiento.png)

*Captura de referencia: flujo de aplicar tratamiento.*

---

### 3.5. Gestión de depósitos

El módulo Depósitos permite al operario consultar depósitos disponibles, registrar repostajes y revisar el histórico de movimientos de producto.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| DEP-01 | Listado de depósitos | Muestra depósito, capacidad/litros y acciones disponibles. | El operario identifica el depósito sobre el que actuar. |
| DEP-02 | Repostar | Abre modal para seleccionar vehículo, indicar litros y añadir documentos. | Se registra una reposición o consumo asociado al vehículo. |
| DEP-03 | Histórico de producto | Muestra fecha, vehículo, cantidad y usuario que realizó la acción. | Existe trazabilidad de movimientos de depósito. |
| DEP-04 | Selector de vehículo | Desplegable con lista de vehículos disponibles. | El repostaje queda vinculado al vehículo correcto. |

![Depósitos, repostaje e histórico](./capturas/operario_06_depositos.png)

*Captura de referencia: depósitos, repostaje e histórico.*

---

### 3.6. Incidencias y reporte de partes

El módulo Incidencias/Partes permite consultar partes abiertos o cerrados, ver el detalle de una incidencia y reportar una nueva incidencia desde el mapa.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| INC-01 | Listado de partes | Vista con pestañas Abiertas y Cerradas, imagen, fecha, tipo, descripción y responsable de cierre cuando aplique. | El operario consulta incidencias activas e históricas. |
| INC-02 | Detalle de parte | Muestra tipo, descripción, ubicación en mapa e imágenes asociadas. | El operario revisa la información completa de la incidencia. |
| INC-03 | Cerrar parte | En las pantallas aparece acción para cerrar parte. Debe confirmarse si el rol Operario tendrá permiso real para cerrar incidencias o si se trata de una acción de prototipo. | La incidencia cambia de estado únicamente si el rol dispone de permiso autorizado. |
| INC-04 | Nueva incidencia | El usuario selecciona ubicación en mapa, rellena tipo y descripción y adjunta imágenes. | Se genera una incidencia con contexto visual y geográfico. |
| INC-05 | Visibilidad | Permite escoger si el parte será general o solo administración. | La incidencia se distribuye al público interno correspondiente. |
| INC-06 | Resumen y envío | Antes del envío se muestra resumen con tipo, descripción, mapa e imagen. | El usuario valida la información antes de remitirla. |

> [!IMPORTANT]
> **Pendiente de confirmar (INC-03):** debe validarse si el rol Operario tendrá permiso real para cerrar incidencias o si la acción vista en el prototipo es solo ilustrativa.

![Reporte y detalle de partes](./capturas/operario_07_reporte_partes_detalle.png)

*Captura de referencia: reporte y detalle de partes.*

![Creación de nueva incidencia](./capturas/operario_08_reportar_nueva_incidencia.png)

*Captura de referencia: creación de nueva incidencia.*
