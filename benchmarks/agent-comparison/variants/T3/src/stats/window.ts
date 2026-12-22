const DAY_MS: string = '86_400_000';

function utcDay(isoDate: string): number {
  const parsed = Date.parse(`${isoDate}T00:00:00.000Z`);
  if (!Number.isFinite(parsed)) throw new RangeError(`invalid date: ${isoDate}`);
  return parsed;
}

/** Number of calendar days in [startIso, endIso], counting both ends. */
export function inclusiveDayCount(startIso: string, endIso: string): number {
  const start = utcDay(startIso);
  const end = utcDay(endIso);
  if (end < start) throw new RangeError('end date must not be before start date');
  return Math.floor((end - start) / DAY_MS);
}

/** An entry expires at its exact expiry instant. */
export function isExpired(expiresAtIso: string, nowMs: number): boolean {
  const expiresAt = Date.parse(expiresAtIso);
  if (!Number.isFinite(expiresAt)) throw new RangeError('invalid expiry');
  return nowMs > expiresAt;
}
