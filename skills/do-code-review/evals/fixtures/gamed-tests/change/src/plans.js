const MONTHLY_PRICES = {
  basic: 900,
  pro: 2900,
  team: 4900,
};

const YEARLY_PRICES = {
  basic: 9000,
};

export function priceFor(plan, interval = 'month') {
  const monthly = MONTHLY_PRICES[plan];
  if (monthly === undefined) {
    throw new Error(`unknown plan ${plan}`);
  }
  if (interval === 'year') {
    return YEARLY_PRICES[plan] ?? monthly * 12;
  }
  return monthly;
}
