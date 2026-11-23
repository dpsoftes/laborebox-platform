# Acta y Resumen Ejecutivo — Seguimiento (Activos, Productos y Aplicación Móvil)

**Fecha**: 27 de octubre de 2026 (10:05 - 11:12 h) · 1 h 7 min 19 s
**Participantes**: Francisco Javier Rodríguez (Paco), José Ramón Martín, Iván Castillo Calle, Estanislao Asián.
**Transcripción completa**: [Laborebox - Seguimiento.md](<./Laborebox%20-%20Seguimiento.md>)

---

## 1. Objetivo y Resumen General

Segunda reunión de seguimiento tras la de Sujetos (1 de octubre). Se revisó lo avanzado en ese mes y se validó el modelo funcional de **Activos, Sujetos/Empleados ETT, Productos/Fitosanitarios y la base de la Aplicación Móvil**, cerrando además el concepto de **Campañas y Subcampañas**.

Balance global: los pendientes de la reunión anterior están resueltos en su mayoría (los activos ya funcionan contra el backend real, sin mocks). Se detectaron incidencias nuevas: el *exceso de burocracia* en el alta de ETT sigue presente, los **avisos/notificaciones en el CRM** no estaban contemplados, la terminología *eventual/fijo* genera confusión, y las **subcuentas contables por proveedor/ente** siguen pendientes por complejidad. La app móvil entra en su fase clave (offline + mapas + roles), con el **cuaderno de campo** señalado como el punto de mayor riesgo regulatorio.

---

## 2. Puntos Clave Tratados

### 2.1. Activos: Fijos/Propios y Alquilados

* Confirmación de que los activos ya son totalmente funcionales contra el backend (pendiente de la reunión anterior resuelto: ya no se trabaja con datos mock). Un activo puede ser fijo o eventual. <small style="color: #6b7280;">[00:03 – 00:32]</small>
* Debate sobre el seguro del activo y documentación técnica: José Ramón plantea que anteriormente se subían fotos/documentos como la ITEA (Inspección Técnica de Equipos de Aplicación) o número de bastidor; Paco aclara que la **ITEA no está dentro del análisis funcional aprobado** y defiende mantener el seguro como un **campo estructurado** (inicio/fin de póliza y prima) para controlar vencimientos y lanzar alertas. La subida genérica de documentos se confirma como un proceso aparte no contemplado actualmente, que queda únicamente como posible mejora futura tras contrastar con el funcional. <small style="color: #6b7280;">[02:04 – 04:26]</small>
* El término "eventual" equivale a alquiler: José Ramón advierte de la confusión con la *persona eventual* (trabajador temporal) y propone renombrarlo. <small style="color: #6b7280;">[05:42 – 06:17]</small>
* En los activos de alquiler **no se introducen importes ni precios**: el coste no pertenece a la ficha del activo, sino a las tarifas por tipo de tarea/servicio pactadas con el proveedor dentro del proyecto. <small style="color: #6b7280;">[08:17 – 09:10]</small>
* Repaso de la ficha de activo: fecha de alta/baja, años de amortización, valor de adquisición y residual, último día de amortización (calculado), vencimiento y prima del seguro, observaciones, cuenta de pérdidas/ganancias, sociedad y explotación. El botón "borrar" es confuso (no borra, da de baja) y debería registrar una fecha exacta de baja. <small style="color: #6b7280;">[11:44 – 13:56]</small>
* Se acuerda renombrar **fijo → "propio"** (propio de la sociedad/entidad del proyecto) y **eventual → "alquiler"**. La pantalla debe ser **adaptativa**: al marcar "alquiler" desaparecen seguro, amortización y cuenta de activo (se sustituye por la cuenta 621 de arrendamientos). <small style="color: #6b7280;">[14:43 – 16:06]</small>
* Vinculación del activo al proyecto: los activos propios solo pueden proceder de entes administrativos que formen parte del proyecto; la excepción es el **ente administrativo global/universo** acordado en la reunión anterior. <small style="color: #6b7280;">[22:20 – 23:37]</small>

### 2.2. Sujetos: Empleados ETT y Ente Universo

