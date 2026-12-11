import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router";
import { SmoothScrollProvider } from "./components/spatial/SmoothScrollProvider";
import { LightboxProvider } from "./components/Lightbox";
import { InspectorProvider } from "./components/SwissInspector";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";

const KkhCasePage = lazy(() =>
  import("./pages/KkhCasePage").then((m) => ({ default: m.KkhCasePage }))
);
const EoddCasePage = lazy(() =>
  import("./pages/EoddCasePage").then((m) => ({ default: m.EoddCasePage }))
);
const MinimalDesignCasePage = lazy(() =>
  import("./pages/MinimalDesignCasePage").then((m) => ({
    default: m.MinimalDesignCasePage,
  }))
);
const DigestCasePage = lazy(() =>
  import("./pages/DigestCasePage").then((m) => ({ default: m.DigestCasePage }))
);
const ChairCasePage = lazy(() =>
  import("./pages/ChairCasePage").then((m) => ({ default: m.ChairCasePage }))
);
const AboutPage = lazy(() =>
  import("./pages/AboutPage").then((m) => ({ default: m.AboutPage }))
);

function RouteFallback() {
  return (
    <div className="pt-28 pb-24 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 text-[14px] text-ink-muted">
      正在载入页面内容…
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="pt-28 pb-24 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
      <div className="border-t-2 border-accent pt-6 max-w-[540px]">
        <div className="text-[14px] font-bold text-accent tabular-nums">404</div>
        <h1 className="mt-2 text-[28px] font-bold text-ink-title">
          未找到该页面路径
        </h1>
        <p className="mt-3 text-[15px] text-ink-body">
          请返回作品总览查看全部 5 项完整案例与 PDF 下载。
        </p>
        <div className="mt-6">
          <Link to="/" className="swiss-btn-primary">
            返回作品集首页
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SmoothScrollProvider>
        <InspectorProvider>
          <LightboxProvider>
            <Layout>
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
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </Layout>
          </LightboxProvider>
        </InspectorProvider>
      </SmoothScrollProvider>
    </BrowserRouter>
  );
}
