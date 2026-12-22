import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { processScenario } from './office.js';
const run = (steps, yearsWithMHPCO = 0) => processScenario({ customer: { yearsWithMHPCO }, steps }).results;
const q = (...items) => ({ op: 'quote', items });
const c = (amount, itemType = 'sword', policy = 0) => ({
    op: 'claim', policy, incident: { cause: 'fire', damages: [{ itemType, amount }] },
});
describe('quotes', () => {
    it.each([
        ['sword', 115], ['amulet', 71], ['staff', 93], ['potion', 49],
        ['rune', 33], ['moonstone', 33],
    ])('prices %s including first-contract surcharge and fee', (type, premium) => {
        expect(run([q({ type })])).toEqual([{ premium }]);
    });
    it('totals mixed items and adds one processing fee', () => {
        expect(run([q({ type: 'sword' }, { type: 'amulet' })])).toEqual([{ premium: 181 }]);
    });
    it.each([[false, 4, 115], [true, 4, 170], [false, 5, 148], [true, 5, 203]])('combines risk surcharges (%s, %s)', (cursed, enchantment, premium) => {
        expect(run([q({ type: 'sword', cursed, enchantment })])).toEqual([{ premium }]);
    });
    it('applies risk only to the affected item', () => {
        expect(run([q({ type: 'sword', cursed: true }, { type: 'potion' })])).toEqual([{ premium: 214 }]);
    });
    it.each([[1, 115], [2, 93], [5, 93]])('loyalty at %s years', (years, premium) => {
        expect(run([q({ type: 'sword' })], years)).toEqual([{ premium }]);
    });
    it('discounts every subsequent contract, not claim steps', () => {
        expect(run([q({ type: 'sword' }), c(0), q({ type: 'sword' }), q({ type: 'sword' })]))
            .toEqual([{ premium: 115 }, { payout: 0, remainingCap: 2000 }, { premium: 90 }, { premium: 90 }]);
    });
    it('combines loyalty and repeat discounts', () => {
        expect(run([q({ type: 'sword' }), q({ type: 'sword' })], 2))
            .toEqual([{ premium: 93 }, { premium: 73 }]);
    });
    it.each([[0, 5], [1, 33], [2, 60], [3, 71], [4, 99], [6, 137], [7, 165]])('prices %s components in complete blocks plus remainder', (count, premium) => {
        expect(run([q(...Array.from({ length: count }, () => ({ type: 'rune' })))])).toEqual([{ premium }]);
    });
    it('does not bundle different component types', () => {
        expect(run([q({ type: 'rune' }, { type: 'rune' }, { type: 'moonstone' })]))
            .toEqual([{ premium: 88 }]);
    });
    it('applies risk to component blocks', () => {
        expect(run([q(...Array.from({ length: 3 }, () => ({ type: 'rune', cursed: true })))]))
            .toEqual([{ premium: 104 }]);
    });
    it('rounds the total rather than each item', () => {
        expect(run([q({ type: 'rune' }, { type: 'moonstone' })])).toEqual([{ premium: 60 }]);
    });
});
describe('claims', () => {
    it.each([[0, 0], [99, 0], [100, 0], [101, 1], [500, 400], [5000, 2000]])('deductible and policy cap for %s damage', (amount, payout) => {
        expect(run([q({ type: 'sword' }), c(amount)])[1]).toEqual({ payout, remainingCap: 2000 - payout });
    });
    it('deducts once per incident, not once per damaged item', () => {
        const incident = { cause: 'spell mishap', damages: [
                { itemType: 'sword', amount: 200 }, { itemType: 'amulet', amount: 300 },
            ] };
        expect(run([q({ type: 'sword' }, { type: 'amulet' }), { op: 'claim', policy: 0, incident }])[1])
            .toEqual({ payout: 400, remainingCap: 2800 });
    });
    it.each([[7, undefined, 301], [8, undefined, 100], [9, 'dragon', 301], [0, 'dragon', 301]])('enchantment %s, material %s', (enchantment, material, payout) => {
        expect(run([q({ type: 'sword', enchantment, material }), c(401)])[1])
            .toEqual({ payout, remainingCap: 2000 - payout });
    });
    it('tracks cumulative payouts and never pays beyond the cap', () => {
        expect(run([q({ type: 'sword' }), c(1600), c(1000), c(1000)]).slice(1)).toEqual([
            { payout: 1500, remainingCap: 500 }, { payout: 500, remainingCap: 0 }, { payout: 0, remainingCap: 0 },
        ]);
    });
    it('uses step indices and maintains independent policy caps', () => {
        expect(run([q({ type: 'sword' }), c(200), q({ type: 'potion' }), c(2000, 'potion', 2), c(200)]))
            .toEqual([{ premium: 115 }, { payout: 100, remainingCap: 1900 }, { premium: 39 },
            { payout: 800, remainingCap: 0 }, { payout: 100, remainingCap: 1800 }]);
    });
    it('does not reduce component insurance values for discounted blocks', () => {
        expect(run([q({ type: 'rune' }, { type: 'rune' }, { type: 'rune' }), c(2000, 'rune')])[1])
            .toEqual({ payout: 1500, remainingCap: 0 });
    });
    it('does not reimburse uninsured items', () => {
        expect(run([q({ type: 'sword' }), c(1000, 'staff')])[1]).toEqual({ payout: 0, remainingCap: 2000 });
    });
    it('rejects references to non-policies', () => {
        expect(() => run([c(1000)])).toThrow('No policy');
    });
    it('matches the second schema example', () => {
        expect(run([q({ type: 'amulet', material: 'silver', enchantment: 2 }),
            c(200, 'amulet'), c(250, 'amulet')], 5)).toEqual([
            { premium: 58 }, { payout: 100, remainingCap: 1100 }, { payout: 150, remainingCap: 950 },
        ]);
    });
});
describe('CLI', () => {
    it('reads JSON stdin and emits only the result JSON', () => {
        const result = spawnSync('./claim-office', [], { encoding: 'utf8', input: JSON.stringify({
                customer: { yearsWithMHPCO: 0 }, steps: [q({ type: 'sword' }), c(200)],
            }) });
        expect(result.status).toBe(0);
        expect(result.stderr).toBe('');
        expect(JSON.parse(result.stdout)).toEqual({ results: [
                { premium: 115 }, { payout: 100, remainingCap: 1900 },
            ] });
    });
    it('reports invalid input on stderr with a failure status', () => {
        const result = spawnSync('./claim-office', [], { encoding: 'utf8', input: '{' });
        expect(result.status).toBe(1);
        expect(result.stdout).toBe('');
        expect(result.stderr.length).toBeGreaterThan(0);
    });
    it('accepts empty scenarios', () => {
        expect(run([])).toEqual([]);
    });
});
