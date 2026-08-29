import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <span className="relative inline-flex h-7 w-7 items-center justify-center sm:h-9 sm:w-9">
        <svg viewBox="0 0 40 40" className="h-7 w-7 sm:h-9 sm:w-9" aria-hidden="true">
          <defs>
            <linearGradient id="outlandr-mark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="oklch(0.5 0.24 264)" />
              <stop offset="100%" stopColor="oklch(0.58 0.24 305)" />
            </linearGradient>
          </defs>
          <ellipse
            cx="19"
            cy="21"
            rx="13"
            ry="9"
            transform="rotate(-28 19 21)"
            fill="none"
            stroke="url(#outlandr-mark)"
            strokeWidth="2.4"
          />
          <path
            d="M18 26 L31 11"
            stroke="url(#outlandr-mark)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M26 10 L32 9 L31 15"
            fill="none"
            stroke="url(#outlandr-mark)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-base font-bold tracking-tight text-foreground sm:text-xl">
        Outlandr<sup className="ml-0.5 text-[0.5rem] align-super">TM</sup>
      </span>
    </Link>
  );
}
