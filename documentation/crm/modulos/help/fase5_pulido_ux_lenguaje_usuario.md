# Fase 5 — Pulido UX, Portadas por Módulo y Lenguaje de Usuario Final

Mejora integral de experiencia de usuario y gobernanza sobre el **Centro de Ayuda (`/help`)** y los contenidos de ayuda:

1. **Portada descriptiva por módulo (`/help/:moduleId`):** al pulsar el nombre de un módulo en la barra lateral (o al entrar en `/help`), se muestra qué es, para qué sirve, cuándo utilizarlo y una rejilla navegable de sus temas.
2. **Temas relacionados legibles:** los chips de `relatedKeys` muestran el título humano del tema resuelto desde `manifest.json` en lugar de la clave técnica (`moduleId.topicId`).
3. **Lenguaje 100% de negocio (`version: 2`):** reescritura completa de `manifest.json`, `operational-crops.json` y `formulas.json` en `es` y `en` eliminando nombres de tablas, columnas SQL, enums crudos o jerga de arquitectura.
4. **Gobernanza reforzada:** actualizado [`laborebox-crm/.agents/rules/help-system.md`](../../../../laborebox-crm/.agents/rules/help-system.md) y [`laborebox-crm/AGENTS.md`](../../../../laborebox-crm/AGENTS.md) exigiendo lenguaje de usuario final, contexto extraído del Análisis Funcional / documentos funcionales del módulo, portada obligatoria y títulos legibles.
