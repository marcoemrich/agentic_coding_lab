import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './office.js';
const here = dirname(fileURLToPath(import.meta.url));
const CLI = resolve(here, '..', 'claim-office');
// Invoke the real `claim-office` executable, returning the parsed stdout.
function invokeCli(scenario) {
    const input = JSON.stringify(scenario);
    const stdout = execFileSync(CLI, { input, encoding: 'utf8' });
    return JSON.parse(stdout);
}
// ---------------------------------------------------------------------------
// Quoting a premium
// ---------------------------------------------------------------------------
describe('quote: base premiums and surcharges', () => {
    it('insures a single plain sword (first contract, no loyalty)', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] }],
        });
        expect(results).toEqual([{ premium: 115 }]);
    });
    it('insures a single plain amulet', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'amulet' }] }],
        });
        expect(results).toEqual([{ premium: 71 }]);
    });
    it('adds a 50% risk surcharge for cursed items', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'sword', cursed: true }] }],
        });
        expect(results).toEqual([{ premium: 170 }]);
    });
    it('adds a 30% risk surcharge for items enchanted at level >= 5', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 5 }] }],
        });
        expect(results).toEqual([{ premium: 148 }]);
    });
    it('does not surcharge items enchanted below level 5', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 4 }] }],
        });
        expect(results).toEqual([{ premium: 115 }]);
    });
    it('stacks cursed and high-enchantment surcharges multiplicatively', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'sword', enchantment: 6, cursed: true }] }],
        });
        expect(results).toEqual([{ premium: 220 }]);
    });
    it('sums premiums across several main items', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'staff' }, { type: 'potion' }] }],
        });
        // (80 + 40) * 1.1 + 5 = 137
        expect(results).toEqual([{ premium: 137 }]);
    });
});
describe('quote: component building blocks', () => {
    it('prices a lone component at its 25 G base premium', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'rune' }] }],
        });
        // 25 * 1.1 + 5 = 32.5 -> 33
        expect(results).toEqual([{ premium: 33 }]);
    });
    it('prices a block of 3 alike components at the 60 G special premium', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }] }],
        });
        // 60 * 1.1 + 5 = 71
        expect(results).toEqual([{ premium: 71 }]);
    });
    it('applies the block rule per group of 3, charging the remainder singly', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }, { type: 'rune' }] }],
        });
        // (60 + 25) * 1.1 + 5 = 98.5 -> 99
        expect(results).toEqual([{ premium: 99 }]);
    });
    it('forms independent blocks for each component type', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                {
                    op: 'quote',
                    items: [
                        { type: 'rune' }, { type: 'rune' }, { type: 'rune' },
                        { type: 'moonstone' }, { type: 'moonstone' }, { type: 'moonstone' },
                    ],
                },
            ],
        });
        // (60 + 60) * 1.1 + 5 = 137
        expect(results).toEqual([{ premium: 137 }]);
    });
});
describe('quote: customer-level modifiers', () => {
    it('applies a 20% loyalty discount to long-standing customers (>= 2 years)', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 2 },
            steps: [{ op: 'quote', items: [{ type: 'amulet' }] }],
        });
        // 60 * 0.8 * 1.1 + 5 = 57.8 -> 58
        expect(results).toEqual([{ premium: 58 }]);
    });
    it('does not apply the loyalty discount below 2 years', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 1 },
            steps: [{ op: 'quote', items: [{ type: 'amulet' }] }],
        });
        // 60 * 1.1 + 5 = 71
        expect(results).toEqual([{ premium: 71 }]);
    });
    it('adds a 10% initial assessment surcharge to the first contract', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'amulet' }] }],
        });
        expect(results).toEqual([{ premium: 71 }]);
    });
    it('applies a 15% discount to every contract after the first', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'amulet' }] },
                { op: 'quote', items: [{ type: 'amulet' }] },
            ],
        });
        // first: 60*1.1+5 = 71 ; second: 60*0.85+5 = 56
        expect(results).toEqual([{ premium: 71 }, { premium: 56 }]);
    });
    it('combines loyalty and first-contract modifiers, rounding up to the office favor', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 5 },
            steps: [{ op: 'quote', items: [{ type: 'sword', cursed: true }, { type: 'amulet' }] }],
        });
        // (100*1.5 + 60) * 0.8 * 1.1 + 5 = 189.8 -> 190
        expect(results).toEqual([{ premium: 190 }]);
    });
});
// ---------------------------------------------------------------------------
// Processing claims
// ---------------------------------------------------------------------------
describe('claim: deductible and reimbursement', () => {
    it('pays damage above the 100 G deductible in full', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'amulet' }] },
                { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 300 }] } },
            ],
        });
        // gross 300 - 100 = 200 ; cap 1200 -> 1000
        expect(results[1]).toEqual({ payout: 200, remainingCap: 1000 });
    });
    it('pays nothing when the damage does not exceed the deductible', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'amulet' }] },
                { op: 'claim', policy: 0, incident: { cause: 'spill', damages: [{ itemType: 'amulet', amount: 50 }] } },
            ],
        });
        expect(results[1]).toEqual({ payout: 0, remainingCap: 1200 });
    });
    it('reimburses damage to high-enchantment (>= 8) items at 50%', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'amulet', enchantment: 9 }] },
                { op: 'claim', policy: 0, incident: { cause: 'shatter', damages: [{ itemType: 'amulet', amount: 300 }] } },
            ],
        });
        // gross 300*0.5 = 150 - 100 = 50 ; cap 1200 -> 1150
        expect(results[1]).toEqual({ payout: 50, remainingCap: 1150 });
    });
    it('reimburses damage just below the enchantment threshold in full', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'amulet', enchantment: 7 }] },
                { op: 'claim', policy: 0, incident: { cause: 'shatter', damages: [{ itemType: 'amulet', amount: 300 }] } },
            ],
        });
        expect(results[1]).toEqual({ payout: 200, remainingCap: 1000 });
    });
    it('reimburses damage to dragon-material items in full', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'sword', material: 'dragon' }] },
                { op: 'claim', policy: 0, incident: { cause: 'dragonbite', damages: [{ itemType: 'sword', amount: 200 }] } },
            ],
        });
        // gross 200 - 100 = 100 ; cap 2000 -> 1900
        expect(results[1]).toEqual({ payout: 100, remainingCap: 1900 });
    });
    it('keeps dragon-material items fully reimbursed even at high enchantment', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'amulet', material: 'dragon', enchantment: 9 }] },
                { op: 'claim', policy: 0, incident: { cause: 'claw', damages: [{ itemType: 'amulet', amount: 300 }] } },
            ],
        });
        // full rate: 300 - 100 = 200
        expect(results[1]).toEqual({ payout: 200, remainingCap: 1000 });
    });
    it('rounds a fractional payout down to the office favor', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'amulet', enchantment: 9 }] },
                { op: 'claim', policy: 0, incident: { cause: 'grind', damages: [{ itemType: 'amulet', amount: 301 }] } },
            ],
        });
        // gross 301*0.5 = 150.5 - 100 = 50.5 -> floor 50 ; cap 1200 -> 1150
        expect(results[1]).toEqual({ payout: 50, remainingCap: 1150 });
    });
    it('sums reimbursement across several damaged item types in one incident', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'sword' }, { type: 'amulet' }] },
                {
                    op: 'claim',
                    policy: 0,
                    incident: { cause: 'explosion', damages: [{ itemType: 'sword', amount: 400 }, { itemType: 'amulet', amount: 300 }] },
                },
            ],
        });
        // gross 700 - 100 = 600 ; cap (1000+600)*2 = 3200 -> 2600
        expect(results[1]).toEqual({ payout: 600, remainingCap: 2600 });
    });
});
describe('claim: policy cap', () => {
    it('caps the payout at twice the insurance sum', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'potion' }] },
                { op: 'claim', policy: 0, incident: { cause: 'vapor', damages: [{ itemType: 'potion', amount: 1000 }] } },
            ],
        });
        // gross 1000 - 100 = 900 ; cap 800 -> payout 800, remaining 0
        expect(results[1]).toEqual({ payout: 800, remainingCap: 0 });
    });
    it('exhausts the cap across successive claims', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'sword' }] },
                { op: 'claim', policy: 0, incident: { cause: 'a', damages: [{ itemType: 'sword', amount: 1500 }] } },
                { op: 'claim', policy: 0, incident: { cause: 'b', damages: [{ itemType: 'sword', amount: 1000 }] } },
                { op: 'claim', policy: 0, incident: { cause: 'c', damages: [{ itemType: 'sword', amount: 1000 }] } },
            ],
        });
        // cap 2000
        // claim1: 1500-100=1400 -> 1400, remaining 600
        // claim2: 1000-100=900 capped to 600 -> 600, remaining 0
        // claim3: 1000-100=900 capped to 0 -> 0, remaining 0
        expect(results[1]).toEqual({ payout: 1400, remainingCap: 600 });
        expect(results[2]).toEqual({ payout: 600, remainingCap: 0 });
        expect(results[3]).toEqual({ payout: 0, remainingCap: 0 });
    });
    it('resolves the policy by the zero-based index of the quote step', () => {
        const { results } = run({
            customer: { yearsWithMHPCO: 0 },
            steps: [
                { op: 'quote', items: [{ type: 'amulet' }] },
                { op: 'quote', items: [{ type: 'sword' }] },
                { op: 'claim', policy: 1, incident: { cause: 'drop', damages: [{ itemType: 'sword', amount: 500 }] } },
            ],
        });
        // amulet first: 71 ; sword second: 100*0.85+5 = 90
        // claim on sword policy: 500-100 = 400 ; cap 2000 -> 1600
        expect(results).toEqual([{ premium: 71 }, { premium: 90 }, { payout: 400, remainingCap: 1600 }]);
    });
});
// ---------------------------------------------------------------------------
// End-to-end: the claim-office executable (JSON in / JSON out)
// ---------------------------------------------------------------------------
describe('claim-office CLI', () => {
    it('matches the prompt schema example 1', () => {
        const out = invokeCli({
            customer: { yearsWithMHPCO: 0 },
            steps: [{ op: 'quote', items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }] }],
        });
        expect(out).toEqual({ results: [{ premium: 115 }] });
    });
    it('matches the prompt schema example 2', () => {
        const out = invokeCli({
            customer: { yearsWithMHPCO: 5 },
            steps: [
                { op: 'quote', items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }] },
                { op: 'claim', policy: 0, incident: { cause: 'fire', damages: [{ itemType: 'amulet', amount: 200 }] } },
                { op: 'claim', policy: 0, incident: { cause: 'spell mishap', damages: [{ itemType: 'amulet', amount: 250 }] } },
            ],
        });
        expect(out).toEqual({
            results: [{ premium: 58 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 }],
        });
    });
});
