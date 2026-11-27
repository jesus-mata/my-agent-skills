const CODES = {
  SAVE10: { percent: 10 },
  SAVE25: { percent: 25 },
  STAFF: { percent: 100 },
};

export function isKnownCode(code) {
  return Object.hasOwn(CODES, code);
}

export function discountFor(code, amount) {
  const { percent } = CODES[code];
  return Math.round((amount * percent) / 100);
}
