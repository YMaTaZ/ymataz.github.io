import { useState } from "react";
import { CaretDown, CaretRight } from "@phosphor-icons/react";
import { ArchPinPlate, type PinItem } from "@/components/monograph/ArchPinPlate";
import { EditorialPlate } from "@/components/monograph/EditorialPlate";
import {
  MonographBand,
  MonographLayout,
  type ChapterItem,
} from "@/components/monograph/MonographLayout";
import { cn } from "@/lib/utils";

const CHAPTERS: ChapterItem[] = [
  { id: "eodd-method", label: "七步法与四字段轨迹" },
  { id: "eodd-decisions", label: "三个交互死结与暗房图钉" },
  { id: "eodd-simulator", label: "黑盒 vs 四字段轨迹演示" },
  { id: "eodd-evidence", label: "三轮实证与统计对照" },
];

const BLACKBOX_PINS: PinItem[] = [
  {
    id: "1",
    xPercent: 68,
    yPercent: 26,
    title: "打开黑盒露出 4 角色",
    desc: "点击剖开推理者、校验者、伦理审与解释者职责卡，替代整段文字墙。",
  },
  {
    id: "2",
    xPercent: 83,
    yPercent: 55,
    title: "实时展开职责与产出",
    desc: "选中角色即时切换对应推理证据，支撑快速跳读。",
  },
];

const COMPARE_PINS: PinItem[] = [
  {
    id: "3",
    xPercent: 48.5,
    yPercent: 34,
    title: "对照基线：单体黑盒输出",
    desc: "仅有单一建议结论，高风险决策者无法核查也无法局部反对。",
  },
  {
    id: "4",
    xPercent: 93,
    yPercent: 78,
    title: "四字段轨迹手风琴",
    desc: "按需展开推理步骤，并将低置信度的「显性假设」单独高亮标记。",
  },
];

const DECISIONS = [
  {
    num: "01",
    title: "两级渐进披露",
    problem: "多智能体 20+ 步推理顺序展平即成文字墙，专家无暇逐行核查。",
    solution: "默认折叠长链：先剖开四角色职责卡，再按四字段手风琴秒级跳读薄弱步。",
    tradeoffLabel: "取舍 · TRADEOFF",
    tradeoff: "须建清晰高亮与层级锚点，防止用户在多节点切换中丢失上下文。",
  },
  {
    num: "02",
    title: "高亮显性假设",
    problem: "高风险下面对不可复核的 AI 建议没有中间态：要么盲信，要么弃用。",
    solution: "把「显性假设」独立高亮并标示低置信度，给专家提供精准的驳回抓手。",
    tradeoffLabel: "取舍 · TRADEOFF",
    tradeoff: "生成端须同步输出结构化引用与自评置信度，复杂度前移至编排侧。",
  },
  {
    num: "03",
    title: "受控实验证伪",
    problem: "业内普遍担心增加审计层会推高脑力负荷，倒逼界面删减关键依据。",
    solution: "不靠猜测裁剪，实测 N=16 组内对照：NASA-TLX 负担 p=.37 无显著增负。",
    tradeoffLabel: "适用边界 · SCOPE",
    tradeoff: "高密度审计结构仅适用医疗、法务等强追责专业场景，不用于闲聊。",
  },
];

const SCORE_COMPARISONS = [
  {
    metric: "决策轨迹质量（核心）",
    eodd: 5.11,
    baseline: 2.48,
    d: "d=1.81, p<.001",
    highlight: true,
  },
  {
    metric: "可解释性",
    eodd: 5.28,
    baseline: 3.29,
    d: "d=1.61, p<.001",
  },
  {
    metric: "可信度",
    eodd: 5.1,
    baseline: 3.15,
    d: "d=1.47, p<.001",
  },
  {
    metric: "错误识别信心",
    eodd: 5.14,
    baseline: 3.55,
    d: "d=1.18, p<.001",
  },
  {
    metric: "心理负担（越低越好）",
    eodd: 3.82,
    baseline: 4.42,
    d: "p=.37（无显著增负）",
    highlight: true,
  },
];

