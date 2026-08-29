import { createFileRoute, Link } from "@tanstack/react-router";
import { Newspaper } from "lucide-react";
import { AuroraBackground } from "@/components/aurora-background";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { ArticleCard, type ArticleSummary } from "@/components/article-card";
import { listArticles } from "@/lib/newsroom.functions";

export const Route = createFileRoute("/newsroom/")({
  loader: () => listArticles({ data: { limit: 18 } }),
  head: () => ({
    meta: [
      { title: "Newsroom — South African Travel & Relocation News | Outlandr" },
      {
        name: "description",
        content:
          "Daily summaries of South African travel, visa, immigration and relocation news — written for people planning a move.",
      },
      { property: "og:title", content: "Outlandr Newsroom — SA Travel & Relocation News" },
      {
        property: "og:description",
        content: "Fresh, plain-language summaries of the news that affects your move.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => <NewsroomShell articles={[]} />,
  notFoundComponent: () => <NewsroomShell articles={[]} />,
  component: NewsroomPage,
});

function NewsroomPage() {
  const articles = Route.useLoaderData() as ArticleSummary[];
  return <NewsroomShell articles={articles} />;
}

function NewsroomShell({ articles }: { articles: ArticleSummary[] }) {
  return (
    <div className="relative min-h-screen">
      <AuroraBackground />
      <SiteNav />

      <main className="mx-auto w-full max-w-7xl px-5 pt-12 pb-20 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-4 py-2 text-[0.7rem] font-semibold tracking-[0.14em] text-primary uppercase backdrop-blur-md">
          <Newspaper className="h-3.5 w-3.5" /> Outlandr Newsroom
        </span>
        <h1 className="mt-6 max-w-3xl text-4xl leading-[1.08] font-bold sm:text-5xl">
          The news that moves <span className="text-gradient-brand">South Africans</span>.
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Every day we aggregate travel, visa and relocation reporting from trusted sources and
          summarise what it actually means for your move.
        </p>

        {articles.length === 0 ? (
          <div className="glass-panel mt-10 p-8 text-center">
            <p className="text-sm font-semibold">The newsroom is warming up.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              New summaries publish daily at 17:00 SAST. In the meantime, start your assessment.
            </p>
            <Button asChild variant="hero" className="mt-6">
              <Link to="/assessment">Start Your Journey →</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
