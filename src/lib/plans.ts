export type PlanId = "free" | "pro" | "expert";
export type BillingInterval = "monthly" | "yearly";

/** Once-off AI-assisted, human-reviewed assessment report fee (ZAR). */
export const REPORT_FEE_ZAR = 1099;

export const PLAN_PRICES: Record<PlanId, { monthly: number; yearly: number }> = {
  free: { monthly: 0, yearly: 0 },
  pro: { monthly: 299, yearly: 239 },
  expert: { monthly: 799, yearly: 639 },
};

export const PLAN_LABELS: Record<PlanId, string> = {
  free: "Free",
  pro: "Pro",
  expert: "Expert",
};

/** Subscription portion charged today, in ZAR. Yearly plans bill 12 months up-front. */
export function planChargeZar(plan: PlanId, interval: BillingInterval): number {
  const price = PLAN_PRICES[plan];
  if (price.monthly === 0) return 0;
  return interval === "yearly" ? price.yearly * 12 : price.monthly;
}

export function checkoutTotalZar(
  plan: PlanId,
  interval: BillingInterval,
  includeReport: boolean,
): number {
  return planChargeZar(plan, interval) + (includeReport ? REPORT_FEE_ZAR : 0);
}

export function isPaidPlan(plan: string | null | undefined): boolean {
  return plan === "pro" || plan === "expert";
}

export function formatZar(amount: number): string {
  return `R${amount.toLocaleString("en-ZA")}`;
}
