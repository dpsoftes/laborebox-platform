---
description: Reglas de Diario de Cuadrillas, Evolutivo de Trabajadores Externos (2024-2025) y Alternativa QR al Reconocimiento Facial
---

# Cuadrillas, Trabajadores Externos y Alternativa QR (2024–2025)

Síntesis de los documentos `Lógica del diario de cuadrillas según af reu 17-10-2024.docx`, `crewdiary.docx`, `Evolutivo trabajadores externos v2 desarrollo.docx` y `alternativa a reconocimiento facial.docx`.

---

## 1. Lógica del Diario de Cuadrillas

- **Modo de operación:** Diseñado para final de jornada (previsto inicialmente en **modo online**).
- **Asignación global vs. individual:** Al seleccionar parcela(s) (`nº plantas` o `nº hectáreas`) y tarea principal de la cuadrilla, se asignan automáticamente a todos los trabajadores eventuales (y externos) con las horas por defecto definidas a nivel de proyecto/país, pudiendo modificarse individualmente por trabajador.
- **Datos diarios de cuadrilla:** `nº de olivos` o `hectáreas trabajadas`, `nº de remolques` y `nº de camiones` (los portes de remolques se asocian con los partes de la tarea `104`).
- **Trabajadores fijos:** Si están asignados a la cuadrilla, aparecen solo a modo informativo (imputan sus tareas individualmente o vía *Diario del trabajador*).
- **Horas por defecto configurables por país:** En lugar de hardcodear `7h` (España) / `8h` (Portugal), la configuración de horas estándar debe residir en el maestro de **países/proyectos en el CRM** y asociar el país al trabajador en su alta.

---

## 2. Evolutivo Trabajadores Externos (`crewdiary.docx` y `v2 desarrollo`)

- **Unificación de flujo (de 3 tipos a 2):**
  1. **Fijos:** pasan lista y registran tareas de forma individual (o el encargado por ellos).
  2. **Eventuales y Externos:** **todos pasan por "Pasar lista"** (se elimina el antiguo servicio `/daily-crews/add-external` y la entrada manual de nº de personas/horas en *Servicios Externos Personas*). Para frontend el comportamiento es equivalente, cambiando solo la agrupación visual por proveedor.
- **Pasar lista y alta rápida de externo:** En búsqueda manual aparecen todos los externos vinculados a un proveedor (`ETT` / subcontrata). Si no existe, el alta rápida permite crearlo **sin exigir fotografía** y seleccionando **Proveedor de servicios** en lugar de empresa.
- **Checklist día anterior (`acata 08-04-2025`):** Requisito de incorporar al personal del día anterior mediante listado con checklist (`Foto`, `Nombre`, `Puesto`, `Tipo de trabajador`, `Proveedor`).
- **Servicios Externos (Personas):** Se calcula automáticamente agrupado por proveedor según los asistentes de *Pasar lista*, con botón para adjuntar **albarán** y desplegable para editar tarea/horas individuales.
- **Servicios Externos (Vehículos y Maquinaria):** Permite asociar un trabajador externo (de los que pasaron lista de ese proveedor) a la máquina alquilada, cambiándole automáticamente su código de tarea e indicando si el coste del empleado va incluido en el albarán del servicio y si el combustible proviene del almacén interno.

---

## 3. Alternativa QR al Reconocimiento Facial (`alternativa a reconocimiento facial.docx`)

Ante la complejidad de un reconocimiento facial robusto en **modo offline**, se propuso sustituirlo por **código QR por trabajador**:
- Al dar de alta al trabajador se genera (o vincula desde tarjeta preimpresa) un **código QR único**.
- Al pasar lista, el encargado escanea el QR (tarjeta física o foto en móvil) y la app muestra la ficha con la **fotografía del trabajador** para verificación visual instantánea.
