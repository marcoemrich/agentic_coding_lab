const componentPrice = { base: 25, value: 250 }
const componentPrices = { rune: componentPrice, moonstone: componentPrice }

export const prices = {
  sword: { base: 100, value: 1000 },
  amulet: { base: 60, value: 600 },
  staff: { base: 80, value: 800 },
  potion: { base: 40, value: 400 },
  ...componentPrices
}

export type Item = { type: keyof typeof prices; cursed?: boolean; enchantment?: number; material?: string }
const processingFee = 5
const assessmentRate = 0.1

function listedPrice(type: Item['type']) {
  if (!Object.hasOwn(prices, type)) throw new Error(`Unknown item: ${type}`)
  return prices[type]
}

function itemBasePremium({ type }: Item, items: Item[]) {
  const price = listedPrice(type)
  const blockSize = 3
  const blockPrice = 60
  const inComponentBlock = Object.hasOwn(componentPrices, type) &&
    items.filter(item => item.type === type).length === blockSize
  return inComponentBlock ? blockPrice / blockSize : price.base
}

function basePremium(items: Item[]) {
  return items.reduce((sum, item) => sum + itemBasePremium(item, items), 0)
}

function curseSurcharge(items: Item[]) {
  const curseRate = 0.5
  return items.reduce((sum, item) =>
    sum + (item.cursed ? itemBasePremium(item, items) * curseRate : 0), 0)
}

function highEnchantmentSurcharge(items: Item[]) {
  const threshold = 5
  const rate = 0.3
  return items.reduce((sum, item) => sum +
    ((item.enchantment ?? 0) >= threshold ? itemBasePremium(item, items) * rate : 0), 0)
}

function loyaltyDiscount(base: number, yearsWithMHPCO: number) {
  const loyaltyYears = 2
  const loyaltyRate = 0.2
  return yearsWithMHPCO >= loyaltyYears ? base * loyaltyRate : 0
}

function followUpDiscount(base: number, followUp: boolean) {
  const followUpRate = 0.15
  return followUp ? base * followUpRate : 0
}

function roundFinalPremium(amount: number) {
  return Math.ceil(amount)
}

export function premium(items: Item[], yearsWithMHPCO = 0, followUp = false) {
  const base = basePremium(items)
  const total = base + curseSurcharge(items) + highEnchantmentSurcharge(items)
    + base * assessmentRate - loyaltyDiscount(base, yearsWithMHPCO)
    - followUpDiscount(base, followUp) + processingFee
  return roundFinalPremium(total)
}
