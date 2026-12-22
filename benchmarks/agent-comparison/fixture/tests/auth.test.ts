import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveUserPath, validateRole } from '../src/auth/paths.js';

describe('auth helpers', () => {
  it('resolves a normal child path', () => {
    const base = resolve('/tmp/ledgerkit-tenant');
    expect(resolveUserPath(base, 'docs/report.txt')).toBe(resolve(base, 'docs/report.txt'));
  });

  it('rejects an empty path', () => {
    expect(() => resolveUserPath('/tmp/ledgerkit-tenant', '  ')).toThrow();
  });

  it('accepts only known roles', () => {
    expect(validateRole('admin')).toBe(true);
    expect(validateRole('viewer')).toBe(true);
    expect(validateRole('owner')).toBe(false);
  });
});
