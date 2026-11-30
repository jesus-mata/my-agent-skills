import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { DAY_MS } from '../shared/time.js';
import { addContact } from '../customers/contacts.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice } from '../invoices/invoices.js';
import { sendOverdueReminders, sendPaymentReminder } from './reminders.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

function withInvoice() {
  const store = createStore();
  const customer = registerCustomer(store, { name: 'Acme', email: 'owner@acme.io' }, NOW);
  addContact(store, customer.id, { email: 'ap@acme.io', role: 'billing' });
  const invoice = issueInvoice(store, { customerId: customer.id, lines: [{ amount: 12345 }] }, NOW);
  return { store, customer, invoice };
}

test('reminds the billing contact of the balance', () => {
  const { store, invoice } = withInvoice();
  const email = sendPaymentReminder(store, invoice.id, NOW);
  assert.equal(email.to, 'ap@acme.io');
  assert.equal(email.subject, 'Invoice INV-2026-0001 is due');
  assert.equal(email.body, '$123.45 was due on 2026-04-09.');
  assert.equal(invoice.lastReminderAt, NOW);
});

test('only overdue open invoices are reminded', () => {
  const { store, customer } = withInvoice();
  issueInvoice(store, { customerId: customer.id, lines: [{ amount: 500 }], terms: 'net60' }, NOW);
  const sent = sendOverdueReminders(store, NOW + 31 * DAY_MS);
  assert.deepEqual(sent.map((email) => email.subject), ['Invoice INV-2026-0001 is due']);
});
