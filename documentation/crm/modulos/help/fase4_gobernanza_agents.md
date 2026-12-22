# Fase 4 — Gobernanza en `AGENTS.md` y Reglas de Mantenimiento Continuo

Especificación técnica 1:1 para incorporar el **Sistema de Ayuda Contextual y Centro de Ayuda (`/help`)** a las reglas permanentes de `laborebox-crm/`, equiparando su obligatoriedad a las reglas de internacionalización (`i18n`).

> **Prerrequisitos completados:** Fases 1, 2 y 3 aprobadas y auditadas ([`fase1_core_y_contextual.md`](fase1_core_y_contextual.md), [`fase2_centro_ayuda_ui.md`](fase2_centro_ayuda_ui.md), [`fase3_poblamiento_cultivos_y_formulas.md`](fase3_poblamiento_cultivos_y_formulas.md)).

---

## 1. Árbol de Archivos de Fase 4

| Acción | Archivo en `laborebox-crm/` | Responsabilidad |
| :---: | :--- | :--- |
| **Crear** | `.agents/rules/help-system.md` | Regla automática por glob (`pages/**/*.html`, `pages/**/*.ts`, `public/assets/help/**/*.json`) con las 4 reglas de gobernanza y los invariantes técnicos de la ayuda |
| **Editar** | `AGENTS.md` | Añadir la regla de Ayuda Contextual en `Principios Fundamentales (Angular 21)` y enlazar `.agents/rules/help-system.md` en `Índice de Documentación y Reglas por Dominio` |
| **Editar** | `.agents/rules/state-and-persistence.md` | Documentar las claves IndexedDB `LABOREBOX_HELP_MANIFEST_{lang}` y `LABOREBOX_HELP_MODULE_{lang}_{moduleId}` bajo `Claves de Persistencia` |

---

## 2. Especificación de `laborebox-crm/.agents/rules/help-system.md`

Debe incluir frontmatter YAML compatible con la inyección automática de reglas del workspace:

```yaml
---
trigger: glob
globs: src/app/pages/**/*.html, src/app/pages/**/*.ts, public/assets/help/**/*.json
---
```

### Contenido obligatorio (4 Reglas de Gobernanza + Invariantes Técnicos)

1. **Revisión obligatoria ante modificaciones:**
   - Cualquier cambio en campos, validaciones, origen de datos, cálculos o flujos de una pantalla, pestaña o modal existente obliga a revisar su archivo `public/assets/help/{es,en}/{moduleId}.json`, actualizar el contenido en **ambos idiomas** e **incrementar `version`** del módulo en `public/assets/help/{es,en}/manifest.json` para invalidar la caché de IndexedDB.
2. **Cobertura obligatoria en módulos, pantallas y modales nuevos:**
   - Todo nuevo módulo, pantalla o modal debe incluir su `{moduleId}.json` simétrico (`es` y `en`), su registro en `manifest.json` (con `keywords[]` para el buscador de `/help`) y botones `<app-help-btn helpKey="moduleId.topicId" />` en cabeceras, secciones y campos clave.
3. **Misma jerarquía que i18n (Gate de cierre):**
   - Ninguna tarea, fase o PR de UI en `laborebox-crm` se dará por cerrada si introduce o altera comportamiento visible sin su correspondiente actualización en `public/assets/i18n/{es,en}.json` **y** en `public/assets/help/{es,en}/`.
4. **Detección de huecos en revisiones y auditorías:**
   - Ante cualquier revisión o auditoría de un módulo existente, el agente debe analizar también qué pantallas, pestañas o modales carecen todavía de ayuda contextual (`<app-help-btn>` y entrada en `{moduleId}.json`) para reportarlos o completarlos.
5. **Invariantes técnicos de cumplimiento:**
   - Convención de claves `{moduleId}.{topicId}` (100% simétrica entre `es`, `en`, `manifest.json` y plantillas HTML).
   - Todo `relatedKey` debe existir en ambos idiomas (0 enlaces rotos).
   - Cero JSON monolítico y prohibido guardar artículos de ayuda dentro de `public/assets/i18n/{lang}.json`.
   - Prohibido modificar `src/app/components/shareds/dp-form/` para inyectar botones de ayuda; colocar `<app-help-btn>` junto a títulos de cabecera, secciones, `.readonly-label` o filas de etiqueta externas.
   - Cero `effect()`, cero `any`, `OnPush`, `.ts/.html/.css` separados.

---

## 3. Cambios en `laborebox-crm/AGENTS.md`

1. En **`## Principios Fundamentales (Angular 21)`**, añadir:
   - **i18n y Ayuda Contextual (`?` / `/help`)**: Cero texto hardcoded (`LanguageStore.translate`). Toda modificación o alta de pantallas/modales debe mantener actualizada la ayuda multilenguaje (`public/assets/help/{es,en}/`) e incrementar `version` en `manifest.json` cuando cambie el contenido. Ver [`.agents/rules/help-system.md`](.agents/rules/help-system.md).
2. En **`## Índice de Documentación y Reglas por Dominio`**, añadir:
   - **Sistema de Ayuda Contextual y `/help` (`src/app/pages/**/*.html`, `public/assets/help/**`)**: [`.agents/rules/help-system.md`](.agents/rules/help-system.md)

---

## 4. Cambios en `laborebox-crm/.agents/rules/state-and-persistence.md`

En la lista **`Claves de Persistencia`** (actualmente cubre `LABOREBOX_APP_STATE`, `LABOREBOX_LANGUAGE`, `LABOREBOX_TASK_TYPES`), añadir:
- `'LABOREBOX_HELP_MANIFEST_{lang}'`: Almacena el manifiesto cacheado del Centro de Ayuda (`HelpManifest`) por idioma (`es` / `en`).
- `'LABOREBOX_HELP_MODULE_{lang}_{moduleId}'`: Almacena los artículos de un módulo de ayuda (`CachedHelpModule`) cacheados bajo demanda e invalidados por `version`.

---

## 5. Criterios de Aceptación de Fase 4

1. Creado `laborebox-crm/.agents/rules/help-system.md` con frontmatter YAML válido y las 4 reglas de gobernanza + invariantes técnicos.
2. Actualizados `laborebox-crm/AGENTS.md` y `laborebox-crm/.agents/rules/state-and-persistence.md` con enlaces válidos.
3. Cero cambios en `api_2026/` ni en `agrogenil-app/`.
4. `npm run build` en `laborebox-crm/` finaliza con exit code `0`.
