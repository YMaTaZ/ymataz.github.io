import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  DownloadSimple,
  FolderOpen,
} from "@phosphor-icons/react";
import { ARCHIVE_ASSETS } from "../../data/worlds";
import {
  CAPABILITIES,
  DOWNLOAD_ASSETS,
  PROFILE,
  PROOF_METRICS,
} from "../../data/profile";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { EmailCopyButton } from "../EmailCopyButton";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type DossierStep = 0 | 1 | 2;

interface DossierOpeningStageProps {
  onEnterHall: () => void;
}

const STEPS_RAIL = [
  { id: 0 as const, code: "01", label: "封袋档案" },
  { id: 1 as const, code: "02", label: "卷首主张" },
  { id: 2 as const, code: "03", label: "实证能力" },
];

/**
 * Scene 1: Parfait Builder-calibrated Photographic Studio Tabletop Stage.
 * Real vertical brown kraft string-tie archival envelope + physically attached vertical-Gaussian-blurred B&W portrait
 * + chained 4s opening video at 2x speed + real cotton paper sheets (1 <-> 2 shuffle).
 */
export function DossierOpeningStage({ onEnterHall }: DossierOpeningStageProps) {
  const outerRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const sheetStackRef = useRef<HTMLDivElement>(null);
  const sheet1Ref = useRef<HTMLElement>(null);
  const sheet2Ref = useRef<HTMLElement>(null);
  const dockedAttachmentRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const programmaticScrollRef = useRef(false);
  const prevStepRef = useRef<DossierStep>(0);
  const portraitRevealedRef = useRef(false);
  const sheetsRevealedRef = useRef(false);
  const videoStartTimerRef = useRef<number | null>(null);
  const videoFallbackTimerRef = useRef<number | null>(null);
  const emergingTimerRef = useRef<number | null>(null);
  const videoTimerRef = useRef<number | null>(null);
  const videoTimeoutRef = useRef<number | null>(null);

  const { scrollTo, isReducedMotion } = useSmoothScroll();

  const [step, setStep] = useState<DossierStep>(() => {
    if (typeof window === "undefined") return 0;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const narrow = window.innerWidth < 768;
    return reduced || narrow ? 1 : 0;
  });
  const [sheetsVisible, setSheetsVisible] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const narrow = window.innerWidth < 768;
    return Boolean(reduced || narrow);
  });
  const [dockedPortraitVisible, setDockedPortraitVisible] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const narrow = window.innerWidth < 768;
    return Boolean(reduced || narrow);
  });
  const [isEmerging, setIsEmerging] = useState(false);
  const [chromeYielding, setChromeYielding] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoVisible, setVideoVisible] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [closedImgFailed, setClosedImgFailed] = useState(false);
  const [openImgFailed, setOpenImgFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [sheet1ImgFailed, setSheet1ImgFailed] = useState(false);
  const [sheet2ImgFailed, setSheet2ImgFailed] = useState(false);

  const portfolioPdf = DOWNLOAD_ASSETS[0];

  const clearVideoTimers = useCallback(() => {
    if (videoStartTimerRef.current !== null) {
      window.clearTimeout(videoStartTimerRef.current);
      videoStartTimerRef.current = null;
    }
    if (videoFallbackTimerRef.current !== null) {
      window.clearTimeout(videoFallbackTimerRef.current);
      videoFallbackTimerRef.current = null;
    }
    if (emergingTimerRef.current !== null) {
      window.clearTimeout(emergingTimerRef.current);
      emergingTimerRef.current = null;
    }
    if (videoTimerRef.current !== null) {
      window.clearTimeout(videoTimerRef.current);
      videoTimerRef.current = null;
    }
    if (videoTimeoutRef.current !== null) {
      window.clearTimeout(videoTimeoutRef.current);
      videoTimeoutRef.current = null;
    }
    const tweenTargets = [
      sheet1Ref.current,
      sheet2Ref.current,
      dockedAttachmentRef.current,
    ].filter(Boolean);
    if (tweenTargets.length > 0) {
      gsap.killTweensOf(tweenTargets);
    }
  }, []);

  const triggerSheetsReveal = useCallback(() => {
    if (sheetsRevealedRef.current) return;
    sheetsRevealedRef.current = true;
    const animatePortrait = !portraitRevealedRef.current;
    portraitRevealedRef.current = true;

    setDockedPortraitVisible(true);
    setChromeYielding(false);
    setSheetsVisible(true);
    setIsEmerging(true);

    if (emergingTimerRef.current !== null) {
      window.clearTimeout(emergingTimerRef.current);
    }
    emergingTimerRef.current = window.setTimeout(() => {
      setIsEmerging(false);
      emergingTimerRef.current = null;
    }, 850);

    window.requestAnimationFrame(() => {
      if (sheet1Ref.current) {
        gsap.fromTo(
          sheet1Ref.current,
          { x: -115, y: -44, rotation: -3.2, scale: 0.92, opacity: 0 },
          {
            x: 0,
            y: 0,
            rotation: -0.65,
            scale: 1,
            opacity: 1,
            duration: 0.58,
            ease: "power3.out",
            clearProps: "transform,opacity",
            onComplete: () => {
              if (sheet1Ref.current) {
                gsap.set(sheet1Ref.current, { clearProps: "all" });
              }
            },
          }
        );
      }
      if (sheet2Ref.current) {
        gsap.fromTo(
          sheet2Ref.current,
          { x: -125, y: -48, rotation: -2.0, scale: 0.91, opacity: 0 },
          {
            x: 0,
            y: 0,
            rotation: 1.85,
            scale: 1,
            opacity: 1,
            duration: 0.6,
            delay: 0.07,
            ease: "power3.out",
            clearProps: "transform,opacity",
            onComplete: () => {
              if (sheet2Ref.current) {
                gsap.set(sheet2Ref.current, { clearProps: "all" });
              }
              setIsEmerging(false);
            },
          }
        );
      }
      if (animatePortrait && dockedAttachmentRef.current) {
        gsap.fromTo(
          dockedAttachmentRef.current,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
      }
    });
  }, []);

  useEffect(() => clearVideoTimers, [clearVideoTimers]);

  // Keep reduced motion / mobile in an accessible non-pinned open state
  useEffect(() => {
    if (isReducedMotion) {
      portraitRevealedRef.current = true;
      sheetsRevealedRef.current = true;
      setStep((prev) => (prev === 0 ? 1 : prev));
      setSheetsVisible(true);
      setDockedPortraitVisible(true);
      setIsEmerging(false);
      setVideoPlaying(false);
      setVideoVisible(false);
      setChromeYielding(false);
    }
  }, [isReducedMotion]);

  // Trigger Parfait-style UI-yields-to-subject choreography & 2x chained opening clip when step flips 0 -> >=1
  useEffect(() => {
    const prev = prevStepRef.current;
    prevStepRef.current = step;

    if (step === 0) {
      clearVideoTimers();
      portraitRevealedRef.current = false;
      sheetsRevealedRef.current = false;
      setSheetsVisible(false);
      setDockedPortraitVisible(false);
      setVideoPlaying(false);
      setVideoVisible(false);
      setIsEmerging(false);
      setChromeYielding(false);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
      return;
    }

    // Transitioning from closed (0) -> open (1 or 2)
    if (prev === 0) {
      const reduced =
        isReducedMotion ||
        (typeof window !== "undefined" &&
          (window.innerWidth < 768 ||
            window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));

      if (reduced) {
        portraitRevealedRef.current = true;
        sheetsRevealedRef.current = true;
        setChromeYielding(false);
        setVideoPlaying(false);
        setVideoVisible(false);
        setDockedPortraitVisible(true);
        setSheetsVisible(true);
        setIsEmerging(false);
        return;
      }

      clearVideoTimers();
      portraitRevealedRef.current = false;
      sheetsRevealedRef.current = false;
      setDockedPortraitVisible(false);
      setSheetsVisible(false);
      setIsEmerging(false);
      setVideoVisible(false);
      setChromeYielding(true);

      const vid = videoRef.current;
      if (vid && !videoFailed) {
        setVideoPlaying(true);

        videoStartTimerRef.current = window.setTimeout(() => {
          try {
            vid.currentTime = 0;
            vid.playbackRate = 2.0;
            setVideoVisible(true);
            const playPromise = vid.play();
            if (playPromise && typeof playPromise.catch === "function") {
              playPromise.catch(() => {
                setVideoPlaying(false);
                setVideoVisible(false);
                triggerSheetsReveal();
              });
            }
          } catch {
            setVideoPlaying(false);
            setVideoVisible(false);
            triggerSheetsReveal();
          }
        }, 120);

        // Resilience fallback if slow connection delays timeupdate/ended
        videoFallbackTimerRef.current = window.setTimeout(() => {
          if (!sheetsRevealedRef.current) {
            setVideoPlaying(false);
            setVideoVisible(false);
            triggerSheetsReveal();
          }
        }, 2800);
      } else {
        setVideoPlaying(false);
        setVideoVisible(false);
        triggerSheetsReveal();
      }
    } else if (sheetsRevealedRef.current) {
      setDockedPortraitVisible(true);
      setSheetsVisible(true);
    }
  }, [step, isReducedMotion, videoFailed, clearVideoTimers, triggerSheetsReveal]);

  const scrollToStepProgress = useCallback(
    (targetStep: DossierStep) => {
      const st = stRef.current;
      if (!st) return;
      const fraction = targetStep === 0 ? 0 : targetStep === 1 ? 0.3 : 0.78;
      const targetY = Math.round(st.start + (st.end - st.start) * fraction);
      programmaticScrollRef.current = true;
      scrollTo(targetY, {
        duration: 0.55,
        onComplete: () => {
          window.setTimeout(() => {
            programmaticScrollRef.current = false;
          }, 80);
        },
      });
      window.setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 750);
    },
    [scrollTo]
  );

  const handleOpenDossier = useCallback(() => {
    setStep(1);
    if (isReducedMotion || (typeof window !== "undefined" && window.innerWidth < 768)) {
      setSheetsVisible(true);
      const sheet1 = document.getElementById("dossier-sheet-1");
      sheet1?.scrollIntoView({ behavior: "auto", block: "nearest" });
      return;
    }
    scrollToStepProgress(1);
  }, [isReducedMotion, scrollToStepProgress]);

  const handleNextSheet = useCallback(() => {
    setStep(2);
    setSheetsVisible(true);
    if (!isReducedMotion && typeof window !== "undefined" && window.innerWidth >= 768) {
      scrollToStepProgress(2);
    }
  }, [isReducedMotion, scrollToStepProgress]);

  const handlePrevSheet = useCallback(() => {
    setStep(1);
    setSheetsVisible(true);
    if (!isReducedMotion && typeof window !== "undefined" && window.innerWidth >= 768) {
      scrollToStepProgress(1);
    }
  }, [isReducedMotion, scrollToStepProgress]);

  const handleResetClosed = useCallback(() => {
    setStep(0);
    if (!isReducedMotion && typeof window !== "undefined" && window.innerWidth >= 768) {
      scrollToStepProgress(0);
    }
  }, [isReducedMotion, scrollToStepProgress]);

  useGSAP(
    () => {
      const outer = outerRef.current;
      const pin = pinRef.current;
      if (!outer || !pin) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const st = ScrollTrigger.create({
            trigger: outer,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 1.45)}`,
            pin,
            scrub: 0.25,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (programmaticScrollRef.current) return;
              const p = self.progress;
              if (p < 0.12) {
                setStep(0);
              } else if (p < 0.54) {
                setStep(1);
              } else {
                setStep(2);
              }
            },
          });

          stRef.current = st;

          return () => {
            st.kill();
            if (stRef.current === st) stRef.current = null;
          };
        }
      );

      mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
        stRef.current = null;
        setStep((prev) => (prev === 0 ? 1 : prev));
        setSheetsVisible(true);
      });
    },
    { scope: outerRef }
  );

  const isOpen = step >= 1;
  const activeSheet = step === 2 ? 2 : 1;

  return (
    <section
      id="dossier"
      ref={outerRef}
      aria-label="档案展开序幕：袁烨交互设计档案"
      className="relative w-full bg-paper border-b border-rule overflow-x-clip"
    >
      <div
        ref={pinRef}
        className="relative w-full min-h-[100dvh] pt-14 flex flex-col justify-center overflow-x-clip bg-paper"
      >
        {/* Seamless 16:9 Studio Tabletop Camera Frame (Edge-Matched #EFEBE1) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center bg-[#EFEBE1]"
        >
          {/* Fixed-aspect wrapper locks overlaid portrait pins to exact photographic kraft envelope pixels */}
          <div className="relative min-w-full min-h-full aspect-video shrink-0">
            {/* Base Closed Studio Frame */}
            {!closedImgFailed ? (
              <img
                src={ARCHIVE_ASSETS.dossierClosedStage}
                alt=""
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                onError={() => setClosedImgFailed(true)}
                className={`absolute inset-0 w-full h-full object-cover z-[1] transition-opacity duration-200 ${
                  !isOpen || (!videoVisible && !sheetsVisible)
                    ? "opacity-100"
                    : "opacity-0"
                }`}
              />
            ) : (
              <img
                src={ARCHIVE_ASSETS.deskSurface}
                alt=""
                className="absolute inset-0 w-full h-full object-cover z-[1] opacity-85"
              />
            )}

            {/* Settled Open Studio Frame (Left Kraft Envelope Opened + Clear Desk Right) */}
            {!openImgFailed && (
              <img
                src={ARCHIVE_ASSETS.dossierOpenStage}
                alt=""
                loading="eager"
                decoding="async"
                onError={() => setOpenImgFailed(true)}
                className={`absolute inset-0 w-full h-full object-cover z-[2] transition-none ${
                  isOpen && (videoVisible || !videoPlaying)
                    ? "opacity-100"
                    : "opacity-0"
                }`}
              />
            )}

            {/* Chained 4s Opening Motion Clip (2.0x speed, zero 404 fallback on error) */}
            {!isReducedMotion && !videoFailed && (
              <video
                ref={videoRef}
                src={ARCHIVE_ASSETS.dossierOpenVideo}
                muted
                playsInline
                preload="auto"
                onTimeUpdate={(e) => {
                  const vid = e.currentTarget;
                  if (!videoPlaying) return;
                  if (vid.currentTime >= 1.75 && !portraitRevealedRef.current) {
                    portraitRevealedRef.current = true;
                    setDockedPortraitVisible(true);
                  }
                  if (vid.currentTime >= 3.15 && !sheetsRevealedRef.current) {
                    triggerSheetsReveal();
                  }
                }}
                onEnded={() => {
                  if (videoFallbackTimerRef.current !== null) {
                    window.clearTimeout(videoFallbackTimerRef.current);
                    videoFallbackTimerRef.current = null;
                  }
                  triggerSheetsReveal();
                  setVideoPlaying(false);
                  setVideoVisible(false);
                }}
                onError={() => {
                  setVideoFailed(true);
                  setVideoPlaying(false);
                  setVideoVisible(false);
                  if (step >= 1) {
                    triggerSheetsReveal();
                  }
                }}
                className={`hidden md:block absolute inset-0 w-full h-full object-cover transition-none ${
                  videoVisible
                    ? "opacity-100 z-[3]"
                    : "opacity-0 z-[0] pointer-events-none"
                }`}
              />
            )}

            {/* Behind-Dossier Display Typography (Parfait-style silhouette z-depth in Closed state) */}
            <div
              className={`hidden md:flex absolute inset-x-[6%] top-[34%] items-center justify-between transition-opacity duration-150 select-none ${
                !isOpen && !chromeYielding ? "opacity-100" : "opacity-0"
              }`}
            >
              <span className="text-[clamp(3rem,6.5vw,5.75rem)] font-bold leading-none tracking-[-0.055em] text-[#21201E]/14">
                YUAN YE
              </span>
              <span className="text-[clamp(3.25rem,7vw,6.25rem)] font-bold leading-none tracking-[-0.06em] text-[#21201E]/14 tabular-nums">
                26
              </span>
            </div>

            {/* Physically Attached Vertical-Gaussian-Blur B&W Portrait on Centered Closed Envelope */}
            <div
              className={`absolute left-[48.5%] top-[59%] -translate-x-1/2 -translate-y-1/2 -rotate-[10deg] w-[108px] sm:w-[126px] md:w-[138px] transition-opacity duration-150 ${
                !isOpen && !chromeYielding ? "opacity-100 z-[5]" : "opacity-0 z-[1]"
              }`}
            >
              {/* Washi masking tape strip holding portrait print to kraft paper */}
              <div
                aria-hidden="true"
                className="mx-auto -mb-2 w-14 h-4 bg-[#EFEBE1]/80 border border-[#C3BEB2]/75 -rotate-2 relative z-10"
              />
              {/* Silver metal corner paperclip indicator */}
              <div
                aria-hidden="true"
                className="absolute -top-1 right-2.5 w-2.5 h-6 border-[1.5px] border-[#57544D]/70 z-20"
              />
              <div
                className="bg-[#F8F5EE] p-1.5 border border-[#C3BEB2]"
                style={{
                  boxShadow:
                    "0 8px 18px -6px rgba(20, 19, 17, 0.28), 0 1px 3px rgba(20, 19, 17, 0.16)",
                }}
              >
                {!portraitFailed ? (
                  <img
                    src={ARCHIVE_ASSETS.dossierPortrait}
                    alt="袁烨纵向高斯模糊黑白档案肖像"
                    fetchPriority="high"
                    loading="eager"
                    decoding="sync"
                    onError={() => setPortraitFailed(true)}
                    className="w-full aspect-[4/5] object-cover grayscale contrast-105 block"
                  />
                ) : (
                  <div className="w-full aspect-[4/5] bg-stage-dark text-paper flex flex-col items-center justify-center p-2 text-center">
                    <span className="text-[18px] font-bold tabular-nums">
                      YY / 26
                    </span>
                  </div>
                )}
              </div>
              {/* Subtle debossed vermilion archival mark below photo */}
              <div className="mt-2 inline-block border border-[#A6342B]/80 bg-[#EFEBE1]/55 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#A6342B] rotate-[2deg] tabular-nums">
                YY-2026 · HCD
              </div>
            </div>

            {/* Physically Repositioned Portrait on Left Docked Opened Kraft Envelope */}
            <div
              ref={dockedAttachmentRef}
              className={`hidden lg:block absolute left-[31.8%] top-[66%] -translate-x-1/2 -translate-y-1/2 -rotate-[12deg] w-[98px] xl:w-[108px] transition-opacity duration-300 ${
                isOpen && dockedPortraitVisible
                  ? "opacity-100 z-[5]"
                  : "opacity-0 z-[1]"
              }`}
            >
              <div
                aria-hidden="true"
                className="mx-auto -mb-2 w-12 h-3.5 bg-[#EFEBE1]/80 border border-[#C3BEB2]/75 -rotate-2 relative z-10"
              />
              <div
                aria-hidden="true"
                className="absolute -top-0.5 right-2 w-2 h-5 border-[1.5px] border-[#57544D]/70 z-20"
              />
              <div
                className="bg-[#F8F5EE] p-1 border border-[#C3BEB2]"
                style={{
                  boxShadow: "0 6px 14px -4px rgba(20, 19, 17, 0.28)",
                }}
              >
                {!portraitFailed && (
                  <img
                    src={ARCHIVE_ASSETS.dossierPortrait}
                    alt="袁烨纵向高斯模糊黑白档案肖像"
                    loading="eager"
                    decoding="async"
                    className="w-full aspect-[4/5] object-cover grayscale contrast-105 block"
                  />
                )}
              </div>
              <div className="mt-1.5 inline-block border border-[#A6342B]/80 bg-[#EFEBE1]/65 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#A6342B] rotate-[1.5deg] tabular-nums">
                YY-2026
              </div>
            </div>
          </div>

          {/* Subtle Radial Edge Vignette for Text Contrast on Desk Margins */}
          <div
            className="absolute inset-0"
            style={{
              background: isOpen
                ? "linear-gradient(90deg, rgba(239,235,225,0.06) 0%, rgba(239,235,225,0.08) 28%, rgba(239,235,225,0.34) 48%, rgba(239,235,225,0.52) 100%)"
                : "radial-gradient(circle at 50% 48%, rgba(239,235,225,0) 28%, rgba(239,235,225,0.28) 78%, rgba(230,225,213,0.55) 100%)",
            }}
          />
        </div>

        {/* Interactive Overlay Stage */}
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-4 sm:py-6 flex-1 flex flex-col justify-center">
          {/* Parfait-Style Left Step Tick Track + Right 1px Hairline Callouts (Closed Desktop State) */}
          {!sheetsVisible && (
            <div
              className={`relative w-full min-h-[calc(100dvh-104px)] flex flex-col justify-between transition-opacity duration-150 ${
                isOpen || chromeYielding
                  ? "opacity-0 pointer-events-none"
                  : "opacity-100"
              }`}
            >
              {/* Top Minimal Editorial Line */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-title/15 pb-2.5 text-[13px] font-bold tabular-nums text-ink-title">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2 h-2 bg-accent inline-block" aria-hidden="true" />
                  <span>ARCHIVAL DOSSIER · 00</span>
                </span>
                <span className="font-mono text-ink-sub">
                  {PROFILE.name} · {PROFILE.education} · {PROFILE.year}
                </span>
              </div>

              {/* Middle Left Step Track + Right 1px Leader-Line Callouts Flanking the Physical Kraft Envelope */}
              <div className="my-auto grid grid-cols-12 items-center pointer-events-none py-6">
                {/* Left 3-Step Vertical Indicator */}
                <div className="hidden md:flex col-span-3 flex-col gap-3 pointer-events-auto">
                  {STEPS_RAIL.map((s) => {
                    const active = s.id === step;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          if (s.id === 0) handleResetClosed();
                          else if (s.id === 1) handleOpenDossier();
                          else handleNextSheet();
                        }}
                        className="group flex items-center gap-2.5 text-left cursor-pointer w-fit py-1"
                      >
                        <span
                          className={`w-2 h-2 border transition-colors ${
                            active
                              ? "bg-accent border-accent"
                              : "bg-transparent border-ink-title/40 group-hover:border-ink-title"
                          }`}
                        />
                        <span
                          className={`font-mono text-[12px] tabular-nums ${
                            active
                              ? "font-bold text-ink-title"
                              : "text-ink-muted group-hover:text-ink-title"
                          }`}
                        >
                          {s.code} · {s.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="col-span-12 md:col-span-6" />

                {/* Right 1px Hairline Leader-Line Callouts */}
                <div className="hidden lg:flex col-span-3 flex-col gap-7 pl-2">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-2 w-7 h-[1px] bg-ink-title/45 shrink-0" />
                    <div>
                      <div className="font-mono text-[12px] font-bold text-accent tabular-nums">
                        • FILE · YY-2026
                      </div>
                      <div className="mt-0.5 text-[14px] font-bold text-ink-title">
                        {PROFILE.name} · {PROFILE.role}
                      </div>
                      <div className="text-[13px] text-ink-body">
                        {PROFILE.subRole}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="mt-2 w-7 h-[1px] bg-ink-title/45 shrink-0" />
                    <div>
                      <div className="font-mono text-[12px] font-bold text-ink-muted tabular-nums">
                        • SCOPE &amp; ARCHIVE
                      </div>
                      <div className="mt-0.5 text-[14px] font-bold text-ink-title tabular-nums">
                        5 项设计案例 + 2 份 PDF 归档
                      </div>
                      <div className="text-[13px] text-ink-body">
                        {PROFILE.cities}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Minimal Action Footer Over Desk */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-title/15 pt-3">
                <div className="text-[13px] font-bold text-ink-sub tabular-nums">
                  实拍牛皮纸档案 · 滚轮下滑或点击解绳展开
                </div>
                <button
                  type="button"
                  data-open-dossier="true"
                  onClick={handleOpenDossier}
                  className="swiss-btn-primary"
                >
                  <FolderOpen size={17} weight="bold" aria-hidden="true" />
                  <span>解绳展开档案</span>
                </button>
              </div>
            </div>
          )}

          {/* Open / Accessible State: Left Open Envelope Window (4 cols) + Right Cotton Sheets (8 cols) */}
          <div
            className={
              isOpen && sheetsVisible
                ? "grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-end"
                : "sr-only"
            }
            aria-hidden={!isOpen || !sheetsVisible}
          >
            {/* Left Column: Preserves clear open-kraft + taped portrait above, slim desk utility strip at very bottom */}
            <aside className="lg:col-span-4 flex flex-col justify-between lg:min-h-[560px] xl:min-h-[600px]">
              {/* Mobile/Reduced Motion compact dossier header (portrait sits neatly inline below 768px) */}
              <div className="lg:hidden paper-sheet p-3.5 flex items-center gap-3.5">
                <div className="w-16 shrink-0 border border-ink-title bg-[#F8F5EE] p-1">
                  {!portraitFailed ? (
                    <img
                      src={ARCHIVE_ASSETS.dossierPortrait}
                      alt="袁烨纵向高斯模糊黑白档案肖像"
                      loading="eager"
                      decoding="async"
                      className="w-full aspect-[4/5] object-cover grayscale block"
                    />
                  ) : (
                    <div className="w-full aspect-[4/5] bg-stage-dark text-paper flex items-center justify-center text-[12px] font-bold">
                      YY/26
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-[12px] font-bold text-accent tabular-nums">
                    ARCHIVAL DOSSIER · 00
                  </div>
                  <div className="text-[15px] font-bold text-ink-title truncate">
                    {PROFILE.name} · 交互设计档案
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      data-open-dossier="true"
                      onClick={handlePrevSheet}
                      aria-pressed={activeSheet === 1}
                      className={`min-h-[44px] px-2 text-[13px] font-bold border transition-colors cursor-pointer tabular-nums ${
                        activeSheet === 1
                          ? "bg-ink-title text-paper border-ink-title"
                          : "bg-paper text-ink-title border-rule"
                      }`}
                    >
                      01 卷首
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSheet}
                      aria-pressed={activeSheet === 2}
                      className={`min-h-[44px] px-2 text-[13px] font-bold border transition-colors cursor-pointer tabular-nums ${
                        activeSheet === 2
                          ? "bg-ink-title text-paper border-ink-title"
                          : "bg-paper text-ink-title border-rule"
                      }`}
                    >
                      02 实证
                    </button>
                  </div>
                </div>
              </div>

              {/* Desktop Spacer preserving unobstructed view of opened kraft envelope + taped portrait */}
              <div className="hidden lg:block flex-1" aria-hidden="true" />

              {/* Desktop Slim Lower-Left Index Strip (never overlaps portrait or flap) */}
              <div
                className={`hidden lg:flex items-center justify-between gap-2 bg-paper/92 backdrop-blur-sm border border-rule px-2.5 py-2 transition-all duration-300 ${
                  sheetsVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-2 pointer-events-none"
                }`}
              >
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevSheet}
                    aria-pressed={activeSheet === 1}
                    className={`min-h-[34px] px-2.5 text-[12px] font-bold border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                      activeSheet === 1
                        ? "bg-ink-title text-paper border-ink-title"
                        : "bg-paper text-ink-title border-rule hover:border-ink-title"
                    }`}
                  >
                    01 卷首
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSheet}
                    aria-pressed={activeSheet === 2}
                    className={`min-h-[34px] px-2.5 text-[12px] font-bold border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                      activeSheet === 2
                        ? "bg-ink-title text-paper border-ink-title"
                        : "bg-paper text-ink-title border-rule hover:border-ink-title"
                    }`}
                  >
                    02 实证
                  </button>
                </div>

                <div className="inline-flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetClosed}
                    className="text-[12px] font-bold text-ink-muted hover:text-accent cursor-pointer whitespace-nowrap"
                  >
                    收起
                  </button>
                  <button
                    type="button"
                    onClick={onEnterHall}
                    aria-label="直达三柱展厅"
                    className="min-h-[34px] px-2.5 inline-flex items-center gap-1 border border-ink-title bg-plate text-[12px] font-bold text-ink-title hover:border-accent hover:text-accent transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>展厅</span>
                    <ArrowDown size={13} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Column: Real Photographic Cotton-Stock Archival Sheets (1 <-> 2 Shuffle) */}
            <div
              ref={sheetStackRef}
              className={`lg:col-span-8 relative ${
                sheetsVisible ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <div className="grid grid-cols-1 items-stretch lg:min-h-[520px] xl:min-h-[550px]">
                {/* SHEET 1: Hero Identity & Headline */}
                <article
                  ref={sheet1Ref}
                  id="dossier-sheet-1"
                  aria-hidden={!sheetsVisible || activeSheet !== 1}
                  className={`col-start-1 row-start-1 h-full flex flex-col justify-between will-change-transform ${
                    isEmerging
                      ? "transition-none"
                      : "transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  } ${
                    sheet1ImgFailed
                      ? "paper-sheet p-5 sm:p-7 xl:p-8"
                      : "real-paper-sheet px-6 py-6 sm:px-9 sm:py-8 xl:px-12 xl:py-9"
                  } ${
                    activeSheet === 1
                      ? "z-20 md:rotate-[-0.65deg] translate-x-0 translate-y-0 opacity-100"
                      : "z-10 md:rotate-[-2.1deg] -translate-x-1 sm:-translate-x-5 translate-y-2.5 opacity-100 pointer-events-none"
                  }`}
                >
                  {!sheet1ImgFailed && (
                    <img
                      src={ARCHIVE_ASSETS.paperSheet01}
                      alt=""
                      aria-hidden="true"
                      loading="eager"
                      decoding="async"
                      onError={() => setSheet1ImgFailed(true)}
                      className={`hidden md:block real-paper-surface ${
                        activeSheet === 1 ? "" : "real-paper-surface-back"
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 real-paper-ink transition-opacity duration-200 ${
                      activeSheet === 1 ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-title/25 pb-2.5">
                      <span className="font-mono text-[13px] font-bold tracking-wide text-ink-title tabular-nums">
                        {PROFILE.year} · SUTD HCD
                      </span>
                      <span className="font-mono text-[13px] font-bold text-accent tabular-nums">
                        SHEET 01 / 02 · 档案卷首
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-rule pb-3">
                      <div className="text-[clamp(2.2rem,5.2vw,4.35rem)] font-bold leading-[0.88] tracking-[-0.05em] text-ink-title">
                        YUAN YE
                      </div>
                      <div className="text-[clamp(2.2rem,5.2vw,4.35rem)] font-bold leading-[0.88] tracking-[-0.05em] text-ink-title/85 tabular-nums">
                        26
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="w-10 h-1 bg-accent mb-3.5" aria-hidden="true" />
                      <h1
                        className="text-[22px] sm:text-[28px] xl:text-[34px] font-bold leading-[1.2] tracking-[-0.02em] text-ink-title"
                        style={{ textWrap: "balance" }}
                      >
                        {PROFILE.headline}
                      </h1>
                      <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.65] text-ink-body prose-measure">
                        {PROFILE.name} · {PROFILE.education}（{PROFILE.graduation}）· 主投{" "}
                        <b className="text-accent whitespace-nowrap">{PROFILE.role}</b>
                        ，{PROFILE.subRole}。{PROFILE.cities}。
                      </p>
                    </div>
                  </div>

                  <div
                    className={`relative z-10 real-paper-actions mt-5 pt-4 border-t border-rule-soft flex flex-wrap items-center justify-between gap-3 transition-opacity duration-200 ${
                      activeSheet === 1 ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={portfolioPdf.href}
                        download={portfolioPdf.filename}
                        tabIndex={sheetsVisible && activeSheet === 1 ? 0 : -1}
                        className="swiss-btn-secondary"
                      >
                        <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                        <span>下载 2026 PDF 作品集</span>
                      </a>
                      <EmailCopyButton compact />
                    </div>

                    <button
                      type="button"
                      data-dossier-next-sheet="true"
                      tabIndex={sheetsVisible && activeSheet === 1 ? 0 : -1}
                      onClick={handleNextSheet}
                      className="swiss-btn-primary"
                    >
                      <span>翻页</span>
                      <ArrowRight size={16} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                </article>

                {/* SHEET 2: Thesis, Bio, 3 Proof Metrics, 4 Capabilities */}
                <article
                  ref={sheet2Ref}
                  id="dossier-sheet-2"
                  aria-hidden={!sheetsVisible || activeSheet !== 2}
                  className={`col-start-1 row-start-1 h-full flex flex-col justify-between will-change-transform ${
                    isEmerging
                      ? "transition-none"
                      : "transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  } ${
                    sheet2ImgFailed
                      ? "paper-sheet p-5 sm:p-6 xl:p-7"
                      : "real-paper-sheet px-6 py-6 sm:px-9 sm:py-8 xl:px-12 xl:py-9"
                  } ${
                    activeSheet === 2
                      ? "z-20 md:rotate-[0.55deg] translate-x-0 translate-y-0 opacity-100"
                      : "z-10 md:rotate-[1.85deg] translate-x-1 sm:translate-x-5 translate-y-2.5 opacity-100 pointer-events-none"
                  }`}
                >
                  {!sheet2ImgFailed && (
                    <img
                      src={ARCHIVE_ASSETS.paperSheet02}
                      alt=""
                      aria-hidden="true"
                      loading="eager"
                      decoding="async"
                      onError={() => setSheet2ImgFailed(true)}
                      className={`hidden md:block real-paper-surface brightness-[0.985] ${
                        activeSheet === 2 ? "" : "real-paper-surface-back"
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 real-paper-ink flex flex-col justify-between flex-1 transition-opacity duration-200 ${
                      activeSheet === 2 ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-title/25 pb-2">
                    <span className="text-[13px] font-bold text-ink-muted tabular-nums">
                      方法论主张 · 实证刻度 · 四项能力柱
                    </span>
                    <span className="font-mono text-[13px] font-bold text-accent tabular-nums">
                      SHEET 02 / 02 · 实证摘要
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 xl:grid-cols-12 gap-3 xl:gap-5 items-baseline">
                    <h2
                      className="xl:col-span-6 text-[20px] sm:text-[22px] font-bold leading-[1.28] tracking-[-0.015em] text-ink-title"
                      style={{ textWrap: "balance" }}
                    >
                      {PROFILE.thesis}
                    </h2>
                    <p className="xl:col-span-6 text-[13.5px] sm:text-[14px] leading-[1.55] text-ink-body">
                      {PROFILE.bio}
                    </p>
                  </div>

                  {/* 3 Proof Metrics */}
                  <div className="mt-3.5 grid grid-cols-1 md:grid-cols-3 gap-3.5 border-t border-rule pt-3">
                    {PROOF_METRICS.map((m, idx) => (
                      <div
                        key={m.value}
                        className={`border-t-2 pt-2 ${
                          idx === 1 ? "border-accent" : "border-ink-title"
                        }`}
                      >
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-[22px] sm:text-[25px] font-bold leading-none tracking-[-0.03em] text-ink-title tabular-nums">
                            {m.value}
                          </span>
                          {m.unit && (
                            <span className="text-[14px] font-bold text-accent tabular-nums">
                              / {m.unit}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-[13px] font-bold text-ink-sub">
                          {m.label}
                        </div>
                        <p className="mt-0.5 text-[13px] leading-[1.42] text-ink-body">
                          {m.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* 4 Capabilities */}
                  <div className="mt-3.5 pt-3 border-t border-rule grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                    {CAPABILITIES.map((cap) => (
                      <div
                        key={cap.code}
                        className={`border-t pt-2 ${
                          cap.tag === "主力"
                            ? "border-accent border-t-2"
                            : "border-rule"
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2 text-[12px] font-bold tabular-nums">
                          <span className="text-ink-muted">{cap.code}</span>
                          {cap.tag && (
                            <span
                              className={
                                cap.tag === "主力"
                                  ? "text-accent"
                                  : "text-ink-title"
                              }
                            >
                              {cap.tag}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 text-[14px] font-bold text-ink-title leading-snug">
                          {cap.title}
                        </h3>
                        <p className="mt-0.5 text-[12.5px] leading-[1.42] text-ink-body">
                          {cap.desc}
                        </p>
                      </div>
                    ))}
                    </div>
                  </div>

                  {/* Bottom Navigation: Prev Sheet & Enter Hall */}
                  <div
                    className={`relative z-10 real-paper-actions mt-3.5 pt-3 border-t border-rule-soft flex flex-wrap items-center justify-between gap-3 transition-opacity duration-200 ${
                      activeSheet === 2 ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <button
                      type="button"
                      data-dossier-prev-sheet="true"
                      tabIndex={sheetsVisible && activeSheet === 2 ? 0 : -1}
                      onClick={handlePrevSheet}
                      className="swiss-btn-secondary"
                    >
                      <ArrowLeft size={16} weight="bold" aria-hidden="true" />
                      <span>上一页</span>
                    </button>

                    <button
                      type="button"
                      data-enter-hall="true"
                      tabIndex={sheetsVisible && activeSheet === 2 ? 0 : -1}
                      onClick={onEnterHall}
                      className="swiss-btn-primary"
                    >
                      <span>查看案例</span>
                      <ArrowDown size={16} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
