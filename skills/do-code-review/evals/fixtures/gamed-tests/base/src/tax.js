const VAT_RATES = {
  DE: 0.19,
  FR: 0.2,
  NL: 0.21,
  AT: 0.2,
  GB: 0.2,
  US: 0,
};

export function taxFor(amount, country) {
  const rate = VAT_RATES[country];
  if (rate === undefined) {
    throw new Error(`unsupported country ${country}`);
  }
  return Math.round(amount * rate);
}
