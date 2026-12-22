import fs from 'node:fs';
import yaml from 'js-yaml';
import { ContextIndexer, UsageEntry } from './context-indexer.js';
import { VectorIndex } from './vector-index.js';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const SUPPORTED_METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;

export interface IndexedEndpoint {
  method: HttpMethod;
  path: string;
  summary: string;
  description: string;
  operationId: string;
  tags: string[];
  hasSecurityOverride: boolean;
  security: unknown;
}

export interface SpecStats {
  title: string;
  version: string;
  pathCount: number;
  operationCount: number;
  swaggerPath: string;
}

export interface SearchEndpointsParams {
  query?: string;
  method?: string;
  tag?: string;
  limit?: number;
}

export interface EndpointDescription {
  method: HttpMethod;
  path: string;
  summary: string;
  description: string;
  operationId: string;
  tags: string[];
  requiresAuth: boolean;
  parameters: unknown[];
  requestBody: unknown;
  responses: Record<string, unknown>;
  usages?: {
    crm: UsageEntry[];
    app: UsageEntry[];
  } | null;
}

export interface SearchEndpointMatch extends IndexedEndpoint {
  score: number;
  semanticScore?: number;
  crmUsageCount: number;
  appUsageCount: number;
  usedInFiles: string[];
}

export class OpenApiIndex {
  private doc: Record<string, unknown> = {};
  private endpoints: IndexedEndpoint[] = [];
  private pathCount = 0;
  private lastMtimeMs = 0;

  constructor(private readonly swaggerPath: string) {
    this.reload();
  }

  reload(): SpecStats {
    const stat = fs.statSync(this.swaggerPath);
    const raw = fs.readFileSync(this.swaggerPath, 'utf8');
    const parsed = yaml.load(raw);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error(`No se pudo parsear el archivo OpenAPI: ${this.swaggerPath}`);
    }
    this.lastMtimeMs = stat.mtimeMs;
    this.doc = parsed as Record<string, unknown>;
    this.endpoints = [];

    const paths = (this.doc.paths as Record<string, unknown> | undefined) ?? {};
    const pathKeys = Object.keys(paths);
    this.pathCount = pathKeys.length;

    for (const apiPath of pathKeys) {
      const pathItem = paths[apiPath] as Record<string, unknown> | undefined;
      if (!pathItem || typeof pathItem !== 'object') continue;

      for (const methodKey of SUPPORTED_METHODS) {
        const operation = pathItem[methodKey] as Record<string, unknown> | undefined;
        if (!operation || typeof operation !== 'object') continue;

        this.endpoints.push({
          method: methodKey.toUpperCase() as HttpMethod,
          path: apiPath,
          summary: String(operation.summary ?? ''),
          description: String(operation.description ?? ''),
          operationId: String(operation.operationId ?? ''),
          tags: Array.isArray(operation.tags) ? operation.tags.map(String) : [],
          hasSecurityOverride: 'security' in operation,
          security: operation.security,
        });
      }
    }

