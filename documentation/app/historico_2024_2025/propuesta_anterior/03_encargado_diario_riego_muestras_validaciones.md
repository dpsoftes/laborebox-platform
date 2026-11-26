---
description: Definición funcional consolidada de Diario del Encargado, Riego, Pluviómetro, Puntos Fijos, Validaciones y Diario del Trabajador (V6, abril 2025)
---

# 03. Encargado: Diario, Riego, Muestras, Validaciones y Diario del Trabajador

**Fuentes:** [`19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6.md`](../fuentes_md/19_2025-04-29_descripcion_funcional_del_encargado_desde_la_app_v6.md) y [`07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024.md`](../fuentes_md/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024.md).

---

## 1. Diario del Encargado

- **Calendario (código de colores):**
  - **Blanco:** días futuros sin trabajo.
  - **Rojo completo:** días pasados trabajados sin ninguna entrada registrada.
  - **Círculo rojo:** día actual.
  - **Verde:** días anteriores cerrados como correctos.
  - **Amarillo:** borrador.
- **Estructura diaria:**
  1. **Registro de riego** *(obligatoria)*.
  2. **Registro de pluviómetro** *(obligatoria)*.
  3. **Tarea `717 "Encargado"`:** acceso rápido visible; solo se activa si se marca con check.
  4. **Otras tareas (grupos 1 al 7):** opcionales; siguen el mismo flujo que el operario, **sin pasar por validación** al imputarlas el propio encargado.

---

## 2. Registro de Riego

- Selección de **sector de riego** sobre el mapa (cada sector depende siempre de un **punto de riego / bomba** con `m³/h`).
- Modal para introducir **horas trabajadas** e indicar si lleva **tratamiento de abono**:
  - Selector de productos bajo clasificación **Abonos**.
  - Velocidad de aplicación: **`25 / 50 / 75 / 100`** o **campo libre entero**.
  - Cálculo proporcional de kg de abono consumidos según litros/horas.
  - Campo editable para regularizar stock (exige rellenar **Observaciones**).
- Permite múltiples registros acumulativos en el mismo día.

---

## 3. Pluviómetro y Puntos Fijos (Muestras)

- **Campaña de riego:** Abarca del **1 de octubre al 30 de septiembre**.
- **Pluviómetro base:** Muestra por defecto el pluviómetro referente definido en el CMS; las lecturas del día se acumulan en un único resultado (máximo `99 mm`).
- **Puntos fijos (selector por tipo):**
  - **Contador de Agua:** nombre, geolocalización, `m³`, fotografía, fecha/hora.
  - **Pluviometría:** nombre, tipo, geolocalización, `mm` (máx. `99`), fotografía, fecha/hora.
  - **Contador de insectos:** nombre insecto, geolocalización, `nº insectos`, fotografía, fecha/hora *(nota: posible media de los últimos 3 días)*.
  - **Otros (suelo, tierra, agua, hojas):** nombre de muestra, geolocalización, observaciones libres, fotografía, fecha/hora.
- **Resumen en Menú Hamburguesa → Muestras:** Agrupado por periodo temporal (*últimas 24h*, *última semana*, *último mes*) y por *campaña*.

---

## 4. Validaciones (Diario del trabajador)

- **Calendario:** **Verde** (todos los operarios del día validados) | **Rojo** (quedan operarios por validar).
- En días rojos muestra el listado de operarios y sus tareas pendientes; al validar un usuario, su caja se minimiza dejando abiertos solo los pendientes (con **doble confirmación**).
- En días verdes permite abrir el resumen con edición y re-validación.
- **Campos editables por el encargado en validación:** `parcela`, `tarea`, `subtarea` y `tiempo` (además de observaciones).

---

## 5. Diario del Trabajador

- Permite al encargado imputar tareas en nombre de trabajadores **fijos o fijos discontinuos** que no disponen de la app móvil.
- Tras seleccionar al trabajador en el desplegable, ejecuta exactamente el mismo flujo paso a paso que el rol Operario.

---

## 6. Funcional y Flujo Definitivo Consolidado (Post-cambios 2024–2025)

### Decisiones tomadas vs. descartadas
- **Descartado:** Mezclar la campaña de riego con la campaña agrícola estándar (se fija del 1 oct al 30 sept); validar tareas de operario sin opción de corrección previa por el encargado; permitir que el propio encargado se auto-valide sus tareas extra.
- **Consolidado:** Diario del encargado con 2 bloqueos diarios obligatorios (Riego + Pluviómetro), acceso rápido `717` bajo check y tareas extra auto-validadas; riego vinculado a sector → punto de riego/bomba (`m³/h`) con fertirrigación opcional (`25/50/75/100` o libre + regularización con observaciones); puntos fijos tipificados con geolocalización y foto; validaciones con calendario verde/rojo, edición de parcela/tarea/subtarea/tiempo y doble confirmación; y Diario del trabajador con flujo espejo del Operario.

### Descripción funcional definitiva
El encargado centraliza en su menú de **Diarios** la operación diaria de campo: cumple sus registros obligatorios (*Riego* con posible abono y *Pluviómetro* acumulativo de campaña), registra mediciones en *Puntos fijos* (agua, lluvia, insectos, muestras libres), imputa sus propias tareas extra sin validación, suple a trabajadores fijos sin móvil mediante el *Diario del trabajador*, y revisa/corrige/valida diariamente las tareas remitidas por los operarios.

### Flujo de trabajo definitivo

```mermaid
flowchart TD
    A["Menú Diarios (Encargado)"] --> B["Diario del Encargado<br/>Calendario (Blanco/Rojo/Verde/Amarillo)"]
    A --> C["Validaciones<br/>Calendario (Rojo: pendientes | Verde: todo validado)"]
    A --> D["Diario del Trabajador<br/>Selector de operario fijo sin app"]
    B --> B1["Obligatorio: Riego (sector/bomba + horas + abono opcional)"]
    B --> B2["Obligatorio: Pluviómetro base (acumulativo, máx 99 mm)"]
    B --> B3["Opcional: Check 717 + Otras tareas (sin validación)"]
    C --> C1["Revisar tareas por operario → Editar parcela/tarea/subtarea/tiempo → Validar (doble confirmación)"]
    D --> D1["Ejecuta flujo completo de Imputación de Tareas del Operario"]
```
