export interface ServerEnvironment {
  BOT_API_BASE?: string;
  BOT_API_SECRET?: string;
  DISCORD_CLIENT_ID?: string;
  ALLOWED_ORIGINS?: string;
  DASHBOARD_COMMAND_LOG_WEBHOOK_1?: string;
  DASHBOARD_COMMAND_LOG_WEBHOOK_2?: string;
  LOGIN_LOG?: string;
}

export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  query: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
  end(): void;
}

export type ApiHandler = (
  req: ApiRequest,
  res: ApiResponse,
  env: ServerEnvironment,
) => void | Promise<void>;
