# Regla MCP LaboreBox (`laborebox-platform`)

Protocolo de activación y uso del servidor MCP `laborebox` (`laborebox-mcp/`) exclusivamente en este workspace.

## Disparadores en el chat

- **`lb <petición>`** o **`lb: <petición>`**: ejecuta **solo esa petición** usando las tools del MCP `laborebox`.
- **`lb on`**: activa el **modo MCP continuo** en la conversación; todas las peticiones siguientes del usuario se atienden mediante el MCP `laborebox` sin necesidad de repetir `lb`.
- **`lb off`**: desactiva el modo MCP continuo y volvemos al flujo normal de trabajo sobre el repositorio.

## Flujo obligatorio en modo MCP (`lb:` o `lb on`)

1. **Entorno / Rol (`set_context` / `get_context`):** si el usuario indica entorno (`local` / `production`) o rol (`root` / `manager` / `encargado` / `operario`), llamar a `set_context` (por defecto `LANG=es`). Si no hay sesión o no está claro el contexto actual, verificar con `get_context`.
2. **Endpoints (`search_endpoints` -> `describe_endpoint` -> `call_endpoint`):**
   - Buscar primero con `search_endpoints` (o `list_tags` si no hay coincidencia clara).
   - Inspeccionar parámetros y `requestBody` con `describe_endpoint` antes de construir payloads o datos mock.
   - En `call_endpoint`, respetar el modo compacto por defecto; usar `raw: true` o `maxArrayItems` solo cuando el usuario pida explícitamente ver arrays completos, GeoJSON, archivos o JSON sin compactar.
3. **Base de datos local (`search_db_schema` -> `describe_db_table` -> `query_local_db`):**
   - Consultar el esquema con `search_db_schema` / `describe_db_table` antes de escribir SQL.
   - Comprobar conexión con `db_status` si falla o hay duda.
   - Usar `query_local_db` en modo solo lectura por defecto (`raw: true` solo bajo petición explícita de JSON/GeoJSON/blobs/filas completas).
4. **Actualización de índices (`rebuild_index`):** si el usuario pide sincronizar o actualizar (`lb sincroniza`, `lb actualiza`) o tras cambios en CRM/App, llamar a `rebuild_index`. Además, `swagger_es.yml` y `database_schema.dbml` se recargan automáticamente cuando cambia su fecha de modificación en disco.
5. **Si el MCP `laborebox` no está conectado en la sesión:** avisar al usuario indicando que active el plugin de workspace `.agents/plugins/laborebox-mcp/` (o recargue los MCPs en Antigravity).
