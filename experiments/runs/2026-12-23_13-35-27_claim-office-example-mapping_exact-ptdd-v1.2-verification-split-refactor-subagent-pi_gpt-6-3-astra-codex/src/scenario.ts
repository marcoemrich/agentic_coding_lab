import { premium, prices, type Item } from './office.js'

type Damage = { itemType: string; amount: number }
type Step = { op: 'quote'; items: Item[] } |
  { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } }

function policyCap(items: Item[]) {
  const capMultiple = 2
  return capMultiple * items.reduce((sum, item) => sum + prices[item.type].value, 0)
}

function afterDeductible(reimbursement: number) {
  const deductible = 100
  return Math.max(0, reimbursement - deductible)
}

function reimbursementRate(item: Item | undefined) {
  const threshold = 8
  const reducedRate = 0.5
  return (item?.enchantment ?? 0) >= threshold ? reducedRate : 1
}

function takeCoveredItem(available: Item[], itemType: string) {
  const index = available.findIndex(item => item.type === itemType)
  if (index < 0) throw new Error(`Not covered: ${itemType}`)
  return available.splice(index, 1)[0]
}

function validatedDamageAmount({ amount }: Damage) {
  if (amount < 0) throw new Error(`Negative damage: ${amount}`)
  return amount
}

function claimPayout(items: Item[], damages: Damage[]) {
  const available = [...items]
  const total = damages.reduce((sum, damage) => {
    const amount = validatedDamageAmount(damage)
    const item = takeCoveredItem(available, damage.itemType)
    return sum + afterDeductible(amount * reimbursementRate(item))
  }, 0)
  return Math.floor(total)
}

function applyPolicyCap(remainingCap: number, assessedPayout: number) {
  const payout = Math.min(remainingCap, assessedPayout)
  return { payout, remainingCap: remainingCap - payout }
}

function issuePolicy(items: Item[]) {
  let remainingCap = policyCap(items)
  return {
    settleClaim(damages: Damage[]) {
      const settlement = applyPolicyCap(remainingCap, claimPayout(items, damages))
      remainingCap = settlement.remainingCap
      return settlement
    }
  }
}

export function resultsFor(steps: Step[], yearsWithMHPCO = 0) {
  const policies: Record<number, ReturnType<typeof issuePolicy>> = {}
  return steps.map((step, index) => {
    if (step.op === 'quote') {
      const cost = premium(step.items, yearsWithMHPCO, index > 0)
      policies[index] = issuePolicy(step.items)
      return { premium: cost }
    }
    return policies[step.policy].settleClaim(step.incident.damages)
  })
}
