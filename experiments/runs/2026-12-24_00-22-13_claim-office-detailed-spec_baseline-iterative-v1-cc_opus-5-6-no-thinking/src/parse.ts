import { InvalidInputError } from './errors';
import { isItemType, type Item } from './items';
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

function fail(path: string, expected: string): never {
  throw new InvalidInputError(`${path} must be ${expected}`);
}

function asObject(value: unknown, path: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    fail(path, 'an object');
  }
  return value as Record<string, unknown>;
}

function asArray(value: unknown, path: string): unknown[] {
  return Array.isArray(value) ? value : fail(path, 'an array');
}

function asInteger(value: unknown, path: string): number {
  return Number.isSafeInteger(value) ? (value as number) : fail(path, 'an integer');
}

function asString(value: unknown, path: string): string {
  return typeof value === 'string' ? value : fail(path, 'a string');
}

function asBoolean(value: unknown, path: string): boolean {
  return typeof value === 'boolean' ? value : fail(path, 'a boolean');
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
    throw new InvalidInputError(`${path}.type is an unknown item type: "${type}"`);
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

function parseClaim(step: Record<string, unknown>, path: string): ClaimStep {
  const incident = asObject(step.incident, `${path}.incident`);
  asString(incident.cause, `${path}.incident.cause`);
  const damagesPath = `${path}.incident.damages`;
  return {
    op: 'claim',
    policy: asInteger(step.policy, `${path}.policy`),
    damages: asArray(incident.damages, damagesPath).map((damage, index) =>
      parseDamage(damage, `${damagesPath}[${index}]`),
    ),
  };
}

function parseStep(value: unknown, path: string): QuoteStep | ClaimStep {
  const step = asObject(value, path);
  if (step.op === 'claim') {
    return parseClaim(step, path);
  }
  if (step.op !== 'quote') {
    fail(`${path}.op`, '"quote" or "claim"');
  }
  const itemsPath = `${path}.items`;
  return {
    op: 'quote',
    items: asArray(step.items, itemsPath).map((item, index) =>
      parseItem(item, `${itemsPath}[${index}]`),
    ),
  };
}

export function parseScenario(value: unknown): Scenario {
  const scenario = asObject(value, 'scenario');
  const customer = asObject(scenario.customer, 'customer');
  return {
    yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, 'customer.yearsWithMHPCO'),
    steps: asArray(scenario.steps, 'steps').map((step, index) =>
      parseStep(step, `steps[${index}]`),
    ),
  };
}
