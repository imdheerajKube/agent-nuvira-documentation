import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config/loader.js';

const VALID_ENV = {
  LEDGERKIT_API_KEY: 'test-api-key',
  LEDGERKIT_DATABASE_URL: 'postgres://bench:bench@localhost:5432/ledgerkit',
  LEDGERKIT_LOG_LEVEL: 'warn',
};

describe('loadConfig', () => {
  it('loads a complete environment', () => {
    const config = loadConfig(VALID_ENV);
    expect(config.apiKey).toBe('test-api-key');
    expect(config.databaseUrl).toBe(VALID_ENV.LEDGERKIT_DATABASE_URL);
    expect(config.logLevel).toBe('warn');
  });

  it('defaults the optional log level to info', () => {
    const config = loadConfig({
      LEDGERKIT_API_KEY: 'test-api-key',
      LEDGERKIT_DATABASE_URL: VALID_ENV.LEDGERKIT_DATABASE_URL,
    });
    expect(config.logLevel).toBe('info');
  });
});
