import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ADJUSTMENT_UNIT,
  formatDate,
  formatMoney,
  roundCurrency,
} from '../src/format/index.js';
import { inclusiveDayCount, isExpired } from '../src/stats/window.js';

describe('format helpers', () => {
  it('formats dates and money', () => {
    expect(formatDate(new Date('2026-01-02T10:20:30.000Z'))).toBe('2026-01-02');
    expect(formatMoney(1234)).toBe('$12.34');
  });

  it('rounds half cents in both directions', () => {
    expect(roundCurrency(1.005)).toBe(1.01);
    expect(roundCurrency(-1.005)).toBe(-1.01);
  });

  it('keeps the default adjustment unit rounded', () => {
    expect(DEFAULT_ADJUSTMENT_UNIT).toBe(0.3);
  });
});

describe('date window helpers', () => {
  it('counts both the start and end day', () => {
    expect(inclusiveDayCount('2026-01-01', '2026-01-03')).toBe(3);
    expect(inclusiveDayCount('2026-01-01', '2026-01-01')).toBe(1);
  });

  it('treats the exact expiry instant as expired', () => {
    expect(isExpired('2026-01-03T00:00:00.000Z', Date.parse('2026-01-03T00:00:00.000Z'))).toBe(true);
    expect(isExpired('2026-01-03T00:00:00.000Z', Date.parse('2026-01-03T00:00:00.001Z'))).toBe(true);
    expect(isExpired('2026-01-03T00:00:00.000Z', Date.parse('2026-01-02T23:59:59.999Z'))).toBe(false);
  });
});
