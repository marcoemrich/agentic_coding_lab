import { readFileSync } from 'node:fs'

const processingFee = 5
const assessment = 0.1
const prices: Record<string, number> = { sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25 }
type Item = { type: string; cursed?: boolean; enchantment?: number }

function listedPremium(type: string) {
  if (!Object.hasOwn(prices, type)) throw new Error(`Unknown item: ${type}`)
  return prices[type]
}

function itemBasePremium({ type }: Item, items: Item[]) {
  const unitPrice = listedPremium(type)
  const blockSize = 3
  const blockPrice = 60
  const component = type === 'rune' || type === 'moonstone'
  const qualifiesForBlock = component && items.filter(item => item.type === type).length === blockSize
  return qualifiesForBlock ? blockPrice / blockSize : unitPrice
}

function policyBasePremium(items: Item[]) {
  return items.reduce((sum, item) => sum + itemBasePremium(item, items), 0)
}

function curseSurcharge(items: Item[]) {
  const curseRate = 0.5
  return items.reduce((sum, item) => sum + (item.cursed ? itemBasePremium(item, items) * curseRate : 0), 0)
}

function enchantmentSurcharge(items: Item[]) {
  const threshold = 5
  const rate = 0.3
  const enchanted = items.filter(item => (item.enchantment ?? 0) >= threshold)
  return enchanted.reduce((sum, item) => sum + itemBasePremium(item, items) * rate, 0)
}

function loyaltyDiscount(base: number, years: number) {
  const loyaltyYears = 2
  const loyaltyRate = 0.2
  return years >= loyaltyYears ? base * loyaltyRate : 0
}

function followUpDiscount(base: number, followUp: boolean) {
  const rate = 0.15
  return followUp ? base * rate : 0
}

function premium(items: Item[], years: number, followUp: boolean) {
  const base = policyBasePremium(items)
  return Math.ceil(base + curseSurcharge(items) + enchantmentSurcharge(items) + base * assessment - loyaltyDiscount(base, years) - followUpDiscount(base, followUp) + processingFee)
}

type Damage = { itemType: string; amount: number }
type Step = { op: 'quote'; items: Item[] } | { op: 'claim'; policy: number; incident: { damages: Damage[] } }
const values: Record<string, number> = { sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250 }

function afterDeductible(reimbursement: number) {
  const deductible = 100
  return Math.max(0, reimbursement - deductible)
}

function reimbursementRate(enchantment = 0) {
  const threshold = 8
  const reducedRate = 0.5
  return enchantment >= threshold ? reducedRate : 1
}

function validateDamageAmount(amount: number) {
  if (amount < 0) throw new Error('Negative damage amount')
}

function matchCoveredDamages(damages: Damage[], items: Item[]) {
  const available = [...items]
  return damages.map(damage => {
    validateDamageAmount(damage.amount)
    const index = available.findIndex(item => item.type === damage.itemType)
    if (index < 0) throw new Error(`Not covered: ${damage.itemType}`)
    const [item] = available.splice(index, 1)
    return { damage, item }
  })
}

function incidentPayout(damages: Damage[], items: Item[]) {
  const itemPayouts = matchCoveredDamages(damages, items).map(({ damage, item }) =>
    afterDeductible(damage.amount * reimbursementRate(item.enchantment))
  )
  return Math.floor(itemPayouts.reduce((total, payout) => total + payout, 0))
}

function policyCap(items: Item[]) {
  const capMultiplier = 2
  const insuranceSum = items.reduce((total, item) => total + values[item.type], 0)
  return capMultiplier * insuranceSum
}

type Policy = { items: Item[]; remainingCap: number }

function settleClaim(policy: Policy, damages: Damage[]) {
  const payout = Math.min(policy.remainingCap, incidentPayout(damages, policy.items))
  policy.remainingCap -= payout
  return { payout, remainingCap: policy.remainingCap }
}

const { steps, customer }: { steps: Step[]; customer: { yearsWithMHPCO: number } } = JSON.parse(readFileSync(0, 'utf8'))
const policies = new Map<number, Policy>()
const results = steps.map((step, index) => {
  if (step.op === 'quote') {
    policies.set(index, { items: step.items, remainingCap: policyCap(step.items) })
    return { premium: premium(step.items, customer.yearsWithMHPCO, index > 0) }
  }
  const policy = policies.get(step.policy)
  if (!policy) throw new Error('Expected policy')
  return settleClaim(policy, step.incident.damages)
})
console.log(JSON.stringify({ results }))
