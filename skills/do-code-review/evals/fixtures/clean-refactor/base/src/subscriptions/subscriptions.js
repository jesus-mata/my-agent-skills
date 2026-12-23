import { DeskError } from '../shared/errors.js';
import { addMonths, isoDate } from '../shared/time.js';
import { getCustomer } from '../customers/customers.js';
import { issueInvoice } from '../invoices/invoices.js';
import { findPlan } from './plans.js';

export function startSubscription(store, input, now) {
  const customer = getCustomer(store, input.customerId);
  if (customer.status !== 'active') throw new DeskError('customer_suspended', `${customer.id} is suspended`);
  const plan = findPlan(input.planId);
  const subscription = {
    id: store.nextId('sub'), customerId: customer.id, planId: plan.id, status: 'active',
    periodStart: now, periodEnd: addMonths(now, 1), invoiceIds: [],
  };
  store.subscriptions.set(subscription.id, subscription);
  return subscription;
}

function activeSubscription(store, subscriptionId) {
  const subscription = store.subscriptions.get(subscriptionId);
  if (!subscription) throw new DeskError('not_found', `no subscription ${subscriptionId}`);
  if (subscription.status !== 'active') throw new DeskError('not_active', `${subscriptionId} is ${subscription.status}`);
  return subscription;
}

export function renewSubscription(store, subscriptionId, now) {
  const subscription = activeSubscription(store, subscriptionId);
  if (now < subscription.periodEnd) throw new DeskError('not_due', `${subscriptionId} renews on ${isoDate(subscription.periodEnd)}`);
  const plan = findPlan(subscription.planId);
  const periodStart = subscription.periodEnd;
  const periodEnd = addMonths(periodStart, 1);
  const description = `${plan.name} plan, ${isoDate(periodStart)} to ${isoDate(periodEnd)}`;
  const invoice = issueInvoice(store, { customerId: subscription.customerId, lines: [{ description, amount: plan.monthlyPrice }] }, now);
  subscription.periodStart = periodStart;
  subscription.periodEnd = periodEnd;
  subscription.invoiceIds.push(invoice.id);
  return subscription;
}

export function cancelSubscription(store, subscriptionId, now) {
  const subscription = activeSubscription(store, subscriptionId);
  subscription.status = 'cancelled';
  subscription.cancelledAt = now;
  return subscription;
}
