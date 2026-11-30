import { DeskError } from '../shared/errors.js';

export const PLANS = [
  { id: 'starter', name: 'Starter', monthlyPrice: 2900 },
  { id: 'team', name: 'Team', monthlyPrice: 9900 },
  { id: 'business', name: 'Business', monthlyPrice: 29900 },
];

const FREE_MONTHS_ON_ANNUAL = 2;

export function findPlan(planId) {
  const plan = PLANS.find((candidate) => candidate.id === planId);
  if (!plan) throw new DeskError('unknown_plan', `no plan ${planId}`);
  return plan;
}

export function annualPrice(planId) {
  const plan = findPlan(planId);
  return plan.monthlyPrice * (12 - FREE_MONTHS_ON_ANNUAL);
}
