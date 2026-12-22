import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export type EnvironmentKey = 'local' | 'production';
export type RoleKey = 'root' | 'manager' | 'operario';

export interface RoleCredentials {
  role: RoleKey;
  email: string;
  password: string;
}

export interface LocalDbConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  allowWrite: boolean;
}

export interface AppConfig {
  packageRoot: string;
  swaggerPath: string;
  dbmlPath: string;
  crmSrcPath: string;
  appSrcPath: string;
  generatedIndexPath: string;
  generatedVectorsPath: string;
  routeCachePath: string;
  embeddingModel: string;
  sessionStatePath: string;
  environments: Record<EnvironmentKey, string>;
  roles: Record<RoleKey, RoleCredentials>;
  defaults: {
    env: EnvironmentKey;
    role: RoleKey;
    lang: string;
  };
  allowWriteOnProduction: boolean;
  localDb: LocalDbConfig;
  aiStudioUrl: string;
  corsOrigin: string;
  httpHost: string;
  httpPort: number;
}

const ROLE_ALIASES: Record<string, RoleKey> = {
  root: 'root',
  admin: 'root',
  total_admin: 'root',
  manager: 'manager',
  encargado: 'manager',
  operario: 'operario',
  worker: 'operario',
};

const ENV_ALIASES: Record<string, EnvironmentKey> = {
  local: 'local',
  localhost: 'local',
  dev: 'local',
  production: 'production',
  prod: 'production',
  produccion: 'production',
  remote: 'production',
};

export function normalizeRole(input: string): RoleKey {
  const key = input.trim().toLowerCase();
  const normalized = ROLE_ALIASES[key];
  if (!normalized) {
    throw new Error(
      `Rol desconocido "${input}". Valores válidos: root (admin), manager (encargado), operario (worker).`,
    );
  }
  return normalized;
}

export function normalizeEnvironment(input: string): EnvironmentKey {
  const key = input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const normalized = ENV_ALIASES[key];
  if (!normalized) {
    throw new Error(
      `Entorno desconocido "${input}". Valores válidos: local, production (producción).`,
    );
  }
  return normalized;
}

export function resolvePackageRoot(): string {
  const currentFile = fileURLToPath(import.meta.url);
  const currentDir = path.dirname(currentFile);
  // Works from both src/ and dist/
  return path.resolve(currentDir, '..');
}

export function loadConfig(envOverrides?: NodeJS.ProcessEnv): AppConfig {
  const packageRoot = resolvePackageRoot();
  const envFilePath = path.join(packageRoot, '.env');
  if (!envOverrides && fs.existsSync(envFilePath)) {
    dotenv.config({ path: envFilePath, quiet: true });
  }

  const env = envOverrides ?? process.env;
  const resolveFromRoot = (rawPath: string): string =>
    path.isAbsolute(rawPath) ? rawPath : path.resolve(packageRoot, rawPath);

  const swaggerPath = resolveFromRoot(
    env.SWAGGER_PATH || '../documentation/contratos/swagger_es.yml',
  );
  const dbmlPath = resolveFromRoot(
    env.DBML_PATH || '../documentation/contratos/database_schema.dbml',
  );
  const crmSrcPath = resolveFromRoot(env.CRM_SRC_PATH || '../laborebox-crm/src');
  const appSrcPath = resolveFromRoot(env.APP_SRC_PATH || '../agrogenil-app/lib');

  const defaultEnv = normalizeEnvironment(env.DEFAULT_ENV || 'local');
  const defaultRole = normalizeRole(env.DEFAULT_ROLE || 'root');
  const defaultLang = (env.DEFAULT_LANG || 'es').trim() || 'es';

  const localUrl = (env.ENV_LOCAL_URL || 'http://localhost').replace(/\/+$/, '');
  const productionUrl = (env.ENV_PRODUCTION_URL || 'https://api.laborebox.bluumi.net').replace(/\/+$/, '');

  return {
    packageRoot,
    swaggerPath,
    dbmlPath,
    crmSrcPath,
    appSrcPath,
    generatedIndexPath: path.join(packageRoot, '.generated-index.json'),
    generatedVectorsPath: path.join(packageRoot, '.generated-vectors.json'),
    routeCachePath: path.join(packageRoot, '.generated-route-cache.json'),
    embeddingModel: (
      env.EMBEDDING_MODEL || 'Xenova/paraphrase-multilingual-MiniLM-L12-v2'
    ).trim(),
    sessionStatePath: path.join(packageRoot, '.session-state.json'),
    environments: {
      local: localUrl,
      production: productionUrl,
    },
    roles: {
      root: {
        role: 'root',
        email: env.ROLE_ROOT_EMAIL || '',
        password: env.ROLE_ROOT_PASSWORD || '',
      },
      manager: {
        role: 'manager',
        email: env.ROLE_MANAGER_EMAIL || '',
        password: env.ROLE_MANAGER_PASSWORD || '',
      },
      operario: {
        role: 'operario',
        email: env.ROLE_OPERARIO_EMAIL || '',
        password: env.ROLE_OPERARIO_PASSWORD || '',
      },
    },
    defaults: {
      env: defaultEnv,
      role: defaultRole,
      lang: defaultLang,
    },
    allowWriteOnProduction: (env.ALLOW_WRITE_ON_PRODUCTION || 'false').toLowerCase() === 'true',
    localDb: {
      host: (env.LOCAL_DB_HOST || '127.0.0.1').trim(),
      port: Number(env.LOCAL_DB_PORT || '3306') || 3306,
      database: (env.LOCAL_DB_NAME || 'laborebox_db').trim(),
      user: (env.LOCAL_DB_USER || 'user').trim(),
      password: env.LOCAL_DB_PASSWORD || 'password',
      allowWrite: (env.LOCAL_DB_ALLOW_WRITE || 'false').toLowerCase() === 'true',
    },
    aiStudioUrl: (env.AI_STUDIO_URL || env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(
      /\/+$/,
      '',
    ),
    corsOrigin: (env.MCP_CORS_ORIGIN || 'http://localhost:4535').trim(),
    httpHost: env.MCP_HTTP_HOST || '127.0.0.1',
    httpPort: Number(env.MCP_HTTP_PORT || '3333') || 3333,
  };
}
