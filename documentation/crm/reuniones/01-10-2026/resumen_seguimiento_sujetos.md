# Acta y Resumen Ejecutivo — Seguimiento (Revisión de Sujetos)

**Fecha**: 1 de octubre de 2026 (09:11 - 10:10 h) · 58 min 35 s  
**Participantes**: Francisco Javier Rodríguez (Paco), José Ramón Martín, Miriam, Daniel Villalta, Iván Castillo Calle.  
**Transcripción completa**: [Laborebox - Seguimiento (Revisión de sujetos).md](./Laborebox%20-%20Seguimiento%20%28Revisi%C3%B3n%20de%20sujetos%29.md)

---

## 1. Objetivo y Resumen General

La sesión se centró en coordinar el modelo funcional y técnico entre **Sujetos, Proveedores (servicios externos y ETT), Activos/Maquinaria y Tareas**, definiendo cómo deben tarifarse e imputarse los costes en el **Diario de Cuadrilla** para que la información fluya correctamente hacia la contabilidad analítica por proyecto, ente administrativo y campaña, sin asfixiar la operativa de campo.

Se alcanzaron acuerdos de criterio esenciales (los servicios externos se imputan por **tarea + tarifa de proveedor**, sin obligar al fichaje nominal de operarios ni maquinaria ajena) y se identificaron tanto el contexto regulatorio urgente (directiva europea de **fitosanitarios para el 1 de enero de 2027 / cuaderno de campo digital**) como la necesidad de resolver la vinculación contable multi-sociedad.

---

## 2. Puntos Clave Tratados

### 2.1. Proveedores y Cuadrillas Externas (ETT)
* Análisis inicial del alta de trabajadores de ETT (coste/hora), vinculación del proveedor al proyecto y cuadro de tarifas asociadas. <small style="color: #6b7280;">[00:11 – 00:49]</small>
* José Ramón detalla la casuística de las 3 unidades de tarificación habituales en tareas de proveedores: por hora (ej. cosechadora cabalgadora a 180 €/h), por kilo (ej. 3 céntimos/kg) o por superficie (ej. 450 €/ha). <small style="color: #6b7280;">[01:11 – 05:58]</small>
* Confirmación de catálogo: no se crean tareas ad-hoc por persona o incidencia; las tareas base ya están codificadas (101 recolección, 102 manijero...) y la tarifa se vincula al proveedor. <small style="color: #6b7280;">[27:40 – 30:07]</small>
* Procedimiento de cómputo para personal de ETT en el diario de campo: se imputa la tarea seleccionando el proveedor y el número de operarios; el sistema multiplica automáticamente por las horas de jornada y la tarifa horaria pactada. <small style="color: #6b7280;">[32:42 – 34:30]</small>

### 2.2. Maquinaria y Activos: Servicios Integrales vs Alquiler Puro
* Debate sobre la unidad de imputación hombre-máquina: Miriam y José Ramón aclaran que la tarea externa (ej. *recolección con buggy* o *transporte de tolva*) ya engloba conjuntamente el vehículo y al operario en un único precio cerrado. <small style="color: #6b7280;">[10:54 – 12:35]</small>
* Excepciones operativas (ej. chófer habitual de baja sustituido por externo): se gestionan configurando una tarea complementaria específica (*chófer de máquina*) sin desvirtuar la tarifa base. <small style="color: #6b7280;">[13:12 – 14:00]</small>
* Regla técnica de internacionalización: se descarta tajantemente deducir el comportamiento de una tarea a partir de su *nombre o descripción* (al ser multilingüe provocaría fallos); debe resolverse siempre por códigos numéricos (101, 102...) o propiedades tipadas. <small style="color: #6b7280;">[16:19 – 17:14]</small>
* Propuesta inicial de Paco de añadir *2 checks por campo de tarifa* (aplica a trabajador / aplica a máquina); descartada por sobrecargar la operativa de campo. <small style="color: #6b7280;">[22:12 – 23:34]</small>
* Distinción de negocio entre **Proveedor de Servicios** (aporta máquina + chófer a precio cerrado en la tarea) y **Proveedor de Alquiler** (arrendamiento mensual de una máquina para uso por operarios propios). <small style="color: #6b7280;">[42:33 – 43:45]</small>
* Criterio para maquinaria alquilada al mes vs propia: se modela como activo del sistema. Las horas reportadas por el trabajador propio distribuyen el coste fijo de arrendamiento, amortización y seguros entre las explotaciones. <small style="color: #6b7280;">[43:53 – 46:17]</small>

