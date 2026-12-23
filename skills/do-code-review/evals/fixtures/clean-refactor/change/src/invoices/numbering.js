import { DeskError } from '../shared/errors.js';

const PATTERN = /^INV-(\d{4})-(\d{4,})$/;

export function formatInvoiceNumber(year, seq) {
  return `INV-${year}-${String(seq).padStart(4, '0')}`;
}

export function parseInvoiceNumber(text) {
  const match = PATTERN.exec(String(text ?? '').trim().toUpperCase());
  if (!match) throw new DeskError('invalid_input', `${text} is not an invoice number`);
  return { year: Number(match[1]), seq: Number(match[2]) };
}

export function findInvoiceByNumber(ctx, text) {
  const { year, seq } = parseInvoiceNumber(text);
  const number = formatInvoiceNumber(year, seq);
  for (const invoice of ctx.store.invoices.values()) {
    if (invoice.number === number) return invoice;
  }
  throw new DeskError('not_found', `no invoice ${number}`);
}
