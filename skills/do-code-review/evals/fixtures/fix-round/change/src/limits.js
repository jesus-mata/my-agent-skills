const MAX_MS = 4 * 60 * 60 * 1000;

export function isTooLong({ start, end }) {
  return end - start > MAX_MS;
}
