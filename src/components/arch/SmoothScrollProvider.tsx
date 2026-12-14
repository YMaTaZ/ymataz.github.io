import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router";
import Lenis, { type ScrollToOptions } from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type ScrollTarget = number | string | HTMLElement;

interface SmoothScrollContextValue {
  stop: () => void;
  start: () => void;
  reset: () => void;
  scrollTo: (target: ScrollTarget, options?: ScrollToOptions) => void;
  isReducedMotion: boolean;
}

const fallbackScrollTo = (target: ScrollTarget, options?: ScrollToOptions) => {
  if (typeof window === "undefined") return;
  const offset = options?.offset ?? 0;
  if (typeof target === "number") {
    window.scrollTo({ top: Math.max(0, target + offset), behavior: "auto" });
  } else {
    const el =
      typeof target === "string"
        ? document.querySelector<HTMLElement>(target)
        : target;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
    }
  }
  window.dispatchEvent(new CustomEvent("arch-scroll"));
  options?.onComplete?.(undefined as never);
};

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  stop: () => {},
  start: () => {},
  reset: () => {},
  scrollTo: fallbackScrollTo,
  isReducedMotion: false,
});

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);
  const [isReducedMotion, setIsReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setIsReducedMotion(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || isReducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      autoRaf: false,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      duration: 1.05,
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    const unsubscribeScroll = lenis.on("scroll", () => {
      ScrollTrigger.update();
      window.dispatchEvent(new CustomEvent("arch-scroll"));
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      unsubscribeScroll();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      if (lenisRef.current === lenis) {
        lenisRef.current = null;
      }
    };
  }, [isReducedMotion]);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const reset = useCallback(() => {
    lenisRef.current?.reset();
  }, []);

  const scrollTo = useCallback(
    (target: ScrollTarget, options?: ScrollToOptions) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, options);
        return;
      }
      fallbackScrollTo(target, options);
    },
    []
  );

  // Route change reset + hash target synchronization
  useEffect(() => {
    start();
    reset();

    let cancelled = false;
    let rafId = 0;
    let timerId = 0;

    if (hash) {
      const targetId = hash.slice(1);
      const tryScrollToHash = (attemptsLeft: number) => {
        if (cancelled) return;
        const el = document.getElementById(targetId);
        if (el) {
          scrollTo(el, { immediate: true, offset: 0 });
          rafId = requestAnimationFrame(() => {
            ScrollTrigger.refresh();
            window.dispatchEvent(new CustomEvent("arch-scroll"));
          });
          return;
        }
        if (attemptsLeft > 0) {
          timerId = window.setTimeout(() => tryScrollToHash(attemptsLeft - 1), 60);
        } else {
          scrollTo(0, { immediate: true });
          window.scrollTo({ top: 0, behavior: "auto" });
          rafId = requestAnimationFrame(() => {
            ScrollTrigger.refresh();
            window.dispatchEvent(new CustomEvent("arch-scroll"));
          });
        }
      };
      rafId = requestAnimationFrame(() => tryScrollToHash(12));
    } else {
      scrollTo(0, { immediate: true });
      window.scrollTo({ top: 0, behavior: "auto" });
      rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        window.dispatchEvent(new CustomEvent("arch-scroll"));
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [pathname, hash, start, reset, scrollTo]);

  const value = useMemo<SmoothScrollContextValue>(
    () => ({
      stop,
      start,
      reset,
      scrollTo,
      isReducedMotion,
    }),
    [stop, start, reset, scrollTo, isReducedMotion]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
