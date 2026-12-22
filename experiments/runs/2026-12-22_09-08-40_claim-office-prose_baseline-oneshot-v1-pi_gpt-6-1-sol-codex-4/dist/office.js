const PRICES = {
    sword: 100, amulet: 60, staff: 80, potion: 40,
};
const COMPONENT_BASE = 25;
const COMPONENT_BLOCK = 3;
const BLOCK_PREMIUM = 60;
const VALUE_MULTIPLIER = 10;
const CAP_MULTIPLIER = 2;
const CURSED_RISK = 50;
const ENCHANTED_RISK = 30;
const PREMIUM_ENCHANTMENT = 5;
const CLAIM_ENCHANTMENT = 8;
const LOYAL_YEARS = 2;
const LOYAL_RATE = 80;
const INITIAL_RATE = 110;
const REPEAT_RATE = 85;
const PERCENT = 100;
const PREMIUM_DENOMINATOR = PERCENT * PERCENT * PERCENT;
const HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
const PROCESSING_FEE = 5;
const DEDUCTIBLE = 100;
function basePremium(item) {
    return Object.hasOwn(PRICES, item.type) ? PRICES[item.type] : COMPONENT_BASE;
}
function riskRate(item) {
    return PERCENT + (item.cursed ? CURSED_RISK : 0) +
        ((item.enchantment ?? 0) >= PREMIUM_ENCHANTMENT ? ENCHANTED_RISK : 0);
}
function itemGroupKey(item) {
    // Components must be alike, including their premium-affecting attributes.
    return JSON.stringify([item.type, item.material ?? '', item.enchantment ?? 0, item.cursed ?? false]);
}
function riskAdjustedBase(items) {
    const components = new Map();
    let total = 0;
    for (const item of items) {
        if (Object.hasOwn(PRICES, item.type)) {
            total += basePremium(item) * riskRate(item);
        }
        else {
            const key = itemGroupKey(item);
            const group = components.get(key) ?? { item, count: 0 };
            group.count++;
            components.set(key, group);
        }
    }
    for (const { item, count } of components.values()) {
        const base = Math.floor(count / COMPONENT_BLOCK) * BLOCK_PREMIUM +
            (count % COMPONENT_BLOCK) * COMPONENT_BASE;
        total += base * riskRate(item);
    }
    return total;
}
function quote(items, years, contracts) {
    // Keep the percentage numerator integral and round only the final amount.
    const loyalty = years >= LOYAL_YEARS ? LOYAL_RATE : PERCENT;
    const contractRate = contracts === 0 ? INITIAL_RATE : REPEAT_RATE;
    const numerator = riskAdjustedBase(items) * loyalty * contractRate;
    return Math.ceil(numerator / PREMIUM_DENOMINATOR) + PROCESSING_FEE;
}
function reimbursable(items, incident) {
    return incident.damages.reduce((total, damage) => {
        const item = items.find(candidate => candidate.type === damage.itemType);
        if (!item)
            return total;
        const reduced = item.material !== 'dragon' &&
            (item.enchantment ?? 0) >= CLAIM_ENCHANTMENT;
        return total + Math.max(0, damage.amount) * (reduced ? HIGH_ENCHANTMENT_REIMBURSEMENT : 1);
    }, 0);
}
function claim(policy, incident) {
    // Rounding in the office's favor means rounding payouts down.
    const eligible = Math.floor(Math.max(0, reimbursable(policy.items, incident) - DEDUCTIBLE));
    const payout = Math.min(eligible, policy.remainingCap);
    policy.remainingCap -= payout;
    return { payout, remainingCap: policy.remainingCap };
}
export function processScenario(scenario) {
    const policies = new Map();
    const results = [];
    let contracts = 0;
    for (const [index, step] of scenario.steps.entries()) {
        if (step.op === 'quote') {
            const premium = quote(step.items, scenario.customer.yearsWithMHPCO, contracts);
            const insuranceSum = step.items.reduce((sum, item) => sum + basePremium(item) * VALUE_MULTIPLIER, 0);
            policies.set(index, { items: step.items, remainingCap: insuranceSum * CAP_MULTIPLIER });
            contracts++;
            results.push({ premium });
        }
        else {
            const policy = policies.get(step.policy);
            if (!policy)
                throw new Error(`No policy created by step ${step.policy}`);
            results.push(claim(policy, step.incident));
        }
    }
    return { results };
}
