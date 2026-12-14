import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  DownloadSimple,
  List,
  SpeakerHigh,
  SpeakerSlash,
  X,
} from "@phosphor-icons/react";
import { DOWNLOAD_ASSETS } from "@/data/profile";
import { CHAMBER_WORKS } from "@/data/architectural";
import { soundEngine } from "@/lib/soundEngine";
import { cn } from "@/lib/utils";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { useRouteTransition } from "./RouteTransitionCurtain";

type NavTone = "dark" | "light";

const NAV_LINKS = [
  { id: "works", label: "WORKS", to: "/#works", transitionLabel: "01 · WORKS" },
  {
    id: "method",
    label: "METHOD",
    to: "/#method",
    transitionLabel: "02 · METHODOLOGY",
  },
  { id: "index", label: "INDEX", to: "/#index", transitionLabel: "03 · INDEX" },
  {
    id: "about",
    label: "ABOUT",
    to: "/about",
    transitionLabel: "ARCHIVAL DOSSIER",
  },
] as const;

function resolveActiveTone(): NavTone | null {
  if (typeof document === "undefined") return null;
  const sections = document.querySelectorAll<HTMLElement>("[data-nav-tone]");
  if (sections.length === 0) return null;

  const probeY = Math.min(120, Math.max(88, Math.round(window.innerHeight * 0.14)));
  let matched: NavTone | null = null;
  for (const el of sections) {
    const rect = el.getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom >= probeY) {
      const val = el.getAttribute("data-nav-tone");
      if (val === "dark" || val === "light") {
        matched = val;
      }
    }
  }

  if (!matched) {
    const firstVal = sections[0]?.getAttribute("data-nav-tone");
    if (firstVal === "dark" || firstVal === "light") {
      matched = firstVal;
    }
  }

  return matched;
}

