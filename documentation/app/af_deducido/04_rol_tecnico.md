# 04. Rol Técnico

## 5. Descripción funcional del rol Técnico

El rol Técnico está orientado a la gestión técnica de la explotación: selección de proyectos/campañas, consulta del mapa, creación y utilización de recetas, gestión de tratamientos, consulta de muestras, incidencias y control de stock en almacenes y depósitos.

> [!NOTE]
> Los identificadores funcionales (TEC-PRO, TEC-TAR, TEC-REC, TEC-LEG, TEC-LRE, TEC-FIL, TEC-STO, TEC-PEN) se describen por módulo en la tabla de cada apartado.

---

### 5.1. Selección de proyectos e inicio

El técnico accede primero a un listado de proyectos disponibles. Cada proyecto muestra la fecha de actualización, el nombre de la explotación, campañas activas y acción de entrada. Tras acceder, visualiza el mapa operativo del proyecto seleccionado.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TEC-PRO-01 | Listado de proyectos | Muestra proyectos con fecha de actualización, nombre de explotación y campañas activas. | El técnico selecciona el proyecto sobre el que va a trabajar. |
| TEC-PRO-02 | Actualizar | La pantalla incluye acción para actualizar el listado de proyectos. | El técnico puede refrescar la información disponible. |
| TEC-PRO-03 | Entrada a proyecto | Cada tarjeta de proyecto incluye botón Entrar. | La app abre el mapa y módulos asociados al proyecto. |
| TEC-PRO-04 | Mapa de proyecto | Muestra parcelas, límites, marcadores y controles flotantes sobre mapa satélite. | El técnico consulta el contexto geográfico de trabajo. |
| TEC-PRO-05 | Navegación del técnico | El menú inferior incluye Inicio, Incidencias, Muestras, Tareas y Stock. | El usuario accede a los módulos técnicos principales. |

![Proyectos, inicio y tareas del técnico](./capturas/tecnico_01_proyectos_inicio_tareas.png)

*Captura de referencia: proyectos, inicio, tareas y mapa del técnico.*

---

### 5.2. Tareas del técnico: recetas y tratamientos

Desde el módulo Tareas, el técnico dispone de dos accesos principales: Recetas y Tratamientos. Las capturas desarrollan especialmente el flujo de recetas, que se divide funcionalmente en creación de receta, revisión de compatibilidad y envío al encargado.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TEC-TAR-01 | Acceso a recetas | Botón principal para entrar en el listado o creación de recetas. | El técnico gestiona prescripciones/recetas desde Tareas. |
| TEC-TAR-02 | Acceso a tratamientos | Botón principal para consultar o gestionar tratamientos. | El técnico accede a la operativa de tratamientos cuando proceda. |

---

### 5.3. Crear una receta

El flujo de creación de receta guía al técnico por campaña/proyecto, capa de cultivo, fecha de aplicación, resumen de hectáreas, ajustes de prescripción y componentes. Algunos importes o valores derivados pueden ser calculados por la aplicación, por lo que deberá validarse qué campos son editables y cuáles son automáticos.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TEC-REC-01 | Campaña/proyecto | Permite seleccionar proyectos, cultivo, variedad y parcelas, incluyendo opción Todas. | La receta queda acotada al ámbito agrícola correcto. |
| TEC-REC-02 | Capa de cultivo | El técnico selecciona parcelas sobre mapa o toda la explotación. | La receta se vincula geográficamente a las parcelas seleccionadas. |
| TEC-REC-03 | Fecha de aplicación | Calendario para seleccionar rango o fecha de aplicación. | La receta queda programada temporalmente. |
| TEC-REC-04 | Resumen de hectáreas | Muestra área total y número de parcelas seleccionadas. | El técnico valida la superficie afectada. |
| TEC-REC-05 | Ajustes de prescripción | Incluye volumen de caldo, capacidad del tanque, unidad litros/apero, número de tanques y cantidad de último tanque. Debe validarse cuáles son campos editables y cuáles calculados automáticamente. | La receta incorpora parámetros de aplicación sin inducir edición manual de valores calculados. |
| TEC-REC-06 | Componentes | Permite introducir nombre de receta, listar componentes, editarlos y agregar nuevos productos/cantidades. | La receta queda definida con productos y dosis. |
| TEC-REC-07 | Crear receta | El botón Crear genera la receta para su posterior uso, revisión de compatibilidad o envío. | El técnico finaliza la definición de la prescripción. |

> [!NOTE]
> **Pendiente de validar (TEC-REC-05):** determinar qué parámetros de prescripción son editables manualmente y cuáles se calculan de forma automática.

![Crear receta - campaña, capa de cultivo, fecha y hectáreas](./capturas/tecnico_02_crear_receta_campana.png)

*Captura de referencia: crear receta - campaña, capa de cultivo, fecha y hectáreas.*

![Crear receta - componentes y selectores](./capturas/tecnico_03_crear_receta_componentes.png)

*Captura de referencia: crear receta - componentes y selectores.*

---

### 5.4. Control legal y envío de receta

Tras crear la receta, el flujo contempla una validación de compatibilidad con la legislación vigente. Cuando la receta no sea compatible, se informa al técnico antes de enviarla al encargado.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TEC-LEG-01 | Aviso legal | Pantalla de resumen final con aviso No compatible con la legislación actual. | El técnico conoce que la receta no cumple normativa vigente. |
| TEC-LEG-02 | Enviar de todas formas | Permite enviar la receta pese al aviso para que el encargado proceda con aplicación o modificación. | La receta puede remitirse con advertencia explícita. |
| TEC-LEG-03 | Volver | Permite regresar para modificar la receta. | El técnico puede corregir datos antes de enviar. |
| TEC-LEG-04 | Envío al encargado | Pantalla de agradecimiento indicando que la receta se ha enviado correctamente al encargado. | El usuario confirma que la receta ha sido comunicada. |

