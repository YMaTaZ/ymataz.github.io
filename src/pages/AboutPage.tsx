import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, DownloadSimple } from "@phosphor-icons/react";
import { EmailCopyButton } from "../components/EmailCopyButton";
import {
  CAPABILITIES,
  DOWNLOAD_ASSETS,
  EXTERNAL_LINKS,
  PROFILE,
} from "../data/profile";
import { PROJECTS } from "../data/projects";
import { ARCHIVE_ASSETS } from "../data/worlds";

export function AboutPage() {
  return (
    <div className="pt-14">
      {/* Scene 4: Archival Registry Desk */}
      <section className="relative overflow-hidden border-b border-rule bg-paper">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none"
        >
          <img
            src={ARCHIVE_ASSETS.inspectDesk}
            alt=""
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover object-center opacity-22"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(239,235,225,0.88) 0%, rgba(239,235,225,0.93) 48%, #EFEBE1 100%)",
            }}
          />
          <div className="atelier-grid-light-overlay opacity-75" />
        </div>

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
          {/* Registry Desk Archival Stamp Bar */}
          <div className="mb-8 pb-3 border-b border-ink-title/30 flex flex-wrap items-center justify-between gap-3 text-[13px] font-bold tabular-nums">
            <div className="flex items-center gap-2.5 text-ink-title">
              <span
                className="inline-block w-2 h-2 bg-accent shrink-0"
                aria-hidden="true"
              />
              <span>ARCHIVAL REGISTRY · 档案登记台</span>
              <span className="text-ink-muted font-mono">
                WORKBOOK & VERIFICATION
              </span>
            </div>
            <div className="text-ink-muted font-mono">
              YY-2026 · 能力闭环与边界核验
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7">
              <div className="text-[14px] font-bold text-ink-muted">
                个人定位与能力闭环
              </div>
              <h1 className="mt-3 text-[30px] sm:text-[40px] font-bold leading-[1.15] tracking-[-0.025em] text-ink-title">
                从业务界定到可运行原型，每一步皆可验证。
              </h1>
              <p className="mt-4 text-[16px] leading-[1.68] text-ink-body prose-measure">
                {PROFILE.bio} 能在方案早期预判技术约束与异常态，降低研设沟通损耗。
              </p>
            </div>

            <div className="lg:col-span-5 paper-sheet border-t-[2px] border-t-accent p-5 flex flex-col gap-4">
              <div>
                <div className="text-[13px] font-bold text-ink-muted">
                  学历与意向
                </div>
                <div className="mt-1 text-[17px] font-bold text-ink-title">
                  {PROFILE.education}（{PROFILE.graduation}）
                </div>
                <div className="mt-1 text-[14px] text-ink-body">
                  求职方向：{PROFILE.role} · {PROFILE.cities}
                </div>
                <div className="mt-0.5 text-[13px] text-ink-muted">
                  {PROFILE.languageNote}
                </div>
              </div>

              <div className="border-t border-rule pt-4">
                <div className="text-[13px] font-bold text-ink-muted mb-2">
                  联系邮箱（公开网页隐藏手机号，下载 PDF 版含完整联系方式）
                </div>
                <EmailCopyButton />
              </div>
            </div>
          </div>

          {/* 4 Capability Pillars */}
          <div className="mt-12 world-plane-light p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.code}
                className={`border-t pt-4 ${
                  cap.tag === "主力" ? "border-accent border-t-2" : "border-ink-title"
                }`}
              >
                <div className="flex items-baseline justify-between text-[13px] font-bold tabular-nums">
                  <span className="text-ink-muted">{cap.code}</span>
                  {cap.tag && (
                    <span
                      className={
                        cap.tag === "主力" ? "text-accent" : "text-ink-title"
                      }
                    >
                      {cap.tag}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-[17px] font-bold text-ink-title">
                  {cap.title}
                </h2>
                <p className="mt-1.5 text-[14px] text-ink-body">{cap.desc}</p>
              </div>
            ))}
          </div>

          {/* AI Collaboration Loop Strip */}
          <div className="mt-8 border-y border-rule bg-paper/85 px-4 py-3.5 flex flex-wrap items-center justify-between gap-4 text-[14px]">
            <span className="font-bold text-ink-title">AI 协作与工程交付</span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-ink-body">
              <span>
                <b className="text-ink-title">协同闭环：</b>
                <span className="font-bold text-accent">{PROFILE.aiLoop}</span>
              </span>
              <span>
                <b className="text-ink-title">原型与工具：</b>
                {PROFILE.workflowTools}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Projects Outcome & Boundary Ledger */}
      <section className="border-b border-rule bg-paper">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
          <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
            五项案例成果与真实边界总表
          </h2>

          {/* Desktop Table */}
          <div className="hidden md:block mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-t-[1.5px] border-ink-title border-b border-rule-mid text-[13px] text-ink-sub">
                  <th className="py-2.5 pr-4 w-[210px]">项目</th>
                  <th className="py-2.5 pr-4 w-[100px]">阶段</th>
                  <th className="py-2.5 pr-4 w-[320px]">核心交付物</th>
                  <th className="py-2.5 pr-4">个人关键贡献与能力落点</th>
                  <th className="py-2.5 text-right w-[90px]">详情</th>
                </tr>
              </thead>
              <tbody>
                {PROJECTS.map((p) => (
                  <tr key={p.slug} className="border-b border-rule-soft align-top">
                    <td className="py-3.5 pr-4 font-bold text-ink-title tabular-nums">
                      {p.num} · {p.shortTitle}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-block px-2 py-0.5 text-[13px] font-bold border ${
                          p.stage === "已交付" || p.stage === "已公开"
                            ? "bg-ink-title border-ink-title text-paper"
                            : "border-rule text-ink-sub"
                        }`}
                      >
                        {p.stage}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-ink-body">{p.deliverables}</td>
                    <td className="py-3.5 pr-4 text-ink-body">{p.contribution}</td>
                    <td className="py-3.5 text-right">
                      <Link
                        to={p.path}
                        className="swiss-link font-bold inline-flex items-center gap-1"
                      >
                        <span>进入</span>
                        <ArrowRight size={13} weight="bold" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Structured Cards */}
          <div className="md:hidden mt-6 space-y-4">
            {PROJECTS.map((p) => (
              <div
                key={p.slug}
                className="border-t-[1.5px] border-ink-title bg-plate p-4 border-x border-b border-rule-soft"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-bold text-ink-title tabular-nums">
                    {p.num} · {p.shortTitle}
                  </span>
                  <span className="text-[13px] font-bold text-accent">
                    {p.stage}
                  </span>
                </div>
                <p className="mt-2 text-[14px] text-ink-body">
                  <b>交付物：</b>
                  {p.deliverables}
                </p>
                <p className="mt-1 text-[14px] text-ink-body">
                  <b>个人贡献：</b>
                  {p.contribution}
                </p>
                <Link
                  to={p.path}
                  className="mt-3 min-h-[44px] inline-flex items-center gap-1.5 font-bold text-[14px] text-accent"
                >
                  <span>进入完整案例</span>
                  <ArrowRight size={14} weight="bold" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PDF Download Center & Live Links */}
      <section className="bg-paper-alt/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6">
            <h2 className="text-[22px] sm:text-[26px] font-bold text-ink-title">
              PDF 资料下载中心
            </h2>
            <p className="mt-2 text-[14px] text-ink-body">
              适合离线传阅、打印或企业内推附件上传。
            </p>
            <div className="mt-5 flex flex-col gap-4">
              {DOWNLOAD_ASSETS.map((doc) => (
                <a
                  key={doc.id}
                  href={doc.href}
                  download={doc.filename}
                  className="paper-sheet border border-ink-title p-4 flex items-center justify-between gap-4 hover:border-accent hover:bg-paper transition-colors"
                >
                  <div>
                    <div className="text-[16px] font-bold text-ink-title">
                      {doc.title}
                    </div>
                    <p className="mt-1 text-[13px] text-ink-body">
                      {doc.subtitle}
                    </p>
                    <div className="mt-1 text-[13px] font-bold text-ink-muted tabular-nums">
                      {doc.pages} · {doc.size}
                    </div>
                  </div>
                  <DownloadSimple
                    size={22}
                    weight="bold"
                    className="text-accent shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="text-[22px] sm:text-[26px] font-bold text-ink-title">
              在线可交互站与公开代码仓库
            </h2>
            <p className="mt-2 text-[14px] text-ink-body">
              所有线上站点与开源代码均保持公开可查。
            </p>
            <div className="mt-5 border-t-[1.5px] border-ink-title">
              {EXTERNAL_LINKS.map((item) => (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[52px] py-3 border-b border-rule flex items-center justify-between gap-4 group"
                >
                  <div>
                    <div className="text-[15px] font-bold text-ink-title group-hover:text-accent transition-colors tabular-nums">
                      {item.label}
                    </div>
                    <div className="text-[13px] text-ink-muted">{item.note}</div>
                  </div>
                  <ArrowUpRight
                    size={18}
                    weight="bold"
                    className="text-ink-muted group-hover:text-accent shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
