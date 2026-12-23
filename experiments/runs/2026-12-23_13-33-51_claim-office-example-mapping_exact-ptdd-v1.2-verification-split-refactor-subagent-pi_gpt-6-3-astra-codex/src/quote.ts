const basePremiums: Record<string, number> = {
  sword: 100, amulet: 60, staff: 80, potion: 40, rune: 25, moonstone: 25
}
type Item = { type: string; cursed?: boolean; enchantment?: number }

function listedBasePremium(type: string) {
  if (!Object.hasOwn(basePremiums, type)) throw new Error(`Unknown item: ${type}`)
  return basePremiums[type]
}

function itemBasePremium(item: Item, items: Item[]) {
  const listedPremium = listedBasePremium(item.type)
  const blockSize = 3
  const blockPremium = 60
  const component = item.type === 'rune' || item.type === 'moonstone'
  if (component && items.filter(other => other.type === item.type).length === blockSize) {
    return blockPremium / blockSize
  }
  return listedPremium
}

function curseSurchargePercent(item: Item) {
  const surcharge = 50
  return item.cursed ? surcharge : 0
}

function highEnchantmentSurchargePercent(item: Item) {
  const threshold = 5
  const surcharge = 30
  return (item.enchantment ?? 0) >= threshold ? surcharge : 0
}

function loyaltyDiscountPercent(years: number) {
  const loyaltyYears = 2
  const discount = 20
  return years >= loyaltyYears ? discount : 0
}

export function quote({ items }: { items: Item[] }, years = 0, followUp = false) {
  const followUpDiscount = 15
  const loyalty = loyaltyDiscountPercent(years)
  const processingFee = 5
  const percent = 100
  const assessment = 10
  const total = items.reduce((sum, item) => {
    const rate = percent + assessment - loyalty - (followUp ? followUpDiscount : 0) + curseSurchargePercent(item) + highEnchantmentSurchargePercent(item)
    return sum + itemBasePremium(item, items) * rate
  }, 0)
  return { premium: Math.ceil(total / percent) + processingFee }
}
