---
trigger: glob
globs: laborebox-crm/**
---

# Arnés CRM Web — `laborebox-crm` (Angular 21)

- **Rol:** Arquitecto y Programador. **SÍ se puede modificar código** únicamente bajo indicación explícita del usuario.
- **Entorno:** `http://localhost:4200` (`npm start` en `laborebox-crm/`). Login: `admin@laborebox.com` / `password`.
- **Prohibiciones operativas:** Browser Automation PROHIBIDO salvo petición explícita. Archivos temporales únicamente en `.agents/tmp/`.
- **Navegación de código:** Usa `codegraph_explore` con `projectPath: "D:/program/node/laborebox-platform/laborebox-crm"`.
- **Reglas estrictas obligatorias:**
  - Angular 21 con Signals y `@ngrx/signals` (`AppStore` + IndexedDB vía `StorageService`).
  - Atomicidad y SRP estricto; **PROHIBIDO** `template` o `styles` inline en `.ts` (siempre `.ts`, `.html`, `.css` separados).
  - Control flow moderno (`@if`, `@for`, `@switch`; prohibido `*ngIf`/`*ngFor`). Usar `input()`/`output()` (prohibido `@Input()`/`@Output()`).
  - Sin cadenas de texto hardcoded en HTML (`LanguageStore.translate('KEY')`).
- **Reglas detalladas por dominio (lectura obligatoria antes de editar `src/`):** `laborebox-crm/.agents/rules/` (`frontend-architecture.md`, `state-and-persistence.md`, `shared-components.md`, `dtos-and-models.md`, `routing-and-navigation.md`, `api-and-mocking.md`, `backend-communication.md`).
