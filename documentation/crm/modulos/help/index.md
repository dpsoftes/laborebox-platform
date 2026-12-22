# Módulo de Ayuda Multilenguaje, Contextual y Centro de Ayuda (`laborebox-crm`)

Plan de trabajo técnico y funcional para implementar un **Sistema de Ayuda 100% Frontend** (sin dependencia de `api_2026`), **multilenguaje (`es` / `en`)**, **carga perezosa granular** por contexto y **caché persistente en IndexedDB** (`StorageService`).

> **Alcance:** 100% frontend en `laborebox-crm` (Angular 21 Signals, `@ngrx/signals`, IndexedDB `StorageService`). Prohibido tocar `api_2026/` o `agrogenil-app/`.

---

## Visión y Profundidad del Sistema (Contextual + Global)

Siguiendo el modelo aprobado en [`prototipo_tickets_liquidaciones.html`](../../analisis_tecnico/dise%C3%B1os_pendietes/tifkets-ventas/prototipo_tickets_liquidaciones.html), la ayuda del CRM no es un manual pasivo ni un simple tooltip superficial: opera en **dos niveles complementarios alimentados por la misma fuente de verdad** (cero textos duplicados):

1. **Ayuda Contextual Profunda (`?`) en cada ventana, pestaña, modal y campo:**
   - Cada pantalla, sección/pestaña, modal y **campo individual clave** incorpora un botón circular discreto `?` (`<app-help-btn helpKey="moduleId.topicId" />`).
   - Al pulsarlo (sin cerrar el modal ni perder el estado del formulario), se abre un **drawer lateral derecho no bloqueante** (por encima incluso de `DpDialogService`) con los **3 bloques semánticos** del prototipo:
     - **Descripción del campo / pantalla:** qué hace y para qué sirve.
     - **De dónde vienen los datos:** tablas origen, herencia (p. ej. Capa 1 oficial → Capa 2 operativa) o captura desde `agrogenil-app`.
     - **Repercusión en otros procesos:** impacto directo en Tickets, Liquidaciones, Cuaderno de Campo, PyG, etc.
   - Incluye acceso directo **"Abrir en Centro de Ayuda ↗"** hacia el artículo completo.
2. **Centro de Ayuda Global en el Menú Principal (`/help`):**
   - Opción dedicada en el menú lateral (`navigation.help` → `/help`) con formato de documentación completa del CRM.
   - Organizada por módulos, pantallas y campos, con **buscador instantáneo** (sobre el manifiesto ligero) y vista de artículo enriquecida con pasos recomendados (`steps`), consejos (`tips`) y temas relacionados (`relatedKeys`).
   - Consume exactamente los mismos JSONs fragmentados por módulo y cacheados en IndexedDB que usa el drawer `?`.

---

## 0. Guía de Arranque para Nueva Sesión

Antes de escribir la primera línea de código en una sesión nueva:
1. **Leer reglas del proyecto:** [`AGENTS.md`](../../../../AGENTS.md) (raíz), [`frontend-architecture.md`](../../../../laborebox-crm/.agents/rules/frontend-architecture.md), [`state-and-persistence.md`](../../../../laborebox-crm/.agents/rules/state-and-persistence.md) y [`shared-components.md`](../../../../laborebox-crm/.agents/rules/shared-components.md).
2. **Inspeccionar puntos de enganche:** [`storage.service.ts`](../../../../laborebox-crm/src/app/core/services/storage.service.ts), [`language.store.ts`](../../../../laborebox-crm/src/app/core/store/language.store.ts), [`main-layout.ts`](../../../../laborebox-crm/src/app/layout/main-layout/main-layout.ts), [`sidebar-menu.config.ts`](../../../../laborebox-crm/src/app/layout/main-layout/sidebar/sidebar-menu.config.ts) y [`app.routes.ts`](../../../../laborebox-crm/src/app/app.routes.ts).
3. **Ejecutar por orden estricto de fases:** empezar por **Fase 1** (Core + IndexedDB + `?` contextual), seguir con **Fase 2** (Centro de Ayuda `/help`), **Fase 3** (Poblamiento progresivo empezando por Cultivos Operativos y Fórmulas) y cerrar con **Fase 4** (Gobernanza en `laborebox-crm/AGENTS.md`).

---