### 2.3. Diario de Cuadrilla y Operativa en Campo
* Simplificación en campo: Miriam y José Ramón exponen que el maquinista externo no tiene app móvil ni ficha individualmente; el encargado únicamente registra la tarea del proveedor en el diario y adjunta una fotografía del albarán de trabajo. José Ramón subraya la inviabilidad de registrar matrículas de máquinas ajenas en cuadrillas de 20 vehículos. <small style="color: #6b7280;">[25:38 – 27:06]</small>

### 2.4. Integración Contable Multi-Sociedad y Vigencias
* Demostración de pantalla por Daniel Villalta y validación de las vigencias temporales (inicio y fin) en tarifas de proyectos para mantener el histórico contable ante revisiones de precios o convenios. <small style="color: #6b7280;">[08:06 – 09:33 · 38:36 – 40:35]</small>
* Detección del conflicto multientidad: un proveedor se asocia a nivel de Proyecto, pero dentro del proyecto operan varios Entes Administrativos (sociedades fiscales independientes). Cada sociedad requiere asignar una subcuenta contable propia (cuenta 400/410) para el mismo proveedor. <small style="color: #6b7280;">[50:00 – 52:33]</small>

### 2.5. Arquitectura de Sujetos: Empresa Universo y Configuración General
* Se acuerda incorporar la opción **Configuración general de la explotación** para activar el modelo simple (costes por tarea cerrada) o el granular (checks por máquina/trabajador), garantizando la flexibilidad del producto para futuros clientes sin penalizar a Agrogenil. <small style="color: #6b7280;">[36:58 – 39:46]</small>
* Se introduce el concepto de **Empresa Universo** en Sujetos como ente administrativo paraguas global (**Agrogenil**). Los gastos no imputables a una sociedad concreta van contra este sujeto global. <small style="color: #6b7280;">[47:08 – 48:52]</small>
* El criterio de reparto de los costes a nivel universo se definirá más adelante al abordar la cuenta de pérdidas y ganancias. <small style="color: #6b7280;">[48:52 – 49:27]</small>

---

## 3. Aciertos

1. **Simplificación radical de maquinaria externa en el Diario de Cuadrilla** <small style="color: #6b7280;">[25:38 – 27:06]</small>:
   * No se obliga a los encargados a localizar matrículas ni gestionar activos ajenos. La tarea contratada engloba implícitamente máquina y chófer, respaldada por la foto del albarán.
2. **Tratamiento unificado de costes de maquinaria alquilada** <small style="color: #6b7280;">[43:53 – 46:17]</small>:
   * La maquinaria alquilada al mes se modela como activo para que sus horas trabajadas permitan prorratear arrendamiento, amortización y seguro como un activo propio.
3. **Control temporal mediante vigencia de tarifas** <small style="color: #6b7280;">[08:06 – 09:33 · 38:55 – 39:18]</small>:
   * Confirmación de que las tarifas de tareas asociadas a proveedores en un proyecto cuentan con fechas de inicio y fin, preservando el histórico ante cambios de campaña.
4. **Enfoque de producto adaptable y configurable** <small style="color: #6b7280;">[39:18 – 40:35]</small>:
   * Preservar la arquitectura necesaria mediante la futura *Configuración general de la explotación*, permitiendo alta parametrización sin penalizar la simplicidad operativa actual.

---

## 4. Errores Detectados en Reunión

1. **Sobrediseño en partes de trabajo de servicios externos** <small style="color: #6b7280;">[10:54 – 12:35]</small>:
   * Asumir que el operario externo o la máquina del proveedor debían registrarse con fichaje nominal o checks individuales (propuesta de 2 checks por tarifa en 22:12). En campo eso es inmanejable.
2. **Exceso de burocracia en el alta de personal ETT** <small style="color: #6b7280;">[27:40 – 29:30]</small>:
   * Exigir formularios contractuales extensos para cuadrillas temporales cuando el negocio únicamente requiere número de personas, horas y tarifa horaria negociada (*"¿Por qué estás pidiendo tanto?"*).
3. **Uso residual de Mocks en Activos** <small style="color: #6b7280;">[57:19 – 57:40]</small>:
   * Mención expresa de Paco confirmando que el frontend continuaba usando datos simulados (`mockData`) para activos a pesar de que el backend ya disponía de los endpoints operativos.

---

## 5. Deuda Técnica Anotada (Apartado Independiente)

A raíz del análisis de la sesión, se registran los siguientes puntos de **deuda técnica** pendientes de resolución arquitectónica:

