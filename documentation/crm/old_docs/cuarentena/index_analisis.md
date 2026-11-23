# Bitácora de Versiones del Análisis Técnico

Este documento centraliza el histórico de versiones de la arquitectura, persistencia y contratos de API del proyecto LABOREBOX.

| Versión | Fecha | Estado | Descripción General del Hito | Carpeta de Referencia |
| :--- | :---: | :---: | :--- | :--- |
| **v1.0.0** | 19/05/2026 | Consolidada | Versión base inicial del sistema que cubre la Fase I (Usuarios y Roles). | `analisis_tecnico/v1.0.0_base_usuarios/` |
| **v2.0.0** | 27/05/2026 | **Activa** | Refactorización de la Fase II de Tareas: integración de tipos de tareas dinámicos (`task_types`), multiselección de unidades de coste y los 8 flags de comportamiento importados de Figma. | `analisis_tecnico/v2.0.0_tareas_figma/` |

---

## Resumen de Cambios por Versión

### v2.0.0 (27/05/2026) - Módulo de Tareas Figma
* **Base de Datos (`database_schema.dbml`)**:
  * Creada la tabla `task_types` para permitir categorías de tareas dinámicas y parametrizadas (`is_harvest`, `is_pruning`, `is_accounting`).
  * Modificada la tabla `tasks` para sustituir el enum `GlobalTaskGroup` por `task_type_id` (FK a la nueva tabla) y agregar `country_code`.
  * Añadidos 7 flags booleanos en `tasks` para definir su comportamiento técnico de forma visual según Figma.
* **API y Endpoints (`swagger.yml`)**:
  * Diseñado el CRUD completo de `/api/task-types`.
  * Modificada la llamada de listado de tareas en proyectos para filtrar por `taskTypeId` en lugar de enum estático.
  * Incorporados los nuevos flags y el país en `TaskDto`, `CreateTaskRequest` y `UpdateTaskRequest`.
