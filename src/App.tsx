import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { ArchCursor } from "@/components/arch/ArchCursor";
import { ArchNav } from "@/components/arch/ArchNav";
import { DepthRuler } from "@/components/arch/DepthRuler";
import { OpeningVeil } from "@/components/arch/OpeningVeil";
import { RouteTransitionProvider } from "@/components/arch/RouteTransitionCurtain";
import { SmoothScrollProvider } from "@/components/arch/SmoothScrollProvider";
import { HomePage } from "@/pages/HomePage";

const KkhCasePage = lazy(() =>
  import("@/pages/KkhCasePage").then((m) => ({ default: m.KkhCasePage }))
);
const EoddCasePage = lazy(() =>
  import("@/pages/EoddCasePage").then((m) => ({ default: m.EoddCasePage }))
);
const MinimalDesignCasePage = lazy(() =>
  import("@/pages/MinimalDesignCasePage").then((m) => ({
    default: m.MinimalDesignCasePage,
  }))
);
const DigestCasePage = lazy(() =>
  import("@/pages/DigestCasePage").then((m) => ({ default: m.DigestCasePage }))
);
const ChairCasePage = lazy(() =>
  import("@/pages/ChairCasePage").then((m) => ({ default: m.ChairCasePage }))
);
const AboutPage = lazy(() =>
  import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage }))
);

const ROUTE_TITLES: Record<string, string> = {
  "/": "袁烨 · 交互设计作品集 2026",
  "/work/kkh": "01 KKH PREMs 患者体验看板 · 袁烨作品集 2026",
  "/work/eodd": "02 EODD 可解释多智能体决策界面 · 袁烨作品集 2026",
  "/work/minimal-design": "03 minimal-design 设计规则库 · 袁烨作品集 2026",
  "/work/cyber-newspaper": "04 AI 开源日报 · 袁烨作品集 2026",
  "/work/pet-bench": "05 人宠共享公共座椅 · 袁烨作品集 2026",
  "/about": "关于与资料下载 · 袁烨作品集 2026",
};

function RouteTitleSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title =
      ROUTE_TITLES[pathname] ?? "袁烨 · 交互设计作品集 2026";
  }, [pathname]);

  return null;
}

function RouteFallback() {
  return (
    <div className="min-h-[70vh] pt-28 pb-24 max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 font-mono text-[13px] tracking-[0.12em] uppercase text-[#A89F95]">
      LOADING ARCHIVE MONOGRAPH…
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SmoothScrollProvider>
        <RouteTransitionProvider>
          <RouteTitleSync />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:bg-[#924B2B] focus:text-[#F2EEE8] focus:px-4 focus:py-2 focus:font-semibold focus:text-[14px]"
          >
            跳至主内容
          </a>
          <OpeningVeil />
          <ArchCursor />
          <ArchNav />
          <DepthRuler />
          <main id="main-content" className="min-h-dvh">
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/work/kkh" element={<KkhCasePage />} />
                <Route path="/work/eodd" element={<EoddCasePage />} />
                <Route
                  path="/work/minimal-design"
                  element={<MinimalDesignCasePage />}
                />
                <Route
                  path="/work/cyber-newspaper"
                  element={<DigestCasePage />}
                />
                <Route path="/work/pet-bench" element={<ChairCasePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
        </RouteTransitionProvider>
      </SmoothScrollProvider>
    </BrowserRouter>
  );
}