## 1. Fuentes de Verdad y Referencias en el Workspace

| Documento / Archivo | Propósito |
| :--- | :--- |
| [`prototipo_tickets_liquidaciones.html`](../../analisis_tecnico/dise%C3%B1os_pendietes/tifkets-ventas/prototipo_tickets_liquidaciones.html) | Referencia visual de `.help-btn` (`?`) y `.help-drawer` lateral (3 bloques: Descripción, Origen, Impactos) |
| [`storage.service.ts`](../../../../laborebox-crm/src/app/core/services/storage.service.ts) | Servicio IndexedDB (`laborebox` / almacén `kv`) donde se persisten manifiesto y módulos |
| [`language.store.ts`](../../../../laborebox-crm/src/app/core/store/language.store.ts) | Idioma activo (`currentLang()`) y traducciones UI (`translate('KEY')`) |
| [`main-layout.ts`](../../../../laborebox-crm/src/app/layout/main-layout/main-layout.ts) | Punto único de montaje global para `<app-help-drawer />` |
| [`sidebar-menu.config.ts`](../../../../laborebox-crm/src/app/layout/main-layout/sidebar/sidebar-menu.config.ts) | Menú lateral donde se registrará la entrada `navigation.help` → `/help` |
| [`cultivos_operativos/index.md`](../cultivos_operativos/index.md) | Primer módulo objetivo para poblar la ayuda contextual en Fase 3 |

---

## 2. Estándares Obligatorios de Calidad, Arquitectura y Enlaces (Todas las Fases)

Cualquier sesión que implemente o audite una fase de este módulo **debe cumplir sin excepción** estas reglas:

1. **Cohesión de dominio y rutas (Screaming Architecture):**
   - Todo el módulo de ayuda vive bajo `src/app/pages/help/` (incluidos `components/help-btn/` y `components/help-drawer/`) con un único `help.routes.ts` y una sola entrada en `sidebar-menu.config.ts` (`/help`).
   - En `help.routes.ts`, las rutas literales o específicas van siempre antes que parámetros dinámicos (`''`, `':moduleId'`, `':moduleId/:topicId'`).
2. **Responsabilidad Única (SRP) y patrón *container-presentational*:**
   - Ningún componente concentra varias responsabilidades. Dividir el Centro de Ayuda y el Drawer en **contenedores delgados** (inyectan `HelpStore`) y **subcomponentes presentacionales puros** (`input()`/`output()`, sin inyectar `HelpStore`).
3. **Separación estricta de archivos:**
   - Todo componente tiene `.ts`, `.html` y `.css` independientes. Prohibido `template:` o `styles:` inline en `.ts`.
4. **Tipado estricto y Angular 21:**
   - `strict: true` y **cero `any`**.
   - `standalone: true`, `ChangeDetectionStrategy.OnPush`, `input()` / `output()`, `@if` / `@for` / `@switch` (prohibido `*ngIf`, `*ngFor`, `@Input`, `@Output`).
   - Prohibido `effect()` salvo que no exista alternativa Angular 21 (`computed()`, `linkedSignal()`, `OnChanges` o eventos explícitos).
   - Cero texto hardcoded en etiquetas de UI: 100% vía `LanguageStore.translate('KEY')` con claves simétricas en `public/assets/i18n/es.json` y `en.json` (los artículos de ayuda residen en `public/assets/help/{es,en}/`).
5. **Estado `@ngrx/signals` e IndexedDB:**
   - `HelpStore` (`providedIn: 'root'`) usa `withState`, `withComputed`, `withMethods`, `withDevtools('HelpStore')` y `StorageService` para la caché persistente en IndexedDB (`LABOREBOX_HELP_*`).
6. **Aprovechamiento de `src/app/components/shareds/` y aislamiento de dominio:**
   - Reutilizar `DV_CARD` (`<dv-card>`) y `DpInputComponent` (`<d-input>`) cuando encajen en el buscador o tarjetas de `/help`.
   - Prohibido colocar componentes de dominio (`help-btn`, `help-drawer`) en `src/app/components/` o `src/app/components/shareds/` (reservadas a primitivas genéricas sincronizadas con `dp-component`).
