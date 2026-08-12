import { scoreAssessment, type AssessmentState, type Direction } from "./assessment";
import { roadmapTemplate } from "./roadmap-template";

export interface AccountSnapshot {
  userId: string;
  email: string | null;
  fullName: string | null;
  plan: string;
  planStatus: string;
  reportPaid: boolean;
  assessment: {
    id: string;
    direction: Direction | null;
    answers: Record<string, string>;
    scores: ReturnType<typeof scoreAssessment> | null;
    completed: boolean;
    updatedAt: string;
  } | null;
}

type AdminClient = Awaited<
  typeof import("@/integrations/supabase/client.server")
>["supabaseAdmin"];

async function admin(): Promise<AdminClient> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** Creates the profile + free entitlement rows the first time a user appears. */
export async function ensureAccount(input: {
  userId: string;
  email: string | null;
  fullName?: string | null;
}): Promise<AccountSnapshot> {
  const db = await admin();

  await db.from("profiles").upsert(
    {
      id: input.userId,
      email: input.email,
      ...(input.fullName ? { full_name: input.fullName } : {}),
    },
    { onConflict: "id" },
  );

  const { data: entitlement } = await db
    .from("entitlements")
    .select("*")
    .eq("user_id", input.userId)
    .maybeSingle();

  let plan = entitlement?.plan ?? "free";
  let planStatus = entitlement?.plan_status ?? "active";
  let reportPaid = entitlement?.report_paid ?? false;

  if (!entitlement) {
    await db.from("entitlements").insert({ user_id: input.userId });
    plan = "free";
    planStatus = "active";
    reportPaid = false;
  }

  const { data: profile } = await db
    .from("profiles")
    .select("full_name, email")
    .eq("id", input.userId)
    .maybeSingle();

  const assessment = await latestAssessment(input.userId);

  return {
    userId: input.userId,
    email: profile?.email ?? input.email,
    fullName: profile?.full_name ?? null,
    plan,
    planStatus,
    reportPaid,
    assessment,
  };
}

export async function latestAssessment(userId: string): Promise<AccountSnapshot["assessment"]> {
  const db = await admin();
  const { data } = await db
    .from("assessments")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data) return null;
  return {
    id: data.id,
    direction: (data.direction as Direction | null) ?? null,
    answers: (data.answers ?? {}) as Record<string, string>,
    scores: (data.scores ?? null) as AccountSnapshot["assessment"] extends null
      ? never
      : ReturnType<typeof scoreAssessment> | null,
    completed: data.completed,
    updatedAt: data.updated_at,
  };
}

/** Stores the assessment for a user and seeds their roadmap on first completion. */
export async function persistAssessment(input: {
  userId: string;
  direction: Direction | null;
  answers: Record<string, string>;
  completed: boolean;
}): Promise<AccountSnapshot["assessment"]> {
  const db = await admin();
  const state: AssessmentState = {
    direction: input.direction,
    answers: input.answers,
    completed: input.completed,
  };
  const scores = scoreAssessment(state);

  const existing = await latestAssessment(input.userId);
  const row = {
    user_id: input.userId,
    direction: input.direction,
    answers: input.answers as never,
    scores: scores as never,
    completed: input.completed,
  };

  if (existing) {
    await db.from("assessments").update(row).eq("id", existing.id);
  } else {
    await db.from("assessments").insert(row);
  }

  if (input.completed) await seedRoadmap(input.userId, input.direction);

  return latestAssessment(input.userId);
}

export async function seedRoadmap(userId: string, direction: Direction | null): Promise<void> {
  const db = await admin();
  const { count } = await db
    .from("roadmap_tasks")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if ((count ?? 0) > 0) return;

  const rows = roadmapTemplate(direction).map((task) => ({ ...task, user_id: userId }));
  await db.from("roadmap_tasks").insert(rows);
}
