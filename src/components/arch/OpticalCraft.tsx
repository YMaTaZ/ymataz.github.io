import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "@phosphor-icons/react";
import { ARCH_MEDIA, METHOD_STAGES } from "@/data/architectural";
import { PROFILE } from "@/data/profile";
import { soundEngine } from "@/lib/soundEngine";
import { cn } from "@/lib/utils";
import { ArchSculpture3D } from "@/components/arch/ArchSculpture3D";
import { useRouteTransition } from "@/components/arch/RouteTransitionCurtain";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

// Segment Chinese manifesto into readable luminance tokens for Orvante scroll illumination
function segmentManifestoTokens(text: string): string[] {
  const chunks = text.match(/[^\s，。、；：]+|[，。、；：]/g) ?? [text];
  const tokens: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length <= 3) {
      tokens.push(chunk);
    } else {
      for (let i = 0; i < chunk.length; i += 2) {
        tokens.push(chunk.slice(i, i + 2));
      }
    }
  }
  return tokens;
}

export function OpticalCraft() {
  const { isReducedMotion } = useSmoothScroll();
  const { navigateWithCurtain } = useRouteTransition();

  const sectionRef = useRef<HTMLElement>(null);
  const manifestoRef = useRef<HTMLParagraphElement>(null);
  const tokenRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [activeStage, setActiveStage] = useState(0);
  const [inView, setInView] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  const manifestoTokens = useMemo(
    () => segmentManifestoTokens(`${PROFILE.thesis} ${PROFILE.headline}`),
    []
  );

  // Lazy-gate both video loading & WebGL morphing canvas when Act III approaches viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin: "950px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Orvante scroll-driven word-by-word luminance manifesto (#8A8177 -> #F2EEE8, always >= 4.5:1 AA)
  useEffect(() => {
    const el = manifestoRef.current;
    const spans = tokenRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (!el || spans.length === 0) return;

    if (isReducedMotion) {
      spans.forEach((s) => {
        s.style.color = "#F2EEE8";
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spans,
        { color: "#8A8177" },
        {
          color: "#F2EEE8",
          ease: "none",
          stagger: 0.04,
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            end: "top 52%",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [isReducedMotion, manifestoTokens]);

  const currentStage = METHOD_STAGES[activeStage] ?? METHOD_STAGES[0];

  return (
    <section
      ref={sectionRef}
      id="method"
      data-nav-tone="dark"
      className="relative bg-[#0E0D0C] text-[#F2EEE8] stone-dark border-t border-[#F2EEE8]/12 overflow-hidden"
    >
      {/* Full-bleed lazy-loaded looping craft caustics backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        {inView && !videoFailed && !isReducedMotion ? (
          <video
            src={ARCH_MEDIA.craftVideo}
            poster={
              posterFailed
                ? "/images/flow/transition-paper.jpeg"
                : ARCH_MEDIA.craftPoster
            }
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="w-full h-full object-cover opacity-45"
          />
        ) : (
          !posterFailed && (
            <img
              src={ARCH_MEDIA.craftPoster}
              alt=""
              loading="lazy"
              onError={() => setPosterFailed(true)}
              className="w-full h-full object-cover opacity-35"
            />
          )
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E0D0C]/85 via-[#0E0D0C]/55 to-[#0E0D0C]/92" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 xl:pr-28 py-20 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left 6 cols: Live morphing ArchSculpture3D mode="morph" */}
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="relative h-[360px] sm:h-[440px] lg:h-[540px] w-full border border-[#F2EEE8]/14 bg-[#161412]/72">
              {inView ? (
                <ArchSculpture3D
                  mode="morph"
                  activeStageIndex={activeStage}
                  accentHex="#D88A66"
                  fallbackImage="/images/flow/transition-paper.jpeg"
                  fallbackAlt="结构化方法论动态形变雕塑"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-mono text-[11px] tracking-[0.18em] uppercase text-[#A89F95]">
                  METHODOLOGY SCULPTURE · {currentStage.code}
                </div>
              )}

              <div className="pointer-events-none absolute top-0 inset-x-0 px-4 py-2.5 bg-[#0E0D0C]/82 border-b border-[#F2EEE8]/10 flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#D88A66]">
                  {currentStage.code}
                </span>
                <span className="font-mono text-[11px] text-[#A89F95] tabular-nums">
                  {currentStage.metric}
                </span>
              </div>

              <div className="pointer-events-none absolute bottom-0 inset-x-0 px-4 py-2.5 bg-[#0E0D0C]/85 border-t border-[#F2EEE8]/12 flex items-center justify-between gap-3">
                <span className="text-[13px] text-[#DCD5CB] truncate">
                  {currentStage.cnTitle}
                </span>
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#A89F95] shrink-0">
                  MORPH STAGE 0{activeStage + 1}/03
                </span>
              </div>
            </div>
          </div>

          {/* Right 6 cols: Editorial Manifesto + 01/02/03 Hairline Stage Selector */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col">
            <div className="font-mono text-[12px] tracking-[0.2em] uppercase text-[#D88A66]">
              02 / METHODOLOGY
            </div>

            <h2 className="mt-3 font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.94] text-[clamp(32px,4.1vw,56px)] text-[#F2EEE8]">
              BUILT TO HOLD.
              <br />
              <span className="text-[#D88A66]">DESIGNED TO DECIDE.</span>
            </h2>

            {/* Orvante scroll-driven word-by-word luminance manifesto */}
            <p
              ref={manifestoRef}
              className="mt-6 text-[18px] sm:text-[21px] font-medium leading-[1.6] text-[#8A8177]"
            >
              {manifestoTokens.map((tok, i) => (
                <span
                  key={`${tok}-${i}`}
                  ref={(el) => {
                    tokenRefs.current[i] = el;
                  }}
                  className="transition-colors duration-150"
                >
                  {tok}
                </span>
              ))}
            </p>

            {/* 01 DEFINE / 02 CONVERGE / 03 VERIFY hairline selector */}
            <div
              role="tablist"
              aria-label="设计方法论阶段切换"
              className="mt-8 border-b border-[#F2EEE8]/16"
            >
              {METHOD_STAGES.map((stage, idx) => {
                const selected = idx === activeStage;
                return (
                  <button
                    key={stage.code}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      soundEngine.playTick();
                      setActiveStage(idx);
                    }}
                    className={cn(
                      "w-full text-left border-t border-[#F2EEE8]/16 py-4 transition-colors cursor-pointer group",
                      selected ? "text-[#F2EEE8]" : "text-[#A89F95] hover:text-[#F2EEE8]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-baseline gap-3">
                        <span
                          className={cn(
                            "font-mono text-[12px] tracking-[0.16em] tabular-nums",
                            selected ? "text-[#D88A66]" : "text-[#A89F95]"
                          )}
                        >
                          {stage.code}
                        </span>
                        <span className="text-[15px] font-semibold">
                          {stage.label}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] tracking-[0.14em] text-[#A89F95] tabular-nums shrink-0">
                        {stage.metric}
                      </span>
                    </div>

                    {selected && (
                      <div className="mt-2.5 pl-0 sm:pl-[88px] space-y-1">
                        <p className="text-[14px] text-[#DCD5CB] leading-[1.65]">
                          {stage.detail}
                        </p>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() =>
                  navigateWithCurtain("/about", "ARCHIVAL DOSSIER")
                }
                data-cursor="DOSSIER"
                className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 border border-[#C07A58] text-[#F2EEE8] font-semibold text-[14px] hover:bg-[#924B2B] hover:border-[#924B2B] transition-colors cursor-pointer"
              >
                <span>查阅能力档案与实证边界</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </button>

              <span className="font-mono text-[11px] text-[#A89F95]">
                {PROFILE.aiLoop}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
