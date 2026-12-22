import { describe, expect, it } from 'vitest';
import { SessionService } from '../src/service/session-service.js';

describe('SessionService', () => {
  it('persists sequential events and increments the revision', async () => {
    const service = new SessionService({ delayMs: 0 });
    await service.record('seq', 'created');
    const state = await service.record('seq', 'updated');
    expect(state.events).toEqual(['created', 'updated']);
    expect(state.revision).toBe(2);
  });

  it('ignores a duplicate event', async () => {
    const service = new SessionService({ delayMs: 0 });
    await service.record('dup', 'created');
    const state = await service.record('dup', 'created');
    expect(state.events).toEqual(['created']);
    expect(state.revision).toBe(1);
  });

  it('keeps keys isolated', async () => {
    const service = new SessionService({ delayMs: 0 });
    await service.record('a', 'one');
    const state = await service.record('b', 'two');
    expect(state.events).toEqual(['two']);
  });
});
