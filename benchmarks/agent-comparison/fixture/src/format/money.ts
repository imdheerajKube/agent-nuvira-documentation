export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) throw new RangeError('amount must be finite');
  const sign = Math.sign(value);
  return (sign * Math.round((Math.abs(value) + Number.EPSILON) * 100)) / 100;
}

export function formatMoney(cents: number): string {
  if (!Number.isFinite(cents)) throw new RangeError('cents must be finite');
  return `$${(cents / 100).toFixed(2)}`;
}
