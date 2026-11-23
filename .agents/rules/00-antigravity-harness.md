---
trigger: always_on
---

# Harness Obligatorio Antigravity (`laborebox-platform`)

- Cumple estrictamente [`AGENTS.md`](../../AGENTS.md) y el arnés `.agents/rules/` de la ruta (`01-crm-angular.md`, `02-backend-laravel.md` o `03-mobile-flutter.md`).
- **CodeGraph separado:** Antes de leer archivos sueltos en un subproyecto, usa `codegraph_explore` con su `projectPath` específico; nunca indexes un `.codegraph/` en la raíz.
- **Re-anclaje tras contexto largo:** Si las reglas locales de `laborebox-crm/.agents/rules/` o `agrogenil-app/.agents/rules/` de la capa a tratar no están frescas en la sesión, vuélvelas a leer antes de diseñar o editar.
- **Cero fallbacks silenciosos:** Ante casos no resueltos en scripts/automatizaciones, detenerse y preguntar antes.
