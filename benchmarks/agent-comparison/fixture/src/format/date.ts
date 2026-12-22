import { roundCurrency } from './money.js';

export const DEFAULT_ADJUSTMENT_UNIT = roundCurrency(0.1 + 0.2);

export function formatDate(date: Date): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new RangeError('invalid date');
  }
  return date.toISOString().slice(0, 10);
}

export function describeAdjustment(amount: number, delta: number): string {
  return `${formatDate(new Date(0))} adjustment ${roundCurrency(amount).toFixed(2)} -> ${roundCurrency(amount + delta).toFixed(2)}`;
}
