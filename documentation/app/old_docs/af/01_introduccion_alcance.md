# 01. Introducción y Alcance

## Ficha del documento

| Campo | Valor |
|---|---|
| Proyecto | Laborebox - Aplicación móvil |
| Entorno / proyecto | Variable según explotación o proyecto seleccionado. Los nombres visibles en las capturas son datos de ejemplo del prototipo. |
| Roles analizados | Operario, Encargado y Técnico |
| Versión del documento | v4 - 26/06/2026 |

Documento basado en las pantallas funcionales facilitadas para los roles Operario, Encargado y Técnico. El objetivo es recoger el comportamiento esperado de la aplicación móvil, sus módulos principales, flujos de uso y reglas funcionales visibles en el prototipo.

> [!NOTE]
> **Nota de alcance:** este documento recoge los roles Operario, Encargado y Técnico. Queda preparado para completarse con otros roles o reglas de negocio cuando se incorporen nuevas capturas y validaciones.

> [!IMPORTANT]
> **Nota sobre prototipo:** el nombre final de la app móvil es **Laborebox**. Cualquier logo, denominación de explotación o dato empresarial visible en las capturas debe entenderse como información de ejemplo del prototipo.

---

## 1. Situación actual

Laborebox plantea una aplicación móvil orientada a la gestión operativa de trabajos agrícolas en campo. El rol **Operario** dispone de una interfaz centrada en la ejecución diaria, el rol **Encargado** incorpora funciones de coordinación, supervisión, validación y gestión de recursos, y el rol **Técnico** se orienta a la gestión de proyectos, recetas/prescripciones, tratamientos, muestras, stock e incidencias.

Las pantallas facilitadas muestran una experiencia guiada, con navegación inferior fija, cabecera de usuario, uso intensivo de mapa satélite y formularios simplificados para registrar información desde el terreno de forma rápida y trazable.

---

## 2. Alcance del análisis funcional

El presente documento describe a nivel funcional los módulos visibles para los roles Operario, Encargado y Técnico y los flujos derivados de las capturas aportadas. No entra en detalle técnico, modelo de datos interno, integraciones, roles no facilitados ni reglas de negocio que no puedan inferirse de las pantallas.

- **Canal principal:** aplicación móvil para uso en campo.
- **Roles analizados:** Operario, Encargado y Técnico.
- **Nombre final de la app móvil:** Laborebox.
- Las denominaciones, logos o explotaciones visibles en capturas se consideran datos de prototipo y no condicionan el alcance funcional.
- **Módulos y flujos visibles para Operario:** Inicio, Tareas, Incidencias/Partes, Depósitos, Ajustes y Aplicar tratamiento.
- **Módulos y flujos visibles para Encargado:** Inicio, Tareas, Validaciones, Tratamientos, Stock, Incidencias, Diario del encargado, Puntos fijos/Muestreo, Riego, Diario de trabajador y Diario de cuadrillas.
- **Módulos y flujos visibles para Técnico:** Proyectos, Inicio/Mapa, Incidencias, Muestras, Tareas, Recetas, Tratamientos, Stock, Almacenes y Depósitos.
- **Contexto funcional:** explotación agrícola, campañas, parcelas, centros de coste, trabajadores, cuadrillas, vehículos, aperos, productos, recetas, depósitos, almacenes y validación de tareas.
- **Estado del documento:** v4 funcional corregida, pendiente de validación por stakeholders y de completar con reglas de negocio no visibles en las pantallas.

---

## 2.1. Estructura de navegación común

Elementos de interfaz compartidos por los tres roles (cabecera, navegación y acciones fijas).

| ID | Funcionalidad | Descripción | Resultado esperado |
|---|---|---|---|
| NAV-01 | Cabecera | Muestra imagen corporativa, nombre del usuario, fotografía/avatar y acceso a ajustes. | El usuario identifica su sesión y accede a su perfil desde cualquier pantalla principal. |
| NAV-02 | Menú inferior | Incluye accesos principales adaptados al rol. En Operario se visualizan Inicio, Tarea, Incidencias y Depósitos. En Encargado se visualizan Inicio, Tarea, Incidencias, Tratamientos y Stock. En Técnico se visualizan Inicio, Incidencias, Muestras, Tareas y Stock. | Cada usuario navega entre módulos sin perder el contexto de trabajo. |
| NAV-03 | Botón volver | Las pantallas de detalle y formularios incorporan flecha de retorno. | El usuario puede regresar al paso anterior sin completar el flujo. |
| NAV-04 | Acciones fijas | Los formularios relevantes muestran botones principales en la parte inferior: Continuar, Enviar, Finalizar, Guardar o Volver al inicio. | La acción principal es visible y accesible en móvil. |
| NAV-05 | Terminología por rol | La etiqueta visible puede variar entre Tarea y Tareas según el rol y la pantalla mostrada. | El documento mantiene el concepto funcional aunque el literal pueda ajustarse en diseño final. |

> [!NOTE]
> Continúa en [Rol Operario](./02_rol_operario.md), [Rol Encargado](./03_rol_encargado.md) y [Rol Técnico](./04_rol_tecnico.md).
