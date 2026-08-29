import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { BillingInterval, PlanId } from "@/lib/plans";
import { ensureAccount } from "@/lib/account.server";
import { createCheckout, fetchTransaction, unlockPaidEntitlements } from "@/lib/paystack.server";

export const startCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      plan: PlanId;
      interval: BillingInterval;
      includeReport: boolean;
      origin: string;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const plans: PlanId[] = ["free", "pro", "expert"];
    const intervals: BillingInterval[] = ["monthly", "yearly"];
    
    // Validate input
    if (!plans.includes(data.plan)) throw new Error("Unknown plan");
    if (!intervals.includes(data.interval)) throw new Error("Unknown billing interval");

    const email = (context.claims["email"] as string | undefined) ?? null;
    if (!email) throw new Error("Your account has no email address on file.");
    await ensureAccount({ userId: context.userId, email });

    // For free plan, user can opt in to report; for paid plans, report is always included
    const shouldIncludeReport = data.plan === "free" ? Boolean(data.includeReport) : true;

    // If free plan and no report requested, nothing to charge
    if (data.plan === "free" && !shouldIncludeReport) {
      return { free: true as const, authorizationUrl: null, reference: null, amountZar: 0 };
    }

    const checkout = await createCheckout({
      userId: context.userId,
      email,
      plan: data.plan,
      interval: data.interval,
      includeReport: shouldIncludeReport,
      origin: data.origin,
    });

    return { free: false as const, ...checkout };
  });

export const confirmCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { reference: string }) => input)
  .handler(async ({ data, context }) => {
    if (!data.reference || data.reference.length > 120) throw new Error("Invalid reference");

    const { data: payment, error } = await context.supabase
      .from("payments")
      .select("reference, status, plan, include_report, amount")
      .eq("reference", data.reference)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!payment) throw new Error("We could not find that payment on your account.");

    const transaction = await fetchTransaction(data.reference);
    const result = await unlockPaidEntitlements({
      reference: data.reference,
      status: transaction.status,
      raw: transaction.raw,
    });

    return {
      status: transaction.status,
      plan: result.plan ?? payment.plan,
      reportPaid: result.reportPaid,
      amountZar: Math.round((payment.amount ?? 0) / 100),
    };
  });
