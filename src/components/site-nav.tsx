import { Link } from "@tanstack/react-router";
import { Menu, X, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Logo } from "./logo";
import { Button } from "./ui/button";

const links = [
  { label: "Features", to: "/" as const, hash: "features" },
  { label: "Destinations", to: "/" as const, hash: "destinations" },
  { label: "How It Works", to: "/" as const, hash: "how-it-works" },
  { label: "Newsroom", to: "/newsroom" as const, hash: undefined },
  { label: "Pricing", to: "/pricing" as const, hash: undefined },
];

export function SiteNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/70 backdrop-blur-xl">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 lg:px-8"
      >
        <Logo />

        <div className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              hash={l.hash}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/auth"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Log in
          </Link>
          <Button asChild variant="hero" size="sm">
            <Link to="/assessment">Start Your Journey →</Link>
          </Button>
        </div>

        <div className="flex items-center gap-2 pl-3 lg:hidden">
          <Button asChild variant="hero" size="sm" className="h-9 px-3 text-xs">
            <Link to="/assessment">Start Your Journey →</Link>
          </Button>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border/60 bg-card/70 text-foreground"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="glass-panel mx-4 mb-4 space-y-1 p-3 lg:hidden">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              hash={l.hash}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-accent"
            >
              {l.label}
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          ))}
          <Link
            to="/auth"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-accent"
          >
            Log in
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </div>
      )}
    </header>
  );
}
