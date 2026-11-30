import { fail, ok } from '../shared/result.js';

const PATTERN = /^INV-(\d{4})-(\d{4,})$/;

export function formatInvoiceNumber(year, seq) {
  return `INV-${year}-${String(seq).padStart(4, '0')}`;
}

export function parseInvoiceNumber(text) {
  const match = PATTERN.exec(String(text ?? '').trim().toUpperCase());
  if (!match) return fail('invalid_input', `${text} is not an invoice number`);
  return ok({ year: Number(match[1]), seq: Number(match[2]) });
}

export function findInvoiceByNumber(store, text) {
  const parsed = parseInvoiceNumber(text);
  if (!parsed.ok) return parsed;
  const number = formatInvoiceNumber(parsed.value.year, parsed.value.seq);
  for (const invoice of store.invoices.values()) {
    if (invoice.number === number) return ok(invoice);
  }
  return fail('not_found', `no invoice ${number}`);
}
