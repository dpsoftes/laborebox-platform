import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { AppConfig, loadConfig, normalizeEnvironment, normalizeRole } from '../src/config.js';
import { ContextIndexer } from '../src/context-indexer.js';
import { DbmlIndex } from '../src/dbml.js';
import { isReadOnlySql, LocalDbClient } from '../src/local-db.js';
import { extractPromptToolCalls, listOllamaModels, OllamaChatRunner } from '../src/ollama-chat.js';
import { OpenApiIndex } from '../src/openapi.js';
import { RouteCache } from '../src/route-cache.js';
import { sanitizeApiData, sanitizeDbRows } from '../src/sanitizer.js';
import { SessionManager } from '../src/session.js';
import { VectorIndex } from '../src/vector-index.js';

function createTempConfig(overrides: Partial<AppConfig> = {}): {
  config: AppConfig;
  cleanup: () => void;
} {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'laborebox-mcp-test-'));
  const base = loadConfig({
    SWAGGER_PATH: path.resolve('..', 'documentation', 'contratos', 'swagger_es.yml'),
    DEFAULT_ENV: 'local',
    DEFAULT_ROLE: 'root',
    DEFAULT_LANG: 'es',
    ALLOW_WRITE_ON_PRODUCTION: 'false',
    ENV_LOCAL_URL: 'http://localhost',
    ENV_PRODUCTION_URL: 'https://api.laborebox.bluumi.net',
    ROLE_ROOT_EMAIL: 'admin@laborebox.com',
    ROLE_ROOT_PASSWORD: 'password',
    ROLE_MANAGER_EMAIL: 'yo@mail.com',
    ROLE_MANAGER_PASSWORD: '123456789',
    ROLE_OPERARIO_EMAIL: 'yo@mail.com',
    ROLE_OPERARIO_PASSWORD: '123456789',
  });

  const config: AppConfig = {
    ...base,
    sessionStatePath: path.join(tempDir, '.session-state.json'),
    generatedIndexPath: path.join(tempDir, '.generated-index.json'),
    generatedVectorsPath: path.join(tempDir, '.generated-vectors.json'),
    routeCachePath: path.join(tempDir, '.generated-route-cache.json'),
    ...overrides,
  };

  return {
    config,
    cleanup: () => fs.rmSync(tempDir, { recursive: true, force: true }),
  };
}

test('OpenApiIndex loads swagger_es.yml with >= 140 paths and >= 200 operations', () => {
  const { config, cleanup } = createTempConfig();
  try {
    const openApi = new OpenApiIndex(config.swaggerPath);
    const stats = openApi.getStats();
    assert.ok(stats.pathCount >= 140, `Expected >= 140 paths, got ${stats.pathCount}`);
    assert.ok(stats.operationCount >= 200, `Expected >= 200 ops, got ${stats.operationCount}`);
  } finally {
    cleanup();
  }
});

test('searchEndpoints finds login and farms endpoints', () => {
  const { config, cleanup } = createTempConfig();
  try {
    const openApi = new OpenApiIndex(config.swaggerPath);
    const loginMatches = openApi.searchEndpoints({ query: 'login' });
    assert.ok(
      loginMatches.some((ep) => ep.method === 'POST' && ep.path === '/api/auth/login'),
      'Expected POST /api/auth/login in search results',
    );

    const farmMatches = openApi.searchEndpoints({ query: 'farms' });
    assert.ok(farmMatches.length > 0, 'Expected farm endpoints in search results');
  } finally {
    cleanup();
  }
});

test('describeEndpoint resolves LoginRequest $ref with email and password required', () => {
  const { config, cleanup } = createTempConfig();
  try {
    const openApi = new OpenApiIndex(config.swaggerPath);
    const desc = openApi.describeEndpoint('POST', '/api/auth/login');
    assert.equal(desc.requiresAuth, false);

    const body = desc.requestBody as {
      required?: boolean;
      content?: {
        'application/json'?: {
          schema?: {
            required?: string[];
            properties?: Record<string, unknown>;
          };
        };
      };
    };

    const schema = body?.content?.['application/json']?.schema;
    assert.ok(schema, 'Expected resolved application/json schema');
    assert.deepEqual(schema.required, ['email', 'password']);
    assert.ok(schema.properties?.email);
    assert.ok(schema.properties?.password);
  } finally {
    cleanup();
  }
});

