import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Direction } from "@/lib/assessment";
import { ensureAccount, persistAssessment, seedRoadmap } from "@/lib/account.server";

export const getAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = (context.claims["email"] as string | undefined) ?? null;
    return ensureAccount({ userId: context.userId, email });
  });

export const saveAssessment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      direction: Direction | null;
      answers: Record<string, string>;
      completed: boolean;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const email = (context.claims["email"] as string | undefined) ?? null;
    await ensureAccount({ userId: context.userId, email });
    return persistAssessment({
      userId: context.userId,
      direction: data.direction,
      answers: data.answers ?? {},
      completed: Boolean(data.completed),
    });
  });

export const getRoadmapTasks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await seedRoadmap(context.userId, null);
    const { data, error } = await context.supabase
      .from("roadmap_tasks")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const setTaskStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; status: string }) => input)
  .handler(async ({ data, context }) => {
    const allowed = ["not_started", "in_progress", "blocked", "done"];
    if (!allowed.includes(data.status)) throw new Error("Unknown task status");
    const { error } = await context.supabase
      .from("roadmap_tasks")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getPartners = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("partners")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

