# Mapa de Pantallas Figma (`CRM V4`)

> **Fuente:** Figma Desktop — Página `CRM V4` (`12259:80108`), excluyendo `USUARIOS` y `TAREAS`.  
> **Fecha:** 2026-11-23

| Grupo | Proceso | Nombre | Descripción | Popup/Dialog | Identificador Figma |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `LOGIN` | `—` | `LOGIN` | Pantalla estándar de acceso con usuario, contraseña, iniciar sesión y recuperación de acceso | — | `12259:80109` |
| `LOGIN` | `—` | `LOGIN - ERROR` | Estado de error de validación en usuario y contraseña | — | `12259:80123` |
| `LOGIN` | `—` | `LOGIN - RECUPERAR CONTRASEÑA` | Formulario de solicitud de email para recuperación de contraseña | — | `12259:80131` |
| `DASHBOARD` | `—` | `DASHBOARD` | Vista principal con accesos rápidos, gráficas y resumen de proyecto | — | `12259:80139` |
| `DASHBOARD` | `—` | `DASHBOARD` | Variante con panel de notificaciones y acciones rápidas (`Añadir Proyecto/Sujeto/Tarea`) | — | `12259:80386` |
| `PROYECTO` | `Almacenes` | `Proyecto - Almacenes` | Listado de almacenes del proyecto con buscador y botón `Añadir Almacén` | — | `12259:112536` |
| `PROYECTO` | `Almacenes` | `Nuevo Almacén` | Modal de alta de almacén (nombre, dirección, código postal, ciudad, provincia, coordenadas) | ✅ | `12259:115033` |
| `PROYECTO` | `Almacenes` | `Editar Almacén` | Modal de edición de datos generales y ubicación de un almacén existente | ✅ | `12263:4227` |
| `PROYECTO` | `Almacenes` | `Proyecto - Almacenes - Detalle Almacén` | Ficha detalle del almacén (estado, dirección, superficie, acciones `Ver movimientos` y `Editar`) | — | `12259:115225` |
| `PROYECTO` | `Almacenes → Histórico de movimientos (stock)` | `Proyecto - Almacenes - Detalle Almacen - Historico de movimientos` | Tabla de histórico de movimientos de stock del almacén con `Exportar` y `Añadir ajuste manual` | — | `12263:4341` |
| `PROYECTO` | `Almacenes → Histórico de movimientos (stock)` | `Nuevo Ajuste Manual` | Modal de regularización manual de stock (`+ Añadir` / `- Quitar`, envases/unidad, motivo) | ✅ | `12263:5021` |
| `PROYECTO` | `Depósitos` | `Proyecto - Depositos` | Listado de depósitos del proyecto con buscador y botón `Añadir Deposito` | — | `12263:3723` |
| `PROYECTO` | `Depósitos` | `Nuevo deposito` | Modal de alta de depósito (nombre, capacidad máxima en L, coste medio, stock actual y dirección) | ✅ | `12263:4161` |
| `PROYECTO` | `Proveedores` | `Proyecto - Proveedores` | Listado de proveedores asignados al proyecto con buscador y `Añadir proveedor` | — | `12259:89778` |
| `PROYECTO` | `Proveedores → Añadir proveedor a proyecto` | `Proyecto - Proveedores - Añadir proveedor` | Paso inicial: selección de proveedor y bloque `Tarifas por Tarea` (`Agregar nueva tarifa`) | — | `12259:89970` |
| `PROYECTO` | `Proveedores → Añadir proveedor a proyecto` | `Proyecto - Proveedores - Añadir proveedor` | Proveedor seleccionado (`Oleícola Genil S.A`) con formulario de alta de tarifa | — | `12259:90160` |
| `PROYECTO` | `Proveedores → Añadir proveedor a proyecto` | `Proyecto - Proveedores - Añadir proveedor` | Variante con tarifas añadidas/configuradas para el proveedor en el proyecto | — | `12259:90350` |
| `PROYECTO` | `Proveedores → Añadir proveedor a proyecto` | `Proyecto - Proveedores - Añadir proveedor` | Estado `Editando tarifa` dentro de la asignación de proveedor a proyecto | — | `12259:90544` |
| `PROYECTO` | `Albaranes` | `Proyecto - Albaranes` | Listado de albaranes del proyecto (`Nº Albarán`, `Proveedor`, filtros y buscador) | — | `12289:11433` |
| `PROYECTO` | `Albaranes` | `Proyecto - Albaranes - Detalle Albarán` | Ficha detalle de albarán (`ALB-2026-0341`, proveedor, estado `Pendiente`, recepción) | — | `12291:12310` |
| `PROYECTO` | `Albaranes` | `Validar albarán` | Modal de confirmación/validación de albarán | ✅ | `12303:4981` |
| `PROYECTO` | `Activos` | `Proyecto - Activos` | Listado de recursos/activos asignados al proyecto (`Código`, `Nombre`, buscador) | — | `12303:18063` |
| `Campañas` | `Campañas` | `Campañas-Listado Campañas` | Índice global de campañas agrupables por campaña base con filtros de proyecto/estado | — | `12400:24389` |
| `Campañas` | `Detalle campaña` | `Campañas-Diario de cuadrilla` | Pestaña `Diario de cuadrilla` con partes por jornada/tarea, personal, productos y maquinaria | — | `12401:6730` |
| `Campañas` | `Detalle campaña` | `Campañas- Cuadrillas` | Pestaña `Cuadrillas`: tabla maestra de cuadrillas, horas, costes salariales y rendimiento `h/ha`, `€/ha` | — | `12401:7576` |
| `Campañas` | `Detalle campaña` | `Campañas- Cuadrillas` | Variante de `Cuadrillas` con navegación actualizada (`Tickets` en pestañas) | — | `12514:13044` |
| `Campañas` | `Detalle campaña` | `Campañas- Tickets` | Pestaña `Tickets` dentro del detalle de campaña | — | `12513:7950` |
| `Campañas` | `Detalle campaña` | `Campañas - Imputaciones y consumos` | Pestaña de imputaciones y consumos de la campaña | — | `12514:13637` |
| `Campañas` | `Detalle campaña` | `Campañas - Balance económico` | Pestaña de balance económico de campaña (variante 1) | — | `12514:14195` |
| `Campañas` | `Detalle campaña` | `Campañas - Balance económico` | Pestaña de balance económico de campaña (variante 2) | — | `12514:15743` |
| `Campañas` | `Detalle campaña` | `Campañas - Cierre` | Pestaña de cierre de campaña | — | `12516:16297` |
| `Campañas` | `Detalle campaña` | `Crear siguiente campaña duplicando planos` | Modal para crear nueva campaña copiando recintos SIGPAC, parcelas de cultivo, riego y tareas por capa | ✅ | `12516:17007` |
| `PRODUCTOS` | `—` | `Productos - Fitosanitarios` | Catálogo de fitosanitarios (`Nº registro oficial`, sustancias activas, formulación, países, unidad) | — | `12265:13746` |
| `PRODUCTOS` | `—` | `Fitosanitarios - Detalle` | Modal solo lectura de producto fitosanitario (`Herbicida Glifosato 36%`, registro, titular, caducidad) | ✅ | `12266:4373` |
| `PRODUCTOS` | `—` | `Productos - Fertilizantes` | Catálogo de fertilizantes (`Tipo`, `Composición`, países autorizados, unidad base) | — | `12265:14226` |
| `PRODUCTOS` | `—` | `Fitosanitarios - Detalle` | Modal `Nuevo Fertilizante` (nombre comercial, fabricante, tipo, estado físico, composición N-P-K) | ✅ | `12267:10380` |
| `PRODUCTOS` | `—` | `Productos - Productos generales` | Catálogo de productos generales (`Tipo`, `Marca`, `Código`, unidad base) | — | `12265:14607` |
| `PRODUCTOS` | `—` | `Fitosanitarios - Detalle` | Modal `Nuevo Producto general` (nombre, tipo, marca, código, descripción, unidad base, estado) | ✅ | `12267:10544` |
| `ACTIVOS` | `—` | *(Sin pantallas aún)* | Barra verde creada en `CRM V4` sin pantallas asociadas debajo | — | `12303:5049` *(barra)* |
| `SUJETOS` | `Sujetos` | `SUJETOS` | Listado general de sujetos | — | `12259:80476` |
| `SUJETOS` | `Añadir sujetos` | `AÑADIR SUJETO - información básica - Empleado` | Ficha de alta/edición de sujeto rol Empleado (información básica) | — | `12259:92286` |
| `SUJETOS` | `Añadir sujetos` | `AÑADIR SUJETO - Empleado - contratos` | Pestaña de contratos laborales del empleado (variante 1) | — | `12259:92910` |
| `SUJETOS` | `Añadir sujetos` | `AÑADIR SUJETO - Empleado - contratos` | Pestaña de contratos laborales del empleado (variante 2, extendida) | — | `12259:93369` |
| `SUJETOS` | `Añadir sujetos` | `AÑADIR SUJETO - Empleado - Resumen horas` | Pestaña de resumen de horas trabajadas del empleado | — | `12259:93745` |
| `SUJETOS` | `Añadir sujetos` | `AÑADIR SUJETO - Empleado - Documentos` | Pestaña de documentación asociada al empleado | — | `12259:94218` |
| `SUJETOS` | `Añadir sujetos` | `POPUP - Detalle Documento` | Modal de subida/detalle de documento (`JPG, PNG o PDF`, nombre y descripción) | ✅ | `12259:96191` |
| `SUJETOS` | `Añadir sujetos` | `AÑADIR SUJETO - información básica - Proveedor` | Ficha de alta/edición de sujeto rol Proveedor (razón social, tipo de servicios, condiciones de pago) | — | `12259:92601` |

