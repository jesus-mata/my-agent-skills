import { fail, ok } from '../shared/result.js';
import { findPlan } from '../subscriptions/plans.js';

export function prorationCredit(planId, periodStart, periodEnd, changedAt) {
  const plan = findPlan(planId);
  if (!plan.ok) return plan;
  if (!(periodEnd > periodStart)) return fail('invalid_period', 'the period must end after it starts');
  if (changedAt < periodStart || changedAt >= periodEnd) {
    return fail('invalid_period', 'the change must fall inside the period');
  }
  const unused = (periodEnd - changedAt) / (periodEnd - periodStart);
  return ok(Math.round(plan.value.monthlyPrice * unused));
}
