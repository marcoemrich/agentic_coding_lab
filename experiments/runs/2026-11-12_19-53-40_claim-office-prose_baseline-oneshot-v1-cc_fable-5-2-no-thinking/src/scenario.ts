import { ITEM_TYPES, isItemType, type ItemType } from './price-list';

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Item {
  type: ItemType;
  material?: string;
  enchantment: number;
  cursed: boolean;
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

/** Raised when a scenario document does not describe valid MHPCO business. */
export class ScenarioError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ScenarioError';
  }
}

type Json = Record<string, unknown>;

function isAbsent(value: unknown): value is null | undefined {
  return value === undefined || value === null;
}

function asObject(value: unknown, path: string): Json {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new ScenarioError(`${path} must be an object`);
  }
  return value as Json;
}

function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new ScenarioError(`${path} must be an array`);
  }
  return value;
}

function asInteger(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw new ScenarioError(`${path} must be an integer`);
  }
  return value;
}

function asString(value: unknown, path: string): string {
  if (typeof value !== 'string') {
    throw new ScenarioError(`${path} must be a string`);
  }
  return value;
}

function asBoolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') {
    throw new ScenarioError(`${path} must be a boolean`);
  }
  return value;
}

function parseItem(value: unknown, path: string): Item {
  const item = asObject(value, path);
  const type = asString(item.type, `${path}.type`);
  if (!isItemType(type)) {
    throw new ScenarioError(`${path}.type "${type}" is not insurable; expected one of ${ITEM_TYPES.join(', ')}`);
  }
  return {
    type,
    material: isAbsent(item.material) ? undefined : asString(item.material, `${path}.material`),
    enchantment: isAbsent(item.enchantment) ? 0 : asInteger(item.enchantment, `${path}.enchantment`),
    cursed: isAbsent(item.cursed) ? false : asBoolean(item.cursed, `${path}.cursed`),
  };
}

function parseDamage(value: unknown, path: string): Damage {
  const damage = asObject(value, path);
  const amount = asInteger(damage.amount, `${path}.amount`);
  if (amount < 0) {
    throw new ScenarioError(`${path}.amount must not be negative`);
  }
  return { itemType: asString(damage.itemType, `${path}.itemType`), amount };
}

function parseIncident(value: unknown, path: string): Incident {
  const incident = asObject(value, path);
  const damagesPath = `${path}.damages`;
  return {
    cause: asString(incident.cause, `${path}.cause`),
    damages: asArray(incident.damages, damagesPath).map((damage, index) =>
      parseDamage(damage, `${damagesPath}[${index}]`),
    ),
  };
}

function parseStep(value: unknown, path: string): Step {
  const step = asObject(value, path);
  if (step.op === 'quote') {
    const itemsPath = `${path}.items`;
    const items = asArray(step.items, itemsPath).map((item, index) => parseItem(item, `${itemsPath}[${index}]`));
    return { op: 'quote', items };
  }
  if (step.op === 'claim') {
    return {
      op: 'claim',
      policy: asInteger(step.policy, `${path}.policy`),
      incident: parseIncident(step.incident, `${path}.incident`),
    };
  }
  throw new ScenarioError(`${path}.op must be "quote" or "claim"`);
}

export function parseScenario(document: unknown): Scenario {
  const scenario = asObject(document, 'scenario');
  const customer = asObject(scenario.customer, 'customer');
  return {
    customer: { yearsWithMHPCO: asInteger(customer.yearsWithMHPCO, 'customer.yearsWithMHPCO') },
    steps: asArray(scenario.steps, 'steps').map((step, index) => parseStep(step, `steps[${index}]`)),
  };
}
