const insuranceValues: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250
}

export function initialCap(items: { type: string }[]) {
  const capMultiplier = 2
  const insuranceSum = items.reduce((sum, item) => sum + insuranceValues[item.type], 0)
  return capMultiplier * insuranceSum
}

export function applyPolicyCap(policy: { remainingCap: number }, requestedPayout: number) {
  const payout = Math.min(policy.remainingCap, requestedPayout)
  policy.remainingCap -= payout
  return { payout, remainingCap: policy.remainingCap }
}
