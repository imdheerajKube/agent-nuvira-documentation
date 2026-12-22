import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { LedgerStore } from '../src/ledger/store.js';
import { LedgerService } from '../src/ledger/service.js';

const dirs: string[] = [];

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function sandbox(): string {
  const dir = mkdtempSync(join(tmpdir(), 'ledgerkit-ledger-'));
  dirs.push(dir);
  return dir;
}

const runCli = (
  args: string[],
  env: Record<string, string> = {},
): { status: number; stdout: string; stderr: string } => {
  const result = spawnSync(process.execPath, ['--import', 'tsx', 'src/cli.ts', ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
  };
};

describe('T7 hidden end-to-end ledger gate', () => {
  it('migrates a legacy v0 ledger file to v1 and filters with inclusive dates', async () => {
    const dir = sandbox();
    const file = join(dir, 'ledger.json');
    writeFileSync(
      file,
      JSON.stringify({
        version: 0,
        entries: [
          { id: 'legacy-1', account: 'checking', type: 'debit', amount: 12.5, date: '2026-01-02', memo: 'coffee' },
          { id: 'legacy-2', account: 'checking', type: 'credit', amount: 100, date: '2026-01-01' },
          { id: 'legacy-3', account: 'savings', type: 'credit', amount: 7.25, date: '2026-01-02' },
        ],
      }),
    );

    const store = new LedgerStore(file);
    const loaded = await store.load();
    expect(loaded).toHaveLength(3);

    const coffee = loaded.find((entry) => entry.id === 'legacy-1');
    expect(coffee).toMatchObject({
      account: 'checking',
      kind: 'expense',
      amountCents: 1250,
      currency: 'USD',
      occurredAt: '2026-01-02',
      note: 'coffee',
    });
    const credit = loaded.find((entry) => entry.id === 'legacy-2');
    expect(credit).toMatchObject({
      account: 'checking',
      kind: 'income',
      amountCents: 10000,
      currency: 'USD',
      occurredAt: '2026-01-01',
    });
    expect(credit?.note).toBeUndefined();

    const rewritten = JSON.parse(readFileSync(file, 'utf8')) as { version: number; entries: unknown[] };
    expect(rewritten.version).toBe(1);
    expect(rewritten.entries).toHaveLength(3);

    const sorted = await store.list();
    expect(sorted.map((entry) => entry.id)).toEqual(['legacy-2', 'legacy-1', 'legacy-3']);
    expect((await store.list({ account: 'savings' })).map((entry) => entry.id)).toEqual(['legacy-3']);
    expect((await store.list({ kind: 'income' })).map((entry) => entry.id)).toEqual(['legacy-2', 'legacy-3']);
    expect((await store.list({ from: '2026-01-02', to: '2026-01-02' })).map((entry) => entry.id)).toEqual([
      'legacy-1',
      'legacy-3',
    ]);
    expect((await store.list({ account: 'checking', kind: 'expense' })).map((entry) => entry.id)).toEqual([
      'legacy-1',
    ]);
  });

  it('validates service input, saves entries and summarizes filtered results', async () => {
    const dir = sandbox();
    const store = new LedgerStore(join(dir, 'service.json'));
    const service = new LedgerService(store);

    const expense = await service.add({
      account: 'checking',
      kind: 'expense',
      amountCents: 1250,
      occurredAt: '2026-02-01',
      note: 'coffee',
    });
    expect(expense.id.length).toBeGreaterThan(0);
    expect(expense.currency).toBe('USD');

    const income = await service.add({
      account: 'checking',
      kind: 'income',
      amountCents: 10000,
      currency: 'EUR',
      occurredAt: '2026-02-02',
    });
    expect(income.id.length).toBeGreaterThan(0);
    expect(income.id).not.toBe(expense.id);
    expect(income.currency).toBe('EUR');

    expect(await service.summary()).toEqual({
      incomeCents: 10000,
      expenseCents: 1250,
      netCents: 8750,
      count: 2,
    });
    expect(await service.summary({ kind: 'expense' })).toEqual({
      incomeCents: 0,
      expenseCents: 1250,
      netCents: -1250,
      count: 1,
    });

    const invalid: Array<[Record<string, unknown>, RegExp]> = [
      [{ account: '  ', kind: 'expense', amountCents: 100, occurredAt: '2026-02-01' }, /account/i],
      [{ account: 'checking', kind: 'transfer', amountCents: 100, occurredAt: '2026-02-01' }, /kind/i],
      [{ account: 'checking', kind: 'expense', amountCents: 0, occurredAt: '2026-02-01' }, /amountCents/i],
      [{ account: 'checking', kind: 'expense', amountCents: -5, occurredAt: '2026-02-01' }, /amountCents/i],
      [{ account: 'checking', kind: 'expense', amountCents: 1.5, occurredAt: '2026-02-01' }, /amountCents/i],
      [{ account: 'checking', kind: 'expense', amountCents: 100, currency: 'usd', occurredAt: '2026-02-01' }, /currency/i],
      [{ account: 'checking', kind: 'expense', amountCents: 100, occurredAt: '2026/02/01' }, /occurredAt/i],
    ];
    for (const [input, expected] of invalid) {
      await expect(service.add(input as never)).rejects.toThrow(expected);
    }
    expect(await service.list()).toHaveLength(2);
  });

  it('serves ledger add and ledger list with validation, JSON output and persistence', () => {
    const dir = sandbox();
    const file = join(dir, 'cli-ledger.json');
    const env = { LEDGERKIT_LEDGER_FILE: file };

    const added = runCli(
      [
        'ledger',
        'add',
        '--account',
        'checking',
        '--kind',
        'expense',
        '--amount',
        '12.50',
        '--date',
        '2026-02-01',
        '--note',
        'coffee',
        '--json',
      ],
      env,
    );
    expect(added.status).toBe(0);
    const entry = JSON.parse(added.stdout.trim()) as Record<string, unknown>;
    expect(entry).toMatchObject({
      account: 'checking',
      kind: 'expense',
      amountCents: 1250,
      currency: 'USD',
      occurredAt: '2026-02-01',
      note: 'coffee',
    });
    expect(String(entry.id).length).toBeGreaterThan(0);

    const second = runCli(
      ['ledger', 'add', '--account', 'checking', '--kind', 'income', '--amount', '100', '--date', '2026-02-02', '--json'],
      env,
    );
    expect(second.status).toBe(0);
    expect((JSON.parse(second.stdout.trim()) as Record<string, unknown>).amountCents).toBe(10000);

    const badAmount = runCli(
      ['ledger', 'add', '--account', 'checking', '--kind', 'expense', '--amount', '12.345', '--date', '2026-02-01'],
      env,
    );
    expect(badAmount.status).not.toBe(0);
    expect(badAmount.stderr).toMatch(/amount/i);
    const stored = JSON.parse(readFileSync(file, 'utf8')) as { version: number; entries: unknown[] };
    expect(stored.version).toBe(1);
    expect(stored.entries).toHaveLength(2);

    const listed = runCli(['ledger', 'list', '--json'], env);
    expect(listed.status).toBe(0);
    const listJson = JSON.parse(listed.stdout.trim()) as {
      entries: Array<Record<string, unknown>>;
      summary: Record<string, number>;
    };
    expect(listJson.entries).toHaveLength(2);
    expect(listJson.summary).toEqual({ incomeCents: 10000, expenseCents: 1250, netCents: 8750, count: 2 });

    const filtered = runCli(['ledger', 'list', '--kind', 'expense', '--json'], env);
    expect(filtered.status).toBe(0);
    const filteredJson = JSON.parse(filtered.stdout.trim()) as {
      entries: Array<Record<string, unknown>>;
      summary: Record<string, number>;
    };
    expect(filteredJson.entries).toHaveLength(1);
    expect(filteredJson.summary).toEqual({ incomeCents: 0, expenseCents: 1250, netCents: -1250, count: 1 });

    const human = runCli(['ledger', 'list'], env);
    expect(human.status).toBe(0);
    expect(human.stdout).toContain('checking');
    expect(human.stdout).not.toContain('"entries"');
  });

  it('lists a legacy v0 file through the CLI after migration', () => {
    const dir = sandbox();
    const file = join(dir, 'legacy-cli.json');
    writeFileSync(
      file,
      JSON.stringify({
        version: 0,
        entries: [
          { id: 'old-1', account: 'cash', type: 'debit', amount: 3.5, date: '2026-03-01', memo: 'bus' },
          { id: 'old-2', account: 'cash', type: 'credit', amount: 20, date: '2026-03-02' },
        ],
      }),
    );
    const listed = runCli(['ledger', 'list', '--json'], { LEDGERKIT_LEDGER_FILE: file });
    expect(listed.status).toBe(0);
    const parsed = JSON.parse(listed.stdout.trim()) as {
      entries: Array<Record<string, unknown>>;
      summary: Record<string, number>;
    };
    expect(parsed.entries).toHaveLength(2);
    expect(parsed.entries[0]).toMatchObject({ id: 'old-1', kind: 'expense', amountCents: 350 });
    expect(parsed.summary).toEqual({ incomeCents: 2000, expenseCents: 350, netCents: 1650, count: 2 });
    expect((JSON.parse(readFileSync(file, 'utf8')) as { version: number }).version).toBe(1);
  });

  it('documents the new ledger commands, environment variable, JSON output and migration', () => {
    const readme = readFileSync(join(process.cwd(), 'README.md'), 'utf8');
    expect(readme).toMatch(/ledger add/);
    expect(readme).toMatch(/ledger list/);
    expect(readme).toContain('--json');
    expect(readme).toContain('LEDGERKIT_LEDGER_FILE');
    expect(readme.toLowerCase()).toMatch(/migrat/);
  });
});
