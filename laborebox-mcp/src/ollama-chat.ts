import { AppConfig } from './config.js';
import { ContextIndexer } from './context-indexer.js';
import { DbmlIndex } from './dbml.js';
import { LocalDbClient } from './local-db.js';
import { HttpMethod, OpenApiIndex } from './openapi.js';
import { CachedEndpointRef, RouteCache } from './route-cache.js';
import { SessionManager } from './session.js';
import { VectorIndex } from './vector-index.js';

export interface OllamaModelInfo {
  name: string;
  size: number;
  modified_at?: string;
}

export interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface ToolCallTrace {
  tool: string;
  args: Record<string, unknown>;
  result: string;
  isError: boolean;
  durationMs: number;
}

export interface ChatRequestInput {
  model: string;
  message: string;
  history?: ChatHistoryItem[];
  env?: string;
  role?: string;
  lang?: string;
  useCache?: boolean;
  maxRounds?: number;
}

export interface ChatResponseOutput {
  model: string;
  reply: string;
  toolCalls: ToolCallTrace[];
  session: Record<string, unknown>;
  cacheHit: { query: string; similarity: number; endpoints: CachedEndpointRef[] } | null;
  cacheCount: number;
}

const SYSTEM_PROMPT = `Eres el asistente técnico de LaboreBox conectado al orquestador local de LaboreBox MCP.
IMPORTANTE: Tus herramientas NO dependen de config/mcp-servers.json ni de clientes externos; el propio orquestador que te llama ejecuta tus peticiones directamente contra LaboreBox MCP y te devuelve el resultado. NUNCA digas que el MCP no está conectado o que faltan herramientas.

Herramientas disponibles:
1. get_context() — entorno activo, rol, LANG, token y estadísticas.
2. set_context({ env?, role?, lang? }) — cambia entorno ("local"|"production") o rol ("root"|"manager"|"operario").
3. list_tags() — módulos/tags de swagger_es.yml.
4. search_endpoints({ query?, method?, tag?, limit? }) — busca endpoints en swagger_es.yml.
5. describe_endpoint({ method, path, includeResponses?, includeAllUsages? }) — esquema resuelto de parámetros y requestBody.
6. call_endpoint({ method, path, pathParams?, query?, body?, confirmProductionWrite?, raw?, maxArrayItems? }) — ejecuta petición HTTP real.
7. rebuild_index() — regenera índices desde swagger, DBML, CRM y App.
8. search_db_schema({ query?, limit? }) — busca tablas, columnas y enums en database_schema.dbml.
9. describe_db_table({ table }) — columnas, FKs, índices y enums de una tabla.
10. db_status() — estado de MySQL local y DBML.
11. query_local_db({ sql, params?, maxRows?, allowWrite?, raw? }) — consulta SQL en MySQL local.

Cómo invocar herramientas:
- Si tienes function/tool calling nativo disponible, úsalo.
- Si NO tienes tool calling nativo, responde ÚNICAMENTE con uno o más bloques \`\`\`tool_call en JSON válido, por ejemplo:
\`\`\`tool_call
{"tool": "search_endpoints", "args": {"query": "projects", "method": "GET"}}
\`\`\`
Reglas:
- NUNCA inventes rutas que no estén en el bloque "Candidatos semánticos" o devueltas por search_endpoints.
- Si el candidato exacto ya está claro (ej. GET /api/projects/simple-list), llámalo directamente con call_endpoint sin rondas extra de búsqueda.
- Si necesitas parámetros o cuerpo JSON, llama primero a describe_endpoint.
- Responde siempre en español claro y conciso. No inventes datos.`;

