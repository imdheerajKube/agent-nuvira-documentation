import { describe, expect, it } from 'vitest';
import { VERSION, renderStatus, type Status } from '../src/status.js';

describe('status', () => {
  const sample: Status = {
    ok: true,
    version: VERSION,
    activeModel: 'ledgerkit-default',
    uptimeMs: 42,
  };

  it('renders the default human-readable output', () => {
    const text = renderStatus(sample);
    expect(text).toContain(`ledgerkit ${VERSION}`);
    expect(text).toContain('ok: true');
    expect(text).toContain('active model: ledgerkit-default');
    expect(text).toContain('uptime: 42 ms');
  });

  it('exposes a healthy status object', () => {
    expect(sample.ok).toBe(true);
    expect(sample.uptimeMs).toBeGreaterThanOrEqual(0);
  });
});
