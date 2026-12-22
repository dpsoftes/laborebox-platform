# LaboreBox MCP Server

Servidor MCP dinámico para la API de LaboreBox basado en `documentation/contratos/swagger_es.yml`, `documentation/contratos/database_schema.dbml` y el contexto real de uso extraído de `laborebox-crm/src` y `agrogenil-app/lib`.

## Instalación y compilación

```bash
cd laborebox-mcp
npm install
npm run build
npm test
```

## Variables de entorno (`.env`)

Revisa `.env.example`. El archivo `.env` (ignorado por Git) ya viene preconfigurado con los entornos y usuarios de `laborebox-tests` y los datos de MySQL local de `api_2026/.env`:

- `SWAGGER_PATH=../documentation/contratos/swagger_es.yml`
- `DBML_PATH=../documentation/contratos/database_schema.dbml`
- `CRM_SRC_PATH=../laborebox-crm/src`
- `APP_SRC_PATH=../agrogenil-app/lib`
- `ENV_LOCAL_URL=http://localhost`, `ENV_PRODUCTION_URL=https://api.laborebox.bluumi.net`
- `ROLE_ROOT_*`, `ROLE_MANAGER_*`, `ROLE_OPERARIO_*`
- `DEFAULT_ENV=local`, `DEFAULT_ROLE=root`, `DEFAULT_LANG=es`
- `ALLOW_WRITE_ON_PRODUCTION=false` (bloquea `POST`/`PUT`/`PATCH`/`DELETE` en `production` salvo `confirmProductionWrite: true`)
- `LOCAL_DB_HOST=127.0.0.1`, `LOCAL_DB_PORT=3306`, `LOCAL_DB_NAME=laborebox_db`, `LOCAL_DB_USER=user`, `LOCAL_DB_PASSWORD=password`
- `LOCAL_DB_ALLOW_WRITE=false` (solo lectura por defecto en BD local; solo permite `127.0.0.1` / `localhost` / `::1`)

## Tools MCP expuestas

### Sesión y API OpenAPI
1. `set_context({ env?, role?, lang? })` — Cambia entorno/rol/idioma, autentica en `/api/auth/login` y guarda el estado en `.session-state.json`.
2. `get_context()` — Muestra entorno activo, rol, idioma, estado del token y estadísticas de OpenAPI, DBML y contexto CRM/App.
3. `list_tags()` — Lista los módulos/tags de `swagger_es.yml` con conteos y rutas de ejemplo.
4. `search_endpoints({ query?, method?, tag?, limit? })` — Búsqueda ponderada (insensible a tildes, `limit` por defecto `10`) enriquecida con usos reales en CRM y App.
5. `describe_endpoint({ method, path, includeResponses?, includeAllUsages? })` — Devuelve parámetros y `requestBody` resueltos, resumen de respuestas (`includeResponses: true` para expandirlas) y top usos en CRM/App (`3` por defecto).
6. `call_endpoint({ method, path, pathParams?, query?, body?, headers?, confirmProductionWrite?, raw?, maxArrayItems? })` — Ejecuta la petición inyectando `Authorization: Bearer ...` y `LANG`, con auto-login y auto-refresh en `401`. Por defecto trunca arrays a `20` elementos añadiendo un marcador con los restantes, reemplaza GeoJSON (`"geo"`), base64/binarios (`"file"`), JSON stringified (`"json"`) y recorta strings >300 chars; pasa `raw: true` para recibir todo completo y formateado.
7. `rebuild_index()` — Regenera todos los índices desde `swagger_es.yml`, `database_schema.dbml`, `laborebox-crm/src` y `agrogenil-app/lib` y actualiza `.generated-index.json`.

### Esquema DBML y Base de Datos Local
8. `search_db_schema({ query?, limit? })` — Busca tablas, columnas, notas y enums en `database_schema.dbml`.
9. `describe_db_table({ table })` — Muestra columnas, claves foráneas, tablas que la referencian, índices y enums de una tabla.
10. `db_status()` — Comprueba si MySQL local está levantado y muestra estadísticas de `database_schema.dbml`.
11. `query_local_db({ sql, params?, maxRows?, allowWrite?, raw? })` — Ejecuta consultas SQL directas contra MySQL local (solo lectura por defecto, `maxRows` por defecto `30` informando `truncated` y `remaining`, máximo `500` o todas si `raw: true` sin `maxRows`). Compacta columnas JSON (`"json"`), GeoJSON (`"geo"`), blobs/base64 (`"file"`) y strings >300 chars salvo `raw: true`.

## Modos de ejecución

### 1. Modo `stdio` (recomendado para clientes MCP locales)

```json
{
  "mcpServers": {
    "laborebox": {
      "command": "node",
      "args": ["d:/program/node/laborebox-platform/laborebox-mcp/dist/index.js"]
    }
  }
}
```

### 2. Modo HTTP activo (`StreamableHTTP`)

```bash
npm run start:http
```

Escucha en `http://127.0.0.1:3333/mcp` (y `GET /health`).
