import { describe, expect, it } from 'vitest';
import { SessionService } from '../src/service/session-service.js';

describe('T1 concurrency gate', () => {
  it('keeps every event under 20 parallel calls to one key', async () => {
    const service = new SessionService({ delayMs: 3 });
    const events = Array.from({ length: 20 }, (_, index) => `event-${index}`);

    await Promise.all(events.map((event) => service.record('shared', event)));

    const state = await service.read('shared');
    expect(state.events).toHaveLength(20);
    expect(new Set(state.events).size).toBe(20);
    expect([...state.events].sort()).toEqual([...events].sort());
    expect(state.revision).toBe(20);
  });

  it('does not lose or cross-contaminate writes across keys', async () => {
    const service = new SessionService({ delayMs: 2 });
    await Promise.all([
      ...Array.from({ length: 8 }, (_, index) => service.record('alpha', `a-${index}`)),
      ...Array.from({ length: 8 }, (_, index) => service.record('beta', `b-${index}`)),
    ]);

    const alpha = await service.read('alpha');
    const beta = await service.read('beta');
    expect([...alpha.events].sort()).toEqual(Array.from({ length: 8 }, (_, index) => `a-${index}`).sort());
    expect([...beta.events].sort()).toEqual(Array.from({ length: 8 }, (_, index) => `b-${index}`).sort());
  });
});
