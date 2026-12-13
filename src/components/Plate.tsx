import { MagnifyingGlassPlus } from "@phosphor-icons/react";
import { useLightbox, type LightboxImageItem } from "./Lightbox";

interface PlateProps {
  src: string;
  fullSrc?: string;
  alt: string;
  caption?: string;
  dark?: boolean;
  flush?: boolean;
  cover?: boolean;
  priority?: boolean;
  aspectClass?: string;
  className?: string;
  gallery?: LightboxImageItem[];
}

export function Plate({
  src,
  fullSrc,
  alt,
  caption,
  dark = false,
  flush = false,
  cover = false,
  priority = false,
  aspectClass = "",
  className = "",
  gallery,
}: PlateProps) {
  const { openLightbox } = useLightbox();

  const handleOpen = () => {
    openLightbox({ src, fullSrc, alt, caption }, gallery);
  };

  return (
    <figure className={`border-t-[1.5px] border-rule pt-3 flex flex-col ${className}`}>
      <button
        type="button"
        onClick={handleOpen}
        aria-label={`放大查看图版：${alt}`}
        className={`group relative w-full text-left border border-rule-mid overflow-hidden cursor-zoom-in ${
          dark ? "bg-stage-dark" : "bg-plate"
        } ${flush ? "p-0" : "p-2 sm:p-3"} ${aspectClass}`}
      >
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : undefined}
          className={`w-full block transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02] ${
            cover ? "h-full object-cover" : "h-auto object-contain mx-auto"
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 text-[13px] font-bold border opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 ${
            dark
              ? "bg-[#141311] text-[#EFEBE1] border-[#EFEBE1]/35"
              : "bg-[#F4F0E7] text-[#1C1B19] border-rule"
          }`}
        >
          <MagnifyingGlassPlus size={14} weight="regular" />
          <span>放大</span>
        </span>
      </button>
      {caption && (
        <figcaption className="mt-2.5 text-[13px] leading-[1.55] text-ink-body">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
