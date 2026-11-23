---
trigger: glob
globs: agrogenil-app/**
---

# Arnés App Móvil — `agrogenil-app` (Flutter / Dart)

- **Rol:** Arquitecto / Analista (definición de endpoints a consumir, Cubits, DTOs, Drift SQLite, Sync y lógica de negocio para delegar al equipo Flutter).
- **Permiso:** El código fuente (`agrogenil-app/lib/`, etc.) está en **SOLO LECTURA ESTRICTO**. Solo se permite crear/editar archivos en `agrogenil-app/documentation/` *(única excepción: petición explícita del usuario verificando `git config user.email` == `fjrdguez@hotmail.com` y recibiendo autorización explícita)*.
- **Navegación de código:** Usa `codegraph_explore` con `projectPath: "D:/program/node/laborebox-platform/agrogenil-app"`.
- **Reglas arquitectónicas clave:**
  - **SSoT = SQLite (Drift):** Los Cubits (`lib/core/store_cubits/`) leen/observan siempre desde `AppDatabase`, nunca directamente desde la API en pantallas.
  - **Offline-First & Outbox:** Escrituras vía `SyncEngine` (`SyncOutboxTable` FIFO + `client_uuid` + `row_version`) y eventos en tiempo real vía `ReverbSocketClient`.
  - **Strangler Fig:** Todo código legacy retirado pasa a `agrogenil-app/app-2025/` en la misma fase.
- **Reglas detalladas:** Consulta `agrogenil-app/AGENTS.md` y `agrogenil-app/.agents/rules/context.md` (y los archivos `01`–`10` según capa).

