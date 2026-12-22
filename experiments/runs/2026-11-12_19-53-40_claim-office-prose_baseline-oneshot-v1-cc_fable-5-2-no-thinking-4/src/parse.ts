import type { ClaimStep, Customer, Damage, Incident, Item, QuoteStep, Scenario, Step } from './types';

type JsonObject = Record<string, unknown>;
type Reader<T> = (value: unknown, path: string) => T;

function fail(path: string, expectation: string): never {
  throw new Error(`${path}: expected ${expectation}`);
}

function readObject(value: unknown, path: string): JsonObject {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return fail(path, 'an object');
  }
  return value as JsonObject;
}

function readArray<T>(value: unknown, path: string, readElement: Reader<T>): T[] {
  if (!Array.isArray(value)) {
    return fail(path, 'an array');
  }
  return value.map((element, index) => readElement(element, `${path}[${index}]`));
}

function readInteger(value: unknown, path: string): number {
  return Number.isSafeInteger(value) ? (value as number) : fail(path, 'an integer');
}

function readString(value: unknown, path: string): string {
  return typeof value === 'string' ? value : fail(path, 'a string');
}

function readBoolean(value: unknown, path: string): boolean {
  return typeof value === 'boolean' ? value : fail(path, 'a boolean');
}

function readOptional<T>(value: unknown, path: string, read: Reader<T>, fallback: T): T {
  return value === undefined || value === null ? fallback : read(value, path);
}

function readItemType(value: unknown, path: string): string {
  const type = readString(value, path).trim().toLowerCase();
  return type === '' ? fail(path, 'a non-empty item type') : type;
}

function readItem(value: unknown, path: string): Item {
  const item = readObject(value, path);
  return {
    type: readItemType(item.type, `${path}.type`),
    material: readOptional(item.material, `${path}.material`, readString, ''),
    enchantment: readOptional(item.enchantment, `${path}.enchantment`, readInteger, 0),
    cursed: readOptional(item.cursed, `${path}.cursed`, readBoolean, false),
  };
}

function readDamage(value: unknown, path: string): Damage {
  const damage = readObject(value, path);
  const amount = readInteger(damage.amount, `${path}.amount`);
  if (amount < 0) {
    return fail(`${path}.amount`, 'a non-negative amount');
  }
  return { itemType: readItemType(damage.itemType, `${path}.itemType`), amount };
}

function readIncident(value: unknown, path: string): Incident {
  const incident = readObject(value, path);
  return {
    cause: readString(incident.cause, `${path}.cause`),
    damages: readArray(incident.damages, `${path}.damages`, readDamage),
  };
}

function readQuoteStep(step: JsonObject, path: string): QuoteStep {
  return { op: 'quote', items: readArray(step.items, `${path}.items`, readItem) };
}

function readClaimStep(step: JsonObject, path: string): ClaimStep {
  return {
    op: 'claim',
    policy: readInteger(step.policy, `${path}.policy`),
    incident: readIncident(step.incident, `${path}.incident`),
  };
}

function readStep(value: unknown, path: string): Step {
  const step = readObject(value, path);
  if (step.op === 'quote') {
    return readQuoteStep(step, path);
  }
  if (step.op === 'claim') {
    return readClaimStep(step, path);
  }
  return fail(`${path}.op`, '"quote" or "claim"');
}

function readCustomer(value: unknown, path: string): Customer {
  const customer = readObject(value, path);
  return { yearsWithMHPCO: readInteger(customer.yearsWithMHPCO, `${path}.yearsWithMHPCO`) };
}

export function parseScenario(value: unknown): Scenario {
  const scenario = readObject(value, 'scenario');
  return {
    customer: readCustomer(scenario.customer, 'customer'),
    steps: readArray(scenario.steps, 'steps', readStep),
  };
}
