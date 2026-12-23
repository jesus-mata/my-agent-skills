import { DeskError } from '../shared/errors.js';
import { addMonths, isoDate } from '../shared/dates.js';
import { getActiveCustomer } from '../customers/customers.js';
import { issueInvoice } from '../invoices/invoices.js';
import { findPlan } from './plans.js';

export function startSubscription(ctx, input) {
  const customer = getActiveCustomer(ctx, input.customerId);
  const plan = findPlan(input.planId);
  const subscription = {
    id: ctx.store.nextId('sub'), customerId: customer.id, planId: plan.id, status: 'active',
    periodStart: ctx.now, periodEnd: addMonths(ctx.now, 1), invoiceIds: [],
  };
  ctx.store.subscriptions.set(subscription.id, subscription);
  return subscription;
}

function activeSubscription(ctx, subscriptionId) {
  const subscription = ctx.store.subscriptions.get(subscriptionId);
  if (!subscription) throw new DeskError('not_found', `no subscription ${subscriptionId}`);
  if (subscription.status !== 'active') throw new DeskError('not_active', `${subscriptionId} is ${subscription.status}`);
  return subscription;
}

export function renewSubscription(ctx, subscriptionId) {
  const subscription = activeSubscription(ctx, subscriptionId);
  if (ctx.now < subscription.periodEnd) throw new DeskError('not_due', `${subscriptionId} renews on ${isoDate(subscription.periodEnd)}`);
  const plan = findPlan(subscription.planId);
  const periodStart = subscription.periodEnd;
  const periodEnd = addMonths(periodStart, 1);
  const description = `${plan.name} plan, ${isoDate(periodStart)} to ${isoDate(periodEnd)}`;
  const invoice = issueInvoice(ctx, { customerId: subscription.customerId, lines: [{ description, amount: plan.monthlyPrice }] });
  subscription.periodStart = periodStart;
  subscription.periodEnd = periodEnd;
  subscription.invoiceIds.push(invoice.id);
  return subscription;
}

export function cancelSubscription(ctx, subscriptionId) {
  const subscription = activeSubscription(ctx, subscriptionId);
  subscription.status = 'cancelled';
  subscription.cancelledAt = ctx.now;
  return subscription;
}
