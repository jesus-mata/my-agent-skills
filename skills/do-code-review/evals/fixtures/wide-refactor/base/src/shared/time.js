export const DAY_MS = 24 * 60 * 60 * 1000;

export function addMonths(ms, months) {
  const date = new Date(ms);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.getTime();
}

export function yearOf(ms) {
  return new Date(ms).getUTCFullYear();
}

export function monthOf(ms) {
  return new Date(ms).getUTCMonth() + 1;
}

export function isoDate(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}
