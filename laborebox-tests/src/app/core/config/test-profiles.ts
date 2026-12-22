export type EnvironmentKey = 'production' | 'local';
export type UserRoleKey = 'encargado' | 'operario' | 'root';

export interface TestEnvironment {
  key: EnvironmentKey;
  label: string;
  apiUrl: string;
}

export interface TestUserProfile {
  key: UserRoleKey;
  label: string;
  email: string;
  password: string;
}

export interface ApiEnvelope<T> {
  error: boolean;
  message: string;
  data: T;
}

export interface LoginSessionData {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  user: Record<string, unknown>;
}

export const MCP_SERVER_URL = 'http://127.0.0.1:3333';

export const STORAGE_KEYS = {
  ENV: 'laborebox_tests_env',
  USER_TYPE: 'laborebox_tests_user_type',
  LLM_MODEL: 'laborebox_tests_llm_model',
} as const;

export const TEST_ENVIRONMENTS: Record<EnvironmentKey, TestEnvironment> = {
  production: {
    key: 'production',
    label: 'Producción',
    apiUrl: 'https://api.laborebox.bluumi.net',
  },
  local: {
    key: 'local',
    label: 'Local',
    apiUrl: 'http://localhost',
  },
};

export const TEST_USER_PROFILES: Record<UserRoleKey, TestUserProfile> = {
  encargado: {
    key: 'encargado',
    label: 'Encargado',
    email: 'yo@mail.com',
    password: '123456789',
  },
  operario: {
    key: 'operario',
    label: 'Operario',
    email: 'yo@mail.com',
    password: '123456789',
  },
  root: {
    key: 'root',
    label: 'Root',
    email: 'admin@laborebox.com',
    password: 'password',
  },
};

export const ENVIRONMENT_LIST: TestEnvironment[] = [
  TEST_ENVIRONMENTS.production,
  TEST_ENVIRONMENTS.local,
];

export const USER_PROFILE_LIST: TestUserProfile[] = [
  TEST_USER_PROFILES.encargado,
  TEST_USER_PROFILES.operario,
  TEST_USER_PROFILES.root,
];
