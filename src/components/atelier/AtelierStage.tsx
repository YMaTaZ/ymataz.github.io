import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, DownloadSimple } from "@phosphor-icons/react";
import {
  DOWNLOAD_ASSETS,
  EXTERNAL_LINKS,
  PROFILE,
} from "../../data/profile";
import {
  ACT_STOPS,
  ATELIER_ASSETS,
  ATELIER_METHOD_STEPS,
  PLINTH_GROUPS,
  SPECIMEN_ITEMS,
  TRANSITION_WINDOWS,
  type AtelierActKey,
} from "../../data/atelier";
import { useSmoothScroll } from "../spatial/SmoothScrollProvider";
import { DraftingBlueprintSvg } from "./DraftingBlueprintSvg";
import { FinaleWordmarkSvg } from "./FinaleWordmarkSvg";
import { EmailCopyButton } from "../EmailCopyButton";
import { AtelierMobileFlow } from "./AtelierMobileFlow";

export interface AtelierStageStateDetail {
  act: AtelierActKey;
  theme: "dark" | "light";
  showChrome: boolean;
  progress: number;
}

interface AtelierStageProps {
  onOpenCase: (caseId: string) => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);

function resolveActMeta(p: number): {
  act: AtelierActKey;
  theme: "dark" | "light";
} {
  if (p < TRANSITION_WINDOWS.t1.start + 0.025) {
    return { act: "cover", theme: "dark" };
  }
  if (p < TRANSITION_WINDOWS.t2.start + 0.025) {
    return { act: "plinth", theme: "light" };
  }
  if (p < TRANSITION_WINDOWS.t3.swap) {
    return { act: "atelier", theme: "dark" };
  }
  if (p < TRANSITION_WINDOWS.t4.start + 0.015) {
    return { act: "specimens", theme: "light" };
  }
  return { act: "finale", theme: "dark" };
}

