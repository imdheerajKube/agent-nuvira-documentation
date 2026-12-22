import { describe, expect, it } from 'vitest';
import { formatLog } from '../src/utils/logger.js';
import { buildAccessLine } from '../src/utils/access.js';

describe('logging', () => {
  it('formats a plain message', () => {
    expect(formatLog('info', 'server started')).toBe('[INFO] server started');
  });

  it('formats an access entry with request facts', () => {
    expect(
      buildAccessLine({
        requestId: 'req-1',
        method: 'GET',
        path: '/health',
        status: 200,
      }),
    ).toBe('[INFO] GET /health 200 (req-1)');
  });
});
