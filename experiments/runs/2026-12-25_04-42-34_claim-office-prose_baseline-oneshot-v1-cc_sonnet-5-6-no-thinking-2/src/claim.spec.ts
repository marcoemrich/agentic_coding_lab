import { createPolicy, processClaim } from "./claim";

const damage = (itemType: string, amount: number) => ({ itemType, amount });

describe("processClaim", () => {
  it("deducts once per incident", () => {
    const policy = createPolicy([{ type: "sword" }, { type: "amulet" }]);
    const result = processClaim(policy, [damage("sword", 200), damage("amulet", 100)]);
    expect(result).toEqual({ payout: 200, remainingCap: 3000 });
  });

  it("halves highly enchanted damage and rounds down", () => {
    const policy = createPolicy([{ type: "sword", enchantment: 8, material: "dragon" }]);
    expect(processClaim(policy, [damage("sword", 501)]).payout).toBe(150);
  });

  it("caps the total payout at twice the insurance sum", () => {
    const policy = createPolicy([{ type: "potion" }]);
    expect(processClaim(policy, [damage("potion", 700)])).toEqual({ payout: 600, remainingCap: 200 });
    expect(processClaim(policy, [damage("potion", 700)])).toEqual({ payout: 200, remainingCap: 0 });
  });

  it("never pays a negative amount or for uninsured items", () => {
    const policy = createPolicy([{ type: "potion" }]);
    expect(processClaim(policy, [damage("potion", 50)]).payout).toBe(0);
    expect(processClaim(policy, [damage("sword", 500)]).payout).toBe(0);
  });

  it("matches repeated damages to distinct items", () => {
    const policy = createPolicy([{ type: "sword" }, { type: "sword", enchantment: 9 }]);
    expect(processClaim(policy, [damage("sword", 400), damage("sword", 400)]).payout).toBe(500);
  });
});
