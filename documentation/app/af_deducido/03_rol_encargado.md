# 03. Rol Encargado (Parte 1 de 2)

## 4. Descripción funcional del rol Encargado

El rol Encargado amplía la operativa de campo con funciones de coordinación y control. Además de registrar tareas propias, puede gestionar tareas de trabajadores, diario de cuadrillas, validaciones, tratamientos, riegos, muestreos, puntos fijos, stock, almacenes, depósitos e incidencias.

> [!NOTE]
> **Documento dividido en dos partes** para respetar el límite de tamaño:
> - **Parte 1 (este fichero):** apartados **4.1 a 4.6** — inicio, ajustes, diario, muestreos, tratamientos y riego.
> - **[Parte 2 — Cuadrillas, trabajador, validaciones y stock](./03b_rol_encargado_cuadrillas.md):** apartados **4.7 a 4.12**.

> [!NOTE]
> Los identificadores funcionales (ENC-NAV, ENC-AJU, ENC-DIA, ENC-MUE, ENC-TRA, ENC-RIE) se describen por módulo en la tabla de cada apartado.

---

### 4.1. Inicio, navegación y acceso a tareas

La pantalla de Inicio del Encargado mantiene el mapa operativo como punto central y añade accesos a módulos de gestión. Desde Tareas puede seleccionar el tipo de tarea o flujo a ejecutar, con indicadores de pendientes para validaciones o tareas que requieren atención.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-NAV-01 | Mapa operativo | Muestra la explotación sobre mapa satélite, límites de parcelas y marcadores de actuación. | El encargado consulta el estado geográfico de la explotación. |
| ENC-NAV-02 | Menú inferior | Incluye Inicio, Tarea, Incidencias, Tratamientos y Stock. | El encargado accede a los módulos de supervisión y gestión. |
| ENC-NAV-03 | Acciones rápidas | El menú flotante permite abrir acciones vinculadas a incidencias, tratamientos y otros elementos de campo. | Se reduce el tiempo de acceso a tareas frecuentes. |
| ENC-NAV-04 | Selector de tipo de tarea | Incluye Aplicar tratamiento, Diario del encargado, Diario del trabajador, Diario de cuadrillas y Validaciones. | El usuario selecciona el flujo operativo a iniciar. |
| ENC-NAV-05 | Asignación de tratamiento | Tras seleccionar un tratamiento, puede elegir uno o varios operarios y enviarlo. | El tratamiento queda asignado a los trabajadores correspondientes. |

![Inicio encargado y acceso a tareas](./capturas/encargado_01_inicio_tareas.png)

*Captura de referencia: inicio del encargado, tareas y asignación de tratamiento.*

---

### 4.2. Información personal y ajustes

El apartado de Ajustes muestra los datos personales del encargado, su rol, el proyecto asignado y las campañas disponibles.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-AJU-01 | Datos personales | Muestra fotografía, nombre y apellidos, email y rol Encargado. | El usuario revisa la información asociada a su cuenta. |
| ENC-AJU-02 | Proyecto y campañas | Muestra la explotación y campañas como Olivo 2023 y Olivo 2024. | El encargado identifica el contexto activo de trabajo. |

![Puntos fijos, detalle y ajustes](./capturas/encargado_02_puntos_fijos_ajustes.png)

*Captura de referencia: puntos fijos, detalle y ajustes del encargado.*

---

### 4.3. Diario del encargado

El Diario del encargado permite registrar tareas propias del responsable de campo y operaciones específicas como registros de riego, pluviómetro o puntos fijos.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-DIA-01 | Calendario | Permite seleccionar día y consultar el total de horas del mes. | El encargado accede a la actividad diaria. |
| ENC-DIA-02 | Lista de tareas | Muestra acciones del día: aplicar tratamiento, registro de riego, registro de pluviómetro, puntos fijos y tareas de encargado. | El usuario consulta o añade registros operativos. |
| ENC-DIA-03 | Registro de pluviómetro | Modal para introducir cantidad en ml y guardar. | Se registra la medición asociada al día. |
| ENC-DIA-04 | Envío a validación | El listado diario incluye envío para validación. | El diario queda remitido para revisión cuando aplique. |

