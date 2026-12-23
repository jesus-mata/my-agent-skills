import { DeskError } from './errors.js';

export function formatCents(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}$${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

export function requirePositiveCents(amount) {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new DeskError('invalid_amount', 'amount must be a positive integer of cents');
  }
}
