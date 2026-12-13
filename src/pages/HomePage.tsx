import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import type { ArchiveDossierCase } from "../data/archive";
import { ACT_STOPS, getArchiveCaseById } from "../data/atelier";
import { AtelierStage } from "../components/atelier/AtelierStage";
import { CaseInspectionModal } from "../components/atelier/CaseInspectionModal";
import {
  preloadCaseRoute,
  SceneTransitionCurtain,
  type CurtainState,
} from "../components/spatial/SceneTransitionCurtain";
import { useSmoothScroll } from "../components/spatial/SmoothScrollProvider";

declare global {
  interface Window {
    __PORTFOLIO_STAGE__?: {
      openCase: (caseId: string) => void;
      jumpAct: (p: number) => void;
    };
  }
}

const INITIAL_CURTAIN: CurtainState = {
  active: false,
  phase: "closing",
  theme: "dark",
};

const HASH_TO_STOP: Record<string, { p: number; mobileId: string }> = {
  "#cover": { p: ACT_STOPS.cover.anchor, mobileId: "cover" },
  "#dossier": { p: ACT_STOPS.cover.anchor, mobileId: "cover" },
  "#collection": { p: ACT_STOPS.plinth.anchor, mobileId: "mobile-collection" },
  "#hall": { p: ACT_STOPS.plinth.anchor, mobileId: "mobile-collection" },
  "#method": { p: ACT_STOPS.atelier.anchor, mobileId: "method" },
  "#specimens": { p: ACT_STOPS.specimens.anchor, mobileId: "method" },
  "#archive": { p: ACT_STOPS.finale.anchor, mobileId: "archive" },
};

export function HomePage() {
  const navigate = useNavigate();
  const { isReducedMotion } = useSmoothScroll();

  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [curtain, setCurtain] = useState<CurtainState>(INITIAL_CURTAIN);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const handleOpenCase = useCallback((caseId: string) => {
    setActiveCaseId(getArchiveCaseById(caseId).id);
  }, []);

  const handleCloseCase = useCallback(() => {
    setActiveCaseId(null);
  }, []);

  // Expose deterministic stage controls for QA & external triggers
  useEffect(() => {
    window.__PORTFOLIO_STAGE__ = {
      openCase: handleOpenCase,
      jumpAct: (p: number) => {
        window.dispatchEvent(new CustomEvent("yy-atelier-jump", { detail: p }));
      },
    };
    return () => {
      delete window.__PORTFOLIO_STAGE__;
    };
  }, [handleOpenCase]);

  // Honor hash navigation on desktop Atelier stage and mobile flow
  useEffect(() => {
    const applyHash = () => {
      const target = HASH_TO_STOP[window.location.hash];
      if (!target) return;
      if (window.innerWidth >= 1024) {
        window.dispatchEvent(new CustomEvent("yy-atelier-jump", { detail: target.p }));
      } else {
        const el = document.getElementById(target.mobileId);
        el?.scrollIntoView({ behavior: "auto" });
      }
    };
    const timer = window.setTimeout(applyHash, 80);
    window.addEventListener("hashchange", applyHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", applyHash);
    };
  }, []);

  // Darkroom Inspector CTA -> /work/* (or /about) with light-consistent iris curtain
  const handleNavigateCase = useCallback(
    (item: ArchiveDossierCase) => {
      const targetPath = item.secondaryRoutePath || item.routePath;
      preloadCaseRoute(targetPath);

      if (isReducedMotion) {
        setActiveCaseId(null);
        navigate(targetPath);
        return;
      }

      clearTimers();
      setCurtain({
        active: true,
        phase: "closing",
        theme: item.darkTheme ? "dark" : "light",
        code: item.code,
        label: item.title,
      });

      const navTimer = window.setTimeout(() => {
        setActiveCaseId(null);
        navigate(targetPath);
      }, 240);

      timersRef.current.push(navTimer);
    },
    [clearTimers, isReducedMotion, navigate]
  );

  return (
    <div>
      <AtelierStage onOpenCase={handleOpenCase} />

      <CaseInspectionModal
        activeCaseId={activeCaseId}
        onSelectCase={handleOpenCase}
        onClose={handleCloseCase}
        onNavigateCase={handleNavigateCase}
      />

      <SceneTransitionCurtain state={curtain} />
    </div>
  );
}
