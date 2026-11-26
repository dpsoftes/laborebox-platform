---
description: Contexto histórico, cronología de cambios de criterio (2024–2025) e índice de la documentación funcional consolidada
---

# Propuesta Anterior (2024–2025) — Contexto, Evolución e Índice

## 1. Contexto

Este directorio consolida el **análisis funcional real** de la aplicación móvil `agrogenil-app` tal como se definió y evolucionó entre **agosto de 2024 y abril de 2025**, antes del refactor actual hacia `api_2026`.

A diferencia de [`../../af_deducido/`](../../af_deducido/) (deducido únicamente de las pantallas de Figma), aquí se recogen las **reglas de negocio, excepciones, fórmulas y cambios de criterio** documentados en los archivos Word originales (convertidos con sus imágenes en [`../fuentes_md/`](../fuentes_md/)).

---

## 2. Cronología de decisiones y cambios de criterio

| Fecha | Documento fuente | Cambio de criterio / Decisión clave |
| :--- | :--- | :--- |
| **2024-09-18 / 2024-10-15** | `Análisis funcional recogidas.docx` y `Agrogenil_Análisis funcional recogidas_25092024.docx` | Define el flujo común de **Imputación de tareas**, códigos de color de calendarios, visibilidad por estado (`DRAFT`/`REJECTED` vs `VALIDATED`), flujo especial **`104. Porte Remolques a Tolva`** (`25/50/75/100%`, prorrateo de horas) y base inicial de **Encargado** (Pasar lista, Diario de cuadrillas, Validaciones, Diario del trabajador). |
| **2024-10-04** | `Lógica del diario de cuadrillas.docx` | Establece que si la tarea principal de la cuadrilla es `refillingTask` (ej. `104`), el Diario de Cuadrillas **no muestra el mapa** ni permite validar hasta que el tractorista haya imputado los portes. Propone desdoblar *Guardar* y *Validar*. |
| **2024-10-14 / 2024-10-17** | `Lógica del diario de cuadrillas según af*.docx` y `Temas a tratar con el cliente.docx` | Define el Diario de Cuadrillas como operativa de **fin de jornada (modo online)**, con edición individual sobre eventuales, servicios externos de personas/maquinaria con albarán y datos diarios. |
| **2024-10-15** | `alternativa a reconocimiento facial.docx` | Propone sustituir el reconocimiento facial offline por **código QR único por trabajador** (tarjeta o foto en móvil) + verificación visual con la foto de la ficha. |
| **2024-10-29** | `renión 25-10-2024.docx` | En `104` (*fillingTask*), guardar cada iteración en storage con la hora del dispositivo; añadir popup de confirmación de parcela en el mapa; unificar cantidad + selector de unidad (`plantas` o `hectáreas`); y plantear servicios externos preconfigurados por proveedor en CRM. |
| **2024-11-07 → 2025-02-04** | `Evolutivo trabajadores externos*.docx` y `crewdiary.docx` | **Cambio estructural mayor:** se unifica el tratamiento de **Eventuales y Externos** (de 3 flujos se pasa a **2**: *Fijos* vs *Eventuales/Externos*). **Todos los trabajadores externos deben pasar por "Pasar lista"**; se elimina la entrada manual en *Servicios Externos (Personas)* y se calcula automáticamente desde los asistentes, añadiendo además la asignación de trabajador externo a maquinaria en *Servicios Externos (Veh. y Maqu.)*. |
| **2025-04-08** | `acata 08-04-2025.docx` | En *Pasar lista*, incorporar checklist del personal del día anterior (`Foto`, `Nombre`, `Puesto`, `Tipo de trabajador`, `Proveedor`). |
| **2025-04-14 → 2025-04-30** | `Recetas y tratamientos*.docx` y `DESCRIPCION FUNCIONAL DEL ENCARGADO DESDE LA APP V6.docx` | Consolida **Recetas y Tratamientos** (plantillas reutilizables vs proyecto único, fórmulas de caldo/tanques/último tanque, validación legal, generación de tareas internas por parcela SIGPAC para el **Diario de Campo oficial**, asignación exclusiva a tractoristas con documentación en regla, y cierre/forzado/reapertura desde Histórico), además de **Riego**, **Pluviómetro** (campaña `1 oct–30 sept`), **Puntos fijos** y **Stock/Depósitos**. |

---

## 3. Índice de subdocumentos funcionales

1. [`01_imputacion_tareas_operario.md`](./01_imputacion_tareas_operario.md) — Imputación de tareas propias, estados, calendario, variante `104` y confirmación.
2. [`02_pasar_lista_y_cuadrillas.md`](./02_pasar_lista_y_cuadrillas.md) — Pasar lista (facial / QR), checklist día anterior, Diario de cuadrillas y Evolutivo de trabajadores externos.
3. [`03_encargado_diario_riego_muestras_validaciones.md`](./03_encargado_diario_riego_muestras_validaciones.md) — Diario del encargado, Riego, Pluviómetro, Puntos fijos, Validaciones y Diario del trabajador.
4. [`04_tecnico_recetas_y_tratamientos.md`](./04_tecnico_recetas_y_tratamientos.md) — Rol Técnico, creación/reutilización de recetas, fórmulas, asignación a tractoristas, ejecución y cierre de tratamientos.
5. [`05_almacenes_depositos_stock.md`](./05_almacenes_depositos_stock.md) — Gestión de Almacenes, Albaranes, Depósitos y Repostaje.
6. [`06_incidencias_y_acceso.md`](./06_incidencias_y_acceso.md) — Acceso común, navegación por rol e Incidencias / Reporte de partes.