7. **Reglas de Carga Perezosa, Caché y Verificación:**
   - Prohibido crear un JSON monolítico único o meter los textos de ayuda dentro de `public/assets/i18n/{lang}.json`.
   - Toda modificación de textos en `{moduleId}.json` obliga a incrementar `version` en `manifest.json` para invalidar limpiamente la caché en IndexedDB.
   - Gate obligatorio al final de cada fase: `npm run build` en `laborebox-crm/` con `exit code 0`.
8. **Code-behind mínimo (*Thin Components / Fat Store*):**
   - Los componentes solo invocan `helpStore.openContextual(key)`, `helpStore.closeDrawer()`, `helpStore.getTopic(key)` o `helpStore.setSearchQuery(q)`.
   - Toda lógica de resolución de claves (`moduleId.topicId`), caché L1/L2/L3, sincronización de idioma, validación de versión y búsqueda sobre el manifiesto **reside exclusivamente en `HelpStore`**.

---

## 3. Principios Funcionales de Carga y Consumo

1. **Cero dependencia del Backend:** Toda la documentación vive como assets estáticos JSON bajo `public/assets/help/{lang}/`, servidos por el propio bundle/servidor estático del CRM.
2. **Carga Perezosa Real (Cero JSON Monolítico):**
   - Se divide en un **manifiesto ligero** (`manifest.json`, ~2–4 KB) y **un archivo JSON por módulo/contexto** (`operational-crops.json`, `formulas.json`, `projects.json`, etc.).
   - Si el usuario pulsa `?` en *Cultivos Operativos*, solo se descarga `operational-crops.json`. El resto de módulos no se descarga nunca hasta que el usuario los consulte.
3. **Caché Única en IndexedDB (`StorageService`):**
   - Reutiliza `StorageService` (`laborebox` / almacén `kv`) para persistir en el navegador el manifiesto y cada módulo descargado.
   - Una vez descargado un módulo en un idioma, en futuras aperturas del drawer, recargas de página o sesiones posteriores se lee directamente desde IndexedDB sin peticiones HTTP adicionales, salvo que cambie la versión del módulo en `manifest.json`.
4. **Multilenguaje Sincronizado:**
   - Sigue el idioma activo de `LanguageStore.currentLang()` (`es` / `en`).
   - Al cambiar de idioma, `HelpStore` resuelve los datos del nuevo idioma (`es` ↔ `en`) manteniendo abierta la clave actual en el drawer o en `/help`.
5. **Doble Consumo Unificado (Misma Fuente de Verdad):**
   - **Ayuda Contextual (`?`):** `<app-help-btn helpKey="moduleId.topicId" />` abre `<app-help-drawer />` sin cerrar modales ni perder el estado del formulario.
   - **Centro de Ayuda (`/help`):** Entrada fija en el menú lateral (`navigation.help`) con árbol de módulos, buscador instantáneo sobre el manifiesto y vista de artículo completo.

---

## 4. Estructura de Assets Estáticos (`public/assets/help/`)

```text
public/assets/help/
├── es/
│   ├── manifest.json           # Catálogo de módulos + índice compacto de búsqueda
│   ├── operational-crops.json  # Contexto Cultivos Operativos (pantalla + campos)
│   ├── formulas.json           # Contexto Motor de Fórmulas
│   ├── tickets.json            # (Progresivo por módulos)
│   └── ...
└── en/
    ├── manifest.json
    ├── operational-crops.json
    ├── formulas.json
    └── ...
```

### 4.1. Convención de Claves (`helpKey`)
Toda clave sigue el formato **`{moduleId}.{topicId}`**, donde el prefijo antes del primer punto identifica de forma determinista el archivo JSON a cargar bajo demanda:
- `operational-crops.screen` → carga `operational-crops.json` → clave `screen`
- `operational-crops.pyg_account_code` → carga `operational-crops.json` → clave `pyg_account_code`
- `formulas.step_order` → carga `formulas.json` → clave `step_order`

### 4.2. Esquema de `manifest.json`
Archivo mínimo que se descarga una vez por sesión/idioma (con control de versión) para alimentar el menú de `/help` y el buscador global sin descargar los contenidos completos:

