import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const FIRST_WORD = ["Y", "U", "A", "N"];
const SECOND_WORD = ["Y", "E"];

export function ShutterWordmark({ className }: { className?: string }) {
  const { isReducedMotion } = useSmoothScroll();
  const containerRef = useRef<HTMLDivElement>(null);
  const shutterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [pointer, setPointer] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || isReducedMotion) return;

    const masks = shutterRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (masks.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        masks,
        {
          clipPath: "inset(100% 0% 0% 0%)",
          yPercent: 20,
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          yPercent: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.065,
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            end: "top 46%",
            once: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [isReducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    setPointer({ x, y });
  };

  const metallicGradient = `radial-gradient(46% 145% at ${pointer.x.toFixed(1)}% ${pointer.y.toFixed(1)}%, #F2EEE8 0%, #D88A66 36%, #C07A58 70%, #9E5A3B 100%)`;

  const renderWord = (letters: string[], offset: number) => (
    <span className="inline-flex items-baseline tracking-[-0.055em]">
      {letters.map((char, idx) => (
        <span
          key={`${char}-${offset + idx}`}
          ref={(el) => {
            shutterRefs.current[offset + idx] = el;
          }}
          className="inline-block will-change-transform"
          style={{
            backgroundImage: metallicGradient,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "#D88A66",
          }}
        >
          {char}
        </span>
      ))}
    </span>
  );

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      className={cn(
        "w-[94%] mx-auto py-8 sm:py-12 select-none overflow-hidden border-y border-[#F2EEE8]/14",
        className
      )}
    >
      <div className="sr-only">YUAN YE</div>
      <div
        aria-hidden="true"
        className="w-full flex items-baseline justify-center gap-[0.26em] font-display font-extrabold uppercase leading-[0.82]"
        style={{
          fontSize: "clamp(46px, 18.6vw, 268px)",
        }}
      >
        {renderWord(FIRST_WORD, 0)}
        {renderWord(SECOND_WORD, FIRST_WORD.length)}
      </div>
    </div>
  );
}
