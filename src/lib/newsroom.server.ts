/** Server-only newsroom aggregation: Firecrawl discovery → Gemini summary → Unsplash thumbnail. */

const GATEWAY_V2 = "https://connector-gateway.lovable.dev/firecrawl/v2";
const AI_GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const UNSPLASH = "https://api.unsplash.com/search/photos";

export interface SourceCandidate {
  url: string;
  title: string;
  description?: string;
  markdown?: string;
}

const SEARCH_QUERIES = [
  "South Africa travel news visa requirements",
  "South Africans emigrating relocation news",
  "South Africa tourism airline route news",
  "South African passport travel rules update",
];

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

export async function discoverArticles(limit: number): Promise<SourceCandidate[]> {
  const lovableKey = requireEnv("LOVABLE_API_KEY");
  const firecrawlKey = requireEnv("FIRECRAWL_API_KEY");
  const query = SEARCH_QUERIES[Math.floor(Math.random() * SEARCH_QUERIES.length)]!;

  const response = await fetch(`${GATEWAY_V2}/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": firecrawlKey,
    },
    body: JSON.stringify({
      query,
      limit: Math.max(limit * 2, 4),
      country: "za",
      lang: "en",
      tbs: "qdr:w",
      scrapeOptions: { formats: ["markdown"] },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Firecrawl search failed [${response.status}]: ${body}`);
  }

  const payload = (await response.json()) as {
    data?: { web?: SourceCandidate[] } | SourceCandidate[];
  };
  const raw = Array.isArray(payload.data) ? payload.data : (payload.data?.web ?? []);
  return raw.filter((item) => Boolean(item?.url && item?.title)).slice(0, limit * 2);
}

export interface GeneratedArticle {
  title: string;
  excerpt: string;
  body: string;
  category: string;
  imageQuery: string;
}

export async function writeArticle(source: SourceCandidate): Promise<GeneratedArticle> {
  const apiKey = requireEnv("LOVABLE_API_KEY");

  const prompt = `You are the senior editor of Outlandr, a South African relocation and travel intelligence platform.
Write an ORIGINAL news explainer of at least 550 words based on the source material below. Never copy sentences verbatim.

Structure the body in markdown:
- A short scene-setting intro paragraph
- "## What happened"
- "## Why it matters for South Africans"
- "## What to do next" (practical, actionable steps)

Keep the tone clear, factual and confident. Reference the original publication by name once. No headline in the body.

Return STRICT JSON only, no code fences:
{"title": string (max 80 chars), "excerpt": string (max 180 chars), "category": one of "Visas"|"Travel"|"Relocation"|"Tax & Money"|"Destinations", "imageQuery": 2-4 word Unsplash search phrase, "body": markdown string}

SOURCE TITLE: ${source.title}
SOURCE URL: ${source.url}
SOURCE CONTENT:
${(source.markdown ?? source.description ?? "").slice(0, 9000)}`;

  const response = await fetch(AI_GATEWAY, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: "google/gemini-3.7-flash",
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`AI generation failed [${response.status}]: ${body}`);
  }

  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = payload.choices?.[0]?.message?.content ?? "";
  const json = content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1);
  const parsed = JSON.parse(json) as GeneratedArticle;
  if (!parsed.title || !parsed.body) throw new Error("AI response was incomplete");
  return {
    title: parsed.title.trim(),
    excerpt: (parsed.excerpt ?? "").trim(),
    body: parsed.body.trim(),
    category: parsed.category ?? "Travel",
    imageQuery: parsed.imageQuery ?? "south africa travel",
  };
}

export async function findThumbnail(
  query: string,
): Promise<{ imageUrl: string | null; credit: string | null }> {
  const accessKey = process.env["UNSPLASH_ACCESS_KEY"];
  if (!accessKey) return { imageUrl: null, credit: null };

  const url = `${UNSPLASH}?per_page=1&orientation=landscape&query=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    headers: { Authorization: `Client-ID ${accessKey}` },
  });
  if (!response.ok) return { imageUrl: null, credit: null };

  const payload = (await response.json()) as {
    results?: { urls?: { regular?: string }; user?: { name?: string } }[];
  };
  const first = payload.results?.[0];
  return {
    imageUrl: first?.urls?.regular ?? null,
    credit: first?.user?.name ? `Photo by ${first.user.name} on Unsplash` : null,
  };
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);
}

function readMinutes(body: string): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 200));
}

/** Aggregates fresh source material and stores up to `count` new articles. */
export async function generateNewsroomArticles(count: number) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const candidates = await discoverArticles(count);

  const { data: existing } = await supabaseAdmin
    .from("articles")
    .select("source_url")
    .order("published_at", { ascending: false })
    .limit(60);
  const seen = new Set((existing ?? []).map((row) => row.source_url ?? ""));

  const created: string[] = [];
  const errors: string[] = [];

  for (const candidate of candidates) {
    if (created.length >= count) break;
    if (seen.has(candidate.url)) continue;

    try {
      const article = await writeArticle(candidate);
      const image = await findThumbnail(article.imageQuery);
      const slug = `${slugify(article.title)}-${Date.now().toString(36).slice(-4)}`;

      const { error } = await supabaseAdmin.from("articles").insert({
        slug,
        title: article.title,
        excerpt: article.excerpt,
        body: article.body,
        category: article.category,
        source_name: new URL(candidate.url).hostname.replace(/^www\./, ""),
        source_url: candidate.url,
        image_url: image.imageUrl,
        image_credit: image.credit,
        read_minutes: readMinutes(article.body),
      });
      if (error) throw new Error(error.message);
      created.push(slug);
      seen.add(candidate.url);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  return { created, errors };
}
