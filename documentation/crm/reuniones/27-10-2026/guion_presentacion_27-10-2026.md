# Guión Ejecutivo para Reunión de Seguimiento — 27 de Octubre de 2026

* **Hora fijada**: 11:00 h  
* **Participantes esperados**: Francisco Javier Rodríguez (Paco), José Ramón Martín, Miriam, Daniel Villalta, Iván Castillo Calle.  
* **Entorno de Demostración Local**: `http://localhost:4200` (`admin@laborebox.com` / `password`).  
* **Objetivo de la sesión**: Demostrar correcciones de la sesión anterior, presentar el nuevo módulo de Fitosanitarios/Productos exigido por normativa y —según el clima de la reunión— exhibir el trabajo extra adelantado (Depósitos, navegación dedicada por rol y tablas avanzadas).

---

## 🔍 Mapa de Datos de la Demo: Reales vs Mocks y Tareas en ClickUp

Para que tengas absoluto control durante la presentación si preguntan por el origen de los datos de cada pantalla:

| Módulo / Pantalla | Origen de Datos | Estado en Tablero ClickUp (API) | Tareas de ClickUp Vinculadas | Causa Técnica / Justificación ante el Cliente |
| :--- | :---: | :---: | :--- | :--- |
| **Activos y Maquinaria** (`/assets`) | 🟢 **REAL** | **Terminado / Desplegado** | *Endpoints de Flota y Maquinaria* | Conectado a la API externa. Se muestran los registros reales de maquinaria agrícola y vehículos. |
| **Sujetos y Proveedores** (`/subjects`, `/providers`) | 🟢 **REAL** | **Terminado / Desplegado** | *Endpoints de Perfiles de Proveedores* | Conectado a `/api/supplier-profiles/list` con paginación de servidor y persistencia activa. |
| **Fitosanitarios** (`/products` tab 1) | 🟠 **MOCK** | 🟡 **PENDIENTE CRM**<br/>🔄 *Rev. Interna* | • `ENDPOINTS DE CATÁLOGO DE FITOSANITARIOS OFICIALES` (*PENDIENTE CRM*)<br/>• `IMPORTACIÓN DE FITOSANITARIOS, MAPEO CSV Y CÓDIGO LARAVEL` (*REVISIÓN INTERNA*)<br/>• `CATÁLOGOS MAESTROS DE PRODUCTOS A NIVEL UNIVERSO` (*REVISIÓN INTERNA*) | El frontend está 100% implementado y validado. La API externa aún no expone el endpoint porque el catálogo oficial y sus campos normativos (Directiva 2027) están pendientes de validación con el cliente en esta reunión antes de fijar la importación definitiva en BD. |
| **Fertilizantes** (`/products` tab 2) | 🟠 **MOCK** | 🟡 **PENDIENTE CRM** | • `ENDPOINTS DE FERTILIZANTES Y ENMIENDAS ORGÁNICAS` (*PENDIENTE CRM*) | Frontend listo (fórmulas NPK, riquezas y densidades). Los endpoints de consulta esperan la aprobación de tipos de fertilizante por el cliente. |
| **Productos Generales** (`/products` tab 3) | 🟠 **MOCK** | 🟡 **PENDIENTE CRM** | • `ENDPOINTS DE PRODUCTOS GENERALES, HERRAMIENTAS Y REPUESTOS` (*PENDIENTE CRM*) | Módulo de insumos y repuestos listo en front; API en espera de validación de tipologías con CRM. |
| **Depósitos / Tanques** (`/projects/:id` Depósitos) | 🟠 **MOCK** | 🟡 **PENDIENTE CRM**<br/>🔄 *Rev. Interna* | • `ENDPOINTS DE DEPÓSITOS Y TANQUES DE PROYECTO` (*PENDIENTE CRM*)<br/>• `MODELO DE PERSISTENCIA PARA DEPÓSITOS Y TANQUES` (*REVISIÓN INTERNA*) | Módulo adelantado proactivamente en front para trazabilidad de insumos. En backend el modelo relacional está en revisión técnica y la exposición de endpoints en espera de validación CRM. |
| **Almacenes y Stocks** (`/stock`) | 🟠 **MOCK** | 🔵 **EN CURSO**<br/>🔄 *Rev. Interna* | • `ENDPOINTS DE ALMACENES DE PROYECTO` (*EN CURSO*)<br/>• `MODELO DE PERSISTENCIA PARA ALMACENES FÍSICOS` (*REVISIÓN INTERNA*)<br/>• `STOCKS, ALBARANES Y CONTROL DE MOVIMIENTOS` (*REVISIÓN INTERNA*) | Desarrollo activo en backend. Se utiliza maqueta reactiva en front para validar el flujo operativo de almacén antes de la conexión final. |
| **Amortizaciones de Activos** (Detalle Activo) | 🟠 **MOCK** | 🟣 **ACLARAR CON CLIENTE** | • *Definición de fórmulas analíticas de imputación de costes* | Pendiente de consensuar con José Ramón y Miriam la fórmula contable exacta de reparto hora/mes por proyecto. |

