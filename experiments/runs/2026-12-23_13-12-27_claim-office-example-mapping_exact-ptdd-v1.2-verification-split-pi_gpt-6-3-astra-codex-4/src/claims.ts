import { listing } from './catalogue.js'

import type { Item } from './office.js'

export type Damage = { itemType: string; amount: number }

export type Policy = { items: Item[]; remainingCap: number }

export function issue(items: Item[]): Policy {
  const capMultiple = 2
  const sum = items.reduce((total, item) => total + listing(item.type).value, 0)
  return { items, remainingCap: capMultiple * sum }
}

function reimbursementRate(level: number) {
  const threshold = 8
  const reducedRate = 0.5
  return level >= threshold ? reducedRate : 1
}

function damageAmount({ amount }: Damage) {
  if (amount < 0) throw new Error('Damage cannot be negative')
  return amount
}

function reimbursement(amount: number, level: number) {
  const deductible = 100
  const covered = amount * reimbursementRate(level)
  return Math.max(0, covered - deductible)
}

function incidentCoverage(items: Item[]) {
  const available = new Map<string, Item[]>()
  // Pop matches in policy order without changing the policy itself.
  for (const item of [...items].reverse()) {
    const group = available.get(item.type) ?? []
    group.push(item)
    available.set(item.type, group)
  }
  return (type: string) => {
    const item = available.get(type)?.pop()
    if (!item) throw new Error(`Not insured: ${type}`)
    return item
  }
}

function totalReimbursement(policy: Policy, damages: Damage[]) {
  const takeCoveredItem = incidentCoverage(policy.items)
  let total = 0
  for (const damage of damages) {
    const item = takeCoveredItem(damage.itemType)
    total += reimbursement(damageAmount(damage), item.enchantment ?? 0)
  }
  return total
}

function applyCap(policy: Policy, requested: number) {
  const payout = Math.min(policy.remainingCap, requested)
  policy.remainingCap -= payout
  return { payout, remainingCap: policy.remainingCap }
}

export function settle(policy: Policy, damages: Damage[]) {
  return applyCap(policy, Math.floor(totalReimbursement(policy, damages)))
}
