# Fase 1 — Core, Caché IndexedDB y Ayuda Contextual (`?`)

Especificación técnica 1:1 de la base del **Módulo de Ayuda Multilenguaje** en `laborebox-crm`: modelos estrictos, `HelpStore` (`@ngrx/signals` + `StorageService` IndexedDB), botón contextual `<app-help-btn>`, drawer lateral derecho (`HelpDrawerComponent` + `HelpDrawerContentComponent`), montaje global en `MainLayoutComponent`, manifiestos base `es`/`en` y claves i18n `HELP.*`.

> **Estándares aplicados:** [`index.md` §2](index.md#2-est%C3%A1ndares-obligatorios-de-calidad-arquitectura-y-enlaces-todas-las-fases) (SRP *container-presentational*, cero `any`, cero `effect()`, `.ts/.html/.css` separados, `OnPush`, `input()`/`output()`, `@if`/`@for`, 100% i18n).

---

## 1. Árbol de Archivos de Fase 1

| Acción | Archivo en `laborebox-crm/` | Responsabilidad |
| :---: | :--- | :--- |
| **Crear** | `src/app/dtos/help/help.models.ts` | Interfaces tipadas (`HelpManifest`, `HelpTopic`, `HelpModulePayload`, `CachedHelpManifest`, `CachedHelpModule`, `HelpSearchResult`, `parseHelpKey`) |
| **Crear** | `src/app/core/store/help.store.ts` | `HelpStore` (`@ngrx/signals` + `withDevtools('HelpStore')` + caché L1/L2 IndexedDB/L3 HTTP + `onLanguageChange()`) |
| **Crear** | `src/app/pages/help/components/help-btn/help-btn.component.{ts,html,css}` | Botón circular `?` (`18×18 px`), `stopPropagation` + `preventDefault`, invoca `helpStore.openContextual(helpKey)` |
| **Crear** | `src/app/pages/help/components/help-drawer/help-drawer.component.{ts,html,css}` | Contenedor delgado del drawer lateral derecho (`z-index: 10100/10101` > `DpDialog`, cierre por `Escape`/backdrop, navegación a `/help`) |
| **Crear** | `src/app/pages/help/components/help-drawer/help-drawer-content/help-drawer-content.component.{ts,html,css}` | Presentacional puro sin `HelpStore` ni `Router`: renderiza cabecera y los 3 bloques (`desc`, `source`, `impacts`) |
| **Editar** | `src/app/layout/main-layout/main-layout.{ts,html}` | Monta `<app-help-drawer />` una única vez y llama a `helpStore.onLanguageChange()` desde `onChangeLanguage()` |
| **Crear** | `public/assets/help/es/manifest.json` | Manifiesto base en español (`appVersion: "2026.12.1"`, `modules: []`) |
| **Crear** | `public/assets/help/en/manifest.json` | Manifiesto base en inglés (`appVersion: "2026.12.1"`, `modules: []`) |
| **Editar** | `public/assets/i18n/es.json` | Claves `HELP.BTN_ARIA` y `HELP.DRAWER.*` |
| **Editar** | `public/assets/i18n/en.json` | Equivalentes en inglés |

---

## 2. Modelos de Dominio (`src/app/dtos/help/help.models.ts`)

- **`HelpManifestTopicSummary`:** `{ id: string; title: string; keywords: string[] }`
- **`HelpManifestModule`:** `{ id: string; title: string; description: string; icon: string; version: number; topics: HelpManifestTopicSummary[] }`
- **`HelpManifest`:** `{ appVersion: string; lang: string; modules: HelpManifestModule[] }`
- **`HelpTopic`:** `{ moduleLabel: string; title: string; desc: string; source: string; impacts: string[]; steps?: string[]; tips?: string[]; relatedKeys?: string[] }`
- **`HelpModulePayload`:** `{ moduleId: string; version: number; topics: Record<string, HelpTopic> }`
- **`CachedHelpManifest` / `CachedHelpModule`:** envoltorios con `version`, `fetchedAt` y payload para `StorageService`.
- **`HelpSearchResult`:** `{ helpKey: string; moduleId: string; moduleTitle: string; moduleIcon: string; topicId: string; topicTitle: string; keywords: string[] }`
- **`parseHelpKey(helpKey: string | null): ParsedHelpKey | null`:** divide `moduleId.topicId` por el primer punto.

---

## 3. `HelpStore` (`src/app/core/store/help.store.ts`)

- **Estado (`HelpState`):** `manifest`, `manifestLang`, `manifestValidatedLangs`, `loadedModules` (`Record<string, Record<string, HelpTopic>>`), `activeKey`, `isDrawerOpen`, `isLoading`, `error`, `searchQuery`.
- **`withComputed`:**
  - `activeTopic`: resuelve `loadedModules[`${lang}:${moduleId}`]?.[topicId] ?? null`.
  - `searchResults`: filtra `manifest.modules[].topics[]` por `title` y `keywords` normalizados (sin tildes, case-insensitive) **en memoria**, sin descargar los JSON de módulos.
- **Resolución L1 → L2 → L3:**
  1. **L1 Memoria:** `store.loadedModules()[`${lang}:${moduleId}`]`.
  2. **L2 IndexedDB (`StorageService`):** `LABOREBOX_HELP_MODULE_{lang}_{moduleId}` comprobando `cached.version === expectedVersion` (desde `manifest.json`).
  3. **L3 HTTP (`HttpClient`):** `GET assets/help/{lang}/{moduleId}.json?v={expectedVersion}` y guardado en IndexedDB + memoria.
- **Cambio de idioma sin `effect()`:** `onLanguageChange()` es invocado explícitamente desde `MainLayoutComponent.onChangeLanguage()` tras `await this.lang.setLanguage(...)`.

---

## 4. Componentes Contextuales y Montaje Global

- **`HelpBtnComponent` (`<app-help-btn helpKey="..." />`):** botón circular `18×18 px` con `event.preventDefault()` y `event.stopPropagation()`.
- **`HelpDrawerComponent` (`<app-help-drawer />`):** contenedor delgado montado en `main-layout.html`, con `z-index: 10100/10101` (por encima de `dp-dialog` `9999`), cierre por backdrop o tecla `Escape`, y navegación a `['/help', moduleId, topicId]`.
- **`HelpDrawerContentComponent`:** presentacional puro con `topic`, `isLoading`, `hasError`, `closeDrawer`, `openInCenter`. Renderiza cabecera (`moduleLabel` + `title`) y los 3 bloques (`help-block--desc`, `help-block--source`, `help-block--impacts`).

---

## 5. Criterios de Aceptación de Fase 1

1. Cero `any`, cero `effect()`, cero `*ngIf`/`*ngFor`/`@Input`/`@Output`, y archivos `.ts/.html/.css` separados.
2. `HelpDrawerContentComponent` no inyecta `HelpStore` ni `Router`.
3. `npm run build` en `laborebox-crm/` finaliza con exit code `0`.
