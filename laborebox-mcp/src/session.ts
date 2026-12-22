import fs from 'node:fs';
import {
  AppConfig,
  EnvironmentKey,
  normalizeEnvironment,
  normalizeRole,
  RoleKey,
} from './config.js';
import { HttpMethod } from './openapi.js';
import { sanitizeApiData } from './sanitizer.js';

export interface SessionState {
  env: EnvironmentKey;
  role: RoleKey;
  lang: string;
  accessToken: string | null;
  refreshToken: string | null;
  user: Record<string, unknown> | null;
  updatedAt: string | null;
}

export interface CallEndpointInput {
  method: HttpMethod;
  path: string;
  pathParams?: Record<string, string | number>;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
  confirmProductionWrite?: boolean;
  raw?: boolean;
  maxArrayItems?: number;
}

export interface CallEndpointResult {
  ok: boolean;
  status: number;
  method: HttpMethod;
  url: string;
  env: EnvironmentKey;
  role: RoleKey;
  lang: string;
  retriedAfterRefresh: boolean;
  data: unknown;
}

const WRITE_METHODS = new Set<HttpMethod>(['POST', 'PUT', 'PATCH', 'DELETE']);

export function maskToken(token: string | null): string | null {
  if (!token) return null;
  if (token.length <= 16) return '***';
  return `${token.slice(0, 10)}...${token.slice(-6)}`;
}

export class SessionManager {
  private state: SessionState;
  private readonly fetchImpl: typeof fetch;

  constructor(
    private readonly config: AppConfig,
    fetchImpl: typeof fetch = globalThis.fetch,
  ) {
    this.fetchImpl = fetchImpl;
    this.state = this.loadPersistedState();
  }

  getContextSummary(): Record<string, unknown> {
    return {
      env: this.state.env,
      baseUrl: this.config.environments[this.state.env],
      role: this.state.role,
      email: this.config.roles[this.state.role].email,
      lang: this.state.lang,
      authenticated: Boolean(this.state.accessToken),
      tokenPreview: maskToken(this.state.accessToken),
      hasRefreshToken: Boolean(this.state.refreshToken),
      user: this.state.user,
      updatedAt: this.state.updatedAt,
      allowWriteOnProduction: this.config.allowWriteOnProduction,
    };
  }

  async setContext(input: {
    env?: string;
    role?: string;
    lang?: string;
  }): Promise<Record<string, unknown>> {
    const nextEnv = input.env ? normalizeEnvironment(input.env) : this.state.env;
    const nextRole = input.role ? normalizeRole(input.role) : this.state.role;
    const nextLang = input.lang?.trim() || this.state.lang || this.config.defaults.lang;

    return this.login(nextEnv, nextRole, nextLang);
  }

