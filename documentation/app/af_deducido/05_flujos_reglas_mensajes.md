# 05. Flujos, Reglas y Mensajes

## 6. Flujos funcionales principales

Secuencia resumida de los flujos de uso y su resultado esperado, transversal a los roles Operario, Encargado y Técnico.

| Flujo | Secuencia funcional | Salida |
|---|---|---|
| Consultar trabajo en campo | Acceder a Inicio > revisar mapa satélite > identificar marcadores/parcelas > usar controles de ubicación, mapa o capas. | El operario dispone de una vista georreferenciada del entorno de trabajo. |
| Imputar tarea propia | Entrar en Tareas > seleccionar día > añadir nueva tarea > seleccionar categoría y subtarea > completar datos específicos > añadir horas > terminar > enviar para validación. | La tarea queda registrada y pendiente de validación. |
| Aplicar tratamiento | Seleccionar vehículo/apero > revisar cubas/productos > indicar tanques y observaciones > seleccionar parcela/centro de coste > introducir hectáreas > finalizar. | Se registra el tratamiento aplicado con superficie, recursos y productos utilizados. |
| Repostar depósito | Entrar en Depósitos > seleccionar Repostar > escoger vehículo > indicar litros > añadir documentos si procede > guardar. | El movimiento queda reflejado en el histórico del depósito. |
| Reportar incidencia | Entrar en Incidencias > reportar nuevo parte > seleccionar ubicación en mapa > rellenar tipo/descripción > adjuntar imágenes > definir visibilidad > revisar resumen > enviar. | La incidencia queda enviada para verificación. |
| Gestionar diario de trabajador | Entrar en Tareas > Diario del trabajador > seleccionar operario > elegir fecha > revisar o añadir tarea > completar datos > enviar. | El encargado registra o corrige tareas de un trabajador concreto. |
| Validar tareas | Entrar en Validaciones > seleccionar día > revisar tareas por trabajador > modificar datos si procede > validar tarea o validar todo. | Las tareas pasan a estado validado por el encargado. |
| Registrar riego | Entrar en Diario del encargado > Registro de riego > seleccionar sector > añadir horas y tratamiento/abono si aplica > registrar. | El riego queda registrado con sector, tiempos y tratamiento asociado. |
| Registrar muestreo | Entrar en Puntos fijos o reportar nuevo punto fijo > seleccionar sensor en mapa > elegir fecha > revisar resumen > enviar. | El muestreo queda registrado con mediciones y ubicación. |
| Gestionar stock | Entrar en Stock > seleccionar almacén o depósito > añadir producto, repostar, editar o consultar históricos. | El inventario y los movimientos quedan trazados. |
| Crear y gestionar cuadrillas | Entrar en Diario de cuadrillas > crear o seleccionar cuadrilla > asignar trabajadores > registrar tareas, servicios, datos diarios y documentación. | El parte de cuadrilla queda preparado para validación o envío. |
| Seleccionar proyecto técnico | Acceder al listado de proyectos > actualizar si procede > seleccionar campaña/proyecto > entrar al mapa operativo. | El técnico trabaja dentro del proyecto y campaña adecuados. |
| Crear receta | Entrar en Tareas > Recetas > crear nueva receta > seleccionar proyecto, cultivo, variedad, parcelas y fecha > ajustar prescripción > añadir componentes > crear. | La receta queda definida para su revisión, reutilización o envío posterior. |
| Revisar compatibilidad legal | Finalizar receta > revisar aviso de compatibilidad > volver para corregir o enviar de todas formas. | El técnico decide si modifica la receta o la remite con advertencia. |
| Enviar receta al encargado | Tras crear la receta y revisar compatibilidad > confirmar envío > notificar al encargado para aplicación o modificación. | La receta queda comunicada al encargado. |
| Utilizar receta existente | Entrar en Recetas > abrir receta > revisar más información o componentes > seleccionar Utilizar receta. | El técnico reutiliza una receta ya creada. |

