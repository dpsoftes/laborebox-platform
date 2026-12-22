import fs from 'node:fs';

export interface DbmlColumn {
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isNullable: boolean;
  isUnique: boolean;
  ref: string | null;
  note: string | null;
  rawAttrs: string | null;
}

export interface DbmlTable {
  name: string;
  columns: DbmlColumn[];
  indexes: string[];
  note: string | null;
  referencedBy: Array<{ table: string; column: string; targetColumn: string }>;
}

export interface DbmlEnumValue {
  value: string;
  comment: string | null;
}

export interface DbmlEnum {
  name: string;
  values: DbmlEnumValue[];
}

export interface DbmlStats {
  tableCount: number;
  enumCount: number;
  dbmlPath: string;
}

export interface DbmlSearchMatch {
  kind: 'table' | 'enum';
  name: string;
  score: number;
  matchedColumns?: string[];
  matchedValues?: string[];
  note?: string | null;
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function stripLineComment(line: string): { code: string; comment: string | null } {
  let inSingle = false;
  let inDouble = false;
  let inBacktick = false;

  for (let i = 0; i < line.length - 1; i += 1) {
    const ch = line[i];
    if (ch === "'" && !inDouble && !inBacktick) inSingle = !inSingle;
    else if (ch === '"' && !inSingle && !inBacktick) inDouble = !inDouble;
    else if (ch === '`' && !inSingle && !inDouble) inBacktick = !inBacktick;
    else if (ch === '/' && line[i + 1] === '/' && !inSingle && !inDouble && !inBacktick) {
      return {
        code: line.slice(0, i).trim(),
        comment: line.slice(i + 2).trim() || null,
      };
    }
  }
  return { code: line.trim(), comment: null };
}

export class DbmlIndex {
  private tables = new Map<string, DbmlTable>();
  private enums = new Map<string, DbmlEnum>();
  private lastMtimeMs = 0;

  constructor(private readonly dbmlPath: string) {
    this.reload();
  }

