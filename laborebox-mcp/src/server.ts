import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { AppConfig } from './config.js';
import { ContextIndexer } from './context-indexer.js';
import { DbmlIndex } from './dbml.js';
import { LocalDbClient } from './local-db.js';
import { HttpMethod, OpenApiIndex } from './openapi.js';
import { RouteCache } from './route-cache.js';
import { SessionManager } from './session.js';
import { VectorIndex } from './vector-index.js';

function jsonContent(data: unknown, pretty = false) {
  return {
    content: [
      {
        type: 'text' as const,
        text: pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data),
      },
    ],
  };
}

function errorContent(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  return {
    isError: true,
    content: [
      {
        type: 'text' as const,
        text: message,
      },
    ],
  };
}

export function createLaboreboxMcpServer(
  config: AppConfig,
  openApi: OpenApiIndex,
  dbml: DbmlIndex,
  contextIndex: ContextIndexer,
  vectorIndex: VectorIndex,
  routeCache: RouteCache,
  session: SessionManager,
  localDb: LocalDbClient,
): McpServer {
  const server = new McpServer({
    name: 'laborebox-mcp',
    version: '1.2.0',
  });

  const runFullRebuild = async () => {
    const spec = openApi.reload();
    const dbmlStats = dbml.reload();
    const ctx = contextIndex.rebuild(openApi.getAllPaths());
    const vec = await vectorIndex.rebuild(openApi.getAllOperations(), contextIndex);
    return {
      message: 'Índices léxicos y vectoriales regenerados desde swagger_es.yml, database_schema.dbml, CRM y App.',
      spec,
      dbml: dbmlStats,
      contextIndex: ctx.stats,
      vectorIndex: vec,
    };
  };

  const syncIfContractsChanged = () => {
    if (openApi.reloadIfChanged()) {
      contextIndex.rebuild(openApi.getAllPaths());
    }
    dbml.reloadIfChanged();
  };

  server.registerTool(
    'set_context',
    {
      description:
        'Selecciona el entorno (local | production), el rol (root | manager | encargado | operario) y el idioma LANG (por defecto "es"), hace login en /api/auth/login y guarda la sesión por defecto.',
      inputSchema: {
        env: z
          .string()
          .optional()
          .describe(
            'Entorno destino: "local" (http://localhost) o "production" (https://api.laborebox.bluumi.net).',
          ),
        role: z
          .string()
          .optional()
          .describe('Rol: "root" (admin), "manager" (o "encargado") u "operario".'),
        lang: z
          .string()
          .optional()
          .describe(
            'Cabecera LANG por defecto (ej. "es", "en", "pt"). Si se omite, mantiene el actual ("es").',
          ),
      },
    },
    async ({ env, role, lang }) => {
      try {
        const result = await session.setContext({ env, role, lang });
        return jsonContent(result);
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'get_context',
    {
      description:
        'Devuelve el entorno activo, rol, idioma LANG, estado del token JWT, usuario autenticado y estadísticas de OpenAPI, DBML y contexto CRM/App.',
      inputSchema: {},
    },
    async () => {
      try {
        syncIfContractsChanged();
        return jsonContent({
          session: session.getContextSummary(),
          spec: openApi.getStats(),
          dbml: dbml.getStats(),
          contextIndex: contextIndex.getStats(),
          vectorIndex: vectorIndex.getStats(),
          routeCache: { count: routeCache.getStats().count },
          availableEnvironments: config.environments,
          availableRoles: Object.keys(config.roles),
        });
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'list_tags',
    {
      description:
        'Lista todos los módulos/tags de swagger_es.yml con número de endpoints y rutas de ejemplo.',
      inputSchema: {},
    },
    async () => {
      try {
        syncIfContractsChanged();
        const tags = openApi.listTags();
        return jsonContent({ count: tags.length, tags });
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'search_endpoints',
    {
      description:
        'Busca endpoints en swagger_es.yml con ranking ponderado (insensible a tildes) enriquecido con los usos reales en CRM y App móvil.',
      inputSchema: {
        query: z
          .string()
          .optional()
          .describe(
            'Palabras clave a buscar en ruta, summary, description, tags o archivos del CRM/App (ej. "farms", "parte trabajo", "cuadrilla").',
          ),
        method: z
          .enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])
          .optional()
          .describe('Filtrar por método HTTP.'),
        tag: z.string().optional().describe('Filtrar por tag de OpenAPI.'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .optional()
          .describe('Máximo de resultados a devolver (por defecto 10).'),
      },
    },
    async ({ query, method, tag, limit }) => {
      try {
        syncIfContractsChanged();
        const matches = await openApi.hybridSearchEndpoints(
          { query, method, tag, limit },
          contextIndex,
          vectorIndex,
        );
        return jsonContent({
          count: matches.length,
          endpoints: matches.map((m) => ({
            method: m.method,
            path: m.path,
            summary: m.summary,
            tags: m.tags,
            score: m.score,
            semanticScore: m.semanticScore,
            crmUsageCount: m.crmUsageCount,
            appUsageCount: m.appUsageCount,
            usedInFiles: m.usedInFiles,
          })),
        });
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'describe_endpoint',
    {
      description:
        'Devuelve el esquema resuelto ($ref expandidos) de parámetros y requestBody de un endpoint y los top usos reales en CRM/App. Por defecto resume las responses para ahorrar tokens.',
      inputSchema: {
        method: z
          .enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])
          .describe('Método HTTP del endpoint.'),
        path: z
          .string()
          .describe('Ruta exacta del OpenAPI, ej. "/api/farms" o "/api/farms/{id}".'),
        includeResponses: z
          .boolean()
          .optional()
          .describe('Si true, expande los schemas completos de todas las responses (por defecto false).'),
        includeAllUsages: z
          .boolean()
          .optional()
          .describe('Si true, devuelve hasta 10 usos en CRM y 10 en App (por defecto 3 de cada uno).'),
      },
    },
    async ({ method, path, includeResponses, includeAllUsages }) => {
      try {
        syncIfContractsChanged();
        const details = openApi.describeEndpoint(method, path, contextIndex, {
          includeResponses,
          includeAllUsages,
        });
        return jsonContent(details);
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'call_endpoint',
    {
      description:
        'Ejecuta una llamada HTTP real al backend activo usando automáticamente el Bearer token y LANG de la sesión actual (con auto-login y auto-refresh en 401).',
      inputSchema: {
        method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']).describe('Método HTTP.'),
        path: z.string().describe('Ruta del endpoint (ej. "/api/farms" o "/api/farms/{id}").'),
        pathParams: z
          .record(z.union([z.string(), z.number()]))
          .optional()
          .describe('Valores para sustituir placeholders {param} en la ruta.'),
        query: z
          .record(z.union([z.string(), z.number(), z.boolean()]))
          .optional()
          .describe('Query params opcionales.'),
        body: z.unknown().optional().describe('Cuerpo JSON para POST/PUT/PATCH.'),
        headers: z
          .record(z.string())
          .optional()
          .describe('Cabeceras HTTP adicionales opcionales.'),
        confirmProductionWrite: z
          .boolean()
          .optional()
          .describe(
            'Necesario en true si se ejecuta POST/PUT/PATCH/DELETE sobre "production" cuando ALLOW_WRITE_ON_PRODUCTION=false.',
          ),
        raw: z
          .boolean()
          .optional()
          .describe(
            'Si true, devuelve arrays completos y GeoJSON/base64/JSON/strings sin compactar ni truncar, formateados (por defecto false).',
          ),
        maxArrayItems: z
          .number()
          .int()
          .min(1)
          .max(500)
          .optional()
          .describe(
            'Máximo de elementos por array cuando raw=false (por defecto 20; si hay más, añade marcador con los restantes).',
          ),
      },
    },
    async ({
      method,
      path,
      pathParams,
      query,
      body,
      headers,
      confirmProductionWrite,
      raw,
      maxArrayItems,
    }) => {
      try {
        const result = await session.callEndpoint({
          method: method as HttpMethod,
          path,
          pathParams,
          query,
          body,
          headers,
          confirmProductionWrite,
          raw,
          maxArrayItems,
        });
        return jsonContent(result, Boolean(raw));
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'rebuild_index',
    {
      description:
        'Regenera todos los índices leyendo de nuevo swagger_es.yml, database_schema.dbml, laborebox-crm/src y agrogenil-app/lib y guarda .generated-index.json.',
      inputSchema: {},
    },
    async () => {
      try {
        return jsonContent(await runFullRebuild());
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'clear_route_cache',
    {
      description: 'Borra la caché semántica de preguntas y endpoints exitosos (.generated-route-cache.json).',
      inputSchema: {},
    },
    async () => {
      try {
        return jsonContent({
          message: 'Caché de rutas borrada.',
          ...routeCache.clear(),
        });
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'search_db_schema',
    {
      description:
        'Busca tablas, columnas, notas y enums en database_schema.dbml para construir consultas SQL precisas.',
      inputSchema: {
        query: z
          .string()
          .optional()
          .describe('Palabras clave (ej. "users", "cuadrilla", "task_logs", "RoleType").'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .optional()
          .describe('Máximo de resultados (por defecto 20).'),
      },
    },
    async ({ query, limit }) => {
      try {
        syncIfContractsChanged();
        const matches = dbml.searchSchema({ query, limit });
        return jsonContent({ count: matches.length, matches });
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'describe_db_table',
    {
      description:
        'Devuelve la definición completa de una tabla en database_schema.dbml: columnas, claves foráneas, tablas que la referencian, índices y enums usados.',
      inputSchema: {
        table: z.string().describe('Nombre exacto de la tabla en database_schema.dbml (ej. "users").'),
      },
    },
    async ({ table }) => {
      try {
        syncIfContractsChanged();
        return jsonContent(dbml.describeTable(table));
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'db_status',
    {
      description:
        'Comprueba si la base de datos MySQL local está levantada y devuelve estadísticas de database_schema.dbml.',
      inputSchema: {},
    },
    async () => {
      try {
        syncIfContractsChanged();
        const db = await localDb.getStatus();
        return jsonContent({
          localDb: db,
          dbml: dbml.getStats(),
        });
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  server.registerTool(
    'query_local_db',
    {
      description:
        'Ejecuta una consulta SQL directa contra la base de datos MySQL local (solo lectura por defecto: SELECT, SHOW, DESCRIBE, EXPLAIN, WITH).',
      inputSchema: {
        sql: z.string().describe('Sentencia SQL a ejecutar en la BD local.'),
        params: z
          .array(z.union([z.string(), z.number(), z.boolean(), z.null()]))
          .optional()
          .describe('Parámetros posicionales (?) opcionales.'),
        maxRows: z
          .number()
          .int()
          .min(1)
          .max(500)
          .optional()
          .describe('Máximo de filas a devolver (por defecto 30, máximo 500).'),
        allowWrite: z
          .boolean()
          .optional()
          .describe(
            'Necesario en true para sentencias de escritura si LOCAL_DB_ALLOW_WRITE=false.',
          ),
        raw: z
          .boolean()
          .optional()
          .describe(
            'Si true, devuelve todas las filas (salvo que indiques maxRows) y columnas JSON/GeoJSON/blobs/strings completos formateados (por defecto false: máximo 30 filas, informa remaining si hay más).',
          ),
      },
    },
    async ({ sql, params, maxRows, allowWrite, raw }) => {
      try {
        const result = await localDb.query({ sql, params, maxRows, allowWrite, raw });
        return jsonContent(result, Boolean(raw));
      } catch (err) {
        return errorContent(err);
      }
    },
  );

  return server;
}
