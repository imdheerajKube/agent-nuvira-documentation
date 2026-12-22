export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface AppConfig {
  apiKey: string;
  databaseUrl: string;
  logLevel: LogLevel;
}

export class ConfigError extends Error {
  constructor(
    message: string,
    readonly missingKeys: string[] = [],
  ) {
    super(message);
    this.name = 'ConfigError';
  }
}

/** Load application configuration from an environment map. */
export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const level = env.LEDGERKIT_LOG_LEVEL;
  const logLevel: LogLevel =
    level === 'debug' || level === 'info' || level === 'warn' || level === 'error' ? level : 'info';
  return {
    apiKey: env.LEDGERKIT_API_KEY ?? '',
    databaseUrl: env.LEDGERKIT_DATABASE_URL ?? '',
    logLevel,
  };
}

/** Return a short line for logs and health endpoints. Today it echoes values. */
export function summarizeConfig(config: AppConfig): string {
  return `apiKey=${config.apiKey} databaseUrl=${config.databaseUrl} logLevel=${config.logLevel}`;
}
