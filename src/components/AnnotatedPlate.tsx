import { useState } from "react";
import { MagnifyingGlassPlus } from "@phosphor-icons/react";
import { useLightbox } from "./Lightbox";

export interface PinItem {
  id: string;
  xPercent: number;
  yPercent: number;
  title: string;
  desc: string;
}

interface AnnotatedPlateProps {
  src: string;
  fullSrc?: string;
  alt: string;
  caption: string;
  aspectRatio: string;
  pins: PinItem[];
  dark?: boolean;
  priority?: boolean;
  className?: string;
}

export function AnnotatedPlate({
  src,
  fullSrc,
  alt,
  caption,
  aspectRatio,
  pins,
  dark = false,
  priority = false,
  className = "",
}: AnnotatedPlateProps) {
  const [activeId, setActiveId] = useState<string>(pins[0]?.id ?? "");
  const { openLightbox } = useLightbox();

  return (
    <figure className={`border-t-[1.5px] border-rule pt-3 flex flex-col ${className}`}>
      <div
        className={`border border-rule-mid p-2.5 sm:p-3 ${
          dark ? "bg-stage-dark" : "bg-plate"
        }`}
      >
        <div
          className="relative w-full overflow-hidden"
          style={{ aspectRatio }}
        >
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            fetchPriority={priority ? "high" : undefined}
            className="w-full h-full object-fill block cursor-zoom-in"
            onClick={() => openLightbox({ src, fullSrc, alt, caption })}
          />

          {pins.map((pin) => {
            const active = activeId === pin.id;
            return (
              <button
                key={pin.id}
                type="button"
                aria-pressed={active}
                aria-label={`解剖节点 ${pin.id}：${pin.title}，${pin.desc}`}
                onClick={() => setActiveId(pin.id)}
                onMouseEnter={() => setActiveId(pin.id)}
                style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-[13px] font-bold tabular-nums border-[1.5px] cursor-pointer transition-transform duration-150 ${
                  active
                    ? "bg-accent text-paper border-paper scale-110 z-20"
                    : "bg-ink-title text-paper border-paper hover:bg-accent z-10"
                }`}
              >
                {pin.id}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => openLightbox({ src, fullSrc, alt, caption })}
            aria-label={`放大查看：${alt}`}
            className={`absolute top-2 right-2 min-h-[36px] px-2.5 inline-flex items-center gap-1.5 text-[13px] font-bold border cursor-pointer transition-colors ${
              dark
                ? "bg-stage-dark/90 text-paper border-paper/30 hover:bg-accent hover:border-accent"
                : "bg-paper/95 text-ink-title border-rule hover:bg-accent hover:text-paper hover:border-accent"
            }`}
          >
            <MagnifyingGlassPlus size={14} weight="regular" aria-hidden="true" />
            <span>放大</span>
          </button>
        </div>

        <div
          className={`mt-3 pt-3 border-t grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${
            dark ? "border-paper/15" : "border-rule-soft"
          }`}
        >
          {pins.map((pin) => {
            const active = activeId === pin.id;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => setActiveId(pin.id)}
                onMouseEnter={() => setActiveId(pin.id)}
                aria-pressed={active}
                className={`text-left p-2 border transition-colors cursor-pointer ${
                  dark
                    ? active
                      ? "bg-paper/12 border-accent text-paper"
                      : "bg-transparent border-paper/15 text-paper/85 hover:border-paper/40"
                    : active
                    ? "bg-paper border-accent text-ink-title"
                    : "bg-transparent border-rule-soft text-ink-body hover:border-rule"
                }`}
              >
                <div className="flex items-baseline gap-2">
                  <span
                    className={`inline-flex items-center justify-center w-5 h-5 text-[13px] font-bold tabular-nums shrink-0 ${
                      active
                        ? "bg-accent text-paper"
                        : dark
                        ? "bg-paper/20 text-paper"
                        : "bg-ink-title text-paper"
                    }`}
                  >
                    {pin.id}
                  </span>
                  <span className="text-[14px] font-bold">{pin.title}</span>
                </div>
                <p
                  className={`mt-1 text-[13px] leading-[1.45] pl-7 ${
                    dark ? "text-paper/80" : "text-ink-muted"
                  }`}
                >
                  {pin.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <figcaption className="mt-2.5 text-[13px] leading-[1.55] text-ink-body">
        {caption}
      </figcaption>
    </figure>
  );
}