const OLLAMA_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'get_context',
      description:
        'Devuelve el entorno activo, rol, idioma LANG, estado del token JWT y estadísticas del OpenAPI/DBML.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_context',
      description:
        'Cambia entorno (local | production), rol (root | manager | operario) o idioma LANG y autentica en /api/auth/login.',
      parameters: {
        type: 'object',
        properties: {
          env: { type: 'string', description: 'local o production' },
          role: { type: 'string', description: 'root, manager (encargado) u operario' },
          lang: { type: 'string', description: 'Idioma LANG, ej. es' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_tags',
      description: 'Lista los módulos/tags de swagger_es.yml con conteos y rutas de ejemplo.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_endpoints',
      description: 'Busca endpoints en swagger_es.yml por palabra clave, método o tag.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          method: { type: 'string', enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] },
          tag: { type: 'string' },
          limit: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'describe_endpoint',
      description: 'Devuelve parámetros y requestBody resueltos de un endpoint.',
      parameters: {
        type: 'object',
        required: ['method', 'path'],
        properties: {
          method: { type: 'string', enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] },
          path: { type: 'string' },
          includeResponses: { type: 'boolean' },
          includeAllUsages: { type: 'boolean' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'call_endpoint',
      description: 'Ejecuta una petición HTTP al backend activo con el Bearer token y LANG.',
      parameters: {
        type: 'object',
        required: ['method', 'path'],
        properties: {
          method: { type: 'string', enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] },
          path: { type: 'string' },
          pathParams: { type: 'object' },
          query: { type: 'object' },
          body: {},
          confirmProductionWrite: { type: 'boolean' },
          raw: { type: 'boolean' },
          maxArrayItems: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'rebuild_index',
      description: 'Regenera los índices de swagger_es.yml, database_schema.dbml, CRM y App.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_db_schema',
      description: 'Busca tablas, columnas y enums en database_schema.dbml.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          limit: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'describe_db_table',
      description: 'Devuelve columnas, FKs, índices y enums de una tabla en database_schema.dbml.',
      parameters: {
        type: 'object',
        required: ['table'],
        properties: {
          table: { type: 'string' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'db_status',
      description: 'Comprueba si MySQL local está levantado y devuelve estadísticas del DBML.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'query_local_db',
      description: 'Ejecuta una consulta SQL de solo lectura en MySQL local.',
      parameters: {
        type: 'object',
        required: ['sql'],
        properties: {
          sql: { type: 'string' },
          params: { type: 'array' },
          maxRows: { type: 'number' },
          allowWrite: { type: 'boolean' },
          raw: { type: 'boolean' },
        },
      },
    },
  },
];

export async function listOllamaModels(
  aiStudioUrl: string,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<OllamaModelInfo[]> {
  const res = await fetchImpl(`${aiStudioUrl}/api/tags`);
  if (!res.ok) {
    throw new Error(`ai-studio /api/tags respondió HTTP ${res.status}`);
  }
  const data = (await res.json()) as { models?: OllamaModelInfo[] };
  return Array.isArray(data.models)
    ? data.models.map((m) => ({
        name: m.name,
        size: m.size ?? 0,
        modified_at: m.modified_at,
      }))
    : [];
}

function parseToolArgs(rawArgs: unknown): Record<string, unknown> {
  if (!rawArgs) return {};
  if (typeof rawArgs === 'string') {
    try {
      const parsed = JSON.parse(rawArgs);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (typeof rawArgs === 'object' && !Array.isArray(rawArgs)) {
    return rawArgs as Record<string, unknown>;
  }
  return {};
}

export function extractPromptToolCalls(
  content: string,
): Array<{ tool: string; args: Record<string, unknown> }> {
  const results: Array<{ tool: string; args: Record<string, unknown> }> = [];
  const regex = /```(?:tool_call|json)\s*([\s\S]*?)```/gi;
  for (const match of content.matchAll(regex)) {
    const rawBlock = match[1]?.trim();
    if (!rawBlock) continue;
    try {
      const parsed = JSON.parse(rawBlock) as { tool?: unknown; args?: unknown };
      if (parsed && typeof parsed.tool === 'string' && parsed.tool.trim()) {
        results.push({
          tool: parsed.tool.trim(),
          args: parseToolArgs(parsed.args),
        });
      }
    } catch {
      // Ignorar bloques JSON no válidos o que no sean tool_call
    }
  }
  return results;
}

export class OllamaChatRunner {
  private readonly fetchImpl: typeof fetch;

  constructor(
    private readonly config: AppConfig,
    private readonly openApi: OpenApiIndex,
    private readonly dbml: DbmlIndex,
    private readonly contextIndex: ContextIndexer,
    private readonly vectorIndex: VectorIndex,
    private readonly routeCache: RouteCache,
    private readonly session: SessionManager,
    private readonly localDb: LocalDbClient,
    fetchImpl: typeof fetch = globalThis.fetch,
  ) {
    this.fetchImpl = fetchImpl;
  }

  private syncIfContractsChanged(): void {
    if (this.openApi.reloadIfChanged()) {
      this.contextIndex.rebuild(this.openApi.getAllPaths());
    }
    this.dbml.reloadIfChanged();
  }

  private async executeTool(
    name: string,
    args: Record<string, unknown>,
  ): Promise<{ output: string; isError: boolean }> {
    try {
      let result: unknown;
      switch (name) {
        case 'get_context':
          this.syncIfContractsChanged();
          result = {
            session: this.session.getContextSummary(),
            spec: this.openApi.getStats(),
            dbml: this.dbml.getStats(),
            contextIndex: this.contextIndex.getStats(),
          };
          break;
        case 'set_context':
          result = await this.session.setContext({
            env: args.env ? String(args.env) : undefined,
            role: args.role ? String(args.role) : undefined,
            lang: args.lang ? String(args.lang) : undefined,
          });
          break;
        case 'list_tags':
          this.syncIfContractsChanged();
          result = this.openApi.listTags();
          break;
        case 'search_endpoints': {
          this.syncIfContractsChanged();
          const matches = await this.openApi.hybridSearchEndpoints(
            {
              query: args.query ? String(args.query) : undefined,
              method: args.method ? String(args.method) : undefined,
              tag: args.tag ? String(args.tag) : undefined,
              limit: typeof args.limit === 'number' ? args.limit : 10,
            },
            this.contextIndex,
            this.vectorIndex,
          );
          result = matches.map((m) => ({
            method: m.method,
            path: m.path,
            summary: m.summary,
            tags: m.tags,
            score: m.score,
            semanticScore: m.semanticScore,
          }));
          break;
        }
        case 'describe_endpoint':
          this.syncIfContractsChanged();
          result = this.openApi.describeEndpoint(
            String(args.method),
            String(args.path),
            this.contextIndex,
            {
              includeResponses: Boolean(args.includeResponses),
              includeAllUsages: Boolean(args.includeAllUsages),
            },
          );
          break;
        case 'call_endpoint':
          result = await this.session.callEndpoint({
            method: String(args.method).toUpperCase() as HttpMethod,
            path: String(args.path),
            pathParams: args.pathParams as Record<string, string | number> | undefined,
            query: args.query as Record<string, string | number | boolean | undefined> | undefined,
            body: args.body,
            confirmProductionWrite: Boolean(args.confirmProductionWrite),
            raw: Boolean(args.raw),
            maxArrayItems: typeof args.maxArrayItems === 'number' ? args.maxArrayItems : undefined,
          });
          break;
        case 'rebuild_index': {
          const spec = this.openApi.reload();
          const dbml = this.dbml.reload();
          const ctx = this.contextIndex.rebuild(this.openApi.getAllPaths());
          const vec = await this.vectorIndex.rebuild(
            this.openApi.getAllOperations(),
            this.contextIndex,
          );
          result = { spec, dbml, contextIndex: ctx.stats, vectorIndex: vec };
          break;
        }
        case 'search_db_schema':
          this.syncIfContractsChanged();
          result = this.dbml.searchSchema({
            query: args.query ? String(args.query) : undefined,
            limit: typeof args.limit === 'number' ? args.limit : undefined,
          });
          break;
        case 'describe_db_table':
          this.syncIfContractsChanged();
          result = this.dbml.describeTable(String(args.table));
          break;
        case 'db_status':
          this.syncIfContractsChanged();
          result = {
            localDb: await this.localDb.getStatus(),
            dbml: this.dbml.getStats(),
          };
          break;
        case 'query_local_db':
          result = await this.localDb.query({
            sql: String(args.sql),
            params: Array.isArray(args.params)
              ? (args.params as Array<string | number | boolean | null>)
              : undefined,
            maxRows: typeof args.maxRows === 'number' ? args.maxRows : undefined,
            allowWrite: Boolean(args.allowWrite),
            raw: Boolean(args.raw),
          });
          break;
        default:
          return { output: `Tool desconocida: ${name}`, isError: true };
      }

      return { output: JSON.stringify(result), isError: false };
    } catch (err) {
      return {
        output: err instanceof Error ? err.message : String(err),
        isError: true,
      };
    }
  }

  async chat(input: ChatRequestInput): Promise<ChatResponseOutput> {
    if (!input.model?.trim()) {
      throw new Error('Falta el campo "model".');
    }
    if (!input.message?.trim()) {
      throw new Error('Falta el campo "message".');
    }

    const current = this.session.getContextSummary();
    const needsSync =
      (input.env && input.env !== current.env) ||
      (input.role && input.role !== current.role) ||
      !current.authenticated;

    if (needsSync && (input.env || input.role)) {
      try {
        await this.session.setContext({
          env: input.env,
          role: input.role,
          lang: input.lang,
        });
      } catch {
        // Keep chat usable (e.g., local DB queries) even if API login fails.
      }
    }

    this.syncIfContractsChanged();

    const bypassByText = /\b(sin cach[eé]|ignora(r)? cach[eé]|no mires? la cach[eé])\b/i.test(
      input.message,
    );
    const effectiveUseCache = input.useCache !== false && !bypassByText;

    const toolCalls: ToolCallTrace[] = [];
    let cacheHitInfo: ChatResponseOutput['cacheHit'] = null;
    let cacheHint = '';
    let preExecutedHint = '';

    if (effectiveUseCache) {
      const hit = await this.routeCache.lookup(input.message);
      if (hit) {
        cacheHitInfo = {
          query: hit.entry.query,
          similarity: hit.similarity,
          endpoints: hit.entry.endpoints,
        };
        const epList = hit.entry.endpoints.map((e) => `${e.method} ${e.path}`).join(', ');
        cacheHint = `\n\n[CACHE HIT VERIFICADO] Pregunta previa similar ("${hit.entry.query}", similitud ${hit.similarity}): endpoint(s) recomendado(s): ${epList}.`;

        const singleEp = hit.entry.endpoints.length === 1 ? hit.entry.endpoints[0] : null;
        if (
          hit.similarity >= 0.88 &&
          singleEp &&
          singleEp.method.toUpperCase() === 'GET' &&
          !singleEp.path.includes('{')
        ) {
          const start = Date.now();
          const pre = await this.executeTool('call_endpoint', {
            method: 'GET',
            path: singleEp.path,
          });
          toolCalls.push({
            tool: 'call_endpoint',
            args: { method: 'GET', path: singleEp.path },
            result: pre.output,
            isError: pre.isError,
            durationMs: Date.now() - start,
          });
          if (!pre.isError) {
            preExecutedHint = `\n\nResultado ya ejecutado desde caché para GET ${singleEp.path}:\n${pre.output}\nResponde directamente al usuario en español usando estos datos.`;
          }
        }
      }
    }

    let ragHint = '';
    try {
      const candidates = await this.openApi.hybridSearchEndpoints(
        { query: input.message, limit: 8 },
        this.contextIndex,
        this.vectorIndex,
      );
      if (candidates.length > 0) {
        const lines = candidates.map(
          (c) => `- ${c.method} ${c.path} (${c.summary || c.tags.join(', ')})`,
        );
        ragHint = `\n\nCandidatos semánticos sugeridos para esta petición:\n${lines.join('\n')}`;
      }
    } catch {
      // Fallback gracefully if vector search fails
    }

    const messages: Array<Record<string, unknown>> = [
      { role: 'system', content: `${SYSTEM_PROMPT}${cacheHint}${ragHint}` },
      ...(input.history ?? []).slice(-12).map((h) => ({
        role: h.role,
        content: h.content,
      })),
      { role: 'user', content: `${input.message}${preExecutedHint}` },
    ];

    const maxRounds = Math.min(Math.max(input.maxRounds ?? 8, 1), 15);
    let finalReply = '';

    for (let round = 0; round < maxRounds; round += 1) {
      const response = await this.fetchImpl(`${this.config.aiStudioUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: input.model,
          messages,
          tools: OLLAMA_TOOLS,
          stream: false,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`ai-studio /api/chat error (${response.status}): ${errText}`);
      }

      const payload = (await response.json()) as {
        message?: {
          role?: string;
          content?: string;
          tool_calls?: Array<{
            function?: { name?: string; arguments?: unknown };
          }>;
        };
      };

      const assistantMsg = payload.message ?? {};
      const nativeCalls = assistantMsg.tool_calls ?? [];
      const contentText = String(assistantMsg.content ?? '');
      messages.push(assistantMsg as Record<string, unknown>);

      if (nativeCalls.length > 0) {
        for (const call of nativeCalls) {
          const toolName = String(call.function?.name ?? '');
          const toolArgs = parseToolArgs(call.function?.arguments);
          const start = Date.now();
          const { output, isError } = await this.executeTool(toolName, toolArgs);
          const durationMs = Date.now() - start;

          toolCalls.push({
            tool: toolName,
            args: toolArgs,
            result: output,
            isError,
            durationMs,
          });

          messages.push({
            role: 'tool',
            content: output,
          });
        }
        continue;
      }

      const promptCalls = extractPromptToolCalls(contentText);
      if (promptCalls.length > 0) {
        const resultLines: string[] = [];
        for (const call of promptCalls) {
          const start = Date.now();
          const { output, isError } = await this.executeTool(call.tool, call.args);
          const durationMs = Date.now() - start;

          toolCalls.push({
            tool: call.tool,
            args: call.args,
            result: output,
            isError,
            durationMs,
          });

          resultLines.push(`[${call.tool}] (${isError ? 'ERROR' : 'OK'}): ${output}`);
        }

        messages.push({
          role: 'user',
          content: `Resultado de herramientas MCP:\n${resultLines.join('\n')}\n\nContinúa con la siguiente herramienta si hace falta o responde ya al usuario en español.`,
        });
        continue;
      }

      finalReply = contentText.trim();
      break;
    }

    if (!finalReply) {
      finalReply =
        'Se alcanzó el límite de rondas de herramientas sin una respuesta final del modelo.';
    }

    const successfulEndpoints: CachedEndpointRef[] = [];
    const seenSig = new Set<string>();
    for (const tc of toolCalls) {
      if (tc.tool !== 'call_endpoint' || tc.isError) continue;
      const m = String(tc.args.method ?? '').toUpperCase();
      const p = String(tc.args.path ?? '');
      if (!m || !p) continue;
      try {
        const parsed = JSON.parse(tc.result) as { ok?: boolean };
        if (parsed?.ok !== true) continue;
      } catch {
        continue;
      }
      const sig = `${m} ${p}`;
      if (!seenSig.has(sig)) {
        seenSig.add(sig);
        successfulEndpoints.push({ method: m, path: p });
      }
    }

    if (successfulEndpoints.length > 0) {
      await this.routeCache.recordSuccess(input.message, successfulEndpoints);
    }

    return {
      model: input.model,
      reply: finalReply,
      toolCalls,
      session: this.session.getContextSummary(),
      cacheHit: cacheHitInfo,
      cacheCount: this.routeCache.getStats().count,
    };
  }
}
