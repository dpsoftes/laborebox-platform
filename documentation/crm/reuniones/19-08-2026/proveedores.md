# Acta — Proveedores (Sujetos externos / ETT)

**Fecha:** 19 de agosto de 2026
**Participantes:** Francisco Javier Rodriguez, José Ramón Martín, Ivan Castillo Calle, Miriam
**Fuente:** Transcripción "Laborebox - Módulo de creación de proyectos"

---

## Resumen de lo hablado

Se trata la parte de **proveedores**, vinculada a los sujetos **externos** (ETT). Es la última pieza antes de la aplicación móvil.

### Concepto
- **Externo (ETT)**: no apunta horas él mismo; es el encargado quien le pasa lista. La referencia la da el proveedor.
- **Diario de cuadrilla**: el encargado pasa lista a **externos y eventuales** (no a los fijos, que fichan con su propia aplicación).
- **Servicio externo personal**: proveedor + número de horas + número de personas + tarea, dentro del diario de cuadrilla.

### Problema detectado
- En el diario de cuadrilla falta el **coste** y el **centro de coste** asociado: se sabe cuánto cuesta cada trabajador (por su tarifa), pero no está resuelto dónde se imputa.

### Tarifas de proveedor
- El proveedor cobra **diferentes tarifas por tarea y por trabajador** (ej. tractorista vs peón, manijero, etc.).
- Las tarifas van **por proyecto** (en una finca puede cobrar una cosa y en otra otra). NO a nivel global.
- Se usa un **selector de fecha**: se toma la última fecha introducida (histórico de tarifas).
- Proveedores, clientes, productos y activos fijos son **independientes de las campañas**.

### Estructura de pantallas
- En **Sujeto → Proveedor**: datos generales (tipo de servicio = ETT, condiciones de pago).
- En **Proyecto**: se añade el proveedor (modal con listado de proveedores no añadidos) y se definen las **tarifas por tarea**, con su fecha de inicio y fin.
- Ficha del proveedor en proyecto con pestañas: **Tarifas** y **Albaranes**.

### Edición y borrado
- **Borrar proveedor** solo si no tiene movimiento (sin imputaciones ni trabajadores asociados).
- Si ya tiene relación (servicios, cuadrilla), **no se puede borrar**: se **desactiva/inactiva** para ese proyecto.
- El histórico se conserva siempre.

### Albaranes
- Cada parte de cuadrilla genera un **albarán** del proveedor.
- Se listan por proveedor con los trabajadores, tareas, precios y costes aplicados.
- Al **enviar el cuaderno de campo**, los albaranes deben **congelarse** (no modificables).

---

## Campos válidos / no válidos

### Válidos
| Campo | Notas |
|-------|-------|
| Tipo de servicio (ETT) | En el sujeto proveedor. |
| Condiciones de pago | En el sujeto proveedor. |
| Referencia | La da el proveedor. |
| Nº de horas | En servicio externo personal. |
| Nº de personas | En servicio externo personal. |
| Tarea | Asociada al proveedor y a la tarifa. |
| Tarifa por tarea / proyecto / fecha | Con histórico. |
| Fecha de inicio / fin de tarifa | Define vigencia. |
| Albaranes | Histórico por proveedor. |
| Activo / Inactivo | Estado dentro del proyecto. |

### No válidos
| Campo / enfoque | Motivo |
|----------------|--------|
| Tarifa a nivel global | Debe ir por proyecto. |
| Borrar proveedor con movimiento | Solo se desactiva; el histórico se conserva. |
| Tarifa única por proveedor | Varía por tarea y por trabajador. |

---

## Validaciones que debe haber

- **No borrar** un proveedor con trabajadores asociados o que forme parte de una cuadrilla (validación en backend). Solo **desactivar**.
- **Borrado permitido** únicamente si no tiene registros/imputaciones.
- **Tarifa por fecha**: al definir tarifas, se toma la última fecha activa; el histórico de tarifas se conserva.
- **Cierre automático** del período anterior al añadir una nueva tarifa con fecha.
- **Congelación de albaranes**: al enviar el cuaderno de campo, los albaranes no se pueden modificar ni borrar.
- **Edición de albarán** limitada (solo hasta cierto punto / antes de enviar).

---

## Circunstancias en las que se solicita al usuario

- **Añadir proveedor al proyecto** → modal con listado de proveedores no añadidos; seleccionar uno.
- **Definir tarifas** → por tarea, con fecha de inicio (y fin opcional).
- **Editar proveedor** → activar/desactivar para ese proyecto (sin perder histórico).
- **Ver albaranes** → listado por días con trabajadores, tareas y costes.
- **Servicio externo personal (diario de cuadrilla)** → proveedor, nº horas, nº personas, tarea.
- **Enviar cuaderno de campo** → congelar albaranes afectados.