![Diario de encargado](./capturas/encargado_03_diario_encargado.png)

*Captura de referencia: diario del encargado y registro de pluviómetro.*

---

### 4.4. Registro de muestreos y puntos fijos

El encargado puede consultar registros de puntos fijos y crear nuevos muestreos seleccionando ubicación sobre mapa, fecha, tipo de sensor y resumen del parte.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-MUE-01 | Listado de puntos fijos | Muestra registros por más recientes o por campaña, con filtros temporales. | El encargado consulta muestras registradas. |
| ENC-MUE-02 | Detalle de punto fijo | Muestra tipo, humedad, viento, lluvia y ubicación en mapa. | El usuario revisa la medición completa. |
| ENC-MUE-03 | Nuevo muestreo | Permite seleccionar sensor en mapa, elegir fecha y completar resumen del parte. | Se genera un nuevo registro de muestreo. |
| ENC-MUE-04 | Confirmación | Tras enviar, se muestra modal de registro completado correctamente. | El usuario recibe confirmación de alta. |

![Registrar muestreo](./capturas/encargado_04_registrar_muestreo.png)

*Captura de referencia: registro de muestreo.*

---

### 4.5. Tratamientos e histórico

El encargado puede aplicar tratamientos, seleccionar rango de fechas, vehículos, aperos, parcelas y hectáreas; además dispone de un histórico de tratamientos activos e inactivos.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-TRA-01 | Aplicar tratamiento | Solicita fecha de realización, apero, vehículo, resumen por cuba, tanques, productos, observaciones, parcelas y hectáreas. | El tratamiento queda registrado con recursos, productos y superficie. |
| ENC-TRA-02 | Selectores múltiples | Los selectores de apero y vehículo permiten seleccionar varios elementos. | El encargado vincula todos los medios utilizados. |
| ENC-TRA-03 | Histórico activo/inactivo | Lista tratamientos por estado, con filtro, cubas aplicadas y tiempo restante. | El encargado controla tratamientos abiertos y cerrados. |
| ENC-TRA-04 | Finalizar o reabrir | Permite finalizar tratamientos activos, forzar finalización con confirmación o reabrir inactivos. | El estado del tratamiento se actualiza con confirmación previa. |

![Aplicar tratamiento encargado](./capturas/encargado_05_aplicar_tratamiento.png)

*Captura de referencia: aplicar tratamiento del encargado.*

![Histórico de tratamientos](./capturas/encargado_06_historico_tratamientos.png)

*Captura de referencia: histórico de tratamientos.*

---

### 4.6. Registro de riego

El registro de riego permite seleccionar el sector de riego en mapa, añadir horas, horas extra, tratamiento/abonos, velocidad de aplicación y observaciones.

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| ENC-RIE-01 | Selección de sector | El usuario selecciona el sector de riego sobre mapa. | El registro queda asociado al sector correcto. |
| ENC-RIE-02 | Horas y resumen | Permite introducir horas/minutos y muestra resumen por sector. | Se documenta el tiempo y caudal del riego. |
| ENC-RIE-03 | Tratamiento de riego | Permite añadir abonos desde listado y seleccionar velocidad de aplicación. | El riego incorpora tratamiento asociado cuando proceda. |
| ENC-RIE-04 | Confirmación | Muestra modal de registro completado correctamente. | El usuario confirma que el riego se ha guardado. |

![Registrar riego](./capturas/encargado_07_registrar_riego.png)

*Captura de referencia: registro de riego.*

---

> Continúa en **[Rol Encargado (Parte 2 de 2) — Cuadrillas, trabajador, validaciones y stock](./03b_rol_encargado_cuadrillas.md)**, apartados 4.7 a 4.12.
