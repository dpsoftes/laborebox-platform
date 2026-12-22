import fs from 'node:fs';
import { ContextIndexer, EndpointContextEntry } from './context-indexer.js';
import { IndexedEndpoint } from './openapi.js';

export interface VectorRecord {
  method: string;
  path: string;
  text: string;
  vector: number[];
}

export interface VectorIndexFile {
  model: string;
  dimension: number;
  generatedAt: string;
  records: VectorRecord[];
}

export interface VectorSearchHit {
  method: string;
  path: string;
  similarity: number;
}

export interface VectorIndexStats {
  ready: boolean;
  model: string;
  vectorCount: number;
  dimension: number;
  generatedAt: string | null;
}

type EmbedFn = (texts: string[]) => Promise<number[][]>;

function dotProduct(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i += 1) {
    sum += a[i] * b[i];
  }
  return sum;
}

export function buildOperationEmbeddingText(
  op: IndexedEndpoint,
  ctx: EndpointContextEntry | null,
): string {
  const parts: string[] = [
    `${op.method} ${op.path}`,
    op.tags.length > 0 ? `Módulo: ${op.tags.join(', ')}` : '',
    op.summary ? `Resumen: ${op.summary}` : '',
    op.description ? `Descripción: ${op.description.slice(0, 260)}` : '',
  ];

  if (ctx) {
    const files = [...new Set([...ctx.crm, ...ctx.app].map((u) => u.file))].slice(0, 6);
    const comments = [
      ...new Set(
        [...ctx.crm, ...ctx.app]
          .map((u) => u.nearbyComment)
          .filter((c): c is string => Boolean(c)),
      ),
    ].slice(0, 4);

    if (files.length > 0) parts.push(`Usado en: ${files.join(', ')}`);
    if (comments.length > 0) parts.push(`Contexto: ${comments.join(' | ').slice(0, 240)}`);
  }

  return parts.filter(Boolean).join('\n');
}

export class VectorIndex {
  private records: VectorRecord[] = [];
  private dimension = 0;
  private generatedAt: string | null = null;
  private pipelinePromise: Promise<
    (texts: string[], opts: Record<string, unknown>) => Promise<{ tolist(): number[][] }>
  > | null = null;
  private rebuildPromise: Promise<VectorIndexStats> | null = null;

  constructor(
    private readonly vectorsPath: string,
    private readonly modelName: string,
    private readonly customEmbedFn?: EmbedFn,
  ) {
    this.loadFromDisk();
  }

  isReady(): boolean {
    return this.records.length > 0;
  }

  getStats(): VectorIndexStats {
    return {
      ready: this.isReady(),
      model: this.modelName,
      vectorCount: this.records.length,
      dimension: this.dimension,
      generatedAt: this.generatedAt,
    };
  }

  async ensureReady(
    operations: IndexedEndpoint[],
    contextIndex: ContextIndexer,
  ): Promise<VectorIndexStats> {
    if (this.isReady() && this.records.length === operations.length) {
      return this.getStats();
    }
    return this.rebuild(operations, contextIndex);
  }

  async rebuild(
    operations: IndexedEndpoint[],
    contextIndex: ContextIndexer,
  ): Promise<VectorIndexStats> {
    if (this.rebuildPromise) return this.rebuildPromise;

    this.rebuildPromise = (async () => {
      const batchSize = 32;
      const newRecords: VectorRecord[] = [];

      for (let i = 0; i < operations.length; i += batchSize) {
        const batch = operations.slice(i, i + batchSize);
        const texts = batch.map((op) =>
          buildOperationEmbeddingText(op, contextIndex.getContextForPath(op.path)),
        );
        const vectors = await this.embed(texts);

        for (let j = 0; j < batch.length; j += 1) {
          newRecords.push({
            method: batch[j].method,
            path: batch[j].path,
            text: texts[j],
            vector: vectors[j] ?? [],
          });
        }
      }

      this.records = newRecords;
      this.dimension = newRecords[0]?.vector.length ?? 0;
      this.generatedAt = new Date().toISOString();

      const filePayload: VectorIndexFile = {
        model: this.modelName,
        dimension: this.dimension,
        generatedAt: this.generatedAt,
        records: this.records,
      };
      fs.writeFileSync(this.vectorsPath, JSON.stringify(filePayload), 'utf8');
      return this.getStats();
    })();

    try {
      return await this.rebuildPromise;
    } finally {
      this.rebuildPromise = null;
    }
  }

  async embedQuery(text: string): Promise<number[] | null> {
    const clean = text.trim();
    if (!clean) return null;
    try {
      const [vec] = await this.embed([clean]);
      return vec && vec.length > 0 ? vec : null;
    } catch {
      return null;
    }
  }

  async search(query: string, topK = 15): Promise<VectorSearchHit[]> {
    const clean = query.trim();
    if (!clean || !this.isReady()) return [];

    const queryVec = await this.embedQuery(clean);
    if (!queryVec) return [];

    const scored = this.records.map((rec) => ({
      method: rec.method,
      path: rec.path,
      similarity: dotProduct(queryVec, rec.vector),
    }));

    scored.sort((a, b) => b.similarity - a.similarity);
    return scored.slice(0, topK);
  }

  private async embed(texts: string[]): Promise<number[][]> {
    if (this.customEmbedFn) {
      return this.customEmbedFn(texts);
    }

    if (!this.pipelinePromise) {
      this.pipelinePromise = (async () => {
        const { pipeline } = await import('@huggingface/transformers');
        return (await pipeline('feature-extraction', this.modelName)) as unknown as (
          inputs: string[],
          opts: Record<string, unknown>,
        ) => Promise<{ tolist(): number[][] }>;
      })();
    }

    const extractor = await this.pipelinePromise;
    const output = await extractor(texts, { pooling: 'mean', normalize: true });
    return output.tolist();
  }

  private loadFromDisk(): void {
    try {
      if (!fs.existsSync(this.vectorsPath)) return;
      const raw = fs.readFileSync(this.vectorsPath, 'utf8');
      const parsed = JSON.parse(raw) as VectorIndexFile;
      if (
        !parsed ||
        parsed.model !== this.modelName ||
        !Array.isArray(parsed.records) ||
        parsed.records.length === 0
      ) {
        return;
      }
      this.records = parsed.records;
      this.dimension = parsed.dimension ?? parsed.records[0]?.vector.length ?? 0;
      this.generatedAt = parsed.generatedAt ?? null;
    } catch {
      // Ignore corrupt or incompatible vector cache
    }
  }
}
