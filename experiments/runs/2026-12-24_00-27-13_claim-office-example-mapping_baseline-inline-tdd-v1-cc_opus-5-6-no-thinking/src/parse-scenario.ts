import type { Scenario } from './types';

type Json = Record<string, unknown>;

/** Parses the input and checks it against the binding input schema. */
export function parseScenario(text: string): Scenario {
  const scenario = object(JSON.parse(text), 'scenario');
  const customer = object(scenario.customer, 'customer');
  integer(customer.yearsWithMHPCO, 'customer.yearsWithMHPCO');
  array(scenario.steps, 'steps').forEach((step, i) => checkStep(object(step, `steps[${i}]`), `steps[${i}]`));
  return scenario as unknown as Scenario;
}

function checkStep(step: Json, path: string): void {
  if (step.op === 'quote') checkQuote(step, path);
  else if (step.op === 'claim') checkClaim(step, path);
  else throw new Error(`Unknown operation in ${path}: ${String(step.op)}`);
}

function checkQuote(step: Json, path: string): void {
  array(step.items, `${path}.items`).forEach((value, i) => {
    const itemPath = `${path}.items[${i}]`;
    const item = object(value, itemPath);
    check(typeof item.type === 'string', `${itemPath}.type`, 'a string');
    if (item.enchantment !== undefined) integer(item.enchantment, `${itemPath}.enchantment`);
    if (item.cursed !== undefined) check(typeof item.cursed === 'boolean', `${itemPath}.cursed`, 'a boolean');
  });
}

function checkClaim(step: Json, path: string): void {
  integer(step.policy, `${path}.policy`);
  const incident = object(step.incident, `${path}.incident`);
  array(incident.damages, `${path}.incident.damages`).forEach((value, i) => {
    const damagePath = `${path}.incident.damages[${i}]`;
    const damage = object(value, damagePath);
    check(typeof damage.itemType === 'string', `${damagePath}.itemType`, 'a string');
    integer(damage.amount, `${damagePath}.amount`);
  });
}

function check(valid: boolean, path: string, expected: string): void {
  if (!valid) throw new Error(`Invalid input: ${path} must be ${expected}`);
}

function object(value: unknown, path: string): Json {
  check(typeof value === 'object' && value !== null && !Array.isArray(value), path, 'an object');
  return value as Json;
}

function array(value: unknown, path: string): unknown[] {
  check(Array.isArray(value), path, 'an array');
  return value as unknown[];
}

function integer(value: unknown, path: string): void {
  check(Number.isInteger(value), path, 'an integer');
}