1. **Desconexión Contable Proveedor ↔ Ente Administrativo (Subcuentas 400/410)** <small style="color: #6b7280;">[50:00 – 52:33]</small>:
   * **Descripción**: La arquitectura actual solo vincula Proveedor con Proyecto. Como un proyecto agrupa varios entes/sociedades independientes, un mismo proveedor carece de mapeo para sus distintas cuentas contables (ej. cuenta `400.225` para la Sociedad A y `400.327` para la Sociedad B).
   * **Impacto**: Bloquea la exportación y cuadre analítico con los ERPs contables de cada sociedad.
2. **Riesgo Legal y de PRL en Cesión de Maquinaria Inter-Sociedades** <small style="color: #6b7280;">[46:42 – 46:53]</small>:
   * **Descripción**: Queda identificado el riesgo de Prevención de Riesgos Laborales si un trabajador contratado por la Sociedad A maneja maquinaria registrada a nombre de la Sociedad B sin existir contrato de cesión interempresas o subcontratación reglamentaria.
   * **Impacto**: Requiere añadir en fases posteriores validaciones o matrices de compatibilidad laboral/activo si la plataforma se comercializa a grupos empresariales complejos.
3. **Criterios de Prorrateo y Liquidación de la "Empresa Universo"** <small style="color: #6b7280;">[48:52 – 49:27]</small>:
   * **Descripción**: Los costes acumulados bajo el ente paraguas Agrogenil (Empresa Universo) no disponen de motor de imputación automatizado hacia las sociedades filiales.
   * **Impacto**: Deuda diferida hasta el desarrollo del módulo de Cuenta de Pérdidas y Ganancias (PyG).
4. **Desacoplamiento Estricto de Reglas de Negocio respecto al Idioma** <small style="color: #6b7280;">[16:19 – 17:14]</small>:
   * **Descripción**: Se prohíbe que cualquier módulo o filtro dependa de literales de texto para inferir comportamiento (ej. comprobar si el nombre contiene "tractor" o "cosechadora").
   * **Impacto**: Obliga a refactorizar y verificar que todas las tareas se identifiquen por códigos unívocos (101, 102...) y atributos booleanos o enums tipados.

---

## 6. Plan para la Siguiente Reunión (Fijada para el Martes 27 de octubre a las 11:00 h)

* Coordinación y compromisos de entrega para el 27 de octubre: <small style="color: #6b7280;">[56:40 – 58:19]</small>
  1. **Módulo de Fitosanitarios y Productos** <small style="color: #6b7280;">[56:59 – 57:35]</small>:
     * Presentar la primera propuesta del módulo cumpliendo la normativa europea de trazabilidad, almacenamiento y dosis, priorizando la sencillez en pantalla.
     * Contexto regulatorio: la directiva europea entra en vigor el **1 de enero de 2027** y exige el **cuaderno de campo digital (SIEX/CUE)**. El módulo es la pieza previa indispensable. <small style="color: #6b7280;">[53:32 – 54:49]</small>
  2. **Conexión Real de Activos** <small style="color: #6b7280;">[57:19 – 57:40]</small>:
     * Retirar definitivamente los mocks del frontend en el módulo de activos y enlazar con los endpoints del backend.
  3. **Modelo de Subcuentas Contables Proveedor-Sociedad** <small style="color: #6b7280;">[51:29 – 52:33]</small>:
     * Diseñar y presentar el modelo de datos e interfaz para parametrizar las subcuentas contables (400/410) del proveedor por cada ente administrativo vinculado al proyecto.
  4. **Ajuste definitivo del Diario de Cuadrilla** <small style="color: #6b7280;">[26:59 – 27:06]</small>:
     * Asegurar que el flujo de imputación de tareas externas en el diario de cuadrilla sea ágil (tarea + proveedor + foto de albarán).
  5. **Seguimiento y Cronograma** <small style="color: #6b7280;">[55:05 – 56:01 · 58:25 – 58:31]</small>:
     * Compromiso de actualizar el cronograma mensualmente (fecha límite horizonte: **30 de marzo**).
     * Acción de gestión: Iván Castillo debe enviar el documento de cronograma por correo a José Ramón.

---

## 7. Correcciones Realizadas sobre los Errores Detectados

1. **Retirada de mocks en Activos (Error 4) — [CORREGIDO AL 100%]**:
   * En el commit `6d37674` (*"Quitados los mocks de activos y conectado el backend"*), se desactivaron y comentaron todos los mocks de `mock-registry.ts` (`EndPoints.assetsList`, `mockProjectAssets`).
   * En el commit `f595970` se ajustaron los contratos reales con backend para valor residual y horas anuales (`default: 0`). El módulo opera 100% contra la API real.
