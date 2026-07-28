import { Link } from "@tanstack/react-router";
import { Logo } from "./logo";

const columns = [
  {
    title: "Platform",
    items: [
      { label: "Features", to: "/" as const, hash: "features" },
      { label: "How It Works", to: "/" as const, hash: "how-it-works" },
      { label: "Destinations", to: "/" as const, hash: "destinations" },
      { label: "Pricing", to: "/pricing" as const, hash: undefined },
    ],
  },
  {
    title: "Journeys",
    items: [
      { label: "Leaving South Africa", to: "/assessment" as const, hash: undefined },
      { label: "Moving to South Africa", to: "/assessment" as const, hash: undefined },
      { label: "Tax emigration", to: "/" as const, hash: "features" },
      { label: "Financial planning", to: "/" as const, hash: "features" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Log in", to: "/auth" as const, hash: undefined },
      { label: "Create account", to: "/auth" as const, hash: undefined },
      { label: "Start assessment", to: "/assessment" as const, hash: undefined },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/50 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Your intelligent relocation &amp; tax emigration assistant. Helping people relocate
              with clarity and confidence.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-foreground">{col.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {col.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      hash={item.hash}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-border/50 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Outlandr. All rights reserved.</p>
          <p>
            Guidance is educational and does not constitute regulated immigration, tax or financial
            advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
