import http from 'node:http';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { loadConfig } from './config.js';
import { ContextIndexer } from './context-indexer.js';
import { DbmlIndex } from './dbml.js';
import { LocalDbClient } from './local-db.js';
import { ChatRequestInput, listOllamaModels, OllamaChatRunner } from './ollama-chat.js';
import { OpenApiIndex } from './openapi.js';
import { RouteCache } from './route-cache.js';
import { createLaboreboxMcpServer } from './server.js';
import { SessionManager } from './session.js';
import { VectorIndex } from './vector-index.js';

async function startStdio(
  config: ReturnType<typeof loadConfig>,
  openApi: OpenApiIndex,
  dbml: DbmlIndex,
  contextIndex: ContextIndexer,
  vectorIndex: VectorIndex,
  routeCache: RouteCache,
  session: SessionManager,
  localDb: LocalDbClient,
): Promise<void> {
  const server = createLaboreboxMcpServer(
    config,
    openApi,
    dbml,
    contextIndex,
    vectorIndex,
    routeCache,
    session,
    localDb,
  );
  const transport = new StdioServerTransport();
  await server.connect(transport);
  const stats = openApi.getStats();
  const dbmlStats = dbml.getStats();
  const ctxStats = contextIndex.getStats();
  console.error(
    `[laborebox-mcp] stdio ready (${stats.pathCount} paths, ${stats.operationCount} ops, ${dbmlStats.tableCount} tables, ${ctxStats.matchedEndpoints} endpoints with CRM/App context)`,
  );
}

async function readJsonBody(req: http.IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

async function startHttp(
  config: ReturnType<typeof loadConfig>,
  openApi: OpenApiIndex,
  dbml: DbmlIndex,
  contextIndex: ContextIndexer,
  vectorIndex: VectorIndex,
  routeCache: RouteCache,
  session: SessionManager,
  localDb: LocalDbClient,
): Promise<void> {
  const chatRunner = new OllamaChatRunner(
    config,
    openApi,
    dbml,
    contextIndex,
    vectorIndex,
    routeCache,
    session,
    localDb,
  );

  const httpServer = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', config.corsOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept, LANG');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const reqUrl = new URL(req.url || '/', `http://${config.httpHost}:${config.httpPort}`);

    if (reqUrl.pathname === '/health' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          status: 'ok',
          llmUrl: config.aiStudioUrl,
          spec: openApi.getStats(),
          dbml: dbml.getStats(),
          contextIndex: contextIndex.getStats(),
          vectorIndex: vectorIndex.getStats(),
          routeCacheCount: routeCache.getStats().count,
          session: session.getContextSummary(),
        }),
      );
      return;
    }

    if (reqUrl.pathname === '/cache' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(routeCache.getStats()));
      return;
    }

    if (reqUrl.pathname === '/cache' && req.method === 'DELETE') {
      const result = routeCache.clear();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ...result, count: 0 }));
      return;
    }

    if (reqUrl.pathname === '/llm/models' && req.method === 'GET') {
      try {
        const models = await listOllamaModels(config.aiStudioUrl);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ llmUrl: config.aiStudioUrl, models }));
      } catch (err) {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            error: err instanceof Error ? err.message : String(err),
          }),
        );
      }
      return;
    }

    if (reqUrl.pathname === '/chat' && req.method === 'POST') {
      try {
        const body = (await readJsonBody(req)) as ChatRequestInput;
        const result = await chatRunner.chat(body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            error: err instanceof Error ? err.message : String(err),
          }),
        );
      }
      return;
    }

    if (reqUrl.pathname === '/mcp') {
      const server = createLaboreboxMcpServer(
        config,
        openApi,
        dbml,
        contextIndex,
        vectorIndex,
        routeCache,
        session,
        localDb,
      );
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
      });

      res.on('close', () => {
        void transport.close();
        void server.close();
      });

      try {
        await server.connect(transport);
        await transport.handleRequest(req, res);
      } catch (err) {
        console.error('[laborebox-mcp] HTTP /mcp error:', err);
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Internal MCP Server Error' }));
        }
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found. Use POST /mcp or GET /health.' }));
  });

  httpServer.listen(config.httpPort, config.httpHost, () => {
    const stats = openApi.getStats();
    const dbmlStats = dbml.getStats();
    console.error(
      `[laborebox-mcp] HTTP server listening on http://${config.httpHost}:${config.httpPort}/mcp (${stats.pathCount} paths, ${stats.operationCount} ops, ${dbmlStats.tableCount} tables)`,
    );
  });
}

async function main(): Promise<void> {
  const config = loadConfig();
  const openApi = new OpenApiIndex(config.swaggerPath);
  const dbml = new DbmlIndex(config.dbmlPath);
  const contextIndex = new ContextIndexer(
    config.crmSrcPath,
    config.appSrcPath,
    config.generatedIndexPath,
    openApi.getAllPaths(),
  );
  const vectorIndex = new VectorIndex(config.generatedVectorsPath, config.embeddingModel);
  const routeCache = new RouteCache(config.routeCachePath, vectorIndex);
  const session = new SessionManager(config);
  const localDb = new LocalDbClient(config.localDb);

  const useHttp =
    process.argv.includes('--http') ||
    (process.env.MCP_TRANSPORT || '').toLowerCase() === 'http';

  if (useHttp) {
    await startHttp(
      config,
      openApi,
      dbml,
      contextIndex,
      vectorIndex,
      routeCache,
      session,
      localDb,
    );
  } else {
    await startStdio(
      config,
      openApi,
      dbml,
      contextIndex,
      vectorIndex,
      routeCache,
      session,
      localDb,
    );
  }
}

main().catch((err) => {
  console.error('[laborebox-mcp] Fatal error:', err);
  process.exit(1);
});
