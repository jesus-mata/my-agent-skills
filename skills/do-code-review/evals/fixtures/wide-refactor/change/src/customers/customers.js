import { fail, ok } from '../shared/result.js';

const SEGMENTS = ['smb', 'midmarket', 'enterprise'];
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function registerCustomer(store, input, now) {
  const name = (input.name ?? '').trim();
  if (!name) return fail('invalid_input', 'name is required');
  if (!EMAIL.test(input.email ?? '')) return fail('invalid_input', 'email is not valid');
  const segment = input.segment ?? 'smb';
  if (!SEGMENTS.includes(segment)) return fail('invalid_input', `unknown segment ${segment}`);
  const email = input.email.toLowerCase();
  for (const existing of store.customers.values()) {
    if (existing.email === email) return fail('duplicate_email', `${email} is already registered`);
  }
  const customer = { id: store.nextId('cus'), name, email, segment, status: 'active', createdAt: now };
  store.customers.set(customer.id, customer);
  return ok(customer);
}

export function getCustomer(store, id) {
  const customer = store.customers.get(id);
  if (!customer) return fail('not_found', `no customer ${id}`);
  return ok(customer);
}

export function suspendCustomer(store, id) {
  const found = getCustomer(store, id);
  if (!found.ok) return found;
  const customer = found.value;
  if (customer.status === 'suspended') {
    return fail('already_suspended', `${id} is already suspended`);
  }
  customer.status = 'suspended';
  return ok(customer);
}
