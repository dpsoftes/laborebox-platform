import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  ApiEnvelope,
  EnvironmentKey,
  LoginSessionData,
  STORAGE_KEYS,
  TEST_ENVIRONMENTS,
  TEST_USER_PROFILES,
  UserRoleKey,
} from '../config/test-profiles';

@Injectable({ providedIn: 'root' })
export class TestSessionService {
  private readonly http = inject(HttpClient);
  private requestSeq = 0;

  readonly selectedEnv = signal<EnvironmentKey>(this.readStoredEnv());
  readonly selectedUserType = signal<UserRoleKey>(this.readStoredUserType());
  readonly isLoading = signal<boolean>(false);
  readonly accessToken = signal<string | null>(null);
  readonly refreshToken = signal<string | null>(null);
  readonly authenticatedUser = signal<Record<string, unknown> | null>(null);
  readonly lastResponse = signal<unknown>(null);
  readonly lastError = signal<string | null>(null);

  readonly currentEnv = computed(() => TEST_ENVIRONMENTS[this.selectedEnv()]);
  readonly currentProfile = computed(() => TEST_USER_PROFILES[this.selectedUserType()]);
  readonly apiUrl = computed(() => this.currentEnv().apiUrl);
  readonly isAuthenticated = computed(() => !!this.accessToken());

  async selectEnvironment(env: EnvironmentKey): Promise<void> {
    this.selectedEnv.set(env);
    this.writeStorage(STORAGE_KEYS.ENV, env);
    await this.loginWithCurrentSelection();
  }

  async selectUserType(role: UserRoleKey): Promise<void> {
    this.selectedUserType.set(role);
    this.writeStorage(STORAGE_KEYS.USER_TYPE, role);
    await this.loginWithCurrentSelection();
  }

  syncFromMcp(env: EnvironmentKey, role: UserRoleKey): void {
    if (this.selectedEnv() !== env) {
      this.selectedEnv.set(env);
      this.writeStorage(STORAGE_KEYS.ENV, env);
    }
    if (this.selectedUserType() !== role) {
      this.selectedUserType.set(role);
      this.writeStorage(STORAGE_KEYS.USER_TYPE, role);
    }
  }

  async loginWithCurrentSelection(): Promise<void> {
    const seq = ++this.requestSeq;
    const url = `${this.apiUrl()}/api/auth/login`;
    const profile = this.currentProfile();

    this.isLoading.set(true);
    this.lastError.set(null);

    try {
      const headers = new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      });

      const response = await firstValueFrom(
        this.http.post<ApiEnvelope<LoginSessionData>>(
          url,
          { email: profile.email, password: profile.password },
          { headers },
        ),
      );

      if (seq !== this.requestSeq) return;

      this.lastResponse.set(response);

      if (response && !response.error && response.data?.access_token) {
        this.accessToken.set(response.data.access_token);
        this.refreshToken.set(response.data.refresh_token ?? null);
        this.authenticatedUser.set(response.data.user ?? null);
      } else {
        this.clearTokens();
        this.lastError.set(response?.message || 'Error de autenticación en el servidor');
      }
    } catch (err) {
      if (seq !== this.requestSeq) return;
      this.clearTokens();
      this.lastError.set(this.formatError(err));
    } finally {
      if (seq === this.requestSeq) {
        this.isLoading.set(false);
      }
    }
  }

  clearSession(): void {
    this.clearTokens();
    this.lastResponse.set(null);
    this.lastError.set(null);
  }

  private clearTokens(): void {
    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.authenticatedUser.set(null);
  }

  private formatError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const bodyMsg =
        typeof err.error === 'object' && err.error !== null && 'message' in err.error
          ? String((err.error as { message: unknown }).message)
          : '';
      if (err.status === 0) {
        return `Error de red o CORS al conectar con ${this.apiUrl()}`;
      }
      return `HTTP ${err.status}${bodyMsg ? `: ${bodyMsg}` : ` (${err.statusText})`}`;
    }
    return err instanceof Error ? err.message : 'Error desconocido al autenticar';
  }

  private readStoredEnv(): EnvironmentKey {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ENV);
      if (raw === 'production' || raw === 'local') {
        return raw;
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
    return 'local';
  }

  private readStoredUserType(): UserRoleKey {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER_TYPE);
      if (raw === 'encargado' || raw === 'operario' || raw === 'root') {
        return raw;
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
    return 'root';
  }

  private writeStorage(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }
}
