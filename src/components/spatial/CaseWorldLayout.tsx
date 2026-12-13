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

interface WipeState {
  fromIdx: number;
  toIdx: number;
  t: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);

function getObjectPositionClass(focalSide: WorldScene["focalSide"]): string {
  if (focalSide === "left") return "object-[24%_center]";
  if (focalSide === "right") return "object-[76%_center]";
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

  const initialQa = useMemo(() => {
    if (typeof window === "undefined") {
      return {
        screenshot: false,
        hasScene: false,
        sceneIdx: 0,
        hasWipe: false,
        wipeVal: 1,
        forceReduced: false,
      };
    }
    const sp = new URLSearchParams(window.location.search);
    const screenshot = sp.get("screenshot") === "1";
    const forceReduced = sp.get("reducedMotion") === "1";
    const rawScene = sp.get("scene");
    const parsedScene =
      rawScene !== null && rawScene !== "" ? Number.parseInt(rawScene, 10) : NaN;
    const hasScene =
      Number.isFinite(parsedScene) &&
      parsedScene >= 0 &&
      parsedScene < world.scenes.length;
    const sceneIdx = hasScene ? parsedScene : 0;

    const rawWipe = sp.get("wipe");
    const parsedWipe =
      rawWipe !== null && rawWipe !== "" ? Number.parseFloat(rawWipe) : NaN;
    const hasWipe = Number.isFinite(parsedWipe);
    const wipeVal = hasWipe ? clamp01(parsedWipe) : 1;

    return {
      screenshot,
      hasScene,
      sceneIdx,
      hasWipe,
      wipeVal,
      forceReduced,
    };
  }, [world.scenes.length]);

  const reduced = isReducedMotion || initialQa.forceReduced;

  const chapterToScene = useMemo(() => {
    const map = new Map<string, number>();
    world.scenes.forEach((scene, sceneIdx) => {
      scene.chapterIds.forEach((cid) => {
        map.set(cid, sceneIdx);
      });
    });
    return map;
  }, [world]);

  const [activeId, setActiveId] = useState<string>(() => {
    const firstChapter =
      world.scenes[initialQa.sceneIdx]?.chapterIds.find((id) => id !== heroId) ??
      chapters[0]?.id ??
      "";
    return firstChapter;
  });
  const [activeSceneIndex, setActiveSceneIndex] = useState<number>(
    initialQa.hasWipe && initialQa.sceneIdx > 0 && initialQa.wipeVal < 0.5
      ? initialQa.sceneIdx - 1
      : initialQa.sceneIdx
  );
  const [wipeState, setWipeState] = useState<WipeState>(() => {
    if (initialQa.hasWipe && initialQa.sceneIdx > 0) {
      return {
        fromIdx: initialQa.sceneIdx - 1,
        toIdx: initialQa.sceneIdx,
        t: initialQa.wipeVal,
      };
    }
    return {
      fromIdx: initialQa.sceneIdx,
      toIdx: initialQa.sceneIdx,
      t: 1,
    };
  });
  const [scrollP, setScrollP] = useState<number>(
    initialQa.sceneIdx > 0 ? Math.min(0.85, initialQa.sceneIdx * 0.35) : 0
  );
  const [pointerOffset, setPointerOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [footerOverlap, setFooterOverlap] = useState<number>(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lastDispatchedThemeRef = useRef<string>("");

  const activeScene = world.scenes[activeSceneIndex] ?? world.scenes[0];
  const heroTheme = world.scenes[0]?.theme ?? world.defaultTheme;
  const lastTheme =
    world.scenes[world.scenes.length - 1]?.theme ?? world.defaultTheme;
  const isDarkScene = activeScene?.theme === "dark";

  const trackedIds = useMemo(
    () => [heroId, ...chapters.map((c) => c.id)],
    [heroId, chapters]
  );

  // Pre-warm all scene plates and cutouts in browser cache after initial render
  useEffect(() => {
    if (initialQa.screenshot) return;
    const warm = () => {
      const urls = [
        world.midLayer,
        world.nearLayer,
        ...world.scenes.map((s) => s.image),
      ];
      urls.forEach((src) => {
        const img = new Image();
        img.src = src;
        if (typeof img.decode === "function") {
          img.decode().catch(() => {});
        }
      });
    };
    const timer = window.setTimeout(warm, 220);
    return () => window.clearTimeout(timer);
  }, [initialQa.screenshot, world]);

  // Broadcast active scene light/dark surface to Navbar whenever theme flips
  useEffect(() => {
    const theme = activeScene?.theme ?? world.defaultTheme;
    if (lastDispatchedThemeRef.current === theme) return;
    lastDispatchedThemeRef.current = theme;
    window.dispatchEvent(new CustomEvent("yy-world-theme", { detail: { theme } }));
  }, [activeScene?.theme, world.defaultTheme]);

  const syncFromDom = useCallback(() => {
    const doc = document.documentElement;
    const total = doc.scrollHeight - window.innerHeight;
    const rawProgress =
      total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${rawProgress})`;
    }
    setScrollP((prevP) => (Math.abs(prevP - rawProgress) < 0.001 ? prevP : rawProgress));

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

    // In deterministic screenshot inspection with explicit ?scene= / ?wipe=, lock requested scene state
    if (initialQa.screenshot && initialQa.hasScene) {
      return;
    }

    const elements = trackedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const probeY = Math.min(window.innerHeight * 0.36, 320);

    // Compute directional architectural clip-path wipe progress across scene boundary zones
    if (!reduced) {
      let nextWipe: WipeState | null = null;
      const wipeWindowPx = 220;
      for (let idx = 1; idx < world.scenes.length; idx++) {
        const boundaryId = world.scenes[idx].chapterIds[0];
        if (!boundaryId) continue;
        const boundaryEl = document.getElementById(boundaryId);
        if (!boundaryEl) continue;
        const topDist = boundaryEl.getBoundingClientRect().top - probeY;
        if (topDist > 0 && topDist < wipeWindowPx) {
          const t = clamp01(1 - topDist / wipeWindowPx);
          nextWipe = { fromIdx: idx - 1, toIdx: idx, t };
          break;
        }
      }
      if (nextWipe) {
        setWipeState(nextWipe);
      } else {
        // Settled cleanly onto one scene
        setWipeState((prevWipe) => {
          const curIdx =
            window.scrollY > 40 &&
            total > 0 &&
            window.scrollY + window.innerHeight >= doc.scrollHeight - 64
              ? world.scenes.length - 1
              : undefined;
          if (
            curIdx !== undefined &&
            prevWipe.fromIdx === curIdx &&
            prevWipe.toIdx === curIdx
          ) {
            return prevWipe;
          }
          return prevWipe;
        });
      }
    }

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
      setWipeState({ fromIdx: lastSceneIdx, toIdx: lastSceneIdx, t: 1 });
      return;
    }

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

    // Ensure settled wipe matches activeSceneIndex outside active wipe band
    if (reduced) {
      setWipeState({ fromIdx: nextSceneIdx, toIdx: nextSceneIdx, t: 1 });
    } else {
      const wipeWindowPx = 220;
      let inBand = false;
      for (let idx = 1; idx < world.scenes.length; idx++) {
        const boundaryId = world.scenes[idx].chapterIds[0];
        const boundaryEl = boundaryId ? document.getElementById(boundaryId) : null;
        if (!boundaryEl) continue;
        const topDist = boundaryEl.getBoundingClientRect().top - probeY;
        if (topDist > 0 && topDist < wipeWindowPx) {
          inBand = true;
          break;
        }
      }
      if (!inBand) {
        setWipeState({ fromIdx: nextSceneIdx, toIdx: nextSceneIdx, t: 1 });
      }
    }
  }, [
    trackedIds,
    heroId,
    chapters,
    chapterToScene,
    world.scenes,
    reduced,
    initialQa.screenshot,
    initialQa.hasScene,
  ]);

  useEffect(() => {
    if (initialQa.screenshot && initialQa.hasScene) {
      const targetScene = world.scenes[initialQa.sceneIdx];
      const targetId = targetScene?.chapterIds[0] ?? heroId;
      if (initialQa.sceneIdx === 0) {
        window.scrollTo({ top: 0, behavior: "auto" });
      } else {
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          const top = Math.max(
            0,
            targetEl.getBoundingClientRect().top + window.scrollY - 90
          );
          window.scrollTo({ top, behavior: "auto" });
        }
      }
      const nextIdx =
        initialQa.hasWipe && initialQa.sceneIdx > 0 && initialQa.wipeVal < 0.5
          ? initialQa.sceneIdx - 1
          : initialQa.sceneIdx;
      setActiveSceneIndex(nextIdx);
      setWipeState(
        initialQa.hasWipe && initialQa.sceneIdx > 0
          ? {
              fromIdx: initialQa.sceneIdx - 1,
              toIdx: initialQa.sceneIdx,
              t: initialQa.wipeVal,
            }
          : {
              fromIdx: initialQa.sceneIdx,
              toIdx: initialQa.sceneIdx,
              t: 1,
            }
      );
      setActiveId(
        targetScene?.chapterIds.find((c) => c !== heroId) ?? chapters[0]?.id ?? ""
      );
      syncFromDom();
      return;
    }

    setActiveId(chapters[0]?.id ?? "");
    setActiveSceneIndex(0);
    setWipeState({ fromIdx: 0, toIdx: 0, t: 1 });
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
  }, [
    trackedIds,
    chapters,
    heroId,
    world.scenes,
    initialQa.screenshot,
    initialQa.hasScene,
    initialQa.sceneIdx,
    initialQa.hasWipe,
    initialQa.wipeVal,
    syncFromDom,
  ]);

  // Deterministic QA readiness hook (#screenshot-ready once visible images + fonts load)
  useEffect(() => {
    if (!initialQa.screenshot) return;
    let cancelled = false;
    document.body.removeAttribute("id");

    const waitReady = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => {});
      }
      const imgs = Array.from(document.querySelectorAll("img"));
      await Promise.all(
        imgs.map((img) => {
          const cs = window.getComputedStyle(img);
          if (cs.visibility === "hidden" || cs.display === "none") {
            return Promise.resolve();
          }
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          return new Promise<void>((resolve) => {
            const done = () => resolve();
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
            window.setTimeout(done, 5000);
          });
        })
      );
      await new Promise<void>((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => r()))
      );
      if (!cancelled) {
        document.body.id = "screenshot-ready";
      }
    };

    waitReady();
    return () => {
      cancelled = true;
    };
  }, [
    initialQa.screenshot,
    activeSceneIndex,
    wipeState.fromIdx,
    wipeState.toIdx,
    wipeState.t,
  ]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || initialQa.screenshot || e.pointerType !== "mouse") return;
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    setPointerOffset({ x: nx, y: ny });
  };

  const handleJumpToId = (targetId: string, offset = -84) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    scrollTo(el, { offset });
  };

  const sceneNum = String(activeSceneIndex + 1).padStart(2, "0");
  const sceneTotal = String(world.scenes.length).padStart(2, "0");

  const wipeActive = wipeState.fromIdx !== wipeState.toIdx && wipeState.t > 0 && wipeState.t < 1;
  const px = reduced ? 0 : pointerOffset.x;
  const py = reduced ? 0 : pointerOffset.y;

  // Opening Z-sandwiched monogram smoothly recedes after scrolling out of opening viewport
  const monogramOpacity = reduced ? 0 : lerp(0.88, 0, clamp01(scrollP / 0.16));
  const nearBlurPx = reduced ? 0 : lerp(0, 2.4, clamp01(scrollP * 2.2));

  // Edge-clamped parallax transforms (prevent inward travel from revealing cut borders beyond 3vw/3dvh overscan)
  const sceneTransform = reduced
    ? "scale(1.02)"
    : `translate3d(${(-px * 5).toFixed(1)}px, ${(10 - scrollP * 22 - py * 4).toFixed(1)}px, 0) scale(${(1.03 + scrollP * 0.035).toFixed(4)})`;

  const midTx = Math.min(8, lerp(0, -18, scrollP) - px * 16);
  const midTy = Math.max(-8, lerp(14, -4, scrollP) - py * 10);
  const midTransform = reduced
    ? "translate3d(-6px, 6px, 0) scale(1.02)"
    : `translate3d(${midTx.toFixed(1)}px, ${midTy.toFixed(1)}px, 0) scale(1.04)`;

  const nearTx = Math.min(6, lerp(-6, -28, scrollP) + px * 22);
  const nearTy = Math.min(10, Math.max(-10, lerp(0, -8, scrollP) + py * 12));
  const nearTransform = reduced
    ? "translate3d(-6px, 0, 0) scale(1.02)"
    : `translate3d(${nearTx.toFixed(1)}px, ${nearTy.toFixed(1)}px, 0) scale(1.05)`;

  return (
    <div className="relative pt-14" onPointerMove={handlePointerMove}>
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

      {/* Fixed Full-Bleed 3-Plane 2.5D Living-World Stage (clipped cleanly above Footer) */}
      <div
        ref={stageRef}
        aria-hidden="true"
        data-world-planes="3"
        className={`fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-300 no-print ${
          isDarkScene ? "bg-[#0D0D0C]" : "bg-[#EAE4D7]"
        }`}
        style={
          footerOverlap > 0
            ? { clipPath: `inset(0 0 ${footerOverlap}px 0)` }
            : undefined
        }
      >
        <div className="case-cover-frame">
          {/* z-scene Layer Stack (Culled to only active/wiping scenes; crisp clip-path transition) */}
          {world.scenes.map((scene, idx) => {
            const isIncoming = wipeActive && idx === wipeState.toIdx;
            const isOutgoing = wipeActive && idx === wipeState.fromIdx;
            const isSettledActive = !wipeActive && idx === activeSceneIndex;
            const isVisible = isIncoming || isOutgoing || isSettledActive;
            const objectPos = getObjectPositionClass(scene.focalSide);

            return (
              <img
                key={scene.id}
                src={scene.image}
                alt=""
                loading="eager"
                fetchPriority={idx === 0 ? "high" : undefined}
                style={{
                  zIndex: isIncoming ? 4 : 2,
                  visibility: isVisible ? "visible" : "hidden",
                  opacity: isVisible ? 1 : 0,
                  clipPath: isIncoming
                    ? `inset(${((1 - wipeState.t) * 100).toFixed(2)}% 0 0 0)`
                    : "none",
                  transform: sceneTransform,
                }}
                className={`absolute inset-0 w-full h-full object-cover ${objectPos} will-change-transform`}
              />
            );
          })}

          {/* Subtle Drafting Grid Overlay anchored at Scene Plane */}
          <div
            className={
              isDarkScene
                ? "atelier-grid-dark-overlay opacity-75"
                : "atelier-grid-light-overlay opacity-65"
            }
            style={{ zIndex: 8 }}
          />

          {/* z-mid: Grounded Mid-Plane Artifact Anchored Bottom-Left (zero white halo) */}
          <img
            src={world.midLayer}
            alt={world.midAlt || ""}
            loading="eager"
            className="hidden lg:block absolute inset-0 w-full h-full object-cover object-left-bottom will-change-transform"
            style={{
              zIndex: 16,
              transform: midTransform,
            }}
          />

          {/* z-near: Near-Lens Architectural Margin Prop Anchored Far-Left with Subtle Optical Rack-Focus */}
          <img
            src={world.nearLayer}
            alt=""
            loading="eager"
            className="hidden lg:block absolute inset-0 w-full h-full object-cover object-left will-change-transform"
            style={{
              zIndex: 20,
              filter: nearBlurPx >= 0.2 ? `blur(${nearBlurPx.toFixed(1)}px)` : "none",
              transform: nearTransform,
            }}
          />
        </div>

        {/* Architectural Safe-Zone Scrim: light daylight paper veil (keeps left 34% crisp & calm) */}
        <div
          className="hidden lg:block absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: isDarkScene ? 0 : 1,
            background:
              "linear-gradient(90deg, rgba(234,228,215,0.00) 0%, rgba(234,228,215,0.04) 24%, rgba(234,228,215,0.74) 44%, rgba(234,228,215,0.92) 100%)",
          }}
        />

        {/* Architectural Safe-Zone Scrim: dark studio/night veil (keeps left 34% crisp & calm) */}
        <div
          className="hidden lg:block absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: isDarkScene ? 1 : 0,
            background:
              "linear-gradient(90deg, rgba(13,13,12,0.00) 0%, rgba(13,13,12,0.08) 24%, rgba(13,13,12,0.80) 44%, rgba(13,13,12,0.94) 100%)",
          }}
        />

        {/* Tablet/mobile full-width contrast floor */}
        <div
          className={`lg:hidden absolute inset-0 transition-colors duration-300 ${
            isDarkScene ? "bg-[#0D0D0C]/82" : "bg-[#EAE4D7]/82"
          }`}
        />

        {/* Architectural Wipe Seam Cut-Line above midground props & gradient scrim during transitions */}
        {wipeActive && (
          <div
            data-world-wipe-seam
            className="hidden lg:block fixed left-0 right-0 h-[2px] bg-[#E05246] pointer-events-none"
            style={{
              zIndex: 25,
              top: `calc(-3dvh + ${(106 * (1 - wipeState.t)).toFixed(2)}dvh)`,
              boxShadow: "0 0 8px rgba(224, 82, 70, 0.45)",
            }}
          />
        )}

        {/* Opening Archival Case Monogram (desktop pocket clear of z-mid/z-near, aside, and bottom badge) */}
        {monogramOpacity > 0.02 && (
          <div
            data-world-monogram
            className={`hidden lg:flex fixed left-5 bottom-[120px] xl:bottom-[132px] flex-col gap-0.5 px-3 py-2 border-l-2 border-accent backdrop-blur-sm select-none pointer-events-none transition-colors duration-300 ${
              isDarkScene
                ? "bg-[#0D0D0C]/90 text-[#EFEBE1]"
                : "bg-[#F4F0E7]/92 text-[#1C1B19]"
            }`}
            style={{
              zIndex: 22,
              opacity: monogramOpacity,
              transform: reduced
                ? "none"
                : `translate3d(${(-px * 8).toFixed(1)}px, ${(scrollP * -22 - py * 5).toFixed(1)}px, 0)`,
            }}
          >
            <span className="font-mono text-[13px] font-bold tracking-wider text-accent tabular-nums">
              CASE {world.displayCode}
            </span>
            <span
              className="font-sans font-bold tracking-[-0.03em] leading-[0.95] whitespace-nowrap"
              style={{ fontSize: "clamp(1.65rem, min(2.4vw, 3.6dvh), 2.35rem)" }}
            >
              {world.monogramEn}
            </span>
          </div>
        )}

        {/* Bottom-left architectural world scene badge (desktop lg:) */}
        <div
          data-world-scene-badge
          data-scene-id={activeScene?.id ?? ""}
          data-scene-theme={activeScene?.theme ?? world.defaultTheme}
          className={`hidden lg:flex fixed bottom-5 left-5 z-20 max-w-[320px] px-3.5 py-2.5 border backdrop-blur-md transition-colors duration-300 flex-col gap-1 pointer-events-none ${
            isDarkScene
              ? "bg-[#0D0D0C]/92 border-[#EFEBE1]/25 text-[#EFEBE1]"
              : "bg-[#F4F0E7]/94 border-[#1C1B19]/25 text-[#1C1B19]"
          }`}
        >
          <div className="flex items-center gap-2 font-mono text-[13px] font-bold tracking-wide tabular-nums leading-snug">
            <span
              className="inline-block w-2 h-2 bg-accent shrink-0"
              aria-hidden="true"
            />
            <span>
              {world.worldTitle} · {sceneNum}/{sceneTotal} · {activeScene?.label}
            </span>
          </div>
          {activeScene?.caption && (
            <p
              className={`hidden xl:block text-[13px] leading-[1.4] line-clamp-2 ${
                isDarkScene ? "text-[#DCD7CC]" : "text-[#2C2B28]"
              }`}
            >
              {activeScene.caption}
            </p>
          )}
        </div>
      </div>

      {/* Mobile & Tablet Top 2.5D Layered Hero Banner (<1024px) */}
      <div className="lg:hidden relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 pb-2 no-print">
        <div
          className={`relative aspect-video w-full overflow-hidden border ${
            heroTheme === "dark"
              ? "bg-[#0D0D0C] border-[#EFEBE1]/25"
              : "bg-[#EAE4D7] border-[#1C1B19]/25"
          }`}
        >
          <img
            src={world.scenes[0]?.image}
            alt={world.worldTitle}
            loading="eager"
            className="w-full h-full object-cover object-[24%_center]"
          />
          <img
            src={world.midLayer}
            alt=""
            aria-hidden="true"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-left-bottom pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
            style={{
              background:
                heroTheme === "dark"
                  ? "linear-gradient(180deg, transparent 0%, rgba(13,13,12,0.88) 100%)"
                  : "linear-gradient(180deg, transparent 0%, rgba(28,27,25,0.78) 100%)",
            }}
          />
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[13px] font-bold text-[#EFEBE1] tabular-nums">
            <span>
              {world.displayCode} · {world.worldTitle}
            </span>
            <span className="font-mono">{world.monogramEn}</span>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Sticky Chapter Jump Bar */}
      <div
        className={`lg:hidden sticky top-14 z-20 backdrop-blur-md border-b no-print transition-colors duration-300 ${
          isDarkScene
            ? "world-plane-dark border-x-0 border-t-0"
            : "world-plane-light border-x-0 border-t-0"
        }`}
      >
        <div className="relative max-w-[1280px] mx-auto">
          <div className="overflow-x-auto no-scrollbar">
            <nav
              aria-label="章节快速跳转"
              className="px-4 pr-8 flex items-center gap-4 min-h-[44px]"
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
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8"
            style={{
              background: isDarkScene
                ? "linear-gradient(90deg, transparent, rgba(13, 13, 12, 0.96))"
                : "linear-gradient(90deg, transparent, rgba(244, 240, 231, 0.96))",
            }}
          />
        </div>
      </div>

      {/* Main Spatial Grid: Left Open Living-World Window + Right Embedded Architectural Planes */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 3 Columns: Compact Sticky Atelier Index above Open World Window */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20">
            <div
              data-lenis-prevent
              className={`max-w-[252px] max-h-[calc(100dvh-210px)] overflow-y-auto p-3.5 transition-colors duration-300 ${
                isDarkScene ? "world-plane-dark" : "world-plane-light"
              }`}
            >
              <div className="border-t-[1.5px] border-ink-title pt-2.5">
                <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-ink-muted tabular-nums">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Compass
                      size={14}
                      weight="bold"
                      className="shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{world.worldTitle}</span>
                  </span>
                  <span className="shrink-0">
                    {sceneNum}/{sceneTotal}
                  </span>
                </div>

                <div className="mt-2.5 text-[13px] font-bold text-ink-muted">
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
                        <span className="text-[13px] tabular-nums text-ink-muted shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="leading-snug">{c.label}</span>
                      </a>
                    );
                  })}
                </nav>

                <div className="mt-2.5 pt-2.5 border-t border-rule">
                  <div className="text-[13px] font-bold text-ink-muted mb-1.5">
                    空间机位切换
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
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
                          className={`min-h-[36px] px-2 py-1 border text-left text-[13px] font-bold flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                            active
                              ? "bg-[#A6342B] text-[#EFEBE1] border-[#A6342B]"
                              : "border-rule-soft text-ink-body hover:border-ink-title hover:text-ink-title"
                          }`}
                        >
                          <span className="truncate">{shortRoom}</span>
                          <span className="font-mono text-[13px] tabular-nums shrink-0">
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
            {/* Hero + Ledger Architectural Plane with Corner Crop Marks */}
            <section
              id={heroId}
              className={`relative scroll-mt-20 p-5 sm:p-7 lg:p-9 ${
                heroTheme === "dark" ? "world-plane-dark" : "world-plane-light"
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-accent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-accent"
              />

              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-rule-soft">
                <Link
                  to="/#collection"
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
                    <p className="mt-4 py-0.5 text-[16px] leading-[1.68] text-ink-body prose-measure">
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

            {/* Case Chapters */}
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
                  className="group min-h-[44px] border-t-[1.5px] border-rule pt-4 flex flex-col gap-2 hover:border-ink-title transition-colors"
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
                  className="group min-h-[44px] border-t-[1.5px] border-ink-title pt-4 flex flex-col gap-2 sm:text-right sm:items-end hover:border-accent transition-colors"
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