---

## 7. Reglas, validaciones y estados

Reglas de comportamiento funcional que deben respetar los flujos descritos.

- Los formularios deben impedir el envío cuando falten campos obligatorios como tipo, parcela, vehículo, apero, horas, descripción o litros, según el flujo.
- Las acciones principales deben mantener coherencia visual: **Continuar** para avanzar, **Enviar** para remitir información, **Finalizar/Guardar** para cerrar el registro y **Volver al inicio** tras confirmación.
- El envío de tareas contempla estado correcto y estado de error. En caso de fallo, la app debe permitir cerrar el aviso o volver a enviar.
- Las tareas reportadas deben quedar en un estado **pendiente de validación** hasta su revisión por el encargado o responsable.
- Las incidencias pueden diferenciar visibilidad **general** o **solo administración**.
- Los depósitos deben mantener histórico con fecha, vehículo, cantidad y usuario responsable de la acción.
- La selección sobre mapa debe respetar parcelas o centros de coste definidos, mostrando límites y marcadores de apoyo.
- El encargado debe poder consultar y gestionar elementos pendientes mediante indicadores visuales, especialmente validaciones y tareas asociadas a trabajadores o cuadrillas.
- El alcance de validación y modificación del encargado debe limitarse según permisos: trabajadores, cuadrillas, campañas o proyectos bajo su responsabilidad.
- Las acciones de finalización, reapertura o forzado de tratamientos deben solicitar confirmación previa.
- Los movimientos de stock, almacén y depósito deben permitir adjuntar documentación cuando el flujo lo requiera.
- El reconocimiento facial debe contemplar un flujo alternativo cuando el trabajador no sea reconocido: búsqueda en base de datos o alta manual.
- El técnico debe trabajar siempre dentro de un proyecto/campaña seleccionado antes de operar sobre mapa, recetas, tratamientos o stock.
- La receta debe vincularse a proyecto, cultivo/variedad, parcelas o explotación completa, rango de aplicación y componentes/productos.
- El aviso de incompatibilidad legal debe mostrarse antes de remitir la receta y debe permitir volver para modificar o enviar de todas formas.
- Las recetas reutilizables deben conservar fecha de creación, rango de aplicación y componentes visibles para revisión.

---

## 8. Mensajes de confirmación y error

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| MSG-01 | Tareas enviadas | Pantalla de agradecimiento con resumen de tareas reportadas. | El usuario recibe confirmación de envío correcto. |
| MSG-02 | Error de envío | Pantalla con aviso de fallo, recomendando reintentar o contactar con administración. | El usuario entiende que las tareas no se han enviado correctamente. |
| MSG-03 | Incidencia enviada | Pantalla de agradecimiento indicando que la incidencia ha sido enviada para verificación. | El usuario confirma que el parte ha quedado registrado. |
| MSG-04 | Registro completado | Modal de confirmación para muestreo o riego completado correctamente. | El encargado confirma que la operación se ha guardado. |
| MSG-05 | Finalizar tratamiento | Modal de confirmación antes de terminar o forzar la finalización de un tratamiento. | El encargado evita cambios de estado accidentales. |
| MSG-06 | Trabajador reconocido | Pantalla de éxito tras reconocer y asignar un trabajador a una cuadrilla. | El encargado confirma la asignación realizada. |
| MSG-07 | Receta no compatible | Pantalla de aviso indicando que la receta no cumple normativa vigente. | El técnico decide si vuelve o la envía con advertencia. |
| MSG-08 | Receta enviada | Pantalla de agradecimiento indicando que la receta se ha enviado correctamente al encargado. | El técnico confirma la comunicación. |

![Estados de confirmación y error en envío de tareas](./capturas/operario_09_tareas_confirmacion_error.png)

*Captura de referencia: estados de confirmación y error en envío de tareas.*