```json
{
  "appVersion": "2026.12.1",
  "lang": "es",
  "modules": [
    {
      "id": "operational-crops",
      "title": "Cultivos Operativos (Capa 2)",
      "description": "Configuración global de cultivos, variedades, análisis 24h y servicios.",
      "icon": "eco",
      "version": 1,
      "topics": [
        {
          "id": "screen",
          "title": "Cultivos Operativos (app_crops)",
          "keywords": ["cultivos", "capa 2", "siex", "eppo", "pyg"]
        },
        {
          "id": "pyg_account_code",
          "title": "Cuenta PyG",
          "keywords": ["contabilidad", "700", "712", "pyg", "inmutable"]
        }
      ]
    }
  ]
}
```

### 4.3. Esquema de `{moduleId}.json`
Compatible 1:1 con los 3 bloques del prototipo (`desc`, `source`, `impacts`) y ampliado con campos opcionales para el Centro de Ayuda (`/help`):

```json
{
  "moduleId": "operational-crops",
  "version": 1,
  "topics": {
    "screen": {
      "moduleLabel": "Configuración Global · Capa 2",
      "title": "Cultivos Operativos (app_crops)",
      "desc": "Define los cultivos comerciales que opera la empresa sin hardcodear lógica...",
      "source": "Catálogo oficial de api_2026 (crop_types y crop_varieties) + configuración manual en CRM.",
      "impacts": [
        "Tickets: aparece en el selector de cultivos y genera los campos de análisis 24h.",
        "Liquidaciones: define las categorías del modo Precio en detalle.",
        "PyG Global: asigna la cuenta contable de ingresos (700 ES / 712 PT)."
      ],
      "steps": [
        "Selecciona el país (ES/PT) y la especie oficial de Capa 1.",
        "Asigna la fórmula de liquidación y la cuenta PyG."
      ],
      "tips": [
        "Los campos estructurales (país, especie oficial, PyG y modo Kg Ticket) son inmutables tras el alta."
      ],
      "relatedKeys": [
        "operational-crops.pyg_account_code",
        "formulas.screen"
      ]
    }
  }
}
```

---

## 5. Caché Perezosa en IndexedDB (`StorageService`)

### 5.1. Claves en IndexedDB (`laborebox` → almacén `kv`)
Se sigue el prefijo estándar `LABOREBOX_*`:
- **Manifiesto por idioma:** `LABOREBOX_HELP_MANIFEST_{lang}`
  ```ts
  { version: string; fetchedAt: string; data: HelpManifest }
  ```
- **Módulo por idioma:** `LABOREBOX_HELP_MODULE_{lang}_{moduleId}`
  ```ts
  { version: number; fetchedAt: string; topics: Record<string, HelpTopic> }
  ```

### 5.2. Flujo de Resolución en 3 Niveles (L1 → L2 → L3)

```text
openContextual('operational-crops.pyg_account_code')
   │
   ├─► 1. ¿Está 'operational-crops' en L1 (signal loadedModules en memoria)?
   │       └─ SÍ → Lectura instantánea (0 ms, 0 I/O)
   │
   ├─► 2. Asegurar manifest del idioma activo (L1 → HTTP ?v=appVersion / cache IndexedDB)
   │       └─ Obtener expectedVersion = manifest.modules['operational-crops'].version
   │
   ├─► 3. ¿Existe LABOREBOX_HELP_MODULE_{lang}_operational-crops en L2 (IndexedDB)
   │       con cached.version === expectedVersion?
   │       ├─ SÍ → Hidratar L1 desde IndexedDB y abrir drawer (0 peticiones HTTP)
   │       └─ NO → L3: HttpClient.get('assets/help/{lang}/operational-crops.json?v={expectedVersion}')
   │               └─ Guardar en L2 (IndexedDB) + L1 (memoria) y abrir drawer
```

### 5.3. Estrategia de Invalidación (Despliegues sin Datos Obsoletos)
- Al arrancar la sesión (o la primera vez que se solicita ayuda en la sesión), `HelpStore` valida `manifest.json` una sola vez (con `?t=` o versión de build) para conocer la `version` vigente de cada módulo.
- Si se actualiza solo la ayuda de `formulas` (`version: 1 → 2` en `manifest.json`), **únicamente se invalida `LABOREBOX_HELP_MODULE_{lang}_formulas`**; el resto de módulos cacheados en IndexedDB siguen siendo válidos sin volver a descargarse.

---

## 6. Arquitectura Angular 21 (`laborebox-crm/src/app/`)

