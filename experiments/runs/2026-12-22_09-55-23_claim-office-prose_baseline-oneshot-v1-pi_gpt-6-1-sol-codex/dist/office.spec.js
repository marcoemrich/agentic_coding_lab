import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { runScenario } from './office.js';
const quote = (items, years = 0) => runScenario({
    customer: { yearsWithMHPCO: years }, steps: [{ op: 'quote', items }],
}).results[0];
const damage = (policy, damages) => ({
    op: 'claim', policy, incident: { cause: 'fire', damages: damages.map(([itemType, amount]) => ({ itemType, amount })) },
});
const claims = (items, events) => runScenario({
    customer: { yearsWithMHPCO: 0 },
    steps: [{ op: 'quote', items }, ...events.map(event => damage(0, event))],
}).results.slice(1);
describe('premiums', () => {
    it.each([['sword', 115], ['amulet', 71], ['staff', 93], ['potion', 49], ['rune', 33], ['moonstone', 33]])('prices %s', (type, premium) => expect(quote([{ type: String(type) }])).toEqual({ premium }));
    it('sums mixed items and adds only one fee', () => {
        expect(quote(['sword', 'amulet', 'staff', 'potion'].map(type => ({ type })))).toEqual({ premium: 313 });
    });
    it('adds curse risk', () => expect(quote([{ type: 'sword', cursed: true }])).toEqual({ premium: 170 }));
    it.each([[4, 115], [5, 148], [8, 148]])('enchantment %i has premium %i', (enchantment, premium) => {
        expect(quote([{ type: 'sword', enchantment }])).toEqual({ premium });
    });
    it('adds both risk surcharges', () => {
        expect(quote([{ type: 'sword', cursed: true, enchantment: 5 }])).toEqual({ premium: 203 });
    });
    it.each([[1, 115], [2, 93], [10, 93]])('loyalty at year %i', (years, premium) => {
        expect(quote([{ type: 'sword' }], years)).toEqual({ premium });
    });
    it('applies risks only to affected items', () => {
        expect(quote([{ type: 'sword', cursed: true }, { type: 'amulet' }])).toEqual({ premium: 236 });
    });
    it.each([[2, 60], [3, 71], [4, 99], [6, 137], [7, 165]])('bundles %i alike components', (count, premium) => {
        expect(quote(Array.from({ length: count }, () => ({ type: 'rune' })))).toEqual({ premium });
    });
    it('does not bundle different component types', () => {
        expect(quote([{ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' }])).toEqual({ premium: 88 });
    });
    it('applies risk to component bundles', () => {
        expect(quote(Array.from({ length: 3 }, () => ({ type: 'rune', cursed: true })))).toEqual({ premium: 104 });
    });
    it('keeps main items at their list price even in threes', () => {
        expect(quote(Array.from({ length: 3 }, () => ({ type: 'sword' })))).toEqual({ premium: 335 });
    });
    it('charges only the fee for an empty policy', () => expect(quote([])).toEqual({ premium: 5 }));
    it('discounts all contracts after the first, independently of claims', () => {
        expect(runScenario({ customer: { yearsWithMHPCO: 2 }, steps: [
                { op: 'quote', items: [{ type: 'sword' }] }, damage(0, [['sword', 200]]),
                { op: 'quote', items: [{ type: 'sword' }] }, { op: 'quote', items: [{ type: 'sword' }] },
            ] }).results).toEqual([{ premium: 93 }, { payout: 100, remainingCap: 1900 }, { premium: 73 }, { premium: 73 }]);
    });
    it('rounds a fractional total up exactly once', () => {
        expect(quote([{ type: 'rune', enchantment: 5, cursed: true }], 2)).toEqual({ premium: 45 });
    });
});
describe('claims', () => {
    it('deducts 100 per incident and tracks the remaining cap', () => {
        expect(claims([{ type: 'amulet' }], [[['amulet', 200]], [['amulet', 250]]])).toEqual([
            { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 },
        ]);
    });
    it.each([0, 50, 100])('never pays negative amounts for damage %i', amount => {
        expect(claims([{ type: 'sword' }], [[['sword', amount]]])).toEqual([{ payout: 0, remainingCap: 2000 }]);
    });
    it('applies the deductible once to combined damages', () => {
        expect(claims([{ type: 'sword' }, { type: 'amulet' }], [[['sword', 150], ['amulet', 150]]]))
            .toEqual([{ payout: 200, remainingCap: 3000 }]);
    });
    it.each([[7, 301], [8, 100], [10, 100]])('reimburses enchantment %i', (enchantment, payout) => {
        expect(claims([{ type: 'sword', enchantment }], [[['sword', 401]]])).toEqual([{ payout, remainingCap: 2000 - payout }]);
    });
    it('fully reimburses dragon material even at high enchantment', () => {
        expect(claims([{ type: 'staff', material: 'dragon', enchantment: 9 }], [[['staff', 401]]]))
            .toEqual([{ payout: 301, remainingCap: 1299 }]);
    });
    it('combines reimbursement rates before the event deductible and rounding', () => {
        expect(claims([{ type: 'sword', enchantment: 8 }, { type: 'amulet', enchantment: 9 }], [[['sword', 201], ['amulet', 201]]])).toEqual([{ payout: 101, remainingCap: 3099 }]);
    });
    it('caps cumulative payouts, including subsequent claims', () => {
        expect(claims([{ type: 'potion' }], [[['potion', 700]], [['potion', 700]], [['potion', 500]]])).toEqual([
            { payout: 600, remainingCap: 200 }, { payout: 200, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
        ]);
    });
    it('values components at 250 each even when bundled', () => {
        expect(claims(Array.from({ length: 3 }, () => ({ type: 'rune' })), [[['rune', 9999]]]))
            .toEqual([{ payout: 1500, remainingCap: 0 }]);
    });
    it('ignores uninsured item types and empty events', () => {
        expect(claims([{ type: 'sword' }], [[['staff', 900]], []])).toEqual([
            { payout: 0, remainingCap: 2000 }, { payout: 0, remainingCap: 2000 },
        ]);
    });
    it('references quote step indexes, with isolated caps', () => {
        expect(runScenario({ customer: { yearsWithMHPCO: 0 }, steps: [
                { op: 'quote', items: [{ type: 'potion' }] }, damage(0, [['potion', 9999]]),
                { op: 'quote', items: [{ type: 'sword' }] }, damage(2, [['sword', 300]]), damage(0, [['potion', 300]]),
            ] }).results).toEqual([{ premium: 49 }, { payout: 800, remainingCap: 0 }, { premium: 90 },
            { payout: 200, remainingCap: 1800 }, { payout: 0, remainingCap: 0 }]);
    });
});
describe('CLI', () => {
    it('reads JSON stdin and emits only JSON stdout', () => {
        const scenario = { customer: { yearsWithMHPCO: 0 }, steps: [
                { op: 'quote', items: [{ type: 'sword' }] }, damage(0, [['sword', 500]]),
            ] };
        const result = spawnSync('./claim-office', { input: JSON.stringify(scenario), encoding: 'utf8' });
        expect(result.status).toBe(0);
        expect(result.stderr).toBe('');
        expect(JSON.parse(result.stdout)).toEqual({ results: [{ premium: 115 }, { payout: 400, remainingCap: 1600 }] });
    });
    it('reports malformed input on stderr with nonzero status', () => {
        const result = spawnSync('./claim-office', { input: '{', encoding: 'utf8' });
        expect(result.status).toBe(1);
        expect(result.stdout).toBe('');
        expect(result.stderr).not.toBe('');
    });
});
