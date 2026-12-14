import { useState } from "react";
import { ArrowRight, ArrowUpRight, DownloadSimple } from "@phosphor-icons/react";
import { CHAMBER_WORKS, type ChamberWork } from "@/data/architectural";
import { DOWNLOAD_ASSETS, PROFILE } from "@/data/profile";
import { soundEngine } from "@/lib/soundEngine";
import { cn } from "@/lib/utils";
import { EmailCopyButton } from "@/components/EmailCopyButton";
import { ShutterWordmark } from "@/components/arch/ShutterWordmark";
import { useRouteTransition } from "@/components/arch/RouteTransitionCurtain";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";

interface ArchiveFinaleProps {
  onOpenChamber: (slug: string) => void;
}

export function ArchiveFinale({ onOpenChamber }: ArchiveFinaleProps) {
  const { isReducedMotion } = useSmoothScroll();
  const { navigateWithCurtain } = useRouteTransition();

  const [previewWork, setPreviewWork] = useState<ChamberWork>(CHAMBER_WORKS[0]);
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});
  const [failedPosters, setFailedPosters] = useState<Record<string, boolean>>({});

  const previewVideoFailed = Boolean(failedVideos[previewWork.slug]);
  const previewPosterFailed = Boolean(failedPosters[previewWork.slug]);

  return (
    <section
      id="index"
      data-nav-tone="dark"
      className="relative bg-[#0E0D0C] text-[#F2EEE8] stone-dark border-t border-[#F2EEE8]/14 pt-20 sm:pt-24 pb-10"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 xl:pr-28">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2EEE8]/16 pb-4">
          <h2 className="font-mono text-[12px] tracking-[0.2em] uppercase text-[#D88A66]">
            03 / ARCHIVE INDEX · 全部项目与 PDF 归档
          </h2>
          <span className="font-mono text-[12px] tracking-[0.16em] text-[#A89F95] tabular-nums">
            5 MONOGRAPHS · 2 PDFS
          </span>
        </div>

        {/* 12-Col Index & Vignette Preview */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 9 cols: Unboxed hairline index of all 5 cases + 2 real PDF downloads */}
          <div className="lg:col-span-9">
            <div className="border-b border-[#F2EEE8]/16">
              {CHAMBER_WORKS.map((work) => {
                const isActive = previewWork.slug === work.slug;
                return (
                  <div
                    key={work.slug}
                    onMouseEnter={() => {
                      if (previewWork.slug !== work.slug) {
                        soundEngine.playHover();
                        setPreviewWork(work);
                      }
                    }}
                    onFocus={() => setPreviewWork(work)}
                    className={cn(
                      "border-t border-[#F2EEE8]/16 py-4 transition-colors",
                      isActive ? "bg-[#161412]/70" : "hover:bg-[#161412]/45"
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2">
                      <a
                        href={work.routePath}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateWithCurtain(work.routePath, work.displayTitle);
                        }}
                        data-cursor="CASE"
                        className="min-h-[44px] flex-1 flex flex-wrap items-baseline gap-x-4 gap-y-1 group"
                      >
                        <span
                          className={cn(
                            "font-mono text-[12px] tracking-[0.16em] tabular-nums",
                            isActive ? "text-[#D88A66]" : "text-[#A89F95]"
                          )}
                        >
                          {work.num}
                        </span>
                        <span className="font-display font-bold text-[19px] sm:text-[22px] tracking-tight text-[#F2EEE8] group-hover:text-[#D88A66] transition-colors">
                          {work.cnTitle}
                        </span>
                        <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#A89F95]">
                          {work.displayTitle}
                        </span>
                      </a>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="hidden md:inline-block font-mono text-[11px] text-[#A89F95] tabular-nums">
                          {work.metricPill}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playTransition();
                            onOpenChamber(work.slug);
                          }}
                          className="min-h-[44px] px-3 border border-[#F2EEE8]/18 font-mono text-[11px] tracking-[0.12em] uppercase text-[#DCD5CB] hover:border-[#D88A66] hover:text-[#D88A66] transition-colors cursor-pointer"
                        >
                          CHAMBER
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigateWithCurtain(work.routePath, work.displayTitle)
                          }
                          aria-label={`进入 ${work.cnTitle} 完整案例`}
                          className="min-h-[44px] px-3 inline-flex items-center gap-1 border border-[#C07A58]/60 text-[#F2EEE8] font-mono text-[11px] tracking-[0.12em] uppercase hover:bg-[#924B2B] hover:border-[#924B2B] transition-colors cursor-pointer"
                        >
                          <span>CASE</span>
                          <ArrowRight size={13} weight="bold" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 2 Real PDF Downloads (4.71 MB & 1.58 MB) */}
            <div className="mt-10">
              <div className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#A89F95] mb-3">
                PDF DOSSIER DOWNLOADS · 离线评审文件
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DOWNLOAD_ASSETS.map((asset) => (
                  <a
                    key={asset.id}
                    href={asset.href}
                    download={asset.filename}
                    onClick={() => soundEngine.playTick()}
                    data-cursor="PDF"
                    className="min-h-[76px] p-4 border border-[#F2EEE8]/18 bg-[#161412]/70 hover:border-[#D88A66] transition-colors flex items-start justify-between gap-4 group"
                  >
                    <div className="min-w-0">
                      <div className="text-[15px] font-semibold text-[#F2EEE8] group-hover:text-[#D88A66] transition-colors">
                        {asset.title}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-[#A89F95] tabular-nums">
                        {asset.pages} · {asset.size}
                      </div>
                    </div>
                    <span className="min-h-[36px] min-w-[36px] border border-[#C07A58] text-[#D88A66] group-hover:bg-[#924B2B] group-hover:text-[#F2EEE8] inline-flex items-center justify-center shrink-0 transition-colors">
                      <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right 3 cols: Silent vignette preview playing hovered work's looping film / cover preview */}
          <div className="lg:col-span-3 lg:sticky lg:top-24">
            <div className="border border-[#F2EEE8]/16 bg-[#161412]">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0908]">
                {!previewVideoFailed && !isReducedMotion ? (
                  <video
                    key={previewWork.filmSrc}
                    src={previewWork.filmSrc}
                    poster={
                      previewPosterFailed
                        ? previewWork.coverImage
                        : previewWork.filmPoster
                    }
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    onError={() =>
                      setFailedVideos((prev) => ({
                        ...prev,
                        [previewWork.slug]: true,
                      }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={
                      previewPosterFailed
                        ? previewWork.coverImage
                        : previewWork.filmPoster
                    }
                    alt={previewWork.coverAlt}
                    onError={() =>
                      setFailedPosters((prev) => ({
                        ...prev,
                        [previewWork.slug]: true,
                      }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0D0C]/70 via-transparent to-transparent"
                />
                <span className="absolute top-2.5 left-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[#D88A66] bg-[#0E0D0C]/80 px-2 py-0.5 tabular-nums">
                  PREVIEW · {previewWork.num}
                </span>
              </div>

              <div className="p-3.5 border-t border-[#F2EEE8]/14">
                <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#D88A66]">
                  {previewWork.catalogLabel}
                </div>
                <div className="mt-1 font-display font-bold text-[15px] text-[#F2EEE8]">
                  {previewWork.displayTitle}
                </div>
                <div className="mt-0.5 text-[13px] text-[#DCD5CB] line-clamp-2">
                  {previewWork.cnTitle}
                </div>
                <div className="mt-2.5 pt-2.5 border-t border-[#F2EEE8]/10 font-mono text-[11px] text-[#A89F95] tabular-nums">
                  {previewWork.metricPill}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Monumental 94%-width Archivo Extrabold Shutter Wordmark */}
      <div className="mt-14 sm:mt-20">
        <ShutterWordmark />
      </div>

      {/* Minimal Architectural Footer */}
      <footer className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 xl:pr-28 pt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-[13px] text-[#A89F95]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-display font-bold tracking-[0.12em] uppercase text-[#F2EEE8]">
            {PROFILE.nameEn}
          </span>
          <span aria-hidden="true" className="text-[#F2EEE8]/25">
            |
          </span>
          <EmailCopyButton theme="dark" compact />
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] tracking-[0.12em] uppercase">
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-1 text-[#DCD5CB] hover:text-[#D88A66] transition-colors"
          >
            <span>GITHUB</span>
            <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
          </a>

          {DOWNLOAD_ASSETS.map((asset, idx) => (
            <a
              key={asset.id}
              href={asset.href}
              download={asset.filename}
              className="min-h-[44px] inline-flex items-center gap-1 text-[#DCD5CB] hover:text-[#D88A66] transition-colors"
            >
              <span>
                PDF 0{idx + 1} ({asset.size})
              </span>
            </a>
          ))}

          <span className="text-[#A89F95] tabular-nums">© 2026</span>
        </div>
      </footer>
    </section>
  );
}
