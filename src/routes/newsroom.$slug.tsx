import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Calendar, Clock, ExternalLink } from "lucide-react";
import { AuroraBackground } from "@/components/aurora-background";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { getArticle } from "@/lib/newsroom.functions";

export const Route = createFileRoute("/newsroom/$slug")({
  loader: ({ params }) => getArticle({ data: { slug: params.slug } }),
  head: ({ loaderData: article }) => {
    if (!article) {
      return {
        meta: [
          { title: "Article Not Found | Outlandr Newsroom" },
          { name: "description", content: "This article could not be found." },
        ],
      };
    }
    return {
      meta: [
        { title: `${article.title} | Outlandr Newsroom` },
        { name: "description", content: article.excerpt },
        { property: "og:title", content: article.title },
        { property: "og:description", content: article.excerpt },
        { property: "og:type", content: "article" },
        { property: "og:image", content: article.image_url ?? "" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: () => <ArticleShell article={null} />,
  notFoundComponent: () => <ArticleShell article={null} />,
  component: ArticleDetailPage,
});

function ArticleDetailPage() {
  const article = Route.useLoaderData();
  return <ArticleShell article={article} />;
}

function ArticleShell({ article }: { article: any }) {
  if (!article) {
    return (
      <div className="relative min-h-screen">
        <AuroraBackground />
        <SiteNav />

        <main className="mx-auto w-full max-w-4xl px-5 pt-12 pb-20 lg:px-8">
          <div className="glass-panel p-8 text-center">
            <h1 className="text-2xl font-bold">Article not found</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This article doesn't exist or has been removed.
            </p>
            <Button asChild variant="hero" className="mt-6">
              <Link to="/newsroom">
                <ArrowLeft className="mr-1 h-4 w-4" /> Back to newsroom
              </Link>
            </Button>
          </div>
        </main>

        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />
      <SiteNav />

      <main className="mx-auto w-full max-w-4xl px-5 pt-8 pb-20 lg:px-8">
        <Link
          to="/newsroom"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to newsroom
        </Link>

        <article className="glass-panel mt-6 overflow-hidden">
          {article.image_url && (
            <div className="relative">
              <img
                src={article.image_url}
                alt={article.title}
                className="h-[320px] w-full object-cover lg:h-[420px]"
              />
              {article.image_credit && (
                <p className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-3 py-1.5 text-xs text-white backdrop-blur-sm">
                  Photo: {article.image_credit}
                </p>
              )}
            </div>
          )}

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-semibold tracking-[0.12em] text-primary uppercase">
                {article.category}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(article.published_at).toLocaleDateString("en-ZA", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {article.read_minutes} min read
              </span>
            </div>

            <h1 className="mt-5 text-3xl leading-tight font-bold sm:text-4xl">{article.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>

            <div className="gradient-brand mt-8 rounded-2xl p-6 text-center shadow-[var(--shadow-glow)]">
              <p className="text-sm font-semibold text-primary-foreground">
                Planning your move abroad?
              </p>
              <p className="mx-auto mt-2 max-w-md text-xs text-primary-foreground/80">
                Get your personalised relocation roadmap with AI-powered assessments, visa insights
                and expert recommendations.
              </p>
              <Button asChild variant="glass" size="lg" className="mt-5">
                <Link to="/assessment">
                  Start Your Journey → <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="prose prose-sm mt-8 max-w-none sm:prose-base" dangerouslySetInnerHTML={{ __html: article.body }} />

            {article.source_url && (
              <div className="mt-8 rounded-2xl border border-border/60 bg-accent/40 p-5">
                <p className="text-xs font-semibold text-muted-foreground">Original source</p>
                <a href={article.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                  {article.source_name || "View original article"} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
