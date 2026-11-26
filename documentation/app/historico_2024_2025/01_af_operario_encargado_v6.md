---
description: Reglas de negocio reales extraídas del AF Recogidas (25/09/2024), Descripción Funcional Encargado V6 (29/04/2025) y Recetas y Tratamientos V2 (22/04/2025)
---

# AF Real 2024–2025 — Operario, Encargado y Técnico

Síntesis de reglas funcionales que **no eran visibles solo desde las capturas de Figma** ([`../af_deducido/`](../af_deducido/)).

---

## 1. Imputación de Tareas (`Agrogenil_Análisis funcional recogidas_25092024.docx`)

- **Visibilidad en listado del Operario (`TAREAS - 2`):** Solo se muestran tareas en estado **borrador (`DRAFT`)** o **rechazadas (`REJECTED`)**. Las **validadas (`VALIDATED`) no aparecen**.
- **Borrado vs. Rechazo e inmutabilidad:**
  - Solo puede borrar una tarea la persona que la introdujo.
  - El encargado rechaza (no borra) y el operario la corrige o elimina.
  - Una vez **validada**, la tarea es **inmutable para el operario** (solo el encargado puede editarla o añadir observaciones).
- **Centro de coste:** Cada parcela de cultivo (`layer_parcel_crops`) tiene un único centro de coste (1:1). *(Nota: una anotación antigua del `.docx` sobre `708. Mantenimiento de vehículos` como centro de coste no-parcela quedó descartada en el modelo actual).*
- **Flujo `104. Porte Remolques a Tolva`:**
  - Bucle con botón **Añadir** (`cuadrilla + parcela + % llenado + hora del dispositivo en la inserción`) y **Continuar** para cerrar el bucle.
  - Capacidades reales de llenado: **`25%`**, **`50%`**, **`75%`** y **`100%`**.
  - Las horas introducidas en `TAREAS - 6` se **prorratean proporcionalmente** entre los portes del mismo lote.
  - El botón **Seleccionar otra tarea** aparece ya en `TAREAS - 6` (sin pasar por `TAREAS - 8`) y vuelve al selector de tareas.
- **Guardado incremental y confirmación:** Cada tarea se guarda al finalizarla; al pulsar **Terminar / Finalizar**, aparece el diálogo **`"¿ENVIAR DATOS PARA QUE SEAN VALIDADOS?"` (Sí / No)**.
- **Combustible independiente:** Contempla contador/repostaje independiente no asociado directamente a una tarea (Depósitos).

---

## 2. Rol Encargado (`DESCRIPCION FUNCIONAL DEL ENCARGADO DESDE LA APP V6.docx`)

### 2.1. Códigos de color de calendarios
- **Diario del encargado:**
  - **Blanco:** días futuros sin trabajo.
  - **Rojo completo:** días pasados trabajados sin ninguna entrada registrada.
  - **Círculo rojo:** día actual.
  - **Verde:** días anteriores registrados y cerrados como correctos.
  - **Amarillo:** borrador.
- **Validaciones (Diario del trabajador):** **Verde** = todos los operarios del día validados; **Rojo** = quedan operarios por validar. En días verdes permite edición y re-validación con doble confirmación.
- **Diario de cuadrillas:** **Blanco** = ninguna cuadrilla pasó lista; **Rojo** = pasaron lista pero faltan datos o validaciones; **Verde** = trabajadores registrados y tareas validadas.

### 2.2. Diario del encargado (estructura diaria)
- **Obligatorias:** Registro de riego y Registro de pluviómetro.
- **Acceso rápido:** Tarea `717 "Encargado"` (visible, solo se activa si se marca con check).
- **Opcional:** Otras tareas (grupos 1 al 7), con el mismo flujo que el operario **sin pasar por validación** (la imputa el propio encargado).

