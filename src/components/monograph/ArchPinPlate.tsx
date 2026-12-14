import { useState } from "react";
import { MagnifyingGlassPlus } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useMonographTone, type MonographTone } from "./MonographLayout";
import { MonographLightbox } from "./MonographLightbox";

export interface PinItem {
  id: string;
  xPercent: number;
  yPercent: number;
  title: string;
  desc: string;
}

export interface ArchPinPlateProps {
  src: string;
  fullSrc?: string;
  alt: string;
  aspectRatio: string;
  pins: PinItem[];
  caption?: string;
  plateCode?: string;
  tone?: MonographTone;
  dark?: boolean;
  className?: string;
}

export function ArchPinPlate({
  src,
  fullSrc,
  alt,
  aspectRatio,
  pins,
  caption,
  plateCode,
  tone,
  dark,
  className,
}: ArchPinPlateProps) {
  const inheritedTone = useMonographTone();
  const activeTone: MonographTone = tone ?? (dark ? "dark" : inheritedTone);
  const isLight = activeTone === "light";

  const [activeId, setActiveId] = useState<string>(pins[0]?.id ?? "");
  const [open, setOpen] = useState(false);

  const activePin = pins.find((p) => p.id === activeId) ?? pins[0];

  return (
    <figure className={cn("w-full", className)}>
      {/* Interactive Plate with Terracotta-Copper Calibration Pins */}
      <div
        className={cn(
          "relative w-full overflow-hidden border",
          isLight
            ? "bg-[#F6F2EB] border-[#C07A58]/40"
            : "bg-[#161412] border-[#F2EEE8]/18"
        )}
        style={{ aspectRatio }}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover block"
        />

        {pins.map((pin) => {
          const active = pin.id === activePin?.id;
          return (
            <button
              key={pin.id}
              type="button"
              aria-label={`解剖节点 ${pin.id}：${pin.title}`}
              aria-pressed={active}
              onClick={() => setActiveId(pin.id)}
              style={{
                left: `${pin.xPercent}%`,
                top: `${pin.yPercent}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer group focus-visible:outline-none"
            >
              <span
                className={cn(
                  "w-8 h-8 flex items-center justify-center font-mono text-[12px] font-bold tabular-nums border-2 border-[#0E0D0C] transition-transform",
                  active
                    ? "bg-[#7D3D20] text-[#F2EEE8] ring-1 ring-[#D88A66] scale-110"
                    : "bg-[#0E0D0C] text-[#F2EEE8] ring-1 ring-[#C07A58] group-hover:bg-[#7D3D20]"
                )}
              >
                {pin.id}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Pin Calibration Readout Strip + Pin Switcher + ZOOM */}
      <div
        className={cn(
          "mt-3 border-t pt-3",
          isLight ? "border-[#C07A58]/50" : "border-[#D88A66]/40"
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          {activePin && (
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={cn(
                    "font-mono text-[11px] uppercase tracking-[0.14em] px-2 py-0.5 font-medium tabular-nums",
                    isLight
                      ? "bg-[#7A3B1E] text-[#F6F2EB]"
                      : "bg-[#D88A66] text-[#0E0D0C]"
                  )}
                >
                  NODE 0{activePin.id}
                </span>
                <span
                  className={cn(
                    "text-[15px] font-bold",
                    isLight ? "text-[#15120F]" : "text-[#F2EEE8]"
                  )}
                >
                  {activePin.title}
                </span>
              </div>
              <p
                className={cn(
                  "mt-1.5 text-[14px] leading-[1.62]",
                  isLight ? "text-[#2E2823]" : "text-[#D8D1C7]"
                )}
              >
                {activePin.desc}
              </p>
            </div>
          )}

          <button
            type="button"
            aria-label={`放大查看 ${alt}`}
            onClick={() => setOpen(true)}
            className={cn(
              "min-h-[44px] px-3 shrink-0 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] border transition-colors cursor-pointer",
              isLight
                ? "border-[#15120F]/25 text-[#15120F] hover:border-[#7A3B1E] hover:text-[#7A3B1E]"
                : "border-[#F2EEE8]/25 text-[#F2EEE8] hover:border-[#D88A66] hover:text-[#D88A66]"
            )}
          >
            <MagnifyingGlassPlus size={14} weight="bold" aria-hidden="true" />
            <span>原图放大</span>
          </button>
        </div>

        {/* Pin Legend Pills */}
        {pins.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {pins.map((pin) => {
              const active = pin.id === activePin?.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActiveId(pin.id)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] px-3 inline-flex items-center gap-2 text-[13px] border transition-colors cursor-pointer",
                    active
                      ? isLight
                        ? "border-[#7A3B1E] bg-[#F6F2EB] text-[#15120F] font-bold"
                        : "border-[#D88A66] bg-[#161412] text-[#F2EEE8] font-bold"
                      : isLight
                      ? "border-[#15120F]/22 text-[#3D3630] hover:border-[#15120F]"
                      : "border-[#F2EEE8]/22 text-[#B8AFA5] hover:border-[#F2EEE8]/50 hover:text-[#F2EEE8]"
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[11px] tabular-nums",
                      isLight ? "text-[#7A3B1E]" : "text-[#D88A66]"
                    )}
                  >
                    0{pin.id}
                  </span>
                  <span>{pin.title}</span>
                </button>
              );
            })}
          </div>
        )}

        {caption && (
          <figcaption
            className={cn(
              "mt-3 text-[13px] leading-relaxed",
              isLight ? "text-[#3D3630]" : "text-[#B8AFA5]"
            )}
          >
            {plateCode && (
              <span
                className={cn(
                  "font-mono text-[11px] uppercase tracking-[0.12em] mr-2",
                  isLight ? "text-[#7A3B1E]" : "text-[#D88A66]"
                )}
              >
                {plateCode}
              </span>
            )}
            {caption}
          </figcaption>
        )}
      </div>

      <MonographLightbox
        open={open}
        onOpenChange={setOpen}
        items={[{ src, fullSrc, alt, caption, plateCode }]}
        index={0}
        onIndexChange={() => {}}
      />
    </figure>
  );
}
