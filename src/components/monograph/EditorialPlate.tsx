import { useState } from "react";
import { MagnifyingGlassPlus } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useMonographTone, type MonographTone } from "./MonographLayout";
import {
  MonographLightbox,
  type MonographGalleryItem,
} from "./MonographLightbox";

export interface EditorialPlateProps {
  src: string;
  fullSrc?: string;
  alt: string;
  caption?: string;
  plateCode?: string;
  aspectRatio?: string;
  cover?: boolean;
  tone?: MonographTone;
  gallery?: MonographGalleryItem[];
  initialGalleryIndex?: number;
  className?: string;
  imgClassName?: string;
}

export function EditorialPlate({
  src,
  fullSrc,
  alt,
  caption,
  plateCode,
  aspectRatio,
  cover = false,
  tone,
  gallery,
  initialGalleryIndex = 0,
  className,
  imgClassName,
}: EditorialPlateProps) {
  const inheritedTone = useMonographTone();
  const activeTone = tone ?? inheritedTone;
  const isLight = activeTone === "light";

  const [open, setOpen] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(initialGalleryIndex);

  const items: MonographGalleryItem[] =
    gallery && gallery.length > 0
      ? gallery
      : [{ src, fullSrc, alt, caption, plateCode }];

  const openModal = () => {
    setGalleryIdx(initialGalleryIndex);
    setOpen(true);
  };

  return (
    <figure className={cn("group", className)}>
      {/* Unboxed Architectural Gallery Mount */}
      <button
        type="button"
        onClick={openModal}
        aria-label={`放大查看 ${alt}`}
        className={cn(
          "block w-full text-left relative overflow-hidden border transition-colors cursor-zoom-in",
          isLight
            ? "bg-[#F6F2EB] border-[#C07A58]/45 hover:border-[#7A3B1E]"
            : "bg-[#161412] border-[#F2EEE8]/16 hover:border-[#D88A66]"
        )}
        style={aspectRatio ? { aspectRatio } : undefined}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={cn(
            "w-full block",
            aspectRatio ? "h-full" : "h-auto",
            cover ? "object-cover" : "object-contain",
            imgClassName
          )}
        />
      </button>

      {/* Quiet Copper Hairline Caption & Explicit ZOOM Trigger */}
      <figcaption
        className={cn(
          "mt-2.5 pt-2.5 border-t flex items-start justify-between gap-4",
          isLight ? "border-[#C07A58]/45" : "border-[#D88A66]/35"
        )}
      >
        <div className="min-w-0">
          {plateCode && (
            <span
              className={cn(
                "font-mono text-[11px] uppercase tracking-[0.12em] mr-2 font-medium",
                isLight ? "text-[#7A3B1E]" : "text-[#D88A66]"
              )}
            >
              {plateCode}
            </span>
          )}
          {caption && (
            <span
              className={cn(
                "text-[13px] leading-[1.6]",
                isLight ? "text-[#3D3630]" : "text-[#B8AFA5]"
              )}
            >
              {caption}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={openModal}
          className={cn(
            "min-h-[44px] px-2.5 shrink-0 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] border transition-colors cursor-pointer",
            isLight
              ? "border-[#15120F]/25 text-[#15120F] hover:border-[#7A3B1E] hover:text-[#7A3B1E] bg-[#F6F2EB]"
              : "border-[#F2EEE8]/25 text-[#F2EEE8] hover:border-[#D88A66] hover:text-[#D88A66] bg-[#161412]"
          )}
        >
          <MagnifyingGlassPlus size={14} weight="bold" aria-hidden="true" />
          <span>放大</span>
        </button>
      </figcaption>

      <MonographLightbox
        open={open}
        onOpenChange={setOpen}
        items={items}
        index={galleryIdx}
        onIndexChange={setGalleryIdx}
      />
    </figure>
  );
}
