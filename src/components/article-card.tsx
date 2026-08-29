import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock } from "lucide-react";

export interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  source_name: string | null;
  image_url: string | null;
  read_minutes: number;
  published_at: string;
}

export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <article className="glass-card lift-on-hover flex flex-col overflow-hidden">
      {article.image_url && (
        <img
          src={article.image_url}
          alt={article.title}
          loading="lazy"
          className="h-44 w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.12em] text-primary uppercase">
          {article.category}
          <span className="text-muted-foreground/60">·</span>
          <span className="inline-flex items-center gap-1 tracking-normal normal-case text-muted-foreground">
            <Clock className="h-3 w-3" /> {article.read_minutes} min read
          </span>
        </div>
        <h3 className="mt-3 text-base leading-snug font-semibold">{article.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{article.excerpt}</p>
        <div className="mt-4 flex items-center justify-between pt-1">
          <span className="text-xs text-muted-foreground">
            {new Date(article.published_at).toLocaleDateString("en-ZA", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
          <Link
            to="/newsroom/$slug"
            params={{ slug: article.slug }}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Read summary <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
