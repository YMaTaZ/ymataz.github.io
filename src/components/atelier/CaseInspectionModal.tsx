import { useEffect, useRef, useState } from "react";
import { ArrowRight, DownloadSimple, X } from "@phosphor-icons/react";
import type { ArchiveDossierCase } from "../../data/archive";
import {
  ALL_ARCHIVE_CASES,
  CASE_DARKROOM_CONFIG,
  getArchiveCaseById,
} from "../../data/atelier";
import { useSmoothScroll } from "../spatial/SmoothScrollProvider";

interface CaseInspectionModalProps {
  activeCaseId: string | null;
  onSelectCase: (caseId: string) => void;
  onClose: () => void;
  onNavigateCase: (item: ArchiveDossierCase) => void;
}

export function CaseInspectionModal({
  activeCaseId,
  onSelectCase,
  onClose,
  onNavigateCase,
}: CaseInspectionModalProps) {
  const { stop, start, isReducedMotion } = useSmoothScroll();
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [plateHover, setPlateHover] = useState<{
    active: boolean;
    x: number;
    y: number;
    nx: number;
    ny: number;
  }>({ active: false, x: 50, y: 50, nx: 0, ny: 0 });

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const isOpen = activeCaseId !== null;
  const currentCase = getArchiveCaseById(activeCaseId ?? "kkh");
  const darkroom = CASE_DARKROOM_CONFIG[currentCase.id] ?? CASE_DARKROOM_CONFIG.kkh;
  const activePin =
    darkroom.pins.find((pin) => pin.id === activePinId) ?? darkroom.pins[0];

  useEffect(() => {
    setActivePinId(darkroom.pins[0]?.id ?? null);
  }, [currentCase.id, darkroom.pins]);

  useEffect(() => {
    if (!isOpen) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      start();
      if (lastFocusedRef.current && lastFocusedRef.current.isConnected) {
        lastFocusedRef.current.focus();
      }
    };
  }, [isOpen, onClose, start, stop]);

  if (!isOpen) return null;

  const currentIdx = ALL_ARCHIVE_CASES.findIndex((c) => c.id === currentCase.id);
  const nextCase =
    ALL_ARCHIVE_CASES[(currentIdx + 1) % ALL_ARCHIVE_CASES.length];

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isReducedMotion || e.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    setPlateHover({
      active: true,
      x: px * 100,
      y: py * 100,
      nx: (px - 0.5) * 2,
      ny: (py - 0.5) * 2,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`暗房案例检视：${currentCase.title}`}
      data-darkroom-case={currentCase.id}
      data-lenis-prevent
      className="fixed inset-0 z-50 overflow-y-auto text-[#EFEBE1] transition-colors duration-300"
      style={{
        backgroundColor: darkroom.bgHex,
        backgroundImage: `linear-gradient(${darkroom.gridRgba} 1px, transparent 1px), linear-gradient(90deg, ${darkroom.gridRgba} 1px, transparent 1px)`,
        backgroundSize: "32px 32px",
      }}
    >
      <div className="min-h-dvh max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-5 lg:py-8 flex flex-col justify-between gap-6">
        {/* Top Darkroom Utility Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#EFEBE1]/20 pb-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-mono tabular-nums text-[#C9C3B6]">
            <span className="font-bold text-[#E05246]">CASE {currentCase.code}</span>
            <span>/</span>
            <span className="font-sans text-[#EFEBE1] font-bold">{currentCase.category}</span>
            <span className="hidden sm:inline">/</span>
            <span className="hidden sm:inline font-sans text-[#B8B2A6]">{currentCase.stage}</span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            data-modal-close="true"
            onClick={onClose}
            className="min-h-[44px] px-4 inline-flex items-center gap-2 border border-[#EFEBE1]/40 bg-[#141311]/90 text-[#EFEBE1] text-[14px] font-bold hover:bg-[#EFEBE1] hover:text-[#141311] transition-colors cursor-pointer shrink-0"
          >
            <span>关闭</span>
            <X size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Main 2-Column Editorial Specification + 2.5D Darkroom Visual Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start my-auto">
          {/* Left Column (5 cols / ~44%): Title + 1px Swiss Specification Table + CTAs */}
          <div className="lg:col-span-5 flex flex-col">
            <h2 className="text-[26px] sm:text-[34px] font-bold leading-[1.18] tracking-[-0.02em] text-[#EFEBE1]">
              {currentCase.title}
            </h2>
            <p className="mt-3 py-0.5 text-[15px] leading-[1.7] text-[#F0ECE3]">
              {currentCase.background}
            </p>

            {/* 1px Swiss Hairline Specification Table */}
            <dl className="mt-5 border-t border-[#EFEBE1]/25 text-[14px]">
              <div className="py-3 border-b border-[#EFEBE1]/15 grid grid-cols-12 gap-3">
                <dt className="col-span-4 text-[13px] font-bold text-[#C9C3B6]">
                  项目痛点
                </dt>
                <dd className="col-span-8 text-[#EFEBE1] leading-[1.65] py-0.5">
                  {currentCase.pain}
                </dd>
              </div>
              <div className="py-3 border-b border-[#EFEBE1]/15 grid grid-cols-12 gap-3">
                <dt className="col-span-4 text-[13px] font-bold text-[#C9C3B6]">
                  核心解法
                </dt>
                <dd className="col-span-8 text-[#EFEBE1] leading-[1.65] py-0.5">
                  {currentCase.solution}
                </dd>
              </div>
              <div className="py-3 border-b border-[#EFEBE1]/15 grid grid-cols-12 gap-3">
                <dt className="col-span-4 text-[13px] font-bold text-[#C9C3B6]">
                  交付成果
                </dt>
                <dd className="col-span-8 text-[#EFEBE1] leading-[1.65] py-0.5">
                  {currentCase.outcome}
                </dd>
              </div>
              <div className="py-3 border-b border-[#EFEBE1]/25 grid grid-cols-12 gap-3 tabular-nums">
                <dt className="col-span-4 text-[13px] font-bold text-[#C9C3B6]">
                  实证量度
                </dt>
                <dd className="col-span-8 text-[#EFEBE1] font-bold">
                  {currentCase.metricsBadge || currentCase.stage}
                </dd>
              </div>
            </dl>

            {/* Primary CTA + Next Story */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {currentCase.downloadHref ? (
                <>
                  <a
                    href={currentCase.downloadHref}
                    download={currentCase.downloadFilename}
                    className="min-h-[44px] px-5 inline-flex items-center gap-2 bg-[#A6342B] text-[#EFEBE1] border border-[#A6342B] font-bold text-[15px] hover:bg-[#8C2A22] transition-colors"
                  >
                    <DownloadSimple size={17} weight="bold" aria-hidden="true" />
                    <span>下载专项用研 PDF</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigateCase(currentCase)}
                    className="min-h-[44px] px-4 inline-flex items-center gap-2 border border-[#EFEBE1]/45 text-[#EFEBE1] font-bold text-[14px] hover:bg-[#EFEBE1] hover:text-[#141311] transition-colors cursor-pointer"
                  >
                    <span>进入边界总表</span>
                    <ArrowRight size={15} weight="bold" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  data-modal-enter-case="true"
                  onClick={() => onNavigateCase(currentCase)}
                  className="min-h-[44px] px-5 inline-flex items-center gap-2 bg-[#A6342B] text-[#EFEBE1] border border-[#A6342B] font-bold text-[15px] hover:bg-[#8C2A22] transition-colors cursor-pointer"
                >
                  <span>进入完整案例现场</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                data-modal-next="true"
                onClick={() => onSelectCase(nextCase.id)}
                className="min-h-[44px] px-4 inline-flex items-center gap-2 border border-[#EFEBE1]/35 text-[#EFEBE1] font-bold text-[14px] hover:border-[#EFEBE1] hover:bg-[#EFEBE1]/10 transition-colors cursor-pointer"
              >
                <span>下一个案例：{nextCase.code}</span>
                <ArrowRight size={14} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Column (7 cols / ~56%): 2.5D Darkroom Plate + Hotspot Pins + Crosshair */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div
              ref={stageRef}
              onPointerMove={handleStagePointerMove}
              onPointerLeave={() =>
                setPlateHover({ active: false, x: 50, y: 50, nx: 0, ny: 0 })
              }
              className="relative border border-[#EFEBE1]/25 bg-[#0D0D0C] p-3 sm:p-5 overflow-hidden"
            >
              {/* Architectural Crop Marks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-2 w-3 h-3 border-t border-l border-[#E05246]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 right-2 w-3 h-3 border-b border-r border-[#E05246]"
              />

              {/* Subtle 2.5D Parallax Image Layer */}
              <div
                className="relative aspect-[16/10] w-full overflow-hidden border border-[#EFEBE1]/15 bg-[#161513]"
                style={{
                  transform:
                    isReducedMotion || !plateHover.active
                      ? "none"
                      : `translate3d(${(-plateHover.nx * 8).toFixed(1)}px, ${(-plateHover.ny * 6).toFixed(1)}px, 0) scale(1.015)`,
                  transition: plateHover.active
                    ? "transform 140ms cubic-bezier(0.22, 1, 0.36, 1)"
                    : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <img
                  src={currentCase.coverImage}
                  alt={currentCase.coverAlt}
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none bg-[#0D0D0C]/15"
                />

                {/* 3 Interactive Darkroom Hotspot Pins */}
                {darkroom.pins.map((pin, idx) => {
                  const isPinActive = activePin?.id === pin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      data-modal-pin={pin.id}
                      aria-label={`查看设计决策标注 ${idx + 1}：${pin.title}`}
                      aria-pressed={isPinActive}
                      onClick={() => setActivePinId(pin.id)}
                      onMouseEnter={() => setActivePinId(pin.id)}
                      style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] lg:min-w-[34px] lg:min-h-[34px] lg:w-8 lg:h-8 inline-flex items-center justify-center font-mono text-[13px] font-bold tabular-nums border cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#EFEBE1] ${
                        isPinActive
                          ? "bg-[#A6342B] text-[#EFEBE1] border-2 border-[#EFEBE1]"
                          : "bg-[#141311] text-[#EFEBE1] border border-[#EFEBE1]/80 hover:bg-[#A6342B]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Subtle Vermilion Crosshair Reticle (Desktop fine pointer only) */}
              {plateHover.active && !isReducedMotion && (
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 border border-[#E05246]/80"
                  style={{ left: `${plateHover.x}%`, top: `${plateHover.y}%` }}
                >
                  <span className="absolute left-1/2 top-0 bottom-0 w-px bg-[#E05246]/55" />
                  <span className="absolute top-1/2 left-0 right-0 h-px bg-[#E05246]/55" />
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#C9C3B6]">
                <span>{darkroom.plateCaption}</span>
                <span className="font-mono tabular-nums text-[#B8B2A6]">
                  点击数字标点切换拆解
                </span>
              </div>
            </div>

            {/* High-Contrast Selected Hotspot Annotation Readout */}
            {activePin && (
              <div
                data-modal-pin-readout="true"
                className="border border-[#EFEBE1]/25 bg-[#141311] px-4 py-4 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="text-[15px] font-bold text-[#EFEBE1]">
                    {activePin.title}
                  </div>
                  <p className="mt-1 py-0.5 text-[15px] leading-[1.68] text-[#F0ECE3]">
                    {activePin.detail}
                  </p>
                </div>
                <span className="font-mono text-[13px] font-bold text-[#E05246] shrink-0 tabular-nums">
                  PIN 0{Math.max(1, darkroom.pins.findIndex((p) => p.id === activePin.id) + 1)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Index Switcher Across All 6 Items */}
        <div className="border-t border-[#EFEBE1]/20 pt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {ALL_ARCHIVE_CASES.map((item) => {
              const selected = item.id === currentCase.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectCase(item.id)}
                  className={`min-h-[44px] px-3 text-[13px] font-bold tabular-nums border transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#EFEBE1] text-[#141311] border-[#EFEBE1]"
                      : "bg-transparent text-[#DCD7CC] border-[#EFEBE1]/25 hover:border-[#EFEBE1]"
                  }`}
                >
                  {item.tabLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
