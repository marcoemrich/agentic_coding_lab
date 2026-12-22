import { processScenario } from './claim-office';
import { parseScenario } from './parse';

function parseJson(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch (error) {
    throw new Error(`stdin is not valid JSON (${(error as Error).message})`);
  }
}

/** Turns the JSON scenario read from stdin into the JSON document for stdout. */
export function run(input: string): string {
  return JSON.stringify(processScenario(parseScenario(parseJson(input))));
}
