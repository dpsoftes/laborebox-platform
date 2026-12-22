import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  EnvironmentKey,
  MCP_SERVER_URL,
  STORAGE_KEYS,
  UserRoleKey,
} from '../config/test-profiles';
import { TestSessionService } from './test-session.service';

export interface LlmModelItem {
  name: string;
  size: number;
  modified_at?: string;
}

export interface McpToolCallTrace {
  tool: string;
  args: Record<string, unknown>;
  result: string;
  isError: boolean;
  durationMs: number;
}

export interface McpSessionInfo {
  env: EnvironmentKey;
  baseUrl: string;
  role: string;
  email?: string;
  authenticated: boolean;
}

export interface McpChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  toolCalls?: McpToolCallTrace[];
  cacheHit?: { query: string; similarity: number } | null;
  timestamp: string;
  error?: boolean;
}

function mapMcpRoleToUi(mcpRole: string): UserRoleKey {
  if (mcpRole === 'manager' || mcpRole === 'encargado') return 'encargado';
  if (mcpRole === 'operario') return 'operario';
  return 'root';
}

function mapUiRoleToMcp(uiRole: UserRoleKey): string {
  return uiRole === 'encargado' ? 'manager' : uiRole;
}

@Injectable({ providedIn: 'root' })
export class McpChatService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(TestSessionService);
  private nextId = 1;

  readonly models = signal<LlmModelItem[]>([]);
  readonly selectedModel = signal<string>(this.readStoredModel());
  readonly isLoadingModels = signal<boolean>(false);
  readonly isSending = signal<boolean>(false);
  readonly mcpOnline = signal<boolean>(false);
  readonly mcpSession = signal<McpSessionInfo | null>(null);
  readonly useCache = signal<boolean>(true);
  readonly cacheCount = signal<number>(0);
  readonly isClearingCache = signal<boolean>(false);
  readonly lastError = signal<string | null>(null);
  readonly messages = signal<McpChatMessage[]>([]);

  async loadModels(): Promise<void> {
    this.isLoadingModels.set(true);
    this.lastError.set(null);

    try {
      const [modelsRes, healthRes] = await Promise.all([
        firstValueFrom(
          this.http.get<{ llmUrl?: string; models: LlmModelItem[] }>(
            `${MCP_SERVER_URL}/llm/models`,
          ),
        ),
        firstValueFrom(
          this.http.get<{ session?: McpSessionInfo; routeCacheCount?: number }>(
            `${MCP_SERVER_URL}/health`,
          ),
        ).catch(() => null),
      ]);

      this.mcpOnline.set(true);
      if (healthRes?.session) {
        this.applyMcpSession(healthRes.session);
      }
      if (typeof healthRes?.routeCacheCount === 'number') {
        this.cacheCount.set(healthRes.routeCacheCount);
      }

      const list = modelsRes.models ?? [];
      this.models.set(list);

      const current = this.selectedModel();
      const exists = list.some((m) => m.name === current);
      if ((!current || !exists) && list.length > 0) {
        this.selectModel(list[0].name);
      }
    } catch (err) {
      this.mcpOnline.set(false);
      this.lastError.set(this.formatError(err));
    } finally {
      this.isLoadingModels.set(false);
    }
  }

  selectModel(modelName: string): void {
    this.selectedModel.set(modelName);
    try {
      localStorage.setItem(STORAGE_KEYS.LLM_MODEL, modelName);
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  clearChat(): void {
    this.messages.set([]);
    this.lastError.set(null);
  }

  setUseCache(enabled: boolean): void {
    this.useCache.set(enabled);
  }

  async clearRouteCache(): Promise<void> {
    if (this.isClearingCache()) return;
    this.isClearingCache.set(true);
    this.lastError.set(null);

    try {
      const res = await firstValueFrom(
        this.http.delete<{ cleared: number; count: number }>(`${MCP_SERVER_URL}/cache`),
      );
      this.cacheCount.set(res.count ?? 0);
    } catch (err) {
      this.lastError.set(this.formatError(err));
    } finally {
      this.isClearingCache.set(false);
    }
  }

  async sendMessage(rawText: string): Promise<void> {
    const text = rawText.trim();
    const model = this.selectedModel();
    if (!text || !model || this.isSending()) return;

    this.lastError.set(null);

    const history = this.messages()
      .filter((m) => !m.error)
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg: McpChatMessage = {
      id: this.nextId++,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };
    this.messages.update((list) => [...list, userMsg]);
    this.isSending.set(true);

    try {
      const activeMcp = this.mcpSession();
      const uiEnv = this.session.selectedEnv();
      const uiRole = mapUiRoleToMcp(this.session.selectedUserType());
      const sidebarChanged =
        !activeMcp || activeMcp.env !== uiEnv || activeMcp.role !== uiRole;

      const payload: Record<string, unknown> = {
        model,
        message: text,
        history,
        useCache: this.useCache(),
      };
      if (sidebarChanged) {
        payload['env'] = uiEnv;
        payload['role'] = uiRole;
      }

      const res = await firstValueFrom(
        this.http.post<{
          model: string;
          reply: string;
          toolCalls: McpToolCallTrace[];
          session?: McpSessionInfo;
          cacheHit?: { query: string; similarity: number } | null;
          cacheCount?: number;
        }>(`${MCP_SERVER_URL}/chat`, payload),
      );

      this.mcpOnline.set(true);
      if (res.session) {
        this.applyMcpSession(res.session);
      }
      if (typeof res.cacheCount === 'number') {
        this.cacheCount.set(res.cacheCount);
      }

      const assistantMsg: McpChatMessage = {
        id: this.nextId++,
        role: 'assistant',
        content: res.reply,
        model: res.model,
        toolCalls: res.toolCalls ?? [],
        cacheHit: res.cacheHit ?? null,
        timestamp: new Date().toLocaleTimeString(),
      };
      this.messages.update((list) => [...list, assistantMsg]);
    } catch (err) {
      const errText = this.formatError(err);
      this.lastError.set(errText);
      const errorMsg: McpChatMessage = {
        id: this.nextId++,
        role: 'assistant',
        content: errText,
        timestamp: new Date().toLocaleTimeString(),
        error: true,
      };
      this.messages.update((list) => [...list, errorMsg]);
    } finally {
      this.isSending.set(false);
    }
  }

  private applyMcpSession(info: McpSessionInfo): void {
    this.mcpSession.set(info);
    this.session.syncFromMcp(info.env, mapMcpRoleToUi(info.role));
  }

  private formatError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return `No se pudo conectar con laborebox-mcp (${MCP_SERVER_URL}). Arráncalo con: npm run start:http`;
      }
      const msg =
        typeof err.error === 'object' && err.error !== null && 'error' in err.error
          ? String((err.error as { error: unknown }).error)
          : err.statusText;
      return `HTTP ${err.status}: ${msg}`;
    }
    return err instanceof Error ? err.message : 'Error desconocido al comunicar con el MCP';
  }

  private readStoredModel(): string {
    try {
      return localStorage.getItem(STORAGE_KEYS.LLM_MODEL) ?? '';
    } catch {
      return '';
    }
  }
}
