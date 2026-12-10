import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { getAdjacentProjects, type ProjectMeta } from "../data/projects";
import { Plate } from "./Plate";

export interface ChapterItem {
  id: string;
  label: string;
}

interface LedgerRow {
  label: string;
  value: string;
  sub?: string;
}

interface CaseLayoutProps {
  project: ProjectMeta;
  headline: string;
  lead: string;
  ledger: LedgerRow[];
  chapters: ChapterItem[];
  heroCaption?: string;
  boundaryNote?: string;
  children: ReactNode;
}

export function CaseLayout({
  project,
  headline,
  lead,
  ledger,
  chapters,
  heroCaption,
  boundaryNote,
  children,
}: CaseLayoutProps) {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState(chapters[0]?.id ?? "");
  const { prev, next } = getAdjacentProjects(project.slug);

  useEffect(() => {
    let raf = 0;
    const updateProgress = () => {
      raf = 0;
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0 || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [chapters]);

  return (
    <div className="pt-14">
      <div
        aria-hidden="true"
        className="fixed top-14 left-0 right-0 h-[2px] z-30 pointer-events-none"
      >
        <div
          className="h-full bg-accent origin-left"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <section className="border-b border-rule bg-paper">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-rule-soft">
            <Link
              to="/"
              className="min-h-[44px] inline-flex items-center gap-2 text-[14px] font-bold text-ink-title hover:text-accent transition-colors"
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

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-6 flex flex-col justify-between gap-6">
              <div>
                <div className="text-[14px] font-bold text-ink-muted tabular-nums">
                  {project.title}
                </div>
                <h1 className="mt-3 text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.15] tracking-[-0.025em] text-ink-title">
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

            <div className="lg:col-span-6">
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

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-t-[1.5px] border-ink-title pt-6">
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
        </div>
      </section>

      <div className="lg:hidden sticky top-14 z-20 bg-paper/95 backdrop-blur-md border-b border-rule overflow-x-auto no-print">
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

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24">
            <div className="border-t-[1.5px] border-ink-title pt-4">
              <div className="text-[13px] font-bold text-ink-muted mb-3">
                案例章节索引
              </div>
              <nav aria-label="案例章节目录" className="flex flex-col">
                {chapters.map((c, idx) => {
                  const active = activeId === c.id;
                  return (
                    <a
                      key={c.id}
                      href={`#${c.id}`}
                      className={`py-2.5 border-t border-rule-soft flex items-baseline gap-3 text-[14px] transition-colors ${
                        active
                          ? "font-bold text-accent"
                          : "text-ink-body hover:text-ink-title"
                      }`}
                    >
                      <span className="text-[13px] tabular-nums text-ink-muted">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{c.label}</span>
                    </a>
                  );
                })}
              </nav>
            </div>
          </aside>

          <div className="lg:col-span-9 flex flex-col gap-16 lg:gap-20">
            {children}
          </div>
        </div>
      </div>

      <section className="border-t border-rule bg-paper-alt/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Link
            to={prev.path}
            className="group border-t-[1.5px] border-rule pt-4 flex flex-col gap-2 hover:border-ink-title transition-colors"
          >
            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink-muted">
              <ArrowLeft size={14} weight="bold" aria-hidden="true" />
              <span>上一项案例</span>
            </span>
            <span className="text-[18px] font-bold text-ink-title group-hover:text-accent transition-colors tabular-nums">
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
            <span className="text-[18px] font-bold text-ink-title group-hover:text-accent transition-colors tabular-nums">
              {next.num} · {next.shortTitle}
            </span>
            <span className="text-[14px] text-ink-body line-clamp-2">
              {next.summary}
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
