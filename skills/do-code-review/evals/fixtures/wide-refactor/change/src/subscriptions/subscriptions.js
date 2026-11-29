import { fail, ok } from '../shared/result.js';
import { addMonths, isoDate } from '../shared/time.js';
import { getCustomer } from '../customers/customers.js';
import { issueInvoice } from '../invoices/invoices.js';
import { findPlan } from './plans.js';

export function startSubscription(store, input, now) {
  const found = getCustomer(store, input.customerId);
  if (!found.ok) return found;
  const customer = found.value;
  if (customer.status !== 'active') return fail('customer_suspended', `${customer.id} is suspended`);
  const plan = findPlan(input.planId);
  if (!plan.ok) return plan;
  const subscription = {
    id: store.nextId('sub'), customerId: customer.id, planId: plan.value.id, status: 'active',
    periodStart: now, periodEnd: addMonths(now, 1), invoiceIds: [],
  };
  store.subscriptions.set(subscription.id, subscription);
  return ok(subscription);
}

function activeSubscription(store, subscriptionId) {
  const subscription = store.subscriptions.get(subscriptionId);
  if (!subscription) return fail('not_found', `no subscription ${subscriptionId}`);
  if (subscription.status !== 'active') return fail('not_active', `${subscriptionId} is ${subscription.status}`);
  return ok(subscription);
}

export function renewSubscription(store, subscriptionId, now) {
  const active = activeSubscription(store, subscriptionId);
  if (!active.ok) return active;
  const subscription = active.value;
  if (now < subscription.periodEnd) return fail('not_due', `${subscriptionId} renews on ${isoDate(subscription.periodEnd)}`);
  const plan = findPlan(subscription.planId);
  if (!plan.ok) return plan;
  subscription.periodStart = subscription.periodEnd;
  subscription.periodEnd = addMonths(subscription.periodStart, 1);
  const description = `${plan.value.name} plan, ${isoDate(subscription.periodStart)} to ${isoDate(subscription.periodEnd)}`;
  const invoice = issueInvoice(store, { customerId: subscription.customerId, lines: [{ description, amount: plan.value.monthlyPrice }] }, now);
  if (!invoice.ok) return invoice;
  subscription.invoiceIds.push(invoice.value.id);
  return ok(subscription);
}

export function cancelSubscription(store, subscriptionId, now) {
  const active = activeSubscription(store, subscriptionId);
  if (!active.ok) return active;
  active.value.status = 'cancelled';
  active.value.cancelledAt = now;
  return ok(active.value);
}
