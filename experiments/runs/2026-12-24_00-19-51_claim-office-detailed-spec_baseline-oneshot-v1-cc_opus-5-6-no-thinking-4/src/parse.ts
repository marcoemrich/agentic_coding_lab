import type { ClaimStep, Damage, Item, QuoteStep, Scenario } from './types.js';

type JsonObject = Record<string, unknown>;

function object(value: unknown, path: string): JsonObject {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${path} must be an object`);
  }
  return value as JsonObject;
}

function array<T>(value: unknown, path: string, parse: (entry: unknown, path: string) => T): T[] {
  if (!Array.isArray(value)) throw new Error(`${path} must be an array`);
  return value.map((entry, index) => parse(entry, `${path}[${index}]`));
}

function integer(value: unknown, path: string): number {
  if (!Number.isSafeInteger(value)) throw new Error(`${path} must be an integer`);
  return value as number;
}

function string(value: unknown, path: string): string {
  if (typeof value !== 'string') throw new Error(`${path} must be a string`);
  return value;
}

function boolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') throw new Error(`${path} must be a boolean`);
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
  const item = object(value, path);
  return {
    type: string(item.type, `${path}.type`),
    material: optional(item.material, `${path}.material`, string),
    enchantment: optional(item.enchantment, `${path}.enchantment`, integer),
    cursed: optional(item.cursed, `${path}.cursed`, boolean),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const damage = object(value, path);
  return {
    itemType: string(damage.itemType, `${path}.itemType`),
    amount: integer(damage.amount, `${path}.amount`),
  };
}

function parseStep(value: unknown, path: string): QuoteStep | ClaimStep {
  const step = object(value, path);
  if (step.op === 'quote') {
    return { op: 'quote', items: array(step.items, `${path}.items`, parseItem) };
  }
  if (step.op === 'claim') {
    const incident = object(step.incident, `${path}.incident`);
    return {
      op: 'claim',
      policy: integer(step.policy, `${path}.policy`),
      incident: {
        cause: string(incident.cause, `${path}.incident.cause`),
        damages: array(incident.damages, `${path}.incident.damages`, parseDamage),
      },
    };
  }
  throw new Error(`${path}.op must be "quote" or "claim"`);
}

export function parseScenario(json: string): Scenario {
  const scenario = object(JSON.parse(json), 'scenario');
  const customer = object(scenario.customer, 'customer');
  return {
    customer: { yearsWithMHPCO: integer(customer.yearsWithMHPCO, 'customer.yearsWithMHPCO') },
    steps: array(scenario.steps, 'steps', parseStep),
  };
}
