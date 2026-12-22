export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogFields = Record<string, unknown>;

/**
 * Format one log line. Today this is a plain text format and ignores fields.
 */
export function formatLog(level: LogLevel, message: string, _fields?: LogFields): string {
  return `[${level.toUpperCase()}] ${message}`;
}