2. **Simplificación en contratos y alta de sujetos (Error 2) — [CORREGIDO / REFACTORIZADO]**:
   * En el commit `fa1b1b6` (*"cambios requeridos en la pantalla de sujetos"*), se limpió el formulario de alta básica de sujetos desacoplando las pestañas de Contratos y Contactos.
   * Las tarifas salariales se extrajeron a un subcomponente especializado (`app-contract-rates`), eliminando la sobrecarga inline en `contract-form.component.html`.
3. **Imputación de servicios externos en campo (Error 1) — [CLARIFICADO / ENFOQUE MÓVIL]**:
   * Se clarificó la frontera tecnológica: el Diario de Cuadrilla corresponde a la aplicación móvil Flutter (`agrogenil-app`), mientras que en el CMS se mantuvo el modelo ágil de tarifas por tarea de proveedor (`project_provider_rates`), sin forzar selección individual de vehículos ni operarios externos.
4. **Subcuentas contables Proveedor ↔ Ente (Error 3) — [REGISTRADO COMO DEUDA TÉCNICA]**:
   * Se traslada formalmente a la sección de deuda técnica (punto 5.1). Continúa pendiente de modelado en base de datos y backend.

---

## 8. Grado de Cumplimiento de los Compromisos (Reunión del 27/10)

1. **Módulo de Fitosanitarios y Productos [CUMPLIDO AL 100%]** <small style="color: #6b7280;">[56:59 – 57:35]</small>:
   * Entregado en los commits `388349f` y `2994e95`:
     * Nueva sección en el sidebar (`/products`).
     * Catálogo maestro y ficha modal de **Fitosanitarios** (`phytosanitary-list`, `phytosanitary-detail-modal`).
     * Catálogo maestro y ficha modal de **Fertilizantes** (`fertilizer-list`, `fertilizer-form-modal`).
     * Catálogo de **Productos Generales** (`general-product-list`, `general-product-form-modal`).
2. **Conexión Real de Activos [CUMPLIDO AL 100%]** <small style="color: #6b7280;">[57:19 – 57:40]</small>:
   * Se retiraron los mocks locales en frontend y se conectaron los endpoints reales de backend (commit `6d37674`).
3. **Modelo de Subcuentas Contables Proveedor-Sociedad [NO CUMPLIDO / PENDIENTE]** <small style="color: #6b7280;">[51:29 – 52:33]</small>:
   * No se ha incorporado la matriz de subcuentas contables (cuentas 400/410) por cada ente administrativo en la asignación de proveedores del proyecto.
4. **Ajuste definitivo del Diario de Cuadrilla [MODELADO]** <small style="color: #6b7280;">[26:59 – 27:06]</small>:
   * Contratos y estructura de tarifas preparadas en web y backend (`prices json: { "HOUR": ..., "KG": ... }`) para alimentar la app móvil sin exigir datos nominales de maquinaria ajena.

---

## 9. Trabajo Extra no Previsto y Adelantado

Durante el periodo entre el 01/10 y el 27/10 se ejecutaron desarrollos de gran impacto que no estaban previstos en el plan original:

1. **Módulo de Depósitos y Tanques de Proyecto (`cd99766`)**:
   * Creación de la arquitectura completa para la gestión de tanques y depósitos en proyectos (`tanks.store.ts`, `tank.ts`, `tanks-tab.component.ts`, `tank-form-modal.component.ts`), esencial para el control de existencias de fitosanitarios, abonos y combustibles.
2. **Factoría de Rutas y Navegación Dedicada de Sujetos (`8536787`)**:
   * Reutilización limpia del módulo de Sujetos mediante la factoría `buildSubjectRoutes` (`subjects.routes.ts`), exponiendo entradas independientes en el sidebar para **Proveedores** (`/providers`), **Clientes** (`/customers`) y **Entes Administrativos** (`/entities`) con roles prefijados y bloqueados en el alta.
3. **Paginación en Servidor de Perfiles de Rol (`86d9d69`)**:
   * Sustitución de la carga masiva en cliente por la invocación de los endpoints reales de backend (`/api/supplier-profiles/list`, `/api/customer-profiles/list`, `/api/employee-profiles/list`) con soporte para `{ withSubject: true, withAddress: true }`.
4. **Componente de Filtro Multiselección en Tablas (`86d9d69`)**:
   * Implementación en el componente compartido `as-data-table` de un filtro tipo `multiselect` con popover flotante (`position: fixed`), soporte de checkboxes, resumen visual y normalización de filtros para columnas multirrol.
