import { describe, expect, it } from 'vitest';
import { runScenario } from './claim-office.js';
import { executeCli } from './cli.js';
describe('MHPCO Claim Office', () => {
    describe('Quoting a premium', () => {
        it('calculates base premium for a single sword with first insurance surcharge and processing fee', () => {
            const input = {
                customer: { yearsWithMHPCO: 0 },
                steps: [
                    {
                        op: 'quote',
                        items: [{ type: 'sword', material: 'steel', enchantment: 3, cursed: false }],
                    },
                ],
            };
            const output = runScenario(input);
            // Base: 100, first contract +10% => 110, +5 fee => 115
            expect(output).toEqual({
                results: [{ premium: 115 }],
            });
        });
        it('calculates base premiums for all main items and components', () => {
            const items = [
                { type: 'sword', expected: 115 }, // 100 * 1.1 + 5 = 115
                { type: 'amulet', expected: 71 }, // 60 * 1.1 + 5 = 71
                { type: 'staff', expected: 93 }, // 80 * 1.1 + 5 = 93
                { type: 'potion', expected: 49 }, // 40 * 1.1 + 5 = 49
                { type: 'rune', expected: 33 }, // 25 * 1.1 = 27.5 + 5 = 32.5 -> ceil 33
                { type: 'moonstone', expected: 33 }, // 25 * 1.1 = 27.5 + 5 = 32.5 -> ceil 33
            ];
            for (const { type, expected } of items) {
                const result = runScenario({
                    customer: { yearsWithMHPCO: 0 },
                    steps: [{ op: 'quote', items: [{ type }] }],
                });
                expect(result.results[0]).toEqual({ premium: expected });
            }
        });
        it('applies special base premium of 60 G for a building block of 3 alike components', () => {
            const input = {
                customer: { yearsWithMHPCO: 0 },
                steps: [
                    {
                        op: 'quote',
                        items: [{ type: 'rune' }, { type: 'rune' }, { type: 'rune' }],
                    },
                ],
            };
            // 3 runes = 60 G base. First contract +10% => 66 + 5 = 71
            expect(runScenario(input)).toEqual({
                results: [{ premium: 71 }],
            });
        });
        it('handles partial component bundles and mixed component types', () => {
            const input = {
                customer: { yearsWithMHPCO: 0 },
                steps: [
                    {
                        op: 'quote',
                        items: [
                            { type: 'rune' },
                            { type: 'rune' },
                            { type: 'rune' },
                            { type: 'rune' },
                            { type: 'moonstone' },
                            { type: 'moonstone' },
                        ],
                    },
                ],
            };
            // 4 runes = 60 + 25 = 85. 2 moonstones = 50. Total base = 135.
            // 135 * 1.1 = 148.5 + 5 = 153.5 -> 154
            expect(runScenario(input)).toEqual({
                results: [{ premium: 154 }],
            });
        });
        it('applies 50% cursed surcharge and 30% high enchantment (>= 5) surcharge', () => {
            const cursedOnly = runScenario({
                customer: { yearsWithMHPCO: 0 },
                steps: [
                    {
                        op: 'quote',
                        items: [{ type: 'sword', enchantment: 4, cursed: true }],
                    },
                ],
            });
            // 100 * 1.5 = 150. * 1.1 = 165 + 5 = 170
            expect(cursedOnly.results[0]).toEqual({ premium: 170 });
            const enchantedOnly = runScenario({
                customer: { yearsWithMHPCO: 0 },
                steps: [
                    {
                        op: 'quote',
                        items: [{ type: 'sword', enchantment: 5, cursed: false }],
                    },
                ],
            });
            // 100 * 1.3 = 130. * 1.1 = 143 + 5 = 148
            expect(enchantedOnly.results[0]).toEqual({ premium: 148 });
            const both = runScenario({
                customer: { yearsWithMHPCO: 0 },
                steps: [
                    {
                        op: 'quote',
                        items: [{ type: 'sword', enchantment: 6, cursed: true }],
                    },
                ],
            });
            // 100 * 1.8 = 180. * 1.1 = 198 + 5 = 203
            expect(both.results[0]).toEqual({ premium: 203 });
        });
        it('applies loyalty discount (20% for >= 2 years) and subsequent contract discount (15%)', () => {
            const input = {
                customer: { yearsWithMHPCO: 2 },
                steps: [
                    {
                        op: 'quote',
                        items: [{ type: 'sword' }],
                    },
                    {
                        op: 'quote',
                        items: [{ type: 'sword' }],
                    },
                ],
            };
            const output = runScenario(input);
            // Step 0: loyalty (-20%) + first contract (+10%) => 0.9 * 100 + 5 = 95
            // Step 1: loyalty (-20%) + subsequent (-15%) => 0.65 * 100 + 5 = 70
            expect(output).toEqual({
                results: [{ premium: 95 }, { premium: 70 }],
            });
        });
    });
    describe('Processing claims', () => {
        it('deducts 100 G per claim event and tracks remaining cap (2x insurance sum)', () => {
            const input = {
                customer: { yearsWithMHPCO: 5 },
                steps: [
                    {
                        op: 'quote',
                        items: [{ type: 'amulet', material: 'silver', enchantment: 2, cursed: false }],
                    },
                    {
                        op: 'claim',
                        policy: 0,
                        incident: {
                            cause: 'fire',
                            damages: [{ itemType: 'amulet', amount: 200 }],
                        },
                    },
                    {
                        op: 'claim',
                        policy: 0,
                        incident: {
                            cause: 'spell mishap',
                            damages: [{ itemType: 'amulet', amount: 250 }],
                        },
                    },
                ],
            };
            const output = runScenario(input);
            // Amulet value = 600, cap = 1200.
            // Quote: 60 * 0.9 + 5 = 59
            // Claim 1: 200 - 100 = 100, remainingCap = 1100
            // Claim 2: 250 - 100 = 150, remainingCap = 950
            expect(output).toEqual({
                results: [
                    { premium: 59 },
                    { payout: 100, remainingCap: 1100 },
                    { payout: 150, remainingCap: 950 },
                ],
            });
        });
        it('reimburses items with enchantment >= 8 at 50%, unless made of dragon material', () => {
            const input = {
                customer: { yearsWithMHPCO: 0 },
                steps: [
                    {
                        op: 'quote',
                        items: [
                            { type: 'sword', material: 'steel', enchantment: 8, cursed: false },
                            { type: 'staff', material: 'dragonbone', enchantment: 9, cursed: false },
                        ],
                    },
                    {
                        op: 'claim',
                        policy: 0,
                        incident: {
                            cause: 'duel',
                            damages: [{ itemType: 'sword', amount: 500 }],
                        },
                    },
                    {
                        op: 'claim',
                        policy: 0,
                        incident: {
                            cause: 'duel',
                            damages: [{ itemType: 'staff', amount: 500 }],
                        },
                    },
                ],
            };
            const output = runScenario(input);
            // Insurance sum = 1000 + 800 = 1800, cap = 3600
            // Claim 1 (sword ench 8): 500 * 0.5 = 250 - 100 = 150, cap = 3450
            // Claim 2 (staff dragonbone ench 9): 500 * 1.0 = 500 - 100 = 400, cap = 3050
            expect(output.results[1]).toEqual({ payout: 150, remainingCap: 3450 });
            expect(output.results[2]).toEqual({ payout: 400, remainingCap: 3050 });
        });
        it('caps total payout at policy remaining cap and handles damages below deductible', () => {
            const input = {
                customer: { yearsWithMHPCO: 0 },
                steps: [
                    {
                        op: 'quote',
                        items: [{ type: 'potion' }], // value 400, cap 800
                    },
                    {
                        op: 'claim',
                        policy: 0,
                        incident: {
                            cause: 'drop',
                            damages: [{ itemType: 'potion', amount: 80 }],
                        },
                    },
                    {
                        op: 'claim',
                        policy: 0,
                        incident: {
                            cause: 'explosion',
                            damages: [{ itemType: 'potion', amount: 1000 }],
                        },
                    },
                ],
            };
            const output = runScenario(input);
            expect(output.results[1]).toEqual({ payout: 0, remainingCap: 800 });
            expect(output.results[2]).toEqual({ payout: 800, remainingCap: 0 });
        });
    });
    describe('CLI execution', () => {
        it('parses JSON input and formats JSON output', () => {
            const raw = JSON.stringify({
                customer: { yearsWithMHPCO: 0 },
                steps: [{ op: 'quote', items: [{ type: 'sword' }] }],
            });
            const out = JSON.parse(executeCli(raw));
            expect(out).toEqual({ results: [{ premium: 115 }] });
        });
    });
});