test('describeEndpoint resolves complex POST creation endpoints without crashing on circular refs', () => {
  const { config, cleanup } = createTempConfig();
  try {
    const openApi = new OpenApiIndex(config.swaggerPath);
    const postEndpoints = openApi.searchEndpoints({ method: 'POST', limit: 20 });
    assert.ok(postEndpoints.length > 0);

    for (const ep of postEndpoints) {
      const desc = openApi.describeEndpoint(ep.method, ep.path);
      assert.equal(desc.method, 'POST');
      assert.equal(desc.path, ep.path);
    }
  } finally {
    cleanup();
  }
});

test('SessionManager blocks POST on production when allowWriteOnProduction is false', async () => {
  const { config, cleanup } = createTempConfig({ allowWriteOnProduction: false });
  try {
    const session = new SessionManager(config, async () => {
      throw new Error('fetch should not be called');
    });

    // Switch internal env to production via persisted state file
    fs.writeFileSync(
      config.sessionStatePath,
      JSON.stringify({
        env: 'production',
        role: 'root',
        lang: 'es',
        accessToken: 'fake-token',
        refreshToken: null,
        user: null,
        updatedAt: new Date().toISOString(),
      }),
      'utf8',
    );

    const prodSession = new SessionManager(config, async () => {
      throw new Error('fetch should not be called');
    });

    await assert.rejects(
      () =>
        prodSession.callEndpoint({
          method: 'POST',
          path: '/api/farms',
          body: { name: 'Finca Test' },
        }),
      /Bloqueado por seguridad/,
    );
    void session;
  } finally {
    cleanup();
  }
});

