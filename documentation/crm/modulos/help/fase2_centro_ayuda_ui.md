# Fase 2 — Centro de Ayuda en Menú (`/help`)

Especificación técnica 1:1 para implementar el **Centro de Ayuda Global** (`/help`, `/help/:moduleId`, `/help/:moduleId/:topicId`) en `laborebox-crm`, consumiendo [`HelpStore`](../../../../laborebox-crm/src/app/core/store/help.store.ts) (Fase 1) y los mismos assets fragmentados (`manifest.json` + `{moduleId}.json`) cacheados en IndexedDB.

> **Prerrequisito completado:** Fase 1 aprobada y auditada ([`fase1_core_y_contextual.md`](fase1_core_y_contextual.md)).  
> **Estándares obligatorios:** cumplir íntegramente [`index.md` §2](index.md#2-est%C3%A1ndares-obligatorios-de-calidad-arquitectura-y-enlaces-todas-las-fases) (**cero `any`**, **cero `effect()`**, SRP *container-presentational*, `.ts/.html/.css` separados, `OnPush`, `input()`/`output()`, `@if`/`@for`, 100% i18n `es`/`en`, `DV_CARD` y `DpInputComponent`).

---

## 1. Arquitectura SRP (*Thin Container + 3 Pure Presentationals*)

1. **`HelpCenterComponent` (Contenedor delgado — `pages/help/`):**
   - Inyecta `HelpStore`, `LanguageStore`, `ActivatedRoute` y `Router`.
   - Escucha `route.paramMap` (con `takeUntilDestroyed()`) para resolver `moduleId` y `topicId` sin usar `effect()`.
   - Carga `helpStore.ensureManifestLoaded()` y, cuando hay selección (o seleccionando el primer tema disponible si entra a `/help` o `/help/:moduleId`), invoca `helpStore.getTopic(helpKey)` y sincroniza `helpStore.setActiveKey(helpKey)`.
2. **`HelpSearchBarComponent` (Presentacional puro — `pages/help/help-search-bar/`):**
   - **Prohibido inyectar `HelpStore` o `Router`.**
   - Usa `<d-input>` enlazado a un `WritableSignal<string>` estable (sincronizado con `OnChanges` si cambia el input `query`, sin `effect()`).
   - Muestra resultados instantáneos sobre `manifest.json` sin descargar los JSON de módulos; al pulsar un resultado emite `selectResult` (`HelpSearchResult`).
3. **`HelpSidebarComponent` (Presentacional puro — `pages/help/help-sidebar/`):**
   - **Prohibido inyectar `HelpStore` o `Router`.**
   - Renderiza el árbol de módulos (`HelpManifestModule[]`) y sus temas (`topics[]`), resaltando `activeModuleId` y `activeTopicId`, y emite `selectTopic` (`{ moduleId, topicId }`).
4. **`HelpArticleViewComponent` (Presentacional puro — `pages/help/help-article-view/`):**
   - **Prohibido inyectar `HelpStore` o `Router`.**
   - Usa `DV_CARD` (`<dv-card>`) para renderizar cabecera/breadcrumb, descripción, origen de datos, repercusión en otros procesos, más secciones opcionales (`steps[]`, `tips[]`) y chips clicables de `relatedKeys[]` (emitiendo `selectRelatedKey`).

---

## 2. Árbol de Archivos de Fase 2

| Acción | Archivo en `laborebox-crm/` | Responsabilidad |
| :---: | :--- | :--- |
| **Editar** | `src/app/app.routes.ts` | Añadir ruta lazy `path: 'help'` dentro de `MainLayoutComponent.children` |
| **Editar** | `src/app/layout/main-layout/sidebar/sidebar-menu.config.ts` | Añadir entrada única `{ icon: 'help_outline', label: 'navigation.help', route: '/help' }` |
| **Editar** | `public/assets/i18n/es.json` | Claves `navigation.help` y `HELP.CENTER.*` |
| **Editar** | `public/assets/i18n/en.json` | Equivalentes en inglés |
| **Crear** | `src/app/pages/help/help.routes.ts` | `HELP_ROUTES` (`''`, `':moduleId'`, `':moduleId/:topicId'`) |
| **Crear** | `src/app/pages/help/help-center.component.{ts,html,css}` | Contenedor delgado del Centro de Ayuda |
| **Crear** | `src/app/pages/help/help-search-bar/help-search-bar.component.{ts,html,css}` | Presentacional: buscador instantáneo sobre `manifest.json` |
| **Crear** | `src/app/pages/help/help-sidebar/help-sidebar.component.{ts,html,css}` | Presentacional: índice lateral de módulos y temas |
| **Crear** | `src/app/pages/help/help-article-view/help-article-view.component.{ts,html,css}` | Presentacional: artículo completo con `<dv-card>` |

---

## 3. Rutas y Menú Principal

### 3.1. `src/app/app.routes.ts`
En `MainLayoutComponent.children`:
```ts
{
  path: 'help',
  loadChildren: () =>
    import('./pages/help/help.routes').then((m) => m.HELP_ROUTES),
},
```

### 3.2. `src/app/pages/help/help.routes.ts`
```ts
import { Routes } from '@angular/router';

export const HELP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./help-center.component').then((m) => m.HelpCenterComponent),
  },
  {
    path: ':moduleId',
    loadComponent: () =>
      import('./help-center.component').then((m) => m.HelpCenterComponent),
  },
  {
    path: ':moduleId/:topicId',
    loadComponent: () =>
      import('./help-center.component').then((m) => m.HelpCenterComponent),
  },
];
```

### 3.3. `src/app/layout/main-layout/sidebar/sidebar-menu.config.ts`
Añadir al nivel principal de `SIDEBAR_MENU` (sin `module` restrictivo para que todo usuario autenticado pueda consultar la ayuda):
```ts
{
  icon: 'help_outline',
  label: 'navigation.help',
  route: '/help',
}
```

---

## 4. Especificación de Componentes

### 4.1. `HelpCenterComponent` (Contenedor)
- **Inyecciones:** `HelpStore`, `LanguageStore`, `ActivatedRoute`, `Router`, `DestroyRef`.
- **Estado local:**
  - `activeModuleId = signal<string | null>(null)`
  - `activeTopicId = signal<string | null>(null)`
  - `activeModuleTitle = computed<string>(...)` (resuelto desde `helpStore.manifest()?.modules`)
- **Ciclo de vida (`ngOnInit`):**
  - Suscribirse a `this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef))`:
    - Llamar a `await this.helpStore.ensureManifestLoaded()`.
    - Leer `moduleId` y `topicId`.
    - Si falta `topicId`, resolver por defecto el primer tema del módulo seleccionado (o el primer módulo/tema del manifiesto si `modules.length > 0`).
    - Si existe `moduleId` y `topicId`: construir `helpKey = "${moduleId}.${topicId}"`, fijar `activeModuleId`/`activeTopicId`, `helpStore.setActiveKey(helpKey)` y llamar a `await this.helpStore.getTopic(helpKey)`.
- **Manejadores de eventos:**
  - `onSearchQueryChange(q: string)` → `this.helpStore.setSearchQuery(q)`.
  - `onSelectTopic(sel: { moduleId: string; topicId: string })` → `void this.router.navigate(['/help', sel.moduleId, sel.topicId])`.
  - `onSelectSearchResult(res: HelpSearchResult)` → `this.helpStore.setSearchQuery(''); void this.router.navigate(['/help', res.moduleId, res.topicId])`.
  - `onSelectRelatedKey(helpKey: string)` → usar `parseHelpKey(helpKey)` y navegar a `['/help', parsed.moduleId, parsed.topicId]`.

### 4.2. `HelpSearchBarComponent` (Presentacional)
- **Inputs:**
  - `query = input<string>('')`
  - `results = input<HelpSearchResult[]>([])`
- **Outputs:**
  - `queryChange = output<string>()`
  - `selectResult = output<HelpSearchResult>()`
- **Comportamiento:**
  - Mantiene `readonly localQuery = signal<string>('')` sincronizado en `ngOnChanges()` cuando `query()` difiera.
  - Enlaza `<d-input type="text" [field]="localQuery" (change)="onQueryInput($event)" ... />`.
  - Cuando `query().trim().length > 0`, muestra la lista de resultados (`moduleTitle · topicTitle` + chips de `keywords`) o mensaje `HELP.CENTER.SEARCH_EMPTY`.

### 4.3. `HelpSidebarComponent` (Presentacional)
- **Inputs:**
  - `modules = input<HelpManifestModule[]>([])`
  - `activeModuleId = input<string | null>(null)`
  - `activeTopicId = input<string | null>(null)`
- **Outputs:**
  - `selectTopic = output<{ moduleId: string; topicId: string }>()`
- **Comportamiento:**
  - Lista los módulos con su icono Material (`mod.icon`), `mod.title` y sus temas (`mod.topics`), marcando el activo y emitiendo `selectTopic.emit({ moduleId: mod.id, topicId: topic.id })`.

### 4.4. `HelpArticleViewComponent` (Presentacional)
- **Inputs:**
  - `topic = input<HelpTopic | null>(null)`
  - `moduleTitle = input<string>('')`
  - `isLoading = input<boolean>(false)`
  - `hasError = input<boolean>(false)`
  - `hasSelection = input<boolean>(false)`
- **Outputs:**
  - `selectRelatedKey = output<string>()`
- **Comportamiento:**
  - Si `!hasSelection()` y no está cargando → muestra estado vacío de bienvenida (`HELP.CENTER.EMPTY_TITLE` / `HELP.CENTER.EMPTY_SUBTITLE`).
  - Si `isLoading()` → `HELP.DRAWER.LOADING`.
  - Si `topic()` existe → renderiza con `<dv-card>`:
    1. Cabecera: `topic.moduleLabel`, `topic.title`, breadcrumb `moduleTitle()`.
    2. Bloques base: Descripción (`desc`), Origen de datos (`source`), Repercusión en otros procesos (`impacts[]`).
    3. Bloques ampliados (si existen y tienen elementos): Pasos recomendados (`steps[]`), Consejos (`tips[]`) y Temas relacionados (`relatedKeys[]` como botones/chips clicables que emiten `selectRelatedKey.emit(key)`).

---

## 5. Claves i18n (`es.json` y `en.json`)

Añadir de forma simétrica:
- `navigation.help`: `"Ayuda"` / `"Help"`
- `HELP.CENTER.*`:
  - `TITLE`: `"Centro de Ayuda"` / `"Help Center"`
  - `SUBTITLE`: `"Documentación funcional, origen de datos e impacto entre módulos."` / `"Functional documentation, data sources, and cross-module impact."`
  - `SEARCH_PLACEHOLDER`: `"Buscar pantalla, campo o palabra clave..."` / `"Search screen, field, or keyword..."`
  - `SEARCH_EMPTY`: `"No se encontraron temas que coincidan con tu búsqueda."` / `"No topics found matching your search."`
  - `MODULES_TITLE`: `"Módulos"` / `"Modules"`
  - `MODULES_EMPTY`: `"Todavía no hay módulos publicados en el índice de ayuda."` / `"No modules are published in the help index yet."`
  - `EMPTY_TITLE`: `"Selecciona un tema de ayuda"` / `"Select a help topic"`
  - `EMPTY_SUBTITLE`: `"Elige un módulo del menú izquierdo o usa el buscador superior para consultar cualquier campo o proceso."` / `"Choose a module from the left menu or use the search bar above to inspect any field or process."`
  - `STEPS_TITLE`: `"Pasos recomendados"` / `"Recommended steps"`
  - `TIPS_TITLE`: `"Consejos y buenas prácticas"` / `"Tips & best practices"`
  - `RELATED_TITLE`: `"Temas relacionados"` / `"Related topics"`

---

## 6. Criterios de Aceptación de Fase 2

1. Ruta `/help` accesible desde `sidebar-menu.config.ts` (`navigation.help`), con soporte para `/help`, `/help/:moduleId` y `/help/:moduleId/:topicId`.
2. SRP estricto: `HelpSearchBarComponent`, `HelpSidebarComponent` y `HelpArticleViewComponent` son presentacionales puros (cero inyección de `HelpStore` o `Router`).
3. Cero `any`, **cero `effect()`**, cero `*ngIf`/`*ngFor`/`@Input`/`@Output`, y `.ts/.html/.css` separados en todos los componentes.
4. El buscador filtra únicamente sobre `manifest.json` en memoria (sin descargar JSONs de módulos hasta seleccionar un tema).
5. 100% de claves i18n presentes simétricamente en `es.json` y `en.json`.
6. `npm run build` en `laborebox-crm/` finaliza con exit code `0`.
