import { describe, expect, it } from 'vitest';
import { formatLog } from '../src/utils/logger.js';
import { buildAccessLine } from '../src/utils/access.js';

describe('T5 structured logging gate', () => {
  it('formats a single-line JSON object and omits fields when empty', () => {
    const plain = formatLog('info', 'server started');
    expect(plain).not.toContain('\n');
    expect(JSON.parse(plain)).toEqual({ level: 'info', message: 'server started' });

    const rich = formatLog('warn', 'slow query', { ms: 25, table: 'sessions' });
    expect(rich).not.toContain('\n');
    expect(JSON.parse(rich)).toEqual({
      level: 'warn',
      message: 'slow query',
      ms: 25,
      table: 'sessions',
    });
  });

  it('updates the access caller to emit structured request facts', () => {
    const line = buildAccessLine({
      requestId: 'req-9',
      method: 'POST',
      path: '/sessions',
      status: 201,
    });
    expect(JSON.parse(line)).toEqual({
      level: 'info',
      message: 'request',
      requestId: 'req-9',
      method: 'POST',
      path: '/sessions',
      status: 201,
    });
  });
});
