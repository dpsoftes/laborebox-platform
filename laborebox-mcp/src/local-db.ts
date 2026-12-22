import mysql from 'mysql2/promise';
import { LocalDbConfig } from './config.js';
import { sanitizeDbRows } from './sanitizer.js';

const ALLOWED_LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);
const READ_ONLY_START = /^(SELECT|SHOW|DESCRIBE|DESC|EXPLAIN|WITH)\b/i;

export interface LocalDbStatus {
  connected: boolean;
  host: string;
  port: number;
  database: string;
  allowWrite: boolean;
  version?: string;
  error?: string;
}

export interface LocalDbQueryResult {
  host: string;
  database: string;
  rowCount: number;
  truncated: boolean;
  remaining: number;
  rows: unknown;
}

function stripLeadingComments(sql: string): string {
  let rest = sql.trim();
  while (rest.startsWith('--') || rest.startsWith('/*')) {
    if (rest.startsWith('--')) {
      const nl = rest.indexOf('\n');
      rest = nl === -1 ? '' : rest.slice(nl + 1).trim();
    } else {
      const end = rest.indexOf('*/');
      rest = end === -1 ? '' : rest.slice(end + 2).trim();
    }
  }
  return rest;
}

export function isReadOnlySql(sql: string): boolean {
  const cleaned = stripLeadingComments(sql).replace(/;\s*$/, '');
  if (!cleaned) return false;
  if (cleaned.includes(';')) return false;
  return READ_ONLY_START.test(cleaned);
}

export class LocalDbClient {
  private pool: mysql.Pool | null = null;

  constructor(private readonly dbConfig: LocalDbConfig) {}

  private assertLocalHost(): void {
    const host = this.dbConfig.host.trim().toLowerCase();
    if (!ALLOWED_LOCAL_HOSTS.has(host)) {
      throw new Error(
        `Bloqueado por seguridad: LOCAL_DB_HOST="${this.dbConfig.host}" no es local. Solo se permiten 127.0.0.1, localhost o ::1.`,
      );
    }
  }

  private getPool(): mysql.Pool {
    this.assertLocalHost();
    if (!this.pool) {
      this.pool = mysql.createPool({
        host: this.dbConfig.host,
        port: this.dbConfig.port,
        database: this.dbConfig.database,
        user: this.dbConfig.user,
        password: this.dbConfig.password,
        waitForConnections: true,
        connectionLimit: 4,
        connectTimeout: 3000,
      });
    }
    return this.pool;
  }

  async getStatus(): Promise<LocalDbStatus> {
    try {
      const pool = this.getPool();
      const [rows] = await pool.query('SELECT VERSION() AS version, DATABASE() AS db');
      const first = Array.isArray(rows) ? (rows[0] as Record<string, unknown> | undefined) : undefined;
      return {
        connected: true,
        host: this.dbConfig.host,
        port: this.dbConfig.port,
        database: String(first?.db ?? this.dbConfig.database),
        allowWrite: this.dbConfig.allowWrite,
        version: first?.version ? String(first.version) : undefined,
      };
    } catch (err) {
      return {
        connected: false,
        host: this.dbConfig.host,
        port: this.dbConfig.port,
        database: this.dbConfig.database,
        allowWrite: this.dbConfig.allowWrite,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  async query(input: {
    sql: string;
    params?: Array<string | number | boolean | null>;
    maxRows?: number;
    allowWrite?: boolean;
    raw?: boolean;
  }): Promise<LocalDbQueryResult> {
    this.assertLocalHost();

    const readOnly = isReadOnlySql(input.sql);
    if (!readOnly && !this.dbConfig.allowWrite && !input.allowWrite) {
      throw new Error(
        'Bloqueado por seguridad: solo se permiten consultas de lectura (SELECT, SHOW, DESCRIBE, EXPLAIN, WITH) sin múltiples sentencias. Pasa allowWrite: true o activa LOCAL_DB_ALLOW_WRITE=true si deseas ejecutar escritura en local.',
      );
    }

    const pool = this.getPool();
    const [rawRows] = await pool.query(input.sql, input.params ?? []);
    const limit = Math.min(Math.max(input.maxRows ?? 30, 1), 500);

    if (Array.isArray(rawRows)) {
      if (input.raw && input.maxRows === undefined) {
        return {
          host: this.dbConfig.host,
          database: this.dbConfig.database,
          rowCount: rawRows.length,
          truncated: false,
          remaining: 0,
          rows: rawRows,
        };
      }

      const truncated = rawRows.length > limit;
      const sliced = truncated ? rawRows.slice(0, limit) : rawRows;
      return {
        host: this.dbConfig.host,
        database: this.dbConfig.database,
        rowCount: rawRows.length,
        truncated,
        remaining: truncated ? rawRows.length - limit : 0,
        rows: input.raw ? sliced : sanitizeDbRows(sliced),
      };
    }

    return {
      host: this.dbConfig.host,
      database: this.dbConfig.database,
      rowCount: 1,
      truncated: false,
      remaining: 0,
      rows: rawRows,
    };
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}