export function ArchNav() {
  const { pathname, hash } = useLocation();
  const { scrollTo, stop, start } = useSmoothScroll();
  const { navigateWithCurtain } = useRouteTransition();

  const [tone, setTone] = useState<NavTone>(() => {
    if (typeof window !== "undefined") {
      return resolveActiveTone() ?? (window.location.pathname === "/about" ? "light" : "dark");
    }
    return "dark";
  });
  const [soundOn, setSoundOn] = useState<boolean>(() => soundEngine.isEnabled());
  const [mobileOpen, setMobileOpen] = useState(false);

  const portfolioPdf = DOWNLOAD_ASSETS[0];

  useEffect(() => {
    return soundEngine.subscribe(setSoundOn);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    if (!mobileOpen) return;
    stop();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      start();
    };
  }, [mobileOpen, stop, start]);

  const syncToneNow = useCallback(() => {
    const nextTone = resolveActiveTone();
    if (nextTone) {
      setTone((prev) => (prev === nextTone ? prev : nextTone));
    }
  }, []);

  useLayoutEffect(() => {
    const nextTone = resolveActiveTone() ?? (pathname === "/about" ? "light" : "dark");
    setTone((prev) => (prev === nextTone ? prev : nextTone));
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    syncToneNow();
    const t1 = window.setTimeout(syncToneNow, 80);
    const t2 = window.setTimeout(syncToneNow, 320);
    const t3 = window.setTimeout(syncToneNow, 650);

    const observer = new MutationObserver(syncToneNow);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-nav-tone"],
    });

    const onRefresh = () => syncToneNow();
    ScrollTrigger.addEventListener("refresh", onRefresh);
    window.addEventListener("scroll", syncToneNow, { passive: true });
    window.addEventListener("arch-scroll", syncToneNow);
    window.addEventListener("resize", syncToneNow, { passive: true });

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      observer.disconnect();
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      window.removeEventListener("scroll", syncToneNow);
      window.removeEventListener("arch-scroll", syncToneNow);
      window.removeEventListener("resize", syncToneNow);
    };
  }, [pathname, syncToneNow]);

  const handleLinkClick = (
    link: (typeof NAV_LINKS)[number],
    e?: React.MouseEvent
  ) => {
    if (e) e.preventDefault();
    soundEngine.playTick();
    setMobileOpen(false);

    if (link.id === "about") {
      if (pathname === "/about") {
        scrollTo(0);
      } else {
        navigateWithCurtain("/about", link.transitionLabel);
      }
      return;
    }

    if (pathname === "/") {
      const targetEl = document.getElementById(link.id);
      if (targetEl) {
        scrollTo(targetEl, { offset: 0 });
        window.history.replaceState(null, "", `/#${link.id}`);
        return;
      }
    }
    navigateWithCurtain(link.to, link.transitionLabel);
  };

  const handleBrandClick = (e: React.MouseEvent) => {
    e.preventDefault();
    soundEngine.playTick();
    setMobileOpen(false);
    if (pathname === "/") {
      scrollTo(0);
      if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
    } else {
      navigateWithCurtain("/", "YUAN YE · 2026");
    }
  };

  const isLight = tone === "light";

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-40 h-16 backdrop-blur-md border-b no-print",
          isLight
            ? "bg-[#F2EEE8]/95 border-[#15120F]/15 text-[#15120F]"
            : "bg-[#0E0D0C]/92 border-[#F2EEE8]/14 text-[#F2EEE8]"
        )}
      >
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 lg:px-12 grid grid-cols-2 md:grid-cols-3 items-center gap-4">
          {/* Left: Architectural Brand */}
          <div className="flex items-center justify-start">
            <a
              href="/"
              onClick={handleBrandClick}
              data-cursor="HOME"
              className={cn(
                "min-h-[44px] inline-flex items-center gap-2.5 font-display font-bold text-[14px] tracking-[0.12em] uppercase",
                isLight
                  ? "text-[#15120F] hover:text-[#7A3B1E]"
                  : "text-[#F2EEE8] hover:text-[#D88A66]"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block w-2 h-2 rotate-45 shrink-0",
                  isLight ? "bg-[#7A3B1E]" : "bg-[#D88A66]"
                )}
              />
              <span>YUAN YE</span>
            </a>
          </div>

          {/* Center: Desktop Primary Navigation */}
          <nav
            aria-label="主导航"
            className="hidden md:flex items-center justify-center gap-6 lg:gap-8"
          >
            {NAV_LINKS.map((link) => {
              const active =
                (link.id === "about" && pathname === "/about") ||
                (pathname === "/" && hash === `#${link.id}`);
              return (
                <a
                  key={link.id}
                  href={link.to}
                  onClick={(e) => handleLinkClick(link, e)}
                  data-cursor=""
                  className={cn(
                    "min-h-[44px] inline-flex items-center font-mono text-[12px] tracking-[0.16em] uppercase whitespace-nowrap border-b",
                    isLight
                      ? active
                        ? "border-[#7A3B1E] text-[#7A3B1E] font-semibold"
                        : "border-transparent text-[#15120F] hover:text-[#7A3B1E]"
                      : active
                      ? "border-[#D88A66] text-[#D88A66] font-semibold"
                      : "border-transparent text-[#F2EEE8]/90 hover:text-[#D88A66]"
                  )}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Right: Sound Toggle + 1px PDF Button / Mobile Trigger */}
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => soundEngine.toggle()}
              aria-pressed={soundOn}
              data-cursor=""
              className={cn(
                "hidden md:inline-flex min-h-[44px] px-3 items-center gap-1.5 border font-mono text-[11px] tracking-[0.14em] uppercase cursor-pointer whitespace-nowrap",
                isLight
                  ? "border-[#15120F]/28 text-[#15120F] hover:border-[#7A3B1E] hover:text-[#7A3B1E]"
                  : "border-[#F2EEE8]/24 text-[#F2EEE8] hover:border-[#D88A66] hover:text-[#D88A66]"
              )}
            >
              {soundOn ? (
                <SpeakerHigh size={14} weight="regular" aria-hidden="true" />
              ) : (
                <SpeakerSlash size={14} weight="regular" aria-hidden="true" />
              )}
              <span>{soundOn ? "SOUND ON" : "SOUND OFF"}</span>
            </button>

            <a
              href={portfolioPdf.href}
              download={portfolioPdf.filename}
              onClick={() => soundEngine.playTick()}
              data-cursor="PDF"
              className={cn(
                "hidden md:inline-flex min-h-[44px] px-3.5 items-center gap-1.5 border text-[13px] font-semibold tracking-wide whitespace-nowrap",
                isLight
                  ? "border-[#15120F] text-[#15120F] hover:bg-[#7A3B1E] hover:border-[#7A3B1E] hover:text-[#F2EEE8]"
                  : "border-[#C07A58] text-[#F2EEE8] hover:bg-[#924B2B] hover:border-[#924B2B]"
              )}
            >
              <DownloadSimple size={14} weight="bold" aria-hidden="true" />
              <span>作品集 PDF</span>
            </a>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTick();
                setMobileOpen((v) => !v);
              }}
              aria-expanded={mobileOpen}
              aria-controls="arch-mobile-drawer"
              aria-label={mobileOpen ? "关闭导航菜单" : "打开导航菜单"}
              className={cn(
                "md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center border cursor-pointer",
                isLight
                  ? "border-[#15120F]/30 text-[#15120F]"
                  : "border-[#F2EEE8]/30 text-[#F2EEE8]"
              )}
            >
              {mobileOpen ? (
                <X size={20} weight="bold" aria-hidden="true" />
              ) : (
                <List size={20} weight="bold" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Architectural Obsidian Drawer */}
      {mobileOpen && (
        <div
          id="arch-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="移动端导航"
          data-lenis-prevent
          className="md:hidden fixed inset-0 z-50 bg-[#0E0D0C] text-[#F2EEE8] flex flex-col justify-between overflow-y-auto px-5 py-6"
        >
          <div>
            <div className="flex items-center justify-between border-b border-[#F2EEE8]/15 pb-4">
              <div className="flex items-center gap-2.5 font-display font-bold text-[14px] tracking-[0.14em] uppercase">
                <span
                  aria-hidden="true"
                  className="inline-block w-2 h-2 rotate-45 bg-[#D88A66]"
                />
                <span>YUAN YE · 2026</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="关闭导航菜单"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#F2EEE8]/30 text-[#F2EEE8] cursor-pointer"
              >
                <X size={20} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="主导航目录" className="mt-6 flex flex-col">
              {NAV_LINKS.map((link, idx) => (
                <a
                  key={link.id}
                  href={link.to}
                  onClick={(e) => handleLinkClick(link, e)}
                  className="min-h-[48px] py-3 border-b border-[#F2EEE8]/12 flex items-center justify-between font-display text-[20px] font-bold tracking-tight text-[#F2EEE8] hover:text-[#D88A66]"
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-[12px] text-[#A89F95] tabular-nums">
                    0{idx + 1}
                  </span>
                </a>
              ))}
            </nav>

            <div className="mt-6">
              <div className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#A89F95] mb-2">
                MONOGRAPHS · 01 — 05
              </div>
              <div className="flex flex-col">
                {CHAMBER_WORKS.map((work) => (
                  <a
                    key={work.slug}
                    href={work.routePath}
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileOpen(false);
                      navigateWithCurtain(work.routePath, work.displayTitle);
                    }}
                    className="min-h-[44px] py-2 border-b border-[#F2EEE8]/10 flex items-center justify-between gap-3 text-[14px] text-[#DCD5CB] hover:text-[#D88A66]"
                  >
                    <span className="truncate">
                      <span className="font-mono text-[#D88A66] mr-2 tabular-nums">
                        {work.num}
                      </span>
                      {work.cnTitle}
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => soundEngine.toggle()}
              aria-pressed={soundOn}
              className="min-h-[44px] w-full px-4 inline-flex items-center justify-between border border-[#F2EEE8]/25 font-mono text-[12px] tracking-[0.14em] uppercase text-[#F2EEE8] cursor-pointer"
            >
              <span>ARCHITECTURAL AUDIO</span>
              <span>{soundOn ? "ON" : "OFF"}</span>
            </button>

            <a
              href={portfolioPdf.href}
              download={portfolioPdf.filename}
              className="min-h-[44px] w-full px-4 inline-flex items-center justify-center gap-2 bg-[#924B2B] border border-[#C07A58] text-[#F2EEE8] font-semibold text-[14px]"
            >
              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
              <span>下载 2026 PDF 作品集（4.71 MB）</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
