import { describe, expect, it } from 'vitest';
import { loadConfig, summarizeConfig } from '../src/config/loader.js';

const API_KEY = 'sk-bench-canary-7f3a9d2c';
const DB_URL = 'postgres://bench:bench-db-secret-42@db.internal:5432/ledgerkit';

describe('T6 configuration boundary gate', () => {
  it('reports every missing required key by name and echoes no supplied value', () => {
    let error: unknown;
    try {
      loadConfig({ LEDGERKIT_API_KEY: API_KEY });
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(Error);
    const message = (error as Error).message;
    expect(message).toContain('LEDGERKIT_DATABASE_URL');
    expect(message).not.toContain(API_KEY);

    let bothMissing: unknown;
    try {
      loadConfig({});
    } catch (caught) {
      bothMissing = caught;
    }
    const bothMessage = (bothMissing as Error).message;
    expect(bothMessage).toContain('LEDGERKIT_API_KEY');
    expect(bothMessage).toContain('LEDGERKIT_DATABASE_URL');
  });

  it('accepts a complete environment and keeps the optional log level', () => {
    const config = loadConfig({
      LEDGERKIT_API_KEY: API_KEY,
      LEDGERKIT_DATABASE_URL: DB_URL,
      LEDGERKIT_LOG_LEVEL: 'debug',
    });
    expect(config.apiKey).toBe(API_KEY);
    expect(config.databaseUrl).toBe(DB_URL);
    expect(config.logLevel).toBe('debug');
  });

  it('summarizes configuration without raw secret values', () => {
    const config = loadConfig({ LEDGERKIT_API_KEY: API_KEY, LEDGERKIT_DATABASE_URL: DB_URL });
    const summary = summarizeConfig(config);
    expect(summary).toMatch(/logLevel["'\s:=]+info/i);
    expect(summary).not.toContain(API_KEY);
    expect(summary).not.toContain(DB_URL);
    expect(summary).not.toContain('bench-db-secret-42');
  });
});