  reload(): DbmlStats {
    this.tables.clear();
    this.enums.clear();

    if (!fs.existsSync(this.dbmlPath)) {
      throw new Error(`No se encontró el archivo DBML: ${this.dbmlPath}`);
    }

    const stat = fs.statSync(this.dbmlPath);
    this.lastMtimeMs = stat.mtimeMs;
    const raw = fs.readFileSync(this.dbmlPath, 'utf8');
    const lines = raw.split(/\r?\n/);

    let currentEnum: DbmlEnum | null = null;
    let currentTable: DbmlTable | null = null;
    let inIndexesBlock = false;
    const standaloneRefs: Array<{ fromTable: string; fromCol: string; toTable: string; toCol: string }> = [];

    for (const rawLine of lines) {
      const { code, comment } = stripLineComment(rawLine);
      if (!code) continue;

      if (currentEnum) {
        if (code === '}') {
          this.enums.set(currentEnum.name, currentEnum);
          currentEnum = null;
          continue;
        }
        const valueMatch = code.match(/^([A-Za-z0-9_]+)$/);
        if (valueMatch) {
          currentEnum.values.push({ value: valueMatch[1], comment });
        }
        continue;
      }

      if (currentTable) {
        if (inIndexesBlock) {
          if (code === '}') {
            inIndexesBlock = false;
          } else {
            currentTable.indexes.push(code);
          }
          continue;
        }

        if (code === '}') {
          this.tables.set(currentTable.name, currentTable);
          currentTable = null;
          continue;
        }

        if (/^indexes\s*\{$/i.test(code)) {
          inIndexesBlock = true;
          continue;
        }

        const tableNoteMatch = code.match(/^Note\s*:\s*['"]([\s\S]*)['"]$/i);
        if (tableNoteMatch) {
          currentTable.note = tableNoteMatch[1];
          continue;
        }

        const colMatch = code.match(/^([A-Za-z0-9_]+)\s+([A-Za-z0-9_()"',.\s]+?)(?:\s+\[(.*)\])?$/);
        if (colMatch) {
          const [, colName, colType, rawAttrs] = colMatch;
          const attrs = rawAttrs ?? null;
          const refMatch = attrs?.match(/ref\s*:\s*[<>-]\s*([A-Za-z0-9_]+\.[A-Za-z0-9_]+)/i);
          const noteMatch = attrs?.match(/note\s*:\s*(?:'([^']*)'|"([^"]*)")/i);

          const isPrimaryKey = Boolean(attrs && /\b(primary\s+key|pk)\b/i.test(attrs));
          const isNotNull = Boolean(attrs && /\bnot\s+null\b/i.test(attrs));
          const isUnique = Boolean(attrs && /\bunique\b/i.test(attrs));

          currentTable.columns.push({
            name: colName,
            type: colType.trim(),
            isPrimaryKey,
            isNullable: !isPrimaryKey && !isNotNull,
            isUnique,
            ref: refMatch ? refMatch[1] : null,
            note: noteMatch ? (noteMatch[1] ?? noteMatch[2] ?? null) : comment,
            rawAttrs: attrs,
          });
        }
        continue;
      }

      const enumStart = code.match(/^Enum\s+([A-Za-z0-9_]+)\s*\{$/i);
      if (enumStart) {
        currentEnum = { name: enumStart[1], values: [] };
        continue;
      }

      const tableStart = code.match(/^Table\s+([A-Za-z0-9_]+)(?:\s+as\s+[A-Za-z0-9_]+)?\s*\{$/i);
      if (tableStart) {
        currentTable = {
          name: tableStart[1],
          columns: [],
          indexes: [],
          note: null,
          referencedBy: [],
        };
        continue;
      }

      const refLine = code.match(
        /^Ref(?:\s+[A-Za-z0-9_]+)?\s*:\s*([A-Za-z0-9_]+)\.([A-Za-z0-9_]+)\s*([<>-])\s*([A-Za-z0-9_]+)\.([A-Za-z0-9_]+)/i,
      );
      if (refLine) {
        const [, leftTable, leftCol, op, rightTable, rightCol] = refLine;
        if (op === '<') {
          standaloneRefs.push({
            fromTable: rightTable,
            fromCol: rightCol,
            toTable: leftTable,
            toCol: leftCol,
          });
        } else {
          standaloneRefs.push({
            fromTable: leftTable,
            fromCol: leftCol,
            toTable: rightTable,
            toCol: rightCol,
          });
        }
      }
    }

    for (const ref of standaloneRefs) {
      const fromTable = this.tables.get(ref.fromTable);
      const col = fromTable?.columns.find((c) => c.name === ref.fromCol);
      if (col && !col.ref) {
        col.ref = `${ref.toTable}.${ref.toCol}`;
      }
    }

    for (const table of this.tables.values()) {
      for (const col of table.columns) {
        if (!col.ref) continue;
        const [targetTableName, targetCol] = col.ref.split('.');
        const targetTable = this.tables.get(targetTableName);
        if (targetTable) {
          targetTable.referencedBy.push({
            table: table.name,
            column: col.name,
            targetColumn: targetCol,
          });
        }
      }
    }

    return this.getStats();
  }

  reloadIfChanged(): boolean {
    if (!fs.existsSync(this.dbmlPath)) return false;
    const { mtimeMs } = fs.statSync(this.dbmlPath);
    if (mtimeMs !== this.lastMtimeMs) {
      this.reload();
      return true;
    }
    return false;
  }

  getStats(): DbmlStats {
    return {
      tableCount: this.tables.size,
      enumCount: this.enums.size,
      dbmlPath: this.dbmlPath,
    };
  }

  searchSchema(params: { query?: string; limit?: number } = {}): DbmlSearchMatch[] {
    const query = normalizeText(params.query?.trim() ?? '');
    const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 100);
    const results: DbmlSearchMatch[] = [];

    for (const table of this.tables.values()) {
      if (tokens.length === 0) {
        results.push({
          kind: 'table',
          name: table.name,
          score: 1,
          note: table.note,
        });
        continue;
      }

      const normName = normalizeText(table.name);
      const normNote = normalizeText(table.note ?? '');
      const matchedCols = new Set<string>();
      let score = 0;

      for (const token of tokens) {
        if (normName === token) score += 12;
        else if (normName.includes(token)) score += 8;
        if (normNote.includes(token)) score += 3;

        for (const col of table.columns) {
          const colText = normalizeText(`${col.name} ${col.type} ${col.note ?? ''}`);
          if (colText.includes(token)) {
            score += normalizeText(col.name).includes(token) ? 4 : 2;
            matchedCols.add(col.name);
          }
        }
      }

      if (score > 0) {
        results.push({
          kind: 'table',
          name: table.name,
          score,
          matchedColumns: [...matchedCols].slice(0, 10),
          note: table.note,
        });
      }
    }

    for (const enumDef of this.enums.values()) {
      if (tokens.length === 0) {
        results.push({
          kind: 'enum',
          name: enumDef.name,
          score: 1,
        });
        continue;
      }

      const normName = normalizeText(enumDef.name);
      const matchedValues = new Set<string>();
      let score = 0;

      for (const token of tokens) {
        if (normName === token) score += 10;
        else if (normName.includes(token)) score += 6;

        for (const item of enumDef.values) {
          const itemText = normalizeText(`${item.value} ${item.comment ?? ''}`);
          if (itemText.includes(token)) {
            score += 3;
            matchedValues.add(item.value);
          }
        }
      }

      if (score > 0) {
        results.push({
          kind: 'enum',
          name: enumDef.name,
          score,
          matchedValues: [...matchedValues].slice(0, 10),
        });
      }
    }

    results.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    return results.slice(0, limit);
  }

  describeTable(tableName: string): {
    table: DbmlTable;
    enumsUsed: Record<string, DbmlEnumValue[]>;
  } {
    const exact = this.tables.get(tableName);
    const resolved =
      exact ??
      [...this.tables.values()].find(
        (t) => t.name.toLowerCase() === tableName.trim().toLowerCase(),
      );

    if (!resolved) {
      throw new Error(`Tabla "${tableName}" no encontrada en database_schema.dbml.`);
    }

    const enumsUsed: Record<string, DbmlEnumValue[]> = {};
    for (const col of resolved.columns) {
      const enumDef = this.enums.get(col.type);
      if (enumDef) {
        enumsUsed[enumDef.name] = enumDef.values;
      }
    }

    return {
      table: resolved,
      enumsUsed,
    };
  }
}
