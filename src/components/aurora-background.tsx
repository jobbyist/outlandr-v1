import { useEffect, useState } from "react";

/**
 * Gemini-inspired animated aurora backdrop.
 * GPU-accelerated blurred blobs + subtle mouse parallax.
 */
export function AuroraBackground() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const onMove = (e: MouseEvent) => {
      setOffset({
        x: (e.clientX / window.innerWidth - 0.5) * 28,
        y: (e.clientY / window.innerHeight - 0.5) * 28,
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      >
        <div className="animate-aurora absolute -top-40 -left-32 h-[38rem] w-[38rem] rounded-full bg-primary/25 blur-[120px]" />
        <div
          className="animate-aurora absolute top-10 right-0 h-[34rem] w-[34rem] rounded-full bg-violet/25 blur-[130px]"
          style={{ animationDelay: "-8s" }}
        />
        <div
          className="animate-aurora absolute top-[45%] left-[35%] h-[30rem] w-[30rem] rounded-full bg-cyan/25 blur-[120px]"
          style={{ animationDelay: "-14s" }}
        />
        <div
          className="animate-aurora absolute bottom-0 left-0 h-[32rem] w-[32rem] rounded-full bg-accent/60 blur-[110px]"
          style={{ animationDelay: "-20s" }}
        />
      </div>
      <div className="absolute inset-0 bg-background/40" />
    </div>
  );
}
