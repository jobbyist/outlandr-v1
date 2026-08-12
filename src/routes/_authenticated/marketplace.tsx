import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Coins, Clock, Star } from "lucide-react";
import { useState } from "react";
import { AppNav } from "@/components/app-nav";
import { AuroraBackground } from "@/components/aurora-background";
import { Button } from "@/components/ui/button";
import { getAccount, getPartners } from "@/lib/account.functions";
import { formatZar } from "@/lib/plans";

export const Route = createFileRoute("/_authenticated/marketplace")({
  head: () => ({
    meta: [
      { title: "Partner Marketplace — Vetted Relocation Services | Outlandr" },
      {
        name: "description",
        content:
          "Browse vetted relocation partners by category with indicative cost, timeline and direct links to get started.",
      },
      { property: "og:title", content: "Outlandr Partner Marketplace" },
      {
        property: "og:description",
        content: "Vetted immigration, tax, forex, shipping and settling-in partners.",
      },
    ],
  }),
  component: MarketplacePage,
});

function MarketplacePage() {
  const fetchPartners = useServerFn(getPartners);
  const fetchAccount = useServerFn(getAccount);
  const [category, setCategory] = useState("all");

  const partnersQuery = useQuery({ queryKey: ["partners"], queryFn: () => fetchPartners({}) });
  const accountQuery = useQuery({ queryKey: ["account"], queryFn: () => fetchAccount({}) });

  const direction = accountQuery.data?.assessment?.direction ?? null;
  const all = partnersQuery.data ?? [];
  const relevant = direction
    ? all.filter((p) => !p.directions || p.directions.length === 0 || p.directions.includes(direction))
    : all;
  const categories = ["all", ...Array.from(new Set(relevant.map((p) => p.category)))];
  const visible = category === "all" ? relevant : relevant.filter((p) => p.category === category);

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />
      <AppNav />

      <main className="mx-auto w-full max-w-7xl px-5 pt-8 pb-20 lg:px-8">
        <h1 className="text-3xl font-bold sm:text-4xl">Partner marketplace</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Vetted providers matched to your relocation direction — with indicative cost, timeline and
          a direct way to start.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                category === c
                  ? "border-primary/40 bg-accent text-primary"
                  : "border-border/60 bg-card/70 text-muted-foreground hover:text-foreground"
              }`}
            >
              {c === "all" ? "All categories" : c}
            </button>
          ))}
        </div>

        {partnersQuery.isLoading && (
          <p className="mt-8 text-sm text-muted-foreground">Loading partners…</p>
        )}

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((partner) => (
            <article key={partner.id} className="glass-panel flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[0.7rem] font-semibold tracking-[0.12em] text-primary uppercase">
                    {partner.category}
                  </span>
                  <h2 className="mt-1.5 text-lg font-semibold">{partner.name}</h2>
                </div>
                {partner.rating != null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-primary">
                    <Star className="h-3.5 w-3.5" /> {Number(partner.rating).toFixed(1)}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm text-muted-foreground">{partner.description}</p>

              <div className="mt-4 space-y-2">
                <p className="flex items-center gap-2 text-sm">
                  <Coins className="h-4 w-4 text-primary" />
                  {(partner.cost_from ?? 0) > 0
                    ? `From ${formatZar(partner.cost_from ?? 0)}`
                    : "Free intro"}

                  {partner.cost_note ? (
                    <span className="text-xs text-muted-foreground">· {partner.cost_note}</span>
                  ) : null}
                </p>
                <p className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-primary" />
                  {partner.timeline ?? "Timeline varies"}
                </p>
              </div>

              <Button asChild variant="glass" className="mt-auto pt-0 mt-6">
                <a href={partner.cta_url} target="_blank" rel="noopener noreferrer">
                  {partner.cta_label ?? "Learn more"}
                  <ArrowUpRight className="ml-1 h-4 w-4" />
                </a>
              </Button>
            </article>
          ))}
        </div>

        {!partnersQuery.isLoading && visible.length === 0 && (
          <p className="mt-8 text-sm text-muted-foreground">
            No partners in this category yet — check back soon.
          </p>
        )}

        <p className="mt-10 text-xs text-muted-foreground">
          Outlandr may earn a referral fee when you engage a partner. This never changes your price,
          and partners are listed on merit.
        </p>
      </main>
    </div>
  );
}
