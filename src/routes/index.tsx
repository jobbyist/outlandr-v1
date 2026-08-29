import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Newspaper } from "lucide-react";
import {
  ArrowRight,
  Play,
  Sparkles,
  Route as RouteIcon,
  ShieldCheck,
  Users,
  MessageSquare,
  Send,
  ClipboardCheck,
  Trophy,
  Globe,
  Wallet,
  FileCheck2,
  Landmark,
} from "lucide-react";
import { AuroraBackground } from "@/components/aurora-background";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { ArticleCard, type ArticleSummary } from "@/components/article-card";
import { Button } from "@/components/ui/button";
import { listArticles } from "@/lib/newsroom.functions";

export const Route = createFileRoute("/")({
  loader: async () => listArticles({ data: { limit: 3 } }),
  head: () => ({
    meta: [
      { title: "Outlandr — Plan Your Move Abroad With Confidence" },
      {
        name: "description",
        content:
          "AI-powered relocation intelligence: assess visa options, tax residency, finances and documentation, then get a personalised relocation roadmap.",
      },
      { property: "og:title", content: "Outlandr — Plan Your Move Abroad With Confidence" },
      {
        property: "og:description",
        content:
          "Assess your visa options, tax residency, finances and relocation readiness using AI.",
      },
    ],
  }),
  component: Index,
});

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

const trustLogos = [
  {
    name: "IELTS",
    imageUrl: "https://cdn.shopify.com/s/files/1/0739/4931/5203/files/ielts.png",
  },
  {
    name: "Wise",
    imageUrl: "https://cdn.shopify.com/s/files/1/0739/4931/5203/files/wise.png",
  },
  {
    name: "TravelPayouts",
    imageUrl: "https://cdn.shopify.com/s/files/1/0739/4931/5203/files/travelpayouts.png",
  },
  {
    name: "Booking.com",
    imageUrl: "https://cdn.shopify.com/s/files/1/0739/4931/5203/files/bookingcom.png",
  },
  {
    name: "Revolut",
    imageUrl: "https://cdn.shopify.com/s/files/1/0739/4931/5203/files/revolut.png?v=1785215488",
  },
  {
    name: "Expedia",
    imageUrl: "https://cdn.shopify.com/s/files/1/0739/4931/5203/files/expedia.png",
  },
  {
    name: "Anthropic",
    imageUrl: "https://cdn.shopify.com/s/files/1/0739/4931/5203/files/anthropic.png",
  },
];

const steps = [
  {
    icon: MessageSquare,
    title: "Assess",
    body: "Answer smart questions about your situation and goals.",
  },
  {
    icon: Send,
    title: "Get Your Roadmap",
    body: "Receive a personalised relocation plan tailored to your profile.",
  },
  {
    icon: ClipboardCheck,
    title: "Take Action",
    body: "Get step-by-step guidance and smart recommendations.",
  },
  {
    icon: Trophy,
    title: "Relocate Confidently",
    body: "Stay informed, prepared and ready for your new chapter.",
  },
];

const features = [
  {
    icon: Sparkles,
    title: "AI relocation assessment",
    body: "A guided conversation that adapts to your nationality, destination and purpose — never irrelevant questions.",
  },
  {
    icon: RouteIcon,
    title: "Personalised roadmaps",
    body: "Every task with status, priority, cost estimate, duration and dependencies, exportable as a report.",
  },
  {
    icon: Landmark,
    title: "Tax emigration awareness",
    body: "Educational guidance on SA tax residency, capital gains timing and double tax agreements.",
  },
  {
    icon: Wallet,
    title: "Financial planning",
    body: "Budget your move: visas, flights, insurance, shipping, deposits and an emergency buffer.",
  },
  {
    icon: FileCheck2,
    title: "Documentation readiness",
    body: "Know exactly which documents, apostilles and verifications your pathway requires.",
  },
  {
    icon: Globe,
    title: "Trusted partner network",
    body: "Vetted immigration, forex, banking, insurance and shipping partners, matched to your answers.",
  },
];