> 📌 **Anotación Clave para la Reunión (Argumentario de Respaldo)**:  
> Si durante la presentación el cliente o la dirección preguntan por qué en **Fitosanitarios**, **Fertilizantes** o **Depósitos** se muestran datos fijos/simulados:  
> *"La interfaz de usuario, la arquitectura de componentes y los contratos DTO están totalmente desarrollados y listos en Frontend. En el tablero de desarrollo (ClickUp), las tareas de API correspondientes se encuentran deliberadamente en estado **PENDIENTE CRM** y los modelos en **REVISIÓN INTERNA** porque precisamente en esta sesión de hoy queríamos validar con vosotros los campos clave (campos oficiales del registro MAPA, formulaciones NPK y capacidades de tanques) para que el backend congele el modelo definitivo y no tengamos que rehacer migraciones de base de datos."*

---

## Checklist Rápido Pre-Reunión (Antes de compartir pantalla)
- [ ] Servidor frontend corriendo (`npm run start` activo en `localhost:4200`).
- [ ] Sesión iniciada y navegador limpio a pantalla completa (F11 o zoom adecuado al 100%).
- [ ] Pestañas de respaldo abiertas:
  - Pestaña 1: Menú `/products` (Fitosanitarios y Fertilizantes).
  - Pestaña 2: Menú `/assets` (Activos reales).
  - Pestaña 3: Menú `/projects` (Detalle de un proyecto con Depósitos).
  - Pestaña 4: Menú `/providers` o `/subjects` (Filtro multiselect y alta).

---

## Estructura y Flujo de la Presentación

```mermaid
graph TD
    A["Fase 1: Recapitulación 01/10 (3 min)<br/>Lo visto por encima en la sesión anterior"] --> B["Fase 2: Problemas Detectados y Corregidos (7 min)<br/>Activos reales + Contratos aligerados + Cuadrilla"]
    B --> C["Fase 3: Alcance Previsto para Hoy (15 min)<br/>Fitosanitarios/Fertilizantes (Normativa 2027) + Subcuentas 400"]
    C --> D["Fase 4: Mejoras que Superaban el Alcance (10 min)<br/>Depósitos + Sección 'En test interno' + Multiselect"]
    D --> E["Fase 5: Ruegos y Cierre (5 min)<br/>Validación de campos técnicos y Cronograma"]
```

---

## Fase 1: Lo visto por encima en la reunión anterior (01/10/2026) — 3 min

