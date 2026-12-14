import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowRight,
  CornersIn,
  CornersOut,
  X,
} from "@phosphor-icons/react";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";
import { cn } from "@/lib/utils";

export interface MonographGalleryItem {
  src: string;
  fullSrc?: string;
  alt: string;
  caption?: string;
  plateCode?: string;
}

interface MonographLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: MonographGalleryItem[];
  index: number;
  onIndexChange: (index: number) => void;
}

export function MonographLightbox({
  open,
  onOpenChange,
  items,
  index,
  onIndexChange,
}: MonographLightboxProps) {
  const [zoomMode, setZoomMode] = useState<"fit" | "native">("fit");
  const { stop, start } = useSmoothScroll();

  const total = items.length;
  const safeIdx = total > 0 ? ((index % total) + total) % total : 0;
  const current = items[safeIdx];

  useEffect(() => {
    if (!open) {
      setZoomMode("fit");
      return;
    }
    stop();
    return () => {
      start();
    };
  }, [open, stop, start]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && total > 1) {
        e.preventDefault();
        onIndexChange((safeIdx - 1 + total) % total);
      } else if (e.key === "ArrowRight" && total > 1) {
        e.preventDefault();
        onIndexChange((safeIdx + 1) % total);
      } else if (e.key === "z" || e.key === "Z") {
        setZoomMode((m) => (m === "fit" ? "native" : "fit"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, safeIdx, total, onIndexChange]);

  if (!current) return null;

  const activeSrc = current.fullSrc || current.src;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0E0D0C]/96 backdrop-blur-md" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col bg-[#0E0D0C] text-[#F2EEE8] stone-dark outline-none"
        >
          <Dialog.Title className="sr-only">
            {current.alt || "高清图版细读灯箱"}
          </Dialog.Title>

          {/* Top Darkroom Toolbar */}
          <div className="h-16 shrink-0 border-b border-[#F2EEE8]/15 px-4 sm:px-6 flex items-center justify-between gap-4 bg-[#161412]">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-[12px] tracking-[0.14em] uppercase text-[#D88A66] shrink-0 tabular-nums">
                {current.plateCode || "PLATE"}
                {total > 1 ? ` · 0${safeIdx + 1} / 0${total}` : ""}
              </span>
              <span className="text-[13px] text-[#A89F95] truncate hidden sm:inline">
                {current.alt}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* FIT / 100% Native Toggle */}
              <div
                role="group"
                aria-label="图版缩放模式"
                className="inline-flex border border-[#F2EEE8]/25"
              >
                <button
                  type="button"
                  aria-pressed={zoomMode === "fit"}
                  onClick={() => setZoomMode("fit")}
                  className={cn(
                    "min-h-[44px] px-3 inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.08em] cursor-pointer transition-colors",
                    zoomMode === "fit"
                      ? "bg-[#D88A66] text-[#0E0D0C] font-medium"
                      : "bg-transparent text-[#F2EEE8] hover:text-[#D88A66]"
                  )}
                >
                  <CornersIn size={14} weight="bold" aria-hidden="true" />
                  <span>FIT</span>
                </button>
                <button
                  type="button"
                  aria-pressed={zoomMode === "native"}
                  onClick={() => setZoomMode("native")}
                  className={cn(
                    "min-h-[44px] px-3 inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.08em] cursor-pointer transition-colors border-l border-[#F2EEE8]/25",
                    zoomMode === "native"
                      ? "bg-[#D88A66] text-[#0E0D0C] font-medium"
                      : "bg-transparent text-[#F2EEE8] hover:text-[#D88A66]"
                  )}
                >
                  <CornersOut size={14} weight="bold" aria-hidden="true" />
                  <span>100% 原尺寸</span>
                </button>
              </div>

              {total > 1 && (
                <div className="inline-flex border border-[#F2EEE8]/25">
                  <button
                    type="button"
                    aria-label="上一张图版"
                    onClick={() => onIndexChange((safeIdx - 1 + total) % total)}
                    className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center text-[#F2EEE8] hover:text-[#D88A66] cursor-pointer transition-colors"
                  >
                    <ArrowLeft size={16} weight="bold" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="下一张图版"
                    onClick={() => onIndexChange((safeIdx + 1) % total)}
                    className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center text-[#F2EEE8] hover:text-[#D88A66] border-l border-[#F2EEE8]/25 cursor-pointer transition-colors"
                  >
                    <ArrowRight size={16} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              )}

              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="关闭灯箱"
                  className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 border border-[#F2EEE8]/30 text-[#F2EEE8] hover:border-[#D88A66] hover:text-[#D88A66] font-mono text-[12px] uppercase tracking-[0.1em] cursor-pointer transition-colors"
                >
                  <X size={15} weight="bold" aria-hidden="true" />
                  <span>ESC</span>
                </button>
              </Dialog.Close>
            </div>
          </div>

          {/* Main Image Viewport */}
          <div
            data-lenis-prevent
            className={cn(
              "flex-1 min-h-0 relative",
              zoomMode === "fit"
                ? "flex items-center justify-center p-4 sm:p-8 overflow-hidden"
                : "overflow-auto p-6 sm:p-10"
            )}
          >
            <img
              src={activeSrc}
              alt={current.alt}
              onClick={() =>
                setZoomMode((m) => (m === "fit" ? "native" : "fit"))
              }
              title={
                zoomMode === "fit"
                  ? "点击切换 100% 原尺寸滚动细读"
                  : "点击切回适应屏幕视图"
              }
              className={cn(
                "select-none border border-[#F2EEE8]/15",
                zoomMode === "fit"
                  ? "max-w-full max-h-full w-auto h-auto object-contain cursor-zoom-in"
                  : "w-auto h-auto max-w-none mx-auto block cursor-zoom-out"
              )}
            />
          </div>

          {/* Bottom Caption & Controls */}
          <div className="shrink-0 border-t border-[#F2EEE8]/15 bg-[#161412] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] sm:text-[14px] text-[#F2EEE8] leading-relaxed">
              {current.caption || current.alt}
            </p>
            <span className="font-mono text-[11px] text-[#A89F95] shrink-0">
              {zoomMode === "native"
                ? "1:1 原像素滚动模式 · 点击图版切回 FIT"
                : "点击图版或按 Z 切换 100% 原像素滚动"}
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
