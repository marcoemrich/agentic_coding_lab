import { issue, settle, type Damage, type Policy } from './claims.js'
import { premium, type Item } from './office.js'

type Quote = { op: 'quote'; items: Item[] }
type Claim = {
  op: 'claim'
  policy: number
  incident: { cause: string; damages: Damage[] }
}

export function run(steps: (Quote | Claim)[], years = 0) {
  const policies = new Map<number, Policy>()
  return steps.map((step, index) => {
    if (step.op === 'quote') {
      const price = premium(step.items, years, policies.size > 0)
      policies.set(index, issue(step.items))
      return { premium: price }
    }
    return settle(policies.get(step.policy)!, step.incident.damages)
  })
}
