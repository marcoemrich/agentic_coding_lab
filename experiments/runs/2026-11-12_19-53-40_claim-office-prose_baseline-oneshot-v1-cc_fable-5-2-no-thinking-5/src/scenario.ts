import type { Damage } from './claim';
import type { Item } from './items';

export interface Customer {
  readonly yearsWithMHPCO: number;
}

export interface QuoteStep {
  readonly op: 'quote';
  readonly items: readonly Item[];
}

export interface ClaimStep {
  readonly op: 'claim';
  /** Zero-based index of the quote step that created the policy. */
  readonly policy: number;
  readonly damages: readonly Damage[];
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  readonly customer: Customer;
  readonly steps: readonly Step[];
}

/** Raised when the input does not describe a scenario the MHPCO can process. */
export class InvalidScenarioError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidScenarioError';
  }
}

type JsonObject = Record<string, unknown>;

function asObject(value: unknown, path: string): JsonObject {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new InvalidScenarioError(`${path} must be an object`);
  }
  return value as JsonObject;
}

function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new InvalidScenarioError(`${path} must be an array`);
  }
  return value;
}

function asInteger(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw new InvalidScenarioError(`${path} must be an integer`);
  }
  return value;
}

function asString(value: unknown, path: string): string {
  if (typeof value !== 'string') {
    throw new InvalidScenarioError(`${path} must be a string`);
  }
  return value;
}

function asBoolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') {
    throw new InvalidScenarioError(`${path} must be a boolean`);
  }
  return value;
}

/** Reads an optional field, falling back to `fallback` when it is absent. */
function optional<T>(value: unknown, path: string, read: (value: unknown, path: string) => T, fallback: T): T {
  return value === undefined ? fallback : read(value, path);
}

function parseItem(value: unknown, path: string): Item {
  const item = asObject(value, path);
  return {
    type: asString(item.type, `${path}.type`),
    material: optional(item.material, `${path}.material`, asString, ''),
    enchantment: optional(item.enchantment, `${path}.enchantment`, asInteger, 0),
    cursed: optional(item.cursed, `${path}.cursed`, asBoolean, false),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const damage = asObject(value, path);
  const amount = asInteger(damage.amount, `${path}.amount`);
  if (amount < 0) {
    throw new InvalidScenarioError(`${path}.amount must not be negative`);
  }
  return { itemType: asString(damage.itemType, `${path}.itemType`), amount };
}

function parseQuoteStep(step: JsonObject, path: string): QuoteStep {
  const items = asArray(step.items, `${path}.items`);
  return { op: 'quote', items: items.map((item, index) => parseItem(item, `${path}.items[${index}]`)) };
}

function parseClaimStep(step: JsonObject, path: string): ClaimStep {
  const incidentPath = `${path}.incident`;
  const incident = asObject(step.incident, incidentPath);
  const damagesPath = `${incidentPath}.damages`;
  const damages = asArray(incident.damages, damagesPath);
  return {
    op: 'claim',
    policy: asInteger(step.policy, `${path}.policy`),
    damages: damages.map((damage, index) => parseDamage(damage, `${damagesPath}[${index}]`)),
  };
}

function parseStep(value: unknown, path: string): Step {
  const step = asObject(value, path);
  if (step.op === 'quote') return parseQuoteStep(step, path);
  if (step.op === 'claim') return parseClaimStep(step, path);
  throw new InvalidScenarioError(`${path}.op must be "quote" or "claim"`);
}

/** Validates a parsed JSON document and turns it into a scenario. */
export function parseScenario(document: unknown): Scenario {
  const scenario = asObject(document, 'scenario');
  const customer = asObject(scenario.customer, 'customer');
  const steps = asArray(scenario.steps, 'steps');
  return {
    customer: { yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, 'customer.yearsWithMHPCO') },
    steps: steps.map((step, index) => parseStep(step, `steps[${index}]`)),
  };
}
