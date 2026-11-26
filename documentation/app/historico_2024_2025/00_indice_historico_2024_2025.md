---
description: Índice y mapa de documentación histórica (2024–2025) de la app original Agrogenil antes del refactor a api_2026
---

# Documentación Histórica App Agrogenil (2024–2025)

Esta carpeta recopila y sintetiza la documentación funcional y técnica generada durante la construcción original de la app (`agrogenil-app`, julio 2024 – abril 2025) en `G:\Mi unidad\Proyectos\Aceptadas\Agrogenil\Agrogenil app`, sirviendo de contraste real frente al análisis deducido de Figma ([`../af_deducido/`](../af_deducido/)) y al nuevo backend [`api_2026`](../../contratos/ESTADO_CONTRATOS_Y_FLUJOS.md).

## Documentos de síntesis

- **[Propuesta Anterior Consolidada (`propuesta_anterior/`)](./propuesta_anterior/00_contexto_y_indice.md)** — Análisis funcional definitivo con cronología de cambios de criterio (2024–2025) y subdocumentos por módulo (`01` a `06`).
- **[Fuentes Word convertidas a Markdown (`fuentes_md/`)](./fuentes_md/)** — Los 20 documentos funcionales originales convertidos con todas sus imágenes embebidas.

### Resúmenes iniciales rápidos
1. [`01_af_operario_encargado_v6.md`](./01_af_operario_encargado_v6.md) — Reglas de negocio reales de Operario, Encargado y Técnico (calendarios, imputación `104`, tratamientos/recetas, diario de campo, riego, puntos fijos y stock).
2. [`02_cuadrillas_y_evolutivo_externos.md`](./02_cuadrillas_y_evolutivo_externos.md) — Lógica de diario de cuadrillas, evolutivo de trabajadores externos, alternativa QR al reconocimiento facial y horas por país.
3. [`03_apis_legacy_2024.md`](./03_apis_legacy_2024.md) — Mapa de endpoints legacy (`ApisModules.docx`) y su correspondencia con el refactor actual en `api_2026`.
4. [`analisis_configuraciones_tareas_y_esquema.md`](../tasks/analisis_configuraciones_tareas_y_esquema.md) — Conclusiones de [`configuraciones/`](./configuraciones/00_indice_configuraciones.md) sobre tareas, propuesta final de `task_types` / `tasks` y cambios en `database_schema.dbml`. *(Movido al estudio unificado de [`documentation/app/tasks/`](../tasks/00_indice_estudio_tareas.md)).*

---

## Inventario de fuentes originales (35 archivos, 2024-07 a 2025-04)

> [!NOTE]
> Se excluye deliberadamente el contenido de `accesos.txt` por tratarse de credenciales.

| Bloque | Archivos principales en origen | Fechas |
| :--- | :--- | :--- |
| **Arranque y APIs 2024** | `Requests_Data.xlsx`, `Acta reunión 02-08-2024.docx`, `Apis.xlsx`, `esquema excel.xlsx`, `Models.docx`, `ApisModules.docx`, `pendientes hito 09-09-2024.xlsx`, `revisión fase 1.xlsx` | 2024-07 a 2024-10 |
| **AF Recogidas y Tareas** | `Análisis funcional recogidas.docx`, `Agrogenil_Análisis funcional recogidas_25092024.docx` | 2024-09 a 2024-10 |
| **Diario de Cuadrillas y Biometría** | `Lógica del diario de cuadrillas.docx`, `Lógica del diario de cuadrillas según af.docx`, `Lógica del diario de cuadrillas según af reu 17-10-2024.docx`, `Temas a tratar con el cliente.docx`, `alternativa a reconocimiento facial.docx`, `renión 25-10-2024.docx`, `crewdiary.docx`, `Cambios diario de cuadrilla fuera de AF.xlsx` | 2024-10 a 2025-02 |
| **Evolutivo Trabajadores Externos** | `Evolutivo trabajadores externos*.docx`, `estimación trabajadores externos*.xlsx`, `modificaciones endpoints*.xlsx`, `control velutivo trabajadores externos.xlsx`, `acata 08-04-2025.docx` | 2024-11 a 2025-04 |
| **AF Encargado V6 y Recetas/Tratamientos** | `DESCRIPCION FUNCIONAL DEL ENCARGADO DESDE LA APP V6.docx`, `Recetas y tratamientos.docx`, `Recetas y tratamientos V IVAN.docx`, `Recetas y tratamientos V2 reunión 22-04-2025.docx` | 2025-04 |
