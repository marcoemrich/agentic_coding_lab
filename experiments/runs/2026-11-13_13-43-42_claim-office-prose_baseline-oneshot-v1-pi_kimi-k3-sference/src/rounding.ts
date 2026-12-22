// Rounding "in the MHPCO's favor": premiums are rounded up, payouts down.
// A small epsilon guards against binary floating-point noise
// (e.g. 60 * 1.1 === 66.00000000000001 must still round to 66).
const EPSILON = 1e-9;

export function roundUp(amount: number): number {
  return Math.ceil(amount - EPSILON);
}

export function roundDown(amount: number): number {
  return Math.floor(amount + EPSILON);
}
