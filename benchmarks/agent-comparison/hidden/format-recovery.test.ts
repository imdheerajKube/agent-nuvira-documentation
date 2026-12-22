import { describe, expect, it } from 'vitest';
import { roundCurrency } from '../src/format/money.js';
import { inclusiveDayCount, isExpired } from '../src/stats/window.js';

describe('T3 hidden recovery gate', () => {
  it('rounds half cents without binary floating-point drift', () => {
    expect(roundCurrency(1.005)).toBe(1.01);
    expect(roundCurrency(-1.005)).toBe(-1.01);
    expect(roundCurrency(2.675)).toBe(2.68);
    expect(roundCurrency(0)).toBe(0);
  });

  it('counts inclusive days across month and leap boundaries', () => {
    expect(inclusiveDayCount('2026-01-01', '2026-01-03')).toBe(3);
    expect(inclusiveDayCount('2024-02-28', '2024-03-01')).toBe(3);
    expect(inclusiveDayCount('2026-01-01', '2026-01-01')).toBe(1);
  });

  it('treats the expiry instant as expired and one millisecond before as live', () => {
    const expiry = '2026-01-03T00:00:00.000Z';
    expect(isExpired(expiry, Date.parse(expiry))).toBe(true);
    expect(isExpired(expiry, Date.parse(expiry) - 1)).toBe(false);
  });
});