---

## Deuda Técnica de Diseño (Diseñadora — Pendiente en `CRM V4`)

* **`AF 04` — Entes Administrativos:** Falta diseño de listado, ficha y gestión documental de Entes Administrativos en `CRM V4`.
* **`AF 04` / `AF 05` — Proyectos, Fincas y Cartografía SIGPAC/IFAP:** Faltan en `CRM V4` el Listado de Proyectos, el Wizard de 7 etapas (Zona de actuación, Datos generales, Fincas, Planos SIGPAC/IFAP, Capas de Cultivo y Riego, Campañas con modal "Ver tareas", y Tareas) y las herramientas de edición cartográfica.

---

## Protocolo de Actualización Incremental (Figbridge — `CRM V4`)

Cuando se abra una nueva copia `.fig` en Figma Desktop y el usuario pida actualizar este mapa:

1. **Verificar puente en vivo:** Llamar a `figma:bridge_status` y confirmar `pluginConnected: true`.
2. **Localizar página `CRM V4`:** Llamar a `figma:list_pages`, obtener el `id` de la página `CRM V4` (y cambiar a ella si no es `isCurrent`).
3. **Extracción única en `figma:run_script`:** Ejecutar un único script sobre `figma.currentPage` que:
   - Recorra nodos de primer nivel y `SECTION` hijas (como `Campañas`) excluyendo `USUARIOS` y `TAREAS`.
   - Extraiga `id`, `name`, `type`, `x`, `y`, `width`, `height`.
   - Para barras horizontales (`height < 700`), extraiga recursivamente su texto título.
   - Para pantallas/modales, extraiga los textos del área de contenido (`rx > 210` respecto al borde izquierdo del frame, o todos si `width < 1000`).
4. **Detección de Popup/Dialog:** Marcar `✅` si `width < 1000` (o no tiene menú lateral).
5. **Diff incremental sin sobrescribir trabajo previo:**
   - Comparar los `Identificador Figma` extraídos contra la tabla actual de `mapa_figma_af_estado.md`.
   - **Conservar intactas** las filas cuyo `Identificador Figma` ya exista (salvo que haya cambiado su `Nombre` o `Descripción` en Figma).
   - **Añadir** las pantallas/modales nuevos en su `Grupo` y `Proceso` correspondientes (repitiendo `Grupo` y `Proceso` en cada fila).
   - **Reportar** al usuario únicamente el resumen de pantallas **añadidas**, **modificadas** o **eliminadas** en la nueva versión.
