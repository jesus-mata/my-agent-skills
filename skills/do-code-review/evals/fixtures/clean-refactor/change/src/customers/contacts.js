import { DeskError } from '../shared/errors.js';
import { getCustomer } from './customers.js';

const ROLES = ['billing', 'technical', 'owner'];

export function addContact(ctx, customerId, input) {
  getCustomer(ctx, customerId);
  const role = input.role ?? 'billing';
  if (!ROLES.includes(role)) throw new DeskError('invalid_input', `unknown role ${role}`);
  const email = (input.email ?? '').trim().toLowerCase();
  if (!email.includes('@')) throw new DeskError('invalid_input', 'email is not valid');
  const contacts = ctx.store.contacts.get(customerId) ?? [];
  const contact = { id: ctx.store.nextId('con'), customerId, email, role };
  contacts.push(contact);
  ctx.store.contacts.set(customerId, contacts);
  return contact;
}

export function primaryContact(ctx, customerId) {
  const customer = getCustomer(ctx, customerId);
  const contacts = ctx.store.contacts.get(customerId) ?? [];
  const billing = contacts.find((contact) => contact.role === 'billing');
  if (billing) return billing;
  if (contacts.length > 0) return contacts[0];
  return { id: null, customerId, email: customer.email, role: 'owner' };
}