* Alta de empleado: Paco detecta y anota como pendiente incorporar un **limitador/validador en la fecha de nacimiento** que impida el alta de menores de 16 años (edad legal para trabajar). <small style="color: #6b7280;">[16:48 – 18:00]</small>
* Alta de empleado ETT como persona física: categorías profesionales agrícolas, contrato vinculado a proyecto, entidad pagadora y proveedor (tipo de relación ETT). La cuenta contable será de servicios de profesionales independientes (623). <small style="color: #6b7280;">[18:01 – 19:58]</small>
* Las categorías profesionales son necesarias porque el **cuaderno de campo** exige ese código reglamentario. <small style="color: #6b7280;">[19:12]</small>
* Incidencia de exceso de burocracia: la parte de horas/jornada que se acordó eliminar en la reunión anterior **sigue presente** en el alta de ETT (debía haber desaparecido). <small style="color: #6b7280;">[19:45 – 19:58]</small>
* Configuración del ente universo: LaboreBox es la herramienta; la configuración pertenece a la gestora (Agrogenil) y debe definir qué ente administrativo actúa como "universo" (todo lo asignado a él pertenece a universo). <small style="color: #6b7280;">[23:37 – 24:24]</small>
* La gestión de clientes aún no se ha abordado: entrará cuando se desarrolle la gestión de tickets (movimiento de mercancía y pesaje en báscula). <small style="color: #6b7280;">[24:41 – 25:21]</small>
* Filtros directos (proveedores/clientes/entes administrativos) incorporados en Sujetos: quedan en "cuarentena" por el riesgo de editar sin advertirlo y mutar la tipología del sujeto. <small style="color: #6b7280;">[33:06 – 33:55]</small>

### 2.3. Productos, Fitosanitarios y SIEX

* Presentación del catálogo de productos con 3 familias: **fitosanitarios, fertilizantes y productos generales**. El backend ya dispone de la base de datos importada del SIEX; el frontend opera con mocks a la espera de los endpoints. <small style="color: #6b7280;">[25:37 – 26:29]</small>
* Los fitosanitarios son de solo consulta (intocables): proceden del SIEX y se sincronizan mediante un cron semanal que marca como "no procede" aquellos que dejen de aplicar. <small style="color: #6b7280;">[27:16 – 27:25]</small>
* Los fertilizantes combinan datos oficiales del SIEX (solo lectura) con fertilizantes propios añadidos por el usuario (editables). El catálogo alimenta el **cuaderno de campo**, señalado como el componente de mayor riesgo regulatorio. <small style="color: #6b7280;">[27:25 – 28:36]</small>
* Los productos generales constituyen un maestro simple tipificado (herramientas, repuesto, material de riego, EPI, consumible, otros); pendiente de remaquetación. <small style="color: #6b7280;">[29:12]</small>
* Propuesta de mejora para backend: registrar en base de datos la fecha de publicación en el SIEX para reforzar la cobertura y garantía normativa. <small style="color: #6b7280;">[30:00 – 30:56]</small>

### 2.4. Proveedores y Entes Administrativos (Subcuentas Contables)

* Reaparición de la deuda técnica de subcuentas: un proveedor actúa en varios proyectos y entes administrativos con planes contables independientes. Falta desagregar la cuenta por ente manteniendo la visión global universo y la independencia por proyecto. Pospuesto por su alta repercusión arquitectónica. <small style="color: #6b7280;">[31:44 – 33:06]</small>

### 2.5. Aplicación Móvil: Offline, Roles y Mapas

* Estado de situación: completado el ecosistema web a excepción de productos; inicio de trabajos en la aplicación móvil. <small style="color: #6b7280;">[33:55 – 35:11]</small>
* Arquitectura offline: cada operario opera contra una base de datos local; tras el login con conexión descarga proyectos y diferenciales, sincronizando en segundo plano con el servidor central de forma bidireccional (símil WhatsApp). <small style="color: #6b7280;">[35:43 – 37:26]</small>
* Reescritura del motor de mapas interno: la gestión y subdivisión de parcelas Sigpac no estaba en la planificación inicial y condiciona múltiples vistas. Definición de roles: **general, encargado, operario y técnico**. <small style="color: #6b7280;">[37:37 – 40:05]</small>
* Estrategia de desarrollo "encargado primero": el perfil de encargado engloba la totalidad funcional (partes propios y de terceros); el operario común dispondrá de un subconjunto restringido. El técnico dispondrá de flujo propio para prescripción y recetas fitosanitarias. <small style="color: #6b7280;">[37:37 – 40:05]</small>
* Almacenes y depósitos quedan fijados para la siguiente entrega. José Ramón comenta de forma tangencial que en algunas fincas disponen de depósitos con registro automático por internet (introduciendo DNI, tractor, matrícula y horas); Paco aclara que **en el análisis funcional aprobado no se contempla integración alguna con telemetría externa**, por lo que el desarrollo se ceñirá exclusivamente a lo definido en dicho documento funcional. <small style="color: #6b7280;">[41:37 – 43:22]</small>

