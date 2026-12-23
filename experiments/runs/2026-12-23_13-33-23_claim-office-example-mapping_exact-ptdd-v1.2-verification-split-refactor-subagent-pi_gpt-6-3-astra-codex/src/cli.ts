import { readFileSync } from 'node:fs'

const processingFee = 5
const assessmentRate = 0.1
const basePremiums: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25,
}

function unitBasePremium(type: string) {
  if (!Object.hasOwn(basePremiums, type)) throw new Error(`Unknown item: ${type}`)
  return basePremiums[type]
}

function basePremiumForType(type: string, count: number) {
  const unitPremium = unitBasePremium(type)
  const blockSize = 3
  const blockPrice = 60
  const component = type === 'rune' || type === 'moonstone'
  return component && count === blockSize ? blockPrice : count * unitPremium
}

function policyBasePremium(items: { type: string }[]) {
  const counts = new Map<string, number>()
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1)
  let base = 0
  for (const [type, count] of counts) base += basePremiumForType(type, count)
  return base
}

type Item = { type: string, cursed?: boolean, enchantment?: number }

function curseSurcharge(item: Item) {
  const curseRate = 0.5
  return item.cursed ? unitBasePremium(item.type) * curseRate : 0
}

function enchantmentSurcharge(item: Item) {
  const highLevel = 5
  const enchantmentRate = 0.3
  return (item.enchantment ?? 0) >= highLevel ? unitBasePremium(item.type) * enchantmentRate : 0
}

function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number) {
  const loyaltyYears = 2
  const loyaltyRate = 0.2
  return yearsWithMHPCO >= loyaltyYears ? basePremium * loyaltyRate : 0
}

function followUpDiscount(basePremium: number, contractIndex: number) {
  const followUpRate = 0.15
  return contractIndex > 0 ? basePremium * followUpRate : 0
}

function firstInsurancePremium(items: Item[], years: number, contractIndex: number) {
  const basePremium = policyBasePremium(items)
  const risk = items.reduce((sum, item) => sum + curseSurcharge(item) + enchantmentSurcharge(item), 0)
  const discount = loyaltyDiscount(basePremium, years) + followUpDiscount(basePremium, contractIndex)
  return Math.ceil(basePremium + basePremium * assessmentRate + risk - discount + processingFee)
}

type Damage = { itemType: string, amount: number }

function standardDamagePayout(amount: number) {
  const deductible = 100
  return Math.max(0, amount - deductible)
}

const insuranceValues: Record<string, number> = {
  sword: 1000, amulet: 600, staff: 800, potion: 400, rune: 250, moonstone: 250,
}

function insuranceSum(items: Item[]) {
  return items.reduce((sum, item) => sum + insuranceValues[item.type], 0)
}

function policyCap(insuranceSum: number) {
  const multiplier = 2
  return multiplier * insuranceSum
}

function reimbursementRate(item: Item) {
  const enchantmentThreshold = 8
  const reducedRate = 0.5
  return (item.enchantment ?? 0) >= enchantmentThreshold ? reducedRate : 1
}

function takeCoveredItem(available: Item[], itemType: string) {
  const index = available.findIndex(item => item.type === itemType)
  if (index < 0) throw new Error(`Not covered: ${itemType}`)
  return available.splice(index, 1)[0]
}

function validateDamageAmount(amount: number) {
  if (amount < 0) throw new Error('Damage amount cannot be negative')
}

function incidentPayout(items: Item[], damages: Damage[]) {
  const available = [...items]
  const total = damages.reduce((sum, damage) => {
    validateDamageAmount(damage.amount)
    const item = takeCoveredItem(available, damage.itemType)
    return sum + standardDamagePayout(damage.amount * reimbursementRate(item))
  }, 0)
  return Math.floor(total)
}

class Policy {
  private readonly items: Item[]
  private remainingCap: number

  constructor(items: Item[]) {
    this.items = items
    this.remainingCap = policyCap(insuranceSum(items))
  }

  settleClaim(damages: Damage[]) {
    const payout = Math.min(this.remainingCap, incidentPayout(this.items, damages))
    this.remainingCap -= payout
    return { payout, remainingCap: this.remainingCap }
  }
}

const { customer, steps } = JSON.parse(readFileSync(0, 'utf8'))
type Step = { op: 'quote', items: Item[] } | { op: 'claim', policy: number, incident: { damages: Damage[] } }
const policies = new Map<number, Policy>()
const results = steps.map((step: Step, index: number) => {
  if (step.op === 'quote') {
    policies.set(index, new Policy(step.items))
    return { premium: firstInsurancePremium(step.items, customer.yearsWithMHPCO, index) }
  }
  return policies.get(step.policy)!.settleClaim(step.incident.damages)
})
console.log(JSON.stringify({ results }))
