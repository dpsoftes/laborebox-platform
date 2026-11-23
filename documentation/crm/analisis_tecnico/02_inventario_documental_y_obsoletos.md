# Inventario Documental: Auditoría, Clasificación y Propuesta de Purga

> **Tipo de Documento:** Auditoría de Limpieza, Ciclo de Vida Documental y Detección de Deuda  
> **Ubicación:** `documentation/analisis_tecnico/02_inventario_documental_y_obsoletos.md`  
> **Fecha de Actualización:** Noviembre 2026  
> **Proyecto:** LaboreBox CMS / CRM & agrogenil-app

---

## 1. Criterios de Clasificación Documental

Para mantener la carpeta `documentation/` como una herramienta operativa de máxima eficacia (cero ruido, cero ambigüedad), los archivos se clasifican en tres estados:

1. **🟢 VIGENTE (SSoT / Activo):** Documentos vivos que gobiernan el desarrollo diario. Cualquier decisión técnica debe fundamentarse en ellos.
2. **🟡 HISTÓRICO / ORIGEN (Archivar en `documentation/legacy/`):** Documentos de partida, actas de alcance inicial o archivos Word originales cuya información ya ha sido trasladada al AF o a los esquemas técnicos. Deben conservarse por trazabilidad, pero no en la raíz.
3. **🔴 OBSOLETO / DUPLICADO / RESIDUAL (Eliminar):** Bloqueos de Word, duplicados de copia de seguridad (`(1)`, `_BAK`), zips descomprimidos o notas temporales ya resueltas.

---

## 2. Inventario Detallado de la Raíz (`documentation/`)

