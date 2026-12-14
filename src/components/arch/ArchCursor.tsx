import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function ArchCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled || !ringRef.current) return;
    const ring = ringRef.current;

    const xTo = gsap.quickTo(ring, "x", { duration: 0.22, ease: "power3.out" });
    const yTo = gsap.quickTo(ring, "y", { duration: 0.22, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest<HTMLElement>("[data-cursor]");
      if (cursorEl) {
        setLabel(cursorEl.getAttribute("data-cursor") ?? "");
      } else {
        setLabel(null);
      }
    };

    const onLeave = () => {
      setVisible(false);
      setLabel(null);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isActive = label !== null;
  const hasText = Boolean(label && label.trim().length > 0);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[65] pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-[opacity,width,height,background-color,border-color] duration-200"
      style={{
        opacity: visible ? 1 : 0,
        width: hasText ? "auto" : isActive ? "42px" : "24px",
        height: hasText ? "28px" : isActive ? "42px" : "24px",
        padding: hasText ? "0 10px" : "0",
        borderRadius: "9999px",
        border: isActive
          ? "1px solid #D88A66"
          : "1px solid rgba(192, 122, 88, 0.58)",
        backgroundColor: hasText ? "rgba(14, 13, 12, 0.86)" : "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {hasText && (
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#F2EEE8] whitespace-nowrap">
          {label}
        </span>
      )}
    </div>
  );
}
