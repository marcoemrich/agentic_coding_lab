import { tariffFor } from './catalogue.js'

export type Item = { type: string, cursed?: boolean, enchantment?: number, material?: string }
type Quote = { op: 'quote', items: Item[] }
export type Damage = { itemType: string, amount: number }
type Claim = { op: 'claim', policy: number, incident: { cause: string, damages: Damage[] } }
export type Scenario = { customer: { yearsWithMHPCO: number }, steps: (Quote | Claim)[] }

function itemBase(type: string, items: Item[]) {
  const tariff = tariffFor(type)
  if (!tariff.component) return tariff.base
  const blockSize = 3
  const blockPrice = 60
  const alike = items.filter(item => item.type === type).length
  return alike === blockSize ? blockPrice / blockSize : tariff.base
}

function enchantmentSurcharge(level = 0) {
  const highLevel = 5
  const highRisk = 30
  return level >= highLevel ? highRisk : 0
}

function itemRisk(item: Item) {
  const curse = 50
  return (item.cursed ? curse : 0) + enchantmentSurcharge(item.enchantment)
}

function loyaltyDiscount(years: number) {
  const loyaltyYears = 2
  const discount = 20
  return years >= loyaltyYears ? discount : 0
}

const percent = 100
function contractRate(years: number, followUp: boolean) {
  const repeatDiscount = 15
  const firstAssessment = 10
  return percent + firstAssessment - loyaltyDiscount(years) - (followUp ? repeatDiscount : 0)
}

function premium(items: Item[], years: number, followUp: boolean) {
  const processingFee = 5
  const policyRate = contractRate(years, followUp)
  const total = items.reduce((sum, item) => {
    const rate = policyRate + itemRisk(item)
    return sum + itemBase(item.type, items) * rate
  }, 0)
  return Math.ceil(total / percent + processingFee)
}

function initialCap(items: Item[]) {
  const multiplier = 2
  return multiplier * items.reduce((sum, item) => sum + tariffFor(item.type).value, 0)
}

function reimbursementRate(item: Item) {
  const threshold = 8
  const half = 0.5
  return (item.enchantment ?? 0) >= threshold ? half : 1
}

function netDamage(amount: number, item: Item) {
  if (amount < 0) throw new Error('Negative damage amount')
  const deductible = 100
  return Math.max(0, amount * reimbursementRate(item) - deductible)
}

function matchDamages(damages: Damage[], items: Item[]) {
  const available = [...items]
  return damages.map(({ itemType, amount }) => {
    const index = available.findIndex(item => item.type === itemType)
    if (index < 0) throw new Error(`Not insured: ${itemType}`)
    const [item] = available.splice(index, 1)
    return { item, amount }
  })
}

function settle(damages: Damage[], items: Item[], cap: number) {
  const matched = matchDamages(damages, items)
  const total = matched.reduce((sum, { amount, item }) => sum + netDamage(amount, item), 0)
  const payout = Math.min(cap, Math.floor(total))
  return { payout, remainingCap: cap - payout }
}

function issuePolicy(items: Item[]) {
  let cap = initialCap(items)
  return {
    claim(damages: Damage[]) {
      const result = settle(damages, items, cap)
      cap = result.remainingCap
      return result
    },
  }
}

export function run(scenario: Scenario) {
  const policies = new Map<number, ReturnType<typeof issuePolicy>>()
  const results = scenario.steps.map((step, index) => {
    if (step.op === 'quote') {
      const price = premium(step.items, scenario.customer.yearsWithMHPCO, policies.size > 0)
      policies.set(index, issuePolicy(step.items))
      return { premium: price }
    }
    const policy = policies.get(step.policy)
    if (!policy) throw new Error(`Unknown policy: ${step.policy}`)
    return policy.claim(step.incident.damages)
  })
  return { results }
}
