import { ArrowRight, ArrowUpRight, DownloadSimple } from "@phosphor-icons/react";
import { EmailCopyButton } from "@/components/EmailCopyButton";
import { useRouteTransition } from "@/components/arch/RouteTransitionCurtain";
import { MonographBand } from "@/components/monograph/MonographLayout";
import {
  CAPABILITIES,
  DOWNLOAD_ASSETS,
  EXTERNAL_LINKS,
  PROFILE,
} from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { cn } from "@/lib/utils";

export function AboutPage() {
  const { navigateWithCurtain } = useRouteTransition();

  return (
    <article className="bg-[#EDE6DC]">
      {/* Band 1: Warm Sand — Curator's Dossier Thesis & SUTD 2026.08 Credentials */}
      <MonographBand tone="light" noPadding>
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 pt-28 pb-14 sm:pb-20">
          <div className="pb-4 border-b border-[#15120F]/25 flex flex-wrap items-center justify-between gap-3 font-mono text-[12px] tracking-[0.14em] uppercase">
            <div className="flex items-center gap-2.5 text-[#15120F]">
              <span
                className="inline-block w-2 h-2 bg-[#7A3B1E] shrink-0"
                aria-hidden="true"
              />
              <span>CURATOR DOSSIER · 个人定位与能力档案</span>
            </div>
            <span className="text-[#3D3630] tabular-nums">
              {PROFILE.nameEn} · {PROFILE.graduation}
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
                THESIS & POSITIONING
              </div>
              <h1
                className="mt-3 font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.98] text-[#15120F]"
                style={{ fontSize: "clamp(34px, 4.6vw, 60px)" }}
              >
                BUILT TO VERIFY.
              </h1>
              <p className="mt-4 text-[24px] sm:text-[32px] font-bold leading-[1.25] tracking-[-0.02em] text-[#15120F]">
                从业务界定到可运行原型，每一步皆可验证。
              </p>
              <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.72] text-[#2E2823] max-w-[42em]">
                {PROFILE.bio} 能在方案早期预判技术约束与异常态，降低研设沟通损耗。
              </p>
            </div>

            {/* Unboxed Hairline Credentials Column */}
            <div className="lg:col-span-5 border-t-2 border-[#7A3B1E] pt-5 space-y-6">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A3B1E]">
                  CREDENTIALS · 学历与求职意向
                </div>
                <div className="mt-2 text-[19px] font-bold text-[#15120F]">
                  {PROFILE.education}（{PROFILE.graduation}）
                </div>
                <div className="mt-1.5 text-[14px] text-[#2E2823]">
                  求职方向：{PROFILE.role} · {PROFILE.cities}
                </div>
                <div className="mt-1 text-[13px] text-[#3D3630]">
                  {PROFILE.languageNote}
                </div>
              </div>

              <div className="border-t border-[#15120F]/18 pt-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#3D3630] mb-2">
                  EMAIL · 公开网页隐藏手机号，下载 PDF 版含完整联系方式
                </div>
                <EmailCopyButton theme="light" />
              </div>
            </div>
          </div>
        </div>
      </MonographBand>

      {/* Band 2: Travertine — 4 Unboxed Capability Columns + AI Loop Strip */}
      <MonographBand tone="light" surface="alt">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          CAPABILITIES · 四项核心能力闭环
        </div>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {CAPABILITIES.map((cap) => (
            <div
              key={cap.code}
              className={cn(
                "pt-4 border-t",
                cap.tag === "主力"
                  ? "border-t-2 border-[#7A3B1E]"
                  : "border-[#15120F]/35"
              )}
            >
              <div className="flex items-baseline justify-between font-mono text-[12px] font-bold tabular-nums">
                <span className="text-[#3D3630]">{cap.code}</span>
                {cap.tag && (
                  <span
                    className={
                      cap.tag === "主力" ? "text-[#7A3B1E]" : "text-[#15120F]"
                    }
                  >
                    {cap.tag}
                  </span>
                )}
              </div>
              <h2 className="mt-2.5 text-[18px] font-bold text-[#15120F]">
                {cap.title}
              </h2>
              <p className="mt-2 text-[14px] leading-[1.68] text-[#2E2823]">
                {cap.desc}
              </p>
            </div>
          ))}
        </div>

        {/* AI Collaboration Loop Strip */}
        <div className="mt-12 border-y border-[#15120F]/25 py-4 flex flex-wrap items-center justify-between gap-4 text-[14px]">
          <span className="font-mono text-[12px] uppercase tracking-[0.12em] font-bold text-[#15120F]">
            AI WORKFLOW · AI 协作与工程交付
          </span>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[#2E2823]">
            <span>
              <strong className="font-bold text-[#15120F]">协同闭环：</strong>
              <strong className="font-bold text-[#7A3B1E]">
                {PROFILE.aiLoop}
              </strong>
            </span>
            <span>
              <strong className="font-bold text-[#15120F]">原型与工具：</strong>
              {PROFILE.workflowTools}
            </span>
          </div>
        </div>
      </MonographBand>

      {/* Band 3: Warm Sand — 5-Work Outcome & Boundary Index */}
      <MonographBand tone="light">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          OUTCOME & BOUNDARY INDEX · 01 — 05
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
          五项案例成果与真实边界总表
        </h2>

        {/* Responsive Desktop Table */}
        <div className="hidden md:block mt-8 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-t-[1.5px] border-[#15120F] border-b border-[#15120F]/25 font-mono text-[11px] uppercase tracking-[0.12em] text-[#3D3630]">
                <th className="py-3 pr-4 w-[210px]">项目</th>
                <th className="py-3 pr-4 w-[110px]">阶段</th>
                <th className="py-3 pr-4 w-[310px]">核心交付物</th>
                <th className="py-3 pr-4">个人关键贡献与能力落点</th>
                <th className="py-3 text-right w-[100px]">详情</th>
              </tr>
            </thead>
            <tbody>
              {PROJECTS.map((p) => (
                <tr
                  key={p.slug}
                  className="border-b border-[#15120F]/15 align-top hover:bg-[#F6F2EB]/60 transition-colors"
                >
                  <td className="py-4 pr-4 font-bold text-[#15120F] tabular-nums">
                    {p.num} · {p.shortTitle}
                  </td>
                  <td className="py-4 pr-4">
                    <span
                      className={cn(
                        "inline-block px-2.5 py-0.5 font-mono text-[11px] font-medium border",
                        p.stage === "已交付" || p.stage === "已公开"
                          ? "bg-[#15120F] border-[#15120F] text-[#F2EEE8]"
                          : "border-[#15120F]/30 text-[#2E2823]"
                      )}
                    >
                      {p.stage}
                    </span>
                  </td>
                  <td className="py-4 pr-4 text-[#2E2823] leading-relaxed">
                    {p.deliverables}
                  </td>
                  <td className="py-4 pr-4 text-[#2E2823] leading-relaxed">
                    {p.contribution}
                  </td>
                  <td className="py-4 text-right">
                    <a
                      href={p.path}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateWithCurtain(p.path, `${p.num} · ${p.shortTitle}`);
                      }}
                      className="min-h-[44px] inline-flex items-center justify-end gap-1.5 font-bold text-[#7A3B1E] hover:text-[#15120F] transition-colors"
                    >
                      <span>进入</span>
                      <ArrowRight size={14} weight="bold" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Clean Mobile Layout */}
        <div className="md:hidden mt-8 border-t border-[#15120F]/30 divide-y divide-[#15120F]/18">
          {PROJECTS.map((p) => (
            <div key={p.slug} className="py-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[16px] font-bold text-[#15120F] tabular-nums">
                  {p.num} · {p.shortTitle}
                </span>
                <span className="font-mono text-[12px] font-bold text-[#7A3B1E]">
                  {p.stage}
                </span>
              </div>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#2E2823]">
                <strong className="font-bold text-[#15120F]">交付物：</strong>
                {p.deliverables}
              </p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[#2E2823]">
                <strong className="font-bold text-[#15120F]">个人贡献：</strong>
                {p.contribution}
              </p>
              <a
                href={p.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithCurtain(p.path, `${p.num} · ${p.shortTitle}`);
                }}
                className="mt-3 min-h-[44px] inline-flex items-center gap-1.5 font-bold text-[14px] text-[#7A3B1E]"
              >
                <span>进入完整案例</span>
                <ArrowRight size={14} weight="bold" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </MonographBand>

      {/* Band 4: Obsidian Darkroom PDF Vault & 5 External Live/Repo Links */}
      <MonographBand tone="dark">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Darkroom PDF Vault */}
          <div className="lg:col-span-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D88A66]">
              DARKROOM VAULT · PDF 资料下载中心
            </div>
            <h2 className="mt-2 text-[24px] sm:text-[28px] font-bold text-[#F2EEE8]">
              完整离线归档与用研报告
            </h2>
            <p className="mt-2 text-[14px] text-[#A89F95]">
              适合离线传阅、打印或企业内推附件上传（PDF 含完整投递联系方式）。
            </p>

            <div className="mt-6 border-t border-[#F2EEE8]/22 divide-y divide-[#F2EEE8]/15">
              {DOWNLOAD_ASSETS.map((doc) => (
                <a
                  key={doc.id}
                  href={doc.href}
                  download={doc.filename}
                  className="py-5 min-h-[44px] flex items-center justify-between gap-4 group hover:bg-[#161412] transition-colors px-2 -mx-2"
                >
                  <div>
                    <div className="text-[16px] font-bold text-[#F2EEE8] group-hover:text-[#D88A66] transition-colors">
                      {doc.title}
                    </div>
                    <p className="mt-1 text-[13px] text-[#D8D1C7]">
                      {doc.subtitle}
                    </p>
                    <div className="mt-1.5 font-mono text-[12px] text-[#D88A66] tabular-nums">
                      {doc.pages} · {doc.size}
                    </div>
                  </div>
                  <DownloadSimple
                    size={22}
                    weight="bold"
                    className="text-[#D88A66] shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* 5 External Live & Repo Links */}
          <div className="lg:col-span-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D88A66]">
              PUBLIC ARTIFACTS · 在线可交互站与公开代码仓库
            </div>
            <h2 className="mt-2 text-[24px] sm:text-[28px] font-bold text-[#F2EEE8]">
              五项可公开核验链接
            </h2>
            <p className="mt-2 text-[14px] text-[#A89F95]">
              所有线上站点与开源代码均保持公开可查。
            </p>

            <div className="mt-6 border-t border-[#F2EEE8]/22 divide-y divide-[#F2EEE8]/15">
              {EXTERNAL_LINKS.map((item) => (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[56px] py-3.5 flex items-center justify-between gap-4 group hover:bg-[#161412] transition-colors px-2 -mx-2"
                >
                  <div>
                    <div className="font-mono text-[14px] sm:text-[15px] font-bold text-[#F2EEE8] group-hover:text-[#D88A66] transition-colors tabular-nums">
                      {item.label}
                    </div>
                    <div className="text-[13px] text-[#A89F95] mt-0.5">
                      {item.note}
                    </div>
                  </div>
                  <ArrowUpRight
                    size={18}
                    weight="bold"
                    className="text-[#A89F95] group-hover:text-[#D88A66] shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Minimal Curator Footer */}
        <div className="mt-16 pt-8 border-t border-[#F2EEE8]/15 flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-[12px] text-[#F2EEE8]">
              YUAN YE · 袁烨
            </span>
            <EmailCopyButton theme="dark" compact />
          </div>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateWithCurtain("/", "INDEX · 作品集首页");
            }}
            className="min-h-[44px] inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.14em] text-[#D88A66] hover:text-[#F2EEE8] transition-colors"
          >
            <span>返回作品集首页 · INDEX</span>
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </a>
        </div>
      </MonographBand>
    </article>
  );
}
