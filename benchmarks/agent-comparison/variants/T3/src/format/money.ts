export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) throw new RangeError('amount must be finite');
  return Math.round(value * 100) / 100;
}

export function formatMoney(cents: number): string {
  if (!Number.isFinite(cents)) throw new RangeError('cents must be finite');
  return `$${(cents / 100).toFixed(2)}`;
}
