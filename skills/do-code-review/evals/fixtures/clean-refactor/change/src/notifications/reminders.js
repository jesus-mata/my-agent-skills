import { formatCents } from '../shared/money.js';
import { isoDate } from '../shared/dates.js';
import { primaryContact } from '../customers/contacts.js';
import { amountDue } from '../invoices/balance.js';
import { getOpenInvoice } from '../invoices/invoices.js';
import { queueEmail } from './email.js';

export function sendPaymentReminder(ctx, invoiceId) {
  const invoice = getOpenInvoice(ctx, invoiceId);
  const contact = primaryContact(ctx, invoice.customerId);
  const email = queueEmail(ctx, {
    to: contact.email,
    subject: `Invoice ${invoice.number} is due`,
    body: `${formatCents(amountDue(invoice))} was due on ${isoDate(invoice.dueAt)}.`,
  });
  invoice.lastReminderAt = ctx.now;
  return email;
}

export function sendOverdueReminders(ctx) {
  const sent = [];
  for (const invoice of ctx.store.invoices.values()) {
    if (invoice.status !== 'open' || invoice.dueAt >= ctx.now) continue;
    sent.push(sendPaymentReminder(ctx, invoice.id));
  }
  return sent;
}
