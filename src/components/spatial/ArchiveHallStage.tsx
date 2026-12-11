import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ArrowRight, FolderOpen } from "@phosphor-icons/react";
import { ARCHIVE_PILLARS, type PillarKey } from "../../data/archive";
import { ARCHIVE_ASSETS } from "../../data/worlds";
import { useSmoothScroll } from "./SmoothScrollProvider";

const LazyArchiveHallCanvas = lazy(() =>
  import("./ArchiveHallCanvas").then((m) => ({
    default: m.ArchiveHallCanvas,
  }))
);

interface WebGLErrorBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function canInitWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    const gl =
      c.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      c.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    if ("getExtension" in gl) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}

function ArchiveHallBackdrop() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
      {!imgFailed && (
        <img
          src={ARCHIVE_ASSETS.hallBackdrop}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center opacity-35"
        />
      )}
      {/* Overhead warm museum spotlight radial cone */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 48% 64% at 50% 34%, rgba(255,244,224,0.12) 0%, rgba(20,19,17,0.72) 55%, #141311 100%)",
        }}
      />
      {/* Architectural vertical colonnade hairlines */}
      <div className="max-w-[1280px] h-full mx-auto px-4 sm:px-6 lg:px-10 border-x border-paper/10" />
    </div>
  );
}

interface FallbackPedestalsProps {
  activePillar: PillarKey;
  onSelectPillar: (pillar: PillarKey) => void;
  onOpenSpread: () => void;
}

function FallbackArchitecturalPedestals({
  activePillar,
  onSelectPillar,
  onOpenSpread,
}: FallbackPedestalsProps) {
  const activeIdx = ARCHIVE_PILLARS.findIndex((g) => g.pillar === activePillar);
  const leftGroup = ARCHIVE_PILLARS[(activeIdx + 2) % 3];
  const centerGroup = ARCHIVE_PILLARS[activeIdx >= 0 ? activeIdx : 0];
  const rightGroup = ARCHIVE_PILLARS[(activeIdx + 1) % 3];

  const renderPedestal = (
    group: (typeof ARCHIVE_PILLARS)[number],
    slot: "left" | "center" | "right"
  ) => {
    const isCenter = slot === "center";
    return (
      <button
        key={group.pillar}
        type="button"
        onClick={() => (isCenter ? onOpenSpread() : onSelectPillar(group.pillar))}
        aria-label={
          isCenter
            ? `展开 ${group.tabTitle} 档案袋`
            : `旋转至 ${group.tabTitle}`
        }
        className={`group relative flex flex-col items-center text-left transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-paper ${
          isCenter
            ? "z-20 scale-100 opacity-100"
            : "hidden sm:flex z-10 scale-[0.86] opacity-65 hover:opacity-95"
        }`}
      >
        {/* Manila folder stack resting atop stone capital */}
        <div
          className={`relative w-[176px] sm:w-[200px] h-[54px] transition-transform duration-200 ${
            isCenter ? "group-hover:-translate-y-1.5" : "group-hover:-translate-y-1"
          }`}
        >
          {/* Protruding vermilion tab */}
          <div
            className={`absolute -top-3 right-3 h-3.5 px-2 text-[11px] font-bold flex items-center tabular-nums ${
              isCenter
                ? "bg-accent text-paper"
                : "bg-manila-edge text-ink-title"
            }`}
          >
            {group.cases.map((c) => c.code).join(" / ")}
          </div>
          {/* Bottom & middle folder steps */}
          <div className="absolute inset-x-2 top-3 bottom-0 bg-manila-edge border border-ink-title" />
          <div className="absolute inset-x-0 top-0 bottom-1.5 bg-manila border border-ink-title px-3 py-1.5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] font-bold text-ink-title tabular-nums">
              <span>ARCHIVE {group.pillar}</span>
              <span
                className={
                  isCenter ? "w-2 h-2 bg-accent inline-block" : "w-2 h-2 bg-ink-muted inline-block"
                }
              />
            </div>
            <div className="text-[12px] font-bold text-ink-title truncate">
              {group.cases.map((c) => c.tabLabel).join(" · ")}
            </div>
          </div>
        </div>

        {/* Fluted architectural stone pedestal */}
        <div className="w-[196px] sm:w-[224px] bg-[#3B3730] border border-paper/25">
          {/* Capital */}
          <div className="h-3 bg-[#5B564D] border-b border-paper/20" />
          {/* Fluted column shaft + Roman numeral plaque */}
          <div className="relative h-[136px] sm:h-[164px] bg-[#2D2A24] flex items-center justify-center overflow-hidden px-4">
            {/* Vertical flutes */}
            <div
              aria-hidden="true"
              className="absolute inset-0 flex justify-between px-2 opacity-35"
            >
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="w-[2px] h-full bg-gradient-to-r from-black/50 to-paper/25"
                />
              ))}
            </div>
            {/* Roman Numeral Plaque */}
            <div
              className={`relative z-10 w-full border px-3 py-2.5 text-center ${
                isCenter
                  ? "bg-hall-elev border-manila text-paper"
                  : "bg-hall border-paper/25 text-paper/75"
              }`}
            >
              <div
                className={`h-1 w-full mb-1.5 ${
                  isCenter ? "bg-accent-dark" : "bg-paper/20"
                }`}
              />
              <div className="text-[28px] sm:text-[32px] font-bold leading-none tabular-nums">
                {group.pillar}
              </div>
              <div className="mt-1 text-[12px] font-bold text-manila truncate">
                {group.title}
              </div>
            </div>
          </div>
          {/* Plinth base */}
          <div className="h-3.5 bg-[#464139] border-t border-paper/20" />
        </div>
      </button>
    );
  };

  return (
    <div className="relative z-10 flex items-end justify-center gap-4 sm:gap-8 lg:gap-12 pt-8 pb-4 min-h-[280px] sm:min-h-[340px]">
      {renderPedestal(leftGroup, "left")}
      {renderPedestal(centerGroup, "center")}
      {renderPedestal(rightGroup, "right")}
    </div>
  );
}