### 6.1. Árbol de Archivos Previsto

```text
src/app/
├── dtos/help/
│   └── help.models.ts                               # Interfaces estrictas (cero any)
├── core/store/
│   └── help.store.ts                                # @ngrx/signals + StorageService + HttpClient
└── pages/help/                                      # Dominio único bajo pages/help/ (SRP)
    ├── help.routes.ts                               # '', ':moduleId', ':moduleId/:topicId'
    ├── help-center.component.{ts,html,css}          # Contenedor delgado (/help)
    ├── components/
    │   ├── help-btn/
    │   │   └── help-btn.component.{ts,html,css}     # Botón circular '?' reutilizable
    │   └── help-drawer/
    │       ├── help-drawer.component.{ts,html,css}  # Contenedor drawer lateral derecho (montado en MainLayout)
    │       └── help-drawer-content/
    │           └── help-drawer-content.component.{ts,html,css} # Presentacional puro (3 bloques)
    ├── help-sidebar/
    │   └── help-sidebar.component.{ts,html,css}     # Árbol de módulos/temas (manifest)
    ├── help-search-bar/
    │   └── help-search-bar.component.{ts,html,css}  # Buscador instantáneo sobre manifest
    └── help-article-view/
        └── help-article-view.component.{ts,html,css}# Vista completa del artículo + relatedKeys
```

### 6.2. `HelpStore` (`src/app/core/store/help.store.ts`)
- **`withState`:**
  - `manifest: HelpManifest | null`
  - `loadedModules: Record<string, Record<string, HelpTopic>>` (indexado por `${lang}:${moduleId}`)
  - `activeKey: string | null`
  - `isDrawerOpen: boolean`
  - `isLoading: boolean`
  - `searchQuery: string`
- **`withComputed`:**
  - `activeTopic`: resuelve `loadedModules[`${currentLang}:${moduleId}`]?.[topicId] ?? null`.
  - `searchResults`: filtra `manifest().modules[].topics[]` por `title` y `keywords` **en memoria sobre el manifiesto**, sin descargar ningún JSON de módulo hasta que el usuario haga clic en un resultado.
- **`withMethods`:**
  - `openContextual(helpKey: string)`: abre el drawer, fija `activeKey` y llama a `ensureModuleLoaded(moduleId)`.
  - `closeDrawer()`: cierra el drawer.
  - `ensureManifestLoaded(forceRefresh?: boolean)`
  - `ensureModuleLoaded(moduleId: string)`
  - `getTopic(helpKey: string): Promise<HelpTopic | null>` (para el Centro de Ayuda `/help/:moduleId/:topicId`).
  - `onLanguageChange(): Promise<void>`: invocado explícitamente desde `MainLayoutComponent.onChangeLanguage()` tras `LanguageStore.setLanguage()`, recargando el `manifest` y, si había un `activeKey`, el módulo correspondiente en el nuevo idioma (sin `effect()`).

### 6.3. `<app-help-btn>` y `<app-help-drawer>` (Uso Contextual)
- **Uso en cualquier HTML de pantalla o modal:**
  ```html
  <label>
    {{ lang.translate('OPERATIONAL_CROPS.CREATE_MODAL.PYG_ACCOUNT') }}
    <app-help-btn helpKey="operational-crops.pyg_account_code" />
  </label>
  ```
- **Comportamiento de `<app-help-btn>`:**
  - `helpKey = input.required<string>()`.
  - Botón `type="button"` de `18×18 px`, circular, con `$event.preventDefault(); $event.stopPropagation();` para no disparar submits de formularios ni toggles de acordeones.
- **Comportamiento de `<app-help-drawer>`:**
  - Se monta **una sola vez** en `MainLayoutComponent` (`<app-help-drawer />`).
  - `z-index` superior al overlay de `DpDialogService` para que el `?` funcione también dentro de modales como `FormulaBuilderModalComponent` o `CreateOperationalCropModalComponent`.
  - Muestra: chip de módulo, título, bloque **Descripción**, bloque **Origen de datos** (azul), bloque **Repercusión en otros procesos** (verde), y enlace **"Abrir en Centro de Ayuda ↗"** que navega a `/help/:moduleId/:topicId` y cierra el drawer.

