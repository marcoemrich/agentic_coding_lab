import type { Item } from "./items.js";
import { Policy, type Damage, type Settlement } from "./policy.js";
import { quotePremium } from "./premium.js";

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Quote {
  premium: number;
}

/** Serves one customer; every quote creates a policy that later claims refer to. */
export class ClaimOffice {
  private readonly policies = new Map<number, Policy>();

  constructor(private readonly customer: Customer) {}

  quote(policyId: number, items: Item[]): Quote {
    const hasEarlierContract = this.policies.size > 0;
    const premium = quotePremium(items, { ...this.customer, hasEarlierContract });
    this.policies.set(policyId, new Policy(items));
    return { premium };
  }

  claim(policyId: number, damages: Damage[]): Settlement {
    const policy = this.policies.get(policyId);
    if (policy === undefined) throw new Error(`no policy ${policyId}`);
    return policy.settle(damages);
  }
}
