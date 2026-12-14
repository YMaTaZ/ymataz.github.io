import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router";
import { soundEngine } from "@/lib/soundEngine";

interface RouteTransitionContextValue {
  navigateWithCurtain: (to: string, label?: string) => void;
}

const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  navigateWithCurtain: () => {},
});

export function useRouteTransition(): RouteTransitionContextValue {
  return useContext(RouteTransitionContext);
}

export function RouteTransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");
  const [caption, setCaption] = useState<string>("");
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const navigateWithCurtain = useCallback(
    (to: string, label?: string) => {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      soundEngine.playTransition();

      if (reduced) {
        navigate(to);
        return;
      }

      clearTimers();
      setCaption(label ?? "");
      setPhase("in");

      const tNav = window.setTimeout(() => {
        navigate(to);
      }, 220);

      const tOut = window.setTimeout(() => {
        setPhase("out");
      }, 260);

      const tDone = window.setTimeout(() => {
        setPhase("idle");
        setCaption("");
      }, 520);

      timersRef.current = [tNav, tOut, tDone];
    },
    [navigate, clearTimers]
  );

  return (
    <RouteTransitionContext.Provider value={{ navigateWithCurtain }}>
      {children}
      {phase !== "idle" && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[80] pointer-events-none bg-[#0E0D0C] flex items-center justify-center transition-[clip-path] duration-[240ms] ease-[cubic-bezier(0.77,0,0.18,1)]"
          style={{
            clipPath:
              phase === "in" ? "inset(0% 0 0% 0)" : "inset(0 0 100% 0)",
          }}
        >
          <div className="w-full max-w-[360px] px-6 flex flex-col items-center gap-3">
            {caption && (
              <div className="font-mono text-[12px] tracking-[0.26em] uppercase text-[#F2EEE8]/90 text-center">
                {caption}
              </div>
            )}
            <div className="w-full h-[1px] bg-[#C07A58]" />
          </div>
        </div>
      )}
    </RouteTransitionContext.Provider>
  );
}
