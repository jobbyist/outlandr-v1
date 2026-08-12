import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "node:crypto";
import { unlockPaidEntitlements } from "@/lib/paystack.server";

export const Route = createFileRoute("/api/public/webhooks/paystack")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["PAYSTACK_SECRET_KEY"];
        if (!secret) return new Response("Not configured", { status: 503 });

        const signature = request.headers.get("x-paystack-signature") ?? "";
        const body = await request.text();
        const expected = createHmac("sha512", secret).update(body).digest("hex");

        const received = Buffer.from(signature);
        const computed = Buffer.from(expected);
        if (received.length !== computed.length || !timingSafeEqual(received, computed)) {
          return new Response("Invalid signature", { status: 401 });
        }

        let event: { event?: string; data?: { reference?: string; status?: string } };
        try {
          event = JSON.parse(body);
        } catch {
          return new Response("Invalid payload", { status: 400 });
        }

        const reference = event.data?.reference;
        if (!reference) return new Response("ok");

        if (event.event === "charge.success") {
          await unlockPaidEntitlements({ reference, status: "success", raw: event.data });
        } else if (event.event === "charge.failed") {
          await unlockPaidEntitlements({ reference, status: "failed", raw: event.data });
        }

        return new Response("ok");
      },
    },
  },
});
