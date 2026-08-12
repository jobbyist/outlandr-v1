import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Clock, Coins, Link2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppNav } from "@/components/app-nav";
import { AuroraBackground } from "@/components/aurora-background";
import { getRoadmapTasks, setTaskStatus } from "@/lib/account.functions";
import { formatZar } from "@/lib/plans";

export const Route = createFileRoute("/_authenticated/roadmap")({
  head: () => ({
    meta: [
      { title: "Relocation Roadmap — Every Task, Cost and Timeline | Outlandr" },
      {
        name: "description",
        content:
          "Work through your relocation roadmap with status, priority, cost estimates, durations, dependencies and AI guidance per task.",
      },
      { property: "og:title", content: "Your Relocation Roadmap | Outlandr" },
      {
        property: "og:description",
        content: "Status, priority, costs, durations, dependencies and guidance for every task.",
      },
    ],
  }),
  component: RoadmapPage,
});

const STATUSES = ["not_started", "in_progress", "blocked", "done"] as const;
const statusLabels: Record<string, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Complete",
};
const priorityStyles: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive",
  high: "bg-primary/10 text-primary",
  medium: "bg-accent text-primary",
  low: "bg-muted text-muted-foreground",
};

function RoadmapPage() {
  const queryClient = useQueryClient();
  const fetchTasks = useServerFn(getRoadmapTasks);
  const updateStatus = useServerFn(setTaskStatus);
  const [phase, setPhase] = useState<string>("all");

  const tasksQuery = useQuery({ queryKey: ["roadmap"], queryFn: () => fetchTasks({}) });
  const tasks = tasksQuery.data ?? [];

  const mutation = useMutation({
    mutationFn: (input: { id: string; status: string }) => updateStatus({ data: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roadmap"] });
      queryClient.invalidateQueries({ queryKey: ["account"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const phases = ["all", ...Array.from(new Set(tasks.map((t) => t.phase)))];
  const visible = phase === "all" ? tasks : tasks.filter((t) => t.phase === phase);
  const done = tasks.filter((t) => t.status === "done").length;
  const totalCost = tasks.reduce((sum, t) => sum + (t.cost_estimate ?? 0), 0);

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />
      <AppNav />

      <main className="mx-auto w-full max-w-6xl px-5 pt-8 pb-20 lg:px-8">
        <h1 className="text-3xl font-bold sm:text-4xl">Your relocation roadmap</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Every task with its status, priority, cost estimate, duration, dependencies and guidance.
          Update statuses as you go — your dashboard and report follow along.
        </p>

        <div className="glass-panel mt-6 flex flex-wrap gap-5 p-5">
          {[
            { label: "Tasks complete", value: `${done}/${tasks.length}` },
            { label: "Indicative total cost", value: formatZar(totalCost) },
            {
              label: "Blocked",
              value: String(tasks.filter((t) => t.status === "blocked").length),
            },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-border/60 bg-card/70 px-4 py-3">
              <p className="text-[0.7rem] text-muted-foreground">{s.label}</p>
              <p className="mt-0.5 text-base font-bold">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {phases.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPhase(p)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                phase === p
                  ? "border-primary/40 bg-accent text-primary"
                  : "border-border/60 bg-card/70 text-muted-foreground hover:text-foreground"
              }`}
            >
              {p === "all" ? "All phases" : p}
            </button>
          ))}
        </div>

        {tasksQuery.isLoading && (
          <p className="mt-8 text-sm text-muted-foreground">Loading your roadmap…</p>
        )}

        {!tasksQuery.isLoading && visible.length === 0 && (
          <p className="mt-8 text-sm text-muted-foreground">
            No tasks yet — complete your assessment to generate your roadmap.
          </p>
        )}

        <ul className="mt-6 space-y-4">
          {visible.map((task) => (
            <li key={task.id} className="glass-panel p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[0.65rem] font-bold tracking-[0.1em] uppercase ${priorityStyles[task.priority] ?? priorityStyles["low"]}`}
                    >
                      {task.priority}
                    </span>
                    <span className="text-[0.7rem] tracking-[0.1em] text-muted-foreground uppercase">
                      {task.phase} · {task.category}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold">{task.title}</h2>
                </div>

                <label className="text-sm">
                  <span className="sr-only">Status for {task.title}</span>
                  <select
                    value={task.status}
                    onChange={(e) => mutation.mutate({ id: task.id, status: e.target.value })}
                    className="h-11 rounded-xl border border-input bg-card/70 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {statusLabels[s]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <p className="mt-3 text-sm text-muted-foreground">{task.description}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <p className="flex items-center gap-2 text-sm">
                  <Coins className="h-4 w-4 text-primary" />
                  {task.cost_estimate > 0 ? formatZar(task.cost_estimate) : "No direct cost"}
                </p>
                <p className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-primary" />
                  {task.duration_estimate ?? "Varies"}
                </p>
                <p className="flex items-center gap-2 text-sm">
                  <Link2 className="h-4 w-4 text-primary" />
                  {task.dependencies && task.dependencies.length > 0
                    ? `${task.dependencies.length} dependency${task.dependencies.length > 1 ? "ies" : ""}`
                    : "No dependencies"}
                </p>
              </div>

              {task.dependencies && task.dependencies.length > 0 && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Depends on: {task.dependencies.join(" · ")}
                </p>
              )}

              {task.ai_guidance && (
                <div className="mt-4 rounded-2xl bg-accent/70 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <Sparkles className="h-4 w-4 text-primary" /> AI guidance
                  </p>
                  <p className="mt-1.5 text-sm text-muted-foreground">{task.ai_guidance}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