export function AtelierStage({ onOpenCase }: AtelierStageProps) {
  const { scrollTo, isReducedMotion } = useSmoothScroll();

  const initialQuery = useMemo(() => {
    if (typeof window === "undefined") {
      return { screenshot: false, hasP: false, p: 0, forceReduced: false };
    }
    const sp = new URLSearchParams(window.location.search);
    const screenshot = sp.get("screenshot") === "1";
    const forceReduced = sp.get("reducedMotion") === "1";
    const rawP = sp.get("p");
    const hasP = rawP !== null && rawP !== "" && Number.isFinite(Number(rawP));
    const p = hasP ? clamp01(Number(rawP)) : 0;
    return { screenshot, hasP, p, forceReduced };
  }, []);

  const reduced = isReducedMotion || initialQuery.forceReduced;

  const [pState, setPState] = useState<number>(initialQuery.p);
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);
  const [pointerOffset, setPointerOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lastDispatchedRef = useRef<string>("");

  const scrollToProgress = useCallback(
    (targetP: number) => {
      const clamped = clamp01(targetP);
      if (initialQuery.screenshot) {
        setPState(clamped);
        return;
      }
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const y = Math.round(clamped * maxScroll);
      scrollTo(y, { duration: reduced ? 0 : 0.85, immediate: reduced });
    },
    [initialQuery.screenshot, reduced, scrollTo]
  );

  // Listen to programmatic jump events from Navbar
  useEffect(() => {
    const onJump = (e: Event) => {
      const targetP = (e as CustomEvent<number>).detail;
      if (typeof targetP === "number" && Number.isFinite(targetP)) {
        scrollToProgress(targetP);
      }
    };
    window.addEventListener("yy-atelier-jump", onJump);
    return () => window.removeEventListener("yy-atelier-jump", onJump);
  }, [scrollToProgress]);

  // Pre-warm non-cover images after initial paint when not in screenshot lock mode
  useEffect(() => {
    if (initialQuery.screenshot) return;
    const warm = () => {
      const rest = Object.values(ATELIER_ASSETS);
      rest.forEach((src) => {
        const img = new Image();
        img.src = src;
        if (typeof img.decode === "function") {
          img.decode().catch(() => {});
        }
      });
    };
    const timer = window.setTimeout(warm, 250);
    return () => window.clearTimeout(timer);
  }, [initialQuery.screenshot]);

  // Pure reversible scroll -> progress loop
  useEffect(() => {
    if (initialQuery.screenshot && initialQuery.hasP) {
      setPState(initialQuery.p);
      return;
    }

    let rafId = 0;
    const updateFromScroll = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const nextP = clamp01(-rect.top / maxScroll);
      setPState((prev) => (Math.abs(prev - nextP) < 0.0005 ? prev : nextP));
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(updateFromScroll);
    };

    if (initialQuery.hasP) {
      const track = trackRef.current;
      if (track) {
        const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
        window.scrollTo({ top: Math.round(initialQuery.p * maxScroll), behavior: "auto" });
      }
    }

    updateFromScroll();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [initialQuery.hasP, initialQuery.p, initialQuery.screenshot]);

  // Broadcast act & theme state cleanly to Navbar only on transitions
  useEffect(() => {
    const meta = resolveActMeta(pState);
    const showChrome = pState >= 0.02 || reduced;
    const key = `${meta.act}|${meta.theme}|${showChrome}`;
    if (key === lastDispatchedRef.current) return;
    lastDispatchedRef.current = key;
    window.dispatchEvent(
      new CustomEvent<AtelierStageStateDetail>("yy-atelier-state", {
        detail: {
          act: meta.act,
          theme: meta.theme,
          showChrome,
          progress: pState,
        },
      })
    );
  }, [pState, reduced]);

  // Deterministic QA readiness hook (#screenshot-ready once visible images + fonts load)
  useEffect(() => {
    if (!initialQuery.screenshot) return;
    let cancelled = false;
    document.body.removeAttribute("id");

    const waitReady = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => {});
      }
      const root = stageRef.current ?? document;
      const imgs = Array.from(root.querySelectorAll("img"));
      await Promise.all(
        imgs.map((img) => {
          const style = window.getComputedStyle(img);
          if (style.visibility === "hidden" || style.display === "none") {
            return Promise.resolve();
          }
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          return new Promise<void>((resolve) => {
            const done = () => resolve();
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
            window.setTimeout(done, 5000);
          });
        })
      );
      await new Promise<void>((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => r()))
      );
      if (!cancelled) {
        document.body.id = "screenshot-ready";
      }
    };

    waitReady();
    return () => {
      cancelled = true;
    };
  }, [initialQuery.screenshot, pState]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || initialQuery.screenshot || e.pointerType !== "mouse") return;
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    setPointerOffset({ x: nx, y: ny });
  };

  // --- Scene Visibility & Transition Math ---
  const p = pState;
  const px = reduced ? 0 : pointerOffset.x;
  const py = reduced ? 0 : pointerOffset.y;

  // Transition T1: Vertical torn kraft board sweeps Right -> Left (0.170 .. 0.225)
  const t1Active = p >= TRANSITION_WINDOWS.t1.start && p <= TRANSITION_WINDOWS.t1.end;
  const t1 = clamp01(
    (p - TRANSITION_WINDOWS.t1.start) /
      (TRANSITION_WINDOWS.t1.end - TRANSITION_WINDOWS.t1.start)
  );
  // Center vertical spine moves from +68% offscreen right to -68% offscreen left
  const t1X = lerp(68, -68, t1);
  // Reveal Act 2 strictly inside/behind the opaque center band of wipe-kraft-vertical
  const act2ClipLeftPct = clamp01(t1X / 100 + 0.5) * 100;

  // Transition T2: Horizontal matte black ruler sweeps Bottom -> Top (0.445 .. 0.500)
  const t2Active = p >= TRANSITION_WINDOWS.t2.start && p <= TRANSITION_WINDOWS.t2.end;
  const t2 = clamp01(
    (p - TRANSITION_WINDOWS.t2.start) /
      (TRANSITION_WINDOWS.t2.end - TRANSITION_WINDOWS.t2.start)
  );
  const t2Y = lerp(68, -68, t2);
  const act4ClipTopPct = clamp01(t2Y / 100 + 0.5) * 100;

  // Transition T3: Symmetrical parting cream folios close (0.700..0.723), hold closed (0.723..0.733), open (0.733..0.755)
  const t3Active = p >= TRANSITION_WINDOWS.t3.start && p <= TRANSITION_WINDOWS.t3.end;
  const t3Close = clamp01((p - TRANSITION_WINDOWS.t3.start) / 0.023);
  const t3Open = clamp01((p - 0.733) / 0.022);
  const t3LeftX =
    p <= 0.723 ? lerp(-58, 0, t3Close) : p < 0.733 ? 0 : lerp(0, -58, t3Open);
  const t3RightX =
    p <= 0.723 ? lerp(58, 0, t3Close) : p < 0.733 ? 0 : lerp(0, 58, t3Open);

  // Transition T4: Vermilion dashed cut-line vertical reveal (0.885 .. 0.915)
  const t4Active = p >= TRANSITION_WINDOWS.t4.start && p <= TRANSITION_WINDOWS.t4.end;
  const t4 = clamp01(
    (p - TRANSITION_WINDOWS.t4.start) /
      (TRANSITION_WINDOWS.t4.end - TRANSITION_WINDOWS.t4.start)
  );

  // Active Act Culling Flags (never keep more than ~4 active high-res textures)
  const showAct1 = p <= TRANSITION_WINDOWS.t1.end + 0.002;
  const showAct2 = p >= TRANSITION_WINDOWS.t1.start && p <= TRANSITION_WINDOWS.t2.end + 0.002;
  const showAct4 = p >= TRANSITION_WINDOWS.t2.start && p <= TRANSITION_WINDOWS.t3.swap + 0.002;
  const showAct5 = p >= TRANSITION_WINDOWS.t3.swap && p <= TRANSITION_WINDOWS.t4.end + 0.002;
  const showAct6 = p >= TRANSITION_WINDOWS.t4.start;

  // Act 1 within-scene parallax
  const act1P = clamp01(p / 0.17);
  const act1NearBlurPx = reduced ? 0 : lerp(0, 5, clamp01(act1P * 1.4));

  // Act 2 within-scene parallax + levitation curve per group
  const act2P = clamp01((p - 0.225) / (0.445 - 0.225));
  const act2CopyOpacity =
    p >= TRANSITION_WINDOWS.t1.start && p <= TRANSITION_WINDOWS.t1.end
      ? clamp01((t1 - 0.35) / 0.4)
      : 1;

  // Act 4 drafting reveal (completes cleanly around anchor p=0.60 while reversible upward)
  const act4DrawP = reduced
    ? 1
    : clamp01((p - 0.495) / 0.115);
  const act4CopyClip = reduced
    ? 0
    : lerp(100, 0, clamp01((p - 0.50) / 0.08));

  // Act 6 monumental YUAN YE drafting reveal (starts early inside t4 95 -> fills to 100% by 0.985)
  const finaleWordmarkP = reduced
    ? 1
    : clamp01((p - 0.902) / (0.985 - 0.902));

  return (
    <>
      {/* Mobile & Tablet Flow (<1024px) */}
      <AtelierMobileFlow onOpenCase={onOpenCase} />

      {/* Desktop Fixed 2.5D Multi-Plane Parallax Stage (>=1024px) */}
      <div
        id="atelier-track"
        ref={trackRef}
        onPointerMove={handlePointerMove}
        className="hidden lg:block relative w-full bg-[#0D0D0C]"
        style={{ height: initialQuery.screenshot ? "100dvh" : "720dvh" }}
      >
        <div
          id="atelier-stage"
          ref={stageRef}
          className="fixed inset-0 z-0 overflow-hidden bg-[#0D0D0C]"
        >
          {/* ================= ACT 1: OBSIDIAN ATELIER COVER ================= */}
          {showAct1 && (
            <section
              aria-label="封面总览"
              className="absolute inset-0 z-10 overflow-hidden bg-[#0D0D0C]"
            >
              <div className="atelier-cover-frame">
                {/* z-scene (far depth) */}
                <img
                  src={ATELIER_ASSETS.s1CoverBg}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    transform: reduced
                      ? "scale(1.02)"
                      : `translate3d(${(-px * 6).toFixed(1)}px, ${(-py * 4).toFixed(1)}px, 0) scale(${lerp(1.0, 1.07, act1P).toFixed(4)})`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="atelier-grid-dark-overlay"
                />

                {/* Monumental Z-Sandwiched Cover Title (z-index: 12 — bottom edge kissed by s1CoverMid while full YUAN YE stays 100% readable) */}
                <div
                  className="cover-title absolute left-[clamp(12.5rem,17vw,17.5rem)] bottom-[clamp(36dvh,39dvh,42dvh)] font-bold tracking-[-0.04em] leading-[0.88] text-[#EFEBE1] select-none whitespace-nowrap"
                  style={{
                    zIndex: 12,
                    fontSize: "clamp(4.1rem, min(9.4vw, 14.5dvh), 8.8rem)",
                    opacity: reduced ? 0.94 : lerp(0.94, 0.28, clamp01((act1P - 0.55) / 0.4)),
                    transform: reduced
                      ? "none"
                      : `translate3d(${(-px * 10).toFixed(1)}px, ${(act1P * -36 - py * 8).toFixed(1)}px, 0)`,
                  }}
                >
                  YUAN YE
                </div>

                {/* z-mid: Sculptural Black Portfolio Monolith tucked low-right so top edge overlaps lower 25% of YE */}
                <img
                  src={ATELIER_ASSETS.s1CoverMid}
                  alt="黑色阳极氧化铝作品集立体档案盒"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    zIndex: 16,
                    transform: reduced
                      ? "translate3d(68px, 198px, 0)"
                      : `translate3d(${(68 - px * 20).toFixed(1)}px, ${(lerp(200, 48, act1P) - py * 14).toFixed(1)}px, 0) scale(${lerp(0.98, 1.08, act1P).toFixed(4)})`,
                  }}
                />

                {/* z-near: Left Steel Set-Square tucked strictly to outer-left margin */}
                <img
                  src={ATELIER_ASSETS.s1CoverNear}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    zIndex: 20,
                    filter: act1NearBlurPx > 0.2 ? `blur(${act1NearBlurPx.toFixed(1)}px)` : "none",
                    transform: reduced
                      ? "translate3d(-72px, 42px, 0)"
                      : `translate3d(${(lerp(-72, -190, act1P) + px * 28).toFixed(1)}px, ${(lerp(42, 92, act1P) + py * 18).toFixed(1)}px, 0)`,
                  }}
                />
              </div>

              {/* Hero Copy Block in Calm Dark Upper-Left Clearing (clear on both 1366x768 and 1440x900) */}
              <div
                className="relative z-[24] pl-[clamp(3rem,6vw,6.2rem)] pt-[clamp(3.2rem,7.2dvh,5.4rem)] max-w-[600px]"
                style={{
                  opacity: reduced ? 1 : lerp(1, 0, clamp01((act1P - 0.55) / 0.4)),
                  transform: reduced ? "none" : `translate3d(0, ${(act1P * -28).toFixed(1)}px, 0)`,
                }}
              >
                <h1
                  className="font-bold leading-[1.16] tracking-[-0.025em] text-[#EFEBE1]"
                  style={{
                    fontSize: "clamp(1.75rem, min(2.9vw, 4.3dvh), 2.65rem)",
                  }}
                >
                  {PROFILE.headline}
                </h1>
                <p className="mt-3 text-[15px] leading-[1.65] text-[#DCD7CC] max-w-[500px]">
                  {PROFILE.subHeadline}
                </p>

                <div className="mt-5 flex items-center gap-4">
                  <button
                    type="button"
                    data-hero-explore="true"
                    onClick={() => scrollToProgress(ACT_STOPS.plinth.anchor)}
                    className="min-h-[44px] px-5 inline-flex items-center gap-2 bg-[#A6342B] text-[#EFEBE1] border border-[#A6342B] font-bold text-[15px] hover:bg-[#8C2A22] transition-colors cursor-pointer"
                  >
                    <span>探索馆藏展品</span>
                    <ArrowRight size={16} weight="bold" aria-hidden="true" />
                  </button>
                  <Link
                    to="/about"
                    className="min-h-[44px] px-4 inline-flex items-center border border-[#EFEBE1]/45 text-[#EFEBE1] font-bold text-[14px] hover:bg-[#EFEBE1] hover:text-[#141311] transition-colors"
                  >
                    能力总览与 PDF
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* ================= ACT 2: WARM COTTON EXHIBITION PLINTH ================= */}
          {showAct2 && (
            <section
              aria-label="三组馆藏展品"
              className="absolute inset-0 z-20 overflow-hidden bg-[#EAE4D7]"
              style={{
                clipPath: t1Active
                  ? `inset(0 0 0 ${act2ClipLeftPct.toFixed(2)}%)`
                  : "none",
              }}
            >
              <div className="atelier-cover-frame">
                <img
                  src={ATELIER_ASSETS.s2PlinthBg}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    transform: reduced
                      ? "scale(1.02)"
                      : `translate3d(${(lerp(14, -18, act2P) - px * 6).toFixed(1)}px, ${(-py * 4).toFixed(1)}px, 0) scale(1.03)`,
                  }}
                />
              </div>

              {/* Upper Calm Cotton Copy Block + Interactive Plinth Stage */}
              <div
                className="relative z-20 h-full max-w-[1320px] mx-auto px-8 lg:px-14 pt-[72px] pb-7 flex flex-col justify-between"
                style={{ opacity: act2CopyOpacity }}
              >
                <div className="max-w-[660px] pt-[clamp(0.4rem,1.4dvh,1.2rem)]">
                  <h2
                    className="font-bold leading-[1.18] tracking-[-0.02em] text-[#1C1B19]"
                    style={{
                      fontSize: "clamp(1.6rem, min(2.6vw, 4.0dvh), 2.35rem)",
                    }}
                  >
                    三组馆藏案例，从医院晨会到开源规范。
                  </h2>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#353430]">
                    随滚动依次抬升聚焦；点击任意展台实物或案例名称，进入专属暗房色温检视全貌。
                  </p>
                </div>

                {/* 3 Levitating Exhibition Pillars Over Limestone Plinth */}
                <div className="grid grid-cols-3 gap-6 lg:gap-10 items-end pb-[clamp(0.5rem,2dvh,1.5rem)]">
                  {PLINTH_GROUPS.map((group) => {
                    const dist = Math.abs(p - group.peakP);
                    const focusAmt = reduced ? 0.45 : clamp01(1 - dist / 0.085);
                    const isHov = hoveredGroup === group.pillar;
                    const liftAmt = Math.max(focusAmt, isHov ? 1 : 0);
                    // Base float 14px + active levitation up to 42px creates clear daylight shadow separation on plinth
                    const liftY = reduced ? -12 : -(14 + liftAmt * 28);

                    return (
                      <div
                        key={group.pillar}
                        data-plinth-group={group.pillar}
                        onMouseEnter={() => setHoveredGroup(group.pillar)}
                        onMouseLeave={() => setHoveredGroup(null)}
                        className="flex flex-col items-center"
                      >
                        {/* Floating RGBA Artifact + Clearly Separated Plinth Shadow */}
                        <div className="relative w-full h-[clamp(165px,25dvh,255px)] pb-[26px] flex items-end justify-center">
                          {/* Grounded Shadow on Limestone Plinth (shrinks & softens as artifact rises) */}
                          <div
                            aria-hidden="true"
                            className="absolute bottom-1 w-[56%] h-4 bg-[#1C1B19]/42 blur-[10px]"
                            style={{
                              borderRadius: "50%",
                              opacity: lerp(0.52, 0.24, liftAmt),
                              transform: `scale(${lerp(1.0, 0.74, liftAmt).toFixed(3)})`,
                            }}
                          />
                          <button
                            type="button"
                            data-plinth-trigger={group.pillar}
                            aria-label={`打开${group.title}暗房检视`}
                            onClick={() => onOpenCase(group.cases[0].id)}
                            className="relative z-10 h-full w-full flex items-end justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#A6342B]"
                            style={{
                              transform: `translate3d(0, ${liftY.toFixed(1)}px, 0)`,
                              transition: reduced
                                ? "none"
                                : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
                            }}
                          >
                            <img
                              src={group.artifactImage}
                              alt={group.artifactAlt}
                              className="max-h-full max-w-[82%] w-auto object-contain"
                            />
                          </button>
                        </div>

                        {/* Plinth Artifact Plate Label & Quick Case Triggers (High Contrast Solid Card Surface) */}
                        <div className="mt-3 w-full border border-[#1C1B19]/30 bg-[#F7F3EA]/96 px-3.5 py-2.5">
                          <div className="flex items-baseline justify-between gap-2 border-b border-[#1C1B19]/15 pb-1.5">
                            <span className="text-[15px] font-bold text-[#1C1B19]">
                              {group.title}
                            </span>
                            <span className="font-mono text-[13px] font-bold text-[#A6342B] tabular-nums">
                              {group.pillar}
                            </span>
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            {group.cases.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                data-open-case={item.id}
                                onClick={() => onOpenCase(item.id)}
                                className="min-h-[44px] px-2.5 border border-[#1C1B19]/25 bg-[#EFEBE1] text-[13px] font-bold text-[#1C1B19] hover:border-[#A6342B] hover:text-[#A6342B] transition-colors flex items-center justify-between gap-1 cursor-pointer tabular-nums"
                              >
                                <span className="truncate">{item.tabLabel}</span>
                                <ArrowRight size={13} weight="bold" aria-hidden="true" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* ================= ACT 4: OBSIDIAN ATELIER METHOD ================= */}
          {showAct4 && (
            <section
              aria-label="设计方法与规则约束"
              className="absolute inset-0 z-30 overflow-hidden bg-[#0D0D0C]"
              style={{
                clipPath: t2Active
                  ? `inset(${act4ClipTopPct.toFixed(2)}% 0 0 0)`
                  : "none",
              }}
            >
              <div className="atelier-cover-frame">
                <img
                  src={ATELIER_ASSETS.s4AtelierBg}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    transform: reduced
                      ? "scale(1.02)"
                      : `translate3d(${(-px * 5).toFixed(1)}px, ${(-py * 5).toFixed(1)}px, 0) scale(1.04)`,
                  }}
                />
                <div aria-hidden="true" className="atelier-grid-dark-overlay" />
                <img
                  src={ATELIER_ASSETS.s4AtelierNear}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    zIndex: 25,
                    transform: reduced
                      ? "translate3d(48px, 0, 0)"
                      : `translate3d(${(lerp(96, 48, act4DrawP) + px * 22).toFixed(1)}px, ${(py * 18).toFixed(1)}px, 0)`,
                  }}
                />
              </div>

              <div className="relative z-20 h-full max-w-[1320px] mx-auto px-8 lg:px-14 pt-[72px] pb-8 grid grid-cols-12 gap-8 items-center">
                {/* Left Blueprint SVG Progressive Drafting Canvas */}
                <div className="col-span-6 border border-[#EFEBE1]/20 bg-[#121110]/95 p-4 lg:p-5">
                  <DraftingBlueprintSvg progress={act4DrawP} />
                </div>

                {/* Right Method Copy in Uniform Calm Obsidian Pocket */}
                <div className="col-span-6 pl-2 lg:pl-5 max-w-[440px]">
                  <h2
                    className="font-bold leading-[1.2] tracking-[-0.02em] text-[#EFEBE1] py-1"
                    style={{
                      fontSize: "clamp(1.65rem, min(2.6vw, 4.1dvh), 2.4rem)",
                      clipPath: `inset(0 ${act4CopyClip.toFixed(1)}% 0 0)`,
                    }}
                  >
                    {PROFILE.thesis}
                  </h2>
                  <p className="mt-3 py-1 text-[15px] leading-[1.7] text-[#F0ECE3]">
                    {PROFILE.aiLoop}。用量化阈值挡住视觉漂移，让交互方案经过真实验证。
                  </p>

                  <div className="mt-5 border-t border-[#EFEBE1]/25">
                    {ATELIER_METHOD_STEPS.map((step) => (
                      <div
                        key={step.code}
                        className="py-3.5 border-b border-[#EFEBE1]/18 flex items-start gap-4"
                      >
                        <span className="font-mono text-[13px] font-bold text-[#E05246] tabular-nums pt-0.5">
                          {step.code}
                        </span>
                        <div>
                          <div className="text-[15px] font-bold text-[#EFEBE1]">
                            {step.title}
                          </div>
                          <p className="mt-0.5 py-0.5 text-[15px] leading-[1.68] text-[#F0ECE3]">
                            {step.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <Link
                      to="/about"
                      className="min-h-[44px] px-4 inline-flex items-center gap-2 border border-[#EFEBE1]/50 text-[#EFEBE1] font-bold text-[14px] hover:bg-[#EFEBE1] hover:text-[#141311] transition-colors"
                    >
                      <span>查看完整能力与边界总表</span>
                      <ArrowRight size={15} weight="bold" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ================= ACT 5: COTTON SPECIMEN INDEX ================= */}
          {showAct5 && (
            <section
              aria-label="实证交付标本"
              className="absolute inset-0 z-30 overflow-hidden bg-[#EAE4D7]"
            >
              <div className="atelier-cover-frame">
                <img
                  src={ATELIER_ASSETS.s5SpecimensBg}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    transform: reduced
                      ? "scale(1.02)"
                      : `translate3d(${(-px * 4).toFixed(1)}px, ${(-py * 4).toFixed(1)}px, 0) scale(1.03)`,
                  }}
                />
                <div aria-hidden="true" className="atelier-grid-light-overlay" />
              </div>

              <div className="relative z-20 h-full pt-[56px] flex flex-col justify-between">
                {/* Top Swiss Ruler Frame */}
                <div className="h-3 atelier-ruler-border shrink-0" aria-hidden="true" />

                <div className="max-w-[1320px] w-full mx-auto px-8 lg:px-14 pt-4 pb-8 flex-1 flex flex-col justify-evenly">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="max-w-[640px] bg-[#EAE4D7]/88 px-3 py-2">
                      <h2
                        className="font-bold leading-[1.2] tracking-[-0.02em] text-[#1C1B19] py-1"
                        style={{
                          fontSize: "clamp(1.65rem, min(2.6vw, 4.1dvh), 2.35rem)",
                        }}
                      >
                        五项真实交付，皆可运行与核验。
                      </h2>
                      <p className="mt-1.5 py-1 text-[15px] leading-[1.68] text-[#2C2B28]">
                        点击任意实拍交付标本，在暗房视口中核对痛点拆解与真实边界。
                      </p>
                    </div>
                    <div className="font-mono text-[13px] font-bold text-[#353430] tabular-nums">
                      VERIFIED ARTIFACTS · 2025 — 2026
                    </div>
                  </div>

                  {/* 3 Open Specimen Columns (Unboxed RGBA Photography + Clean Swiss Readouts) */}
                  <div className="grid grid-cols-3 gap-8 lg:gap-12 items-start">
                    {SPECIMEN_ITEMS.map((spec) => (
                      <button
                        key={spec.caseId}
                        type="button"
                        data-specimen-case={spec.caseId}
                        onClick={() => onOpenCase(spec.caseId)}
                        className="group text-left flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-[#A6342B]"
                      >
                        <div className="w-full h-[clamp(155px,24dvh,230px)] flex items-center justify-center">
                          <img
                            src={spec.image}
                            alt={spec.imageAlt}
                            className="max-h-full max-w-[86%] w-auto object-contain group-hover:-translate-y-2 transition-transform duration-300"
                            style={{
                              filter:
                                "drop-shadow(0 16px 24px rgba(28, 25, 22, 0.16))",
                            }}
                          />
                        </div>
                        <div className="mt-3 pt-3 border-t border-[#1C1B19]/30 w-full">
                          <div className="flex items-baseline justify-between gap-2 font-mono text-[13px] font-bold tabular-nums">
                            <span className="text-[#A6342B]">{spec.code}</span>
                            <span className="text-[#353430]">{spec.metric}</span>
                          </div>
                          <div className="mt-1.5 text-[18px] font-bold text-[#1C1B19] group-hover:text-[#A6342B] transition-colors">
                            {spec.title}
                          </div>
                          <p className="mt-1 text-[14px] leading-[1.52] text-[#353430]">
                            {spec.sublabel}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bottom Swiss Ruler + Vermilion Dashed Seam Hint */}
                <div
                  className="h-3 atelier-ruler-border border-b border-dashed border-[#A6342B] shrink-0"
                  aria-hidden="true"
                />
              </div>
            </section>
          )}

          {/* ================= ACT 6: OBSIDIAN COLOPHON & WORDMARK FINALE ================= */}
          {showAct6 && (
            <section
              aria-label="档案索引与资料下载"
              className="absolute inset-0 z-40 overflow-hidden bg-[#0D0D0C] atelier-grid-dark text-[#EFEBE1] border-t-[3px] border-dashed border-[#E05246]"
              style={{
                clipPath: t4Active
                  ? `inset(${((1 - t4) * 100).toFixed(2)}% 0 0 0)`
                  : "none",
              }}
            >
              <div className="h-full max-w-[1320px] mx-auto px-8 lg:px-14 pt-[68px] pb-4 flex flex-col justify-between gap-[min(1.5vw,1.8dvh)]">
                {/* Top Status Row */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEBE1]/20 pb-3">
                  <h2
                    className="font-bold text-[#EFEBE1] tracking-[-0.02em]"
                    style={{
                      fontSize: "clamp(1.35rem, min(2vw, 3dvh), 1.85rem)",
                    }}
                  >
                    全部作品文档与开源源码皆可直接下载与复查。
                  </h2>
                  <div className="text-[14px] text-[#DCD7CC] tabular-nums">
                    {PROFILE.education}（{PROFILE.graduation}）· {PROFILE.cities}
                  </div>
                </div>

                {/* Center Editorial Rows (1px Hairlines) */}
                <div className="border-t border-[#EFEBE1]/25">
                  {DOWNLOAD_ASSETS.map((doc, idx) => (
                    <a
                      key={doc.id}
                      href={doc.href}
                      download={doc.filename}
                      className="min-h-[48px] py-2.5 border-b border-[#EFEBE1]/15 flex items-center justify-between gap-4 hover:bg-[#EFEBE1]/[0.04] px-2 transition-colors"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="font-mono text-[13px] font-bold text-[#E05246] shrink-0 tabular-nums">
                          PDF · 0{idx + 1}
                        </span>
                        <span className="text-[16px] font-bold text-[#EFEBE1] truncate">
                          {doc.title}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-2 text-[13px] font-mono text-[#DCD7CC] shrink-0 tabular-nums">
                        <span>{doc.pages} · {doc.size}</span>
                        <DownloadSimple size={15} weight="bold" aria-hidden="true" />
                      </span>
                    </a>
                  ))}

                  <Link
                    to="/about"
                    className="min-h-[48px] py-2.5 border-b border-[#EFEBE1]/25 flex items-center justify-between gap-4 hover:bg-[#EFEBE1]/[0.04] px-2 transition-colors"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="font-mono text-[13px] font-bold text-[#E05246] shrink-0 tabular-nums">
                        INDEX · 03
                      </span>
                      <span className="text-[16px] font-bold text-[#EFEBE1] truncate">
                        个人能力闭环、5 项成果边界总表与统计核验
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#EFEBE1] shrink-0">
                      <span>进入总表</span>
                      <ArrowRight size={15} weight="bold" aria-hidden="true" />
                    </span>
                  </Link>
                </div>

                {/* Compact Links + Email Copy Row */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    {EXTERNAL_LINKS.slice(0, 4).map((item) => (
                      <a
                        key={item.url}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center gap-1 text-[13px] font-bold text-[#DCD7CC] hover:text-[#EFEBE1] transition-colors tabular-nums"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                  <div className="dark-surface">
                    <EmailCopyButton compact />
                  </div>
                </div>

                {/* Monumental Scroll-Drawn YUAN YE Wordmark + Single-Line Colophon */}
                <div className="mt-auto">
                  <FinaleWordmarkSvg
                    progress={finaleWordmarkP}
                    className="max-h-[clamp(86px,15dvh,156px)]"
                  />
                  <div className="mt-2 pt-2 border-t border-[#EFEBE1]/15 flex items-center justify-between text-[13px] font-mono text-[#B8B2A6] tabular-nums">
                    <span>YUAN YE · PORTFOLIO 2026</span>
                    <span>SUTD M.S. HCD · {PROFILE.cities}</span>
                    <span>GITHUB.COM/YMATAZ</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ================= PHYSICAL TRANSITION WIPES (STRICT ONE-WAY / SYMMETRIC) ================= */}
          {t1Active && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-[35]"
              style={{
                transform: `translate3d(${t1X.toFixed(2)}%, 0, 0)`,
              }}
            >
              <img
                src={ATELIER_ASSETS.wipeKraftVertical}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {t2Active && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-[36]"
              style={{
                transform: `translate3d(0, ${t2Y.toFixed(2)}%, 0)`,
              }}
            >
              <img
                src={ATELIER_ASSETS.wipeRulerHorizontal}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {t3Active && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-[37]">
              <img
                src={ATELIER_ASSETS.wipeFoliosLeft}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  transform: `translate3d(${t3LeftX.toFixed(2)}%, 0, 0)`,
                }}
              />
              <img
                src={ATELIER_ASSETS.wipeFoliosRight}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  transform: `translate3d(${t3RightX.toFixed(2)}%, 0, 0)`,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