const destinations = [
  { name: "Australia", match: 82 },
  { name: "Canada", match: 76 },
  { name: "Netherlands", match: 71 },
  { name: "United Kingdom", match: 68 },
  { name: "New Zealand", match: 64 },
  { name: "Portugal", match: 61 },
  { name: "Germany", match: 58 },
  { name: "Ireland", match: 55 },
];

function Index() {
  const latestArticles = Route.useLoaderData() as ArticleSummary[];
  return (
    <div className="relative min-h-screen">
      <AuroraBackground />
      <SiteNav />

      <main>
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pt-14 pb-16 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:pt-20">
          <motion.div initial="hidden" animate="show" variants={fadeUp} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-4 py-2 text-[0.7rem] font-semibold tracking-[0.14em] text-primary uppercase backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              AI-powered relocation platform
            </span>

            <h1 className="mt-6 text-[2.6rem] leading-[1.05] font-bold tracking-tight text-foreground sm:text-6xl">
              Plan Your Move Abroad With{" "}
              <span className="text-gradient-brand">Confidence.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Assess your visa options, tax residency, finances, documentation and relocation
              readiness using AI — whether you are leaving South Africa or moving to it.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="hero" size="xl">
                <Link to="/assessment">
                  Start Free Assessment <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="glass" size="xl">
                <Link to="/" hash="how-it-works">
                  <Play className="h-4 w-4" /> Explore Relocation Guides
                </Link>
              </Button>
            </div>

            <ul className="mt-10 grid grid-cols-2 gap-4 text-sm text-muted-foreground sm:grid-cols-4">
              {[
                { icon: RouteIcon, label: "Personalised Roadmaps" },
                { icon: Sparkles, label: "AI-Powered Insights" },
                { icon: Users, label: "Trusted Partners" },
                { icon: ShieldCheck, label: "Data Secure" },
              ].map((i) => (
                <li key={i.label} className="flex items-center gap-2">
                  <i.icon className="h-4 w-4 text-primary" />
                  <span className="text-xs font-medium sm:text-sm">{i.label}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="glass-panel p-4 sm:p-5"
          >
            <ReadinessPreview />
          </motion.div>
        </section>

        {/* Trust bar */}
        <section className="mx-auto w-full max-w-7xl px-5 lg:px-8">
          <div className="glass-panel px-6 py-7">
            <p className="text-center text-sm text-muted-foreground">
              Trusted by thousands of future global citizens
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {trustLogos.map((logo) => (
                <div key={logo.name}>
                  {logo.imageUrl ? (
                    <img
                      src={logo.imageUrl}
                      alt={logo.name}
                      className="h-6 opacity-70 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300"
                    />
                  ) : (
                    <span className="text-sm font-semibold tracking-wide text-muted-foreground/70">
                      {logo.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 pt-16 lg:px-8">
          <div className="glass-panel px-6 py-10 sm:px-10">
            <h2 className="text-center text-2xl font-bold sm:text-3xl">
              Your Relocation Journey, Simplified
            </h2>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Everything you need, all in one intelligent platform.
            </p>

            <div className="mt-9 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {steps.map((step, i) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.45, delay: i * 0.08 }}
                  className="glass-card lift-on-hover p-5"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-primary">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">
                    {i + 1}. {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 pt-20 lg:px-8">
          <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">
            Intelligence for every part of your <span className="text-gradient-brand">move</span>.
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Outlandr supports two journeys: South Africans emigrating abroad, and foreign nationals
            relocating to South Africa. Every insight adapts to your direction of travel.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.article
                key={f.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
                className="glass-card lift-on-hover p-6"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-primary">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </motion.article>
            ))}
          </div>
        </section>

        {/* Destinations */}
        <section
          id="destinations"
          className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 pt-20 lg:px-8"
        >
          <div className="glass-panel px-6 py-10 sm:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">Destinations we cover</h2>
                <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                  Structured country intelligence: visa pathways, shortage occupations, cost of
                  living, healthcare, tax, housing, banking and residence pathways.
                </p>
              </div>
              <Button asChild variant="glass" size="sm">
                <Link to="/assessment">
                  Find your match <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {destinations.map((d) => (
                <div key={d.name} className="glass-card lift-on-hover p-5">
                  <p className="text-sm font-semibold">{d.name}</p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="gradient-brand h-full rounded-full"
                      style={{ width: `${d.match}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">{d.match}% typical match</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Latest News Section */}
        {latestArticles.length > 0 && (
          <section id="news-section" className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 pt-20 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3.5 py-1.5 text-[0.7rem] font-semibold tracking-[0.14em] text-primary uppercase backdrop-blur-md">
                  <Newspaper className="h-3.5 w-3.5" /> Latest Updates
                </span>
                <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                  Stay informed with{" "}
                  <span className="text-gradient-brand">relocation intelligence</span>.
                </h2>
                <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                  Daily summaries of travel, visa and immigration news that affects your move —
                  written in plain language by AI, for real people.
                </p>
              </div>
              <Button asChild variant="glass" size="sm">
                <Link to="/newsroom">
                  Read all news <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="mx-auto w-full max-w-7xl px-5 pt-20 lg:px-8">
          <div className="gradient-brand relative overflow-hidden rounded-[2rem] px-6 py-14 text-center shadow-[var(--shadow-glow)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.28),transparent_55%)]" />
            <div className="relative">
              <h2 className="text-2xl font-bold text-primary-foreground sm:text-3xl">
                Your Future. Our Guidance. Endless Possibilities.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-primary-foreground/80">
                Start free — no account needed. Your progress is saved as you go.
              </p>
              <Button asChild variant="glass" size="xl" className="mt-7">
                <Link to="/assessment">
                  Start Your Free Assessment <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function ReadinessPreview() {
  const metrics = [
    { label: "Tax Preparedness", value: "55%", note: "Needs attention", tone: "text-warning" },
    { label: "Estimated Cost", value: "R285,000", note: "12 month estimate", tone: "" },
    { label: "Timeline", value: "12 Months", note: "To relocation", tone: "" },
    { label: "Outstanding Actions", value: "17", note: "Tasks remaining", tone: "" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass-card p-5">
          <p className="text-xs font-medium text-muted-foreground">Overall Readiness</p>
          <div className="mt-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-4xl font-bold">
                74<span className="text-lg text-muted-foreground">/100</span>
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" /> Good progress
              </p>
            </div>
            <ProgressRing value={74} />
          </div>
        </div>

        <div className="glass-card p-5">
          <p className="text-xs font-medium text-muted-foreground">Visa Eligibility</p>
          <div className="mt-3 flex items-end justify-between gap-4">
            <div>
              <p className="text-4xl font-bold">82%</p>
              <p className="mt-1 text-xs font-medium text-primary">High chance</p>
            </div>
            <div className="flex h-14 items-end gap-1.5" aria-hidden="true">
              {[40, 65, 45, 80, 55, 95, 70, 60].map((h, i) => (
                <motion.span
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ duration: 0.7, delay: 0.2 + i * 0.05 }}
                  className="gradient-brand w-1.5 rounded-full"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="glass-card p-4">
            <p className="text-[0.7rem] text-muted-foreground">{m.label}</p>
            <p className="mt-1.5 text-lg font-bold">{m.value}</p>
            <p className={`mt-0.5 text-[0.7rem] ${m.tone || "text-muted-foreground"}`}>{m.note}</p>
          </div>
        ))}
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">Top Destinations For You</p>
          <Link to="/assessment" className="text-xs font-medium text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {destinations.slice(0, 4).map((d) => (
            <div key={d.name} className="rounded-xl border border-border/60 bg-card/70 p-3">
              <p className="truncate text-xs font-semibold">{d.name}</p>
              <p className="mt-1 text-[0.7rem] text-muted-foreground">{d.match}% match</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 72 72" className="h-20 w-20" role="img" aria-label={`${value} out of 100`}>
      <defs>
        <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.5 0.24 264)" />
          <stop offset="100%" stopColor="oklch(0.68 0.15 160)" />
        </linearGradient>
      </defs>
      <circle cx="36" cy="36" r={r} fill="none" stroke="var(--muted)" strokeWidth="8" />
      <motion.circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke="url(#ring-grad)"
        strokeWidth="8"
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
        initial={{ strokeDasharray: c, strokeDashoffset: c }}
        animate={{ strokeDashoffset: c - (c * value) / 100 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      />
    </svg>
  );
}