const TRACE_STEPS = [
  {
    id: "step-1",
    role: "推理者（Reasoner）",
    confidence: "0.86",
    lowConfidence: false,
    summary: "识别右侧盲区交叉路口来车速度高于阈值",
    reasoning:
      "综合雷达点云与历史 2 秒速度矢量，判定目标车辆将在 1.8 秒后切入本车安全包络。",
    assumption: "假设传感器在雨雾下未发生虚警漂移，且对方保持当前加速度。",
  },
  {
    id: "step-2",
    role: "校验者（Verifier）",
    confidence: "0.52（需复核）",
    lowConfidence: true,
    summary: "验证左变道避让空间是否满足最低安全冗余",
    reasoning:
      "左侧邻道存在缓行非机动车，可通行横向余量接近 1.1m 临界边界，建议减速优先而非急打方向。",
    assumption:
      "【显性假设 · 低置信度】假设右侧路沿护栏外无临时施工占道；若视觉帧被前车遮挡，此假设成立度需人工复核。",
  },
  {
    id: "step-3",
    role: "伦理审（Ethics Guard）",
    confidence: "0.91",
    lowConfidence: false,
    summary: "评估减速制动与紧急变道对周围弱势交通参与者的风险权重",
    reasoning:
      "优先保护非机动车道安全包络，将动作降级为可控线性制动并触发驾驶员接管提醒。",
    assumption: "假设当前路面摩擦系数满足常规干湿刹车距离标准。",
  },
];

