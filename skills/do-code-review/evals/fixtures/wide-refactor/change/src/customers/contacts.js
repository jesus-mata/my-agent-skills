import { fail, ok } from '../shared/result.js';
import { getCustomer } from './customers.js';

const ROLES = ['billing', 'technical', 'owner'];

export function addContact(store, customerId, input) {
  const found = getCustomer(store, customerId);
  if (!found.ok) return found;
  const role = input.role ?? 'billing';
  if (!ROLES.includes(role)) return fail('invalid_input', `unknown role ${role}`);
  const email = (input.email ?? '').trim().toLowerCase();
  if (!email.includes('@')) return fail('invalid_input', 'email is not valid');
  const contacts = store.contacts.get(customerId) ?? [];
  const contact = { id: store.nextId('con'), customerId, email, role };
  contacts.push(contact);
  store.contacts.set(customerId, contacts);
  return ok(contact);
}

export function primaryContact(store, customerId) {
  const found = getCustomer(store, customerId);
  if (!found.ok) return found;
  const contacts = store.contacts.get(customerId) ?? [];
  const billing = contacts.find((contact) => contact.role === 'billing');
  if (billing) return ok(billing);
  if (contacts.length > 0) return ok(contacts[0]);
  return ok({ id: null, customerId, email: found.value.email, role: 'owner' });
}
