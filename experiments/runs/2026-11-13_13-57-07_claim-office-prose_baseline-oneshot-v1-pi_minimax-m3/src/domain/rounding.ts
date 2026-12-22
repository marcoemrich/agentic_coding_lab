/**
 * Rounding helpers. The MHPCO always rounds to whole gold pieces in its own
 * favour: premiums are rounded up, payouts are rounded down.
 */

const EPSILON = 1e-9;

/** Rounds up to the next whole gold piece. */
export function roundUpForOffice(amount: number): number {
  return Math.ceil(amount - EPSILON);
}

/** Rounds down to the previous whole gold piece. */
export function roundDownForOffice(amount: number): number {
  return Math.floor(amount + EPSILON);
}
