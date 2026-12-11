import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export interface CurtainState {
  active: boolean;
  phase: "closing" | "opening";
  theme: "light" | "dark";
  code?: string;
  label?: string;
}

const ROUTE_PRELOADERS: Record<string, () => Promise<unknown>> = {
  "/work/kkh": () => import("../../pages/KkhCasePage"),
  "/work/eodd": () => import("../../pages/EoddCasePage"),
  "/work/minimal-design": () => import("../../pages/MinimalDesignCasePage"),
  "/work/cyber-newspaper": () => import("../../pages/DigestCasePage"),
  "/work/pet-bench": () => import("../../pages/ChairCasePage"),
  "/about": () => import("../../pages/AboutPage"),
};

/**
 * Preload lazy route chunk before curtain transition completes so navigation renders without suspense flicker.
 */
export function preloadCaseRoute(routePath?: string) {
  if (!routePath) return;
  const loader = ROUTE_PRELOADERS[routePath];
  if (loader) {
    void loader();
  }
}

interface SceneTransitionCurtainProps {
  state: CurtainState;
}

/**
 * Light-consistent architectural shutter/iris curtain overlay for scene and route transitions.
 */
export function SceneTransitionCurtain({ state }: SceneTransitionCurtainProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const topShutterRef = useRef<HTMLDivElement>(null);
  const bottomShutterRef = useRef<HTMLDivElement>(null);
  const irisFrameRef = useRef<HTMLDivElement>(null);
  const seamLineRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!state.active) return;
    const topEl = topShutterRef.current;
    const bottomEl = bottomShutterRef.current;
    const irisEl = irisFrameRef.current;
    const seamEl = seamLineRef.current;
    if (!topEl || !bottomEl || !irisEl || !seamEl) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      gsap.set([topEl, bottomEl], { scaleY: state.phase === "closing" ? 1 : 0 });
      gsap.set([irisEl, seamEl], { opacity: state.phase === "closing" ? 1 : 0 });
      return;
    }

    const ctx = gsap.context(() => {
      if (state.phase === "closing") {
        gsap.fromTo(
          [topEl, bottomEl],
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: 0.24,
            ease: "power3.inOut",
            force3D: true,
          }
        );
        gsap.fromTo(
          seamEl,
          { scaleX: 0, opacity: 0.4 },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.24,
            ease: "power3.out",
          }
        );
        gsap.fromTo(
          irisEl,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.2,
            delay: 0.06,
            ease: "power2.out",
          }
        );
      } else {
        gsap.fromTo(
          irisEl,
          { opacity: 1, y: 0 },
          {
            opacity: 0,
            y: -8,
            duration: 0.16,
            ease: "power2.in",
          }
        );
        gsap.fromTo(
          seamEl,
          { scaleX: 1, opacity: 1 },
          {
            scaleX: 0,
            opacity: 0,
            duration: 0.24,
            ease: "power2.in",
          }
        );
        gsap.fromTo(
          [topEl, bottomEl],
          { scaleY: 1 },
          {
            scaleY: 0,
            duration: 0.3,
            delay: 0.04,
            ease: "power3.inOut",
            force3D: true,
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [state.active, state.phase]);

  if (!state.active) return null;

  const isDark = state.theme === "dark";

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-scene-curtain={state.phase}
      className={`fixed inset-0 z-[70] ${
        state.phase === "closing" ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Top architectural shutter */}
      <div
        ref={topShutterRef}
        className={`absolute top-0 inset-x-0 h-1/2 origin-top will-change-transform border-b ${
          isDark
            ? "bg-hall border-paper/20"
            : "bg-paper border-rule"
        }`}
      />

      {/* Bottom architectural shutter */}
      <div
        ref={bottomShutterRef}
        className={`absolute bottom-0 inset-x-0 h-1/2 origin-bottom will-change-transform border-t ${
          isDark
            ? "bg-hall border-paper/20"
            : "bg-paper border-rule"
        }`}
      />

      {/* Center precision seam line */}
      <div
        ref={seamLineRef}
        className={`absolute top-1/2 left-0 right-0 h-[1px] -translate-y-1/2 origin-center ${
          isDark ? "bg-accent-dark" : "bg-accent"
        }`}
      />

      {/* Center architectural registration iris placard */}
      <div className="absolute inset-0 flex items-center justify-center px-6">
        <div
          ref={irisFrameRef}
          className={`px-6 py-4 border min-w-[240px] max-w-[440px] ${
            isDark
              ? "bg-hall-elev border-paper/25 text-paper"
              : "bg-plate border-ink-title text-ink-title"
          }`}
        >
          <div className="flex items-center justify-between gap-4 text-[13px] font-bold tabular-nums">
            <span className={isDark ? "text-accent-dark" : "text-accent"}>
              {state.code ? `ARCHIVE · ${state.code}` : "SPATIAL TRANSITION"}
            </span>
            <span className={isDark ? "text-paper/65" : "text-ink-muted"}>
              {isDark ? "DARK ROOM" : "DAYLIGHT"}
            </span>
          </div>
          {state.label && (
            <div className="mt-1.5 text-[16px] font-bold leading-snug">
              {state.label}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
