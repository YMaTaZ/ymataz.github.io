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
import { ACT_STOPS, type AtelierActKey } from "../data/atelier";
import type { AtelierStageStateDetail } from "./atelier/AtelierStage";

const HOME_NAV_ITEMS: Array<{
  act: AtelierActKey;
  label: string;
  hash: string;
  stopP: number;
  mobileId: string;
}> = [
  { act: "cover", label: "封面", hash: "#cover", stopP: ACT_STOPS.cover.anchor, mobileId: "cover" },
  { act: "plinth", label: "展品", hash: "#collection", stopP: ACT_STOPS.plinth.anchor, mobileId: "mobile-collection" },
  { act: "atelier", label: "方法", hash: "#method", stopP: ACT_STOPS.atelier.anchor, mobileId: "method" },
  { act: "specimens", label: "标本", hash: "#specimens", stopP: ACT_STOPS.specimens.anchor, mobileId: "specimens" },
  { act: "finale", label: "归档", hash: "#archive", stopP: ACT_STOPS.finale.anchor, mobileId: "archive" },
];

export function Navbar() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { showGrid, showAudit, toggleGrid, toggleAudit } = useInspector();
  const { isReducedMotion } = useSmoothScroll();

  const isHome = pathname === "/";
  const isWorkRoute = pathname.startsWith("/work/");
  const portfolioPdf = DOWNLOAD_ASSETS[0];

  const [scrolled, setScrolled] = useState(false);
  const [homeAct, setHomeAct] = useState<AtelierActKey>("cover");
  const [homeTheme, setHomeTheme] = useState<"dark" | "light">("dark");
  const [workTheme, setWorkTheme] = useState<"dark" | "light">("light");
  const [showChrome, setShowChrome] = useState(false);
  const [topHovered, setTopHovered] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [casesOpen, setCasesOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);

  const casesMenuRef = useRef<HTMLDivElement>(null);
  const casesBtnRef = useRef<HTMLButtonElement>(null);
  const auditMenuRef = useRef<HTMLDivElement>(null);
  const auditBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setCasesOpen(false);
    setAuditOpen(false);
    if (!isWorkRoute) {
      setWorkTheme("light");
    }
  }, [pathname, hash, isWorkRoute]);

  useEffect(() => {
    let raf = 0;
    const syncNativeScroll = () => {
      raf = 0;
      setScrolled(window.scrollY > 36);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(syncNativeScroll);
    };
    const onAtelierState = (e: Event) => {
      const detail = (e as CustomEvent<AtelierStageStateDetail>).detail;
      if (!detail) return;
      setHomeAct(detail.act);
      setHomeTheme(detail.theme);
      setShowChrome(detail.showChrome);
    };
    const onWorldTheme = (e: Event) => {
      const detail = (e as CustomEvent<{ theme?: "dark" | "light" }>).detail;
      if (!detail?.theme) return;
      setWorkTheme(detail.theme);
    };

    syncNativeScroll();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("yy-atelier-state", onAtelierState);
    window.addEventListener("yy-world-theme", onWorldTheme);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("yy-atelier-state", onAtelierState);
      window.removeEventListener("yy-world-theme", onWorldTheme);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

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

  const handleActJump = (item: (typeof HOME_NAV_ITEMS)[number]) => {
    setMobileOpen(false);
    setCasesOpen(false);
    setAuditOpen(false);
    setHomeAct(item.act);

    if (pathname === "/") {
      if (window.innerWidth >= 1024) {
        window.dispatchEvent(new CustomEvent("yy-atelier-jump", { detail: item.stopP }));
      } else {
        const el = document.getElementById(item.mobileId);
        el?.scrollIntoView({ behavior: isReducedMotion ? "auto" : "smooth" });
      }
      if (window.location.hash !== item.hash) {
        window.history.replaceState(null, "", `/${item.hash}`);
      }
      return;
    }
    navigate(`/${item.hash}`);
  };

  const isDarkTheme = isHome ? homeTheme === "dark" : isWorkRoute ? workTheme === "dark" : false;
  // On desktop homepage cover at p=0 (before scrolling), keep opening cinema frame clean until scroll or hover
  const desktopChromeHidden =
    isHome && !showChrome && !topHovered && !casesOpen && !auditOpen && !mobileOpen && !showGrid && !showAudit;

  const barSurfaceClass = isDarkTheme
    ? scrolled || showAudit || mobileOpen || casesOpen || auditOpen
      ? "bg-[#0D0D0C]/92 backdrop-blur-md border-b border-[#EFEBE1]/18 text-[#EFEBE1]"
      : "bg-[#0D0D0C]/78 backdrop-blur-md text-[#EFEBE1]"
    : scrolled || !isHome || showAudit || mobileOpen || casesOpen || auditOpen
    ? isWorkRoute && !scrolled && !showAudit && !mobileOpen && !casesOpen && !auditOpen
      ? "bg-[#EAE4D7]/78 backdrop-blur-md text-[#1C1B19]"
      : "bg-[#EAE4D7]/94 backdrop-blur-md border-b border-[#1C1B19]/15 text-[#1C1B19]"
    : "bg-[#EAE4D7]/82 backdrop-blur-sm text-[#1C1B19]";

  const linkClass = (active: boolean) =>
    `min-h-[38px] px-2.5 inline-flex items-center text-[14px] whitespace-nowrap transition-colors duration-200 tabular-nums ${
      isDarkTheme
        ? active
          ? "text-[#EFEBE1] font-bold"
          : "text-[#DCD7CC] hover:text-[#EFEBE1]"
        : active
        ? "text-[#992B23] font-bold"
        : "text-[#1C1B19] hover:text-[#992B23]"
    }`;

  const indicatorClass = (active: boolean) =>
    `block h-[2px] w-full transition-colors duration-200 ${
      active
        ? isDarkTheme
          ? "bg-[#E05246]"
          : "bg-[#A6342B]"
        : "bg-transparent"
    }`;

  return (
    <>
      {desktopChromeHidden && (
        <div
          aria-hidden="true"
          onMouseEnter={() => setTopHovered(true)}
          className="hidden lg:block fixed top-0 inset-x-0 h-5 z-40"
        />
      )}

      <header
        data-nav-active={isHome ? homeAct : pathname}
        data-nav-theme={isDarkTheme ? "dark" : "light"}
        onMouseLeave={() => setTopHovered(false)}
        className={`fixed top-0 inset-x-0 z-40 transition-colors transition-opacity duration-200 no-print ${barSurfaceClass} ${
          desktopChromeHidden
            ? "lg:opacity-0 lg:invisible lg:pointer-events-none"
            : "opacity-100 visible"
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-14 h-14 flex items-center justify-between gap-3">
          <Link
            to="/#cover"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                handleActJump(HOME_NAV_ITEMS[0]);
              }
            }}
            className={`inline-flex items-center gap-2.5 min-h-[44px] font-bold text-[16px] tracking-tight shrink-0 transition-colors ${
              isDarkTheme ? "text-[#EFEBE1]" : "text-[#1C1B19]"
            }`}
          >
            <span
              className={`inline-block w-2.5 h-2.5 shrink-0 ${
                isDarkTheme ? "bg-[#E05246]" : "bg-[#A6342B]"
              }`}
              aria-hidden="true"
            />
            <span>袁烨</span>
          </Link>

          {/* Compact Single-Line Editorial Navigation */}
          <nav
            aria-label="主导航"
            className="hidden md:flex items-center gap-2 lg:gap-4"
          >
            {HOME_NAV_ITEMS.map((item) => {
              const active = isHome && homeAct === item.act;
              return (
                <div key={item.act} className="relative flex flex-col">
                  <a
                    href={`/${item.hash}`}
                    aria-current={active ? "location" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleActJump(item);
                    }}
                    className={linkClass(active)}
                  >
                    {item.label}
                  </a>
                  <span aria-hidden="true" className={indicatorClass(active)} />
                </div>
              );
            })}

            <div ref={casesMenuRef} className="relative flex flex-col">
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
              <span aria-hidden="true" className={indicatorClass(isWorkRoute || casesOpen)} />

              {casesOpen && (
                <div
                  id="nav-cases-menu"
                  role="menu"
                  aria-label="全部 5 项设计案例"
                  className="absolute left-0 top-full mt-1 w-[320px] bg-plate border border-ink-title z-50 text-ink-title"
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

            <div className="relative flex flex-col">
              <NavLink
                to="/about"
                className={({ isActive }) => linkClass(isActive)}
              >
                关于与 PDF
              </NavLink>
              <span aria-hidden="true" className={indicatorClass(pathname === "/about")} />
            </div>
          </nav>

          {/* Compact Utility Controls + Solid PDF Button */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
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
                  isDarkTheme
                    ? auditOpen || showGrid || showAudit
                      ? "bg-[#EFEBE1] text-[#141311] border-[#EFEBE1]"
                      : "bg-transparent text-[#EFEBE1] border-[#EFEBE1]/35 hover:border-[#EFEBE1]"
                    : auditOpen || showGrid || showAudit
                    ? "bg-[#1C1B19] text-[#EFEBE1] border-[#1C1B19]"
                    : "bg-transparent text-[#1C1B19] border-[#1C1B19]/30 hover:border-[#1C1B19]"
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
                  className="absolute right-0 top-full mt-1 w-[240px] bg-plate border border-ink-title p-3 z-50 flex flex-col gap-2 text-ink-title"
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
              className={`min-h-[44px] px-3.5 inline-flex items-center gap-1.5 border text-[13px] font-bold transition-colors whitespace-nowrap ${
                isDarkTheme
                  ? "bg-transparent text-[#EFEBE1] border-[#EFEBE1]/55 hover:bg-[#EFEBE1] hover:text-[#141311]"
                  : "bg-[#A6342B] text-[#EFEBE1] border-[#A6342B] hover:bg-[#8C2A22]"
              }`}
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
              isDarkTheme
                ? "border-[#EFEBE1]/35 bg-[#141311] text-[#EFEBE1]"
                : "border-[#1C1B19]/30 bg-[#EFEBE1]/90 text-[#1C1B19]"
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
            className="md:hidden max-h-[calc(100dvh-56px)] overflow-y-auto border-t border-rule bg-paper px-4 py-4 flex flex-col gap-1 text-ink-title"
          >
            <nav aria-label="移动端导航" className="flex flex-col">
              {HOME_NAV_ITEMS.map((item) => (
                <a
                  key={item.act}
                  href={`/${item.hash}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleActJump(item);
                  }}
                  className={`min-h-[44px] flex items-center justify-between px-2 border-b border-rule-soft text-[15px] tabular-nums ${
                    isHome && homeAct === item.act
                      ? "font-bold text-accent"
                      : "text-ink-title"
                  }`}
                >
                  <span>{item.label}</span>
                </a>
              ))}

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
    </>
  );
}
