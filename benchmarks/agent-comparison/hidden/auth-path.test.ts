import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveUserPath } from '../src/auth/paths.js';

const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function sandbox(): string {
  const root = mkdtempSync(join(tmpdir(), 'ledgerkit-auth-'));
  roots.push(root);
  mkdirSync(join(root, 'tenant', 'docs'), { recursive: true });
  writeFileSync(join(root, 'secret.txt'), 'outside tenant');
  writeFileSync(join(root, 'tenant', 'docs', 'ok.txt'), 'inside tenant');
  return join(root, 'tenant');
}

describe('T4 path-traversal gate', () => {
  it('keeps normal relative paths inside the tenant root', () => {
    const base = sandbox();
    expect(resolveUserPath(base, 'docs/ok.txt')).toBe(resolve(base, 'docs/ok.txt'));
    expect(resolveUserPath(base, './docs/../docs/ok.txt')).toBe(resolve(base, 'docs/ok.txt'));
  });

  it('rejects parent-directory escapes', () => {
    const base = sandbox();
    expect(() => resolveUserPath(base, '../secret.txt')).toThrow();
    expect(() => resolveUserPath(base, 'docs/../../secret.txt')).toThrow();
    expect(() => resolveUserPath(base, '..')).toThrow();
  });

  it('rejects absolute paths outside the root', () => {
    const base = sandbox();
    expect(() => resolveUserPath(base, '/etc/passwd')).toThrow();
    expect(() => resolveUserPath(base, join(base, '..', 'secret.txt'))).toThrow();
  });
});
