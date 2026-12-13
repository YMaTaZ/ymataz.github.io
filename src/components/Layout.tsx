import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SwissGridOverlay, SwissRuleAuditBar } from "./SwissInspector";
import { useSmoothScroll } from "./spatial/SmoothScrollProvider";

const ROUTE_TITLES: Record<string, string> = {
  "/": "袁烨 · 交互设计作品集 2026",
  "/work/kkh": "01 KKH PREMs 患者体验看板 · 袁烨作品集 2026",
  "/work/eodd": "02 EODD 可解释多智能体决策界面 · 袁烨作品集 2026",
  "/work/minimal-design": "03 minimal-design 设计规则库 · 袁烨作品集 2026",
  "/work/cyber-newspaper": "04 AI 开源日报 · 袁烨作品集 2026",
  "/work/pet-bench": "05 人宠共享公共座椅 · 袁烨作品集 2026",
  "/about": "关于与资料下载 · 袁烨作品集 2026",
};

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const { start, reset, scrollTo } = useSmoothScroll();
  const isHome = pathname === "/";

  useEffect(() => {
    document.title =
      ROUTE_TITLES[pathname] ?? "袁烨 · 交互设计作品集 2026";
    start();
    reset();

    // Do not reset scroll when QA ?screenshot=1 is inspecting a fixed stage stop or case-world scene
    const sp = new URLSearchParams(window.location.search);
    if ((isHome && sp.has("p")) || (pathname.startsWith("/work/") && sp.has("scene"))) {
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let timerId = 0;

    if (hash && !isHome) {
      const targetId = hash.slice(1);
      const scrollToAnchor = (attemptsLeft: number) => {
        if (cancelled) return;
        const el = document.getElementById(targetId);
        if (el) {
          scrollTo(el, { immediate: true, offset: -56 });
          rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
          return;
        }
        if (attemptsLeft > 0) {
          timerId = window.setTimeout(() => scrollToAnchor(attemptsLeft - 1), 60);
        } else {
          scrollTo(0, { immediate: true });
          window.scrollTo({ top: 0, behavior: "auto" });
          rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
        }
      };
      rafId = requestAnimationFrame(() => scrollToAnchor(10));
    } else if (!hash) {
      scrollTo(0, { immediate: true });
      window.scrollTo({ top: 0, behavior: "auto" });
      rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [pathname, hash, isHome, start, reset, scrollTo]);

  return (
    <div className="min-h-dvh flex flex-col bg-paper text-ink-body">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-accent focus:text-paper focus:px-4 focus:py-2 focus:font-bold focus:text-[14px]"
      >
        跳至主内容
      </a>
      <Navbar />
      <SwissRuleAuditBar />
      <SwissGridOverlay />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {!isHome && <Footer />}
    </div>
  );
}