### Apertura y puesta en situación verbal:
> *"Buenos días a todos. Antes de meternos en materia de pantalla, hagamos un rápido repaso de dónde venimos:*  
> *En la sesión del 1 de octubre estuvimos revisando por encima la arquitectura general del sistema: el módulo de Sujetos y Entidades administrativas, la primera aproximación de los contratos laborales de personal y cuadrillas, y una primera maqueta conceptual de maquinaria y activos.*  
> *En aquella reunión surgieron dudas operativas muy importantes: se vio que la ficha de contratos era excesivamente densa para el trabajo en campo, los activos aún no reflejaban la flota real del backend y se debatió a fondo cómo debía imputarse el diario de cuadrilla para servicios de terceros. Hoy venimos con los deberes hechos en esos tres frentes."*

---

## Fase 2: Problemas detectados en la sesión anterior y cómo se han corregido — 7 min

### 2.1. Activos y Maquinaria: Datos 100% Reales de Producción `[DATOS REALES: BACKEND]`
* **Qué se detectó el 01/10**: La pantalla de maquinaria mostraba datos simulados (mocks) o registros vacíos sin conectar al servidor.
* **Cómo se ha corregido**:
  * Retirada total de mocks: integración directa con los endpoints de activos de producción.
  * Se han fijado por defecto a **0** los campos de **valor residual** y **horas anuales estimadas** para evitar cálculos erróneos si no se rellenan.
* **Dónde hacer clic**: Ir a la opción de menú **Activos** (`/assets`).
* **Qué mostrar en pantalla**:
  * Listado paginado de maquinaria real de la explotación (Cosechadora New Holland, tractores John Deere, turismos).
  * Abrir modal de edición de un tractor o cosechadora y mostrar los campos técnicos y económicos.

![Pantalla de Activos y Maquinaria Conectada a Backend Real](./img/01_activos.png)

* **Comentario clave a destacar**:
  > *"Como nos comprometimos, los activos ya no son datos de prueba. Están conectados directamente a la API externa con la flota real, permitiendo imputar horas de uso y amortizaciones analíticas por proyecto."*

### 2.2. Ficha de Sujetos y Contratos: Alta Aligerada `[DATOS REALES: BACKEND]`
* **Qué se detectó el 01/10**: Exceso de burocracia y campos obligatorios al dar de alta a un trabajador, lo que hacía inviable el registro rápido de personal temporal o de campo.
* **Cómo se ha corregido**:
  * Se permite guardar el sujeto con sus datos identificativos básicos sin forzar la creación simultánea de contratos.
  * Desacoplamiento de las condiciones económicas a un componente independiente de **Tarifas** (`app-contract-rates`).
* **Dónde hacer clic**: Menú **Sujetos** (`/subjects`) ➔ Abrir un sujeto ➔ Pestaña **Contratos**.
* **Comentario clave a destacar**:
  > *"Hemos limpiado la fricción en el alta: el encargado puede dar de alta un trabajador en 30 segundos con lo básico, y la parte de contratos y tarifas salariales se gestiona en su propio bloque modular sin bloquear la operativa."*

### 2.3. Aclaración Conceptual: Diario de Cuadrilla (Servicios Externos)
* **Qué se detectó el 01/10**: La propuesta inicial pretendía que en campo se fichara máquina por máquina y operario por operario de empresas proveedoras de servicios.
* **Cómo se ha corregido (Alineación verbal)**:
  * Se asume el criterio operativo del cliente: en la app móvil no se registrarán matrículas ni personas de subcontratas.
  * Se registra la labor contratada, precio unitario/hora pactado y la foto del albarán de entrega del servicio.
* **Comentario clave a destacar**:
  > *"Vuestro criterio quedó perfectamente fijado: cero burocracia en campo para servicios externos. La app móvil imputará el servicio global albaraneado contra la tarifa acordada con el proveedor."*

---

## Fase 3: Cosas previstas como compromiso principal para esta reunión — 15 min