interface ArchiveHallStageProps {
  activePillar: PillarKey;
  onSelectPillar: (pillar: PillarKey) => void;
  onOpenSpread: (initialCaseId?: string) => void;
}

/**
 * Scene 2: Dark Spotlight Pedestals Hall (`#hall`), with 3D Three.js stage on desktop and 2.5D fallback on mobile/reduced-motion/no-WebGL.
 */
export function ArchiveHallStage({
  activePillar,
  onSelectPillar,
  onOpenSpread,
}: ArchiveHallStageProps) {
  const { isReducedMotion } = useSmoothScroll();
  const [isDesktopWidth, setIsDesktopWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );
  const [webglReady, setWebglReady] = useState(() => canInitWebGL());
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => {
      setIsDesktopWidth(mq.matches);
      if (mq.matches && !webglReady) {
        setWebglReady(canInitWebGL());
      }
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [webglReady]);

  const show3D = isDesktopWidth && !isReducedMotion && webglReady && !webglFailed;
  const activeGroup =
    ARCHIVE_PILLARS.find((g) => g.pillar === activePillar) ?? ARCHIVE_PILLARS[0];

  const handleTabKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = ARCHIVE_PILLARS[(currentIndex + 1) % ARCHIVE_PILLARS.length];
      onSelectPillar(next.pillar);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev =
        ARCHIVE_PILLARS[
          (currentIndex - 1 + ARCHIVE_PILLARS.length) % ARCHIVE_PILLARS.length
        ];
      onSelectPillar(prev.pillar);
    }
  };

  return (
    <section
      id="hall"
      aria-label="三柱聚光档案展厅"
      className="relative bg-hall text-paper border-b border-paper/15 overflow-hidden"
    >
      <ArchiveHallBackdrop />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 lg:py-12 min-h-[calc(100dvh-56px)] flex flex-col justify-between gap-4">
        {/* Top Hall Navigation & Pillar Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-paper/15 pb-4">
          <div>
            <div className="text-[13px] font-bold text-accent-dark tabular-nums tracking-wide">
              01 · 三柱立体展厅 · ARCHIVE HALL
            </div>
            <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold leading-tight text-paper">
              五项设计案例与专项研究归档
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="档案柱廊分类"
            className="flex flex-wrap items-center gap-2"
          >
            {ARCHIVE_PILLARS.map((group, idx) => {
              const selected = group.pillar === activePillar;
              return (
                <button
                  key={group.pillar}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-pillar-tab={group.pillar}
                  onClick={() => onSelectPillar(group.pillar)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`min-h-[44px] px-3.5 py-2 text-[13px] sm:text-[14px] font-bold border transition-colors cursor-pointer tabular-nums ${
                    selected
                      ? "bg-accent text-paper border-accent"
                      : "bg-hall-elev/90 text-paper/85 border-paper/25 hover:border-paper hover:text-paper"
                  }`}
                >
                  {group.tabTitle}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center 3D Spotlight Stage OR 2.5D Fallback */}
        <div className="relative flex-1 min-h-[300px] sm:min-h-[380px] lg:min-h-[450px] flex items-center justify-center">
          {show3D ? (
            <div className="w-full h-[380px] lg:h-[450px] relative">
              <WebGLErrorBoundary onError={() => setWebglFailed(true)}>
                <Suspense
                  fallback={
                    <FallbackArchitecturalPedestals
                      activePillar={activePillar}
                      onSelectPillar={onSelectPillar}
                      onOpenSpread={() => onOpenSpread()}
                    />
                  }
                >
                  <LazyArchiveHallCanvas
                    activePillar={activePillar}
                    onSelectPillar={onSelectPillar}
                    onOpenSpread={() => onOpenSpread()}
                    onWebGLError={() => setWebglFailed(true)}
                  />
                </Suspense>
              </WebGLErrorBoundary>

              {/* Subtle 3D interaction cue */}
              <div className="hidden lg:flex items-center gap-2 absolute top-2 left-0 text-[13px] text-paper/70 pointer-events-none">
                <span className="inline-block w-2 h-2 bg-accent-dark" />
                <span>点击两侧石柱旋转切换 · 点击聚光中心柱或档案袋展开</span>
              </div>
            </div>
          ) : (
            <FallbackArchitecturalPedestals
              activePillar={activePillar}
              onSelectPillar={onSelectPillar}
              onOpenSpread={() => onOpenSpread()}
            />
          )}
        </div>

        {/* Bottom Active Pedestal Placard & Primary Open Spread Action */}
        <div className="world-plane-dark p-4 sm:p-5 lg:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5 text-[13px] font-bold tabular-nums">
                <span className="px-2 py-0.5 bg-accent text-paper">
                  PILLAR {activeGroup.pillar}
                </span>
                <span className="text-ink-title">{activeGroup.title}</span>
                <span className="text-ink-muted">· {activeGroup.subtitle}</span>
              </div>
              <p className="mt-2 text-[14px] sm:text-[15px] leading-[1.58] text-ink-body max-w-[68ch]">
                {activeGroup.placard}
              </p>

              {/* Quick Preview Tags for the 2 Dossiers on this Pedestal */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {activeGroup.cases.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenSpread(item.id)}
                    className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 border border-paper/25 bg-hall/70 text-[13px] font-bold text-ink-title hover:border-accent hover:text-accent transition-colors cursor-pointer inline-flex items-center gap-2 tabular-nums"
                  >
                    <span className="text-accent">{item.code}</span>
                    <span>{item.title}</span>
                    <ArrowRight size={13} weight="bold" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2">
              <button
                type="button"
                data-open-pillar-spread="true"
                onClick={() => onOpenSpread()}
                className="swiss-btn-primary w-full sm:w-auto justify-center"
              >
                <FolderOpen size={17} weight="bold" aria-hidden="true" />
                <span>展开本组档案袋（{activeGroup.cases.length} 份）</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
