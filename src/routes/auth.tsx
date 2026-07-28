import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Eye, EyeOff, Globe, Lock, Mail, Map, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { AuroraBackground } from "@/components/aurora-background";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { emptyAssessment, loadAssessment, type AssessmentState } from "@/lib/assessment";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In — Continue Your Relocation Journey | Outlandr" },
      {
        name: "description",
        content:
          "Sign in or create your Outlandr account to unlock your personalised relocation roadmap, reports and recommendations.",
      },
      { property: "og:title", content: "Sign In to Outlandr" },
      {
        property: "og:description",
        content: "Your journey abroad starts with confidence — sign in to Outlandr.",
      },
    ],
  }),
  component: AuthPage,
});

const benefits = [
  {
    icon: ShieldCheck,
    title: "Personalised Assessments",
    body: "AI-powered insights tailored to your goals and destination.",
  },
  {
    icon: Map,
    title: "Smart Roadmaps",
    body: "Step-by-step guidance for visas, tax, finances and more.",
  },
  {
    icon: Globe,
    title: "Trusted Partners",
    body: "Access top-rated experts and services worldwide.",
  },
  {
    icon: Lock,
    title: "Secure & Private",
    body: "Your data is protected with enterprise-grade security.",
  },
];

const badges = [
  { title: "SOC 2", body: "Type II Certified" },
  { title: "256-bit", body: "Data Encryption" },
  { title: "GDPR", body: "Compliant" },
  { title: "10K+", body: "Future Global Citizens" },
];

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [state, setState] = useState<AssessmentState>(emptyAssessment);

  useEffect(() => setState(loadAssessment()), []);

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />

      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 lg:px-8">
        <Logo />
        <p className="text-sm text-muted-foreground">
          {mode === "signin" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="font-semibold text-primary hover:underline"
          >
            {mode === "signin" ? "Sign up" : "Sign in"}
          </button>
        </p>
      </header>

      <main className="mx-auto w-full max-w-7xl px-5 pb-16 lg:px-8">
        <div className="glass-panel grid gap-8 p-6 lg:grid-cols-2 lg:p-10">
          <section>
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
              Your Journey Abroad Starts With{" "}
              <span className="text-gradient-brand">Confidence.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Outlandr helps you assess, plan and relocate with clarity — so you can focus on your
              future, not the complexity.
            </p>

            <ul className="mt-8 space-y-5">
              {benefits.map((b, i) => (
                <motion.li
                  key={b.title}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="flex gap-4"
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                    <b.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{b.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{b.body}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </section>

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-card p-6 sm:p-8"
          >
            <h2 className="text-center text-2xl font-bold">
              {mode === "signin" ? "Welcome back 👋" : "Create your account"}
            </h2>
            <p className="mt-1.5 text-center text-sm text-muted-foreground">
              {state.plan
                ? `Your ${state.plan} plan is reserved — finish signing in to unlock it.`
                : "Sign in to continue your relocation journey."}
            </p>

            <div className="mt-6 space-y-3">
              <Button variant="glass" size="lg" className="w-full">
                Continue with Google
              </Button>
              <Button variant="glass" size="lg" className="w-full">
                Continue with Apple
              </Button>
            </div>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">or continue with email</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
              }}
            >
              <div>
                <label htmlFor="email" className="text-sm font-medium">
                  Email address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-xl border border-input bg-card/70 pr-4 pl-11 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    placeholder="Enter your password"
                    className="h-12 w-full rounded-xl border border-input bg-card/70 pr-11 pl-11 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === "signin" && (
                <div className="text-right">
                  <button type="button" className="text-sm font-medium text-primary hover:underline">
                    Forgot password?
                  </button>
                </div>
              )}

              <Button type="submit" variant="hero" size="lg" className="w-full">
                {mode === "signin" ? "Sign In" : "Create Account"}
              </Button>
            </form>

            <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Your data is safe with us. We never share your information.
            </p>
          </motion.section>
        </div>

        <div className="glass-panel mt-6 grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
          {badges.map((b) => (
            <div key={b.title} className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-primary">
                <ShieldCheck className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{b.title}</p>
                <p className="text-xs text-muted-foreground">{b.body}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Outlandr. All rights reserved. ·{" "}
          <Link to="/" className="hover:text-foreground">
            Back to home
          </Link>
        </p>
      </main>
    </div>
  );
}
