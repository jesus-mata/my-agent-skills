import { formatCents } from '../shared/money.js';
import { DeskError } from '../shared/errors.js';
import { isoDate } from '../shared/time.js';
import { primaryContact } from '../customers/contacts.js';
import { getInvoice } from '../invoices/invoices.js';
import { queueEmail } from './email.js';

export function sendPaymentReminder(store, invoiceId, now) {
  const invoice = getInvoice(store, invoiceId);
  if (invoice.status !== 'open') throw new DeskError('not_open', `${invoice.number} is ${invoice.status}`);
  const contact = primaryContact(store, invoice.customerId);
  const balance = invoice.total + invoice.lateFee - invoice.paid;
  const email = queueEmail(store, {
    to: contact.email,
    subject: `Invoice ${invoice.number} is due`,
    body: `${formatCents(balance)} was due on ${isoDate(invoice.dueAt)}.`,
  }, now);
  invoice.lastReminderAt = now;
  return email;
}

export function sendOverdueReminders(store, now) {
  const sent = [];
  for (const invoice of store.invoices.values()) {
    if (invoice.status !== 'open' || invoice.dueAt >= now) continue;
    sent.push(sendPaymentReminder(store, invoice.id, now));
  }
  return sent;
}
