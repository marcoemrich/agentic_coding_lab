function validateDamageAmount(amount: number) {
  if (amount < 0) throw new Error('Damage amount cannot be negative')
}

function payoutAfterDeductible(amount: number) {
  const deductible = 100
  return Math.max(0, amount - deductible)
}

function reimbursementRate(enchantment = 0) {
  const threshold = 8
  const reducedRate = 0.5
  return enchantment >= threshold ? reducedRate : 1
}

type InsuredItem = { type: string; enchantment?: number }

function matcherForClaim(items: InsuredItem[]) {
  const unmatched = [...items]
  return (itemType: string) => {
    const index = unmatched.findIndex(item => item.type === itemType)
    if (index < 0) throw new Error(`Not insured: ${itemType}`)
    return unmatched.splice(index, 1)[0]
  }
}

export function standardPayout(damages: { itemType: string; amount: number }[], items: InsuredItem[]) {
  const matchInsuredItem = matcherForClaim(items)
  const unroundedPayout = damages.reduce((sum, damage) => {
    validateDamageAmount(damage.amount)
    const item = matchInsuredItem(damage.itemType)
    const rate = reimbursementRate(item.enchantment)
    return sum + payoutAfterDeductible(damage.amount * rate)
  }, 0)
  return Math.floor(unroundedPayout)
}