### 3.1. Catálogo Oficial de Fitosanitarios `[DATOS MOCK: PENDIENTE CRM EN CLICKUP]`
* **Objetivo normativo**: Cumplimiento de la **Directiva Europea de Fitosanitarios (1 de enero de 2027)** y alimentación directa del **Cuaderno de Campo Digital (SIEX)**.
* **Dónde hacer clic**: Menú lateral **Productos** (`/products`) ➔ Pestaña **Fitosanitarios**.
* **Qué mostrar en pantalla**:
  * Buscador rápido por Nombre Comercial y Nº de Registro Oficial del Ministerio (MAPA).
  * Columnas maestras: Materia Activa, Fabricante, Estado de Autorización.
  * Abrir modal **Detalle / Ficha Técnica**: dosis autorizadas por cultivo, plazos de seguridad (días de reentrada) y condiciones de aplicación.

![Catálogo de Fitosanitarios y Búsqueda por Registro](./img/02_fitosanitarios.png)

* **Comentario clave a destacar**:
  > *"Aquí tenéis la entrega principal comprometida para hoy: el Catálogo de Fitosanitarios. Está concebido para cumplir al 100% con la exigencia europea de 2027. Al registrar los tratamientos en campo, el sistema validará automáticamente si la materia activa y la dosis están autorizadas para ese cultivo, ahorrando horas de papeleo en el cuaderno de explotación."*

### 3.2. Catálogo de Fertilizantes y Productos Generales `[DATOS MOCK: PENDIENTE CRM EN CLICKUP]`
* **Dónde hacer clic**: Pestaña **Fertilizantes** y pestaña **Productos Generales**.
* **Qué mostrar en pantalla**:
  * Pestaña Fertilizantes: formulaciones N-P-K (Nitrógeno, Fósforo, Potasio), riqueza garantizada, densidad y tipo (líquido/sólido).
  * Pestaña Productos Generales: insumos auxiliares, herramientas, trampas y repuestos.

![Catálogo de Fertilizantes con Formulaciones NPK](./img/03_fertilizantes.png)

* **Comentario clave a destacar**:
  > *"Hemos segregado físicamente los abonos de los fitosanitarios porque su unidad de medida y trazabilidad nutricional son diferentes. Todo queda organizado bajo el menú de Productos."*

### 3.3. Punto Abierto de Arquitectura: Subcuentas Contables (400/410)
* **Qué plantear a la mesa**:
  * Un proveedor se asigna a nivel de Proyecto, pero dentro de un mismo proyecto pueden coexistir múltiples entes administrativos (sociedades), cada uno con su subcuenta contable 400/410 propia.
* **Comentario clave a destacar**:
  > *"Antes de cerrar la persistencia en base de datos, queremos validar con vosotros vuestra preferencia contable: ¿preferís fijar la subcuenta 400 al vincular el proveedor al proyecto o definir una tabla de subcuentas por sociedad directamente en la ficha del proveedor? Lo tenemos completamente acotado para aplicarlo en este sprint."*

---

## Fase 4: Mejoras realizadas que superaban el alcance previsto — 10 min
*(Utilizar este bloque para demostrar capacidad de anticipación y alto valor añadido)*

### 4.1. Gestión de Depósitos y Tanques por Proyecto `[DATOS MOCK: PENDIENTE CRM EN CLICKUP]`
* **Por qué se adelantó**: Para aplicar fertilizantes líquidos y caldos fitosanitarios en campo se requiere conocer la capacidad física y stock de las cubas y tanques donde se almacenan.
* **Dónde hacer clic**: Menú **Proyectos** (`/projects`) ➔ Seleccionar proyecto ➔ Pestaña **Depósitos** (`tanks-tab`).
* **Qué mostrar**:
  * Listado de depósitos (gasoil, abonos líquidos, cubas de mezcla).
  * Modal de alta: capacidad máxima en litros/kilos, producto asignado y nivel actual.

![Pestaña de Depósitos y Tanques en Proyecto](./img/04_depositos_proyecto.png)

