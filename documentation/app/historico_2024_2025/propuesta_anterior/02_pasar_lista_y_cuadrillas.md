---
description: Evolución funcional completa de Pasar Lista y Diario de Cuadrillas (2024–2025), incluyendo el Evolutivo de Trabajadores Externos y la alternativa QR
---

# 02. Pasar Lista y Diario de Cuadrillas

**Fuentes:** [`03_2024-10-04_logica_del_diario_de_cuadrillas.md`](../fuentes_md/03_2024-10-04_logica_del_diario_de_cuadrillas.md), [`06_2024-10-15_alternativa_a_reconocimiento_facial.md`](../fuentes_md/06_2024-10-15_alternativa_a_reconocimiento_facial.md), [`08_2024-10-17_logica_del_diario_de_cuadrillas_segun_af_reu_17_10_2024.md`](../fuentes_md/08_2024-10-17_logica_del_diario_de_cuadrillas_segun_af_reu_17_10_2024.md), [`14_2025-02-04_crewdiary.md`](../fuentes_md/14_2025-02-04_crewdiary.md), [`15_2025-04-08_evolutivo_trabajadores_externos_evolutivo_trabajadores_externos_v2_desarrollo.md`](../fuentes_md/15_2025-04-08_evolutivo_trabajadores_externos_evolutivo_trabajadores_externos_v2_desarrollo.md) y [`16_2025-04-08_acata_08_04_2025.md`](../fuentes_md/16_2025-04-08_acata_08_04_2025.md).

---

## 1. Pasar Lista (Conformación de cuadrillas)

### Flujo base (AF Recogidas + V6)
- Cada día las cuadrillas asociadas a la campaña del encargado comienzan vacías.
- Al seleccionar una cuadrilla (o crear una nueva indicando nombre, código y manijero responsable), se lanza la captura de operarios:
  - **Reconocimiento facial:** recorre los rostros y marca en **verde** los reconocidos (fichados) y en **rojo** los no reconocidos.
  - **Si falla o no está:** permite **fichar manualmente** (búsqueda en BD) o **dar de alta rápida** al operario (nombre, apellidos, documento, foto de rostro y foto de documento), o marcar **ausencia** con comentario.
- **Checklist del día anterior (`08-04-2025`):** Requisito de poder incorporar al personal del día anterior mediante un checklist con `Foto`, `Nombre`, `Puesto`, `Tipo de trabajador` y `Proveedor`.

### Cambio de criterio: Alternativa QR al reconocimiento facial (`15-10-2024`)
Ante la dificultad de ejecutar reconocimiento facial fiable en **modo offline**, se propuso sustituirlo por **código QR único por trabajador**:
- Generado al dar de alta al trabajador (o vinculado a una tarjeta QR preimpresa).
- El encargado escanea el QR (tarjeta o foto en el móvil del trabajador) y la app muestra la ficha con su **fotografía** para verificación visual instantánea.

| Selección de cuadrilla | Reconocimiento / Alta | Resumen |
| :---: | :---: | :---: |
| <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image19.png" width="180" /> | <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image22.png" width="180" /> | <img src="../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image24.png" width="180" /> |

---

## 2. Diario de Cuadrillas y Evolutivo de Trabajadores Externos (2025)

### Calendario y operación online
- **Blanco:** ninguna cuadrilla pasó lista ese día.
- **Rojo:** hay cuadrillas que pasaron lista pero faltan datos diarios o validaciones.
- **Verde:** trabajadores registrados y tareas validadas.
- Previsto inicialmente para operar en **modo online** al final de la jornada.

### Unificación definitiva de flujos (`crewdiary.docx` y `Evolutivo v2`, 2025)
Se pasó de **3 tipos de trabajadores** a **2 comportamientos operativos**:
1. **Fijos:** pasan lista y registran sus tareas individualmente (o vía *Diario del trabajador*). En el diario de cuadrilla aparecen solo a modo informativo.
2. **Eventuales y Externos:** **todos pasan obligatoriamente por "Pasar lista"**. Se eliminó la entrada manual en *Servicios Externos (Personas)* y el antiguo endpoint `/daily-crews/add-external`.

