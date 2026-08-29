import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Check, Crown, Leaf, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { AuroraBackground } from "@/components/aurora-background";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import {
  emptyAssessment,
  loadAssessment,
  saveAssessment,
  scoreAssessment,
  type AssessmentState,
} from "@/lib/assessment";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — Choose the Plan That Moves You Forward | Outlandr" },
      {
        name: "description",
        content:
          "Start free and upgrade anytime to unlock AI insights, personalised relocation roadmaps and expert recommendations.",
      },
      { property: "og:title", content: "Outlandr Pricing — Plans From Free to Expert" },
      {
        property: "og:description",
        content: "Simple, transparent pricing for AI-powered relocation planning.",
      },
    ],
  }),
  component: PricingPage,
});

const plans = [
  {
    id: "free" as const,
    name: "Free",
    tagline: "Explore the basics",
    icon: Leaf,
    monthly: 0,
    yearly: 0,
    cta: "Get Started",
    variant: "glass" as const,
    features: [
      "AI-powered assessment",
      "Basic readiness score",
      "Top destination matches",
      "Sample relocation roadmap",
      "Access to free resources",
      "Community support",
    ],
    note: { title: "Perfect for exploring", body: "Get started and see what's possible with Outlandr." },
    addOn: "Optional: Full AI-assisted, human-reviewed assessment & roadmap for R1,099 (once-off)",
  },
  {
    id: "pro" as const,
    name: "Pro",
    tagline: "For serious planners",
    icon: Crown,
    monthly: 299,
    yearly: 239,
    cta: "Start Pro Plan",
    variant: "hero" as const,
    popular: true,
    features: [
      "Everything in Free",
      "AI assessment (unlimited)",
      "Personalised relocation roadmap",
      "Detailed country & visa insights",
      "Financial planning tools",
      "Tax emigration guidance",
      "Document checklist & templates",
      "Priority support",
      "Partner discounts on flights, rentals etc",
    ],
    note: { title: "Best value for most users", body: "Everything you need to plan with confidence." },
  },
  {
    id: "expert" as const,
    name: "Expert",
    tagline: "For a fully guided experience",
    icon: Rocket,
    monthly: 799,
    yearly: 639,
    cta: "Start Expert Plan",
    variant: "dark" as const,
    features: [
      "Everything in Pro",
      "1-on-1 expert consultation",
      "Custom relocation strategy",
      "Document review & feedback",
      "Priority partner introductions",
      "Concierge support",
      "Assessment re-evaluations",
      "Expedited report delivery",
      "Partner discounts on flights, rentals etc",
    ],
    note: { title: "For a seamless journey", body: "Personalised guidance every step of the way." },
  },
];

const included = [
  "Secure data encryption",
  "Privacy-first by design",
  "Trusted partner network",
  "Regular content updates",
  "Available on all devices",
  "Cancel anytime",
];

function PricingPage() {
  const navigate = useNavigate();
  const [yearly, setYearly] = useState(true);
  const [state, setState] = useState<AssessmentState>(emptyAssessment);

  useEffect(() => setState(loadAssessment()), []);

  const scores = scoreAssessment(state);
  const hasAssessment = state.direction !== null;

  function choose(plan: "free" | "pro" | "expert") {
    const next = { ...state, plan };
    setState(next);
    saveAssessment(next);
    navigate({ to: "/auth" });
  }

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />
      <SiteNav />

      <main className="mx-auto w-full max-w-7xl px-5 pt-12 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-4 py-2 text-[0.7rem] font-semibold tracking-[0.14em] text-primary uppercase backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" /> Simple, transparent pricing
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl leading-[1.08] font-bold sm:text-5xl">
            Choose the Plan That{" "}
            <span className="text-gradient-brand">Moves You Forward.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Start free and explore your options. Upgrade anytime to unlock AI insights, personalised
            roadmaps and expert recommendations.
          </p>

          <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-border/70 bg-card/70 p-1.5 pl-5 backdrop-blur-md">
            <span
              className={`text-sm font-medium ${yearly ? "text-muted-foreground" : "text-foreground"}`}
            >
              Monthly
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={yearly}
              aria-label="Toggle yearly billing"
              onClick={() => setYearly((v) => !v)}
              className={`relative h-7 w-12 rounded-full transition-colors ${yearly ? "gradient-brand" : "bg-muted"}`}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className={`absolute top-1 h-5 w-5 rounded-full bg-card shadow ${yearly ? "right-1" : "left-1"}`}
              />
            </button>
            <span
              className={`text-sm font-medium ${yearly ? "text-primary" : "text-muted-foreground"}`}
            >
              Yearly
            </span>
            <span className="rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
              Save 20%
            </span>
          </div>
        </div>

        {hasAssessment && (
          <div className="glass-panel mt-10 flex flex-wrap items-center justify-between gap-6 p-6">
            <div>
              <p className="text-sm font-semibold">Your relocation assessment is complete.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Choose a plan to unlock your personalised roadmap and recommendations.
              </p>
            </div>
            <div className="flex flex-wrap gap-5">
              {[
                { label: "Overall score", value: `${scores.overall}/100` },
                {
                  label: "Direction",
                  value: state.direction === "outbound" ? "Leaving SA" : "Moving to SA",
                },
                { label: "Visa likelihood", value: `${scores.visa}%` },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-border/60 bg-card/70 px-4 py-3">
                  <p className="text-[0.7rem] text-muted-foreground">{s.label}</p>
                  <p className="mt-0.5 text-base font-bold">{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`glass-panel relative flex flex-col p-7 ${
                plan.popular ? "ring-2 ring-primary/40" : ""
              }`}
            >
              {plan.popular && (
                <span className="gradient-brand absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-1.5 text-[0.65rem] font-bold tracking-[0.12em] text-primary-foreground uppercase">
                  Most popular
                </span>
              )}

              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold">{plan.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
                </div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
                  <plan.icon className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-6">
                <p className="text-4xl font-bold">
                  R{yearly ? plan.yearly : plan.monthly}
                  {plan.monthly > 0 && (
                    <span className="text-base font-medium text-muted-foreground">/month</span>
                  )}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {plan.monthly === 0
                    ? "Forever free"
                    : yearly
                      ? `Billed yearly at R${plan.yearly * 12}`
                      : "Billed monthly"}
                </p>
              </div>

              <Button
                variant={plan.variant}
                size="lg"
                className="mt-6 w-full"
                onClick={() => choose(plan.id)}
              >
                {plan.cta}
              </Button>

              <ul className="mt-6 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="text-muted-foreground">{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-6">
              {plan.addOn && (
                <div className="mt-5 rounded-xl border border-primary/30 bg-accent/50 p-4">
                  <p className="text-xs font-semibold text-primary">Available Add-On</p>
                  <p className="mt-1 text-xs text-muted-foreground">{plan.addOn}</p>
                </div>
              )}

                <div className="rounded-2xl bg-accent/70 p-4">
                  <p className="text-sm font-semibold">{plan.note.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{plan.note.body}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="glass-panel mt-10 p-7">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 className="text-base font-semibold">All plans include</h2>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {included.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-primary" /> {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Not ready yet?{" "}
          <Link to="/assessment" className="font-medium text-primary hover:underline">
            Take the free assessment first
          </Link>
          .
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
