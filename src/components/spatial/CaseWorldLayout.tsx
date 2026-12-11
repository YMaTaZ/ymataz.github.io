import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Compass } from "@phosphor-icons/react";
import { getAdjacentProjects, type ProjectMeta } from "../../data/projects";
import type { CaseWorldConfig, WorldScene } from "../../data/worlds";
import { Plate } from "../Plate";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface ChapterItem {
  id: string;
  label: string;
}

export interface LedgerRow {
  label: string;
  value: string;
  sub?: string;
}

export interface CaseWorldLayoutProps {
  project: ProjectMeta;
  world: CaseWorldConfig;
  heroId: string;
  headline: string;
  lead: string;
  ledger: LedgerRow[];
  chapters: ChapterItem[];
  heroCaption?: string;
  boundaryNote?: string;
  children: ReactNode;
}

function getObjectPositionClass(focalSide: WorldScene["focalSide"]): string {
  if (focalSide === "left") return "object-[20%_center]";
  if (focalSide === "right") return "object-[80%_center]";
  return "object-center";
}

export function CaseWorldLayout({
  project,
  world,
  heroId,
  headline,
  lead,
  ledger,
  chapters,
  heroCaption,
  boundaryNote,
  children,
}: CaseWorldLayoutProps) {
  const { scrollTo, isReducedMotion } = useSmoothScroll();
  const { prev, next } = getAdjacentProjects(project.slug);

  const chapterToScene = useMemo(() => {
    const map = new Map<string, number>();
    world.scenes.forEach((scene, sceneIdx) => {
      scene.chapterIds.forEach((cid) => {
        map.set(cid, sceneIdx);
      });
    });
    return map;
  }, [world]);

  const [activeId, setActiveId] = useState<string>(chapters[0]?.id ?? "");
  const [activeSceneIndex, setActiveSceneIndex] = useState<number>(0);
  const [footerOverlap, setFooterOverlap] = useState<number>(0);

  const backdropRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const activeScene = world.scenes[activeSceneIndex] ?? world.scenes[0];
  const heroTheme = world.scenes[0]?.theme ?? world.defaultTheme;
  const lastTheme =
    world.scenes[world.scenes.length - 1]?.theme ?? world.defaultTheme;
  const isDarkScene = activeScene?.theme === "dark";

  const trackedIds = useMemo(
    () => [heroId, ...chapters.map((c) => c.id)],
    [heroId, chapters]
  );

  const syncFromDom = useCallback(() => {
    const doc = document.documentElement;
    const total = doc.scrollHeight - window.innerHeight;
    const rawProgress =
      total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${rawProgress})`;
    }

    if (backdropRef.current) {
      if (isReducedMotion) {
        backdropRef.current.style.setProperty("--world-y", "0px");
        backdropRef.current.style.setProperty("--world-scale", "1");
      } else {
        const yPx = (12 - rawProgress * 24).toFixed(2);
        const scaleVal = (1.04 + rawProgress * 0.035).toFixed(4);
        backdropRef.current.style.setProperty("--world-y", `${yPx}px`);
        backdropRef.current.style.setProperty("--world-scale", scaleVal);
      }
    }

    const footerEl = document.querySelector("footer");
    if (footerEl) {
      const overlap = Math.max(
        0,
        Math.ceil(window.innerHeight - footerEl.getBoundingClientRect().top)
      );
      setFooterOverlap((prevOverlap) =>
        prevOverlap === overlap ? prevOverlap : overlap
      );
    }

    const elements = trackedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    // Near bottom of case study -> ensure final chapter and scene activate cleanly
    if (
      window.scrollY > 40 &&
      total > 0 &&
      window.scrollY + window.innerHeight >= doc.scrollHeight - 64
    ) {
      const lastChapterId = chapters[chapters.length - 1]?.id ?? heroId;
      const lastSceneIdx =
        chapterToScene.get(lastChapterId) ?? Math.max(0, world.scenes.length - 1);
      if (chapters.length > 0) {
        setActiveId((prevId) => (prevId === lastChapterId ? prevId : lastChapterId));
      }
      setActiveSceneIndex((prevIdx) =>
        prevIdx === lastSceneIdx ? prevIdx : lastSceneIdx
      );
      return;
    }

    const probeY = Math.min(window.innerHeight * 0.36, 320);
    let currentId = elements[0].id;
    for (const el of elements) {
      if (el.getBoundingClientRect().top <= probeY) {
        currentId = el.id;
      } else {
        break;
      }
    }

    const nextChapterId =
      currentId === heroId ? (chapters[0]?.id ?? "") : currentId;
    const nextSceneIdx = chapterToScene.get(currentId) ?? 0;

    if (nextChapterId) {
      setActiveId((prevId) => (prevId === nextChapterId ? prevId : nextChapterId));
    }
    setActiveSceneIndex((prevIdx) =>
      prevIdx === nextSceneIdx ? prevIdx : nextSceneIdx
    );
  }, [trackedIds, heroId, chapters, chapterToScene, world.scenes.length, isReducedMotion]);

  useEffect(() => {
    setActiveId(chapters[0]?.id ?? "");
    setActiveSceneIndex(0);
    syncFromDom();

    let rafId = 0;
    const scheduleSync = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          syncFromDom();
        });
      }
    };

    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    const elements = trackedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    let io: IntersectionObserver | null = null;
    if (elements.length > 0 && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        () => {
          scheduleSync();
        },
        {
          rootMargin: "-15% 0px -55% 0px",
          threshold: [0, 0.2],
        }
      );
      elements.forEach((el) => io?.observe(el));
    }

    return () => {
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
    };
  }, [trackedIds, chapters, syncFromDom]);

  const handleJumpToId = (targetId: string, offset = -84) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    scrollTo(el, { offset });
  };

  const sceneNum = String(activeSceneIndex + 1).padStart(2, "0");
  const sceneTotal = String(world.scenes.length).padStart(2, "0");

  return (
    <div className="relative pt-14">
      {/* Top scroll progress indicator */}
      <div
        aria-hidden="true"
        className="fixed top-14 left-0 right-0 h-[2px] z-30 pointer-events-none no-print"
      >
        <div
          ref={progressBarRef}
          className={`h-full origin-left transition-colors duration-300 ${
            isDarkScene ? "bg-accent-dark" : "bg-accent"
          }`}
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Fixed Full-Bleed Multi-Angle Living-World Backdrop (clipped above Footer) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className={`fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-[550ms] no-print ${
          isDarkScene ? "bg-hall" : "bg-paper"
        }`}
        style={
          footerOverlap > 0
            ? { clipPath: `inset(0 0 ${footerOverlap}px 0)` }
            : undefined
        }
      >
        {world.scenes.map((scene, idx) => {
          const isActive = idx === activeSceneIndex;
          const objectPos = getObjectPositionClass(scene.focalSide);
          return (
            <img
              key={scene.id}
              src={scene.image}
              alt=""
              loading={idx === 0 ? "eager" : "lazy"}
              decoding={idx === 0 ? "sync" : "async"}
              fetchPriority={idx === 0 ? "high" : undefined}
              style={{
                opacity: isActive ? 1 : 0,
                transform: isReducedMotion
                  ? "none"
                  : "translate3d(0, var(--world-y, 12px), 0) scale(var(--world-scale, 1.04))",
              }}
              className={`absolute inset-0 w-full h-full object-cover ${objectPos} transition-opacity duration-[550ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform]`}
            />
          );
        })}

        {/* Architectural Safe-Zone Scrim: light daylight paper veil */}
        <div
          className="absolute inset-0 transition-opacity duration-[550ms]"
          style={{
            opacity: isDarkScene ? 0 : 1,
            background:
              "linear-gradient(90deg, rgba(239,235,225,0.05) 0%, rgba(239,235,225,0.16) 24%, rgba(239,235,225,0.78) 44%, rgba(239,235,225,0.90) 100%)",
          }}
        />

        {/* Architectural Safe-Zone Scrim: dark studio/night veil */}
        <div
          className="absolute inset-0 transition-opacity duration-[550ms]"
          style={{
            opacity: isDarkScene ? 1 : 0,
            background:
              "linear-gradient(90deg, rgba(20,19,17,0.12) 0%, rgba(20,19,17,0.28) 24%, rgba(20,19,17,0.82) 44%, rgba(20,19,17,0.92) 100%)",
          }}
        />

        {/* Tablet/mobile full-width contrast floor */}
        <div
          className={`lg:hidden absolute inset-0 transition-colors duration-[550ms] ${
            isDarkScene ? "bg-hall/75" : "bg-paper/75"
          }`}
        />

        {/* Bottom-left architectural world scene badge (desktop lg:) */}
        <div
          data-world-scene-badge
          data-scene-id={activeScene?.id ?? ""}
          data-scene-theme={activeScene?.theme ?? world.defaultTheme}
          className={`hidden lg:flex fixed bottom-5 left-5 z-20 max-w-[320px] px-3 py-2 border backdrop-blur-md transition-colors duration-300 flex-col gap-0.5 pointer-events-none ${
            isDarkScene
              ? "bg-[#141311]/90 border-[#EFEBE1]/25 text-[#EFEBE1]"
              : "bg-[#EFEBE1]/92 border-[#C3BEB2] text-[#21201E]"
          }`}
        >
          <div className="flex items-center gap-2 font-mono text-[12px] font-bold tracking-wide tabular-nums leading-snug">
            <span
              className="inline-block w-2 h-2 bg-accent shrink-0"
              aria-hidden="true"
            />
            <span>
              {world.worldTitle} · SCENE {sceneNum}/{sceneTotal} ·{" "}
              {activeScene?.label}
            </span>
          </div>
          {activeScene?.caption && (
            <p
              className={`hidden xl:block text-[12px] leading-[1.35] line-clamp-2 ${
                isDarkScene ? "text-[#DCD7CC]" : "text-[#353430]"
              }`}
            >
              {activeScene.caption}
            </p>
          )}
        </div>
      </div>

      {/* Mobile & Tablet Sticky Chapter Jump Bar */}
      <div
        className={`lg:hidden sticky top-14 z-20 backdrop-blur-md border-b overflow-x-auto no-print transition-colors duration-300 ${
          isDarkScene
            ? "world-plane-dark border-x-0 border-t-0"
            : "world-plane-light border-x-0 border-t-0"
        }`}
      >
        <nav
          aria-label="章节快速跳转"
          className="max-w-[1280px] mx-auto px-4 flex items-center gap-4 min-h-[44px]"
        >
          {chapters.map((c) => {
            const active = activeId === c.id;
            return (
              <a
                key={c.id}
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleJumpToId(c.id, -108);
                }}
                className={`min-h-[44px] inline-flex items-center text-[13px] whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? "border-accent text-ink-title font-bold"
                    : "border-transparent text-ink-muted"
                }`}
              >
                {c.label}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Main Spatial Grid: Left Open Living-World Window + Right Embedded Architectural Planes */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 3 Columns: Open Anime World Window + Compact Sticky Index */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20">
            <div
              data-lenis-prevent
              className={`max-w-[240px] max-h-[calc(100dvh-210px)] overflow-y-auto p-3 transition-colors duration-300 ${
                isDarkScene ? "world-plane-dark" : "world-plane-light"
              }`}
            >
              <div className="border-t-[1.5px] border-ink-title pt-2.5">
                <div className="flex items-center justify-between gap-2 text-[12px] font-bold text-ink-muted tabular-nums">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Compass size={13} weight="bold" className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{world.worldTitle}</span>
                  </span>
                  <span className="shrink-0">
                    {sceneNum}/{sceneTotal}
                  </span>
                </div>

                <div className="mt-2.5 text-[12px] font-bold text-ink-muted">
                  案例章节索引
                </div>
                <nav aria-label="案例章节目录" className="mt-1.5 flex flex-col">
                  {chapters.map((c, idx) => {
                    const active = activeId === c.id;
                    return (
                      <a
                        key={c.id}
                        href={`#${c.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleJumpToId(c.id, -84);
                        }}
                        className={`py-1.5 border-t border-rule-soft flex items-baseline gap-2 text-[13px] transition-colors ${
                          active
                            ? "font-bold text-accent"
                            : "text-ink-body hover:text-ink-title"
                        }`}
                      >
                        <span className="text-[12px] tabular-nums text-ink-muted shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="leading-snug">{c.label}</span>
                      </a>
                    );
                  })}
                </nav>

                <div className="mt-2.5 pt-2.5 border-t border-rule">
                  <div className="text-[12px] font-bold text-ink-muted mb-1.5">
                    空间机位切换
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {world.scenes.map((scene, idx) => {
                      const active = idx === activeSceneIndex;
                      const shortRoom = scene.label.split(" · ")[0];
                      const targetId = scene.chapterIds[0] ?? heroId;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleJumpToId(targetId, -84)}
                          className={`min-h-[32px] px-2 py-1 border text-left text-[12px] font-bold flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                            active
                              ? "bg-accent text-paper border-accent"
                              : "border-rule-soft text-ink-body hover:border-ink-title hover:text-ink-title"
                          }`}
                        >
                          <span className="truncate">{shortRoom}</span>
                          <span className="font-mono text-[11px] tabular-nums opacity-85 shrink-0">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Right 9 Columns: Embedded Hero + Ledger + Chapters + Prev/Next */}
          <div className="lg:col-span-9 flex flex-col gap-10 lg:gap-12">
            {/* Hero + Ledger Architectural Plane */}
            <section
              id={heroId}
              className={`scroll-mt-20 p-5 sm:p-7 lg:p-9 ${
                heroTheme === "dark" ? "world-plane-dark" : "world-plane-light"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-rule-soft">
                <Link
                  to="/#hall"
                  className={`min-h-[44px] inline-flex items-center gap-2 text-[14px] font-bold text-ink-title transition-colors ${
                    heroTheme === "dark"
                      ? "hover:text-accent-dark"
                      : "hover:text-accent"
                  }`}
                >
                  <ArrowLeft size={16} weight="bold" aria-hidden="true" />
                  <span>返回作品总览</span>
                </Link>
                <div className="text-[14px] text-ink-muted tabular-nums">
                  <span className="font-bold text-ink-title">{project.num}</span>
                  {" · "}
                  <span>{project.category}</span>
                  {" · "}
                  <span className="text-accent font-bold">{project.stage}</span>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
                <div className="xl:col-span-7 flex flex-col justify-between gap-6">
                  <div>
                    <div className="text-[14px] font-bold text-ink-muted tabular-nums">
                      {project.title}
                    </div>
                    <h1 className="mt-2.5 text-[28px] sm:text-[34px] lg:text-[38px] font-bold leading-[1.16] tracking-[-0.025em] text-ink-title">
                      {headline}
                    </h1>
                    <p className="mt-4 text-[16px] leading-[1.68] text-ink-body prose-measure">
                      {lead}
                    </p>
                  </div>

                  {(project.liveUrl || project.repoUrl) && (
                    <div className="flex flex-wrap items-center gap-3">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="swiss-btn-primary"
                        >
                          <span>访问在线站点</span>
                          <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                        </a>
                      )}
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="swiss-btn-secondary"
                        >
                          <span>查看开源仓库</span>
                          <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="xl:col-span-5">
                  <Plate
                    src={project.coverImage}
                    alt={project.coverAlt}
                    caption={heroCaption || project.coverAlt}
                    dark={project.darkStage}
                    priority
                    flush
                  />
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 border-t-[1.5px] border-ink-title pt-5">
                {ledger.map((row) => (
                  <div key={row.label} className="border-t border-rule-soft pt-3">
                    <div className="text-[13px] font-bold text-ink-muted">
                      {row.label}
                    </div>
                    <div className="mt-1 text-[15px] font-bold text-ink-title tabular-nums">
                      {row.value}
                    </div>
                    {row.sub && (
                      <div className="mt-1 text-[13px] text-ink-body leading-[1.45]">
                        {row.sub}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {boundaryNote && (
                <div className="mt-6 border-l-2 border-accent pl-4 py-1 text-[14px] text-ink-body">
                  <b className="text-ink-title">团队与个人边界：</b>
                  {boundaryNote}
                </div>
              )}
            </section>

            {/* Case Chapters (each section owns its architectural .world-plane-* surface) */}
            {children}

            {/* Previous / Next Case Navigation Plane */}
            <section
              aria-label="相邻案例切换"
              className={`p-5 sm:p-7 lg:p-8 ${
                lastTheme === "dark" ? "world-plane-dark" : "world-plane-light"
              }`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Link
                  to={prev.path}
                  className="group border-t-[1.5px] border-rule pt-4 flex flex-col gap-2 hover:border-ink-title transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink-muted">
                    <ArrowLeft size={14} weight="bold" aria-hidden="true" />
                    <span>上一项案例</span>
                  </span>
                  <span
                    className={`text-[18px] font-bold text-ink-title transition-colors tabular-nums ${
                      lastTheme === "dark"
                        ? "group-hover:text-accent-dark"
                        : "group-hover:text-accent"
                    }`}
                  >
                    {prev.num} · {prev.shortTitle}
                  </span>
                  <span className="text-[14px] text-ink-body line-clamp-2">
                    {prev.summary}
                  </span>
                </Link>

                <Link
                  to={next.path}
                  className="group border-t-[1.5px] border-ink-title pt-4 flex flex-col gap-2 sm:text-right sm:items-end hover:border-accent transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-accent">
                    <span>下一项案例</span>
                    <ArrowRight size={14} weight="bold" aria-hidden="true" />
                  </span>
                  <span
                    className={`text-[18px] font-bold text-ink-title transition-colors tabular-nums ${
                      lastTheme === "dark"
                        ? "group-hover:text-accent-dark"
                        : "group-hover:text-accent"
                    }`}
                  >
                    {next.num} · {next.shortTitle}
                  </span>
                  <span className="text-[14px] text-ink-body line-clamp-2">
                    {next.summary}
                  </span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
