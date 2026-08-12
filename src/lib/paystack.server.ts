import type { BillingInterval, PlanId } from "./plans";
import { checkoutTotalZar, planChargeZar, REPORT_FEE_ZAR } from "./plans";

const PAYSTACK_API = "https://api.paystack.co";

export interface PaystackMetadata {
  user_id: string;
  plan: PlanId;
  interval: BillingInterval;
  include_report: boolean;
}

function secretKey(): string {
  const key = process.env["PAYSTACK_SECRET_KEY"];
  if (!key) throw new Error("Payments are not configured yet. Please try again later.");
  return key;
}

function safeOrigin(origin: string): string {
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:" && url.hostname !== "localhost") {
      throw new Error("bad protocol");
    }
    return url.origin;
  } catch {
    throw new Error("Invalid return address for checkout.");
  }
}

export function purposeFor(plan: PlanId, includeReport: boolean): string {
  if (plan === "free") return "report";
  return includeReport ? "plan_with_report" : "plan";
}

/**
 * Creates the Paystack transaction and the matching pending payment row.
 * Amount is always computed server-side from the plan catalogue.
 */
export async function createCheckout(input: {
  userId: string;
  email: string;
  plan: PlanId;
  interval: BillingInterval;
  includeReport: boolean;
  origin: string;
}): Promise<{ authorizationUrl: string; reference: string; amountZar: number }> {
  const totalZar = checkoutTotalZar(input.plan, input.interval, input.includeReport);
  if (totalZar <= 0) throw new Error("Nothing to pay for this selection.");

  const reference = `outlandr_${input.userId.slice(0, 8)}_${Date.now()}`;
  const metadata: PaystackMetadata = {
    user_id: input.userId,
    plan: input.plan,
    interval: input.interval,
    include_report: input.includeReport,
  };

  const response = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.email,
      amount: totalZar * 100,
      currency: "ZAR",
      reference,
      callback_url: `${safeOrigin(input.origin)}/payment/callback`,
      metadata: {
        ...metadata,
        custom_fields: [
          {
            display_name: "Plan",
            variable_name: "plan",
            value: `${input.plan} (${input.interval})`,
          },
          {
            display_name: "Assessment report fee",
            variable_name: "report_fee",
            value: input.includeReport ? `R${REPORT_FEE_ZAR}` : "not included",
          },
        ],
      },
    }),
  });

  const payload = (await response.json()) as {
    status?: boolean;
    message?: string;
    data?: { authorization_url?: string; reference?: string };
  };

  if (!response.ok || !payload.status || !payload.data?.authorization_url) {
    throw new Error(payload.message ?? "Could not start the checkout. Please try again.");
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("payments").insert({
    user_id: input.userId,
    reference,
    email: input.email,
    amount: totalZar * 100,
    currency: "ZAR",
    purpose: purposeFor(input.plan, input.includeReport),
    plan: input.plan,
    include_report: input.includeReport,
    status: "pending",
  });

  return {
    authorizationUrl: payload.data.authorization_url,
    reference,
    amountZar: totalZar,
  };
}

export async function fetchTransaction(reference: string): Promise<{
  status: string;
  amount: number;
  metadata: Partial<PaystackMetadata> | null;
  raw: unknown;
}> {
  const response = await fetch(
    `${PAYSTACK_API}/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: { Authorization: `Bearer ${secretKey()}` } },
  );
  const payload = (await response.json()) as {
    status?: boolean;
    message?: string;
    data?: { status?: string; amount?: number; metadata?: Partial<PaystackMetadata> };
  };
  if (!response.ok || !payload.status || !payload.data) {
    throw new Error(payload.message ?? "Could not verify this payment.");
  }
  return {
    status: payload.data.status ?? "unknown",
    amount: payload.data.amount ?? 0,
    metadata: payload.data.metadata ?? null,
    raw: payload.data,
  };
}

/**
 * Idempotently unlocks whatever the payment covered. Called from both the
 * Paystack webhook and the post-checkout verification.
 */
export async function unlockPaidEntitlements(input: {
  reference: string;
  status: string;
  raw: unknown;
}): Promise<{ applied: boolean; plan: PlanId | null; reportPaid: boolean }> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: payment } = await supabaseAdmin
    .from("payments")
    .select("*")
    .eq("reference", input.reference)
    .maybeSingle();

  if (!payment) return { applied: false, plan: null, reportPaid: false };

  const paid = input.status === "success";
  if (!paid) {
    await supabaseAdmin
      .from("payments")
      .update({ status: input.status, raw: input.raw as never })
      .eq("reference", input.reference);
    return { applied: false, plan: null, reportPaid: false };
  }

  const plan = (payment.plan ?? "free") as PlanId;
  const includeReport = payment.include_report;

  await supabaseAdmin
    .from("payments")
    .update({ status: "paid", raw: input.raw as never })
    .eq("reference", input.reference);

  const now = new Date().toISOString();
  const { data: existing } = await supabaseAdmin
    .from("entitlements")
    .select("*")
    .eq("user_id", payment.user_id)
    .maybeSingle();

  const nextPlan = plan === "free" ? (existing?.plan ?? "free") : plan;
  const reportPaid = includeReport || plan !== "free" ? true : (existing?.report_paid ?? false);

  await supabaseAdmin.from("entitlements").upsert(
    {
      user_id: payment.user_id,
      plan: nextPlan,
      plan_status: "active",
      plan_activated_at: plan === "free" ? (existing?.plan_activated_at ?? null) : now,
      report_paid: reportPaid,
      report_paid_at: reportPaid ? (existing?.report_paid_at ?? now) : null,
      updated_at: now,
    },
    { onConflict: "user_id" },
  );

  return { applied: true, plan: nextPlan as PlanId, reportPaid };
}

export function planChargeSummary(plan: PlanId, interval: BillingInterval, includeReport: boolean) {
  return {
    subscription: planChargeZar(plan, interval),
    report: includeReport ? REPORT_FEE_ZAR : 0,
    total: checkoutTotalZar(plan, interval, includeReport),
  };
}
