export const FIRST_FIVE_COMBO_MENU_IDS = new Set(["p1", "p3", "p4"]);
export const FIRST_FIVE_COMBO_DISCOUNT_CEDIS = 50;

export type FirstFivePromoStatus = {
  enabled: boolean;
  claimed: number;
  remaining: number;
  max: number;
};

export function cartHasEligibleFiftyCombo(cart: { id: string }[]) {
  return cart.some((line) => FIRST_FIVE_COMBO_MENU_IDS.has(line.id));
}

export function estimateFirstFiveDiscount(
  cart: { id: string; price: number; quantity: number }[],
  status: FirstFivePromoStatus | null,
) {
  if (!status?.enabled || status.remaining <= 0) return 0;
  if (!cartHasEligibleFiftyCombo(cart)) return 0;
  return FIRST_FIVE_COMBO_DISCOUNT_CEDIS;
}