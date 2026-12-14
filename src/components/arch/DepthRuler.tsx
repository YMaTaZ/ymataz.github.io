import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router";
import { cn } from "@/lib/utils";

export function DepthRuler() {
  const { pathname } = useLocation();
  const [depth, setDepth] = useState(0);
  const [tone, setTone] = useState<"dark" | "light">("dark");

  const update = useCallback(() => {
    if (typeof window === "undefined") return;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    setDepth(progress * 100);

    const midY = window.innerHeight * 0.5;
    const sections = document.querySelectorAll<HTMLElement>("[data-nav-tone]");
    let matched: "dark" | "light" | null = null;
    for (const el of sections) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= midY && rect.bottom >= midY) {
        const val = el.getAttribute("data-nav-tone");
        if (val === "dark" || val === "light") {
          matched = val;
        }
      }
    }
    if (matched) setTone(matched);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    update();
    const timer = window.setTimeout(update, 160);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("arch-scroll", update);
    window.addEventListener("resize", update, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", update);
      window.removeEventListener("arch-scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname, update]);

  const isLight = tone === "light";

  return (
    <aside
      aria-hidden="true"
      className={cn(
        "hidden lg:flex fixed right-2.5 xl:right-3 top-1/2 -translate-y-1/2 z-30 pointer-events-none select-none flex-col items-end gap-2 no-print",
        isLight ? "text-[#5E554D]" : "text-[#A89F95]"
      )}
    >
      <span className="font-mono text-[10px] leading-none tracking-[0.12em] tabular-nums">
        00.0M
      </span>
      <div
        className={cn(
          "relative w-[1px] h-24",
          isLight ? "bg-[#15120F]/22" : "bg-[#F2EEE8]/22"
        )}
      >
        <div
          className={cn(
            "absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-[2px]",
            isLight ? "bg-[#924B2B]" : "bg-[#D88A66]"
          )}
          style={{ top: `${depth}%` }}
        />
      </div>
      <span
        className={cn(
          "font-mono text-[10px] font-semibold leading-none tracking-[0.1em] tabular-nums",
          isLight ? "text-[#924B2B]" : "text-[#D88A66]"
        )}
      >
        {depth.toFixed(1).padStart(4, "0")}M
      </span>
      <span className="font-mono text-[10px] leading-none tracking-[0.12em] tabular-nums">
        100.0M
      </span>
    </aside>
  );
}