### 2.3. Riego, Pluviómetro y Puntos Fijos
- **Riego:** Cada sector depende de un punto de riego (bomba con `m³/h`). Permite añadir tratamiento de abono eligiendo velocidad (`25 / 50 / 75 / 100` o campo libre entero), mostrando cálculo de kg consumidos y edición de stock con **Observaciones obligatorias**. Acumulativo en el día.
- **Pluviómetro:** Muestra el pluviómetro referente/base fijado desde CMS; las lecturas del día se acumulan (máximo `99 mm`).
- **Campaña de riego:** Del **1 de octubre al 30 de septiembre**.
- **Puntos fijos:**
  - *Contador de Agua*: nombre, geolocalización, `m³`, foto, fecha/hora.
  - *Pluviometría*: nombre, tipo, geolocalización, `mm`, foto, fecha/hora.
  - *Contador de insectos*: nombre insecto, geolocalización, nº insectos, foto, fecha/hora *(nota: posible media de últimos 3 días)*.
  - *Otros*: muestras de suelo, tierra, agua, hojas con observaciones libres y foto.

### 2.4. Stock (Almacenes y Depósitos)
- **Almacenes:** Listado con nº de productos; edición de tamaño/formato y cantidad con histórico (`fecha, tamaño, cantidad, usuario`); alta de artículo o entrada por albarán con fotografía.
- **Depósitos:** Editar stock exige **observaciones + fotografía**. **Repostar** exige vehículo, litros y **fotografía obligatoria del contador del depósito**.

---

## 3. Recetas y Tratamientos (`Recetas y tratamientos V2 reunión 22-04-2025.docx` + V6)

### 3.1. Creación por el Técnico
- Multiselección de **proyectos, cultivos, variedades y parcelas**, más rango de fechas de aplicación.
- **Cálculos automáticos de receta:**
  - $\text{Área total} = \sum \text{área parcelas seleccionadas}$ (solo lectura).
  - $\text{Cantidad total de mezcla} = \text{Área total} \times \text{Volumen de caldo (L/ha)}$.
  - $\text{Nº de tanques} = \text{Cantidad total de mezcla} / \text{Capacidad del remolque o apero (L)}$.
  - $\text{Cantidad del último tanque} = \text{resto de la división}$ (ej. `12.51` tanques $\rightarrow$ 12 tanques completos + 13º tanque con el resto).
  - Los componentes se expresan por el volumen base de caldo (ej. `300 ml` por cada `800 L/ha`).
- **Validación legal y generación de tareas internas:** Al crear, el servidor valida normativa vigente (aviso si incumple, permitiendo volver o continuar). Al confirmar, crea **tareas internas de tratamiento por cada parcela/cultivo** enlazadas a recintos SIGPAC para alimentar el **Cuaderno/Diario de Campo oficial**, y notifica al encargado.

### 3.2. Asignación y Ejecución (Encargado y Operario)
- **Asignación:** El encargado selecciona el tratamiento activo y lo asigna a uno o varios **tractoristas** (exclusivamente operarios con documentación en regla para conducir el vehículo necesario), incluido él mismo.
- **Ejecución por Operario (grupo 5):** Selecciona vehículo y apero (recalcula cubas), indica nº de tanques aplicados (puede editar cantidades consumidas para regularizar stock rellenando **Observaciones obligatorias**), selecciona parcelas en mapa e introduce **hectáreas trabajadas / % de aplicación por parcela**. **El operario nunca puede finalizar un tratamiento.**
- **Cierre (solo Encargado, desde Histórico de Tratamientos):**
  - Botón **FIN TRATAMIENTO** (doble confirmación): habilitado solo cuando los tanques aplicados igualan los prescritos.
  - **Forzar finalización:** check con doble confirmación y **Observaciones obligatorias**; crea los partes faltantes, valida tareas internas y pasa el borrador de diario de campo a definitivo (**Inactivos**).
  - **Reapertura:** Un tratamiento inactivo puede reabrirse manteniendo las fechas originales del técnico (marcado como desfasado si venció).
