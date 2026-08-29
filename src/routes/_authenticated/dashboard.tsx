import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Download,
  FileText,
  Lock,
  Sparkles,
  Mail,
  Shield,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { AuroraBackground } from "@/components/aurora-background";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { getAccount, getRoadmapTasks } from "@/lib/account.functions";
import { startCheckout } from "@/lib/checkout.functions";
import { formatZar, isPaidPlan, REPORT_FEE_ZAR } from "@/lib/plans";
import { downloadReportPdf, type ReportTask } from "@/lib/report-pdf";
import { createClient } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your Relocation Dashboard | Outlandr" },
      {
        name: "description",
        content:
          "Track your relocation readiness scores, roadmap progress and next best actions in one place.",
      },
      { property: "og:title", content: "Your Relocation Dashboard | Outlandr" },
      {
        property: "og:description",
        content: "Readiness scores, roadmap preview and next best actions for your move.",
      },
    ],
  }),
  component: DashboardPage,
});

const statusLabels: Record<string, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Complete",
};

function DashboardPage() {
  const queryClient = useQueryClient();
  const fetchAccount = useServerFn(getAccount);
  const [showMFASetup, setShowMFASetup] = React.useState(false);
  const [sendingVerification, setSendingVerification] = React.useState(false);
  const fetchTasks = useServerFn(getRoadmapTasks);
  const checkout = useServerFn(startCheckout);

  const accountQuery = useQuery({ queryKey: ["account"], queryFn: () => fetchAccount({}) });
  const tasksQuery = useQuery({ queryKey: ["roadmap"], queryFn: () => fetchTasks({}) });

  const payReport = useMutation({
    mutationFn: () =>
      checkout({
        data: {
          plan: "free" as const,
          interval: "monthly" as const,
          includeReport: true,
          origin: window.location.origin,
        },
      }),
    onSuccess: (result) => {
      if (result.authorizationUrl) window.location.href = result.authorizationUrl;
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const account = accountQuery.data;
  const tasks = tasksQuery.data ?? [];
  const scores = account?.assessment?.scores ?? null;
  const completed = tasks.filter((t) => t.status === "done").length;
  const progress = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;
  const nextActions = [...tasks]
    .filter((t) => t.status !== "done")
    .sort((a, b) => {
      const rank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
      return (rank[a.priority] ?? 4) - (rank[b.priority] ?? 4);
    })
    .slice(0, 3);
  const outstandingCost = tasks
    .filter((t) => t.status !== "done")
    .reduce((sum, t) => sum + (t.cost_estimate ?? 0), 0);

  function download() {
    if (!account) return;
    downloadReportPdf({
      fullName: account.fullName,
      email: account.email,
      plan: account.plan,
      direction: account.assessment?.direction ?? null,
      scores: scores ?? {
        overall: 0,
        visa: 0,
        financial: 0,
        tax: null,
        employment: 0,
        documents: 0,
      },
      answers: account.assessment?.answers ?? {},
      tasks: tasks as unknown as ReportTask[],
    });
    queryClient.invalidateQueries({ queryKey: ["account"] });
  }

  return (
  async function sendEmailVerification() {
    setSendingVerification(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: account?.email ?? "",
      });
      if (error) throw error;
      toast.success("Verification email sent");
    } catch (err: any) {
      toast.error(err.message || "Failed to send verification email");
    } finally {
      setSendingVerification(false);
    }
  }

    <div className="relative min-h-screen">
      <AuroraBackground />
      <AppNav />

      <main className="mx-auto w-full max-w-7xl px-5 pt-8 pb-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">
              Welcome back{account?.fullName ? `, ${account.fullName.split(" ")[0]}` : ""}.
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Here's where your relocation stands today.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase backdrop-blur-md">
            <Crown className="h-3.5 w-3.5 text-primary" />
            {account?.plan ?? "free"} plan
          </span>
        </div>

        {accountQuery.isLoading && (
          <p className="mt-10 text-sm text-muted-foreground">Loading your dashboard…</p>
        )}

        {account && !account.assessment?.completed && (
          <div className="glass-panel mt-8 flex flex-wrap items-center justify-between gap-5 p-6">
            <div>
              <p className="text-sm font-semibold">Finish your assessment to unlock everything.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your scores, roadmap and recommendations are generated from your answers.
              </p>
            </div>
            <Button asChild variant="hero">
              <Link to="/assessment">
                Continue assessment <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}

        {scores && (
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        {account && account.emailConfirmed === false && (
          <div className="glass-panel mt-8 flex flex-wrap items-center justify-between gap-5 p-6">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">Verify your email address</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Confirm your email to unlock all features and secure your account.
                </p>
              </div>
            </div>
            <Button
              variant="hero"
              size="sm"
              onClick={sendEmailVerification}
              disabled={sendingVerification}
            >
              {sendingVerification ? "Sending..." : "Resend verification email"}
            </Button>
          </div>
        )}

        {account && !showMFASetup && isPaidPlan(account.plan) && (
          <div className="glass-panel mt-8 flex flex-wrap items-center justify-between gap-5 p-6">
            <div className="flex items-start gap-3">
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">Enable two-factor authentication</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Add an extra layer of security to your account with MFA.
                </p>
              </div>
            </div>
            <Button variant="hero" size="sm" onClick={() => setShowMFASetup(true)}>
              Set up MFA
            </Button>
          </div>
        )}

            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Overall readiness</h2>
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 text-5xl font-bold">
                {scores.overall}
                <span className="text-xl font-medium text-muted-foreground">/100</span>
              </p>
              <div className="mt-6 space-y-4">
                {[
                  { label: "Visa eligibility", value: scores.visa },
                  { label: "Financial readiness", value: scores.financial },
                  { label: "Employment readiness", value: scores.employment },
                  { label: "Document readiness", value: scores.documents },
                  ...(scores.tax !== null
                    ? [{ label: "Tax preparedness", value: scores.tax }]
                    : []),
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{m.label}</span>
                      <span className="font-semibold">{m.value}%</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className="gradient-brand h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${m.value}%` }}
                        transition={{ duration: 0.6 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>

            <div className="space-y-5">
              <section className="glass-panel p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold">Roadmap progress</h2>
                  <Link to="/roadmap" className="text-sm font-medium text-primary hover:underline">
                    Open roadmap
                  </Link>
                </div>
                <p className="mt-3 text-3xl font-bold">{progress}%</p>
                <p className="text-xs text-muted-foreground">
                  {completed} of {tasks.length} tasks complete
                </p>
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="gradient-brand h-full rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-4 text-xs text-muted-foreground">
                  Outstanding estimated cost:{" "}
                  <span className="font-semibold text-foreground">
                    {formatZar(outstandingCost)}
                  </span>
                </p>
              </section>

              <section className="glass-panel p-6">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <h2 className="text-base font-semibold">Your relocation report</h2>
                </div>
                {account?.reportPaid ? (
                  <>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Your AI-assisted, human-reviewed report is unlocked. Download the full PDF
                      summary of scores, roadmap, finances, tax awareness and next steps.
                    </p>
                    <Button variant="hero" className="mt-5 w-full" onClick={download}>
                      <Download className="mr-1 h-4 w-4" /> Download PDF report
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Unlock your once-off AI-assisted, human-reviewed assessment report for{" "}
                      {formatZar(REPORT_FEE_ZAR)}. Includes the downloadable PDF with your full
                      roadmap and recommendations.
                    </p>
                    <Button
                      variant="hero"
                      className="mt-5 w-full"
                      disabled={payReport.isPending}
                      onClick={() => payReport.mutate()}
                    >
                      <Lock className="mr-1 h-4 w-4" />
                      {payReport.isPending
                        ? "Opening checkout…"
                        : `Unlock report — ${formatZar(REPORT_FEE_ZAR)}`}
                    </Button>
                  </>
                )}
              </section>
            </div>
          </div>
        )}

        <section className="glass-panel mt-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Next best actions</h2>
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          {nextActions.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Nothing outstanding right now — complete your assessment to generate your roadmap.
            </p>
          ) : (
            <ul className="mt-5 grid gap-4 lg:grid-cols-3">
              {nextActions.map((task) => (
                <li key={task.id} className="glass-card flex flex-col p-5">
                  <span className="text-[0.7rem] font-semibold tracking-[0.12em] text-primary uppercase">
                    {task.priority} priority
                  </span>
                  <p className="mt-2 text-sm font-semibold">{task.title}</p>
                  <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">
                    {task.description}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {task.duration_estimate ?? "Varies"} ·{" "}
                    {task.cost_estimate > 0 ? formatZar(task.cost_estimate) : "No direct cost"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {statusLabels[task.status] ?? task.status}
                  </p>
                  <Button asChild variant="glass" size="sm" className="mt-4">
                    <Link to="/roadmap">Open task</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {!isPaidPlan(account?.plan) && (
          <section className="glass-panel mt-6 flex flex-wrap items-center justify-between gap-5 p-6">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4 text-primary" /> Unlock Pro or Expert
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Full roadmaps, unlimited assessments, tax guidance and partner introductions.
              </p>
            </div>
            <Button asChild variant="hero">
              <Link to="/pricing">
                View plans <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </section>
        )}
      </main>
    </div>
  );
}
