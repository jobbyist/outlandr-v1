import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LayoutDashboard, LogOut, Map, Store } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "./logo";

const links = [
  { label: "Dashboard", to: "/dashboard" as const, icon: LayoutDashboard },
  { label: "Roadmap", to: "/roadmap" as const, icon: Map },
  { label: "Marketplace", to: "/marketplace" as const, icon: Store },
];

export function AppNav() {
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    router.invalidate();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/70 backdrop-blur-xl">
      <nav
        aria-label="Application"
        className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-5 lg:px-8"
      >
        <Logo />

        <div className="flex items-center gap-1 overflow-x-auto">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              activeProps={{ className: "bg-accent text-primary" }}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <l.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{l.label}</span>
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={signOut}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border/60 bg-card/70 px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </nav>
    </header>
  );
}