> [!IMPORTANT]
> La validación legal de recetas requiere confirmar origen normativo, reglas de cálculo, criterios de compatibilidad y responsabilidad del envío con advertencia. Ver [Premisas](./06_planificacion_premisas.md).

![Aviso legal y envío de receta](./capturas/tecnico_04_enviar_receta_aviso_legal.png)

*Captura de referencia: aviso legal y envío de receta.*

---

### 5.5. Listado y uso de recetas

El módulo Recetas permite consultar recetas existentes, marcarlas como favoritas, revisar más información, editar componentes y reutilizar una receta ya creada.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TEC-LRE-01 | Listado de recetas | Muestra recetas con estado de aplicación, nombre y componentes. | El técnico consulta recetas disponibles. |
| TEC-LRE-02 | Favoritos | Las recetas pueden marcarse con estrella. | El técnico identifica recetas frecuentes o relevantes. |
| TEC-LRE-03 | Más información | Modal con fecha de creación y rango de fecha de aplicación. | El usuario revisa metadatos de la receta. |
| TEC-LRE-04 | Utilizar receta | Acción para reutilizar una receta existente. | Se agiliza la prescripción a partir de recetas previas. |
| TEC-LRE-05 | Crear nueva receta | Acción fija inferior para iniciar el alta de receta. | El técnico puede crear nuevas prescripciones desde el listado. |

![Listado de recetas y más información](./capturas/tecnico_05_listado_recetas.png)

*Captura de referencia: listado de recetas y modal de más información.*

---

### 5.6. Filtros de creación de receta

Durante la creación de recetas, el técnico puede filtrar por proyectos, cultivo, variedad, parcelas y motivo de la actuación, incluyendo favoritos, malas hierbas, plagas y enfermedades.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TEC-FIL-01 | Proyecto | Selector de proyectos con opción Todas. | La receta se limita a uno o varios proyectos. |
| TEC-FIL-02 | Cultivo y variedad | Selectores para cultivo y variedad. | La receta se ajusta al tipo de cultivo. |
| TEC-FIL-03 | Parcelas | Listado de parcelas con opción Todas. | El técnico define el alcance parcelario. |
| TEC-FIL-04 | Motivo | Clasificación por favoritos, malas hierbas, plagas y enfermedades. | La receta queda asociada al motivo técnico de aplicación. |

![Filtros de creación de receta](./capturas/tecnico_06_crear_receta_filtros.png)

*Captura de referencia: filtros de creación de receta.*

---

### 5.7. Stock, almacenes y depósitos

El técnico dispone de acceso a Stock para consultar almacenes y depósitos, revisar productos, consultar históricos y registrar documentación asociada.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TEC-STO-01 | Acceso stock | Pantalla con opciones Almacenes y Depósitos. | El técnico selecciona el tipo de inventario a consultar. |
| TEC-STO-02 | Almacenes | Lista almacenes con número de productos y accesos visuales a consulta/histórico. | El técnico revisa existencias por almacén. |
| TEC-STO-03 | Detalle de almacén | Muestra productos, tamaño, cantidad y acceso a histórico. | El técnico consulta el estado de productos. |
| TEC-STO-04 | Histórico de producto | Modal con fecha, tamaño, cantidad y usuario responsable. | Existe trazabilidad de movimientos de producto. |
| TEC-STO-05 | Directo a oficina | Modal para agregar albarán y seleccionar proveedor. | Se documentan movimientos que requieren gestión administrativa. |
| TEC-STO-06 | Depósitos | Listado de depósitos con repostaje e histórico de producto. | El técnico consulta o registra movimientos de depósitos. |
| TEC-STO-07 | Repostar | Modal para seleccionar vehículo, introducir litros y agregar documentos. | El movimiento queda registrado con soporte documental. |

![Stock técnico - almacenes](./capturas/tecnico_07_stock_almacenes.png)

*Captura de referencia: stock técnico - almacenes.*

![Stock técnico - depósitos](./capturas/tecnico_08_stock_depositos.png)

*Captura de referencia: stock técnico - depósitos.*

---

### 5.8. Incidencias, muestras y tratamientos

La navegación del técnico incluye accesos a Incidencias y Muestras, y dentro de Tareas se muestra el acceso a Tratamientos. En las capturas aportadas no se desarrolla el detalle completo de estos flujos, por lo que se consideran módulos o flujos visibles pendientes de completar a bajo nivel cuando se disponga de pantallas específicas.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| TEC-PEN-01 | Incidencias | Acceso visible desde menú inferior. | Pendiente de confirmar si replica el flujo de partes de otros roles o incorpora permisos técnicos específicos. |
| TEC-PEN-02 | Muestras | Acceso visible desde menú inferior. | Pendiente de definir flujo detallado de consulta/registro de muestras para técnico. |
| TEC-PEN-03 | Tratamientos | Acceso visible desde el módulo Tareas. | Pendiente de definir alcance detallado de consulta, edición o seguimiento de tratamientos. |

> [!NOTE]
> **Módulos pendientes de detalle (TEC-PEN-01/02/03):** Incidencias, Muestras y el flujo de Tratamientos dentro de Tareas están visibles en navegación, pero requieren definición de bajo nivel si su comportamiento difiere del resto de roles.
