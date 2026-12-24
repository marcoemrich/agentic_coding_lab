import type { Policy } from "./policy.js";

export class PolicyRegister {
  private readonly policiesByStep = new Map<number, Policy>();

  get policyCount(): number {
    return this.policiesByStep.size;
  }

  register(step: number, policy: Policy): void {
    this.policiesByStep.set(step, policy);
  }

  policyCreatedBy(step: number): Policy {
    const policy = this.policiesByStep.get(step);
    if (!policy) throw new Error(`No policy was created by step ${step}`);
    return policy;
  }

  updateRemainingCap(step: number, remainingCap: number): void {
    this.policiesByStep.set(step, { ...this.policyCreatedBy(step), remainingCap });
  }
}
