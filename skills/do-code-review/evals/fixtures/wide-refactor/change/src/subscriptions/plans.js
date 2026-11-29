import { fail, ok } from '../shared/result.js';

export const PLANS = [
  { id: 'starter', name: 'Starter', monthlyPrice: 2900 },
  { id: 'team', name: 'Team', monthlyPrice: 9900 },
  { id: 'business', name: 'Business', monthlyPrice: 29900 },
];

const FREE_MONTHS_ON_ANNUAL = 2;

export function findPlan(planId) {
  const plan = PLANS.find((candidate) => candidate.id === planId);
  if (!plan) return fail('unknown_plan', `no plan ${planId}`);
  return ok(plan);
}

export function annualPrice(planId) {
  const found = findPlan(planId);
  if (!found.ok) return found;
  return ok(found.value.monthlyPrice * (12 - FREE_MONTHS_ON_ANNUAL));
}
