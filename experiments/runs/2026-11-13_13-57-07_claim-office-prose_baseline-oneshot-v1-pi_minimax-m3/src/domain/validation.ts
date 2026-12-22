import type { ItemInput, Scenario, Step } from "./types.js";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function validateItem(item: unknown): void {
  if (!isObject(item) || typeof item.type !== "string") {
    throw new Error("Every item requires a 'type' string");
  }
  if (item.enchantment !== undefined && !isInteger(item.enchantment)) {
    throw new Error("An item 'enchantment' must be an integer");
  }
  if (item.cursed !== undefined && typeof item.cursed !== "boolean") {
    throw new Error("An item 'cursed' flag must be a boolean");
  }
  if (item.material !== undefined && typeof item.material !== "string") {
    throw new Error("An item 'material' must be a string");
  }
}

function validateQuoteStep(step: Record<string, unknown>): void {
  if (!Array.isArray(step.items)) {
    throw new Error("A quote step requires an 'items' array");
  }
  for (const item of step.items) {
    validateItem(item);
  }
}

function validateClaimStep(step: Record<string, unknown>): void {
  if (!isInteger(step.policy)) {
    throw new Error("A claim step requires an integer 'policy' step index");
  }
  const incident = step.incident;
  if (!isObject(incident)) {
    throw new Error("A claim step requires an 'incident' object");
  }
  if (typeof incident.cause !== "string") {
    throw new Error("An incident requires a 'cause' string");
  }
  if (!Array.isArray(incident.damages)) {
    throw new Error("An incident requires a 'damages' array");
  }
  for (const damage of incident.damages) {
    if (!isObject(damage) || typeof damage.itemType !== "string" || !isInteger(damage.amount)) {
      throw new Error("Every damage requires an 'itemType' string and an integer 'amount'");
    }
  }
}

/** Validates a parsed scenario against the normative JSON schema. */
export function validateScenario(parsed: unknown): Scenario {
  if (!isObject(parsed)) {
    throw new Error("Input must be a JSON object");
  }
  const customer = parsed.customer;
  if (!isObject(customer) || !isInteger(customer.yearsWithMHPCO)) {
    throw new Error("The customer requires an integer 'yearsWithMHPCO'");
  }
  if (!Array.isArray(parsed.steps)) {
    throw new Error("Input must contain a 'steps' array");
  }

  const steps: Step[] = parsed.steps.map((rawStep) => {
    if (!isObject(rawStep)) {
      throw new Error("Every step must be an object");
    }
    if (rawStep.op === "quote") {
      validateQuoteStep(rawStep);
      return { op: "quote", items: rawStep.items as ItemInput[] };
    }
    if (rawStep.op === "claim") {
      validateClaimStep(rawStep);
      return { op: "claim", policy: rawStep.policy as number, incident: rawStep.incident as Step extends { incident: infer I } ? I : never };
    }
    throw new Error(`Unknown step operation '${String(rawStep.op)}'`);
  });

  return { customer: { yearsWithMHPCO: customer.yearsWithMHPCO }, steps };
}
