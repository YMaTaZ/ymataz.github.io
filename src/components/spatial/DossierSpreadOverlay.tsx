import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  DownloadSimple,
  FileText,
  SquaresFour,
} from "@phosphor-icons/react";
import {
  ARCHIVE_PILLARS,
  type ArchiveDossierCase,
  type PillarKey,
} from "../../data/archive";
import { ARCHIVE_ASSETS } from "../../data/worlds";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { preloadCaseRoute } from "./SceneTransitionCurtain";

interface DossierSpreadOverlayProps {
  isOpen: boolean;
  activePillar: PillarKey;
  selectedCaseId: string | null;
  onSelectPillar: (pillar: PillarKey) => void;
  onSelectCaseId: (caseId: string | null) => void;
  onClose: () => void;
  onNavigateCase: (item: ArchiveDossierCase) => void;
}

/**
 * Scene 2 Spread Overlay: Two-step progressive disclosure over architectural inspection desk.
 * Step A: Centered labeled manila folders for the active pillar.
 * Step B: Compact left sibling column (~30%) + right 4-field Case Briefing Sheet (~66%).
 */
export function DossierSpreadOverlay({
  isOpen,
  activePillar,
  selectedCaseId,
  onSelectPillar,
  onSelectCaseId,
  onClose,
  onNavigateCase,
}: DossierSpreadOverlayProps) {
  const { stop, start } = useSmoothScroll();
  const openerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [deskImgFailed, setDeskImgFailed] = useState(false);

  const activeGroup =
    ARCHIVE_PILLARS.find((g) => g.pillar === activePillar) ?? ARCHIVE_PILLARS[0];
  const selectedCase = selectedCaseId
    ? activeGroup.cases.find((c) => c.id === selectedCaseId) ?? null
    : null;

  // Preload route chunks for sibling cases while spread is open
  useEffect(() => {
    if (!isOpen) return;
    activeGroup.cases.forEach((c) => {
      preloadCaseRoute(c.secondaryRoutePath || c.routePath);
    });
  }, [isOpen, activeGroup]);

  // Pause Lenis & lock body scroll while spread overlay is open
  useEffect(() => {
    if (!isOpen) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      start();
      requestAnimationFrame(() => {
        openerRef.current?.focus();
      });
    };
  }, [isOpen, stop, start]);

  // Keyboard navigation: Escape closes; ArrowLeft/ArrowRight swaps sibling cases
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (
        selectedCase &&
        activeGroup.cases.length > 1 &&
        (e.key === "ArrowLeft" || e.key === "ArrowRight")
      ) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        const curIdx = activeGroup.cases.findIndex((c) => c.id === selectedCase.id);
        const delta = e.key === "ArrowRight" ? 1 : -1;
        const nextIdx =
          (curIdx + delta + activeGroup.cases.length) % activeGroup.cases.length;
        onSelectCaseId(activeGroup.cases[nextIdx].id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, selectedCase, activeGroup.cases, onClose, onSelectCaseId]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${activeGroup.tabTitle} 档案袋展开审阅`}
      data-lenis-prevent
      className="fixed inset-0 z-50 flex flex-col bg-hall text-paper overflow-y-auto"
    >
      {/* Inspection Desk Photographic Backdrop + Warm Museum Vignette */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        onClick={onClose}
      >
        {!deskImgFailed && (
          <img
            src={ARCHIVE_ASSETS.inspectDesk}
            alt=""
            loading="eager"
            decoding="async"
            onError={() => setDeskImgFailed(true)}
            className="w-full h-full object-cover object-center opacity-40"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(31,29,26,0.72) 0%, rgba(20,19,17,0.90) 68%, rgba(20,19,17,0.97) 100%)",
          }}
        />
      </div>

      {/* Top Architectural Navigation Bar */}
      <div className="relative z-10 border-b border-paper/15 bg-hall/90 backdrop-blur-md shrink-0">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 min-h-[60px] py-2 flex flex-wrap items-center justify-between gap-3">
          <button
            ref={closeBtnRef}
            type="button"
            data-close-spread="true"
            onClick={onClose}
            className="min-h-[44px] px-3.5 inline-flex items-center gap-2 border border-paper/35 bg-hall-elev text-[14px] font-bold text-paper hover:border-accent-dark hover:text-accent-dark transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} weight="bold" aria-hidden="true" />
            <span>返回三柱展厅</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {ARCHIVE_PILLARS.map((g) => {
              const active = g.pillar === activeGroup.pillar;
              return (
                <button
                  key={g.pillar}
                  type="button"
                  onClick={() => {
                    onSelectPillar(g.pillar);
                    onSelectCaseId(null);
                  }}
                  aria-pressed={active}
                  className={`min-h-[44px] sm:min-h-[38px] px-3 text-[13px] font-bold border transition-colors cursor-pointer tabular-nums ${
                    active
                      ? "bg-accent text-paper border-accent"
                      : "bg-hall-elev/80 text-paper/80 border-paper/20 hover:border-paper"
                  }`}
                >
                  {g.tabTitle}
                </button>
              );
            })}
            <span className="hidden md:inline-block ml-2 text-[13px] text-paper/65 tabular-nums">
              Esc 返回
            </span>
          </div>
        </div>
      </div>

      {/* Main Spread Content */}
      <div
        className="relative z-10 flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 lg:py-10 flex flex-col justify-center"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {/* STEP A: Centered Floating Labeled Manila Folders */}
        {!selectedCase && (
          <div className="w-full max-w-[960px] mx-auto">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-paper/20 pb-4">
              <div>
                <div className="text-[13px] font-bold text-accent-dark tabular-nums">
                  PILLAR {activeGroup.pillar} · {activeGroup.subtitle}
                </div>
                <h2 className="mt-1 text-[22px] sm:text-[28px] font-bold text-paper">
                  {activeGroup.title} — 请选择要抽阅的案卷袋
                </h2>
              </div>
              <div className="text-[13px] text-paper/75 tabular-nums">
                本柱共 {activeGroup.cases.length} 份档案 · 点击查看 4 字段精读简报
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {activeGroup.cases.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-dossier-folder={item.id}
                  onMouseEnter={() =>
                    preloadCaseRoute(item.secondaryRoutePath || item.routePath)
                  }
                  onFocus={() =>
                    preloadCaseRoute(item.secondaryRoutePath || item.routePath)
                  }
                  onClick={() => onSelectCaseId(item.id)}
                  className="group relative text-left bg-manila border-2 border-ink-title p-4 sm:p-5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 focus-visible:-translate-y-1.5 cursor-pointer"
                >
                  {/* Protruding Vermilion Manila Tab */}
                  <div className="absolute -top-6 right-5 h-6 px-3 bg-accent text-paper border-t border-x border-ink-title flex items-center text-[13px] font-bold tabular-nums transition-transform duration-200 group-hover:-translate-y-0.5">
                    {item.tabLabel}
                  </div>

                  {/* Inner Peeking Paper Edge */}
                  <div
                    aria-hidden="true"
                    className="mx-3 h-1.5 bg-plate border-t border-x border-ink-title/30 transition-transform duration-200 group-hover:-translate-y-1"
                  />

                  <div className="paper-sheet p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 text-[13px] font-bold tabular-nums border-b border-rule-soft pb-2">
                      <span className="text-ink-muted truncate">
                        {item.code} · {item.category}
                      </span>
                      <span className="px-2 py-0.5 bg-ink-title text-paper shrink-0">
                        {item.stage}
                      </span>
                    </div>

                    <h3 className="text-[19px] sm:text-[21px] font-bold leading-[1.28] text-ink-title group-hover:text-accent transition-colors">
                      {item.title}
                    </h3>

                    <div className="border border-rule-mid bg-paper overflow-hidden aspect-[16/9]">
                      <img
                        src={item.coverImage}
                        alt={item.coverAlt}
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover object-top block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                      />
                    </div>

                    <div className="pt-1 flex items-center justify-between gap-2 text-[14px] font-bold">
                      <span className="text-ink-muted tabular-nums">
                        {item.metricsBadge ?? "档案简报"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-accent">
                        <span>展开四字段简报</span>
                        <ArrowRight size={15} weight="bold" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP B: Left Sibling Column (~30%) + Right 4-Field Briefing Sheet (~66%) */}
        {selectedCase && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Compact Left Sibling Folder Column */}
            <aside className="lg:col-span-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 border-b border-paper/20 pb-2.5 text-[13px]">
                <span className="font-bold text-paper/85 tabular-nums">
                  {activeGroup.tabTitle}（{activeGroup.cases.length} 份）
                </span>
                <button
                  type="button"
                  onClick={() => onSelectCaseId(null)}
                  className="min-h-[44px] sm:min-h-[34px] px-2.5 inline-flex items-center gap-1.5 border border-paper/25 text-paper/85 hover:border-paper hover:text-paper text-[13px] font-bold cursor-pointer"
                >
                  <SquaresFour size={14} weight="bold" aria-hidden="true" />
                  <span>双袋视图</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {activeGroup.cases.map((item) => {
                  const isCurrent = item.id === selectedCase.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-dossier-folder={item.id}
                      aria-pressed={isCurrent}
                      onMouseEnter={() =>
                        preloadCaseRoute(item.secondaryRoutePath || item.routePath)
                      }
                      onClick={() => onSelectCaseId(item.id)}
                      className={`text-left p-3.5 border-2 transition-colors cursor-pointer ${
                        isCurrent
                          ? "bg-manila border-accent text-ink-title"
                          : "bg-manila/85 border-ink-title text-ink-title hover:bg-manila"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[12px] font-bold tabular-nums">
                        <span
                          className={`px-2 py-0.5 ${
                            isCurrent
                              ? "bg-accent text-paper"
                              : "bg-ink-title text-paper"
                          }`}
                        >
                          {item.tabLabel}
                        </span>
                        <span className="text-ink-sub">{item.stage}</span>
                      </div>
                      <div className="mt-2 text-[15px] sm:text-[16px] font-bold leading-snug text-ink-title">
                        {item.title}
                      </div>
                      <div className="mt-1 text-[13px] text-ink-body">
                        {item.category}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="hidden lg:block text-[13px] text-paper/65 pt-1">
                提示：使用键盘 ← / → 可快速切换同柱相邻档案。
              </div>
            </aside>

            {/* Right Crisp .paper-sheet Case Briefing Sheet */}
            <article
              data-briefing-sheet={selectedCase.id}
              className="lg:col-span-8 paper-sheet p-5 sm:p-7 lg:p-8"
            >
              {/* Registration Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-title/25 pb-3 text-[13px] font-bold tabular-nums">
                <div className="flex items-center gap-2 text-accent">
                  <FileText size={16} weight="bold" aria-hidden="true" />
                  <span>
                    CASE BRIEFING · {selectedCase.code} · {selectedCase.category}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {selectedCase.metricsBadge && (
                    <span className="px-2 py-0.5 border border-rule bg-paper text-ink-title">
                      {selectedCase.metricsBadge}
                    </span>
                  )}
                  <span className="px-2 py-0.5 bg-ink-title text-paper">
                    {selectedCase.stage}
                  </span>
                </div>
              </div>

              {/* Title + Compact Reference Preview */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-b border-rule pb-4">
                <div className="md:col-span-8">
                  <h2 className="text-[22px] sm:text-[28px] font-bold leading-[1.2] tracking-[-0.02em] text-ink-title">
                    {selectedCase.title}
                  </h2>
                </div>
                <div className="md:col-span-4 border border-rule-mid bg-paper overflow-hidden aspect-[16/9]">
                  <img
                    src={selectedCase.coverImage}
                    alt={selectedCase.coverAlt}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-top block"
                  />
                </div>
              </div>

              {/* 4-Field Architectural Briefing Grid */}
              <dl className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border-t-2 border-ink-title bg-paper/75 p-4 border-x border-b border-rule-soft">
                  <dt className="text-[13px] font-bold text-ink-muted tabular-nums">
                    01 · 项目背景
                  </dt>
                  <dd className="mt-1.5 text-[14px] sm:text-[15px] leading-[1.62] text-ink-body">
                    {selectedCase.background}
                  </dd>
                </div>

                <div className="border-t-2 border-accent bg-paper/75 p-4 border-x border-b border-rule-soft">
                  <dt className="text-[13px] font-bold text-accent tabular-nums">
                    02 · 核心痛点
                  </dt>
                  <dd className="mt-1.5 text-[14px] sm:text-[15px] leading-[1.62] text-ink-body">
                    {selectedCase.pain}
                  </dd>
                </div>

                <div className="border-t-2 border-ink-title bg-paper/75 p-4 border-x border-b border-rule-soft">
                  <dt className="text-[13px] font-bold text-ink-muted tabular-nums">
                    03 · 如何解决痛点
                  </dt>
                  <dd className="mt-1.5 text-[14px] sm:text-[15px] leading-[1.62] text-ink-body">
                    {selectedCase.solution}
                  </dd>
                </div>

                <div className="border-t-2 border-ink-title bg-paper/75 p-4 border-x border-b border-rule-soft">
                  <dt className="text-[13px] font-bold text-ink-muted tabular-nums">
                    04 · 项目成果
                  </dt>
                  <dd className="mt-1.5 text-[14px] sm:text-[15px] leading-[1.62] text-ink-body">
                    {selectedCase.outcome}
                  </dd>
                </div>
              </dl>

              {/* Bottom Jump Action Bar */}
              <div className="mt-6 pt-4 border-t-[1.5px] border-ink-title flex flex-wrap items-center justify-between gap-3">
                {selectedCase.downloadHref ? (
                  <>
                    <a
                      href={selectedCase.downloadHref}
                      download={selectedCase.downloadFilename}
                      className="swiss-btn-primary"
                    >
                      <DownloadSimple size={17} weight="bold" aria-hidden="true" />
                      <span>下载 10 页用研专项 PDF</span>
                    </a>
                    <button
                      type="button"
                      data-enter-case-detail={selectedCase.id}
                      onClick={() => onNavigateCase(selectedCase)}
                      className="swiss-btn-secondary"
                    >
                      <span>进入关于与能力总表</span>
                      <ArrowRight size={16} weight="bold" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-[13px] font-bold text-ink-muted">
                      进入该案例独立世界，完整阅读拆解、实证图表与可交互原型
                    </span>
                    <button
                      type="button"
                      data-enter-case-detail={selectedCase.id}
                      onClick={() => onNavigateCase(selectedCase)}
                      className="swiss-btn-primary"
                    >
                      <span>进入完整案例详情</span>
                      <ArrowRight size={16} weight="bold" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </article>
          </div>
        )}
      </div>
    </div>
  );
}
