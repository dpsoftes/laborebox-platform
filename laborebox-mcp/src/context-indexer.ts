import fs from 'node:fs';
import path from 'node:path';

export interface UsageEntry {
  source: 'crm' | 'app';
  file: string;
  line: number;
  snippet: string;
  nearbyComment: string | null;
}

export interface EndpointContextEntry {
  crm: UsageEntry[];
  app: UsageEntry[];
  keywords: string[];
}

export interface ContextIndexStats {
  generatedAt: string | null;
  crmFilesScanned: number;
  appFilesScanned: number;
  matchedEndpoints: number;
  totalUsages: number;
}

export interface GeneratedContextIndex {
  generatedAt: string;
  stats: ContextIndexStats;
  byPath: Record<string, EndpointContextEntry>;
}

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.angular', 'build', '.dart_tool']);
const MAX_USAGES_PER_SOURCE = 10;

function walkFiles(dir: string, ext: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, ext, out);
    } else if (entry.isFile() && entry.name.endsWith(ext) && !entry.name.endsWith('.spec.ts')) {
      out.push(fullPath);
    }
  }
  return out;
}

function normalizePathCandidate(rawPath: string): string {
  let clean = rawPath.split('?')[0].trim();
  clean = clean.replace(/\$\{[^}]+\}/g, '{param}');
  clean = clean.replace(/\$[A-Za-z0-9_]+/g, '{param}');
  clean = clean.replace(/\/\d+(?=\/|$)/g, '/{param}');
  clean = clean.replace(/\/+$/, '');
  return clean;
}

