// Pricing configuration for the application
export const PRICING = {
  starter: {
    500: 9,
    1000: 11,
    2000: 16,
    3000: 19,
    4000: 22,
    5000: 25
  },
  pro: {
    2000: 21,
    3000: 24,
    4000: 27,
    5000: 29
  }
} as const;

export type PlanTier = 'starter' | 'pro';
export type StarterLeadLimit = 500 | 1000 | 2000 | 3000 | 4000 | 5000;
export type ProLeadLimit = 2000 | 3000 | 4000 | 5000;

export function getPrice(plan: PlanTier, leads: number): number {
  if (plan === 'starter' && leads in PRICING.starter) {
    return PRICING.starter[leads as StarterLeadLimit];
  }
  if (plan === 'pro' && leads in PRICING.pro) {
    return PRICING.pro[leads as ProLeadLimit];
  }
  return 0;
}

export const STARTER_FEATURES = [
  "Email validation",
  "Domain age verification", 
  "Basic AI detection",
  "Dashboard access",
  "30-day lead history",
  "1 team member",
  "Email support"
];

export const PRO_FEATURES = [
  "Everything in Starter, plus:",
  "Advanced AI detection",
  "Business-domain matching",
  "Unlimited lead history",
  "3 team members",
  "Weekly CSV export",
  "API access",
  "Webhook alerts",
  "Priority email support"
];
