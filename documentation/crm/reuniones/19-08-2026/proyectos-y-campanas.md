# Acta — Proyectos y Campañas

**Fecha:** 19 de agosto de 2026
**Participantes:** Francisco Javier Rodriguez, José Ramón Martín, Ivan Castillo Calle, Miriam
**Fuente:** Transcripción "Laborebox - Módulo de creación de proyectos"

---

## Resumen de lo hablado

Se rediseña por completo el módulo de gestión de proyectos y campañas, eliminando el Wizard anterior y sustituyéndolo por una única pantalla de creación.

### Concepto contable
- El proyecto **no debe contener una copia estática** de parcelas, fincas ni ICPAC. Esa copia no tiene sentido porque las parcelas se mueven en el tiempo.
- Las fincas del proyecto **derivan de las campañas** que se ejecutan en él. La "foto exacta" del proyecto en un momento dado es la foto de la **campaña activa**.
- El análisis de costos/beneficios se hace a **nivel de campaña**, no de proyecto (el proyecto es un consolidado).
- El **centro de coste** es el punto de entrada de datos contable. Su denominación **no cambia de una campaña a otra**.

### Estructura del modelo
1. **Proyecto** (una pantalla, sin Wizard).
2. **Campaña** (dentro del proyecto; pestaña de campañas).
3. **Finca** (dentro de la campaña).
4. **Parcela SISPA/SIMPA** (asociada a finca).
5. **Capa de cultivo** (por finca; puede coger parcelas enteras o parciales).
6. **Capa de riego** (por sectores de riego; puede superponerse a capas de cultivo y parcelas).
7. **Tareas** (asignadas al centro de coste / capa de cultivo).

### Decisiones clave
- **Campaña base 2026**: permite agrupar contablemente varias campañas dentro de una campaña.
- **Duplicar campaña**: para aperturar la del año siguiente o al cerrar una.
- **Poda**: se imputa a la campaña siguiente (aunque la poda se haga en la campaña anterior).
- **Cultivos por finca**: un cultivo no puede estar en 2 fincas al mismo tiempo.
- **Tareas**: si no se asigna ninguna, quedan todas disponibles por defecto.
- **Riego**: aplicación a nivel de sector de riego; fitosanitarios a nivel de centro de coste; el cuaderno de campo trabaja a nivel de parcela SISPA.
- **Botón "Cancelar" → "Volver"**: no tiene sentido cancelar porque cada "guardar" persiste en base de datos directamente.

---

## Campos válidos / no válidos

### Válidos
| Campo | Notas |
|-------|-------|
| Nombre de campaña | Campo libre. |
| Campaña base | Agrupación contable (ej. 2026). |
| Fecha de inicio de campaña | Flexible, no fija. |
| Fecha de fin de campaña | Flexible, no fija. |
| Nombre de finca | — |
| Parcelas SISPA/SIMPA de la finca | Geometría + hectáreas. |
| Superficie (hectáreas) | Con 1 decimal (ej. 15,8 en vez de 15,881). |
| Metros cuadrados | Derivado: hectáreas × 1000. |
| Capa de cultivo | Cultivo + variedad + superficie + tareas. |
| Sector de riego | Nombre + tipo (goteo / aspersión) + superficie. |
| Años de plantación / plano de plantación | Información de cuando se plantaron los árboles. |
| Tareas asignadas | Por centro de coste / capa de cultivo. |

### No válidos
| Campo / enfoque | Motivo |
|----------------|--------|
| Fecha exacta de campaña (31 dic / 30 sep) | La campaña no puede ser fecha fija; haría lo mismo que todo el mundo. |
| Copia estática de parcelas/fincas en el proyecto | Las parcelas se mueven; la foto es la campaña activa. |
| Precisión excesiva de hectáreas (15,881) | Se redondea a 1 decimal (15,8). |

---

## Validaciones que debe haber

- **Confinamiento al dibujar**: el cursor no debe permitir pinchar fuera de la finca (hay que pinchar dentro de la finca).
- **Cuadre de superficies**: la suma de parcelas de cultivo debe cuadrar con la suma de parcelas SISPA; si no cuadra, emitir aviso y ofrecer **recalcular** o **redondear proporcionalmente** las hectáreas asignadas para que cuadre al milímetro.
- **Cálculo de intersección**: al cruzar una capa sobre varias parcelas, calcular el área solapada de cada parcela (no valen porcentajes ni restas directas).
- **Doble imputación**: una capa de riego que pisa varias capas de cultivo/parcelas debe dividirse por centro de coste y por parcela SISPA.
- **Filtro de tareas por capa**: en la capa de riego solo deben aparecer tareas de riego; en la capa de cultivo no deben aparecer las de riego.
- **Conversión hectáreas ↔ metros cuadrados** automática.

---

## Circunstancias en las que se solicita al usuario

- **Crear proyecto** → se crea directamente (sin Wizard).
- **Entrar en la pestaña de campañas** → ver/crear campaña.
- **Definir campaña** → pedir nombre, campaña base, fecha inicio, fecha fin.
- **Duplicar campaña** → para el año siguiente o al cerrar una.
- **Crear finca** → pedir datos generales y sus parcelas SISPA.
- **Añadir parcela SISPA** → asociar a la finca seleccionada.
- **Crear capa de cultivo** → seleccionar parcela(s), cultivo, variedad, superficie, tareas.
- **Crear capa de riego** → trazar sector, nombre, tipo (goteo/aspersión), superficie.
- **Asignar tareas** → por centro de coste / capa de cultivo.
- **Modificar superficie** → mostrar hectáreas (1 decimal) y metros cuadrados derivados.
