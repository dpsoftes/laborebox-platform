import fs from 'node:fs';
import { VectorIndex } from './vector-index.js';

export interface CachedEndpointRef {
  method: string;
  path: string;
}

export interface RouteCacheEntry {
  id: string;
  query: string;
  normalizedQuery: string;
  endpoints: CachedEndpointRef[];
  vector: number[] | null;
  hits: number;
  createdAt: string;
  lastUsedAt: string;
}

export interface RouteCacheLookupResult {
  entry: RouteCacheEntry;
  similarity: number;
}

const MAX_CACHE_ENTRIES = 500;

function normalizeText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function dotProduct(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i += 1) {
    sum += a[i] * b[i];
  }
  return sum;
}

function endpointSignature(endpoints: CachedEndpointRef[]): string {
  return endpoints.map((e) => `${e.method.toUpperCase()} ${e.path}`).join('|');
}

export class RouteCache {
  private entries: RouteCacheEntry[] = [];

  constructor(
    private readonly cachePath: string,
    private readonly vectorIndex: VectorIndex,
  ) {
    this.loadFromDisk();
  }

  getStats(): {
    count: number;
    entries: Array<{
      id: string;
      query: string;
      endpoints: CachedEndpointRef[];
      hits: number;
      lastUsedAt: string;
    }>;
  } {
    return {
      count: this.entries.length,
      entries: this.entries.map((e) => ({
        id: e.id,
        query: e.query,
        endpoints: e.endpoints,
        hits: e.hits,
        lastUsedAt: e.lastUsedAt,
      })),
    };
  }

  async lookup(query: string, threshold = 0.82): Promise<RouteCacheLookupResult | null> {
    if (this.entries.length === 0) return null;
    const norm = normalizeText(query);
    if (!norm) return null;

    const exact = this.entries.find((e) => e.normalizedQuery === norm);
    if (exact) {
      return { entry: exact, similarity: 1 };
    }

    const queryVec = await this.vectorIndex.embedQuery(query);
    if (!queryVec) return null;

    let best: RouteCacheLookupResult | null = null;
    for (const entry of this.entries) {
      if (!entry.vector || entry.vector.length === 0) continue;
      const sim = dotProduct(queryVec, entry.vector);
      if (sim >= threshold && (!best || sim > best.similarity)) {
        best = { entry, similarity: Number(sim.toFixed(4)) };
      }
    }
    return best;
  }

  async recordSuccess(query: string, endpoints: CachedEndpointRef[]): Promise<void> {
    if (!query.trim() || endpoints.length === 0) return;

    const norm = normalizeText(query);
    const sig = endpointSignature(endpoints);
    const now = new Date().toISOString();
    const queryVec = await this.vectorIndex.embedQuery(query);

    const existing = this.entries.find((e) => {
      if (endpointSignature(e.endpoints) !== sig) return false;
      if (e.normalizedQuery === norm) return true;
      if (queryVec && e.vector && dotProduct(queryVec, e.vector) >= 0.9) return true;
      return false;
    });

    if (existing) {
      existing.hits += 1;
      existing.lastUsedAt = now;
      if (!existing.vector && queryVec) existing.vector = queryVec;
      this.persist();
      return;
    }

    this.entries.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      query: query.trim(),
      normalizedQuery: norm,
      endpoints,
      vector: queryVec,
      hits: 1,
      createdAt: now,
      lastUsedAt: now,
    });

    if (this.entries.length > MAX_CACHE_ENTRIES) {
      this.entries = this.entries.slice(0, MAX_CACHE_ENTRIES);
    }
    this.persist();
  }

  clear(): { cleared: number } {
    const cleared = this.entries.length;
    this.entries = [];
    this.persist();
    return { cleared };
  }

  private loadFromDisk(): void {
    try {
      if (!fs.existsSync(this.cachePath)) return;
      const raw = fs.readFileSync(this.cachePath, 'utf8');
      const parsed = JSON.parse(raw) as { entries?: RouteCacheEntry[] };
      if (Array.isArray(parsed?.entries)) {
        this.entries = parsed.entries;
      }
    } catch {
      this.entries = [];
    }
  }

  private persist(): void {
    fs.writeFileSync(
      this.cachePath,
      JSON.stringify({ entries: this.entries }, null, 2),
      'utf8',
    );
  }
}
