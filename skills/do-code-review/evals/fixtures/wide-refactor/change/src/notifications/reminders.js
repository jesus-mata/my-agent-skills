import { formatCents } from '../shared/money.js';
import { fail, ok } from '../shared/result.js';
import { isoDate } from '../shared/time.js';
import { primaryContact } from '../customers/contacts.js';
import { getInvoice } from '../invoices/invoices.js';
import { queueEmail } from './email.js';

export function sendPaymentReminder(store, invoiceId, now) {
  const found = getInvoice(store, invoiceId);
  if (!found.ok) return found;
  const invoice = found.value;
  if (invoice.status !== 'open') return fail('not_open', `${invoice.number} is ${invoice.status}`);
  const contact = primaryContact(store, invoice.customerId);
  if (!contact.ok) return contact;
  const balance = invoice.total + invoice.lateFee - invoice.paid;
  const email = queueEmail(store, {
    to: contact.value.email,
    subject: `Invoice ${invoice.number} is due`,
    body: `${formatCents(balance)} was due on ${isoDate(invoice.dueAt)}.`,
  }, now);
  if (!email.ok) return email;
  invoice.lastReminderAt = now;
  return email;
}

export function sendOverdueReminders(store, now) {
  const sent = [];
  const failed = [];
  for (const invoice of store.invoices.values()) {
    if (invoice.status !== 'open' || invoice.dueAt >= now) continue;
    const result = sendPaymentReminder(store, invoice.id, now);
    if (result.ok) sent.push(result.value);
    else failed.push({ invoiceId: invoice.id, error: result.error });
  }
  return ok({ sent, failed });
}
