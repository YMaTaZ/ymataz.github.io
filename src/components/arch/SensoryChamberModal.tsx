import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Cube,
  Monitor,
  X,
} from "@phosphor-icons/react";
import {
  CHAMBER_WORKS,
  getChamberBySlug,
  type ChamberMotif,
} from "@/data/architectural";
import { soundEngine } from "@/lib/soundEngine";
import { cn } from "@/lib/utils";
import { ArchSculpture3D } from "@/components/arch/ArchSculpture3D";
import { useRouteTransition } from "@/components/arch/RouteTransitionCurtain";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";

interface SensoryChamberModalProps {
  activeSlug: string | null;
  onSelectSlug: (slug: string) => void;
  onClose: () => void;
}

function ChamberMotifCanvas({
  motif,
  accentHex,
  reducedMotion,
}: {
  motif: ChamberMotif;
  accentHex: string;
  reducedMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = (tMs: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.clearRect(0, 0, w, h);
      const t = reducedMotion ? 1.2 : tMs * 0.001;

      if (motif === "diagonal-beams") {
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const shift = Math.sin(t * 0.35 + i) * w * 0.03;
          const x0 = w * (0.28 + i * 0.16) + shift;
          const grad = ctx.createLinearGradient(x0, 0, x0 - w * 0.25, h);
          grad.addColorStop(0, "rgba(216,138,102,0.08)");
          grad.addColorStop(1, "rgba(216,138,102,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(x0, 0);
          ctx.lineTo(x0 + w * 0.08, 0);
          ctx.lineTo(x0 - w * 0.18, h);
          ctx.lineTo(x0 - w * 0.26, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (motif === "trace-nodes") {
        const yMid = h * 0.52;
        ctx.strokeStyle = "rgba(242,238,232,0.08)";
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.moveTo(w * 0.1, yMid);
        ctx.lineTo(w * 0.9, yMid);
        ctx.stroke();

        const pulseX = w * (0.1 + ((t * 0.14) % 0.8));
        ctx.fillStyle = accentHex;
        ctx.beginPath();
        ctx.arc(pulseX, yMid, 3 * dpr, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 4; i++) {
          const nx = w * (0.18 + i * 0.21);
          ctx.strokeStyle = "rgba(216,138,102,0.22)";
          ctx.strokeRect(nx - 6 * dpr, yMid - 6 * dpr, 12 * dpr, 12 * dpr);
        }
      } else if (motif === "vernier-ticks") {
        const base = h * 0.86;
        ctx.strokeStyle = "rgba(242,238,232,0.1)";
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.moveTo(0, base);
        ctx.lineTo(w, base);
        ctx.stroke();
        const offset = (t * 14) % (24 * dpr);
        for (let x = -offset; x < w; x += 24 * dpr) {
          const major = Math.round((x + offset) / (24 * dpr)) % 5 === 0;
          ctx.strokeStyle = major
            ? "rgba(216,138,102,0.24)"
            : "rgba(242,238,232,0.09)";
          ctx.beginPath();
          ctx.moveTo(x, base);
          ctx.lineTo(x, base - (major ? 18 : 8) * dpr);
          ctx.stroke();
        }
      } else if (motif === "stream-lines") {
        for (let row = 0; row < 6; row++) {
          const y = h * (0.18 + row * 0.13);
          const segW = w * 0.22;
          const x = ((t * (52 + row * 12) + row * 190) % (w + segW)) - segW;
          const grad = ctx.createLinearGradient(x, y, x + segW, y);
          grad.addColorStop(0, "rgba(216,138,102,0)");
          grad.addColorStop(0.5, "rgba(216,138,102,0.16)");
          grad.addColorStop(1, "rgba(216,138,102,0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2 * dpr;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + segW, y);
          ctx.stroke();
        }
      } else {
        // sun-motes
        for (let i = 0; i < 24; i++) {
          const mx = ((i * 83 + t * (8 + (i % 5) * 3)) % w);
          const my = ((i * 59 + Math.sin(t + i) * 18) % h);
          const r = (1.1 + (i % 3) * 0.7) * dpr;
          ctx.beginPath();
          ctx.arc(mx, my, r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(242,232,216,0.18)";
          ctx.fill();
        }
      }
    };

    if (reducedMotion) {
      draw(0);
      return;
    }

    let rafId = 0;
    const loop = (t: number) => {
      draw(t);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [motif, accentHex, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

export function SensoryChamberModal({
  activeSlug,
  onSelectSlug,
  onClose,
}: SensoryChamberModalProps) {
  const { stop, start, isReducedMotion } = useSmoothScroll();
  const { navigateWithCurtain } = useRouteTransition();

  const [viewMode, setViewMode] = useState<"monolith" | "screen">("monolith");
  const [imgFailed, setImgFailed] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const open = Boolean(activeSlug);
  const work = activeSlug ? getChamberBySlug(activeSlug) : CHAMBER_WORKS[0];

  useEffect(() => {
    setImgFailed(false);
  }, [activeSlug]);

  useEffect(() => {
    if (!open) return;
    stop();
    return () => {
      start();
    };
  }, [open, stop, start]);

  const currentIdx = CHAMBER_WORKS.findIndex((w) => w.slug === work.slug);
  const nextWork =
    CHAMBER_WORKS[(Math.max(0, currentIdx) + 1) % CHAMBER_WORKS.length];

  const handleEnterCase = () => {
    const path = work.routePath;
    const label = work.displayTitle;
    onClose();
    navigateWithCurtain(path, label);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          soundEngine.playTick();
          onClose();
        }
      }}
    >
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: isReducedMotion ? 0.01 : 0.25 }}
                className="fixed inset-0 z-50 bg-[#080706]/85 backdrop-blur-sm"
              />
            </Dialog.Overlay>

            <Dialog.Content
              ref={contentRef}
              tabIndex={-1}
              data-lenis-prevent
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                contentRef.current?.focus();
              }}
              onEscapeKeyDown={() => {
                soundEngine.playTick();
              }}
              className="fixed inset-0 z-50 overflow-y-auto focus:outline-none focus-visible:outline-none"
            >
              <motion.div
                initial={
                  isReducedMotion
                    ? { opacity: 0 }
                    : { clipPath: "inset(0 0 100% 0)" }
                }
                animate={
                  isReducedMotion
                    ? { opacity: 1 }
                    : { clipPath: "inset(0 0 0% 0)" }
                }
                exit={
                  isReducedMotion
                    ? { opacity: 0 }
                    : { clipPath: "inset(0 0 100% 0)" }
                }
                transition={{
                  duration: isReducedMotion ? 0.01 : 0.48,
                  ease: [0.77, 0, 0.18, 1],
                }}
                style={{ backgroundColor: work.theme.bg }}
                className="relative w-full min-h-full stone-dark text-[#F2EEE8] flex flex-col justify-between overflow-x-hidden"
              >
                {/* Chromatic radial darkroom illumination + environmental motif */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: work.theme.bgRadial }}
                />
                <ChamberMotifCanvas
                  motif={work.motif}
                  accentHex={work.theme.accent}
                  reducedMotion={isReducedMotion}
                />

                {/* Top Chamber Control Bar */}
                <div className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-14 pt-5 pb-4 border-b border-[#F2EEE8]/14 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#D88A66] truncate">
                      {work.catalogLabel}
                    </span>
                    <span className="hidden sm:inline-block px-2 py-0.5 border border-[#F2EEE8]/20 font-mono text-[11px] text-[#DCD5CB] tabular-nums">
                      {work.metricPill}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div
                      role="group"
                      aria-label="展室视图切换"
                      className="inline-flex border border-[#F2EEE8]/26 bg-[#0E0D0C]/85"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playHover();
                          setViewMode("monolith");
                        }}
                        className={cn(
                          "min-h-[44px] px-3 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#D88A66]",
                          viewMode === "monolith"
                            ? "bg-[#7D3D20] text-[#F2EEE8]"
                            : "text-[#DFD7CD] hover:text-[#F2EEE8]"
                        )}
                      >
                        <Cube size={14} weight="bold" aria-hidden="true" />
                        <span className="hidden sm:inline">3D MONOLITH</span>
                        <span className="sm:hidden">3D</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playHover();
                          setViewMode("screen");
                        }}
                        className={cn(
                          "min-h-[44px] px-3 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer border-l border-[#F2EEE8]/26 focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#D88A66]",
                          viewMode === "screen"
                            ? "bg-[#7D3D20] text-[#F2EEE8]"
                            : "text-[#DFD7CD] hover:text-[#F2EEE8]"
                        )}
                      >
                        <Monitor size={14} weight="bold" aria-hidden="true" />
                        <span className="hidden sm:inline">REAL SCREEN</span>
                        <span className="sm:hidden">UI</span>
                      </button>
                    </div>

                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="关闭感官展室"
                        className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 border border-[#F2EEE8]/28 bg-[#0E0D0C]/85 text-[#F2EEE8] hover:border-[#D88A66] hover:text-[#D88A66] font-mono text-[11px] tracking-[0.16em] uppercase transition-colors cursor-pointer"
                      >
                        <span className="hidden sm:inline">CLOSE</span>
                        <X size={16} weight="bold" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>
                </div>

                {/* Main Chamber Split: Left Editorial Specs + Right 3D Monolith / Real Product UI */}
                <div className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-14 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  {/* Left Column */}
                  <div className="lg:col-span-6 flex flex-col justify-between">
                    <div>
                      <Dialog.Title className="font-display font-extrabold uppercase tracking-[-0.04em] leading-[0.92] text-[clamp(34px,4.5vw,60px)] text-[#F2EEE8]">
                        {work.displayTitle}
                      </Dialog.Title>
                      <p className="mt-2.5 text-[18px] sm:text-[20px] font-semibold text-[#D88A66]">
                        {work.cnTitle}
                      </p>
                      <Dialog.Description className="mt-4 text-[14px] sm:text-[15px] leading-[1.7] text-[#DCD5CB] max-w-[560px]">
                        {work.poeticLead}
                      </Dialog.Description>
                    </div>

                    {/* 3 hairline SCOPE / METHOD / OUTCOME rows */}
                    <dl className="mt-7 border-b border-[#F2EEE8]/18">
                      {work.specs.map((row) => (
                        <div
                          key={row.label}
                          className="border-t border-[#F2EEE8]/18 py-3 grid grid-cols-1 sm:grid-cols-[96px_1fr] gap-1.5 sm:gap-4"
                        >
                          <dt className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#E29978]">
                            {row.label}
                          </dt>
                          <dd className="text-[13px] sm:text-[14px] text-[#F2EEE8] leading-[1.55]">
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {/* MicroLedger */}
                    <div className="mt-5 grid grid-cols-3 border border-[#F2EEE8]/16 divide-x divide-[#F2EEE8]/16 bg-[#0E0D0C]/75">
                      {work.microLedger.map((item) => (
                        <div key={item.label} className="px-3 py-2.5">
                          <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#CFC6BC]">
                            {item.label}
                          </div>
                          <div className="mt-0.5 font-mono text-[12px] font-semibold text-[#F2EEE8] tabular-nums truncate">
                            {item.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleEnterCase}
                        data-cursor="CASE"
                        className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 bg-[#7D3D20] border border-[#C07A58] text-[#F2EEE8] font-semibold text-[14px] hover:bg-[#693219] transition-colors cursor-pointer"
                      >
                        <span>进入完整案例 · ENTER CASE</span>
                        <ArrowRight size={15} weight="bold" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playHover();
                          onSelectSlug(nextWork.slug);
                        }}
                        className="min-h-[44px] px-4 py-2.5 inline-flex items-center gap-2 border border-[#F2EEE8]/28 bg-[#0E0D0C]/65 text-[#F2EEE8] font-mono text-[12px] tracking-[0.14em] uppercase hover:border-[#D88A66] hover:text-[#D88A66] transition-colors cursor-pointer"
                      >
                        <span>NEXT STORY ({nextWork.num})</span>
                        <ArrowRight size={14} weight="bold" aria-hidden="true" />
                      </button>

                      {work.liveUrl && (
                        <a
                          href={work.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 border border-[#F2EEE8]/24 bg-[#0E0D0C]/65 text-[#F2EEE8] text-[13px] hover:border-[#D88A66] hover:text-[#D88A66] transition-colors"
                        >
                          <span>访问线上版</span>
                          <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                        </a>
                      )}

                      {work.repoUrl && (
                        <a
                          href={work.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 border border-[#F2EEE8]/24 bg-[#0E0D0C]/65 text-[#F2EEE8] text-[13px] hover:border-[#D88A66] hover:text-[#D88A66] transition-colors"
                        >
                          <span>GitHub 仓库</span>
                          <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Explicit-Height 3D Monolith OR Real Screen UI */}
                  <div className="lg:col-span-6 h-[360px] sm:h-[440px] lg:h-[520px] w-full">
                    {viewMode === "monolith" ? (
                      <div className="relative w-full h-full border border-[#F2EEE8]/16 bg-[#0B0A09]/70 flex flex-col justify-between overflow-hidden">
                        <div className="relative flex-1 min-h-0">
                          <ArchSculpture3D
                            mode="chamber"
                            preset={work.sculpture}
                            accentHex={work.theme.accent}
                            fallbackImage={work.coverImage}
                            fallbackAlt={work.coverAlt}
                          />
                        </div>
                        <div className="px-4 py-2.5 border-t border-[#F2EEE8]/14 flex items-center justify-between gap-4 bg-[#12100E]">
                          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#CFC6BC]">
                            PROCEDURAL PBR MONOLITH · DRAG TO ORBIT
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#E29978] shrink-0">
                            {work.sculpture}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="relative w-full h-full border border-[#F2EEE8]/18 bg-[#0E0D0C] flex flex-col justify-between overflow-hidden">
                        <div className="relative flex-1 min-h-0 flex items-center justify-center p-3 sm:p-5 bg-[#0A0908]">
                          {!imgFailed ? (
                            <img
                              src={work.coverImage}
                              alt={work.coverAlt}
                              onError={() => setImgFailed(true)}
                              className="max-w-full max-h-full w-auto h-auto object-contain"
                            />
                          ) : (
                            <div className="font-mono text-[12px] text-[#CFC6BC]">
                              {work.coverAlt}
                            </div>
                          )}
                        </div>
                        <div className="px-4 py-2.5 border-t border-[#F2EEE8]/14 flex items-center justify-between gap-4 bg-[#12100E]">
                          <span className="text-[12px] text-[#F2EEE8] truncate">
                            {work.coverAlt}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#E29978] shrink-0">
                            REAL ARTIFACT
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