test('Role and environment normalization + session login persistence and 401 refresh', async () => {
  assert.equal(normalizeRole('encargado'), 'manager');
  assert.equal(normalizeRole('MANAGER'), 'manager');
  assert.equal(normalizeRole('operario'), 'operario');
  assert.equal(normalizeRole('root'), 'root');
  assert.equal(normalizeEnvironment('producción'), 'production');
  assert.equal(normalizeEnvironment('local'), 'local');

  const { config, cleanup } = createTempConfig();
  try {
    const calls: Array<{ url: string; headers: Record<string, string> }> = [];
    let farmsCallCount = 0;

    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      const headers = (init?.headers ?? {}) as Record<string, string>;
      calls.push({ url, headers });

      if (url.endsWith('/api/auth/login')) {
        return new Response(
          JSON.stringify({
            error: false,
            message: 'OK',
            data: {
              access_token: 'token-initial-1234567890',
              refresh_token: 'refresh-123',
              user: { id: 1, email: 'yo@mail.com' },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.endsWith('/api/auth/refresh-token')) {
        return new Response(
          JSON.stringify({
            error: false,
            message: 'Refreshed',
            data: {
              access_token: 'token-refreshed-9876543210',
              refresh_token: 'refresh-456',
              user: { id: 1, email: 'yo@mail.com' },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      farmsCallCount += 1;
      if (farmsCallCount === 1) {
        return new Response(JSON.stringify({ error: true, message: 'Expired' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ error: false, data: [{ id: 10, name: 'Finca 1' }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    const session = new SessionManager(config, mockFetch);
    await session.setContext({ env: 'local', role: 'encargado' });

    const persisted = JSON.parse(fs.readFileSync(config.sessionStatePath, 'utf8')) as {
      env: string;
      role: string;
      lang: string;
      accessToken: string;
    };
    assert.equal(persisted.env, 'local');
    assert.equal(persisted.role, 'manager');
    assert.equal(persisted.lang, 'es');
    assert.equal(persisted.accessToken, 'token-initial-1234567890');

    const res = await session.callEndpoint({ method: 'GET', path: '/api/farms' });
    assert.equal(res.status, 200);
    assert.equal(res.retriedAfterRefresh, true);
    assert.equal(calls.at(-1)?.headers.LANG, 'es');
    assert.equal(calls.at(-1)?.headers.Authorization, 'Bearer token-refreshed-9876543210');
  } finally {
    cleanup();
  }
});

test('DbmlIndex parses database_schema.dbml tables, FKs, and enums', () => {
  const { config, cleanup } = createTempConfig();
  try {
    const dbml = new DbmlIndex(config.dbmlPath);
    const stats = dbml.getStats();
    assert.ok(stats.tableCount >= 20, `Expected >= 20 tables, got ${stats.tableCount}`);
    assert.ok(stats.enumCount >= 10, `Expected >= 10 enums, got ${stats.enumCount}`);

    const usersDesc = dbml.describeTable('users');
    const roleCol = usersDesc.table.columns.find((c) => c.name === 'role_id');
    assert.equal(roleCol?.ref, 'roles.id');
    assert.ok(usersDesc.enumsUsed.Environment, 'Expected Environment enum attached to users table');

    const matches = dbml.searchSchema({ query: 'RoleType' });
    assert.ok(
      matches.some((m) => m.kind === 'enum' && m.name === 'RoleType'),
      'Expected RoleType enum in searchSchema results',
    );
  } finally {
    cleanup();
  }
});

test('ContextIndexer.rebuild scans CRM and App, matches endpoints, and persists .generated-index.json', () => {
  const { config, cleanup } = createTempConfig();
  try {
    const openApi = new OpenApiIndex(config.swaggerPath);
    const indexer = new ContextIndexer(
      config.crmSrcPath,
      config.appSrcPath,
      config.generatedIndexPath,
      openApi.getAllPaths(),
    );

    const stats = indexer.getStats();
    assert.ok(stats.crmFilesScanned > 0, 'Expected CRM files scanned > 0');
    assert.ok(stats.appFilesScanned > 0, 'Expected App files scanned > 0');
    assert.ok(stats.matchedEndpoints > 0, 'Expected matched endpoints > 0');
    assert.ok(fs.existsSync(config.generatedIndexPath), 'Expected .generated-index.json persisted');

    const loginCtx = indexer.getContextForPath('/api/auth/login');
    assert.ok(loginCtx, 'Expected context for /api/auth/login');
    assert.ok(loginCtx.crm.length + loginCtx.app.length > 0, 'Expected CRM/App usages for login');

    const tags = openApi.listTags();
    assert.ok(tags.length > 5, 'Expected multiple OpenAPI tags');

    const accentMatches = openApi.searchEndpoints({ query: 'autenticación' }, indexer);
    assert.ok(accentMatches.length > 0, 'Expected accent-insensitive search results');
  } finally {
    cleanup();
  }
});

test('LocalDbClient blocks non-local hosts and write queries by default', async () => {
  assert.equal(isReadOnlySql('SELECT * FROM users'), true);
  assert.equal(isReadOnlySql('-- comment\nSHOW TABLES;'), true);
  assert.equal(isReadOnlySql('SELECT 1; DELETE FROM users'), false);
  assert.equal(isReadOnlySql('DELETE FROM users WHERE id = 1'), false);

  const remoteDb = new LocalDbClient({
    host: '10.0.0.5',
    port: 3306,
    database: 'laborebox_db',
    user: 'user',
    password: 'password',
    allowWrite: false,
  });

  await assert.rejects(
    () => remoteDb.query({ sql: 'SELECT 1' }),
    /Bloqueado por seguridad: LOCAL_DB_HOST/,
  );

  const localDb = new LocalDbClient({
    host: '127.0.0.1',
    port: 3306,
    database: 'laborebox_db',
    user: 'user',
    password: 'password',
    allowWrite: false,
  });

  await assert.rejects(
    () => localDb.query({ sql: 'UPDATE users SET is_active = 0' }),
    /Bloqueado por seguridad: solo se permiten consultas de lectura/,
  );
});

test('Sanitizer compacts GeoJSON, files/base64, DB JSON, and giant strings without dropping array items', () => {
  const geoFeature = {
    type: 'Feature',
    geometry: { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] },
    properties: { name: 'Parcela 1' },
  };
  const base64DataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk';
  const giantText = 'A'.repeat(450);

  const apiResult = sanitizeApiData({
    items: [
      { id: 1, boundary: geoFeature, photo: base64DataUrl, notes: giantText, meta: '{"k":1}' },
      { id: 2, boundary: JSON.stringify(geoFeature), attachment: Buffer.from('pdf-bytes') },
    ],
  }) as { items: Array<Record<string, unknown>> };

  assert.equal(apiResult.items.length, 2);
  assert.equal(apiResult.items[0].boundary, 'geo');
  assert.equal(apiResult.items[0].photo, 'file');
  assert.equal(apiResult.items[0].meta, 'json');
  assert.ok(String(apiResult.items[0].notes).endsWith('...[truncated 450 chars]'));
  assert.equal(apiResult.items[1].boundary, 'geo');
  assert.equal(apiResult.items[1].attachment, 'file');

  const dbResult = sanitizeDbRows([
    { id: 1, payload: { a: 1, b: 2 }, geometry: geoFeature, blob_col: Buffer.from('abc'), desc: giantText },
    { id: 2, payload: '[1,2,3]', geometry: null, blob_col: null, desc: 'short' },
  ]) as Array<Record<string, unknown>>;

  assert.equal(dbResult.length, 2);
  assert.equal(dbResult[0].payload, 'json');
  assert.equal(dbResult[0].geometry, 'geo');
  assert.equal(dbResult[0].blob_col, 'file');
  assert.ok(String(dbResult[0].desc).endsWith('...[truncated 450 chars]'));
  assert.equal(dbResult[1].payload, 'json');
  assert.equal(dbResult[1].desc, 'short');
});

test('sanitizeApiData truncates arrays > maxArrayItems with remaining marker', () => {
  const items = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 }));
  const res = sanitizeApiData({ data: items }) as { data: Array<Record<string, unknown>> };
  assert.equal(res.data.length, 21);
  assert.deepEqual(res.data[20], {
    _truncated: true,
    shown: 20,
    total: 25,
    remaining: 5,
    message: 'Hay 5 elementos más. Pasa raw: true o aumenta maxArrayItems para verlos.',
  });

  const custom = sanitizeApiData({ data: items }, { maxArrayItems: 5 }) as {
    data: Array<Record<string, unknown>>;
  };
  assert.equal(custom.data.length, 6);
  assert.equal(custom.data[5].remaining, 20);
});

test('describeEndpoint defaults to compact responses unless includeResponses is true', () => {
  const { config, cleanup } = createTempConfig();
  try {
    const openApi = new OpenApiIndex(config.swaggerPath);
    const compact = openApi.describeEndpoint('POST', '/api/auth/login');
    assert.equal(typeof compact.responses['200'], 'string');

    const full = openApi.describeEndpoint('POST', '/api/auth/login', undefined, {
      includeResponses: true,
    });
    assert.equal(typeof full.responses['200'], 'object');
  } finally {
    cleanup();
  }
});

test('OpenApiIndex and DbmlIndex reloadIfChanged detect file mtime updates', () => {
  const { config, cleanup } = createTempConfig();
  try {
    const tempDir = path.dirname(config.sessionStatePath);
    const tempSwagger = path.join(tempDir, 'swagger.yml');
    const tempDbml = path.join(tempDir, 'schema.dbml');
    fs.copyFileSync(config.swaggerPath, tempSwagger);
    fs.copyFileSync(config.dbmlPath, tempDbml);

    const openApi = new OpenApiIndex(tempSwagger);
    const dbml = new DbmlIndex(tempDbml);

    assert.equal(openApi.reloadIfChanged(), false);
    assert.equal(dbml.reloadIfChanged(), false);

    const future = new Date(Date.now() + 5000);
    fs.utimesSync(tempSwagger, future, future);
    fs.utimesSync(tempDbml, future, future);

    assert.equal(openApi.reloadIfChanged(), true);
    assert.equal(dbml.reloadIfChanged(), true);
    assert.equal(openApi.reloadIfChanged(), false);
    assert.equal(dbml.reloadIfChanged(), false);
  } finally {
    cleanup();
  }
});

test('listOllamaModels and OllamaChatRunner execute tool calling loop', async () => {
  const { config, cleanup } = createTempConfig();
  try {
    const openApi = new OpenApiIndex(config.swaggerPath);
    const dbml = new DbmlIndex(config.dbmlPath);
    const indexer = new ContextIndexer(
      config.crmSrcPath,
      config.appSrcPath,
      config.generatedIndexPath,
      openApi.getAllPaths(),
    );
    const session = new SessionManager(config, async () => {
      return new Response(
        JSON.stringify({
          error: false,
          data: { access_token: 'tok-1234567890123456', user: { id: 1 } },
        }),
        { status: 200 },
      );
    });
    const localDb = new LocalDbClient(config.localDb);

    let chatTurn = 0;
    const mockOllamaFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith('/api/tags')) {
        return new Response(
          JSON.stringify({ models: [{ name: 'local:qwen2.5-vl-7b-abliterated', size: 123 }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      chatTurn += 1;
      if (chatTurn === 1) {
        return new Response(
          JSON.stringify({
            message: {
              role: 'assistant',
              content: '',
              tool_calls: [{ function: { name: 'get_context', arguments: {} } }],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response(
        JSON.stringify({
          message: {
            role: 'assistant',
            content: 'Contexto verificado correctamente.',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    };

    const models = await listOllamaModels(config.aiStudioUrl, mockOllamaFetch);
    assert.equal(models.length, 1);
    assert.equal(models[0].name, 'local:qwen2.5-vl-7b-abliterated');

    const vecIdx = new VectorIndex(config.generatedVectorsPath, config.embeddingModel);
    const runner = new OllamaChatRunner(
      config,
      openApi,
      dbml,
      indexer,
      vecIdx,
      new RouteCache(config.routeCachePath, vecIdx),
      session,
      localDb,
      mockOllamaFetch,
    );
    const result = await runner.chat({
      model: 'local:qwen2.5-vl-7b-abliterated',
      message: '¿Cuál es el contexto actual?',
      env: 'local',
      role: 'root',
    });

    assert.equal(result.reply, 'Contexto verificado correctamente.');
    assert.equal(result.toolCalls.length, 1);
    assert.equal(result.toolCalls[0].tool, 'get_context');
    assert.equal(result.toolCalls[0].isError, false);
  } finally {
    cleanup();
  }
});

test('OllamaChatRunner supports prompt-based tool_call fallback for proxied models', async () => {
  const parsed = extractPromptToolCalls(
    '```tool_call\n{"tool": "list_tags", "args": {}}\n```',
  );
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].tool, 'list_tags');

  const { config, cleanup } = createTempConfig();
  try {
    const openApi = new OpenApiIndex(config.swaggerPath);
    const dbml = new DbmlIndex(config.dbmlPath);
    const indexer = new ContextIndexer(
      config.crmSrcPath,
      config.appSrcPath,
      config.generatedIndexPath,
      openApi.getAllPaths(),
    );
    const session = new SessionManager(config, async () => {
      return new Response(
        JSON.stringify({
          error: false,
          data: { access_token: 'tok-1234567890123456', user: { id: 1 } },
        }),
        { status: 200 },
      );
    });
    const localDb = new LocalDbClient(config.localDb);

    let turn = 0;
    const mockFetch: typeof fetch = async () => {
      turn += 1;
      if (turn === 1) {
        return new Response(
          JSON.stringify({
            message: {
              role: 'assistant',
              content: '```tool_call\n{"tool": "list_tags", "args": {}}\n```',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          message: {
            role: 'assistant',
            content: 'Tags listados correctamente.',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    };

    const vecIdx = new VectorIndex(config.generatedVectorsPath, config.embeddingModel);
    const runner = new OllamaChatRunner(
      config,
      openApi,
      dbml,
      indexer,
      vecIdx,
      new RouteCache(config.routeCachePath, vecIdx),
      session,
      localDb,
      mockFetch,
    );
    const result = await runner.chat({
      model: 'opencode:opencode/deepseek-v4.1-flash',
      message: 'Lista los tags',
    });

    assert.equal(result.reply, 'Tags listados correctamente.');
    assert.equal(result.toolCalls.length, 1);
    assert.equal(result.toolCalls[0].tool, 'list_tags');
    assert.equal(result.toolCalls[0].isError, false);
  } finally {
    cleanup();
  }
});

test('VectorIndex rebuilds, persists, and powers hybridSearchEndpoints', async () => {
  const { config, cleanup } = createTempConfig();
  try {
    const openApi = new OpenApiIndex(config.swaggerPath);
    const indexer = new ContextIndexer(
      config.crmSrcPath,
      config.appSrcPath,
      config.generatedIndexPath,
      openApi.getAllPaths(),
    );

    const mockEmbed = async (texts: string[]): Promise<number[][]> =>
      texts.map((t) => {
        const lower = t.toLowerCase();
        if (lower.includes('projects') || lower.includes('proyectos')) return [1, 0, 0];
        if (lower.includes('farms') || lower.includes('fincas')) return [0, 1, 0];
        return [0, 0, 1];
      });

    const vectorIndex = new VectorIndex(
      config.generatedVectorsPath,
      'mock-model',
      mockEmbed,
    );
    const stats = await vectorIndex.rebuild(openApi.getAllOperations(), indexer);
    assert.equal(stats.ready, true);
    assert.equal(stats.vectorCount, openApi.getAllOperations().length);
    assert.ok(fs.existsSync(config.generatedVectorsPath));

    const reloaded = new VectorIndex(config.generatedVectorsPath, 'mock-model', mockEmbed);
    assert.equal(reloaded.isReady(), true);

    const matches = await openApi.hybridSearchEndpoints(
      { query: 'proyectos', limit: 5 },
      indexer,
      reloaded,
    );
    assert.ok(matches.length > 0);
    assert.ok(matches.some((m) => m.path.includes('projects')));
    assert.ok(typeof matches[0].semanticScore === 'number');
  } finally {
    cleanup();
  }
});

test('RouteCache learns successful endpoints, hits on similar queries, and clears cleanly', async () => {
  const { config, cleanup } = createTempConfig();
  try {
    const mockEmbed = async (texts: string[]): Promise<number[][]> =>
      texts.map((t) => {
        const lower = t.toLowerCase();
        if (lower.includes('proyecto')) return [0.99, 0.1, 0];
        return [0, 1, 0];
      });

    const vecIdx = new VectorIndex(config.generatedVectorsPath, 'mock-model', mockEmbed);
    const cache = new RouteCache(config.routeCachePath, vecIdx);

    assert.equal(await cache.lookup('Lista los proyectos'), null);
    await cache.recordSuccess('Lista los proyectos disponibles', [
      { method: 'GET', path: '/api/projects/simple-list' },
    ]);
    assert.equal(cache.getStats().count, 1);

    const hit = await cache.lookup('Qué proyectos existen');
    assert.ok(hit, 'Expected semantic cache hit for similar query');
    assert.equal(hit.entry.endpoints[0].path, '/api/projects/simple-list');

    const cleared = cache.clear();
    assert.equal(cleared.cleared, 1);
    assert.equal(cache.getStats().count, 0);
  } finally {
    cleanup();
  }
});
