const GEOJSON_TYPES = new Set([
  'Feature',
  'FeatureCollection',
  'Point',
  'MultiPoint',
  'LineString',
  'MultiLineString',
  'Polygon',
  'MultiPolygon',
  'GeometryCollection',
]);

export interface SanitizeOptions {
  maxStringLength?: number;
  maxArrayItems?: number;
}

const DEFAULT_MAX_STRING_LENGTH = 300;
const DEFAULT_MAX_ARRAY_ITEMS = 20;

export function isGeoJsonObject(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const obj = value as Record<string, unknown>;
  if (typeof obj.type !== 'string' || !GEOJSON_TYPES.has(obj.type)) return false;
  return (
    'coordinates' in obj ||
    'geometry' in obj ||
    'features' in obj ||
    'geometries' in obj
  );
}

export function isBase64OrFile(value: unknown): boolean {
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer(value)) return true;
  if (value instanceof Uint8Array) return true;
  if (typeof value !== 'string') return false;

  const trimmed = value.trim();
  if (/^data:[^;]+;base64,[A-Za-z0-9+/=\s]+$/.test(trimmed)) return true;

  if (trimmed.length >= 120 && !/\s/.test(trimmed) && trimmed.length % 4 === 0) {
    if (/^[A-Za-z0-9+/]+={0,2}$/.test(trimmed) && /[+/=]|\d/.test(trimmed)) {
      return true;
    }
  }
  return false;
}

function tryParseJsonString(value: string): { ok: true; parsed: unknown } | { ok: false } {
  const trimmed = value.trim();
  if (
    !(trimmed.startsWith('{') && trimmed.endsWith('}')) &&
    !(trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    return { ok: false };
  }
  try {
    return { ok: true, parsed: JSON.parse(trimmed) };
  } catch {
    return { ok: false };
  }
}

function truncateString(value: string, maxLen: number): string {
  if (value.length <= maxLen) return value;
  return `${value.slice(0, maxLen)}...[truncated ${value.length} chars]`;
}

export function sanitizeApiData(data: unknown, options: SanitizeOptions = {}): unknown {
  const maxLen = options.maxStringLength ?? DEFAULT_MAX_STRING_LENGTH;
  const maxItems = options.maxArrayItems ?? DEFAULT_MAX_ARRAY_ITEMS;

  const walk = (node: unknown): unknown => {
    if (node === null || node === undefined) return node;
    if (typeof Buffer !== 'undefined' && Buffer.isBuffer(node)) return 'file';
    if (node instanceof Uint8Array) return 'file';

    if (typeof node === 'string') {
      if (isBase64OrFile(node)) return 'file';
      const parsed = tryParseJsonString(node);
      if (parsed.ok) {
        return isGeoJsonObject(parsed.parsed) ? 'geo' : 'json';
      }
      return truncateString(node, maxLen);
    }

    if (typeof node !== 'object') return node;
    if (Array.isArray(node)) {
      if (node.length > maxItems) {
        const remaining = node.length - maxItems;
        return [
          ...node.slice(0, maxItems).map((item) => walk(item)),
          {
            _truncated: true,
            shown: maxItems,
            total: node.length,
            remaining,
            message: `Hay ${remaining} elementos más. Pasa raw: true o aumenta maxArrayItems para verlos.`,
          },
        ];
      }
      return node.map((item) => walk(item));
    }
    if (isGeoJsonObject(node)) return 'geo';

    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(node as Record<string, unknown>)) {
      out[key] = walk(val);
    }
    return out;
  };

  return walk(data);
}

export function sanitizeDbRows(rows: unknown, options: SanitizeOptions = {}): unknown {
  const maxLen = options.maxStringLength ?? DEFAULT_MAX_STRING_LENGTH;
  if (!Array.isArray(rows)) return rows;

  const sanitizeCell = (cell: unknown): unknown => {
    if (cell === null || cell === undefined) return cell;
    if (typeof Buffer !== 'undefined' && Buffer.isBuffer(cell)) return 'file';
    if (cell instanceof Uint8Array) return 'file';

    if (typeof cell === 'string') {
      if (isBase64OrFile(cell)) return 'file';
      const parsed = tryParseJsonString(cell);
      if (parsed.ok) {
        return isGeoJsonObject(parsed.parsed) ? 'geo' : 'json';
      }
      return truncateString(cell, maxLen);
    }

    if (typeof cell === 'object') {
      if (cell instanceof Date) return cell.toISOString();
      return isGeoJsonObject(cell) ? 'geo' : 'json';
    }

    return cell;
  };

  return rows.map((row) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      return sanitizeCell(row);
    }
    const out: Record<string, unknown> = {};
    for (const [col, val] of Object.entries(row as Record<string, unknown>)) {
      out[col] = sanitizeCell(val);
    }
    return out;
  });
}
