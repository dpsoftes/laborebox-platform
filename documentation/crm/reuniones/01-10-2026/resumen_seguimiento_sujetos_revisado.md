# Acta y Resumen Ejecutivo (Revisado) — Seguimiento (Revisión de Sujetos)

**Fecha**: 1 de octubre de 2026 (09:11 – 10:10 h) · 58 min 35 s
**Participantes**: Francisco Javier Rodríguez (Paco), José Ramón Martín, Miriam, Daniel Villalta, Iván Castillo Calle.
**Transcripción completa**: [Laborebox - Seguimiento (Revisión de sujetos).md](./Laborebox%20-%20Seguimiento%20%28Revisi%C3%B3n%20de%20sujetos%29.md)

> **Nota**: versión revisada. Corrige imprecisiones de timestamps y completa puntos que el resumen anterior dejó fuera: la deuda técnica anotada, el concepto de *empresa Universo* (Agrogenil), la nueva opción de *Configuración general de la explotación*, el compromiso de actualización mensual del cronograma y el contexto regulatorio de fitosanitarios (directiva 2027 / cuaderno de campo).

---

## 1. Objetivo y Resumen General

La sesión se centró en coordinar el modelo funcional y técnico entre **Sujetos, Proveedores (servicios externos y ETT), Activos/Maquinaria y Tareas**, definiendo cómo deben tarifarse e imputarse los costes en el **Diario de Cuadrilla** para que la información fluya correctamente hacia la contabilidad analítica por proyecto, ente administrativo y campaña, sin asfixiar la operativa de campo.

Se alcanzó un acuerdo de criterio (los costes externos se resuelven por **tarea + tarifa del proveedor**, no por fichaje nominal de operario o máquina) y se detectó un **punto ciego contable**: la asociación de proveedores es a nivel de *Proyecto*, mientras la contabilidad exige vínculo a nivel de *Sociedad/Ente* (subcuentas 400/410).

---

## 2. Puntos Clave Tratados con Marcas Temporales

### 2.1. Proveedores y Cuadrillas Externas (ETT)
* **[00:11 – 00:49]**: Análisis inicial del alta de trabajadores de ETT (coste/hora), vinculación del proveedor al proyecto y cuadro de tarifas asociadas.
* **[01:11 – 05:58]**: José Ramón detalla las 3 unidades de tarificación habituales en tareas de proveedores: por hora (ej. cosechadora cabalgadora a 180 €/h), por kilo (ej. 3 céntimos/kg) o por superficie (ej. 450 €/ha).
* **[32:42 – 34:30]**: Procedimiento de cómputo para personal de ETT en el diario de campo: se imputa la tarea seleccionando el proveedor y el número de operarios; el sistema multiplica automáticamente por las horas de jornada y la tarifa horaria pactada.
* **[27:40 – 30:07]**: Confirmación de que no hace falta crear tareas nuevas por casuística: las tareas específicas (101 recolección, 102 manijero, etc.) ya existen; la tarifa se asocia al proveedor, no a la persona.

### 2.2. Maquinaria y Activos: Propios, Alquilados y de Terceros
* **[10:54 – 12:35]**: Debate sobre la unidad de imputación hombre-máquina. Miriam y José Ramón aclaran que la tarea externa (ej. *recolección con buggy* o *transporte de remolque a tolva*) ya engloba conjuntamente el vehículo y al operario en un único precio cerrado.
* **[22:12 – 23:34]**: Propuesta inicial de Paco de añadir *2 checks por campo de tarifa* (aplica a trabajador / aplica a máquina) — finalmente descartada por inmanejable en campo.
* **[13:12 – 14:00]**: Excepciones operativas (ej. chófer habitual de baja sustituido por externo): se gestionan configurando una tarea complementaria específica (*chófer de máquina*) sin desvirtuar la tarifa base.
* **[16:19 – 17:14]**: Se descarta inferir si una tarea implica trabajador o maquinaria a partir del *nombre* (la app es multilingüe y no puede fiarse del texto); debe resolverse con checks/códigos explícitos (101, 102, 103).
* **[42:33 – 43:45]**: Distinción clave entre el proveedor que **da un servicio** (trae máquina + operario, precio cerrado, todo va en la tarifa de la tarea) y el que **solo alquila maquinaria** (alquiler mensual para trabajadores propios, que se modela como activo).
* **[43:53 – 46:17]**: Criterio para maquinaria alquilada al mes vs propia: se modela como activo del sistema. Las horas de uso reportadas por el trabajador en sus partes (diario del empleado) distribuyen el coste fijo de alquiler, amortización y seguros entre las explotaciones.
* **[46:42 – 46:53]**: **Deuda técnica anotada por Paco**: queda terminantemente prohibido que un trabajador de una sociedad propia conduzca un tractor/máquina no titular (riesgo PRL y de accidente). Se registra como deuda técnica a resolver más adelante, no con Agrogenil sino con potenciales clientes futuros.

### 2.3. Diario de Cuadrilla y Operativa en Campo
* **[25:38 – 27:06]**: Simplificación operativa en campo. Miriam y José Ramón exponen que el maquinista externo no dispone de app móvil ni ficha individualmente; el encargado únicamente registra la tarea del proveedor en el diario y adjunta una fotografía del albarán de trabajo. José Ramón subraya la inviabilidad de registrar matrículas de máquinas ajenas en cuadrillas de 20 vehículos.

