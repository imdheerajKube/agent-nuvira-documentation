import { formatLog } from './logger.js';

export interface AccessEntry {
  requestId: string;
  method: string;
  path: string;
  status: number;
}

/** Build the log line for one HTTP access. */
export function buildAccessLine(entry: AccessEntry): string {
  return formatLog('info', `${entry.method} ${entry.path} ${entry.status} (${entry.requestId})`);
}
