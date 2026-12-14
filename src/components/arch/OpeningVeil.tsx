import { useEffect, useState } from "react";

const SESSION_KEY = "arch_opening_veil_seen";

export function OpeningVeil() {
  const [phase, setPhase] = useState<"idle" | "enter" | "exit" | "done">(() => {
    if (typeof window === "undefined") return "done";
    try {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")
        .matches;
      const seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
      if (reduced || seen) return "done";
      return "enter";
    } catch {
      return "done";
    }
  });

  useEffect(() => {
    if (phase === "done") return;

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage failures in strict privacy contexts
    }

    const exitTimer = window.setTimeout(() => {
      setPhase("exit");
    }, 220);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 620);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none bg-[#0E0D0C] flex items-center justify-center transition-[clip-path,opacity] duration-[380ms] ease-[cubic-bezier(0.77,0,0.18,1)]"
      style={{
        clipPath: phase === "exit" ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)",
        opacity: phase === "exit" ? 0.96 : 1,
      }}
    >
      <div className="w-full max-w-[320px] px-6 flex flex-col items-center gap-3">
        <div className="font-mono text-[12px] tracking-[0.28em] text-[#F2EEE8]/85 uppercase">
          YUAN YE · 2026
        </div>
        <div className="w-full h-[1px] bg-[#C07A58]" />
      </div>
    </div>
  );
}