### Reglas de asignación y cálculo en el Diario de Cuadrillas
- **Búsqueda y alta rápida de externo:** En la búsqueda manual de *Pasar lista* aparecen todos los externos vinculados a un proveedor (`ETT` / subcontrata). Si no existe, el alta rápida permite crearlo **sin fotografía obligatoria** y seleccionando **Proveedor de servicios** en lugar de empresa.
- **Tarea global y horas por país:** Al seleccionar parcela(s) (`nº plantas` o `nº hectáreas`, con selector único cantidad + unidad) y tarea principal de la cuadrilla, se asignan automáticamente a todos los eventuales y externos con las horas por defecto del proyecto/país (configurables en CRM por país, evitando hardcodear `7h` ES / `8h` PT). Pueden editarse individualmente por trabajador.
- **Dependencia con tarea `104` (`refillingTask`):** Si la tarea principal de la cuadrilla es `104`, los datos de remolques provienen de los partes del tractorista; el diario no permite validar hasta que existan esos partes.
- **Servicios Externos (Personas):** Se calcula automáticamente agrupado por proveedor según los asistentes de *Pasar lista*, con opción de adjuntar **albarán** y desplegar trabajadores para ajustar tarea/horas individuales.
- **Servicios Externos (Vehículos y Maquinaria):** Permite asociar un **trabajador externo** (de los que pasaron lista de ese proveedor) a la máquina alquilada, cambiándole automáticamente su tarea, e indicar si el empleado está incluido en el albarán del servicio y si el combustible sale del almacén interno.
- **Datos diarios:** Registro de `nº de olivos` / `hectáreas`, `nº de remolques` y `nº de camiones`, además de consulta/eliminación de documentos adjuntos.

![Diario de cuadrillas](../fuentes_md/imagenes/07_2024-10-15_agrogenil_analisis_funcional_recogidas_25092024/image28.png)

---

## 3. Funcional y Flujo Definitivo Consolidado (Post-cambios 2024–2025)

### Decisiones tomadas vs. descartadas
- **Descartado:** Mantener 3 flujos separados (fijos / eventuales / externos); alta manual numérica de externos en *Servicios Externos (Personas)* (`/daily-crews/add-external` eliminado); hardcodear `7h` ES / `8h` PT en la app; exigir foto obligatoria en el alta rápida de trabajador externo; introducir camiones/árboles manualmente si la tarea principal es `104`.
- **Consolidado:** Unificación en **2 comportamientos** (*Fijos* vs *Eventuales/Externos*); **todos los eventuales y externos pasan por Pasar Lista**; checklist del día anterior en Pasar Lista; alta rápida de externo vinculada a **Proveedor** sin foto obligatoria; horas por defecto configurables por **país en CRM**; cálculo automático de *Servicios Externos (Personas)* desde Pasar Lista; vinculación de trabajador externo a maquinaria en *Servicios Externos (Veh. y Maqu.)*; y alternativa **QR** para identificación ágil offline frente al reconocimiento facial.

### Descripción funcional definitiva
El encargado conforma diariamente sus cuadrillas pasando lista (por reconocimiento facial/QR, checklist del día anterior, búsqueda manual o alta rápida con proveedor para externos). Al abrir el *Diario de Cuadrillas*, selecciona la tarea principal y las parcelas (salvo que la tarea sea `104`, donde los datos de remolques vienen del tractorista). La tarea y las horas estándar del país se propagan automáticamente a eventuales y externos, permitiendo ajustes individuales. *Servicios Externos (Personas)* se calcula por proveedor con albarán adjunto, y *Servicios Externos (Veh. y Maqu.)* permite asociar un trabajador externo asistente a la máquina alquilada antes de cerrar y validar la jornada.

### Flujo de trabajo definitivo

```mermaid
flowchart TD
    A["1. Pasar Lista<br/>Seleccionar o crear cuadrilla"] --> B["2. Incorporar trabajadores<br/>Checklist día anterior / Facial o QR / Búsqueda manual / Alta rápida (interno o externo con Proveedor)"]
    B --> C["3. Abrir Diario de Cuadrilla (Fecha + Cuadrilla)"]
    C --> D{"¿Tarea principal<br/>es tipo 104?"}
    D -->|Sí| D1["Sin mapa de parcelas:<br/>espera portes del tractorista para validar"]
    D -->|No| D2["Seleccionar Parcelas en mapa<br/>+ cantidad (plantas o ha)"]
    D1 --> E["4. Propagación automática<br/>Tarea global + horas país CRM a Eventuales y Externos"]
    D2 --> E
    E --> F["5. Ajustes por sección<br/>• Eventuales/Externos: editar tarea u horas individuales<br/>• Serv. Ext. Personas: cálculo auto por proveedor + albarán<br/>• Serv. Ext. Maquinaria: asociar trabajador externo + albarán/combustible<br/>• Datos diarios: olivos/ha, remolques, camiones + docs"]
    F --> G["6. Guardar y Validar jornada"]
```
