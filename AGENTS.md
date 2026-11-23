# AGENTS.md — Orquestación Global (`laborebox-platform`)

Punto de entrada único y determinista para el **Arquitecto Global** del ecosistema AgroGenil / LaboreBox.
**Cadena de valor:** `agrogenil-app` (captura campo) → `api_2026` (valida/persiste) → `laborebox-crm` (**control de costes y analítica**). Ninguna decisión técnica puede omitir datos requeridos por el CRM.

---

## 1. Proyectos, Arranque, Permisos y CodeGraph

| Ruta | Propósito y Stack | Arranque Local | Rol y Permiso Estricto | `projectPath` (`codegraph_explore`) |
| :--- | :--- | :--- | :--- | :--- |
| `documentation/` | Única fuente viva de docs, contratos y backlog ClickUp | — | **R/W** (bajo indicación) | — |
| `laborebox-crm/` | **CRM Web:** Angular 21, Signals, `@ngrx/signals`, IndexedDB, Leaflet/SIGPAC | `npm start` → `http://localhost:4200` (`admin@laborebox.com` / `password`) | **Arquitecto + Programador (R/W)** bajo orden explícita | `D:/program/node/laborebox-platform/laborebox-crm` |
| `api_2026/` | **Backend:** Laravel + Docker + Reverb WS | `docker compose up -d` | **SOLO LECTURA ESTRICTO** (prohibido editar) | `D:/program/node/laborebox-platform/api_2026` |
| `agrogenil-app/` | **App Móvil:** Flutter 3.7+, BLoC/Cubit, Drift SQLite, Outbox, Reverb WS, TFLite/ML Kit, Offline Maps | `.\run_emulator.bat` (`Medium_Phone_API_36.0`) + `flutter run` | **SOLO LECTURA en código (`lib/`)**. Excepción única: si el usuario pide editarla, comprobar `git config user.email`/`user.name`; solo si coincide con `fjrdguez@hotmail.com` (`fjrdguez`), preguntar *"Debes darme autorización para modificar agrogenil-app, ¿autorizas sí o no?"* | `D:/program/node/laborebox-platform/agrogenil-app` |

---

## 2. Alias de Referencia del Usuario

- `backend` / `back` → `api_2026/`
- `app` / `movil` / `móvil` → `agrogenil-app/`
- `crm` → `laborebox-crm/`
- `af` → Análisis Funcional según contexto:
  - `af crm` / `af del crm` → `documentation/crm/af/00_index.md` (`01`–`13`)
  - `af app` / `af movil` / `af del movil` → `documentation/app/af/00_index.md` (`01`–`08`)

## 3. Reglas Deterministas y Prohibiciones

1. **Cero ediciones implícitas:** Ante preguntas o análisis, responder sin modificar archivos.
2. **Cero fallbacks silenciosos:** En scripts o automatizaciones, si falta un valor para un caso no resuelto, **detenerse y preguntar antes**: *"En caso de..., ¿qué valor damos?"*.
3. **Browser Automation:** PROHIBIDO salvo petición explícita del usuario.
4. **Temporales:** Solo en `.agents/tmp/`.
5. **CodeGraph obligatorio:** La raíz no tiene `.codegraph/`. Antes de leer archivos sueltos o encadenar greps, llamar a `codegraph_explore` con el `projectPath` exacto de la tabla.
6. **Contract-First:** Definir primero en `documentation/contratos/` antes de delegar a Backend/Flutter o programar en CRM.
7. **Idioma:** Chat en **ESPAÑOL**; código, identificadores y artefactos técnicos en **INGLÉS**.
8. **Commits sin exclusiones silenciosas:** Antes de hacer `git commit` en cualquier proyecto, revisar `git status` completo (incluidos archivos *untracked* `??`); nunca usar `git add -u` omitiendo archivos nuevos en silencio. Si hay archivos sin trackear que pudieran quedar fuera (excluidos artefactos locales como `.codegraph/`, `AGENTS.md`, `CLAUDE.md`), confirmarlo explícitamente con el usuario antes de commitear.
9. **Cero suposiciones ni abreviaciones (Evidencia 1:1):** **ABSOLUTAMENTE TODO** (toda respuesta, análisis, propuesta de tabla, JSON, contrato o código fuente) debe basarse exclusivamente en evidencia verificada en código o contratos reales, respetando el orden y alcance literales pedidos por el usuario. **PROHIBIDO** inventar, asumir o abreviar con `[]` o `...`, o mezclar campos de fuentes distintas sin contrastar 1:1 campo a campo antes de responder.

---

## 4. Mapa Único de Documentación (`documentation/`)

*(Las carpetas `documentation/` dentro de `laborebox-crm/` y `agrogenil-app/` son copias históricas; no editarlas).*

- **Entrada global:** `documentation/00_ESTADO_GLOBAL.md`
- **Contratos y estado `api_2026`:** `documentation/contratos/` (`ESTADO_CONTRATOS_Y_FLUJOS.md`, `database_schema.dbml`, `database_schema.dbdiagram`, `swagger_es.yml`)
- **Backend ClickUp unificado:** `documentation/backend/` (`activos/`, `almacenes/`, `contratacion_users/`, `crops/`, `cuadrillas/`, `proyectos_cuarentena/`, `sync/`)
- **App Móvil (`documentation/app/`):** `fases/index.md` (`fase_03_entrega/`, `fase_03_analisis/`), `flujos/flujos_trabajo.md`, `arquitectura/`, `af/00_index.md`, `ic/guia_pruebas_flutter_ios_windows.md`, `old_docs/`
- **CRM Web (`documentation/crm/`):** `af/00_index.md`, `analisis_tecnico/` (`00_fuente_verdad...`, `01_fases_pendientes...`), `openpencil_crm_v4/analisis_frames_openpencil_crm_v4.md`, `modulos/index.md`, `reuniones/`, `old_docs/`

---

## 5. Invariantes Técnicos Innegociables y Reglas Locales

- **CRM (`laborebox-crm/.agents/rules/`):** Angular 21 Signals + `@ngrx/signals` (`AppStore` + IndexedDB `StorageService`); atomicidad y SRP; **PROHIBIDO** `template`/`styles` inline en `.ts`; obligatorio `@if`/`@for`/`@switch` (prohibido `*ngIf`/`*ngFor`); `input()`/`output()` (prohibido `@Input()`/`@Output()`); cero texto hardcoded en HTML (`LanguageStore.translate('KEY')`). Leer según capa: `frontend-architecture.md`, `shared-components.md`, `state-and-persistence.md`, `dtos-and-models.md`, `routing-and-navigation.md`, `api-and-mocking.md`, `backend-communication.md`.
- **App (`agrogenil-app/.agents/rules/`):** **SSoT = SQLite (Drift)** (`store_cubits/` leen de `AppDatabase`, nunca de API directo en UI); escrituras vía `SyncEngine` (`SyncOutboxTable` FIFO + `client_uuid` + `row_version`) + `ReverbSocketClient`; Strangler Fig (`app-2025/`); capa única `ApiClient` + `AuthInterceptor` + `{ error, message, data }`; tipado fuerte (prohibido `dynamic` o `List`/`Map` sin tipo). Leer `context.md` y `01`–`10` según capa.
- **Backend (`api_2026/`):** **SOLO LECTURA ESTRICTO**; solo contratos, DDL y directrices.
