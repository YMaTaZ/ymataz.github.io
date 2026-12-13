import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, DownloadSimple } from "@phosphor-icons/react";
import { DOWNLOAD_ASSETS, EXTERNAL_LINKS, PROFILE } from "../../data/profile";
import {
  ATELIER_ASSETS,
  ATELIER_METHOD_STEPS,
  PLINTH_GROUPS,
  SPECIMEN_ITEMS,
} from "../../data/atelier";
import { DraftingBlueprintSvg } from "./DraftingBlueprintSvg";
import { FinaleWordmarkSvg } from "./FinaleWordmarkSvg";
import { EmailCopyButton } from "../EmailCopyButton";

interface AtelierMobileFlowProps {
  onOpenCase: (caseId: string) => void;
}

export function AtelierMobileFlow({ onOpenCase }: AtelierMobileFlowProps) {
  const scrollToCollection = () => {
    const el = document.getElementById("mobile-collection");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="lg:hidden">
      {/* ACT 1: Obsidian Atelier Cover */}
      <section
        id="cover"
        className="relative overflow-hidden bg-[#0D0D0C] atelier-grid-dark text-[#EFEBE1] pt-20 pb-0 px-4 sm:px-6"
      >
        <div className="max-w-[720px] mx-auto">
          <div className="cover-title text-[48px] sm:text-[68px] font-bold leading-[0.9] tracking-[-0.04em] text-[#EFEBE1]/90 select-none">
            YUAN YE
          </div>
          <h1 className="mt-5 text-[28px] sm:text-[34px] font-bold leading-[1.2] text-[#EFEBE1]">
            {PROFILE.headline}
          </h1>
          <p className="mt-3 text-[15px] leading-[1.68] text-[#DCD7CC]">
            {PROFILE.subHeadline}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToCollection}
              className="min-h-[44px] px-5 inline-flex items-center gap-2 bg-[#A6342B] text-[#EFEBE1] border border-[#A6342B] font-bold text-[15px] cursor-pointer"
            >
              <span>探索馆藏展品</span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
            <Link
              to="/about"
              className="min-h-[44px] px-4 inline-flex items-center border border-[#EFEBE1]/45 text-[#EFEBE1] font-bold text-[14px]"
            >
              能力总览与 PDF
            </Link>
          </div>

          <div className="mt-6 relative h-[300px] overflow-hidden -mx-4 sm:-mx-6">
            <img
              src={ATELIER_ASSETS.s1CoverMid}
              alt="黑色铝制雕塑感作品集立体档案盒"
              className="w-full h-full object-cover object-[64%_bottom]"
            />
          </div>
        </div>
      </section>

      {/* ACT 2: Warm Cotton Exhibition Plinth */}
      <section
        id="mobile-collection"
        className="bg-[#EAE4D7] atelier-grid-light text-[#1C1B19] py-12 px-4 sm:px-6 border-t border-[#1C1B19]/15"
      >
        <div className="max-w-[720px] mx-auto">
          <h2 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] text-[#1C1B19]">
            三组馆藏案例，从医院晨会到开源规范。
          </h2>
          <p className="mt-3 text-[15px] leading-[1.65] text-[#353430]">
            点击任意立体展品或案例条目，进入专属暗房色温检视全貌。
          </p>

          <div className="mt-8 space-y-8">
            {PLINTH_GROUPS.map((group) => (
              <div
                key={group.pillar}
                className="border-t border-[#1C1B19]/25 pt-5"
              >
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onOpenCase(group.cases[0].id)}
                    aria-label={`打开${group.title}`}
                    className="w-28 h-28 shrink-0 bg-[#DFD8C8] border border-[#1C1B19]/15 p-2 flex items-center justify-center cursor-pointer"
                  >
                    <img
                      src={group.artifactImage}
                      alt={group.artifactAlt}
                      className="w-full h-full object-contain"
                    />
                  </button>
                  <div>
                    <div className="font-mono text-[13px] font-bold text-[#A6342B] tabular-nums">
                      GROUP {group.pillar}
                    </div>
                    <h3 className="mt-1 text-[20px] font-bold text-[#1C1B19]">
                      {group.title}
                    </h3>
                    <p className="mt-1 text-[14px] text-[#353430]">
                      {group.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {group.cases.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenCase(item.id)}
                      className="min-h-[44px] px-3.5 py-2.5 border border-[#1C1B19]/30 bg-[#F4EFE4] text-left flex items-center justify-between gap-2 text-[14px] font-bold text-[#1C1B19] hover:border-[#A6342B] cursor-pointer"
                    >
                      <span className="truncate">{item.tabLabel}</span>
                      <ArrowRight
                        size={14}
                        weight="bold"
                        className="text-[#A6342B] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ACT 4: Obsidian Atelier Method */}
      <section
        id="method"
        className="bg-[#0D0D0C] atelier-grid-dark text-[#EFEBE1] py-12 px-4 sm:px-6"
      >
        <div className="max-w-[720px] mx-auto">
          <h2 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] text-[#EFEBE1]">
            {PROFILE.thesis}
          </h2>
          <p className="mt-3 text-[15px] leading-[1.65] text-[#DCD7CC]">
            {PROFILE.aiLoop}。每条交互决策都可在业务边界与无头检查中核验。
          </p>

          <div className="mt-6 border border-[#EFEBE1]/20 bg-[#121110] p-3">
            <DraftingBlueprintSvg progress={1} />
          </div>

          <div className="mt-6 border-t border-[#EFEBE1]/25">
            {ATELIER_METHOD_STEPS.map((step) => (
              <div
                key={step.code}
                className="py-4 border-b border-[#EFEBE1]/15 flex items-start gap-4"
              >
                <span className="font-mono text-[13px] font-bold text-[#E05246] tabular-nums pt-0.5">
                  {step.code}
                </span>
                <div>
                  <h3 className="text-[16px] font-bold text-[#EFEBE1]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-[14px] text-[#DCD7CC]">
                    {step.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <Link
              to="/about"
              className="min-h-[44px] px-4 inline-flex items-center gap-2 border border-[#EFEBE1]/50 text-[#EFEBE1] font-bold text-[14px]"
            >
              <span>查看完整能力与边界总表</span>
              <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ACT 5: Cotton Specimen Index */}
      <section
        id="specimens"
        className="bg-[#EAE4D7] atelier-grid-light text-[#1C1B19] py-12 px-4 sm:px-6 atelier-ruler-border"
      >
        <div className="max-w-[720px] mx-auto">
          <h2 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] text-[#1C1B19]">
            五项真实交付，皆可运行与核验。
          </h2>
          <p className="mt-3 text-[15px] leading-[1.65] text-[#353430]">
            从医疗双轨工具到开源门禁规则库，保留全部实测过程稿与真实边界。
          </p>

          <div className="mt-6 space-y-6">
            {SPECIMEN_ITEMS.map((spec) => (
              <button
                key={spec.caseId}
                type="button"
                onClick={() => onOpenCase(spec.caseId)}
                className="w-full text-left border-t border-[#1C1B19]/25 pt-4 flex items-center gap-4 min-h-[44px] cursor-pointer"
              >
                <img
                  src={spec.image}
                  alt={spec.imageAlt}
                  className="w-24 h-24 object-contain shrink-0"
                />
                <div>
                  <div className="font-mono text-[13px] font-bold text-[#A6342B] tabular-nums">
                    {spec.code} · {spec.metric}
                  </div>
                  <div className="mt-1 text-[16px] font-bold text-[#1C1B19]">
                    {spec.title}
                  </div>
                  <div className="mt-1 text-[14px] text-[#353430]">
                    {spec.sublabel}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ACT 6: Obsidian Colophon & Downloads */}
      <section
        id="archive"
        className="bg-[#0D0D0C] atelier-grid-dark text-[#EFEBE1] pt-12 pb-8 px-4 sm:px-6 border-t border-dashed border-[#E05246]"
      >
        <div className="max-w-[720px] mx-auto">
          <div className="text-[14px] text-[#DCD7CC]">
            {PROFILE.education}（{PROFILE.graduation}）· {PROFILE.cities}
          </div>

          <div className="mt-5 border-t border-[#EFEBE1]/25">
            {DOWNLOAD_ASSETS.map((doc, idx) => (
              <a
                key={doc.id}
                href={doc.href}
                download={doc.filename}
                className="min-h-[52px] py-3 border-b border-[#EFEBE1]/15 flex items-center justify-between gap-3 text-[15px] font-bold text-[#EFEBE1]"
              >
                <span>
                  <span className="font-mono text-[#E05246] mr-3 tabular-nums">
                    PDF · 0{idx + 1}
                  </span>
                  {doc.title}
                </span>
                <DownloadSimple size={18} weight="bold" aria-hidden="true" />
              </a>
            ))}
            <Link
              to="/about"
              className="min-h-[52px] py-3 border-b border-[#EFEBE1]/25 flex items-center justify-between gap-3 text-[15px] font-bold text-[#EFEBE1]"
            >
              <span>
                <span className="font-mono text-[#E05246] mr-3 tabular-nums">
                  INDEX · 03
                </span>
                个人能力闭环、5 项成果边界总表与公开仓库
              </span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <div className="flex flex-wrap gap-3 text-[14px]">
              {EXTERNAL_LINKS.map((item) => (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-1 font-bold text-[#DCD7CC] hover:text-[#EFEBE1]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                </a>
              ))}
            </div>
            <div className="dark-surface">
              <EmailCopyButton />
            </div>
          </div>

          <div className="mt-8">
            <FinaleWordmarkSvg progress={1} />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] font-mono text-[#B8B2A6]">
            <span>YUAN YE · 2026</span>
            <span>SUTD M.S. HCD · {PROFILE.email}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