function compileTemplateRegex(openApiPath: string): RegExp {
  const escaped = openApiPath
    .split('/')
    .map((segment) => {
      if (segment.startsWith('{') && segment.endsWith('}')) {
        return '[^/]+';
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return new RegExp(`^${escaped}$`);
}

function extractNearbyComment(lines: string[], lineIdx: number): string | null {
  const collected: string[] = [];
  for (let i = Math.max(0, lineIdx - 2); i <= lineIdx; i += 1) {
    const line = lines[i];
    const match = line.match(/\/\/\s*(.+)$/);
    if (match && match[1]) {
      collected.push(match[1].trim());
    }
  }
  return collected.length > 0 ? collected.join(' | ') : null;
}

function extractKeywordsFromEntry(entry: UsageEntry): string[] {
  const baseName = path.basename(entry.file, path.extname(entry.file));
  const raw = `${baseName} ${entry.file} ${entry.nearbyComment ?? ''}`;
  return raw
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(/[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ]+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 3);
}

export class ContextIndexer {
  private data: GeneratedContextIndex;

  constructor(
    private readonly crmSrcPath: string,
    private readonly appSrcPath: string,
    private readonly generatedIndexPath: string,
    canonicalPaths: string[],
  ) {
    const loaded = this.loadFromDisk();
    if (loaded) {
      this.data = loaded;
    } else {
      this.data = this.rebuild(canonicalPaths);
    }
  }

  getStats(): ContextIndexStats {
    return this.data.stats;
  }

  getContextForPath(apiPath: string): EndpointContextEntry | null {
    return this.data.byPath[apiPath] ?? null;
  }

  rebuild(canonicalPaths: string[]): GeneratedContextIndex {
    const templates = canonicalPaths.map((p) => ({
      path: p,
      regex: compileTemplateRegex(p),
    }));

    const crmEnumMap = this.parseCrmEndpointsEnum();
    const appConstMap = this.parseAppEndpointsConst();

    const byPath: Record<string, EndpointContextEntry> = {};
    const seenPerPathSource = new Map<string, Set<string>>();

    const addUsage = (matchedPath: string, entry: UsageEntry) => {
      if (!byPath[matchedPath]) {
        byPath[matchedPath] = { crm: [], app: [], keywords: [] };
      }
      const bucket = byPath[matchedPath][entry.source];
      if (bucket.length >= MAX_USAGES_PER_SOURCE) return;

      const dedupeKey = `${matchedPath}::${entry.source}`;
      let seen = seenPerPathSource.get(dedupeKey);
      if (!seen) {
        seen = new Set<string>();
        seenPerPathSource.set(dedupeKey, seen);
      }
      const fileLineKey = `${entry.file}:${entry.line}`;
      if (seen.has(fileLineKey)) return;
      seen.add(fileLineKey);

      bucket.push(entry);
    };

    const matchToCanonical = (candidate: string): string | null => {
      const normalized = normalizePathCandidate(candidate);
      if (!normalized.startsWith('/api/')) return null;
      if (byPath[normalized] || canonicalPaths.includes(normalized)) {
        return normalized;
      }
      const found = templates.find((t) => t.regex.test(normalized));
      return found ? found.path : null;
    };

    const crmFiles = walkFiles(this.crmSrcPath, '.ts');
    for (const filePath of crmFiles) {
      const rel = path.relative(this.crmSrcPath, filePath).replace(/\\/g, '/');
      const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const candidates = new Set<string>();

        const directMatches = line.match(/\/api\/[a-zA-Z0-9_${}\-/]+/g);
        if (directMatches) {
          for (const m of directMatches) candidates.add(m);
        }

        const enumMatches = line.matchAll(/\bEndPoints\.([A-Za-z0-9_]+)\b/g);
        for (const m of enumMatches) {
          const mapped = crmEnumMap.get(m[1]);
          if (mapped) candidates.add(mapped);
        }

        for (const cand of candidates) {
          const canonical = matchToCanonical(cand);
          if (!canonical) continue;
          addUsage(canonical, {
            source: 'crm',
            file: rel,
            line: i + 1,
            snippet: line.trim().slice(0, 180),
            nearbyComment: extractNearbyComment(lines, i),
          });
        }
      }
    }

    const appFiles = walkFiles(this.appSrcPath, '.dart');
    for (const filePath of appFiles) {
      const rel = path.relative(this.appSrcPath, filePath).replace(/\\/g, '/');
      const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const candidates = new Set<string>();

        const directMatches = line.match(/\/api\/[a-zA-Z0-9_${}\-/]+/g);
        if (directMatches) {
          for (const m of directMatches) candidates.add(m);
        }

        const constMatches = line.matchAll(/\bApiEndpoints\.([A-Za-z0-9_]+)\b/g);
        for (const m of constMatches) {
          const mapped = appConstMap.get(m[1]);
          if (mapped) candidates.add(mapped);
        }

        for (const cand of candidates) {
          const canonical = matchToCanonical(cand);
          if (!canonical) continue;
          addUsage(canonical, {
            source: 'app',
            file: rel,
            line: i + 1,
            snippet: line.trim().slice(0, 180),
            nearbyComment: extractNearbyComment(lines, i),
          });
        }
      }
    }

    let totalUsages = 0;
    for (const entry of Object.values(byPath)) {
      const kwSet = new Set<string>();
      for (const u of [...entry.crm, ...entry.app]) {
        totalUsages += 1;
        for (const kw of extractKeywordsFromEntry(u)) {
          kwSet.add(kw);
        }
      }
      entry.keywords = [...kwSet].slice(0, 40);
    }

    const generatedAt = new Date().toISOString();
    this.data = {
      generatedAt,
      stats: {
        generatedAt,
        crmFilesScanned: crmFiles.length,
        appFilesScanned: appFiles.length,
        matchedEndpoints: Object.keys(byPath).length,
        totalUsages,
      },
      byPath,
    };

    fs.writeFileSync(this.generatedIndexPath, JSON.stringify(this.data, null, 2), 'utf8');
    return this.data;
  }

  private parseCrmEndpointsEnum(): Map<string, string> {
    const map = new Map<string, string>();
    const candidate = path.join(this.crmSrcPath, 'app', 'services', 'EndPoints.ts');
    if (!fs.existsSync(candidate)) return map;

    const lines = fs.readFileSync(candidate, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*['"`]([^'"`]+)['"`]/);
      if (m) {
        map.set(m[1], m[2]);
      }
    }
    return map;
  }

  private parseAppEndpointsConst(): Map<string, string> {
    const map = new Map<string, string>();
    const candidate = path.join(this.appSrcPath, 'core', 'network', 'api_endpoints.dart');
    if (!fs.existsSync(candidate)) return map;

    const content = fs.readFileSync(candidate, 'utf8');
    const matches = content.matchAll(/static\s+const\s+([A-Za-z0-9_]+)\s*=\s*['"]([^'"]+)['"]/g);
    for (const m of matches) {
      map.set(m[1], m[2]);
    }
    return map;
  }

  private loadFromDisk(): GeneratedContextIndex | null {
    try {
      if (!fs.existsSync(this.generatedIndexPath)) return null;
      const raw = fs.readFileSync(this.generatedIndexPath, 'utf8');
      const parsed = JSON.parse(raw) as GeneratedContextIndex;
      if (!parsed || typeof parsed !== 'object' || !parsed.byPath) return null;
      return parsed;
    } catch {
      return null;
    }
  }
}
