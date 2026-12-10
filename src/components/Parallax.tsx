import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ParallaxWindowProps {
  children: ReactNode;
  className?: string;
  shiftPercent?: number;
}

/**
 * Clipped overscan media viewport with scrubbed vertical depth motion on desktop.
 * Automatically renders static on mobile (<768px) and reduced-motion preferences.
 */
export function ParallaxWindow({
  children,
  className = "",
  shiftPercent = 6,
}: ParallaxWindowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      const inner = innerRef.current;
      if (!container || !inner) return;

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.fromTo(
            inner,
            { yPercent: -shiftPercent, scale: 1.12 },
            {
              yPercent: shiftPercent,
              scale: 1.12,
              ease: "none",
              scrollTrigger: {
                trigger: container,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );
        }
      );

      mm.add(
        "(max-width: 767px), (prefers-reduced-motion: reduce)",
        () => {
          gsap.set(inner, { yPercent: 0, scale: 1, clearProps: "transform" });
        }
      );
    },
    { scope: containerRef, dependencies: [shiftPercent] }
  );

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className="w-full h-full will-change-transform">
        {children}
      </div>
    </div>
  );
}

interface DepthLayerProps {
  children: ReactNode;
  className?: string;
  offsetPx?: number;
}

/**
 * Subtle Z-depth scroll offset strictly for visual frames/backdrops (never body prose).
 */
export function DepthLayer({
  children,
  className = "",
  offsetPx = 28,
}: DepthLayerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.fromTo(
            el,
            { y: offsetPx },
            {
              y: -offsetPx,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            }
          );
        }
      );
    },
    { scope: ref, dependencies: [offsetPx] }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface MagneticControlProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Clamped desktop fine-pointer magnetic wrapper (never pulls outside hit bounds).
 */
export function MagneticControl({
  children,
  className = "",
  strength = 0.22,
}: MagneticControlProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;

      const mm = gsap.matchMedia();
      mm.add(
        "(pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const xTo = gsap.quickTo(inner, "x", {
            duration: 0.35,
            ease: "power3.out",
          });
          const yTo = gsap.quickTo(inner, "y", {
            duration: 0.35,
            ease: "power3.out",
          });

          const onMove = (e: PointerEvent) => {
            const rect = outer.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
            const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
            xTo(Math.max(-10, Math.min(10, dx)));
            yTo(Math.max(-6, Math.min(6, dy)));
          };

          const onLeave = () => {
            xTo(0);
            yTo(0);
          };

          outer.addEventListener("pointermove", onMove);
          outer.addEventListener("pointerleave", onLeave);

          return () => {
            outer.removeEventListener("pointermove", onMove);
            outer.removeEventListener("pointerleave", onLeave);
          };
        }
      );
    },
    { scope: outerRef, dependencies: [strength] }
  );

  return (
    <div ref={outerRef} className={`inline-block ${className}`}>
      <div ref={innerRef} className="inline-block">
        {children}
      </div>
    </div>
  );
}
