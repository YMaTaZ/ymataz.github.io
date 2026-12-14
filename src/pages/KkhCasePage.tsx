import { useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { ArchPinPlate, type PinItem } from "@/components/monograph/ArchPinPlate";
import { EditorialPlate } from "@/components/monograph/EditorialPlate";
import {
  MonographBand,
  MonographLayout,
  type ChapterItem,
} from "@/components/monograph/MonographLayout";
import { cn } from "@/lib/utils";

const CHAPTERS: ChapterItem[] = [
  { id: "kkh-blockers", label: "四道落地死结" },
  { id: "kkh-research", label: "跨角色深访与五方案" },
  { id: "kkh-ia", label: "屏纸双轨与三条决策" },
  { id: "kkh-ui", label: "新旧看板图钉解剖" },
  { id: "kkh-guide", label: "可打印指南系统" },
  { id: "kkh-storyboard", label: "七帧分镜与复盘" },
];

const BLOCKERS = [
  {
    num: "01",
    title: "难点 01 · 仅 5 分钟晨会",
    problem: "多维度 BI 根本来不及筛。",
    solution: "首屏强降维，只留 1 主 KPI + 基准 + 异动点。",
    accent: true,
  },
  {
    num: "02",
    title: "难点 02 · 上下游媒介冲突",
    problem: "管理层拒纸卡，病区只认纸。",
    solution: "改为线上钻取 + 一键出纸的双轨交棒。",
  },
  {
    num: "03",
    title: "难点 03 · 禁用患者个例",
    problem: "受隐私红线限制难以溯源。",
    solution: "按聚合异动锁周期，再跳脱敏原话验证。",
  },
  {
    num: "04",
    title: "难点 04 · 基层术语断层",
    problem: "读不懂指标也不知怎么讲。",
    solution: "内嵌翻译层与 30 秒开口话术。",
  },
];

const QUANT_PINS: PinItem[] = [
  {
    id: "1",
    xPercent: 91,
    yPercent: 11,
    title: "4 项单栏联动筛选",
    desc: "周期、科室、病区同屏即时刷新，避免跳页迷失。",
  },
  {
    id: "2",
    xPercent: 82,
    yPercent: 26,
    title: "深蓝单一主 KPI",
    desc: "72.1% Top Box 锚定第一视线，首屏 10 秒可扫读。",
  },
  {
    id: "3",
    xPercent: 53,
    yPercent: 86,
    title: "基准 + 样本量前置",
    desc: "2,847 份响应并置主指标旁，防止小样本波动误导。",
  },
  {
    id: "4",
    xPercent: 86,
    yPercent: 71,
    title: "3 月异动点标示",
    desc: "Mar dip 标红直指拐点，点击下钻当期脱敏患者原话。",
  },
];

const QUAL_PINS: PinItem[] = [
  {
    id: "5",
    xPercent: 93,
    yPercent: 86,
    title: "防误读护栏：相关性 ≠ 因果",
    desc: "在质性表底部强制固定护栏卡，要求先读原话、本地核验后再立项，主动放弃一键生成建议的捷径。",
  },
];

const DECISIONS = [
  {
    num: "01",
    title: "破局媒介死结：屏纸双轨",
    problem: "管理层明拒零散实体卡；病区晨会却无屏幕，只认打印纸。",
    trap: "试图说服一方妥协，强做纯线上看板。",
    solution: "按场景分工：线上承接筛选钻取，末端一键导出 A5 晨会卡与单页清单。",
    tradeoff: "屏幕结构须兼顾打印版面，主动克制全量字段平铺。",
  },
  {
    num: "02",
    title: "破局信息过载：首屏降维",
    problem: "原看板并列十余维度与多折线，5 分钟内根本抓不出异动。",
    trap: "以为同屏指标越全，决策依据越充分。",
    solution: "匹配「先扫后钻」：首屏压成 1 主 KPI + 基准仪表 + 单条趋势 + 样本卡。",
    tradeoff: "细分维度折叠进筛选与次级页，需配套指南说明入口。",
  },
  {
    num: "03",
    title: "破局统计误判：防误读护栏",
    problem: "相关性排行易被一线误当成临床因果，盲目照第一名乱改。",
    trap: "直接输出自动 Top1 建议，跳过人工核验。",
    solution: "在质性表底部强制固定护栏卡：要求先读原话、本地验证再立项。",
    tradeoff: "多一步人工核验，主动放弃「一键生成方案」的捷径。",
  },
];

const STORYBOARD_FRAMES = [
  {
    num: "01",
    title: "数据过载：不知带什么去晨会",
    desc: "多折线与密集数字堆积在旧看板上，护士长在 5 分钟交班前无法判断本周应该关注哪一个改进动作。",
    src: "/images/kkh/storyboard-1.jpg",
  },
  {
    num: "02",
    title: "找到指南：建立统一读数入口",
    desc: "通过轻量化入口进入新版工具站，按统一的 Read → Understand → Act 路径读取患者体验周报。",
    src: "/images/kkh/storyboard-2.jpg",
  },
  {
    num: "03",
    title: "锁定焦点：先扫异动与核心数",
    desc: "利用降维后的首屏主 KPI 与异动标示，快速锁定异常下滑周期并下钻核对脱敏原话。",
    src: "/images/kkh/storyboard-3.jpg",
  },
  {
    num: "04",
    title: "获取清单：定位可打印行动表",
    desc: "基于优先象限选出 1–2 个焦点指标，调出配套的 4 步管理闭环清单与 30 秒开口话术。",
    src: "/images/kkh/storyboard-4.jpg",
  },
  {
    num: "05",
    title: "打印带走：屏幕向纸面交棒（架构枢纽）",
    desc: "第 05 帧是整套交互架构的真正枢纽：数字工具在打印一刻主动退场，让一线把纸面带入真实无屏晨会。",
    src: "/images/kkh/storyboard-5.jpg",
    pivot: true,
  },
  {
    num: "06",
    title: "晨会核对：对照焦点与患者原话",
    desc: "病区晨会上结合正面表扬案例与患者真实原声进行短促对齐，无需现场培训读表技能。",
    src: "/images/kkh/storyboard-6.jpg",
  },
  {
    num: "07",
    title: "协同行动：定 1 动作与 1 责任人",
    desc: "每次晨会收口为 1 个具体改进动作与 1 位责任人，30 天后在线上回看同一指标完成复盘闭环。",
    src: "/images/kkh/storyboard-7.jpg",
  },
];

const PARALLEL_SOLUTIONS = [
  {
    id: "01",
    name: "Modular Action Playbook",
    form: "数字 PPT / 可印 A5",
    pain: "护士长缺交班框架，需自行组织团队讨论结构",
    status: "概念原型",
    highlight: false,
  },
  {
    id: "02",
    name: "A5 晨会速查卡（主推）",
    form: "双面 A5 · 每周一自动 PDF",
    pain: "没时间细看看板 → 正面整体趋势，背面本周焦点与 30 秒话术",
    status: "设计完成",
    highlight: true,
  },
  {
    id: "03",
    name: "PREMs 概念速查卡",
    form: "A5 双面 · 一次性打印",
    pain: "一线资质参差，看不懂 HCAHPS 术语与指标定义",
    status: "方向确定",
    highlight: false,
  },
  {
    id: "04",
    name: "反馈快速分类指南",
    form: "A5 单面速查卡",
    pain: "看到患者自由文本原话，不知归属哪个改进维度",
    status: "设计完成",
    highlight: false,
  },
  {
    id: "05",
    name: "控制图看图指南",
    form: "A5 双面图例卡",
    pain: "一线看不懂趋势波动与统计控制线含义",
    status: "方向确定",
    highlight: false,
  },
];

export function KkhCasePage() {
  const [frameIdx, setFrameIdx] = useState(4);
  const currentFrame = STORYBOARD_FRAMES[frameIdx];

  return (
    <MonographLayout
      slug="kkh"
      defaultBandTone="light"
      headline="真难点不在采集患者数据，而在一线读不动、用不上。"
      lead="新加坡 KK 妇幼医院（KKH）实习项目，旨在将每周回收的患者体验问卷（PREMs / HCAHPS）重构为面向管理层与病区一线的新版看板与晨会工具包。核心难题是原有 BI 报表沦为无人翻阅的死数据，我们必须在医院隐私红线内逐一破除四道落地死结。"
      heroCaption="改版后 · 量化洞察首屏（脱敏原型界面）"
      boundaryNote="四人团队共同完成资料整理、8 页 Resource Guide 与 Action Checklist；本人负责拆解国际 HCAHPS 标杆 5 步法与 SingHealth 手册完成问题界定、排期与 6 题问卷、五方案统筹、主导交互与界面设计并借助 AI 搭建 HTML 工具站及 13 页英文汇报。"
      chapters={CHAPTERS}
      ledger={[
        {
          label: "机构",
          value: "KK 妇幼医院（KKH）",
          sub: "SingHealth Duke-NUS IPSQ 实习",
        },
        {
          label: "周期与调研",
          value: "2026.05.21 – 08.20",
          sub: "3 个月 · 两场院内深度访谈（88 分钟）",
        },
        {
          label: "交付状态",
          value: "交付至院方内部对接流程",
          sub: "非临床部署 · 附线上脱敏可交互工具站",
        },
        {
          label: "交付物总览",
          value: "工具站 + 5 方案 + 8 页指南",
          sub: "含 4 步清单、7 帧分镜与 13 页院方汇报",
        },
      ]}
    >
      {/* Chapter 1: Warm Sand — 4 Blockers & Hospital Photo */}
      <MonographBand id="kkh-blockers" tone="light">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          CHAPTER 01 · DIAGNOSTIC BLOCKERS
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
          四道落地死结：为何原有 BI 无人翻阅
        </h2>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {BLOCKERS.map((b) => (
            <div
              key={b.num}
              className={cn(
                "pt-4 border-t",
                b.accent ? "border-t-2 border-[#7A3B1E]" : "border-[#15120F]/30"
              )}
            >
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#3D3630] tabular-nums">
                BLOCKER {b.num}
              </div>
              <h3 className="mt-1.5 text-[17px] font-bold text-[#15120F]">
                {b.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.68] text-[#2E2823]">
                {b.problem}{" "}
                <strong className="font-bold text-[#7A3B1E]">解法：</strong>
                {b.solution}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <EditorialPlate
            src="/images/kkh/meeting.jpg"
            alt="KKH 项目团队与院方讨论现场"
            plateCode="PLATE 01"
            caption="院内项目沟通现场（2026.05–08 真实机构实习协作）"
            cover
          />
        </div>
      </MonographBand>

      {/* Chapter 2: Travertine Surface — 34m + 54m + n=2 + 5 Solutions + A5 Plate */}
      <MonographBand
        id="kkh-research"
        tone="light"
        surface="alt"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-6">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
              CHAPTER 02 · RESEARCH & CONVERGENCE
            </div>
            <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
              突破单看板思维：用两场深访与 AI 发散收敛五方案
            </h2>
          </div>
          <div className="font-display font-extrabold text-[34px] sm:text-[44px] tracking-[-0.03em] text-[#15120F] tabular-nums leading-none">
            34m + 54m
          </div>
        </div>

        <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.72] text-[#2E2823] max-w-[44em]">
          拆解国际 PREMs/HCAHPS 标杆案例并结合两场深访，定位上下游诉求分叉；经院方评审迭代，结合院内约束让 AI 批量生成 20 个备选方案，再人工筛选优化收敛出 5 个互补轻工具（A5 为纸张尺寸，非迭代序列）。
        </p>

        {/* 3 Interview / Survey Columns */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="border-t border-[#15120F]/30 pt-4">
            <div className="flex justify-between items-baseline text-[13px] font-mono text-[#3D3630] tabular-nums">
              <span className="font-sans font-bold text-[#15120F] text-[17px]">
                深访 01 · 管理层
              </span>
              <span>06/19 · 34 分钟</span>
            </div>
            <ul className="mt-3 space-y-2 text-[14px] leading-[1.68] text-[#2E2823]">
              <li>
                <strong className="font-bold text-[#15120F]">关注三项：</strong>
                推荐分、驱动因子、出院信息。
              </li>
              <li>
                <strong className="font-bold text-[#15120F]">核心卡点：</strong>
                难导航、多折线过载。
              </li>
              <li>
                <strong className="font-bold text-[#15120F]">明确否决：</strong>
                拒绝零散的实体卡片。
              </li>
            </ul>
          </div>

          <div className="border-t-2 border-[#7A3B1E] pt-4">
            <div className="flex justify-between items-baseline text-[13px] font-mono tabular-nums">
              <span className="font-sans font-bold text-[#15120F] text-[17px]">
                深访 02 · 护士长
              </span>
              <span className="font-bold text-[#7A3B1E]">06/23 · 54 分钟</span>
            </div>
            <ul className="mt-3 space-y-2 text-[14px] leading-[1.68] text-[#2E2823]">
              <li>
                <strong className="font-bold text-[#7A3B1E]">先扫后钻：</strong>
                只先看整体趋势，有异常才往下钻取。
              </li>
              <li>
                <strong className="font-bold text-[#15120F]">反直觉发现：</strong>
                正面表扬会被编成故事正向动员，并非只看投诉。
              </li>
              <li>
                <strong className="font-bold text-[#15120F]">最大断层：</strong>
                缺翻译层，须把 KPI 转成「本诊所具体案例」。
              </li>
            </ul>
          </div>

          <div className="border-t border-[#15120F]/30 pt-4">
            <div className="flex justify-between items-baseline text-[13px] font-mono text-[#3D3630] tabular-nums">
              <span className="font-sans font-bold text-[#15120F] text-[17px]">
                辅助问卷（6 题）
              </span>
              <span>n = 2</span>
            </div>
            <p className="mt-3 text-[14px] leading-[1.68] text-[#2E2823]">
              面向一线投放 6 题简表辅助印证：
              <strong className="font-bold text-[#15120F]">
                2/2 倾向静态速查报告
              </strong>
              、
              <strong className="font-bold text-[#15120F]">
                1/2 需交班话术辅助
              </strong>
              （只记计数、不算百分比），进一步印证病区高频快扫诉求。
            </p>
          </div>
        </div>

        {/* 5-Solution Hairline Ledger + A5 Plate */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8">
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-t-[1.5px] border-[#15120F] border-b border-[#15120F]/25 font-mono text-[11px] uppercase tracking-[0.12em] text-[#3D3630]">
                    <th className="py-3 pr-3">NO.</th>
                    <th className="py-3 pr-4">方案名称与形态</th>
                    <th className="py-3 pr-4">对应的一线痛点与分工</th>
                    <th className="py-3 text-right">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {PARALLEL_SOLUTIONS.map((row) => (
                    <tr
                      key={row.id}
                      className={cn(
                        "border-b border-[#15120F]/15",
                        row.highlight && "bg-[#F6F2EB]"
                      )}
                    >
                      <td
                        className={cn(
                          "py-3.5 pr-3 font-mono tabular-nums",
                          row.highlight
                            ? "pl-3 text-[#7A3B1E] font-bold"
                            : "text-[#3D3630]"
                        )}
                      >
                        {row.id}
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="font-bold text-[#15120F]">{row.name}</div>
                        <div className="text-[12px] font-mono text-[#3D3630] mt-0.5">
                          {row.form}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-[#2E2823] leading-relaxed">
                        {row.pain}
                      </td>
                      <td className="py-3.5 pr-2 text-right whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-block px-2.5 py-0.5 font-mono text-[11px] font-medium border",
                            row.highlight
                              ? "bg-[#7A3B1E] border-[#7A3B1E] text-[#F6F2EB]"
                              : row.status === "设计完成"
                              ? "bg-[#15120F] border-[#15120F] text-[#F2EEE8]"
                              : "border-[#15120F]/30 text-[#2E2823]"
                          )}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Ledger */}
            <div className="sm:hidden border-t border-[#15120F]/30 divide-y divide-[#15120F]/15">
              {PARALLEL_SOLUTIONS.map((row) => (
                <div
                  key={row.id}
                  className={cn("py-4", row.highlight && "bg-[#F6F2EB] px-3")}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-bold text-[#7A3B1E] tabular-nums">
                      {row.id} · {row.status}
                    </span>
                    <span className="font-mono text-[11px] text-[#3D3630]">
                      {row.form}
                    </span>
                  </div>
                  <div className="mt-1 font-bold text-[15px] text-[#15120F]">
                    {row.name}
                  </div>
                  <p className="mt-1 text-[13px] text-[#2E2823]">{row.pain}</p>
                </div>
              ))}
            </div>

            <p className="mt-4 text-[13px] leading-relaxed text-[#3D3630]">
              筛选与优先级：从 20 案中淘汰高门槛的游戏化与纯视频，优先将高频、零系统改造成本的 02 与 04 推至设计完成作为 MVP。
            </p>
          </div>

          <div className="lg:col-span-4">
            <EditorialPlate
              src="/images/kkh/a5-huddle-card-spec.png"
              alt="方案 02 双面 A5 晨会速查卡原稿正反面排版"
              plateCode="SPEC 02"
              caption="方案 02 · A5 晨会卡原稿正反面（含原型示意数据：正面单趋势与警戒项，背面 30 秒话术与患者原声）"
            />
          </div>
        </div>
      </MonographBand>

      {/* Chapter 3: Warm Sand — Screen + Paper IA & 3 Unboxed Decisions */}
      <MonographBand id="kkh-ia" tone="light">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          CHAPTER 03 · INFORMATION ARCHITECTURE
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
          用「读数 → 归因 → 行动 → 复盘」一条动线，替代图表墙
        </h2>

        <div className="mt-8">
          <EditorialPlate
            src="/images/kkh/fig-ia-flow.svg"
            alt="KKH 屏纸双轨交互流程图：线上读数归因与线下晨会行动闭环"
            plateCode="FIG. 01"
            caption="屏纸双轨交互架构：管理层与护士长在线上 10 秒扫数、异动下钻原话，到第 3 步一键交棒纸面进入 5 分钟病区晨会，30 天后回看同一指标闭环验证。"
          />
        </div>

        {/* 3 Unboxed Architectural Decisions */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10">
          {DECISIONS.map((d) => (
            <article
              key={d.num}
              className="border-t-[1.5px] border-[#15120F] pt-5 space-y-4"
            >
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A3B1E] tabular-nums">
                  DECISION {d.num}
                </div>
                <h3 className="mt-1 text-[19px] font-bold text-[#15120F]">
                  {d.title}
                </h3>
              </div>

              <dl className="space-y-3 border-t border-[#15120F]/15 pt-3 text-[14px] leading-[1.64]">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#3D3630]">
                    痛点 · PROBLEM
                  </dt>
                  <dd className="mt-0.5 text-[#2E2823]">{d.problem}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#3D3630]">
                    伪解 · TRAP
                  </dt>
                  <dd className="mt-0.5 text-[#3D3630]">{d.trap}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#7A3B1E]">
                    解法 · SOLUTION
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#15120F]">
                    {d.solution}
                  </dd>
                </div>
                <div className="border-t border-[#15120F]/12 pt-2.5">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#3D3630]">
                    取舍 · TRADEOFF
                  </dt>
                  <dd className="mt-0.5 text-[#2E2823]">{d.tradeoff}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </MonographBand>

      {/* Chapter 4: OBSIDIAN DARKROOM BAND — Before/After UI & Quant/Qual Pin Dissection */}
      <MonographBand id="kkh-ui" tone="dark">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D88A66]">
          CHAPTER 04 · DARKROOM UI DISSECTION
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#F2EEE8]">
          改版前后对比与交付界面：从多图过载到单一焦点
        </h2>
        <p className="mt-2 text-[14px] text-[#A89F95]">
          点击图版中的编号锚点或下方图例，逐项核对首屏交互决策；点击「原图放大」可全屏查看脱敏原型细节。
        </p>

        {/* Row 1: Before vs Quant Pin Dissection */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 flex flex-col gap-6">
            <EditorialPlate
              src="/images/kkh/kkh-before-bi-desensitized.png"
              alt="改版前原院方 BI 看板（已强脱敏模糊处理）"
              plateCode="BEFORE"
              caption="改版前（已强脱敏）：大图标占位、多折线密铺、无视觉主次，一线难以在 5 分钟内抓出本周焦点。"
            />
            <div className="border-t-2 border-[#D88A66] pt-4 text-[14px] space-y-2 text-[#D8D1C7]">
              <div className="font-bold text-[#F2EEE8] text-[15px]">
                如何破解旧看板三难题
              </div>
              <p>
                <strong className="text-[#F2EEE8]">去噪音：</strong>
                砍掉大图标与多色杂条。
              </p>
              <p>
                <strong className="text-[#D88A66]">立焦点：</strong>
                单深蓝主 KPI + 基准表。
              </p>
              <p>
                <strong className="text-[#F2EEE8]">补断链：</strong>
                异动点接原话与打印单。
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ArchPinPlate
              src="/images/kkh/03-px-dashboard-focus.jpg"
              alt="KKH 患者体验量化洞察视图"
              aspectRatio="1440 / 900"
              pins={QUANT_PINS}
              plateCode="AFTER · QUANT"
              caption="改版后 · 量化洞察首屏交互解剖（聚焦截取核心看板区 · 脱敏原型界面）"
            />
          </div>
        </div>

        {/* Row 2: Portal + Qual Pin Dissection */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <EditorialPlate
              src="/images/kkh/01-prems-site.png"
              alt="KKH PREMs 工具站首页框架"
              plateCode="TOOLKIT PORTAL"
              caption="工具站入口页：左侧固定导航，主区直呈 Read → Understand → Act 三步动线，支持 56MB PDF 按需加载与失败重试。"
            />
          </div>
          <div className="lg:col-span-7">
            <ArchPinPlate
              src="/images/kkh/04-website-framework-focus.png"
              alt="KKH 质性反馈原话分析视图"
              aspectRatio="1440 / 630"
              pins={QUAL_PINS}
              plateCode="AFTER · QUAL"
              caption="质性原话视图：按重要度与 30 天变化排序；节点 5 为防误读护栏提示「相关性非因果」。"
            />
          </div>
        </div>
      </MonographBand>

      {/* Chapter 5: Warm Sand — Printable Resource Guide p3/p7 */}
      <MonographBand id="kkh-guide" tone="light">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          CHAPTER 05 · PRINTABLE RESOURCE SYSTEM
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
          破解「线上看得到、晨会带不走」：四人团队共创可打印指南
        </h2>
        <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.7] text-[#2E2823] max-w-[46em]">
          围绕同一交互逻辑，四人团队共同完成 8 页 Resource Guide 与 4 步可打印行动清单；线上工具站与交互架构由本人主导设计与搭建。
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          <EditorialPlate
            src="/images/kkh/rg3-priority.jpg"
            alt="Resource Guide 第 3 页优先级判定规则"
            plateCode="GUIDE · P.03"
            caption="指南第 3 页 · 优先级判定（四人团队共创）：将「影响力 × 相对表现」映射为维持优势与最高改进项，限定每次晨会仅选 1–2 个焦点。"
          />
          <EditorialPlate
            src="/images/kkh/rg7-checklist.jpg"
            alt="Resource Guide 第 7 页四步管理闭环清单"
            plateCode="GUIDE · P.07"
            caption="指南第 7 页 · 晨会闭环清单（四人团队共创）：将四步闭环收口为 5 条执行项（选 1 题 → 论证据 → 定 1 动 → 指 1 人 → 30 天复核）。"
          />
        </div>
      </MonographBand>

      {/* Chapter 6: Travertine — Interactive 7-Frame Storyboard Filmstrip + Reflection */}
      <MonographBand
        id="kkh-storyboard"
        tone="light"
        surface="alt"
      >
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          CHAPTER 06 · 7-FRAME STORYBOARD & REFLECTION
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
          七帧场景分镜与诚实复盘：屏幕在何时退场，纸面在何时接手
        </h2>

        <div className="mt-8 border-t-[1.5px] border-[#15120F] pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <EditorialPlate
                src={currentFrame.src}
                alt={`分镜 ${currentFrame.num} ${currentFrame.title}`}
                plateCode={`FRAME ${currentFrame.num} / 07`}
                caption={`${currentFrame.num} · ${currentFrame.title}：${currentFrame.desc}`}
                initialGalleryIndex={frameIdx}
                gallery={STORYBOARD_FRAMES.map((f) => ({
                  src: f.src,
                  alt: `分镜 ${f.num} ${f.title}`,
                  plateCode: `FRAME ${f.num} / 07`,
                  caption: `${f.num} · ${f.title}：${f.desc}`,
                }))}
              />
            </div>

            <div className="lg:col-span-4 flex flex-col justify-between gap-6 border-t border-[#15120F]/30 pt-4">
              <div>
                <div className="flex items-center justify-between font-mono text-[12px] font-bold tabular-nums">
                  <span
                    className={
                      currentFrame.pivot ? "text-[#7A3B1E]" : "text-[#3D3630]"
                    }
                  >
                    分镜 {currentFrame.num} / 07
                  </span>
                  {currentFrame.pivot && (
                    <span className="px-2 py-0.5 bg-[#7A3B1E] text-[#F6F2EB] text-[11px]">
                      架构核心枢纽
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-[20px] font-bold text-[#15120F] leading-snug">
                  {currentFrame.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.68] text-[#2E2823]">
                  {currentFrame.desc}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setFrameIdx(
                      (i) =>
                        (i - 1 + STORYBOARD_FRAMES.length) %
                        STORYBOARD_FRAMES.length
                    )
                  }
                  aria-label="上一帧分镜"
                  className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 border border-[#15120F]/35 font-bold text-[14px] text-[#15120F] hover:border-[#7A3B1E] hover:text-[#7A3B1E] transition-colors cursor-pointer"
                >
                  <ArrowLeft size={15} weight="bold" aria-hidden="true" />
                  <span>上一帧</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFrameIdx((i) => (i + 1) % STORYBOARD_FRAMES.length)
                  }
                  aria-label="下一帧分镜"
                  className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 border border-[#15120F] bg-[#15120F] text-[#F2EEE8] font-bold text-[14px] hover:bg-[#7A3B1E] hover:border-[#7A3B1E] transition-colors cursor-pointer"
                >
                  <span>下一帧</span>
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* 7-Frame Filmstrip Selector */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {STORYBOARD_FRAMES.map((frame, i) => {
              const active = i === frameIdx;
              return (
                <button
                  key={frame.num}
                  type="button"
                  onClick={() => setFrameIdx(i)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] text-left border p-2 transition-colors cursor-pointer",
                    active
                      ? "border-[#7A3B1E] border-2 bg-[#F6F2EB]"
                      : frame.pivot
                      ? "border-[#C07A58] bg-[#EDE6DC] hover:border-[#7A3B1E]"
                      : "border-[#15120F]/20 bg-[#F6F2EB]/60 hover:border-[#15120F]"
                  )}
                >
                  <img
                    src={frame.src}
                    alt=""
                    loading="lazy"
                    className="w-full h-auto aspect-video object-cover block"
                  />
                  <div className="mt-2 text-[12px] leading-snug">
                    <span
                      className={cn(
                        "font-mono font-bold tabular-nums mr-1.5",
                        active || frame.pivot
                          ? "text-[#7A3B1E]"
                          : "text-[#3D3630]"
                      )}
                    >
                      {frame.num}
                    </span>
                    <span className="font-bold text-[#15120F] line-clamp-1">
                      {frame.title.split("：")[0]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Metrics & Honest Reflection Strip */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#15120F]/25 pt-8">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A3B1E]">
              OUTCOME · 交付进展
            </div>
            <h3 className="mt-1.5 text-[16px] font-bold text-[#15120F]">
              交付至院方内部对接流程
            </h3>
            <p className="mt-2 text-[14px] leading-[1.68] text-[#2E2823]">
              2026.08 完成方案与工具包交付，进入院方内部对接流程，供项目团队持续推进落地（非临床部署）。
            </p>
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A3B1E]">
              METHOD · 方法沉淀
            </div>
            <h3 className="mt-1.5 text-[16px] font-bold text-[#15120F]">
              跨媒介闭环跑通
            </h3>
            <p className="mt-2 text-[14px] leading-[1.68] text-[#2E2823]">
              以管理层与护士长两场深度访谈（88 分钟）与多轮走查为锚点，跑通「线上降维 + 纸面晨会」跨媒介闭环。
            </p>
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A3B1E]">
              METRICS · 度量指标与演进
            </div>
            <h3 className="mt-1.5 text-[16px] font-bold text-[#15120F]">
              3 项验收度量指标
            </h3>
            <p className="mt-2 text-[14px] leading-[1.68] text-[#2E2823]">
              锚定调研痛点定义 3 项验收指标：找焦点耗时（≤5 分钟）、A5 卡周使用率、异动下钻原话率；接入真实数据时前置补齐业务数据四态。
            </p>
          </div>
        </div>
      </MonographBand>
    </MonographLayout>
  );
}
