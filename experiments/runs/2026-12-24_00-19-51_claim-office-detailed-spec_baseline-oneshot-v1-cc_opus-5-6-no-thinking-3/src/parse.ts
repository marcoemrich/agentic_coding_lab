import type { Item } from './catalog';
import type { Damage } from './policy';

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  damages: Damage[];
}

export interface Scenario {
  yearsWithMHPCO: number;
  steps: (QuoteStep | ClaimStep)[];
}

type Json = Record<string, unknown>;

function asObject(value: unknown, path: string): Json {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${path} must be an object`);
  }
  return value as Json;
}

function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${path} must be an array`);
  return value;
}

function asInteger(value: unknown, path: string): number {
  if (!Number.isInteger(value)) throw new Error(`${path} must be an integer`);
  return value as number;
}

function asString(value: unknown, path: string): string {
  if (typeof value !== 'string') throw new Error(`${path} must be a string`);
  return value;
}

function asBoolean(value: unknown, path: string): boolean {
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
  const item = asObject(value, path);
  return {
    type: asString(item.type, `${path}.type`),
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

function parseStep(value: unknown, path: string): QuoteStep | ClaimStep {
  const step = asObject(value, path);
  if (step.op === 'quote') {
    const items = asArray(step.items, `${path}.items`);
    return { op: 'quote', items: items.map((item, i) => parseItem(item, `${path}.items[${i}]`)) };
  }
  if (step.op === 'claim') {
    const incident = asObject(step.incident, `${path}.incident`);
    asString(incident.cause, `${path}.incident.cause`);
    const damagesPath = `${path}.incident.damages`;
    return {
      op: 'claim',
      policy: asInteger(step.policy, `${path}.policy`),
      damages: asArray(incident.damages, damagesPath).map((damage, i) =>
        parseDamage(damage, `${damagesPath}[${i}]`),
      ),
    };
  }
  throw new Error(`${path}.op must be "quote" or "claim"`);
}

export function parseScenario(value: unknown): Scenario {
  const scenario = asObject(value, 'scenario');
  const customer = asObject(scenario.customer, 'customer');
  return {
    yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, 'customer.yearsWithMHPCO'),
    steps: asArray(scenario.steps, 'steps').map((step, i) => parseStep(step, `steps[${i}]`)),
  };
}
