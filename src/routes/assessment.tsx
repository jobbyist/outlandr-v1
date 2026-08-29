import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Lock, Plane, Sparkles, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { AuroraBackground } from "@/components/aurora-background";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  emptyAssessment,
  loadAssessment,
  saveAssessment,
  scoreAssessment,
  type AssessmentState,
  type Direction,
} from "@/lib/assessment";
import { formatZar, REPORT_FEE_ZAR } from "@/lib/plans";

export const Route = createFileRoute("/assessment")({
  head: () => ({
    meta: [
      { title: "Free AI Relocation Assessment | Outlandr" },
      {
        name: "description",
        content:
          "Answer a short guided conversation and get your relocation readiness score, visa likelihood and top destination matches — no account required.",
      },
      { property: "og:title", content: "Free AI Relocation Assessment | Outlandr" },
      {
        property: "og:description",
        content: "Get your relocation readiness score and destination matches in minutes.",
      },
    ],
  }),
  component: AssessmentPage,
});

interface Question {
  id: string;
  prompt: string;
  helper: string;
  options: string[];
  only?: Direction;
}

const questions: Question[] = [
  {
    id: "destination",
    prompt: "Which country are you considering for your move abroad?",
    helper: "Your destination shapes every visa pathway and cost estimate we generate.",
    options: ["Australia", "Canada", "United Kingdom", "New Zealand", "Netherlands", "Other"],
    only: "outbound",
  },
  {
    id: "origin",
    prompt: "Which country are you relocating to South Africa from?",
    helper: "Your nationality determines visa categories and documentation requirements.",
    options: ["United Kingdom", "Germany", "Nigeria", "India", "United States", "Other"],
    only: "inbound",
  },
  {
    id: "purpose",
    prompt: "What is your primary reason for relocating?",
    helper: "Purpose determines which visa stream and readiness checks apply to you.",
    options: ["Work / Employment", "Study", "Family", "Investment", "Retirement", "Other"],
  },
  {
    id: "occupation",
    prompt: "Which field best describes your occupation?",
    helper: "We match your occupation against shortage and priority lists.",
    options: ["Technology", "Healthcare", "Engineering", "Finance", "Trades", "Other"],
  },
  {
    id: "education",
    prompt: "What is your highest completed qualification?",
    helper: "Qualifications are a major scoring factor in points-based systems.",
    options: ["Matric / High school", "Diploma", "Bachelor's degree", "Master's", "Doctorate"],
  },
  {
    id: "timeline",
    prompt: "When are you hoping to relocate?",
    helper: "Timelines drive task sequencing in your roadmap.",
    options: ["Within 6 months", "6–12 months", "1–2 years", "Still exploring"],
  },
  {
    id: "finances",
    prompt: "Roughly how much have you set aside for the move?",
    helper: "Used only to estimate your financial readiness — never shared.",
    options: ["Under R100k", "R100k – R300k", "R300k – R600k", "R600k+", "Prefer not to say"],
  },
  {
    id: "tax",
    prompt: "Have you considered your South African tax residency status?",
    helper: "Educational guidance only — we always recommend a qualified tax practitioner.",
    options: ["Not yet", "Looking into it", "Already ceased residency", "Not applicable"],
    only: "outbound",
  },
];

function AssessmentPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<AssessmentState>(emptyAssessment);
  const [step, setStep] = useState(0);
  const [wantsFullReport, setWantsFullReport] = useState(false);
  const [typing, setTyping] = useState(true);

  useEffect(() => {
    const stored = loadAssessment();
    setState(stored);
    if (stored.direction) setStep(Object.keys(stored.answers).length);
  }, []);

  useEffect(() => {
    setTyping(true);
    const t = setTimeout(() => setTyping(false), 550);
    return () => clearTimeout(t);
  }, [step, state.direction]);

  const active = questions.filter((q) => !q.only || q.only === state.direction);
  const total = active.length;
  const current = active[Math.min(step, total - 1)];
  const progress = state.direction ? Math.round((step / total) * 100) : 0;
  const scores = scoreAssessment(state);
  const showPreview = state.direction !== null && progress >= 70;

  function persist(next: AssessmentState) {
    setState(next);
    saveAssessment(next);
  }

  function chooseDirection(direction: Direction) {
    persist({ ...state, direction, answers: {}, completed: false });
    setStep(0);
  }

  function answer(value: string) {
    const answers = { ...state.answers, [current.id]: value };
    const done = step + 1 >= total;
    const updated = { ...state, answers, completed: done };
    persist(updated);
    if (done) {
      if (wantsFullReport && state.plan === "free") {
        sessionStorage.setItem("include_report", "true");
      }
      navigate({ to: "/pricing" });
    } else {
      setStep(step + 1);
    }
  }

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 lg:px-8">
        <Logo />
        <Link
          to="/"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Save &amp; exit
        </Link>
      </header>

      <main className="mx-auto grid w-full max-w-6xl gap-6 px-5 pb-20 lg:grid-cols-[1.6fr_1fr] lg:px-8">
        <section className="glass-panel p-5 sm:p-7">
          {!state.direction ? (
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3.5 py-1.5 text-[0.7rem] font-semibold tracking-[0.14em] text-primary uppercase">
                <Sparkles className="h-3.5 w-3.5" /> Step 1 of {questions.length}
              </span>
              <h1 className="mt-5 text-2xl font-bold sm:text-3xl">
                First — which direction are you moving?
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                This tailors every question, score and recommendation that follows.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                {(
                  [
                    {
                      key: "outbound" as const,
                      title: "I'm moving from South Africa to another country",
                      body: "Visa pathways, skills assessments, tax emigration awareness and financial planning.",
                    },
                    {
                      key: "inbound" as const,
                      title: "I'm moving to South Africa",
                      body: "Visa guidance, banking, housing, healthcare, employment and settlement planning.",
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => chooseDirection(opt.key)}
                    className="glass-card lift-on-hover group p-6 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-primary">
                      <Plane className="h-5 w-5" />
                    </span>
                    <h2 className="mt-4 text-base font-semibold">{opt.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{opt.body}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      Continue <ArrowRight className="h-4 w-4" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>
                  Step {Math.min(step + 1, total)} of {total}
                </span>
                <span>{progress}% complete</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="gradient-brand h-full rounded-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="mt-7"
                >
                  <div className="flex gap-3">
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div className="glass-card w-full p-5">
                      {typing ? (
                        <span className="flex gap-1.5 py-1" aria-label="Assistant is typing">
                          {[0, 1, 2].map((i) => (
                            <motion.span
                              key={i}
                              className="h-2 w-2 rounded-full bg-primary/60"
                              animate={{ opacity: [0.3, 1, 0.3] }}
                              transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                            />
                          ))}
                        </span>
                      ) : (
                        <>
                          <p className="text-sm text-muted-foreground">{current.helper}</p>
                          <h2 className="mt-2 text-lg font-semibold">{current.prompt}</h2>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {current.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => answer(opt)}
                        className="glass-card lift-on-hover flex items-center justify-between p-4 text-left text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {opt}
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                    ))}
                  </div>

                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() => setStep(step - 1)}
                      className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                      <ArrowLeft className="h-4 w-4" /> Previous question
                    </button>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </section>

          {state.direction && progress >= 50 && state.plan === "free" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card mt-6 p-5"
            >
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">Upgrade to Full Assessment Report</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Get a comprehensive AI-assisted, human-reviewed assessment with downloadable
                    roadmap for {formatZar(REPORT_FEE_ZAR)} (once-off).
                  </p>
                  <button
                    type="button"
                    onClick={() => setWantsFullReport(!wantsFullReport)}
                    className="mt-3 inline-flex items-center gap-2 text-xs font-medium"
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded border ${
                        wantsFullReport
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-card"
                      }`}
                    >
                      {wantsFullReport && <Check className="h-3 w-3" />}
                    </span>
                    Yes, include full report
                  </button>
                </div>
              </div>
            </motion.div>
          )}

        <aside className="space-y-4">
          <div className="glass-panel p-5">
            <p className="text-sm font-semibold">AI Insight</p>
            <p className="mt-1 text-xs text-muted-foreground">Based on your answers so far</p>

            <div className="mt-4 space-y-3">
              {[
                { label: "Visa likelihood", value: scores.visa },
                { label: "Financial readiness", value: scores.financial },
                { label: "Employment readiness", value: scores.employment },
                ...(scores.tax !== null
                  ? [{ label: "Tax preparedness", value: scores.tax }]
                  : [{ label: "Settlement readiness", value: scores.documents }]),
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{m.label}</span>
                    <span className="font-semibold">{m.value}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="gradient-brand h-full rounded-full"
                      animate={{ width: `${m.value}%` }}
                      transition={{ duration: 0.6 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel relative overflow-hidden p-5">
            <p className="text-sm font-semibold">Your full roadmap</p>
            <div className={showPreview ? "" : "blur-[5px] select-none"} aria-hidden={!showPreview}>
              <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                {[
                  "Visa pathway shortlist",
                  "Document checklist",
                  "Cost & timeline plan",
                  "Partner recommendations",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-success" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            {!showPreview && (
              <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="h-3.5 w-3.5" /> Keep answering to unlock your preview
              </p>
            )}
            <Button asChild variant="hero" size="sm" className="mt-5 w-full">
              <Link to="/pricing">See my results</Link>
            </Button>
          </div>
        </aside>
      </main>
    </div>
  );
}
