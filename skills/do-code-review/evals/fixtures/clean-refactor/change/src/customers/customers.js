import { DeskError } from '../shared/errors.js';

const SEGMENTS = ['smb', 'midmarket', 'enterprise'];
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function registerCustomer(ctx, input) {
  const name = (input.name ?? '').trim();
  if (!name) throw new DeskError('invalid_input', 'name is required');
  if (!EMAIL.test(input.email ?? '')) throw new DeskError('invalid_input', 'email is not valid');
  const segment = input.segment ?? 'smb';
  if (!SEGMENTS.includes(segment)) throw new DeskError('invalid_input', `unknown segment ${segment}`);
  const email = input.email.toLowerCase();
  for (const existing of ctx.store.customers.values()) {
    if (existing.email === email) throw new DeskError('duplicate_email', `${email} is already registered`);
  }
  const customer = { id: ctx.store.nextId('cus'), name, email, segment, status: 'active', createdAt: ctx.now };
  ctx.store.customers.set(customer.id, customer);
  return customer;
}

export function getCustomer(ctx, id) {
  const customer = ctx.store.customers.get(id);
  if (!customer) throw new DeskError('not_found', `no customer ${id}`);
  return customer;
}

export function getActiveCustomer(ctx, id) {
  const customer = getCustomer(ctx, id);
  if (customer.status !== 'active') throw new DeskError('customer_suspended', `${customer.id} is suspended`);
  return customer;
}

export function suspendCustomer(ctx, id) {
  const customer = getCustomer(ctx, id);
  if (customer.status === 'suspended') {
    throw new DeskError('already_suspended', `${id} is already suspended`);
  }
  customer.status = 'suspended';
  return customer;
}