### 2.4. Integración Contable Multi-Sociedad y Vigencias
* **[08:06 – 09:33]** y **[38:36 – 40:35]**: Demostración de pantalla por Daniel Villalta y validación de las vigencias temporales (inicio y fin) en tarifas de proyectos para mantener el histórico contable ante revisiones de precios o convenios.
* **[50:00 – 52:33]**: Detección del conflicto multientidad: un proveedor se asocia a nivel de Proyecto, pero dentro del proyecto operan varios Entes Administrativos (sociedades fiscales independientes). Cada sociedad requiere asignar una subcuenta contable propia (cuenta 400/410) para el mismo proveedor. Es una "pata" que Paco reconoce que tiene que reformular ("tengo que darle una vuelta grande a eso").

### 2.5. Arquitectura de Sujetos: Empresa Universo y Configuración General
* **[47:08 – 48:52]**: Se plantea crear dentro de Sujetos una **empresa Universo** que actúe como ente administrativo global. En este caso es **Agrogenil** (la herramienta/producto es LaborEvo/LaboreBox). Todo lo que se impute contra el ente Agrogenil va contra ese sujeto.
* **[48:52 – 49:27]**: El reparto de costes "a nivel universo" se resolverá con criterios que se definirán al llegar a la cuenta de pérdidas y ganancias.
* **[36:58 – 39:46]**: Se creará una nueva opción de menú, **Configuración general de la explotación**, para decidir por explotación/cliente el criterio de cálculo: el simple (costes definidos en las tareas del proveedor) o el granular (checks por trabajador/maquinaria). Con ello la aplicación queda flexible para otras empresas sin penalizar la operativa actual.

---

## 3. Aciertos

1. **[25:38 – 27:06] Simplificación radical de maquinaria externa en el Diario de Cuadrilla**:
   * No se obliga a los encargados a localizar matrículas ni gestionar activos ajenos. La tarea contratada engloba implícitamente máquina y chófer, respaldada por la foto del albarán.
2. **[43:53 – 46:17] Tratamiento unificado de costes de maquinaria alquilada**:
   * La maquinaria alquilada al mes se modela como activo para que sus horas trabajadas (reportadas por el trabajador) permitan prorratear arrendamiento, amortización y seguro.
3. **[08:06 – 09:33] y [38:36 – 40:35] Control temporal mediante vigencia de tarifas**:
   * Confirmación de que las tarifas de tareas asociadas a proveedores en un proyecto cuentan con fechas de inicio y fin, preservando el histórico cuando los precios cambian entre campañas.
4. **[39:18 – 40:35] Enfoque de producto adaptable y configurable**:
   * Preservar la arquitectura necesaria para que el sistema admita configuraciones generales avanzadas (incluida la futura *Configuración general de la explotación*) para otras explotaciones sin penalizar la simplicidad operativa actual.

---

## 4. Errores Detectados

> Nota: más que "errores", son correcciones de diseño acordadas durante la propia reunión; se mantienen aquí bajo la sección original por coherencia.

1. **[10:54 – 12:35] Sobrediseño en partes de trabajo de servicios externos**:
   * Asumir que el operario externo o la máquina del proveedor debían registrarse con fichaje nominal o checks individuales (la propuesta de *2 checks por campo de tarifa*, 22:12 – 23:34). En campo eso es inmanejable y no refleja la realidad operativa.
2. **[27:40 – 29:30] Exceso de burocracia en el alta de personal ETT**:
   * Exigir formularios contractuales extensos para cuadrillas temporales cuando el negocio únicamente requiere número de personas, horas y tarifa horaria negociada (*"¿Por qué estás pidiendo tanto?"*).
3. **[50:00 – 52:33] Desconexión entre Proveedores y Entes Administrativos (Cuentas 400/410)**:
   * **Punto ciego crítico**: La vinculación actual es Proyecto ↔ Proveedor. Sin embargo, la contabilidad es Sociedad (Ente) ↔ Proveedor. Falta la matriz de subcuentas contables por sociedad dentro de la configuración del proveedor en el proyecto.
4. **[57:19 – 57:40] Uso residual de Mocks en Activos**:
   * Mención expresa de Paco confirmando que el frontend continuaba usando datos simulados (`mockData`) para activos a pesar de que el backend ya disponía de los endpoints operativos.

---

## 5. Plan para la Siguiente Reunión (Fijada para el Martes 27 de octubre a las 11:00 h)

* **[56:40 – 58:19] Coordinación y compromisos de entrega para el 27 de octubre**:
  1. **Módulo de Fitosanitarios y Productos [56:59 – 57:35]**:
     * Presentar la primera propuesta del módulo cumpliendo la normativa europea de trazabilidad, almacenamiento y dosis, priorizando la sencillez en pantalla.
     * **Contexto regulatorio [53:32 – 54:49]**: la directiva europea entra en vigor el **1 de enero de 2027**; España va a la cabeza en su implantación (IFAS/SIEX). Todo este módulo desemboca en el **cuaderno de campo**, que es el objetivo final.
  2. **Conexión Real de Activos [57:19 – 57:40]**:
     * Retirar definitivamente los mocks del frontend en el módulo de activos y enlazar con los endpoints del backend (que ya están operativos).
  3. **Modelo de Subcuentas Contables Proveedor-Sociedad [51:29 – 52:33]**:
     * Diseñar y presentar el modelo de datos e interfaz para parametrizar las subcuentas contables (400/410) del proveedor por cada ente administrativo vinculado al proyecto.
  4. **Ajuste definitivo del Diario de Cuadrilla [26:59 – 27:06]**:
     * Asegurar que el flujo de imputación de tareas externas en el diario de cuadrilla sea ágil (tarea + proveedor + foto de albarán).
  5. **Seguimiento de proyecto [55:05 – 56:01 y 58:25 – 58:31]**:
     * Compromiso de actualizar el **cronograma mensualmente** (fecha objetivo mencionada: 30 de marzo) y de que Paco avise ante cualquier desviación.
     * Acción pendiente: Iván queda en **enviar por correo a José Ramón el documento de cronograma**, que aún no tiene.
