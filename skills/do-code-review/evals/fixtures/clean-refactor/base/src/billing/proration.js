import { DeskError } from '../shared/errors.js';
import { findPlan } from '../subscriptions/plans.js';

export function prorationCredit(planId, periodStart, periodEnd, changedAt) {
  const plan = findPlan(planId);
  if (!(periodEnd > periodStart)) throw new DeskError('invalid_period', 'the period must end after it starts');
  if (changedAt < periodStart || changedAt >= periodEnd) {
    throw new DeskError('invalid_period', 'the change must fall inside the period');
  }
  const unused = (periodEnd - changedAt) / (periodEnd - periodStart);
  return Math.round(plan.monthlyPrice * unused);
}
