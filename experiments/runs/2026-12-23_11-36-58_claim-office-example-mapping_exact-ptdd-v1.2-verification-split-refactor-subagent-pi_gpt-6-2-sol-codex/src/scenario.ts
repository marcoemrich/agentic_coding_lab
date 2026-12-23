import { policyPayoutCap, settleClaim, type Damage } from "./claim.js";
import { quotePremium, type Item } from "./premium.js";

type Quote = { op: "quote"; items: Item[] };
type Claim = { op: "claim"; policy: number; incident: { damages: Damage[] } };
export type Scenario = { customer: { yearsWithMHPCO: number }; steps: (Quote | Claim)[] };

export const runScenario = ({ customer, steps }: Scenario) => {
  const policies = new Map<number, { items: Item[]; remainingCap: number }>();
  return steps.map((step, index) => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, customer.yearsWithMHPCO, policies.size > 0);
      policies.set(index, { items: step.items, remainingCap: policyPayoutCap(step.items) });
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
    const result = settleClaim(policy.items, step.incident.damages, policy.remainingCap);
    policy.remainingCap = result.remainingCap;
    return result;
  });
};