export function EoddCasePage() {
  const [demoMode, setDemoMode] = useState<"blackbox" | "eodd">("eodd");
  const [openStep, setOpenStep] = useState<string>("step-2");

  return (
    <MonographLayout
      slug="eodd"
      defaultBandTone="dark"
      headline="难点不在多吐解释，而在让专家敢审、能反驳。"
      lead="EODD 是面向自动驾驶、AR/VR 等高风险场景的可解释多智能体决策界面研究。核心难题在于：黑盒直接给答案容易导致盲信或彻底弃用，而把 20 余步推理全展平又会拖垮脑力。我们通过七步设计法与「四字段可跳读轨迹」打通高追责场景下的人工复核。"
      heroCaption="「打开黑盒」交互阅读站（个人重制）：剖开四角色职责卡与局部轨迹"
      boundaryNote="团队合作论文已投稿 Design Science Journal（审稿中，24 页英文手稿）。本人专注三轮实证链路设计（N=5/100/16）、数据清洗与统计检验、6 幅核心论文图表产出与界面方向，与研发及主笔同学紧密协同。"
      chapters={CHAPTERS}
      ledger={[
        {
          label: "项目与线上站",
          value: "EODD 可解释决策界面",
          sub: "团队线上站 eodd.studio",
        },
        {
          label: "周期",
          value: "2025.09 – 2026.08",
          sub: "三轮实证（N=5 / 100 / 16）· 24 页手稿",
        },
        {
          label: "我的贡献",
          value: "实证链路 + 图表 + 界面方向",
          sub: "实验、统计、6 图、界面方向与平台落地支持",
        },
        {
          label: "投稿状态",
          value: "Design Science Journal 审稿中",
          sub: "团队合作论文 · 无盲目夸大",
        },
      ]}
    >
      {/* Chapter 1: 7-Step & 4-Field Diagrams */}
      <MonographBand id="eodd-method" tone="dark">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D88A66]">
          CHAPTER 01 · FRAMEWORK & ARCHITECTURE
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#F2EEE8]">
          七步、四角色、一条可审计的四字段决策轨迹
        </h2>

        <div className="mt-8 flex flex-col gap-10">
          <EditorialPlate
            src="/images/eodd/fig-method-7steps.svg"
            alt="EODD 七步设计法循环图"
            plateCode="FIG. 01"
            caption="七步设计法（本人产出图表）：立基（1–2）→ 角色与规则编排（3–5）→ 决策轨迹与人工复核闭环（6–7）。"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <EditorialPlate
              src="/images/eodd/fig-trace-structure.svg"
              alt="决策轨迹四项必填字段结构图"
              plateCode="FIG. 02"
              caption="决策轨迹四项必填字段（本人产出图表）：推理日志 · 角色贡献 · 显性假设 · 置信度评分 → 汇入人工监督与事后审计。"
            />
            <EditorialPlate
              src="/images/eodd/fig-baseline-compare.svg"
              alt="单体黑盒基线 System X 与 EODD 白盒结构 System Y 对照图"
              plateCode="FIG. 03"
              caption="机制对比（本人产出图表）：将不可核查的「输入 → ？ → 单一答案」拆解为带显性假设和置信度的可驳回白盒链路。"
            />
          </div>
        </div>
      </MonographBand>

      {/* Chapter 2: 3 Decisions + Darkroom Pin Dissection */}
      <MonographBand
        id="eodd-decisions"
        tone="dark"
        surface="alt"
      >
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D88A66]">
          CHAPTER 02 · INTERACTION DECISIONS & DISSECTION
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#F2EEE8]">
          拆解可解释 AI 的三个交互死结，把黑盒变成可审计节点
        </h2>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-10">
          {DECISIONS.map((d) => (
            <article
              key={d.num}
              className="border-t-[1.5px] border-[#D88A66]/65 pt-5 space-y-4"
            >
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D88A66] tabular-nums">
                  DECISION {d.num}
                </div>
                <h3 className="mt-1 text-[19px] font-bold text-[#F2EEE8]">
                  {d.title}
                </h3>
              </div>

              <dl className="space-y-3 border-t border-[#F2EEE8]/15 pt-3 text-[14px] leading-[1.64]">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#A89F95]">
                    痛点 · PROBLEM
                  </dt>
                  <dd className="mt-0.5 text-[#D8D1C7]">{d.problem}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#D88A66]">
                    解法 · SOLUTION
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#F2EEE8]">
                    {d.solution}
                  </dd>
                </div>
                <div className="border-t border-[#F2EEE8]/12 pt-2.5">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#A89F95]">
                    {d.tradeoffLabel}
                  </dt>
                  <dd className="mt-0.5 text-[#D8D1C7]">{d.tradeoff}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <ArchPinPlate
            src="/images/eodd/eodd-blackbox-open-focus.png"
            fullSrc="/images/eodd/eodd-blackbox-open.png"
            alt="EODD 个人重制交互阅读站：打开黑盒露出四角色卡片"
            aspectRatio="1440 / 693"
            pins={BLACKBOX_PINS}
            plateCode="SPREAD 01"
            caption="「打开黑盒」交互阅读站（个人重制）：点击剖开 4 角色卡片并展开选中职责。"
          />
          <ArchPinPlate
            src="/images/eodd/eodd-trace-compare-ui.png"
            alt="单体黑盒输出 vs EODD 四字段轨迹折叠对照交互界面"
            aspectRatio="1109 / 840"
            pins={COMPARE_PINS}
            plateCode="SPREAD 02"
            caption="黑盒 vs 轨迹手风琴对照（个人重制）：右侧四字段按需展开并高亮显性假设。"
          />
        </div>
      </MonographBand>

      {/* Chapter 3: Interactive Blackbox vs 4-Field Trace Simulator */}
      <MonographBand id="eodd-simulator" tone="dark">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D88A66]">
              CHAPTER 03 · INTERACTIVE TRACE SIMULATOR
            </div>
            <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#F2EEE8]">
              原位机制体验：单体黑盒 vs 四字段可跳读轨迹
            </h2>
          </div>
          <span className="font-mono text-[12px] text-[#A89F95]">
            结构示意 · 依据 EODD 四字段轨迹机制重制（非被测试实验原界面）
          </span>
        </div>

        <div className="mt-8 border border-[#F2EEE8]/22 bg-[#161412] p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#F2EEE8]/15">
            <div>
              <div className="font-mono text-[12px] text-[#A89F95]">
                场景示例 · 城市路口多障碍紧急避让建议
              </div>
              <div className="text-[18px] sm:text-[20px] font-bold text-[#F2EEE8] mt-1">
                建议动作：线性减速制动（非左侧变道）并触发人工复核提示
              </div>
            </div>

            <div
              role="group"
              aria-label="切换决策呈现模式"
              className="inline-flex border border-[#F2EEE8]/30"
            >
              <button
                type="button"
                aria-pressed={demoMode === "blackbox"}
                onClick={() => setDemoMode("blackbox")}
                className={cn(
                  "min-h-[44px] px-4 text-[14px] font-bold cursor-pointer transition-colors",
                  demoMode === "blackbox"
                    ? "bg-[#F2EEE8] text-[#0E0D0C]"
                    : "bg-transparent text-[#F2EEE8] hover:text-[#D88A66]"
                )}
              >
                对照基线 · 单体黑盒
              </button>
              <button
                type="button"
                aria-pressed={demoMode === "eodd"}
                onClick={() => setDemoMode("eodd")}
                className={cn(
                  "min-h-[44px] px-4 text-[14px] font-bold cursor-pointer transition-colors border-l border-[#F2EEE8]/30",
                  demoMode === "eodd"
                    ? "bg-[#924B2B] text-[#F2EEE8]"
                    : "bg-transparent text-[#F2EEE8] hover:text-[#D88A66]"
                )}
              >
                EODD · 四字段轨迹
              </button>
            </div>
          </div>

          {demoMode === "blackbox" ? (
            <div className="py-8">
              <div className="border border-[#F2EEE8]/20 bg-[#0E0D0C] p-6">
                <div className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#A89F95]">
                  系统唯一输出
                </div>
                <p className="mt-3 text-[18px] font-bold text-[#F2EEE8]">
                  “建议执行线性减速制动，不建议向左变道。”
                </p>
                <p className="mt-3 text-[14px] leading-[1.7] text-[#D8D1C7]">
                  无推理步骤、无前提假设、无局部置信度评分 —— 高风险决策者只能整单接受（盲信）或整单否定（弃用）。
                </p>
              </div>
            </div>
          ) : (
            <div className="pt-6 space-y-3">
              {TRACE_STEPS.map((step) => {
                const isOpen = openStep === step.id;
                return (
                  <div
                    key={step.id}
                    className={cn(
                      "border transition-colors",
                      step.lowConfidence
                        ? "border-[#D88A66] bg-[#1B120E]"
                        : "border-[#F2EEE8]/20 bg-[#0E0D0C]"
                    )}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenStep(isOpen ? "" : step.id)}
                      className="w-full min-h-[48px] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        {isOpen ? (
                          <CaretDown
                            size={16}
                            weight="bold"
                            className="text-[#D88A66] shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <CaretRight
                            size={16}
                            weight="bold"
                            className="text-[#A89F95] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="text-[14px] font-bold text-[#F2EEE8]">
                          {step.role}
                        </span>
                        <span className="text-[14px] text-[#D8D1C7]">
                          — {step.summary}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "font-mono text-[12px] font-bold tabular-nums px-2.5 py-0.5",
                          step.lowConfidence
                            ? "bg-[#D88A66] text-[#0E0D0C]"
                            : "bg-[#F2EEE8]/15 text-[#F2EEE8]"
                        )}
                      >
                        置信度 {step.confidence}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pt-3 border-t border-[#F2EEE8]/15 space-y-2.5 text-[14px] leading-[1.7]">
                        <p className="text-[#E6DFD5]">
                          <strong className="text-[#F2EEE8]">推理日志：</strong>
                          {step.reasoning}
                        </p>
                        {step.lowConfidence ? (
                          <div className="border-l-2 border-[#D88A66] pl-3.5">
                            <p className="text-[#F2EEE8] font-bold">
                              <strong className="text-[#F2EEE8]">显性假设：</strong>
                              {step.assumption}
                            </p>
                          </div>
                        ) : (
                          <p className="text-[#E6DFD5]">
                            <strong className="text-[#F2EEE8]">显性假设：</strong>
                            {step.assumption}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </MonographBand>

      {/* Chapter 4: Triangulated Empirical Evidence & Monumental Archivo Stats */}
      <MonographBand
        id="eodd-evidence"
        tone="dark"
        surface="alt"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D88A66]">
              CHAPTER 04 · EMPIRICAL EVALUATION
            </div>
            <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#F2EEE8]">
              三轮实证：可解释性大幅跃升，且未增加心理负担
            </h2>
          </div>
          <span className="font-mono text-[16px] font-bold text-[#F2EEE8] tabular-nums">
            N = 5 → 100 → 16（240 次决策评估）
          </span>
        </div>

        <div className="mt-8">
          <EditorialPlate
            src="/images/eodd/fig-eval-timeline.svg"
            alt="三阶段实证评估时间线"
            plateCode="FIG. 04"
            caption="三阶段三角验证路径（本人产出图表）：Phase 1（N=5 专家深度访谈）→ Phase 2（N=100 模拟领域专家可行性）→ Phase 3（N=16 组内对照实验）。"
          />
        </div>

        {/* 5 Monumental Archivo Stat Columns */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="border-t-2 border-[#D88A66] pt-4">
            <div className="font-mono text-[12px] text-[#A89F95]">
              决策轨迹质量
            </div>
            <div className="mt-2 font-display font-extrabold text-[40px] sm:text-[46px] text-[#D88A66] leading-none tabular-nums tracking-[-0.03em]">
              d=1.81
            </div>
            <p className="mt-2.5 font-mono text-[12px] text-[#D8D1C7] tabular-nums">
              M=5.11 vs 2.48 · t(15)=7.23, p&lt;.001
            </p>
          </div>

          <div className="border-t border-[#F2EEE8]/30 pt-4">
            <div className="font-mono text-[12px] text-[#A89F95]">可解释性</div>
            <div className="mt-2 font-display font-extrabold text-[40px] sm:text-[46px] text-[#F2EEE8] leading-none tabular-nums tracking-[-0.03em]">
              d=1.61
            </div>
            <p className="mt-2.5 text-[13px] text-[#A89F95]">
              大效应量提升 · p&lt;.001
            </p>
          </div>

          <div className="border-t border-[#F2EEE8]/30 pt-4">
            <div className="font-mono text-[12px] text-[#A89F95]">可信度</div>
            <div className="mt-2 font-display font-extrabold text-[40px] sm:text-[46px] text-[#F2EEE8] leading-none tabular-nums tracking-[-0.03em]">
              d=1.47
            </div>
            <p className="mt-2.5 text-[13px] text-[#A89F95]">
              更愿基于证据复核 · p&lt;.001
            </p>
          </div>

          <div className="border-t-2 border-[#D88A66] pt-4">
            <div className="font-mono text-[12px] text-[#A89F95]">
              心理负担（不显著）
            </div>
            <div className="mt-2 font-display font-extrabold text-[40px] sm:text-[46px] text-[#F2EEE8] leading-none tabular-nums tracking-[-0.03em]">
              p=.37
            </div>
            <p className="mt-2.5 text-[13px] text-[#D88A66]">证实多解释不更累</p>
          </div>

          <div className="border-t border-[#F2EEE8]/30 pt-4 col-span-2 lg:col-span-1">
            <div className="font-mono text-[12px] text-[#A89F95]">
              可行性与偏好
            </div>
            <div className="mt-2 font-display font-extrabold text-[40px] sm:text-[46px] text-[#F2EEE8] leading-none tabular-nums tracking-[-0.03em]">
              5.66<span className="text-[20px] text-[#A89F95]">/7</span>
            </div>
            <p className="mt-2.5 font-mono text-[12px] text-[#D8D1C7] tabular-nums">
              76.2% 评估偏好 EODD
            </p>
          </div>
        </div>

        {/* 7-Point Comparison Bars */}
        <div className="mt-12 border-t border-[#F2EEE8]/20 pt-8">
          <h3 className="text-[17px] font-bold text-[#F2EEE8] mb-6">
            Phase 3 组内对照均分对比（7 分制 · N=16，240 次场景评估）
          </h3>
          <div className="space-y-5">
            {SCORE_COMPARISONS.map((item) => (
              <div
                key={item.metric}
                className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center border-b border-[#F2EEE8]/12 pb-4"
              >
                <div className="sm:col-span-4">
                  <div className="text-[15px] font-bold text-[#F2EEE8]">
                    {item.metric}
                  </div>
                  <div className="font-mono text-[12px] text-[#A89F95] tabular-nums mt-0.5">
                    {item.d}
                  </div>
                </div>

                <div className="sm:col-span-8 space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="w-16 font-mono text-[12px] font-bold text-[#F2EEE8] shrink-0">
                      EODD
                    </span>
                    <div className="flex-1 h-4 bg-[#0E0D0C] border border-[#F2EEE8]/18">
                      <div
                        className={cn(
                          "h-full",
                          item.highlight ? "bg-[#D88A66]" : "bg-[#F2EEE8]"
                        )}
                        style={{ width: `${(item.eodd / 7) * 100}%` }}
                      />
                    </div>
                    <span className="w-12 text-right font-mono text-[14px] font-bold tabular-nums text-[#F2EEE8]">
                      {item.eodd.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-16 font-mono text-[12px] text-[#A89F95] shrink-0">
                      黑盒基线
                    </span>
                    <div className="flex-1 h-3 bg-[#0E0D0C] border border-[#F2EEE8]/14">
                      <div
                        className="h-full bg-[#6E675E]"
                        style={{ width: `${(item.baseline / 7) * 100}%` }}
                      />
                    </div>
                    <span className="w-12 text-right font-mono text-[13px] tabular-nums text-[#A89F95]">
                      {item.baseline.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Methodology Argument & Honesty Boundary */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-[#F2EEE8]/20 pt-8">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D88A66]">
              CRITICAL PROOF · 核心论证
            </div>
            <h3 className="mt-1.5 text-[18px] font-bold text-[#F2EEE8]">
              破解核心质疑：为何把不显著的 p = .37 放主位
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.72] text-[#D8D1C7]">
              可解释界面最大的反对声音是「解释越多越累」。
              <strong className="font-bold text-[#D88A66]">
                p=.37 直接证伪了增负担忧
              </strong>
              ：四字段分层既未拖垮操作效率，又将轨迹审计质量推高至 d=1.81，证明交互结构成立。
            </p>
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A89F95]">
              LIMITATION · 适用边界与诚实限制
            </div>
            <h3 className="mt-1.5 text-[18px] font-bold text-[#F2EEE8]">
              强追责专业场景边界与刺激材料说明
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.72] text-[#D8D1C7]">
              高密度轨迹结构重点服务医疗、法务、金融等强追责专业场景；受限实验室刺激材料已不可取回，案例中展示的交互阅读界面为个人基于四字段机制重制。
            </p>
          </div>
        </div>
      </MonographBand>
    </MonographLayout>
  );
}
