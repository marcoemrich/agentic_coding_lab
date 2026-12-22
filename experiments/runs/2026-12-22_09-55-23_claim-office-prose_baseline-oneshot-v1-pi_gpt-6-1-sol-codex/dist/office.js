const PRICES = {
    sword: { value: 1000, premium: 100 },
    amulet: { value: 600, premium: 60 },
    staff: { value: 800, premium: 80 },
    potion: { value: 400, premium: 40 },
};
const COMPONENT = { value: 250, premium: 25 };
const BUNDLE_SIZE = 3;
const BUNDLE_PREMIUM = 60;
const CURSED_RISK = 50;
const ENCHANTED_RISK = 30;
const RISK_THRESHOLD = 5;
const CLAIM_THRESHOLD = 8;
const PERCENT = 100;
const PREMIUM_SCALE = PERCENT * PERCENT * PERCENT;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 80;
const INITIAL_PERCENT = 110;
const REPEAT_PERCENT = 85;
const FEE = 5;
const DEDUCTIBLE = 100;
const CAP_MULTIPLIER = 2;
const HALF = 2;
function price(item) {
    return Object.hasOwn(PRICES, item.type) ? PRICES[item.type] : COMPONENT;
}
function riskPercent(item) {
    return PERCENT + (item.cursed ? CURSED_RISK : 0)
        + ((item.enchantment ?? 0) >= RISK_THRESHOLD ? ENCHANTED_RISK : 0);
}
function baseRiskPremium(items) {
    const groups = new Map();
    for (const item of items) {
        const key = JSON.stringify([item.type, item.material ?? '', item.enchantment ?? 0, item.cursed ?? false]);
        const group = groups.get(key) ?? { item, count: 0 };
        group.count++;
        groups.set(key, group);
    }
    let total = 0;
    for (const { item, count } of groups.values()) {
        const base = price(item) === COMPONENT
            ? Math.floor(count / BUNDLE_SIZE) * BUNDLE_PREMIUM + (count % BUNDLE_SIZE) * COMPONENT.premium
            : count * price(item).premium;
        // Risk surcharges are additive; retain hundredths until the final rounding.
        total += base * riskPercent(item);
    }
    return total;
}
export function quotePremium(items, years, contracts) {
    const loyalty = years >= LOYALTY_YEARS ? LOYALTY_PERCENT : PERCENT;
    const contract = contracts === 0 ? INITIAL_PERCENT : REPEAT_PERCENT;
    return Math.ceil(baseRiskPremium(items) * loyalty * contract / PREMIUM_SCALE) + FEE;
}
function reimbursement(policy, damage) {
    const item = policy.items.find(candidate => candidate.type === damage.itemType);
    if (!item)
        return 0;
    const amount = Math.max(0, damage.amount);
    if (item.material === 'dragon')
        return amount;
    return (item.enchantment ?? 0) >= CLAIM_THRESHOLD ? amount / HALF : amount;
}
function processClaim(policy, step) {
    const reimbursable = step.incident.damages.reduce((sum, damage) => sum + reimbursement(policy, damage), 0);
    // Round down payments, and apply the deductible once per event, not per item.
    const payout = Math.min(policy.remainingCap, Math.max(0, Math.floor(reimbursable - DEDUCTIBLE)));
    policy.remainingCap -= payout;
    return { payout, remainingCap: policy.remainingCap };
}
export function runScenario(scenario) {
    const policies = new Map();
    let contracts = 0;
    const results = scenario.steps.map((step, index) => {
        if (step.op === 'claim') {
            const policy = policies.get(step.policy);
            if (!policy)
                throw new Error(`No policy at step ${step.policy}`);
            return processClaim(policy, step);
        }
        const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, contracts);
        const insuranceSum = step.items.reduce((sum, item) => sum + price(item).value, 0);
        policies.set(index, { items: step.items, remainingCap: CAP_MULTIPLIER * insuranceSum });
        contracts++;
        return { premium };
    });
    return { results };
}