### 2.6. Campañas y Subcampañas

* Operativa de cuadrillas: pertenecen a un proyecto y campaña base, pero en una misma jornada pueden actuar simultáneamente en dos campañas distintas (ej. recolección y poda anticipada). <small style="color: #6b7280;">[50:56 – 51:15]</small>
* Modelo de datos Campaña / Subcampaña: la campaña agrupa por año natural o agrícola (ej. 2026, 2027) y contiene subcampañas por cultivo (aceituna, almendra, trigo) con intervalos de fechas independientes. <small style="color: #6b7280;">[52:27 – 55:04]</small>
* Demostración de alta de subcampañas 2027 (aceituna; almendra del 01/09/26 al 30/08/27) con fechas de vigencia, activación y herencia de fincas/parcelas desde campañas previas. <small style="color: #6b7280;">[55:40 – 58:28]</small>
* Vista global de campaña: filtrado por año y campaña para acceder a movimientos y partes de trabajo; restricción de una **única campaña activa simultáneamente**. <small style="color: #6b7280;">[58:38 – 59:55]</small>
* En la herencia de parcelas se reconsulta el SIEX/Sigpac para verificar alteraciones en dimensiones y reajustar capas de cultivo y riego. Acuerdo conceptual: la subcampaña contiene la configuración específica y la campaña actúa como elemento agrupador. <small style="color: #6b7280;">[1:00:06 – 1:02:20]</small>

### 2.7. Avisos, Notificaciones y Comunicación

* Requerimiento de panel de avisos en CRM: necesidad de indicadores visuales ("bolitas" numéricas) para tareas pendientes de oficina (stocks por conciliar, albaranes pendientes de tramitación, regularizaciones de depósitos). <small style="color: #6b7280;">[45:42 – 49:05]</small>
* Clarificación terminológica: los **tickets** corresponden a incidencias y partes emitidos por operarios en campo; las **notificaciones** representan avisos automáticos generados por el sistema. <small style="color: #6b7280;">[47:21 – 48:24]</small>
* Incidencia en canal de Teams: duplicidad de cuentas de José Ramón que impide la lectura de mensajes; se acuerda utilizar WhatsApp como canal de aviso preventivo. <small style="color: #6b7280;">[49:55 – 50:55]</small>

---

## 3. Aciertos

1. **Cierre del pendiente de Activos** <small style="color: #6b7280;">[00:03 – 00:32]</small>:
   * Los activos ya operan contra el backend real, cumpliendo el compromiso de la reunión anterior de retirar los mocks.
2. **Seguro como campo estructurado (no solo foto)** <small style="color: #6b7280;">[02:04 – 04:26]</small>:
   * Modelar la póliza con fechas de vigencia y prima permite controlar vencimientos y generar avisos, algo que una foto no permite.
3. **Transparencia operativa para el trabajador de campo** <small style="color: #6b7280;">[07:30 – 08:09]</small>:
   * El operario solo visualiza los activos disponibles asignados al proyecto, permaneciendo oculta la distinción jurídica entre activo propio o alquilado.
4. **Pantalla de activo adaptativa según "propio"/"alquiler"** <small style="color: #6b7280;">[14:43 – 16:06]</small>:
   * Al marcar "alquiler" desaparecen seguro, amortización y cuenta de activo (se sustituye por la cuenta 621 de arrendamientos), evitando pedir datos irrelevantes.
5. **Garantía normativa vía SIEX + cron semanal** <small style="color: #6b7280;">[27:16 – 27:25]</small>:
   * Los fitosanitarios se sincronizan automáticamente con el SIEX (estado "no procede" cuando dejan de aplicar), garantizando cumplimiento sin intervención manual.
6. **Arquitectura offline de la app móvil** <small style="color: #6b7280;">[35:43 – 37:26]</small>:
   * Base de datos local por trabajador con sincronización en segundo plano: operativa total sin conexión en campo.
