import { quotePremium } from "./quote.js";
import { openPolicy, type Damage } from "./claim.js";

type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };
type Step = { op: "quote"; items: Item[] } | { op: "claim"; policy: number; incident: { damages: Damage[] } };

export function runScenario(steps: Step[], years: number) {
  const policies = new Map<number, ReturnType<typeof openPolicy>>();
  return steps.map((step, index) => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, years, policies.size > 0);
      policies.set(index, openPolicy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
    return policy.claim(step.incident.damages);
  });
}
