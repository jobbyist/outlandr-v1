import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useEffect } from "react";
import { AppNav } from "@/components/app-nav";
import { AuroraBackground } from "@/components/aurora-background";
import { Button } from "@/components/ui/button";
import { confirmCheckout } from "@/lib/checkout.functions";
import { formatZar } from "@/lib/plans";

export const Route = createFileRoute("/_authenticated/payment/callback")({
  validateSearch: (search: Record<string, unknown>) => ({
    reference: typeof search["reference"] === "string" ? search["reference"] : "",
  }),
  head: () => ({
    meta: [
      { title: "Confirming Your Payment | Outlandr" },
      {
        name: "description",
        content: "We are confirming your Outlandr payment and unlocking your plan and report.",
      },
      { property: "og:title", content: "Confirming Your Payment | Outlandr" },
      { property: "og:description", content: "Unlocking your Outlandr plan and report." },
    ],
  }),
  component: PaymentCallbackPage,
});

function PaymentCallbackPage() {
  const { reference } = useSearch({ from: "/_authenticated/payment/callback" });
  const confirm = useServerFn(confirmCheckout);
  const navigate = useNavigate();

  const query = useQuery({
    queryKey: ["payment", reference],
    queryFn: () => confirm({ data: { reference } }),
    enabled: reference.length > 0,
    retry: 2,
  });

  const success = query.data?.status === "success";

  useEffect(() => {
    if (success && query.data) {
      // Redirect based on what was unlocked
      const timeoutId = setTimeout(() => {
        if (query.data.reportPaid) {
          navigate({ to: "/dashboard" });
        } else {
          navigate({ to: "/roadmap" });
        }
      }, 3000);
      return () => clearTimeout(timeoutId);
    }
  }, [success, query.data, navigate]);

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />
      <AppNav />

      <main className="mx-auto w-full max-w-xl px-5 pt-16 pb-20 lg:px-8">
        <div className="glass-panel p-8 text-center">
          {query.isPending && reference ? (
            <>
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
              <h1 className="mt-5 text-2xl font-bold">Confirming your payment…</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                This usually takes a few seconds. Please don't close this page.
              </p>
            </>
          ) : success ? (
            <>
              <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
              <h1 className="mt-5 text-2xl font-bold">Payment confirmed 🎉</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Your {query.data?.plan} plan
                {query.data?.reportPaid ? " and assessment report are" : " is"} unlocked
                {query.data?.amountZar ? ` — ${formatZar(query.data.amountZar)} received` : ""}.
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                Redirecting you to your{" "}
                {query.data?.reportPaid ? "dashboard" : "roadmap"} in a moment...
              </p>
              <Button asChild variant="hero" size="lg" className="mt-6 w-full">
                <Link to="/dashboard">Go to your dashboard</Link>
              </Button>
            </>
          ) : (
            <>
              <XCircle className="mx-auto h-10 w-10 text-destructive" />
              <h1 className="mt-5 text-2xl font-bold">We couldn't confirm that payment</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {query.error instanceof Error
                  ? query.error.message
                  : !reference
                    ? "No payment reference was provided."
                    : "The payment was not completed. Nothing was charged if it failed."}
              </p>
              <div className="mt-6 grid gap-3">
                <Button asChild variant="hero" size="lg">
                  <Link to="/pricing">Try again</Link>
                </Button>
                <Button asChild variant="glass" size="lg">
                  <Link to="/dashboard">Back to dashboard</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