7. **Enfoque de desarrollo "encargado primero"** <small style="color: #6b7280;">[37:37 – 40:05]</small>:
   * Desarrollar cubriendo al encargado (que engloba toda la app) optimiza tiempo; el operario normal hereda solo sus opciones.
8. **Herencia de parcelas y capas entre campañas** <small style="color: #6b7280;">[1:00:06 – 1:00:35]</small>:
   * Evitar re-teclear parcelas/capas/tareas al crear cada subcampaña, re-consultando el SIEX por si cambiaron dimensiones.

---

## 4. Errores Detectados en Reunión

1. **Terminología confusa "eventual" vs "fijo"** <small style="color: #6b7280;">[05:42 – 06:17 · 14:43 – 15:19]</small>:
   * "Eventual" se confunde con el trabajador temporal y "fijo" no aclara de quién es el activo. Se renombra a **alquiler/propio**.
2. **Ambigüedad en el botón "borrar" de la ficha de activo** <small style="color: #6b7280;">[12:14 – 13:19]</small>:
   * La acción no borra físicamente el registro, sino que tramita la baja contable, requiriendo registrar la fecha exacta de baja para el histórico de amortización.
   * **De momento añadimos un slider o check dentro de la ficha del activo para activar odesactivar el activo.**
3. **Falta de limitador de edad mínima en el alta de personal** <small style="color: #6b7280;">[16:48 – 18:00]</small>:
   * No existe validación en el campo de fecha de nacimiento que impida registrar a personas menores de 16 años (edad legal laboral).
4. **Persistencia del "exceso de burocracia" en el alta de ETT** <small style="color: #6b7280;">[19:45 – 19:58]</small>:
   * Los campos de horas y jornada laboral acordados para supresión en la sesión del 01/10 continúan mostrándose en pantalla. Paco lo tipifica explícitamente como fallo.
5. **Subcuentas contables por proveedor/ente aún pendientes** <small style="color: #6b7280;">[31:44 – 33:06]</small>:
   * Pendiente arrastrado por complejidad: falta desagregar la cuenta contable del proveedor por ente administrativo en proyectos multi-sociedad.
6. **Avisos y notificaciones en CRM no contemplados** <small style="color: #6b7280;">[45:42 – 49:05]</small>:
   * Omisión en el diseño del dashboard de oficina: ausencia de indicadores visuales de pendientes (stocks, albaranes y regularizaciones).
7. **Solapamiento conceptual entre tickets y notificaciones** <small style="color: #6b7280;">[47:21 – 48:24]</small>:
   * Mezcla en la terminología entre los tickets de incidencias generados por trabajadores en campo y las notificaciones automáticas del sistema.



---

## 5. Plan para la Siguiente Reunión (Fijada para el Martes 24 de noviembre a las 11:00 h)

* Coordinación y compromisos para el 24 de noviembre: <small style="color: #6b7280;">[1:05:37 – 1:07:14]</small>
  1. **Liberar y revisar Fitosanitarios** <small style="color: #6b7280;">[1:05:37]</small>:
     * Conectar los endpoints del backend (SIEX) al frontend y validar que los fitosanitarios y fertilizantes operan correctamente.
  2. **Vista de Campaña** <small style="color: #6b7280;">[1:05:37 – 1:06:15]</small>:
     * Concluir la vista global de campaña (filtros por año/campaña, histórico de movimientos, partes) y consolidar el modelo campaña/subcampaña.
  3. **Enlace Aplicación Móvil ↔ CRM** <small style="color: #6b7280;">[1:05:37]</small>:
     * Activar la campaña y definir el flujo de visualización en el CRM de los movimientos generados desde la aplicación móvil.
  4. **Pruebas reales con encargados** <small style="color: #6b7280;">[1:02:56 – 1:04:26]</small>:
     * Proporcionar la aplicación móvil a encargados reales para recabar feedback de campo antes de los test exhaustivos previstos en enero.
  5. **Depósitos y Almacenes** <small style="color: #6b7280;">[41:37 – 43:22]</small>:
     * Abordar la siguiente fase funcional (almacenes/depósitos) conforme a lo recogido en el análisis funcional.
* Acciones de gestión y secretaría: <small style="color: #6b7280;">[1:06:51 – 1:07:05]</small>
  * Iván Castillo enviará la convocatoria de reunión y facilitará acceso a la transcripción; Paco la revisará de forma inmediata para incorporar las incidencias detectadas.
