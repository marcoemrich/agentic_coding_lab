import { standardPayout } from './claim.ts'
import { applyPolicyCap, initialCap } from './policy.ts'
import { quote } from './quote.ts'

type Quote = Parameters<typeof quote>[0] & { op: 'quote' }
type Claim = {
  op: 'claim'
  policy: number
  incident: { cause: string; damages: { itemType: string; amount: number }[] }
}
type Scenario = {
  customer: { yearsWithMHPCO: number }
  steps: (Quote | Claim)[]
}

export function runScenario({ customer, steps }: Scenario) {
  const policies: { items: Quote['items']; remainingCap: number }[] = []
  return steps.map((step, index) => {
    if (step.op === 'claim') {
      const policy = policies[step.policy]
      return applyPolicyCap(policy, standardPayout(step.incident.damages, policy.items))
    }
    policies[index] = { items: step.items, remainingCap: initialCap(step.items) }
    return quote(step, customer.yearsWithMHPCO, index > 0)
  })
}
