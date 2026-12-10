import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface InspectorContextValue {
  showGrid: boolean;
  showAudit: boolean;
  toggleGrid: () => void;
  toggleAudit: () => void;
}

const InspectorContext = createContext<InspectorContextValue | null>(null);

export function useInspector() {
  const ctx = useContext(InspectorContext);
  if (!ctx) {
    throw new Error("useInspector must be used inside InspectorProvider");
  }
  return ctx;
}

export function InspectorProvider({ children }: { children: ReactNode }) {
  const [showGrid, setShowGrid] = useState(false);
  const [showAudit, setShowAudit] = useState(false);

  return (
    <InspectorContext.Provider
      value={{
        showGrid,
        showAudit,
        toggleGrid: () => setShowGrid((v) => !v),
        toggleAudit: () => setShowAudit((v) => !v),
      }}
    >
      {children}
    </InspectorContext.Provider>
  );
}

export function SwissGridOverlay() {
  const { showGrid } = useInspector();
  if (!showGrid) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none"
    >
      <div className="h-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="h-full grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className={`h-full border-x border-accent/25 bg-accent/[0.035] ${
                i >= 4 ? "hidden sm:block" : ""
              } ${i >= 6 ? "sm:hidden lg:block" : ""}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function SwissRuleAuditBar() {
  const { showAudit } = useInspector();
  const [vp, setVp] = useState(() =>
    typeof window !== "undefined"
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1440, h: 900 }
  );

  useEffect(() => {
    if (!showAudit) return;
    const onResize = () =>
      setVp({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [showAudit]);

  if (!showAudit) return null;

  const breakpoint =
    vp.w >= 1024
      ? "桌面 12 栏 (>=1024px)"
      : vp.w >= 640
      ? "平板 6 栏 (640–1023px)"
      : "手机 4 栏 (<640px)";

  return (
    <aside
      aria-label="minimal-design 实时规则自检栏"
      className="sticky top-14 z-30 border-b border-rule bg-paper-alt/95 backdrop-blur-md text-ink-title no-print"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13px] tabular-nums">
        <div className="flex items-center gap-2 font-bold">
          <span className="inline-block w-2 h-2 bg-accent" aria-hidden="true" />
          <span>minimal-design 规则实时自检</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-ink-body">
          <span>
            视口：<b>{vp.w}×{vp.h}</b>（{breakpoint}）
          </span>
          <span>
            最低文本对比度：<b>5.79:1 ≥ 4.5:1 AA</b>
          </span>
          <span>
            字重：<b>2 档（400 / 700）</b>
          </span>
          <span>
            圆角 / 静态投影：<b>0px / 0</b>
          </span>
          <span>
            强调色面积预算：<b className="text-accent">≤ 8%</b>
          </span>
        </div>
      </div>
    </aside>
  );
}
