import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { DownloadSimple } from "@phosphor-icons/react";
import type { ArchiveDossierCase, PillarKey } from "../data/archive";
import { DOWNLOAD_ASSETS } from "../data/profile";
import { DossierOpeningStage } from "../components/spatial/DossierOpeningStage";
import { ArchiveHallStage } from "../components/spatial/ArchiveHallStage";
import { DossierSpreadOverlay } from "../components/spatial/DossierSpreadOverlay";
import {
  preloadCaseRoute,
  SceneTransitionCurtain,
  type CurtainState,
} from "../components/spatial/SceneTransitionCurtain";
import { useSmoothScroll } from "../components/spatial/SmoothScrollProvider";
import { ParallaxWindow } from "../components/Parallax";
import { EmailCopyButton } from "../components/EmailCopyButton";

const INITIAL_CURTAIN: CurtainState = {
  active: false,
  phase: "closing",
  theme: "dark",
};

export function HomePage() {
  const navigate = useNavigate();
  const { scrollTo, isReducedMotion } = useSmoothScroll();

  const [activePillar, setActivePillar] = useState<PillarKey>("I");
  const [spreadOpen, setSpreadOpen] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [curtain, setCurtain] = useState<CurtainState>(INITIAL_CURTAIN);

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Scene 1 -> Scene 2 smooth entrance into #hall
  const handleEnterHall = useCallback(() => {
    const hallEl = document.getElementById("hall");
    if (!hallEl) return;

    window.dispatchEvent(new CustomEvent("yy-home-section", { detail: "hall" }));
    if (window.location.hash !== "#hall") {
      window.history.replaceState(null, "", "/#hall");
    }

    if (isReducedMotion) {
      const targetY = Math.max(
        0,
        Math.round(hallEl.getBoundingClientRect().top + window.scrollY - 56)
      );
      scrollTo(targetY, { immediate: true });
      return;
    }

    clearTimers();
    setCurtain({
      active: true,
      phase: "closing",
      theme: "dark",
      code: "01",
      label: "三柱立体档案展厅",
    });

    const midTimer = window.setTimeout(() => {
      const targetY = Math.max(
        0,
        Math.round(hallEl.getBoundingClientRect().top + window.scrollY - 56)
      );
      scrollTo(targetY, { immediate: true });
      setCurtain((prev) => ({ ...prev, phase: "opening" }));
    }, 230);

    const endTimer = window.setTimeout(() => {
      setCurtain(INITIAL_CURTAIN);
    }, 560);

    timersRef.current.push(midTimer, endTimer);
  }, [clearTimers, isReducedMotion, scrollTo]);

  const handleOpenSpread = useCallback((initialCaseId?: string) => {
    setSelectedCaseId(initialCaseId ?? null);
    setSpreadOpen(true);
  }, []);

  const handleCloseSpread = useCallback(() => {
    setSpreadOpen(false);
    setSelectedCaseId(null);
  }, []);

  // Scene 2 Briefing Sheet -> /work/* (or /about) with light-consistent iris curtain
  const handleNavigateCase = useCallback(
    (item: ArchiveDossierCase) => {
      const targetPath = item.secondaryRoutePath || item.routePath;
      preloadCaseRoute(targetPath);

      if (isReducedMotion) {
        setSpreadOpen(false);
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
        setSpreadOpen(false);
        navigate(targetPath);
      }, 260);

      timersRef.current.push(navTimer);
    },
    [clearTimers, isReducedMotion, navigate]
  );

  return (
    <div>
      {/* Scene 1: Warm Daylight Archive Desk + Manila Dossier Opening & Sheet Shuffle */}
      <DossierOpeningStage onEnterHall={handleEnterHall} />

      {/* Scene 2: Dark Spotlight Three-Pillar Archive Hall */}
      <ArchiveHallStage
        activePillar={activePillar}
        onSelectPillar={setActivePillar}
        onOpenSpread={handleOpenSpread}
      />

      {/* Closing Museum Archive Footer Link Band (Dual PDF + /about) */}
      <section
        aria-label="档案归档与资料下载"
        className="relative overflow-hidden bg-paper-alt border-b border-rule"
      >
        <ParallaxWindow
          shiftPercent={6}
          className="hidden lg:block absolute inset-y-0 right-0 w-[60%] pointer-events-none"
        >
          <img
            src="/images/flow/closing-atelier.jpeg"
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-right"
          />
        </ParallaxWindow>
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, #E6E1D5 0%, #E6E1D5 42%, rgba(230,225,213,0.80) 68%, rgba(230,225,213,0.14) 100%)",
          }}
        />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <div className="max-w-[600px] border-t-[2px] border-accent pt-5">
            <h2 className="text-[26px] sm:text-[32px] font-bold leading-[1.2] text-ink-title">
              从业务界定到可运行原型，每一步皆可验证。
            </h2>
            <p className="mt-4 text-[15px] leading-[1.68] text-ink-body">
              如果您需要更完整的书面归档或专项用户研究细节，可直接下载以下两份完整 PDF 文档，或通过邮箱联系沟通面试与团队协作。
            </p>

            <div className="mt-6 flex flex-col gap-3">
              {DOWNLOAD_ASSETS.map((doc) => (
                <a
                  key={doc.id}
                  href={doc.href}
                  download={doc.filename}
                  className="min-h-[52px] px-4 py-3 border border-ink-title bg-plate flex items-center justify-between gap-4 hover:border-accent hover:bg-paper transition-colors"
                >
                  <div>
                    <div className="text-[15px] font-bold text-ink-title">
                      {doc.title}
                    </div>
                    <div className="text-[13px] text-ink-muted tabular-nums">
                      {doc.pages} · {doc.size}
                    </div>
                  </div>
                  <DownloadSimple
                    size={20}
                    weight="bold"
                    className="text-accent shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-rule flex flex-wrap items-center justify-between gap-4">
              <EmailCopyButton />
              <Link to="/about" className="swiss-link text-[15px] font-bold">
                查看个人能力与边界总表 →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Scene 2 Expanded Manila Folders & 4-Field Case Briefing Sheet Overlay */}
      <DossierSpreadOverlay
        isOpen={spreadOpen}
        activePillar={activePillar}
        selectedCaseId={selectedCaseId}
        onSelectPillar={setActivePillar}
        onSelectCaseId={setSelectedCaseId}
        onClose={handleCloseSpread}
        onNavigateCase={handleNavigateCase}
      />

      {/* Light-Consistent Architectural Transition Curtain */}
      <SceneTransitionCurtain state={curtain} />
    </div>
  );
}
