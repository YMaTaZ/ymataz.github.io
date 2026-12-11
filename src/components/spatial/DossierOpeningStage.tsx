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

/**
 * Scene 1: Warm Daylight Archive Desk + Tactile Manila Dossier Opening & Physical Sheet Shuffle (1 <-> 2).
 */
export function DossierOpeningStage({ onEnterHall }: DossierOpeningStageProps) {
  const outerRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const dockedFolderRef = useRef<HTMLElement>(null);
  const sheetStackRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const programmaticScrollRef = useRef(false);

  const { scrollTo, isReducedMotion } = useSmoothScroll();

  const [step, setStep] = useState<DossierStep>(() => {
    if (typeof window === "undefined") return 0;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const narrow = window.innerWidth < 768;
    return reduced || narrow ? 1 : 0;
  });
  const [deskImgFailed, setDeskImgFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);

  const portfolioPdf = DOWNLOAD_ASSETS[0];

  // Keep reduced motion / mobile in an open accessible non-pinned state
  useEffect(() => {
    if (isReducedMotion) {
      setStep((prev) => (prev === 0 ? 1 : prev));
    }
  }, [isReducedMotion]);

  const scrollToStepProgress = useCallback(
    (targetStep: DossierStep) => {
      const st = stRef.current;
      if (!st) return;
      const fraction =
        targetStep === 0 ? 0 : targetStep === 1 ? 0.3 : 0.78;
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
      const sheet1 = document.getElementById("dossier-sheet-1");
      sheet1?.scrollIntoView({ behavior: "auto", block: "nearest" });
      return;
    }
    scrollToStepProgress(1);
  }, [isReducedMotion, scrollToStepProgress]);

  const handleNextSheet = useCallback(() => {
    setStep(2);
    if (!isReducedMotion && typeof window !== "undefined" && window.innerWidth >= 768) {
      scrollToStepProgress(2);
    }
  }, [isReducedMotion, scrollToStepProgress]);

  const handlePrevSheet = useCallback(() => {
    setStep(1);
    if (!isReducedMotion && typeof window !== "undefined" && window.innerWidth >= 768) {
      scrollToStepProgress(1);
    }
  }, [isReducedMotion, scrollToStepProgress]);

  useGSAP(
    () => {
      const outer = outerRef.current;
      const pin = pinRef.current;
      const beam = beamRef.current;
      if (!outer || !pin) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (beam) {
            gsap.fromTo(
              beam,
              { xPercent: -3, yPercent: -2, opacity: 0.45 },
              {
                xPercent: 4,
                yPercent: 2,
                opacity: 0.72,
                duration: 10,
                ease: "sine.inOut",
                repeat: -1,
                yoyo: true,
              }
            );
          }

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
      });
    },
    { scope: outerRef }
  );

  const isOpen = step >= 1;
  const activeSheet = step === 2 ? 2 : 1;
  const prevOpenRef = useRef(isOpen);

  // Smooth physical opening entrance when folder transitions 0 -> 1
  useEffect(() => {
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = isOpen;

    const folderEl = dockedFolderRef.current;
    const sheetsEl = sheetStackRef.current;
    if (!folderEl || !sheetsEl) return;

    if (!isOpen) {
      gsap.killTweensOf([folderEl, sheetsEl]);
      return;
    }

    if (!wasOpen && !isReducedMotion) {
      gsap.killTweensOf([folderEl, sheetsEl]);
      gsap.fromTo(
        folderEl,
        { x: 80, opacity: 0.7 },
        {
          x: 0,
          opacity: 1,
          duration: 0.52,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
      gsap.fromTo(
        sheetsEl,
        { x: -44, opacity: 0.4 },
        {
          x: 0,
          opacity: 1,
          duration: 0.56,
          delay: 0.04,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }
  }, [isOpen, isReducedMotion]);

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
        {/* Warm Daylight Archive Desk Backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
        >
          {!deskImgFailed && (
            <img
              src={ARCHIVE_ASSETS.deskSurface}
              alt=""
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              onError={() => setDeskImgFailed(true)}
              className="w-full h-full object-cover object-center opacity-75"
            />
          )}
          <div
            ref={beamRef}
            className="hidden md:block absolute -inset-[10%] pointer-events-none will-change-transform"
            style={{
              background:
                "linear-gradient(124deg, rgba(255,252,244,0.46) 0%, rgba(255,252,244,0.10) 36%, rgba(33,32,30,0.05) 56%, rgba(239,235,225,0) 80%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 44%, rgba(239,235,225,0.42) 0%, rgba(239,235,225,0.82) 70%, rgba(230,225,213,0.95) 100%)",
            }}
          />
          {/* Subtle architectural desk registration hairline grid */}
          <div className="max-w-[1280px] h-full mx-auto px-4 sm:px-6 lg:px-10 border-x border-rule-soft/60" />
        </div>

        {/* Main Interactive Stage */}
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-3 sm:py-5 lg:py-4 xl:py-7">
          {/* Desktop Closed Center Dossier View (step === 0 on >=768px & !reducedMotion) */}
          {!isOpen && (
            <div className="mx-auto max-w-[560px] flex flex-col items-center">
              {/* Tactile Manila Folder Cover */}
              <div className="relative w-full bg-manila border border-ink-title p-5 sm:p-7 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
                {/* Manila Top Folder Tab */}
                <div
                  aria-hidden="true"
                  className="absolute -top-6 right-8 h-6 px-4 bg-manila border-t border-x border-ink-title flex items-center text-[13px] font-bold text-ink-title tabular-nums"
                >
                  FILE · YY-2026
                </div>

                {/* Inner folder registration rules */}
                <div className="border border-manila-edge bg-manila p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-4 border-b border-ink-title/25 pb-3">
                    <div>
                      <div className="text-[13px] font-bold text-ink-sub tracking-wide tabular-nums">
                        ARCHIVAL DOSSIER · 00
                      </div>
                      <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold leading-tight text-ink-title">
                        袁烨 · 交互设计档案
                      </h2>
                    </div>

                    {/* Vermilion Archive Seal Stamp */}
                    <div className="shrink-0 border-2 border-accent px-2.5 py-1 bg-plate text-accent text-[13px] font-bold tracking-wider -rotate-2 tabular-nums">
                      YY-2026 · HCD
                    </div>
                  </div>

                  {/* Portrait + Cotton Twine Clasp Row */}
                  <div className="mt-5 grid grid-cols-12 gap-4 sm:gap-5 items-center">
                    <div className="col-span-5 sm:col-span-4">
                      <div className="border-2 border-ink-title bg-plate p-1.5">
                        {!portraitFailed ? (
                          <img
                            src={ARCHIVE_ASSETS.dossierPortrait}
                            alt="袁烨黑白马赛克肖像档案照"
                            fetchPriority="high"
                            loading="eager"
                            decoding="sync"
                            onError={() => setPortraitFailed(true)}
                            className="w-full aspect-[4/5] object-cover grayscale contrast-110 block"
                          />
                        ) : (
                          <div className="w-full aspect-[4/5] bg-stage-dark text-paper flex flex-col items-center justify-center p-2 text-center">
                            <span className="text-[22px] font-bold tracking-tight tabular-nums">
                              YY / 26
                            </span>
                            <span className="mt-1 text-[12px] text-paper/75">
                              SUTD HCD
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-span-7 sm:col-span-8 flex flex-col justify-between gap-3">
                      <div className="bg-plate border border-rule p-3 sm:p-3.5">
                        <div className="text-[13px] font-bold text-ink-muted tabular-nums">
                          {PROFILE.education}
                        </div>
                        <div className="mt-1 text-[15px] font-bold text-ink-title">
                          {PROFILE.role} · {PROFILE.subRole}
                        </div>
                        <div className="mt-1.5 text-[13px] text-ink-body tabular-nums">
                          毕业 {PROFILE.graduation} · 5 项设计案例 + 2 份 PDF
                        </div>
                      </div>

                      {/* Tactile Cotton Twine & Clasp Strap */}
                      <div
                        aria-hidden="true"
                        className="relative py-2 flex items-center"
                      >
                        <div className="w-full h-[2px] bg-plate border-y border-ink-title/30" />
                        <div className="absolute left-1/2 -translate-x-1/2 w-7 h-7 bg-plate border-2 border-ink-title flex items-center justify-center">
                          <span className="w-2.5 h-2.5 bg-accent block" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Primary Open Trigger */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[13px] font-bold text-ink-title tabular-nums">
                    下滑或点击展开卷宗
                  </span>
                  <button
                    type="button"
                    data-open-dossier="true"
                    onClick={handleOpenDossier}
                    className="swiss-btn-primary"
                  >
                    <FolderOpen size={17} weight="bold" aria-hidden="true" />
                    <span>下滑展开档案</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Open / Accessible Workspace: Left Docked Folder (~28%) + Right Staggered Sheets (~68%) */}
          <div
            className={
              isOpen
                ? "grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start"
                : "sr-only"
            }
            aria-hidden={!isOpen}
          >
            {/* Left Docked Half-Open Manila Dossier */}
            <aside ref={dockedFolderRef} className="lg:col-span-4 xl:col-span-3">
              <div className="bg-manila border border-ink-title p-3.5 sm:p-4 relative">
                {/* Half-open peek edge strip on right */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute top-2 -right-2 bottom-2 w-2 bg-plate border-y border-r border-rule"
                />

                <div className="flex items-start justify-between gap-2 border-b border-ink-title/25 pb-2.5">
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-ink-sub tabular-nums whitespace-nowrap">
                      ARCHIVAL DOSSIER · 00
                    </div>
                    <div className="text-[15px] xl:text-[16px] font-bold text-ink-title whitespace-nowrap">
                      袁烨 · 交互设计档案
                    </div>
                  </div>
                  <div className="border border-accent bg-plate px-2 py-0.5 text-[12px] font-bold text-accent shrink-0 tabular-nums whitespace-nowrap">
                    YY-2026 · HCD
                  </div>
                </div>

                {/* Portrait + Twine Clasp stays visible when docked */}
                <div className="mt-3 flex lg:flex-col gap-3 items-center lg:items-stretch">
                  <div className="w-24 sm:w-28 lg:w-full max-w-[164px] xl:max-w-[190px] lg:mx-auto border-2 border-ink-title bg-plate p-1 shrink-0">
                    {!portraitFailed ? (
                      <img
                        src={ARCHIVE_ASSETS.dossierPortrait}
                        alt="袁烨黑白马赛克肖像档案照"
                        loading="eager"
                        decoding="async"
                        onError={() => setPortraitFailed(true)}
                        className="w-full aspect-[4/5] object-cover grayscale contrast-110 block"
                      />
                    ) : (
                      <div className="w-full aspect-[4/5] bg-stage-dark text-paper flex flex-col items-center justify-center p-2 text-center">
                        <span className="text-[18px] font-bold tabular-nums">
                          YY / 26
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col justify-between gap-2.5">
                    <div className="bg-plate border border-rule p-2.5 text-[13px]">
                      <div className="font-bold text-ink-title">
                        档案页码切换
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={handlePrevSheet}
                          aria-pressed={activeSheet === 1}
                          className={`min-h-[44px] lg:min-h-[36px] px-2 text-[13px] font-bold border transition-colors cursor-pointer tabular-nums ${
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
                          className={`min-h-[44px] lg:min-h-[36px] px-2 text-[13px] font-bold border transition-colors cursor-pointer tabular-nums ${
                            activeSheet === 2
                              ? "bg-ink-title text-paper border-ink-title"
                              : "bg-paper text-ink-title border-rule hover:border-ink-title"
                          }`}
                        >
                          02 实证
                        </button>
                      </div>
                    </div>

                    {/* Accessible trigger kept for mobile/reduced-motion direct jump */}
                    <div className="flex flex-wrap gap-2 lg:hidden">
                      <button
                        type="button"
                        data-open-dossier="true"
                        onClick={handleOpenDossier}
                        className="min-h-[44px] px-3 border border-ink-title bg-plate text-[13px] font-bold text-ink-title cursor-pointer"
                      >
                        聚焦档案正文
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={onEnterHall}
                      className="hidden lg:inline-flex min-h-[40px] px-3 items-center justify-between border border-ink-title/40 bg-paper/75 text-[13px] font-bold text-ink-title hover:border-accent hover:text-accent transition-colors cursor-pointer"
                    >
                      <span>直达三柱展厅</span>
                      <ArrowDown size={14} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </aside>

            {/* Right Staggered Archival Sheets Stack (Physical 1 <-> 2 Shuffle) */}
            <div ref={sheetStackRef} className="lg:col-span-8 xl:col-span-9 relative">
              <div className="grid grid-cols-1 items-stretch">
                {/* SHEET 1: Hero Identity & Headline */}
                <article
                  id="dossier-sheet-1"
                  aria-hidden={activeSheet !== 1}
                  className={`col-start-1 row-start-1 h-full flex flex-col justify-between paper-sheet p-5 sm:p-7 xl:p-8 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                    activeSheet === 1
                      ? "z-20 translate-x-0 translate-y-0 opacity-100"
                      : "z-10 -translate-x-2 sm:-translate-x-4 lg:-translate-x-7 translate-y-2.5 opacity-85 pointer-events-none"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-title/25 pb-2.5">
                      <span className="text-[13px] font-bold tracking-wide text-ink-title tabular-nums">
                        {PROFILE.year} · SUTD HCD
                      </span>
                      <span className="text-[13px] font-bold text-accent tabular-nums">
                        SHEET 01 / 02 · 档案卷首
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-rule pb-3">
                      <div className="text-[clamp(2.25rem,5.5vw,4.5rem)] font-bold leading-[0.88] tracking-[-0.05em] text-ink-title">
                        YUAN YE
                      </div>
                      <div className="text-[clamp(2.25rem,5.5vw,4.5rem)] font-bold leading-[0.88] tracking-[-0.05em] text-ink-title/85 tabular-nums">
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

                  <div className="mt-5 pt-4 border-t border-rule-soft flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={portfolioPdf.href}
                        download={portfolioPdf.filename}
                        tabIndex={activeSheet === 1 ? 0 : -1}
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
                      tabIndex={activeSheet === 1 ? 0 : -1}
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
                  id="dossier-sheet-2"
                  aria-hidden={activeSheet !== 2}
                  className={`col-start-1 row-start-1 h-full flex flex-col justify-between paper-sheet p-4 sm:p-5 xl:p-7 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                    activeSheet === 2
                      ? "z-20 translate-x-0 translate-y-0 opacity-100"
                      : "z-10 translate-x-1.5 sm:translate-x-3 lg:translate-x-5 translate-y-2.5 opacity-90 pointer-events-none"
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-title/25 pb-2">
                    <span className="text-[13px] font-bold text-ink-muted tabular-nums">
                      方法论主张 · 实证刻度 · 四项能力柱
                    </span>
                    <span className="text-[13px] font-bold text-accent tabular-nums">
                      SHEET 02 / 02 · 实证摘要
                    </span>
                  </div>

                  <div className="mt-2.5 xl:mt-3 grid grid-cols-1 xl:grid-cols-12 gap-2.5 xl:gap-5 items-baseline">
                    <h2 className="xl:col-span-6 text-[20px] sm:text-[23px] font-bold leading-[1.24] tracking-[-0.015em] text-ink-title">
                      {PROFILE.thesis}
                    </h2>
                    <p className="xl:col-span-6 text-[13.5px] sm:text-[14px] leading-[1.52] text-ink-body">
                      {PROFILE.bio}
                    </p>
                  </div>

                  {/* 3 Proof Metrics */}
                  <div className="mt-3 xl:mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-rule pt-2.5 xl:pt-3">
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
                        <p className="mt-0.5 text-[12.5px] xl:text-[13px] leading-[1.4] text-ink-body">
                          {m.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* 4 Capabilities */}
                  <div className="mt-3 xl:mt-4 pt-2.5 xl:pt-3 border-t border-rule grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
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
                        <p className="mt-0.5 text-[12.5px] leading-[1.4] text-ink-body">
                          {cap.desc}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Navigation: Prev Sheet & Enter Hall */}
                  <div className="mt-3 xl:mt-4 pt-2.5 xl:pt-3 border-t border-rule-soft flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      data-dossier-prev-sheet="true"
                      tabIndex={activeSheet === 2 ? 0 : -1}
                      onClick={handlePrevSheet}
                      className="swiss-btn-secondary"
                    >
                      <ArrowLeft size={16} weight="bold" aria-hidden="true" />
                      <span>上一页</span>
                    </button>

                    <button
                      type="button"
                      data-enter-hall="true"
                      tabIndex={activeSheet === 2 ? 0 : -1}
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
