import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import {
  CheckSquare,
  DownloadSimple,
  GridFour,
  List,
  X,
} from "@phosphor-icons/react";
import { useInspector } from "./SwissInspector";
import { DOWNLOAD_ASSETS } from "../data/profile";

const NAV_ITEMS = [
  { to: "/", label: "作品总览", end: true },
  { to: "/work/kkh", label: "01 KKH" },
  { to: "/work/eodd", label: "02 EODD" },
  { to: "/work/minimal-design", label: "03 规则库" },
  { to: "/work/cyber-newspaper", label: "04 AI 日报" },
  { to: "/work/pet-bench", label: "05 座椅" },
  { to: "/about", label: "关于与下载" },
];

export function Navbar() {
  const { pathname } = useLocation();
  const { showGrid, showAudit, toggleGrid, toggleAudit } = useInspector();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";
  const solidBar = !isHome || scrolled || showAudit || mobileOpen;
  const portfolioPdf = DOWNLOAD_ASSETS[0];

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 no-print ${
        solidBar
          ? "bg-paper/95 backdrop-blur-md border-b border-rule"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 min-h-[44px] font-bold text-[16px] tracking-tight text-ink-title shrink-0"
        >
          <span
            className="inline-block w-2.5 h-2.5 bg-accent shrink-0"
            aria-hidden="true"
          />
          <span>袁烨</span>
        </Link>

        <nav
          aria-label="主导航"
          className="hidden lg:flex items-center gap-5 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `min-h-[44px] inline-flex items-center text-[14px] whitespace-nowrap border-b-2 transition-colors duration-150 ${
                  isActive
                    ? "border-accent text-ink-title font-bold"
                    : "border-transparent text-ink-body hover:text-ink-title hover:border-rule"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleGrid}
            aria-pressed={showGrid}
            className={`min-h-[38px] px-3 inline-flex items-center gap-1.5 text-[13px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              showGrid
                ? "bg-ink-title text-paper border-ink-title"
                : "bg-paper/80 text-ink-title border-rule hover:border-ink-title"
            }`}
          >
            <GridFour size={15} weight="regular" aria-hidden="true" />
            <span>12 栏栅格</span>
          </button>

          <button
            type="button"
            onClick={toggleAudit}
            aria-pressed={showAudit}
            className={`min-h-[38px] px-3 inline-flex items-center gap-1.5 text-[13px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              showAudit
                ? "bg-ink-title text-paper border-ink-title"
                : "bg-paper/80 text-ink-title border-rule hover:border-ink-title"
            }`}
          >
            <CheckSquare size={15} weight="regular" aria-hidden="true" />
            <span>规则自检</span>
          </button>

          <a
            href={portfolioPdf.href}
            download={portfolioPdf.filename}
            className="min-h-[38px] px-3.5 inline-flex items-center gap-1.5 bg-accent text-paper border border-accent text-[13px] font-bold hover:bg-accent-hover transition-colors whitespace-nowrap"
          >
            <DownloadSimple size={15} weight="bold" aria-hidden="true" />
            <span>PDF 作品集</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-drawer"
          aria-label={mobileOpen ? "关闭导航菜单" : "打开导航菜单"}
          className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-rule bg-paper/90 text-ink-title cursor-pointer"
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
          className="md:hidden border-t border-rule bg-paper px-4 py-4 flex flex-col gap-1"
        >
          <nav aria-label="移动端导航" className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center justify-between px-2 border-b border-rule-soft text-[15px] ${
                    isActive
                      ? "font-bold text-accent"
                      : "text-ink-title"
                  }`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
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
