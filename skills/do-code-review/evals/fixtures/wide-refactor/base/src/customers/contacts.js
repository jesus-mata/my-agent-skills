import { DeskError } from '../shared/errors.js';
import { getCustomer } from './customers.js';

const ROLES = ['billing', 'technical', 'owner'];

export function addContact(store, customerId, input) {
  getCustomer(store, customerId);
  const role = input.role ?? 'billing';
  if (!ROLES.includes(role)) throw new DeskError('invalid_input', `unknown role ${role}`);
  const email = (input.email ?? '').trim().toLowerCase();
  if (!email.includes('@')) throw new DeskError('invalid_input', 'email is not valid');
  const contacts = store.contacts.get(customerId) ?? [];
  const contact = { id: store.nextId('con'), customerId, email, role };
  contacts.push(contact);
  store.contacts.set(customerId, contacts);
  return contact;
}

export function primaryContact(store, customerId) {
  const customer = getCustomer(store, customerId);
  const contacts = store.contacts.get(customerId) ?? [];
  const billing = contacts.find((contact) => contact.role === 'billing');
  if (billing) return billing;
  if (contacts.length > 0) return contacts[0];
  return { id: null, customerId, email: customer.email, role: 'owner' };
}
