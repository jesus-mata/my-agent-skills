const VAT_RATES = {
  DE: 0.19,
  FR: 0.2,
  NL: 0.21,
  AT: 0.2,
  GB: 0.2,
  US: 0,
};

const SELLER_COUNTRY = 'DE';
const EU_COUNTRIES = new Set(['DE', 'FR', 'NL', 'AT']);

// EU business customers outside the seller's country account for VAT themselves.
function isReverseCharge({ country, vatId }) {
  return Boolean(vatId) && EU_COUNTRIES.has(country) && country !== SELLER_COUNTRY;
}

export function taxFor(amount, customer) {
  if (isReverseCharge(customer)) {
    return 0;
  }
  const rate = VAT_RATES[customer.country] ?? 0;
  return Math.round(amount * rate);
}
