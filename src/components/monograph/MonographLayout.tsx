import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { getChamberBySlug } from "@/data/architectural";
import { getAdjacentProjects, getProjectBySlug } from "@/data/projects";
import { cn } from "@/lib/utils";
import { useRouteTransition } from "@/components/arch/RouteTransitionCurtain";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";

export interface ChapterItem {
  id: string;
  label: string;
}

export interface LedgerStat {
  label: string;
  value: string;
  sub?: string;
}

export type MonographTone = "light" | "dark";

export const MonographToneContext = createContext<MonographTone>("light");

export function useMonographTone() {
  return useContext(MonographToneContext);
}

interface MonographBandProps {
  tone: MonographTone;
  surface?: "base" | "alt";
  id?: string;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function MonographBand({
  tone,
  surface = "base",
  id,
  children,
  className,
  noPadding = false,
}: MonographBandProps) {
  return (
    <MonographToneContext.Provider value={tone}>
      <section
        id={id}
        data-nav-tone={tone}
        style={
          surface === "alt"
            ? { backgroundColor: tone === "dark" ? "#161412" : "#E3DACD" }
            : undefined
        }
        className={cn(
          "scroll-mt-20 border-b",
          tone === "dark"
            ? "bg-[#0E0D0C] text-[#F2EEE8] border-[#F2EEE8]/12 stone-dark"
            : "bg-[#EDE6DC] text-[#15120F] border-[#15120F]/12 stone-light",
          className
        )}
      >
        {noPadding ? (
          children
        ) : (
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 py-14 sm:py-20 lg:py-24">
            {children}
          </div>
        )}
      </section>
    </MonographToneContext.Provider>
  );
}

interface MonographLayoutProps {
  slug: string;
  headline: string;
  lead: string;
  heroCaption?: string;
  boundaryNote: string;
  ledger: LedgerStat[];
  chapters: ChapterItem[];
  defaultBandTone?: MonographTone;
  children: ReactNode;
}

export function MonographLayout({
  slug,
  headline,
  lead,
  heroCaption,
  boundaryNote,
  ledger,
  chapters,
  defaultBandTone = "light",
  children,
}: MonographLayoutProps) {
  const chamber = getChamberBySlug(slug);
  const project = getProjectBySlug(slug);
  const { prev, next } = getAdjacentProjects(slug);
  const { navigateWithCurtain } = useRouteTransition();
  const { scrollTo } = useSmoothScroll();

  const [videoFailed, setVideoFailed] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
    setCoverFailed(false);
  }, [slug]);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      scrollTo(el, { offset: -72 });
    }
  };

  const isLightLedger = defaultBandTone === "light";

  return (
    <article className="min-h-screen bg-[#0E0D0C]">
      {/* Opening 90vh Living Cinema Hero Cover */}
      <header
        data-nav-tone="dark"
        className="relative min-h-[82vh] lg:min-h-[90vh] bg-[#0E0D0C] text-[#F2EEE8] stone-dark flex flex-col justify-end overflow-hidden border-b border-[#F2EEE8]/15"
      >
        {/* Cinema Visual Backing */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
        >
          {!videoFailed && chamber.filmSrc ? (
            <video
              src={chamber.filmSrc}
              poster={chamber.filmPoster}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
            />
          ) : (
            !coverFailed &&
            (chamber.filmPoster || chamber.coverImage) && (
              <img
                src={chamber.filmPoster || chamber.coverImage}
                alt=""
                loading="eager"
                decoding="async"
                onError={() => setCoverFailed(true)}
                className="absolute inset-0 w-full h-full object-cover object-center opacity-60 scale-[1.03]"
              />
            )
          )}

          {/* Directional Obsidian legibility veils for AAA contrast */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(14,13,12,0.95) 0%, rgba(14,13,12,0.82) 48%, rgba(14,13,12,0.48) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(14,13,12,0.82) 0%, rgba(14,13,12,0.28) 38%, rgba(14,13,12,0.94) 80%, #0E0D0C 100%)",
            }}
          />
        </div>

        {/* Hero Typography & Monograph Identification */}
        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 pt-28 pb-10 sm:pb-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2EEE8]/20 pb-4">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[12px] tracking-[0.16em] uppercase">
              <span className="text-[#D88A66] font-medium">
                MONOGRAPH {chamber.num}
              </span>
              <span className="text-[#C8BFB4]" aria-hidden="true">
                /
              </span>
              <span className="text-[#F2EEE8]">{chamber.catalogLabel}</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[12px] tracking-[0.12em]">
              <span className="px-2.5 py-1 border border-[#D88A66] text-[#F2EEE8] bg-[#0E0D0C]">
                {project.stage}
              </span>
              <span className="text-[#C8BFB4] tabular-nums bg-[#0E0D0C]/85 px-2 py-0.5">
                {project.period}
              </span>
            </div>
          </div>

          <div className="mt-8 sm:mt-10 max-w-[1120px]">
            <h1
              className="font-display font-extrabold uppercase tracking-[-0.04em] leading-[0.94] text-[#F2EEE8]"
              style={{ fontSize: "clamp(36px, 5.8vw, 84px)" }}
            >
              {chamber.displayTitle}
            </h1>
            <p className="mt-5 text-[22px] sm:text-[28px] lg:text-[34px] font-bold leading-[1.28] tracking-[-0.02em] text-[#F2EEE8] max-w-[34em]">
              {headline}
            </p>
            <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.72] text-[#D8D1C7] max-w-[44em]">
              {lead}
            </p>
          </div>

          <div className="mt-10 pt-4 border-t border-[#F2EEE8]/18 flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-[12px] text-[#C8BFB4]">
              {heroCaption || `${chamber.cnTitle} · ${chamber.coverAlt}`}
            </span>
            <button
              type="button"
              onClick={() => scrollToId("monograph-ledger")}
              className="min-h-[44px] inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.16em] text-[#D88A66] hover:text-[#F2EEE8] transition-colors cursor-pointer"
            >
              <span>阅读完整档案 · READ DOSSIER</span>
              <ArrowDown size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* 4-Column Hairline Metadata Ledger + Boundary + Chapter Jump Strip */}
      <MonographBand tone={defaultBandTone} id="monograph-ledger" noPadding>
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 py-10 sm:py-14">
          {/* 4-Column Unboxed Hairline Ledger */}
          <dl
            className={cn(
              "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y divide-y sm:divide-y-0 sm:divide-x",
              isLightLedger
                ? "border-[#15120F]/25 divide-[#15120F]/15"
                : "border-[#F2EEE8]/20 divide-[#F2EEE8]/15"
            )}
          >
            {ledger.map((item) => (
              <div key={item.label} className="py-5 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                <dt
                  className={cn(
                    "font-mono text-[11px] uppercase tracking-[0.14em]",
                    isLightLedger ? "text-[#7A3B1E]" : "text-[#D88A66]"
                  )}
                >
                  {item.label}
                </dt>
                <dd
                  className={cn(
                    "mt-1.5 text-[16px] sm:text-[17px] font-bold leading-snug",
                    isLightLedger ? "text-[#15120F]" : "text-[#F2EEE8]"
                  )}
                >
                  {item.value}
                </dd>
                {item.sub && (
                  <dd
                    className={cn(
                      "mt-1 text-[13px] leading-relaxed",
                      isLightLedger ? "text-[#3D3630]" : "text-[#B8AFA5]"
                    )}
                  >
                    {item.sub}
                  </dd>
                )}
              </div>
            ))}
          </dl>

          {/* Honest Boundary & External Links */}
          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div
              className={cn(
                "border-l-2 pl-4 max-w-[52em]",
                isLightLedger ? "border-[#7A3B1E]" : "border-[#D88A66]"
              )}
            >
              <div
                className={cn(
                  "font-mono text-[11px] uppercase tracking-[0.14em]",
                  isLightLedger ? "text-[#7A3B1E]" : "text-[#D88A66]"
                )}
              >
                HONESTY BOUNDARY · 角色分工与真实边界
              </div>
              <p
                className={cn(
                  "mt-1 text-[14px] leading-[1.68]",
                  isLightLedger ? "text-[#2E2823]" : "text-[#D8D1C7]"
                )}
              >
                {boundaryNote}
              </p>
            </div>

            {(project.liveUrl || project.repoUrl) && (
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "min-h-[44px] px-4 inline-flex items-center gap-2 font-mono text-[12px] tracking-[0.08em] uppercase border transition-colors",
                      isLightLedger
                        ? "bg-[#7A3B1E] text-[#F6F2EB] border-[#7A3B1E] hover:bg-[#15120F] hover:border-[#15120F]"
                        : "bg-[#924B2B] text-[#F2EEE8] border-[#D88A66] hover:bg-[#D88A66] hover:text-[#0E0D0C]"
                    )}
                  >
                    <span>在线站点 · LIVE</span>
                    <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "min-h-[44px] px-4 inline-flex items-center gap-2 font-mono text-[12px] tracking-[0.08em] uppercase border transition-colors",
                      isLightLedger
                        ? "border-[#15120F]/40 text-[#15120F] hover:border-[#7A3B1E] hover:text-[#7A3B1E]"
                        : "border-[#F2EEE8]/35 text-[#F2EEE8] hover:border-[#D88A66] hover:text-[#D88A66]"
                    )}
                  >
                    <span>源码仓库 · REPO</span>
                    <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Smooth Chapter Jump Strip */}
          {chapters.length > 0 && (
            <nav
              aria-label="案例章节快速跳转"
              className={cn(
                "mt-8 pt-4 border-t flex flex-wrap items-center gap-x-2 gap-y-2",
                isLightLedger ? "border-[#15120F]/15" : "border-[#F2EEE8]/15"
              )}
            >
              <span
                className={cn(
                  "font-mono text-[11px] uppercase tracking-[0.14em] mr-3",
                  isLightLedger ? "text-[#3D3630]" : "text-[#B8AFA5]"
                )}
              >
                CHAPTERS
              </span>
              {chapters.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToId(ch.id)}
                  className={cn(
                    "min-h-[44px] px-3 inline-flex items-center gap-2 text-[13px] font-medium border transition-colors cursor-pointer",
                    isLightLedger
                      ? "border-[#15120F]/22 text-[#2E2823] hover:border-[#7A3B1E] hover:text-[#7A3B1E] bg-[#F6F2EB]"
                      : "border-[#F2EEE8]/18 text-[#F2EEE8] hover:border-[#D88A66] hover:text-[#D88A66] bg-[#161412]/70"
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[11px] tabular-nums",
                      isLightLedger ? "text-[#7A3B1E]" : "text-[#D88A66]"
                    )}
                  >
                    0{idx + 1}
                  </span>
                  <span>{ch.label}</span>
                </button>
              ))}
            </nav>
          )}
        </div>
      </MonographBand>

      {/* Main Editorial Content Bands */}
      <MonographToneContext.Provider value={defaultBandTone}>
        <div>{children}</div>
      </MonographToneContext.Provider>

      {/* Bottom Full-Bleed Next/Prev Monograph Obsidian Finale Curtain */}
      <footer
        data-nav-tone="dark"
        className="bg-[#0E0D0C] text-[#F2EEE8] stone-dark border-t border-[#F2EEE8]/15"
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 py-14 sm:py-20">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D88A66] mb-6">
            CONTINUE READING · 相邻案例档案切换
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border-y border-[#F2EEE8]/18 divide-y md:divide-y-0 md:divide-x divide-[#F2EEE8]/15">
            <a
              href={prev.path}
              onClick={(e) => {
                e.preventDefault();
                navigateWithCurtain(prev.path, `${prev.num} · ${prev.shortTitle}`);
              }}
              className="group py-8 md:pr-8 flex flex-col justify-between gap-4 min-h-[44px] hover:bg-[#161412]/70 transition-colors"
            >
              <div className="flex items-center gap-2 font-mono text-[12px] tracking-[0.14em] uppercase text-[#A89F95] group-hover:text-[#D88A66] transition-colors">
                <ArrowLeft size={14} weight="bold" aria-hidden="true" />
                <span>PREVIOUS · {prev.num}</span>
              </div>
              <div>
                <div className="text-[20px] sm:text-[24px] font-bold text-[#F2EEE8] group-hover:text-[#D88A66] transition-colors">
                  {prev.title}
                </div>
                <p className="mt-1.5 text-[14px] text-[#A89F95] line-clamp-2">
                  {prev.summary}
                </p>
              </div>
            </a>

            <a
              href={next.path}
              onClick={(e) => {
                e.preventDefault();
                navigateWithCurtain(next.path, `${next.num} · ${next.shortTitle}`);
              }}
              className="group py-8 md:pl-8 flex flex-col justify-between gap-4 min-h-[44px] hover:bg-[#161412]/70 transition-colors md:text-right"
            >
              <div className="flex items-center md:justify-end gap-2 font-mono text-[12px] tracking-[0.14em] uppercase text-[#A89F95] group-hover:text-[#D88A66] transition-colors">
                <span>NEXT · {next.num}</span>
                <ArrowRight size={14} weight="bold" aria-hidden="true" />
              </div>
              <div>
                <div className="text-[20px] sm:text-[24px] font-bold text-[#F2EEE8] group-hover:text-[#D88A66] transition-colors">
                  {next.title}
                </div>
                <p className="mt-1.5 text-[14px] text-[#A89F95] line-clamp-2">
                  {next.summary}
                </p>
              </div>
            </a>
          </div>

          {/* Minimal Architectural Footer Strip */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 font-mono text-[12px] text-[#A89F95]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-[#F2EEE8] font-medium">YUAN YE · 袁烨</span>
              <span aria-hidden="true">|</span>
              <span>SUTD HCD 2026</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithCurtain("/", "INDEX · 作品集首页");
                }}
                className="min-h-[44px] inline-flex items-center text-[#F2EEE8] hover:text-[#D88A66] transition-colors"
              >
                返回首页 · INDEX
              </a>
              <span aria-hidden="true">/</span>
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithCurtain("/about", "DOSSIER · 关于与边界总表");
                }}
                className="min-h-[44px] inline-flex items-center text-[#F2EEE8] hover:text-[#D88A66] transition-colors"
              >
                关于与档案 · ABOUT
              </a>
            </div>
          </div>
        </div>
      </footer>
    </article>
  );
}
