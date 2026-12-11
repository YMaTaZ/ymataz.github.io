import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowsIn,
  ArrowsOut,
  X,
} from "@phosphor-icons/react";
import { useSmoothScroll } from "./spatial/SmoothScrollProvider";

export interface LightboxImageItem {
  src: string;
  fullSrc?: string;
  alt: string;
  caption?: string;
}

interface LightboxContextValue {
  openLightbox: (item: LightboxImageItem, gallery?: LightboxImageItem[]) => void;
}

const LightboxContext = createContext<LightboxContextValue | null>(null);

export function useLightbox() {
  const ctx = useContext(LightboxContext);
  if (!ctx) {
    throw new Error("useLightbox must be used inside LightboxProvider");
  }
  return ctx;
}

export function LightboxProvider({ children }: { children: ReactNode }) {
  const { stop, start } = useSmoothScroll();
  const [gallery, setGallery] = useState<LightboxImageItem[]>([]);
  const [index, setIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [actualSize, setActualSize] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const openLightbox = useCallback(
    (item: LightboxImageItem, items?: LightboxImageItem[]) => {
      openerRef.current = document.activeElement as HTMLElement | null;
      const list = items && items.length > 0 ? items : [item];
      const idx = Math.max(
        0,
        list.findIndex((x) => x.src === item.src && x.alt === item.alt)
      );
      setGallery(list);
      setIndex(idx);
      setActualSize(false);
      setIsOpen(true);
    },
    []
  );

  const closeLightbox = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => {
      openerRef.current?.focus();
    });
  }, []);

  const showPrev = useCallback(() => {
    setIndex((i) => (i - 1 + gallery.length) % gallery.length);
    setActualSize(false);
  }, [gallery.length]);

  const showNext = useCallback(() => {
    setIndex((i) => (i + 1) % gallery.length);
    setActualSize(false);
  }, [gallery.length]);

  useEffect(() => {
    if (!isOpen) return;
    stop();
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft" && gallery.length > 1) {
        e.preventDefault();
        showPrev();
      } else if (e.key === "ArrowRight" && gallery.length > 1) {
        e.preventDefault();
        showNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      start();
    };
  }, [isOpen, gallery.length, closeLightbox, showPrev, showNext, stop, start]);

  const current = gallery[index];

  return (
    <LightboxContext.Provider value={{ openLightbox }}>
      {children}
      {isOpen && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="图版高清放大查看"
          className="dark-surface fixed inset-0 z-50 flex flex-col bg-stage-dark/96 text-paper"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <div className="flex items-center justify-between gap-4 border-b border-paper/15 px-4 sm:px-6 h-14 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-block w-2.5 h-2.5 bg-accent shrink-0" />
              <span className="text-[14px] font-bold truncate">
                {current.caption || current.alt}
              </span>
              {gallery.length > 1 && (
                <span className="text-[13px] text-paper/70 tabular-nums shrink-0">
                  {index + 1} / {gallery.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="上一张图版"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-paper/25 text-paper hover:border-paper hover:bg-paper/10 transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={18} weight="regular" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="下一张图版"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-paper/25 text-paper hover:border-paper hover:bg-paper/10 transition-colors cursor-pointer"
                  >
                    <ArrowRight size={18} weight="regular" aria-hidden="true" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setActualSize((v) => !v)}
                aria-pressed={actualSize}
                className="min-h-[44px] px-3 inline-flex items-center gap-2 border border-paper/25 text-[13px] font-bold text-paper hover:border-paper hover:bg-paper/10 transition-colors cursor-pointer"
              >
                {actualSize ? (
                  <>
                    <ArrowsIn size={16} weight="regular" aria-hidden="true" />
                    适应屏幕
                  </>
                ) : (
                  <>
                    <ArrowsOut size={16} weight="regular" aria-hidden="true" />
                    100% 原尺寸
                  </>
                )}
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeLightbox}
                aria-label="关闭放大查看"
                className="min-h-[44px] px-3 inline-flex items-center gap-1.5 bg-accent border border-accent text-[13px] font-bold text-paper hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <X size={16} weight="bold" aria-hidden="true" />
                <span>关闭</span>
              </button>
            </div>
          </div>

          <div
            data-lenis-prevent
            className={`flex-1 min-h-0 p-4 sm:p-8 flex ${
              actualSize
                ? "overflow-auto items-start justify-center"
                : "overflow-hidden items-center justify-center"
            }`}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            <img
              src={current.fullSrc || current.src}
              alt={current.alt}
              className={
                actualSize
                  ? "max-w-none w-auto h-auto border border-paper/15 bg-plate"
                  : "max-w-full max-h-full w-auto h-auto object-contain border border-paper/15 bg-plate"
              }
            />
          </div>
        </div>
      )}
    </LightboxContext.Provider>
  );
}