### 6.4. Centro de Ayuda en Menú (`/help`)
- **Menú lateral (`sidebar-menu.config.ts`):**
  ```ts
  {
    icon: 'help_outline',
    label: 'navigation.help',
    route: '/help'
  }
  ```
- **Experiencia en `/help`:**
  - Barra de búsqueda global instantánea sobre `manifest.json` (encuentra cualquier pantalla o campo aunque su JSON no se haya descargado aún).
  - Índice lateral por módulos (`Cultivos Operativos`, `Motor de Fórmulas`, etc.).
  - Al pulsar cualquier tema, `HelpStore.getTopic(key)` descarga (o recupera de IndexedDB) solo ese módulo y muestra el artículo completo: descripción, origen, impactos, pasos recomendados, consejos y enlaces clicables a `relatedKeys`.

---

## 7. Roadmap por Fases

| Fase | Nombre | Alcance | Estado / Entregable |
| :---: | :--- | :--- | :--- |
| **Fase 1** | **Core, Caché IndexedDB y Ayuda Contextual (`?`)** | `help.models.ts`, `HelpStore`, `<app-help-btn>`, `<app-help-drawer>` + `<app-help-drawer-content>` montado en `MainLayoutComponent`, `es`/`en` `manifest.json` base | **Completada y auditada** · [`fase1_core_y_contextual.md`](fase1_core_y_contextual.md) |
| **Fase 2** | **Centro de Ayuda en Menú (`/help`)** | Ruta `/help` + entrada en `sidebar-menu.config.ts` + componentes SRP (`HelpCenter`, `HelpSidebar`, `HelpSearchBar`, `HelpArticleView`) | **Completada y auditada** · [`fase2_centro_ayuda_ui.md`](fase2_centro_ayuda_ui.md) |
| **Fase 3** | **Poblamiento Progresivo por Módulos** | Empezar por `operational-crops.json` y `formulas.json` (colocando `<app-help-btn>` en sus pantallas y modales), y extender al resto de módulos (`projects`, `campaigns`, `products`, `subjects`) | **Completada y auditada** · [`fase3_poblamiento_cultivos_y_formulas.md`](fase3_poblamiento_cultivos_y_formulas.md) |
| **Fase 4** | **Gobernanza en `AGENTS.md` y Mantenimiento Continuo** | Incorporar en `laborebox-crm/AGENTS.md` (y `.agents/rules/`) las reglas obligatorias de revisión y alta de ayuda al mismo nivel que i18n | **Completada y auditada** · [`fase4_gobernanza_agents.md`](fase4_gobernanza_agents.md) |
| **Fase 5** | **Pulido UX, Portadas por Módulo y Lenguaje de Usuario Final** | Portada `/help/:moduleId`, chips legibles en temas relacionados, reescritura `version: 2` sin jerga técnica y reglas en `AGENTS.md`/`help-system.md` | **Completada y auditada** · [`fase5_pulido_ux_lenguaje_usuario.md`](fase5_pulido_ux_lenguaje_usuario.md) |

### Reglas de Gobernanza a Incorporar en `laborebox-crm/AGENTS.md` (Fase 4)
1. **Revisión obligatoria ante modificaciones:** cualquier cambio en campos, validaciones, origen de datos, cálculos o flujos de una pantalla existente obliga a revisar su archivo `public/assets/help/{es,en}/{moduleId}.json`, actualizar el texto en ambos idiomas e incrementar el campo `version` del módulo en `manifest.json` para invalidar la caché de IndexedDB.
2. **Cobertura obligatoria en módulos nuevos:** todo nuevo módulo, pantalla o modal debe incluir su `{moduleId}.json` simétrico (`es`/`en`), su registro e índice de búsqueda en `manifest.json` y los botones `<app-help-btn helpKey="..." />` en pantalla y campos clave.
3. **Misma jerarquía que i18n:** ninguna tarea o PR de UI en `laborebox-crm` se dará por cerrada si introduce o altera comportamiento visible sin su correspondiente actualización en i18n (`es`/`en`) y en el sistema de ayuda.
4. **Detección de huecos en revisiones:** ante cualquier revisión o auditoría de un módulo, se debe analizar también qué pantallas, pestañas o modales existentes carecen todavía de ayuda contextual (`<app-help-btn>` y entrada en `{moduleId}.json`) para reportarlos o completarlos.