* **Comentario clave a destacar**:
  > *"Esto no estaba en el compromiso estricto de hoy, pero vimos que para cerrar el círculo del cuaderno de campo necesitábamos los tanques físicos. Hemos adelantado toda la interfaz y contratos DTO de depósitos por proyecto."*

### 4.2. Nueva Sección «En test interno» en el Menú Lateral `[DATOS REALES: BACKEND]`
* **Por qué se adelantó**: Para no obligar al usuario a ir siempre a la lista masiva de Sujetos y filtrar a mano, y para no contaminar el menú estándar con opciones en fase de validación.
* **Dónde hacer clic**: Menú lateral izquierdo ➔ Desplegar la nueva sección **«En test interno»**:
  * Clic en **Proveedores** (`/providers`).
  * Clic en **Clientes** (`/customers`).
  * Clic en **Entes administrativos** (`/entities`).
* **Qué mostrar**:
  * Al hacer clic en "Nuevo Proveedor", el rol `Proveedor` ya viene preseleccionado y bloqueado para impedir errores de marcado.
  * Paginación resuelta directamente por servidor (`/api/supplier-profiles/list`).

![Listado Dedicado de Proveedores con Paginación de Servidor](./img/05_proveedores.png)

* **Comentario clave a destacar**:
  > *"Hemos creado la sección 'En test interno' para aislar mejoras adelantadas: accesos directos por rol con formularios inteligentes que preasignan el perfil correspondiente de forma automática y transparente."*

### 4.3. Nuevo Filtro Multiselección Dinámico en Cabeceras de Tabla `[DATOS REALES: BACKEND]`
* **Dónde hacer clic**: Volver a la lista general de **Sujetos** (`/subjects`).
* **Qué mostrar**:
  * En la cabecera de la columna **"Tipo de sujeto"**, hacer clic en el filtro flotante.
  * Marcar simultáneamente `Proveedor` y `Cliente`.
  * La tabla filtra en tiempo real sin recargar página y ofrece botón para limpiar filtros.

---

## Fase 5: Ruegos, Preguntas y Compromisos Siguiente Fase — 5 min

1. **Validación de Fitosanitarios**:
   * Preguntar a Miriam y José Ramón si las columnas y la ficha técnica cubren todos los datos requeridos para sus tratamientos habituales.
2. **Definición de Subcuentas 400**:
   * Tomar nota de su criterio contable para enlazar los entes y proveedores.
3. **Seguimiento del Cronograma**:
   * Recordar a Iván Castillo el envío formal por email a José Ramón del documento del cronograma general (fecha horizonte del proyecto: **30 de marzo**).
4. **Próxima Sesión (Noviembre)**:
   * Conexión final de almacenes, albaranes y movimientos de stock.

---

## Respuestas Rápidas ante Posibles Preguntas Técnicas

* **¿Por qué en Fitosanitarios o Depósitos se ven datos de ejemplo?**
  * *Respuesta*: *"Frontend y contratos DTO están 100% terminados. En ClickUp las tareas de backend están catalogadas como **PENDIENTE CRM** precisamente a la espera de validar hoy con vosotros los campos normativos antes de congelar las tablas de base de datos definitivas."*
* **¿Por qué en Proveedores no puedo ordenar por nombre en la cabecera?**
  * *Respuesta*: *"El endpoint especializado de perfiles del backend prioriza la paginación de servidor ultrarrápida; la ordenación dinámica en base de datos entrará en cuanto el backend active el sort en ese controlador."*
* **¿Cuándo veremos el Diario de Cuadrilla en la app móvil?**
  * *Respuesta*: *"El equipo móvil trabaja con estos mismos contratos de API y tarifas. En la próxima demo conjunta mostraremos el flujo cerrado desde el teléfono hasta la imputación en proyecto."*
* **¿Qué ocurre si un fitosanitario se da de baja en el ministerio?**
  * *Respuesta*: *"Se marca como inactivo para bloquear nuevas aplicaciones en parcelas, pero se conserva íntegro en el histórico de tratamientos ya realizados."*
