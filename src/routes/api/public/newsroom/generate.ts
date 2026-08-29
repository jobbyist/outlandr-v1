import { createFileRoute } from "@tanstack/react-router";
import { generateNewsroomArticles } from "@/lib/newsroom.server";

export const Route = createFileRoute("/api/public/newsroom/generate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["NEWSROOM_CRON_SECRET"];
        if (!secret) return new Response("Not configured", { status: 500 });

        const header = request.headers.get("authorization") ?? "";
        if (header !== `Bearer ${secret}`) {
          return new Response("Unauthorized", { status: 401 });
        }

        let count = 2;
        try {
          const body = (await request.json()) as { count?: unknown };
          if (typeof body.count === "number") count = Math.min(Math.max(body.count, 1), 3);
        } catch {
          /* empty body is fine */
        }

        try {
          const result = await generateNewsroomArticles(count);
          return Response.json({ ok: true, ...result });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          console.error("Newsroom generation failed:", message);
          return Response.json({ ok: false, error: message }, { status: 502 });
        }
      },
    },
  },
});
