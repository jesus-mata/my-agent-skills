const MONTHLY_PRICES = {
  basic: 900,
  pro: 2900,
  team: 4900,
};

export function priceFor(plan) {
  const price = MONTHLY_PRICES[plan];
  if (price === undefined) {
    throw new Error(`unknown plan ${plan}`);
  }
  return price;
}
