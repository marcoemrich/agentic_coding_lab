import { listing } from './catalogue.js'

export type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean }

const processingFee = 5

function assessment(base: number) {
  const rate = 0.1
  return base * rate
}

function quantities(items: Item[]) {
  const counts = new Map<string, number>()
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1)
  return counts
}

function basePremium(type: string, count: number) {
  const { price, component } = listing(type)
  const blockSize = 3
  const blockPrice = 60
  return component && count === blockSize ? blockPrice / blockSize : price
}

function curseSurcharge(item: Item, price: number) {
  const rate = 0.5
  return item.cursed ? price * rate : 0
}

function enchantmentSurcharge(item: Item, price: number) {
  const highLevel = 5
  const rate = 0.3
  return (item.enchantment ?? 0) >= highLevel ? price * rate : 0
}

function loyaltyDiscount(base: number, years: number) {
  const minimumYears = 2
  const rate = 0.2
  return years >= minimumYears ? base * rate : 0
}

function followUpDiscount(base: number, followUp: boolean) {
  const rate = 0.15
  return followUp ? base * rate : 0
}

export function premium(items: Item[], years = 0, followUp = false) {
  let base = 0
  const counts = quantities(items)
  let risk = 0
  for (const item of items) {
    const price = basePremium(item.type, counts.get(item.type)!)
    base += price
    risk += curseSurcharge(item, price)
    risk += enchantmentSurcharge(item, price)
  }
  const discount = loyaltyDiscount(base, years) + followUpDiscount(base, followUp)
  return Math.ceil(base + risk + assessment(base) - discount + processingFee)
}
