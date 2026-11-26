---
description: Definición funcional consolidada de Imputación de Tareas Propias (Operario y Encargado) según los documentos de 2024–2025
---

# 01. Imputación de Tareas Propias (Operario)

**Fuentes:** [`07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024.md`](../fuentes_md/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024.md) y [`09_2024-10-29_renion_25_10_2024.md`](../fuentes_md/09_2024-10-29_renion_25_10_2024.md).

---

## 1. Calendario y estados de visibilidad

- **Contexto del calendario:** Para el **Operario**, muestra exclusivamente sus propias tareas.
- **Código de colores del calendario:**
  - **Verde:** existen tareas y todas están validadas.
  - **Rojo / Naranja:** hay tareas pendientes de validación o envío.
  - **Amarillo:** hay tareas en borrador (`DRAFT`) sin enviar para validar.
  - **Sin color:** no existen tareas en ese día o el día aún no ha llegado.
  - **Círculo:** día actual.

![Calendario imputación de tareas](../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image3.png)

---

## 2. Listado diario, permisos e inmutabilidad (`TAREAS - 2`)

- **Filtro en Operario:** Solo aparecen las tareas en estado **borrador (`DRAFT`)** o **rechazadas (`REJECTED`)**. Las **validadas (`VALIDATED`) no se muestran**.
- **Edición (lápiz):** Abre el mismo flujo de creación con los datos precargados.
- **Borrado vs. Rechazo:** Una tarea **solo puede ser borrada por quien la introdujo**. El encargado puede rechazarla, pero nunca borrarla; es el operario quien debe corregirla o eliminarla.
- **Inmutabilidad:** Una vez **validada**, la tarea **no puede ser modificada por el operario** (solo por el encargado, incluyendo observaciones).
- **Botón *Enviar para validación*:** Exclusivo del entorno del operario.

![Listado diario de tareas](../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image10.png)

---

## 3. Selección de tarea y bifurcaciones del flujo

1. **Categoría y subtarea:** La zona superior muestra los tipos de tarea; al pulsar uno se filtran las subtareas inferiores. El botón **Siguiente** avanza al primer paso configurado en el CRM para esa tarea.
2. **Maquinaria y combustible (si la tarea lo requiere):** Solicita `Nº Apero` y `Nº Vehículo` (y combustible en prototipo, aunque el documento señala la necesidad de llevar un **contador de combustible independiente** no ligado directamente a ninguna tarea).
3. **Flujo especial `104. Porte Remolques a Tolva` (`refillingTask`):**
   - Solicita **Cuadrilla**, **Parcela** y **Porcentaje de llenado** con botón **Añadir** (más claro que *Insertar*).
   - Capacidades definidas: **`25%`**, **`50%`**, **`75%`** y **`100%`** *(en reunión 25/10/2024 se anotó guardar cada iteración en storage local con la **hora exacta del teléfono** en el momento de la inserción)*.
   - Al pulsar **Continuar** termina el bucle y pasa a la pantalla de **Horas**.
4. **Horas y cierre:**
   - **Siempre** solicita las horas realizadas al final.
   - En tareas tipo **`104`** (remolque a tolva), las horas se **prorratean proporcionalmente** entre los portes creados en el mismo lote, y el botón **Seleccionar otra tarea** aparece ya aquí (vuelve al selector sin pasar por el mapa, porque cada porte ya indicó su parcela).
   - En el **resto de tareas**, tras indicar las horas pasa obligatoriamente a la **Selección de parcela (centro de coste)** en el mapa (con popup de confirmación con el nombre de la parcela, según acta `25-10-2024`).
5. **Guardado incremental y diálogo de envío:**
   - Por seguridad, **cada tarea se intenta guardar cada vez que se finaliza**, aunque se encadenen varias con *Seleccionar otra tarea*.
   - Al pulsar **Terminar / Finalizar**, aparece el diálogo **`"¿ENVIAR DATOS PARA QUE SEAN VALIDADOS?"` (Sí / No)**, llevando a la pantalla de *Gracias* o *Error de envío*.

| Selección de tarea | Maquinaria | Porte `104` | Horas | Parcela en mapa |
| :---: | :---: | :---: | :---: | :---: |
| <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image11.png" width="150" /> | <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image12.png" width="150" /> | <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image13.png" width="150" /> | <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image14.png" width="150" /> | <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image15.png" width="150" /> |

---

## 4. Funcional y Flujo Definitivo Consolidado (Post-cambios 2024–2025)

### Decisiones tomadas vs. descartadas
- **Descartado:** Distribución automática antigua en `104` sin hora de inserción; botón *Insertar* (sustituido por *Añadir*); centros de coste no-parcela (`708` vehículo) frente al modelo real 1:1 de parcela de cultivo; mostrar tareas ya validadas en el listado del operario.
- **Consolidado:** Visibilidad exclusiva de `DRAFT` y `REJECTED` en Operario; inmutabilidad post-validación; capacidades `25/50/75/100%` en `104` con guardado por iteración + hora del dispositivo + prorrateo de horas; guardado incremental por seguridad al finalizar cada tarea; diálogo `"¿ENVIAR DATOS PARA QUE SEAN VALIDADOS?"`; y contador de combustible independiente en Depósitos.

### Descripción funcional definitiva
El operario (o el encargado en su propio diario / diario del trabajador) imputa su jornada seleccionando fecha en el calendario coloreado por estado, revisando sus tareas pendientes/rechazadas y añadiendo nuevas tareas tipificadas (`tipo` → `subtarea`). Según la configuración de la tarea en el CRM, el flujo solicita maquinaria/apero, abre el bucle de portes `104` (cuadrilla, parcela, `%` llenado y hora) o salta directo a horas. Las tareas productivas estándar seleccionan parcela en mapa con confirmación; las `104` prorratean sus horas entre los portes del lote sin pasar por el mapa final. Cada tarea se persiste al finalizar y el lote diario se remite a validación mediante confirmación explícita.

### Flujo de trabajo definitivo

```mermaid
flowchart TD
    A["1. Calendario (TAREAS - 1)<br/>Verde: validado | Amarillo: borrador | Rojo/Naranja: pendiente"] --> B["2. Listado del día (TAREAS - 2)<br/>Solo DRAFT y REJECTED (lápiz edita, papelera borra)"]
    B -->|Añadir nueva tarea| C["3. Tipo y Subtarea (TAREAS - 3)"]
    C --> D{"¿Requiere vehículo/apero?"}
    D -->|Sí| D1["4a. Seleccionar Apero y Vehículo"]
    D -->|No| E
    D1 --> E{"¿Es tipo 104 / Porte?"}
    E -->|Sí| E1["4b. Bucle Porte 104 (Botón Añadir)<br/>Cuadrilla + Parcela + 25/50/75/100% + Hora teléfono<br/>Continuar cierra bucle"]
    E -->|No| F
    E1 --> F["5. Horas y Horas Extra<br/>(En 104: prorrateo automático en el lote)"]
    F --> G{"¿Es tipo 104?"}
    G -->|Sí| H["6a. Guardado incremental<br/>Botón Seleccionar otra tarea o Terminar"]
    G -->|No| G1["6b. Mapa: Seleccionar Parcela (Centro de Coste)<br/>+ Popup confirmación nombre parcela"]
    G1 --> H
    H -->|Terminar| I["7. Diálogo: ¿ENVIAR DATOS PARA QUE SEAN VALIDADOS?"]
    I -->|Sí| J["8. Pantalla Gracias / Error envío (reintento)"]
    I -->|No| B
```