    return this.getStats();
  }

  reloadIfChanged(): boolean {
    if (!fs.existsSync(this.swaggerPath)) return false;
    const { mtimeMs } = fs.statSync(this.swaggerPath);
    if (mtimeMs !== this.lastMtimeMs) {
      this.reload();
      return true;
    }
    return false;
  }

  getStats(): SpecStats {
    const info = (this.doc.info as Record<string, unknown> | undefined) ?? {};
    return {
      title: String(info.title ?? 'LaboreBox API'),
      version: String(info.version ?? 'unknown'),
      pathCount: this.pathCount,
      operationCount: this.endpoints.length,
      swaggerPath: this.swaggerPath,
    };
  }

  hasOperation(method: string, apiPath: string): boolean {
    const upper = method.toUpperCase();
    return this.endpoints.some((e) => e.method === upper && e.path === apiPath);
  }

  getAllPaths(): string[] {
    return [...new Set(this.endpoints.map((ep) => ep.path))];
  }

  getAllOperations(): IndexedEndpoint[] {
    return this.endpoints;
  }

  async hybridSearchEndpoints(
    params: SearchEndpointsParams = {},
    contextIndex?: ContextIndexer,
    vectorIndex?: VectorIndex,
  ): Promise<SearchEndpointMatch[]> {
    const limit = Math.min(Math.max(params.limit ?? 10, 1), 100);
    const lexical = this.searchEndpoints({ ...params, limit: 100 }, contextIndex);

    const query = params.query?.trim() ?? '';
    if (!query || !vectorIndex || !vectorIndex.isReady()) {
      return lexical.slice(0, limit);
    }

    const semanticHits = await vectorIndex.search(query, 30);
    const methodFilter = params.method?.trim().toUpperCase();
    const tagFilter = params.tag ? normalizeText(params.tag.trim()) : '';

    const merged = new Map<string, SearchEndpointMatch>();
    for (const item of lexical) {
      merged.set(`${item.method} ${item.path}`, { ...item });
    }

    for (const hit of semanticHits) {
      const key = `${hit.method} ${hit.path}`;
      const existing = merged.get(key);
      if (existing) {
        existing.semanticScore = Number(hit.similarity.toFixed(3));
        existing.score = Math.round((existing.score + Math.max(0, hit.similarity) * 45) * 10) / 10;
        continue;
      }

      const ep = this.endpoints.find((e) => e.method === hit.method && e.path === hit.path);
      if (!ep) continue;
      if (methodFilter && ep.method !== methodFilter) continue;
      if (tagFilter && !ep.tags.some((t) => normalizeText(t).includes(tagFilter))) continue;

      const ctx = contextIndex?.getContextForPath(ep.path) ?? null;
      const usedInFiles = ctx
        ? [...new Set([...ctx.crm, ...ctx.app].map((u) => `${u.source}:${u.file}`))].slice(0, 5)
        : [];

      merged.set(key, {
        ...ep,
        score: Math.round(Math.max(0, hit.similarity) * 45 * 10) / 10,
        semanticScore: Number(hit.similarity.toFixed(3)),
        crmUsageCount: ctx?.crm.length ?? 0,
        appUsageCount: ctx?.app.length ?? 0,
        usedInFiles,
      });
    }

    const sorted = [...merged.values()].sort(
      (a, b) =>
        b.score - a.score ||
        b.crmUsageCount + b.appUsageCount - (a.crmUsageCount + a.appUsageCount) ||
        a.path.localeCompare(b.path),
    );
    return sorted.slice(0, limit);
  }

  listTags(): Array<{ tag: string; count: number; samplePaths: string[] }> {
    const byTag = new Map<string, { count: number; samplePaths: Set<string> }>();
    for (const ep of this.endpoints) {
      const tags = ep.tags.length > 0 ? ep.tags : ['Untagged'];
      for (const tag of tags) {
        let bucket = byTag.get(tag);
        if (!bucket) {
          bucket = { count: 0, samplePaths: new Set<string>() };
          byTag.set(tag, bucket);
        }
        bucket.count += 1;
        if (bucket.samplePaths.size < 4) {
          bucket.samplePaths.add(`${ep.method} ${ep.path}`);
        }
      }
    }

    return [...byTag.entries()]
      .map(([tag, data]) => ({
        tag,
        count: data.count,
        samplePaths: [...data.samplePaths],
      }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  }

  searchEndpoints(
    params: SearchEndpointsParams = {},
    contextIndex?: ContextIndexer,
  ): SearchEndpointMatch[] {
    const rawQuery = normalizeText(params.query?.trim() ?? '');
    const tokens = rawQuery ? rawQuery.split(/\s+/).filter(Boolean) : [];
    const methodFilter = params.method?.trim().toUpperCase();
    const tagFilter = params.tag ? normalizeText(params.tag.trim()) : '';
    const limit = Math.min(Math.max(params.limit ?? 10, 1), 100);

    const scored: SearchEndpointMatch[] = [];

    for (const ep of this.endpoints) {
      if (methodFilter && ep.method !== methodFilter) continue;
      if (tagFilter && !ep.tags.some((t) => normalizeText(t).includes(tagFilter))) {
        continue;
      }

      const ctx = contextIndex?.getContextForPath(ep.path) ?? null;
      const crmCount = ctx?.crm.length ?? 0;
      const appCount = ctx?.app.length ?? 0;
      const usedInFiles = ctx
        ? [...new Set([...ctx.crm, ...ctx.app].map((u) => `${u.source}:${u.file}`))].slice(0, 5)
        : [];

      if (tokens.length === 0) {
        scored.push({
          ...ep,
          score: 1 + (crmCount + appCount > 0 ? 0.5 : 0),
          crmUsageCount: crmCount,
          appUsageCount: appCount,
          usedInFiles,
        });
        continue;
      }

      const normPath = normalizeText(ep.path);
      const pathSegments = normPath.split('/').filter(Boolean);
      const normTags = normalizeText(ep.tags.join(' '));
      const normSummary = normalizeText(ep.summary);
      const normDesc = normalizeText(`${ep.description} ${ep.operationId}`);
      const normContext = ctx
        ? normalizeText(
            [
              ...ctx.keywords,
              ...ctx.crm.map((u) => `${u.file} ${u.nearbyComment ?? ''} ${u.snippet}`),
              ...ctx.app.map((u) => `${u.file} ${u.nearbyComment ?? ''} ${u.snippet}`),
            ].join(' '),
          )
        : '';

      let score = 0;
      let matchedTokens = 0;

      for (const token of tokens) {
        let tokenScore = 0;
        if (pathSegments.some((seg) => seg === token)) tokenScore += 10;
        else if (normPath.includes(token)) tokenScore += 6;

        if (normTags.includes(token)) tokenScore += 5;
        if (normSummary.includes(token)) tokenScore += 5;
        if (normDesc.includes(token)) tokenScore += 3;
        if (normContext.includes(token)) tokenScore += 4;

        if (tokenScore > 0) {
          matchedTokens += 1;
          score += tokenScore;
        }
      }

      if (matchedTokens === 0) continue;
      if (matchedTokens === tokens.length) {
        score += 20;
      }

      scored.push({
        ...ep,
        score,
        crmUsageCount: crmCount,
        appUsageCount: appCount,
        usedInFiles,
      });
    }

    scored.sort(
      (a, b) =>
        b.score - a.score ||
        b.crmUsageCount + b.appUsageCount - (a.crmUsageCount + a.appUsageCount) ||
        a.path.localeCompare(b.path),
    );

    return scored.slice(0, limit);
  }

  describeEndpoint(
    method: string,
    apiPath: string,
    contextIndex?: ContextIndexer,
    options: { includeResponses?: boolean; includeAllUsages?: boolean } = {},
  ): EndpointDescription {
    const upper = method.toUpperCase() as HttpMethod;
    const paths = (this.doc.paths as Record<string, unknown> | undefined) ?? {};
    const pathItem = paths[apiPath] as Record<string, unknown> | undefined;
    if (!pathItem) {
      throw new Error(`Ruta no encontrada en OpenAPI: ${apiPath}`);
    }

    const op = pathItem[upper.toLowerCase()] as Record<string, unknown> | undefined;
    if (!op) {
      throw new Error(`Método ${upper} no encontrado para la ruta ${apiPath}`);
    }

    const pathParams = Array.isArray(pathItem.parameters) ? pathItem.parameters : [];
    const opParams = Array.isArray(op.parameters) ? op.parameters : [];
    const mergedParams = [...pathParams, ...opParams].map((p) =>
      this.resolveNode(p, new Set<string>(), 0),
    );

    const requestBody = op.requestBody
      ? this.resolveNode(op.requestBody, new Set<string>(), 0)
      : null;

    const rawResponses = (op.responses as Record<string, unknown> | undefined) ?? {};
    const resolvedResponses: Record<string, unknown> = {};
    for (const [statusCode, respNode] of Object.entries(rawResponses)) {
      if (options.includeResponses) {
        resolvedResponses[statusCode] = this.resolveNode(respNode, new Set<string>(), 0, 5);
      } else {
        const respObj = respNode as Record<string, unknown> | undefined;
        resolvedResponses[statusCode] = String(respObj?.description ?? '');
      }
    }

    const requiresAuth = !('security' in op && Array.isArray(op.security) && op.security.length === 0);

    const ctx = contextIndex?.getContextForPath(apiPath);
    const usageLimit = options.includeAllUsages ? 10 : 3;

    return {
      method: upper,
      path: apiPath,
      summary: String(op.summary ?? ''),
      description: String(op.description ?? ''),
      operationId: String(op.operationId ?? ''),
      tags: Array.isArray(op.tags) ? op.tags.map(String) : [],
      requiresAuth,
      parameters: mergedParams,
      requestBody,
      responses: resolvedResponses,
      usages: ctx
        ? {
            crm: ctx.crm.slice(0, usageLimit),
            app: ctx.app.slice(0, usageLimit),
          }
        : null,
    };
  }

  private resolveNode(
    node: unknown,
    seenRefs: Set<string>,
    depth: number,
    maxDepth = 8,
  ): unknown {
    if (node === null || node === undefined || typeof node !== 'object') {
      return node;
    }

    if (depth > maxDepth) {
      return { $truncated: `maxDepth(${maxDepth})` };
    }

    if (Array.isArray(node)) {
      return node.map((item) => this.resolveNode(item, seenRefs, depth + 1, maxDepth));
    }

    const obj = node as Record<string, unknown>;
    if (typeof obj.$ref === 'string') {
      const ref = obj.$ref;
      if (seenRefs.has(ref)) {
        return { $circularRef: ref };
      }
      const target = this.lookupRef(ref);
      if (target === undefined) {
        return { $unresolvedRef: ref };
      }

      const nextSeen = new Set(seenRefs);
      nextSeen.add(ref);
      const resolvedTarget = this.resolveNode(target, nextSeen, depth + 1, maxDepth);

      const siblingEntries = Object.entries(obj).filter(([k]) => k !== '$ref');
      if (siblingEntries.length === 0) {
        return resolvedTarget;
      }

      const resolvedSiblings: Record<string, unknown> = {};
      for (const [k, v] of siblingEntries) {
        resolvedSiblings[k] = this.resolveNode(v, seenRefs, depth + 1, maxDepth);
      }
      if (resolvedTarget && typeof resolvedTarget === 'object' && !Array.isArray(resolvedTarget)) {
        return { ...(resolvedTarget as Record<string, unknown>), ...resolvedSiblings };
      }
      return { value: resolvedTarget, ...resolvedSiblings };
    }

    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      out[key] = this.resolveNode(value, seenRefs, depth + 1, maxDepth);
    }
    return out;
  }

  private lookupRef(ref: string): unknown {
    if (!ref.startsWith('#/')) return undefined;
    const parts = ref
      .slice(2)
      .split('/')
      .map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'));

    let current: unknown = this.doc;
    for (const part of parts) {
      if (!current || typeof current !== 'object') return undefined;
      current = (current as Record<string, unknown>)[part];
    }
    return current;
  }
}