  async login(
    env: EnvironmentKey = this.state.env,
    role: RoleKey = this.state.role,
    lang: string = this.state.lang,
  ): Promise<Record<string, unknown>> {
    const creds = this.config.roles[role];
    if (!creds.email || !creds.password) {
      throw new Error(
        `Faltan credenciales en .env para el rol "${role}" (ROLE_${role.toUpperCase()}_EMAIL / PASSWORD).`,
      );
    }

    const baseUrl = this.config.environments[env];
    const loginUrl = `${baseUrl}/api/auth/login`;

    const response = await this.fetchImpl(loginUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        LANG: lang,
      },
      body: JSON.stringify({
        email: creds.email,
        password: creds.password,
      }),
    });

    const payload = await this.parseResponseBody(response);
    if (!response.ok) {
      throw new Error(
        `Error de login (${response.status}) en ${loginUrl}: ${JSON.stringify(payload)}`,
      );
    }

    const envelope = payload as {
      error?: boolean;
      message?: string;
      data?: {
        access_token?: string;
        refresh_token?: string;
        user?: Record<string, unknown>;
      };
    };

    const accessToken = envelope?.data?.access_token;
    if (envelope?.error || !accessToken) {
      throw new Error(
        `Login rechazado en ${loginUrl}: ${envelope?.message || JSON.stringify(payload)}`,
      );
    }

    this.state = {
      env,
      role,
      lang,
      accessToken,
      refreshToken: envelope.data?.refresh_token ?? null,
      user: envelope.data?.user ?? null,
      updatedAt: new Date().toISOString(),
    };
    this.persistState();

    return {
      message: 'Autenticación exitosa y contexto guardado por defecto.',
      ...this.getContextSummary(),
    };
  }

  async refreshAccessToken(): Promise<void> {
    if (!this.state.refreshToken) {
      await this.login(this.state.env, this.state.role, this.state.lang);
      return;
    }

    const baseUrl = this.config.environments[this.state.env];
    const refreshUrl = `${baseUrl}/api/auth/refresh-token`;

    const response = await this.fetchImpl(refreshUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        LANG: this.state.lang,
      },
      body: JSON.stringify({
        refresh_token: this.state.refreshToken,
      }),
    });

    if (!response.ok) {
      await this.login(this.state.env, this.state.role, this.state.lang);
      return;
    }

    const payload = (await this.parseResponseBody(response)) as {
      error?: boolean;
      data?: {
        access_token?: string;
        refresh_token?: string;
        user?: Record<string, unknown>;
      };
    };

    if (payload?.error || !payload?.data?.access_token) {
      await this.login(this.state.env, this.state.role, this.state.lang);
      return;
    }

    this.state = {
      ...this.state,
      accessToken: payload.data.access_token,
      refreshToken: payload.data.refresh_token ?? this.state.refreshToken,
      user: payload.data.user ?? this.state.user,
      updatedAt: new Date().toISOString(),
    };
    this.persistState();
  }

  async callEndpoint(input: CallEndpointInput): Promise<CallEndpointResult> {
    const method = input.method.toUpperCase() as HttpMethod;

    if (
      this.state.env === 'production' &&
      WRITE_METHODS.has(method) &&
      !this.config.allowWriteOnProduction &&
      !input.confirmProductionWrite
    ) {
      throw new Error(
        `Bloqueado por seguridad: petición ${method} sobre entorno "production" (${this.config.environments.production}). Cambia a "local" con set_context o pasa confirmProductionWrite: true si realmente deseas modificar producción.`,
      );
    }

    const resolvedPath = this.interpolatePath(input.path, input.pathParams);
    const url = this.buildUrl(resolvedPath, input.query);

    const isAuthEndpoint =
      resolvedPath === '/api/auth/login' || resolvedPath === '/api/auth/refresh-token';

    if (!this.state.accessToken && !isAuthEndpoint) {
      await this.login(this.state.env, this.state.role, this.state.lang);
    }

    let retriedAfterRefresh = false;
    let response = await this.executeFetch(url, method, input.body, input.headers);

    if (response.status === 401 && !isAuthEndpoint) {
      retriedAfterRefresh = true;
      await this.refreshAccessToken();
      response = await this.executeFetch(url, method, input.body, input.headers);
    }

    const rawData = await this.parseResponseBody(response);
    const data = input.raw
      ? rawData
      : sanitizeApiData(rawData, { maxArrayItems: input.maxArrayItems });
    return {
      ok: response.ok,
      status: response.status,
      method,
      url,
      env: this.state.env,
      role: this.state.role,
      lang: this.state.lang,
      retriedAfterRefresh,
      data,
    };
  }

  private async executeFetch(
    url: string,
    method: HttpMethod,
    body?: unknown,
    extraHeaders?: Record<string, string>,
  ): Promise<Response> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      LANG: this.state.lang,
      ...extraHeaders,
    };

    if (this.state.accessToken) {
      headers.Authorization = `Bearer ${this.state.accessToken}`;
    }

    const init: RequestInit = {
      method,
      headers,
    };

    if (body !== undefined && method !== 'GET') {
      headers['Content-Type'] = headers['Content-Type'] || 'application/json';
      init.body = typeof body === 'string' ? body : JSON.stringify(body);
    }

    return this.fetchImpl(url, init);
  }

  private interpolatePath(
    apiPath: string,
    pathParams?: Record<string, string | number>,
  ): string {
    return apiPath.replace(/\{([^}]+)\}/g, (_match, paramName: string) => {
      const value = pathParams?.[paramName];
      if (value === undefined || value === null || value === '') {
        throw new Error(
          `Falta el parámetro de ruta requerido "{${paramName}}" en pathParams para ${apiPath}.`,
        );
      }
      return encodeURIComponent(String(value));
    });
  }

  private buildUrl(
    resolvedPath: string,
    query?: Record<string, string | number | boolean | undefined>,
  ): string {
    const baseUrl = this.config.environments[this.state.env];
    const normalizedPath = resolvedPath.startsWith('/') ? resolvedPath : `/${resolvedPath}`;
    const url = new URL(`${baseUrl}${normalizedPath}`);

    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url.toString();
  }

  private async parseResponseBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  private loadPersistedState(): SessionState {
    const fallback: SessionState = {
      env: this.config.defaults.env,
      role: this.config.defaults.role,
      lang: this.config.defaults.lang,
      accessToken: null,
      refreshToken: null,
      user: null,
      updatedAt: null,
    };

    try {
      if (!fs.existsSync(this.config.sessionStatePath)) {
        return fallback;
      }
      const raw = fs.readFileSync(this.config.sessionStatePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<SessionState>;
      return {
        env: parsed.env ? normalizeEnvironment(parsed.env) : fallback.env,
        role: parsed.role ? normalizeRole(parsed.role) : fallback.role,
        lang: parsed.lang || fallback.lang,
        accessToken: parsed.accessToken ?? null,
        refreshToken: parsed.refreshToken ?? null,
        user: parsed.user ?? null,
        updatedAt: parsed.updatedAt ?? null,
      };
    } catch {
      return fallback;
    }
  }

  private persistState(): void {
    fs.writeFileSync(
      this.config.sessionStatePath,
      JSON.stringify(this.state, null, 2),
      'utf8',
    );
  }
}
