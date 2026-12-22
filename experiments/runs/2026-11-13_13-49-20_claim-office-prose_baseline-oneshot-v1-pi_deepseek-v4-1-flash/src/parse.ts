// Validation of the JSON document read from stdin.
//
// The normative schema is enforced here rather than trusted, so a malformed
// scenario fails loudly on stderr instead of producing nonsense results.

import type {
  ClaimStep,
  Customer,
  Damage,
  Incident,
  Item,
  QuoteStep,
  Scenario,
  Step,
} from './types';

function fail(path: string, message: string): never {
  throw new Error(`${path}: ${message}`);
}

function asObject(value: unknown, path: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    fail(path, 'expected an object');
  }
  return value as Record<string, unknown>;
}

function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    fail(path, 'expected an array');
  }
  return value;
}

function asInteger(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    fail(path, 'expected an integer');
  }
  return value;
}

function asString(value: unknown, path: string): string {
  if (typeof value !== 'string') {
    fail(path, 'expected a string');
  }
  return value;
}

function optionalString(value: unknown, path: string): string | undefined {
  return value === undefined ? undefined : asString(value, path);
}

function optionalInteger(value: unknown, path: string): number | undefined {
  return value === undefined ? undefined : asInteger(value, path);
}

function optionalBoolean(value: unknown, path: string): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'boolean') {
    fail(path, 'expected a boolean');
  }
  return value;
}

function parseCustomer(value: unknown): Customer {
  const raw = asObject(value, 'customer');
  return { yearsWithMHPCO: asInteger(raw.yearsWithMHPCO, 'customer.yearsWithMHPCO') };
}

function parseItem(value: unknown, path: string): Item {
  const raw = asObject(value, path);
  return {
    type: asString(raw.type, `${path}.type`),
    material: optionalString(raw.material, `${path}.material`),
    enchantment: optionalInteger(raw.enchantment, `${path}.enchantment`),
    cursed: optionalBoolean(raw.cursed, `${path}.cursed`),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const raw = asObject(value, path);
  const amount = asInteger(raw.amount, `${path}.amount`);
  if (amount < 0) {
    fail(`${path}.amount`, 'must not be negative');
  }
  return { itemType: asString(raw.itemType, `${path}.itemType`), amount };
}

function parseIncident(value: unknown, path: string): Incident {
  const raw = asObject(value, path);
  const damages = asArray(raw.damages, `${path}.damages`).map((damage, index) =>
    parseDamage(damage, `${path}.damages[${index}]`),
  );
  return { cause: asString(raw.cause, `${path}.cause`), damages };
}

function parseQuoteStep(raw: Record<string, unknown>, path: string): QuoteStep {
  const items = asArray(raw.items, `${path}.items`).map((item, index) =>
    parseItem(item, `${path}.items[${index}]`),
  );
  return { op: 'quote', items };
}

function parseClaimStep(raw: Record<string, unknown>, path: string): ClaimStep {
  return {
    op: 'claim',
    policy: asInteger(raw.policy, `${path}.policy`),
    incident: parseIncident(raw.incident, `${path}.incident`),
  };
}

function parseStep(value: unknown, path: string): Step {
  const raw = asObject(value, path);
  if (raw.op === 'quote') {
    return parseQuoteStep(raw, path);
  }
  if (raw.op === 'claim') {
    return parseClaimStep(raw, path);
  }
  return fail(`${path}.op`, 'expected "quote" or "claim"');
}

export function parseScenario(value: unknown): Scenario {
  const raw = asObject(value, 'scenario');
  const steps = asArray(raw.steps, 'steps').map((step, index) =>
    parseStep(step, `steps[${index}]`),
  );
  return { customer: parseCustomer(raw.customer), steps };
}
