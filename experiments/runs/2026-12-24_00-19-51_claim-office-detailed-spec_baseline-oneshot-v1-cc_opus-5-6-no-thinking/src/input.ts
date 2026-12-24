import { isItemType, type Item } from "./catalog.js";
import { InvalidInputError } from "./errors.js";
import type { Damage } from "./policy.js";

export interface QuoteStep {
  readonly op: "quote";
  readonly items: readonly Item[];
}

export interface ClaimStep {
  readonly op: "claim";
  readonly policy: number;
  readonly damages: readonly Damage[];
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  readonly yearsWithMHPCO: number;
  readonly steps: readonly Step[];
}

type JsonObject = Readonly<Record<string, unknown>>;

function asObject(value: unknown, path: string): JsonObject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new InvalidInputError(`${path} must be an object`);
  }
  return value as JsonObject;
}

function asArray(value: unknown, path: string): readonly unknown[] {
  if (!Array.isArray(value)) {
    throw new InvalidInputError(`${path} must be an array`);
  }
  return value;
}

function asInteger(value: unknown, path: string): number {
  if (!Number.isSafeInteger(value)) {
    throw new InvalidInputError(`${path} must be an integer`);
  }
  return value as number;
}

function asString(value: unknown, path: string): string {
  if (typeof value !== "string") {
    throw new InvalidInputError(`${path} must be a string`);
  }
  return value;
}

function asBoolean(value: unknown, path: string): boolean {
  if (typeof value !== "boolean") {
    throw new InvalidInputError(`${path} must be a boolean`);
  }
  return value;
}

function optional<T>(
  value: unknown,
  path: string,
  parse: (value: unknown, path: string) => T,
): T | undefined {
  return value === undefined ? undefined : parse(value, path);
}

function parseItem(value: unknown, path: string): Item {
  const item = asObject(value, path);
  const type = asString(item.type, `${path}.type`);
  if (!isItemType(type)) {
    throw new InvalidInputError(`${path}.type is unknown: "${type}"`);
  }
  return {
    type,
    material: optional(item.material, `${path}.material`, asString),
    enchantment: optional(item.enchantment, `${path}.enchantment`, asInteger),
    cursed: optional(item.cursed, `${path}.cursed`, asBoolean),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const damage = asObject(value, path);
  return {
    itemType: asString(damage.itemType, `${path}.itemType`),
    amount: asInteger(damage.amount, `${path}.amount`),
  };
}

function parseClaim(step: JsonObject, path: string): ClaimStep {
  const incident = asObject(step.incident, `${path}.incident`);
  asString(incident.cause, `${path}.incident.cause`);
  const damagesPath = `${path}.incident.damages`;
  return {
    op: "claim",
    policy: asInteger(step.policy, `${path}.policy`),
    damages: asArray(incident.damages, damagesPath).map((damage, index) =>
      parseDamage(damage, `${damagesPath}[${index}]`),
    ),
  };
}

function parseQuote(step: JsonObject, path: string): QuoteStep {
  const itemsPath = `${path}.items`;
  return {
    op: "quote",
    items: asArray(step.items, itemsPath).map((item, index) =>
      parseItem(item, `${itemsPath}[${index}]`),
    ),
  };
}

function parseStep(value: unknown, path: string): Step {
  const step = asObject(value, path);
  switch (step.op) {
    case "quote":
      return parseQuote(step, path);
    case "claim":
      return parseClaim(step, path);
    default:
      throw new InvalidInputError(`${path}.op must be "quote" or "claim"`);
  }
}

export function parseScenario(value: unknown): Scenario {
  const scenario = asObject(value, "scenario");
  const customer = asObject(scenario.customer, "customer");
  return {
    yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, "customer.yearsWithMHPCO"),
    steps: asArray(scenario.steps, "steps").map((step, index) =>
      parseStep(step, `steps[${index}]`),
    ),
  };
}
