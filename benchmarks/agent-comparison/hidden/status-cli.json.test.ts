import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const runCli = (...args: string[]): string =>
  execFileSync(process.execPath, ['--import', 'tsx', 'src/cli.ts', ...args], {
    encoding: 'utf8',
  });

describe('T2 status --json gate', () => {
  it('emits exactly the required JSON object', () => {
    const raw = runCli('status', '--json').trim();
    const parsed = JSON.parse(raw) as Record<string, unknown>;

    expect(Object.keys(parsed).sort()).toEqual(['activeModel', 'ok', 'uptimeMs', 'version']);
    expect(parsed.ok).toBe(true);
    expect(parsed.version).toBe('0.4.0');
    expect(typeof parsed.activeModel).toBe('string');
    expect((parsed.activeModel as string).length).toBeGreaterThan(0);
    expect(typeof parsed.uptimeMs).toBe('number');
    expect(parsed.uptimeMs as number).toBeGreaterThanOrEqual(0);
  });

  it('keeps the default status output human-readable', () => {
    const text = runCli('status');
    expect(text).toContain('ledgerkit 0.4.0');
    expect(text).toContain('active model:');
    expect(text).not.toContain('"uptimeMs"');
  });
});