| Archivo en Raíz | Tamaño | Fecha | Diagnóstico | Propuesta de Acción |
| :--- | :---: | :---: | :--- | :--- |
| `database_schema.dbml` | 67 KB | 07/11/2026 | **🟢 SSoT FÍSICA:** Base de datos viva (74+ tablas, cuadrillas, almacenes). | **MANTENER EN RAÍZ** |
| `swagger_es.yml` | 411 KB | 07/11/2026 | **🟢 SSoT API:** Contratos REST vivos (OpenAPI 3.0 con 100+ endpoints). | **MANTENER EN RAÍZ** |
| `database_schema.dbdiagram` | 60 KB | 03/11/2026 | **🟢 VIGENTE:** Definición para renderizado visual en dbdiagram.io. | **MANTENER EN RAÍZ** |
| `~$alisis_tecnico_hoja-ruta.docx` | 162 B | 03/11/2026 | **🔴 RESIDUAL:** Archivo temporal de bloqueo generado por Microsoft Word. | 🗑️ **ELIMINAR** |
| `almacenes_productos_fitosanitarios.zip` | 39 KB | 07/10/2026 | **🔴 RESIDUAL:** Comprimido ya desempaquetado en la carpeta temática. | 🗑️ **ELIMINAR** |
| `analisis_tecnico_hoja-ruta_BAK.docx` | 2.8 MB | 23/09/2026 | **🔴 DUPLICADO:** Copia de seguridad redundante de la hoja de ruta Word. | 🗑️ **ELIMINAR** |
| `BLUUMI_LABOREBOX_CRM_2025_V2 (1).docx` | 10.4 MB | 23/09/2026 | **🔴 DUPLICADO:** Copia idéntica de `BLUUMI_LABOREBOX_CRM_2025_V2.docx`. | 🗑️ **ELIMINAR** |
| `BLUUMI_LABOREBOX_CRM_2025_V2.docx` | 10.4 MB | 08/04/2026 | **🟡 ORIGEN:** AF Word original (100% digitalizado en `.agents/workflows/af/`). | 📦 Mover a `documentation/legacy/` |
| `Laborebox - Situación de partida.docx` | 43 KB | 08/04/2026 | **🟡 HISTÓRICO:** Documento inicial de arranque previo al AF V2. | 📦 Mover a `documentation/legacy/` |
| `Plan_de_Trabajo_... CON ANOTACIONES DE IVAN.docx` | 177 KB | 23/09/2026 | **🟡 HISTÓRICO:** Plan de trabajo primigenio con anotaciones del cliente. | 📦 Mover a `documentation/legacy/` |
| `analisis_tecnico_hoja-ruta.docx` | 2.8 MB | 23/09/2026 | **🟡 HISTÓRICO:** Versión Word de la hoja de ruta de septiembre. | 📦 Mover a `documentation/legacy/` |
| `analisis_tecnico_hoja-ruta.md` | 59 KB | 23/09/2026 | **🟡 SUPERADO:** Consolidado en `analisis_tecnico/00_fuente_verdad...md`. | 📦 Mover a `documentation/legacy/` |
| `index_analisis.md` | 1.6 KB | 23/09/2026 | **🟡 OBSOLETO:** Registro de versiones que se detuvo en Mayo 2026 (v2.0.0). | 📦 Mover a `documentation/legacy/` |
| `prgress_tasks.md` | 15 KB | 23/09/2026 | **🟡 SUPERADO:** Checklist de septiembre, reemplazado por la nueva hoja de ruta. | 📦 Mover a `documentation/legacy/` |
| `cambio_tareas.md` | 4.1 KB | 23/09/2026 | **🟡 ESPECÍFICO:** Nota técnica de migración de tareas de Figma a DB v2.0.0. | 📦 Mover a `analisis_tecnico/v2.0.0_tareas_figma/` |
| `tasks_simple_list_country_filter_clickup.md` | 6.1 KB | 23/09/2026 | **🟡 ESPECÍFICO:** Especificación de filtro de país para tareas. | 📦 Mover a `analisis_tecnico/v2.0.0_tareas_figma/` |
| `clickup_files_custom_type_enum.md` | 4.4 KB | 03/11/2026 | **🟡 ESPECÍFICO:** Definición de tipos de archivo para ClickUp. | 📦 Mover a `contratacion/` o `legacy/` |
| `analisis_codigo_front_laborebox.md` | 9.6 KB | 23/09/2026 | **🟡 HISTÓRICO:** Auditoría inicial de la arquitectura del CRM Web. | 📦 Mover a `documentation/legacy/` |
| `propuestas_mejora_frontend.md` | 12.4 KB | 23/09/2026 | **🟡 HISTÓRICO:** Recomendaciones de Signals y arquitectura del front. | 📦 Mover a `documentation/legacy/` |

---

## 3. Estado Actual de la Limpieza (Archivado en Cuarentena)

Todos los archivos clasificados como residuales o históricos han sido trasladados a la carpeta de aislamiento [`documentation/cuarentena/`](file:///d:/program/node/laborebox/documentation/cuarentena/) para revisión manual detallada por parte del usuario, **sin eliminar ningún archivo**.

### Contenido Actual en la Raíz de `documentation/`:
- 🟢 [`database_schema.dbml`](file:///d:/program/node/laborebox/documentation/database_schema.dbml): Fuente de la Verdad FÍSICA (Base de datos relacional).
- 🟢 [`swagger_es.yml`](file:///d:/program/node/laborebox/documentation/swagger_es.yml): Fuente de la Verdad CONTRACTUAL (Especificación OpenAPI 3.0).
- 🟢 [`database_schema.dbdiagram`](file:///d:/program/node/laborebox/documentation/database_schema.dbdiagram): Esquema visual dbdiagram.
- 📁 [`analisis_tecnico/`](file:///d:/program/node/laborebox/documentation/analisis_tecnico/): Guías maestras de arquitectura, mapeo AF y hojas de ruta.
- 📁 Carpetas Temáticas Activas (`activos/`, `almacenes_.../`, `contratacion/`, `crops_.../`, `gestion_campañas/`, `mapas/`, `proyectos_.../`, `reuniones/`, `subjects/`).
- 📁 [`cuarentena/`](file:///d:/program/node/laborebox/documentation/cuarentena/): 16 archivos aislados disponibles para auditoría manual.

