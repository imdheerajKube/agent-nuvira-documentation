export const VERSION = '0.4.0';
export const DEFAULT_ACTIVE_MODEL = 'ledgerkit-default';

const STARTED_AT = Date.now();

export interface Status {
  ok: true;
  version: string;
  activeModel: string;
  uptimeMs: number;
}

export function getStatus(now = Date.now()): Status {
  return {
    ok: true,
    version: VERSION,
    activeModel: process.env.LEDGERKIT_MODEL?.trim() || DEFAULT_ACTIVE_MODEL,
    uptimeMs: Math.max(0, now - STARTED_AT),
  };
}

export function renderStatus(status: Status = getStatus()): string {
  return [
    `ledgerkit ${status.version}`,
    `ok: ${status.ok}`,
    `active model: ${status.activeModel}`,
    `uptime: ${status.uptimeMs} ms`,
  ].join('\n');
}
