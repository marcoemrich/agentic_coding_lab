import { listedBasePremium } from "./price-list.js";

const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

function formsBuildingBlock(alikeCount: number): boolean {
  return alikeCount === BLOCK_SIZE;
}

export function alikeComponentsBasePremium(componentType: string, count: number): number {
  return formsBuildingBlock(count) ? BLOCK_BASE_PREMIUM : count * listedBasePremium(componentType);
}
