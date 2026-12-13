import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import {
  CaretDown,
  CheckSquare,
  DownloadSimple,
  GridFour,
  List,
  SlidersHorizontal,
  X,
} from "@phosphor-icons/react";
import { useInspector } from "./SwissInspector";
import { useSmoothScroll } from "./spatial/SmoothScrollProvider";
import { DOWNLOAD_ASSETS } from "../data/profile";
import { PROJECTS } from "../data/projects";

export function Navbar() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { showGrid, showAudit, toggleGrid, toggleAudit } = useInspector();
  const { scrollTo } = useSmoothScroll();

  const isHome = pathname === "/";
  const isWorkRoute = pathname.startsWith("/work/");
  const portfolioPdf = DOWNLOAD_ASSETS[0];

  const [scrolled, setScrolled] = useState(false);
  const [homeSection, setHomeSection] = useState<"dossier" | "hall">(() =>
    hash === "#hall" ? "hall" : "dossier"
  );
  const [isDarkHallBar, setIsDarkHallBar] = useState(() => isHome && hash === "#hall");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [casesOpen, setCasesOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);

  const casesMenuRef = useRef<HTMLDivElement>(null);
  const casesBtnRef = useRef<HTMLButtonElement>(null);
  const auditMenuRef = useRef<HTMLDivElement>(null);
  const auditBtnRef = useRef<HTMLButtonElement>(null);
  const navLockRef = useRef<{ section: "dossier" | "hall"; until: number } | null>(null);

  const solidBar = !isHome || scrolled || showAudit || mobileOpen || casesOpen || auditOpen;

  useEffect(() => {
    setMobileOpen(false);
    setCasesOpen(false);
    setAuditOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    if (!isHome) {
      setIsDarkHallBar(false);
      return;
    }
    const target: "dossier" | "hall" = hash === "#hall" ? "hall" : "dossier";
    setHomeSection(target);
    setIsDarkHallBar(target === "hall");
  }, [isHome, hash]);

  useEffect(() => {
    let raf = 0;
    const syncScrollState = () => {
      raf = 0;
      setScrolled(window.scrollY > 36);
      if (!isHome) {
        setIsDarkHallBar(false);
        return;
      }

      const lock = navLockRef.current;
      if (lock && performance.now() < lock.until) {
        setHomeSection(lock.section);
        setIsDarkHallBar(lock.section === "hall");
        return;
      }
      navLockRef.current = null;

      const hallEl = document.getElementById("hall");
      if (!hallEl) return;
      const rect = hallEl.getBoundingClientRect();
      const triggerY = Math.min(window.innerHeight * 0.42, 340);
      const nextSection: "dossier" | "hall" = rect.top <= triggerY ? "hall" : "dossier";
      const inDarkBand = rect.top <= 72 && rect.bottom > 56;
      setHomeSection((prev) => (prev === nextSection ? prev : nextSection));
      setIsDarkHallBar((prev) => (prev === inDarkBand ? prev : inDarkBand));
    };

    const scheduleSync = () => {
      if (!raf) raf = requestAnimationFrame(syncScrollState);
    };

    const onCustomSection = (e: Event) => {
      const detail = (e as CustomEvent<"dossier" | "hall">).detail;
      if (detail === "dossier" || detail === "hall") {
        navLockRef.current = { section: detail, until: performance.now() + 850 };
        setHomeSection(detail);
        setIsDarkHallBar(detail === "hall");
      }
    };

    syncScrollState();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    window.addEventListener("yy-home-section", onCustomSection);
    return () => {
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("yy-home-section", onCustomSection);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isHome]);

  useEffect(() => {
    if (!casesOpen && !auditOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (casesOpen && casesMenuRef.current && !casesMenuRef.current.contains(target)) {
        setCasesOpen(false);
      }
      if (auditOpen && auditMenuRef.current && !auditMenuRef.current.contains(target)) {
        setAuditOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (casesOpen) {
          setCasesOpen(false);
          casesBtnRef.current?.focus();
        }
        if (auditOpen) {
          setAuditOpen(false);
          auditBtnRef.current?.focus();
        }
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [casesOpen, auditOpen]);

  const handleAnchorNav = (targetId: "dossier" | "hall") => {
    setMobileOpen(false);
    setCasesOpen(false);
    setAuditOpen(false);
    navLockRef.current = { section: targetId, until: performance.now() + 850 };
    setHomeSection(targetId);
    setIsDarkHallBar(targetId === "hall");

    if (pathname === "/") {
      if (targetId === "dossier") {
        scrollTo(0, { duration: 0.65 });
      } else {
        const el = document.getElementById("hall");
        if (el) {
          scrollTo(el, { offset: -56, duration: 0.7 });
        }
      }
      if (window.location.hash !== `#${targetId}`) {
        window.history.replaceState(null, "", `/#${targetId}`);
      }
      return;
    }
    navigate(`/#${targetId}`);
  };

  const dossierActive = isHome && homeSection === "dossier";
  const hallActive = isHome && homeSection === "hall";

  const barSurfaceClass = isDarkHallBar
    ? "bg-[#141311]/92 backdrop-blur-md border-b border-[#EFEBE1]/15 text-[#EFEBE1]"
    : solidBar
    ? "bg-paper/95 backdrop-blur-md border-b border-rule text-ink-title"
    : "bg-paper/85 backdrop-blur-sm border-b border-rule/60 text-ink-title";

  const linkClass = (active: boolean) =>
    `min-h-[44px] inline-flex items-center text-[14px] whitespace-nowrap border-b-2 transition-colors duration-200 tabular-nums ${
      isDarkHallBar
        ? active
          ? "border-[#E05246] text-[#EFEBE1] font-bold"
          : "border-transparent text-[#C9C3B6] hover:text-[#EFEBE1] hover:border-[#EFEBE1]/35"
        : active
        ? "border-accent text-ink-title font-bold"
        : "border-transparent text-ink-body hover:text-ink-title hover:border-rule"
    }`;

  return (
    <header
      data-nav-active={isHome ? homeSection : pathname}
      data-nav-theme={isDarkHallBar ? "dark" : "light"}
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 no-print ${barSurfaceClass}`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-3">
        <Link
          to="/#dossier"
          onClick={(e) => {
            if (pathname === "/") {
              e.preventDefault();
              handleAnchorNav("dossier");
            }
          }}
          className={`inline-flex items-center gap-2.5 min-h-[44px] font-bold text-[16px] tracking-tight shrink-0 transition-colors ${
            isDarkHallBar ? "text-[#EFEBE1]" : "text-ink-title"
          }`}
        >
          <span
            className={`inline-block w-2.5 h-2.5 shrink-0 ${
              isDarkHallBar ? "bg-[#E05246]" : "bg-accent"
            }`}
            aria-hidden="true"
          />
          <span>袁烨</span>
        </Link>

        {/* Museum Guide Primary Navigation */}
        <nav
          aria-label="主导航"
          className="hidden md:flex items-center gap-4 lg:gap-6"
        >
          <a
            href="/#dossier"
            aria-current={dossierActive ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault();
              handleAnchorNav("dossier");
            }}
            className={linkClass(dossierActive)}
          >
            00 档案
          </a>

          <a
            href="/#hall"
            aria-current={hallActive ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault();
              handleAnchorNav("hall");
            }}
            className={linkClass(hallActive)}
          >
            01 展厅
          </a>

          <div ref={casesMenuRef} className="relative">
            <button
              ref={casesBtnRef}
              type="button"
              onClick={() => {
                setCasesOpen((v) => !v);
                setAuditOpen(false);
              }}
              aria-expanded={casesOpen}
              aria-haspopup="menu"
              aria-controls="nav-cases-menu"
              className={`${linkClass(isWorkRoute || casesOpen)} gap-1 cursor-pointer`}
            >
              <span>全部案例</span>
              <CaretDown
                size={13}
                weight="bold"
                aria-hidden="true"
                className={`transition-transform duration-150 ${
                  casesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {casesOpen && (
              <div
                id="nav-cases-menu"
                role="menu"
                aria-label="全部 5 项设计案例"
                className="absolute left-0 top-full mt-1 w-[320px] bg-plate border border-ink-title z-50"
              >
                <div className="px-3.5 py-2 border-b border-rule-soft text-[13px] font-bold text-ink-muted flex items-center justify-between">
                  <span>馆藏案例目录</span>
                  <span className="tabular-nums">01 — 05</span>
                </div>
                <div className="flex flex-col">
                  {PROJECTS.map((proj) => {
                    const active = pathname === proj.path;
                    return (
                      <Link
                        key={proj.slug}
                        role="menuitem"
                        to={proj.path}
                        onClick={() => setCasesOpen(false)}
                        className={`min-h-[44px] px-3.5 py-2.5 border-b border-rule-soft last:border-b-0 flex items-center justify-between gap-3 text-[14px] transition-colors ${
                          active
                            ? "bg-paper-alt text-accent font-bold"
                            : "text-ink-title hover:bg-paper"
                        }`}
                      >
                        <span className="truncate tabular-nums">
                          <span className="font-bold mr-2">{proj.num}</span>
                          <span>{proj.shortTitle}</span>
                        </span>
                        <span className="text-[13px] text-ink-muted shrink-0">
                          {proj.stage}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/about"
            className={({ isActive }) => linkClass(isActive)}
          >
            关于与 PDF
          </NavLink>
        </nav>

        {/* Collapsed Inspector Popover + Quick PDF */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <div ref={auditMenuRef} className="relative">
            <button
              ref={auditBtnRef}
              type="button"
              onClick={() => {
                setAuditOpen((v) => !v);
                setCasesOpen(false);
              }}
              aria-expanded={auditOpen}
              aria-haspopup="true"
              aria-controls="nav-audit-popover"
              className={`min-h-[44px] px-3 inline-flex items-center gap-1.5 text-[13px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                isDarkHallBar
                  ? auditOpen || showGrid || showAudit
                    ? "bg-[#EFEBE1] text-[#141311] border-[#EFEBE1]"
                    : "bg-[#1F1D1A] text-[#EFEBE1] border-[#EFEBE1]/25 hover:border-[#EFEBE1]"
                  : auditOpen || showGrid || showAudit
                  ? "bg-ink-title text-paper border-ink-title"
                  : "bg-paper/90 text-ink-title border-rule hover:border-ink-title"
              }`}
            >
              <SlidersHorizontal size={15} weight="regular" aria-hidden="true" />
              <span>自检</span>
              {(showGrid || showAudit) && (
                <span
                  className="inline-block w-1.5 h-1.5 bg-accent"
                  aria-hidden="true"
                />
              )}
            </button>

            {auditOpen && (
              <div
                id="nav-audit-popover"
                role="region"
                aria-label="minimal-design 规则实时自检面板"
                className="absolute right-0 top-full mt-1 w-[240px] bg-plate border border-ink-title p-3 z-50 flex flex-col gap-2"
              >
                <div className="pb-1.5 border-b border-rule-soft text-[13px] font-bold text-ink-muted">
                  minimal-design 工具
                </div>
                <button
                  type="button"
                  onClick={toggleGrid}
                  aria-pressed={showGrid}
                  className={`min-h-[44px] w-full px-3 inline-flex items-center justify-between gap-2 text-[13px] font-bold border transition-colors cursor-pointer ${
                    showGrid
                      ? "bg-ink-title text-paper border-ink-title"
                      : "bg-paper text-ink-title border-rule hover:border-ink-title"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <GridFour size={15} weight="regular" aria-hidden="true" />
                    <span>12 栏栅格</span>
                  </span>
                  <span className="text-[13px]">
                    {showGrid ? "开" : "关"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleAudit}
                  aria-pressed={showAudit}
                  className={`min-h-[44px] w-full px-3 inline-flex items-center justify-between gap-2 text-[13px] font-bold border transition-colors cursor-pointer ${
                    showAudit
                      ? "bg-ink-title text-paper border-ink-title"
                      : "bg-paper text-ink-title border-rule hover:border-ink-title"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CheckSquare size={15} weight="regular" aria-hidden="true" />
                    <span>规则自检</span>
                  </span>
                  <span className="text-[13px]">
                    {showAudit ? "开" : "关"}
                  </span>
                </button>
              </div>
            )}
          </div>

          <a
            href={portfolioPdf.href}
            download={portfolioPdf.filename}
            className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 bg-accent text-paper border border-accent text-[13px] font-bold hover:bg-accent-hover transition-colors whitespace-nowrap"
          >
            <DownloadSimple size={15} weight="bold" aria-hidden="true" />
            <span>PDF 作品集</span>
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-drawer"
          aria-label={mobileOpen ? "关闭导航菜单" : "打开导航菜单"}
          className={`md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center border cursor-pointer transition-colors ${
            isDarkHallBar
              ? "border-[#EFEBE1]/30 bg-[#1F1D1A] text-[#EFEBE1]"
              : "border-rule bg-paper/90 text-ink-title"
          }`}
        >
          {mobileOpen ? (
            <X size={20} weight="bold" aria-hidden="true" />
          ) : (
            <List size={20} weight="bold" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-drawer"
          data-lenis-prevent
          className="md:hidden max-h-[calc(100dvh-56px)] overflow-y-auto border-t border-rule bg-paper px-4 py-4 flex flex-col gap-1"
        >
          <nav aria-label="移动端导航" className="flex flex-col">
            <a
              href="/#dossier"
              onClick={(e) => {
                e.preventDefault();
                handleAnchorNav("dossier");
              }}
              className={`min-h-[44px] flex items-center justify-between px-2 border-b border-rule-soft text-[15px] tabular-nums ${
                dossierActive ? "font-bold text-accent" : "text-ink-title"
              }`}
            >
              <span>00 档案</span>
            </a>

            <a
              href="/#hall"
              onClick={(e) => {
                e.preventDefault();
                handleAnchorNav("hall");
              }}
              className={`min-h-[44px] flex items-center justify-between px-2 border-b border-rule-soft text-[15px] tabular-nums ${
                hallActive ? "font-bold text-accent" : "text-ink-title"
              }`}
            >
              <span>01 展厅</span>
            </a>

            <div className="px-2 pt-3 pb-1 text-[13px] font-bold text-ink-muted">
              全部案例（01 — 05）
            </div>
            {PROJECTS.map((proj) => (
              <NavLink
                key={proj.slug}
                to={proj.path}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center justify-between px-2 border-b border-rule-soft text-[15px] tabular-nums ${
                    isActive ? "font-bold text-accent" : "text-ink-title"
                  }`
                }
              >
                <span>
                  {proj.num} · {proj.shortTitle}
                </span>
                <span className="text-[13px] text-ink-muted">{proj.stage}</span>
              </NavLink>
            ))}

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `min-h-[44px] flex items-center justify-between px-2 border-b border-rule-soft text-[15px] ${
                  isActive ? "font-bold text-accent" : "text-ink-title"
                }`
              }
            >
              <span>关于与 PDF</span>
            </NavLink>
          </nav>

          <div className="pt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleGrid}
              aria-pressed={showGrid}
              className={`min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 text-[14px] font-bold border cursor-pointer ${
                showGrid
                  ? "bg-ink-title text-paper border-ink-title"
                  : "bg-plate text-ink-title border-rule"
              }`}
            >
              <GridFour size={16} weight="regular" aria-hidden="true" />
              <span>12 栏栅格</span>
            </button>

            <button
              type="button"
              onClick={toggleAudit}
              aria-pressed={showAudit}
              className={`min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 text-[14px] font-bold border cursor-pointer ${
                showAudit
                  ? "bg-ink-title text-paper border-ink-title"
                  : "bg-plate text-ink-title border-rule"
              }`}
            >
              <CheckSquare size={16} weight="regular" aria-hidden="true" />
              <span>规则自检</span>
            </button>
          </div>

          <a
            href={portfolioPdf.href}
            download={portfolioPdf.filename}
            className="mt-2 min-h-[44px] w-full inline-flex items-center justify-center gap-2 bg-accent text-paper font-bold text-[15px]"
          >
            <DownloadSimple size={16} weight="bold" aria-hidden="true" />
            <span>下载 2026 PDF 作品集</span>
          </a>
        </div>
      )}
    </header>
  );
}
