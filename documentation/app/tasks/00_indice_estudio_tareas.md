---
description: Índice único del estudio completo de imputación de tareas, flujos, variaciones y tablas implicadas (App, CRM y Backend)
---

# Estudio Completo de Tareas — Flujos, Variaciones y Tablas Implicadas

Esta carpeta centraliza toda la documentación del estudio funcional y técnico sobre el catálogo de tareas (`task_types`, `tasks`), el flujo de imputación en campo (Rol Operario) y las tablas/cambios implicados en Backend, CRM y App.

---

## 1. Documentos del estudio (en esta carpeta)

| Documento | Contenido |
| :--- | :--- |
| [`flujo_y_modelo_imputacion_tareas.md`](./flujo_y_modelo_imputacion_tareas.md) | Mapa de flujo dinámico gobernado por los booleanos de `task_types`/`tasks`, propuesta de tablas transaccionales (`task_logs`, `task_log_plots`, `task_log_treatments`, `task_log_treatment_products`) y reglas de ciclo de vida. |
| [`presentacion_variaciones_flujo_tareas.md`](./presentacion_variaciones_flujo_tareas.md) | Presentación visual paso a paso de todas las variaciones (`A`–`F`) con capturas individuales de Figma `APP`, combinación exacta de booleanos que dispara cada ruta y huecos detectados (`706`, `801`). |
| [`analisis_configuraciones_tareas_y_esquema.md`](./analisis_configuraciones_tareas_y_esquema.md) | Conclusiones de `00 CARGA DE CONFIGURACIONES.xlsx`, propuesta de carga final para `task_types` (`G1`–`G10`) y `tasks`, y cambios propuestos en `database_schema.dbml` (`(country_code, code)`, `layer_parcel_crop_irrigations`, `assets.category`/`capacity_liters`, `project_asset_tasks`). |
| [`propuesta_refactor_is_fillings_crm_app.md`](./propuesta_refactor_is_fillings_crm_app.md) | Análisis de impacto y propuesta de refactorización en `laborebox-crm` (Angular 21) y `agrogenil-app` (Flutter / Drift) para el flag `is_fillings` y alineación con `api_2026`. |
| [`capturas/`](./capturas/) | 18 capturas individuales exportadas desde Figma (página `APP`) para los flujos de imputación de tareas y aplicación de tratamientos. |

---

## 2. Referencias externas relacionadas

- **Tarea ClickUp Backend (`is_fillings`):** [`clickup-publish.md`](../../backend/tasks/clickup-publish.md)
- **Contratos globales:** [`database_schema.dbml`](../../contratos/database_schema.dbml) · [`swagger_es.yml`](../../contratos/swagger_es.yml)
- **Histórico 2024–2025 y Excel de configuraciones:** [`00_indice_historico_2024_2025.md`](../historico_2024_2025/00_indice_historico_2024_2025.md) · [`00_indice_configuraciones.md`](../historico_2024_2025/configuraciones/00_indice_configuraciones.md)
- **AF deducido de Figma:** [`02_rol_operario.md`](../af_deducido/02_rol_operario.md) · [`08_tareas_cuadrillas.md`](../../crm/af/08_tareas_cuadrillas.md)
