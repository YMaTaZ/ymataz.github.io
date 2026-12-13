import { useState } from "react";
import { CheckSquare, Square } from "@phosphor-icons/react";
import {
  CaseWorldLayout,
  type ChapterItem,
} from "../components/spatial/CaseWorldLayout";
import { DESIGN_TOKENS_AUDIT } from "../data/profile";
import { getProjectBySlug } from "../data/projects";
import { CASE_WORLDS } from "../data/worlds";

const CHAPTERS: ChapterItem[] = [
  { id: "md-pipeline", label: "七步四门禁流水线" },
  { id: "md-thresholds", label: "硬阈值与 166 色实测" },
  { id: "md-antipatterns", label: "反模式交互实验室" },
  { id: "md-checklist", label: "验收九查与落地边界" },
];

const PIPELINE_STEPS = [
  {
    num: "01",
    gate: false,
    title: "定两条轴",
    summary: "区分页面 / 幻灯片与 4 种访客模式",
    detail:
      "动手前先确定表面属于体验/说服/操作/阅读哪种访客模式，避免把运营落地页和长文规格单混用同一套密度与动效。",
  },
  {
    num: "02",
    gate: true,
    title: "门禁 01 · 大纲单目标",
    summary: "一页只干一件事，说不清即判退",
    detail:
      "强制要求每一屏能用一句话说清唯一任务；无法说清目标的模块直接砍掉，从信息架构源头防臃肿。",
  },
  {
    num: "03",
    gate: true,
    title: "门禁 02 · 动效主张",
    summary: "每屏仅 1 焦点，无理由即删",
    detail:
      "没有叙事或反馈意图的卡片淡入、弹跳与视差一律判退；所有动效须声明服务对象并提供减弱动效静止态。",
  },
  {
    num: "04",
    gate: false,
    title: "栅格等分",
    summary: "6 · 8 · 12 · 16 列严守秩序",
    detail:
      "固定栅格模数与边距常数，任何元素严禁脱离栏线游离漂浮（页面顶部可点击「12 栏栅格」实时核验本站点）。",
  },
  {
    num: "05",
    gate: true,
    title: "门禁 03 · 空间主张",
    summary: "留白有结构依据，杜绝随意填塞",
    detail:
      "大块呼吸留白必须服务视线分隔或主题焦点锚定，防止 AI 为填满屏幕无脑加徽章、状态点和装饰卡片。",
  },
  {
    num: "06",
    gate: false,
    title: "按块分配",
    summary: "逐块核验密度与 32–36 em 行宽",
    detail:
      "正文列宽锁在 32–36 em（拉丁 65–75 ch），防止超宽屏幕下阅读换行丢失行首。",
  },
  {
    num: "07",
    gate: true,
    title: "门禁 04 · 强调色 ≤ 8%",
    summary: "实测面积占比超标直接判退",
    detail:
      "朱红等强信号色在单屏中必须严格压在 8% 面积内，只给唯一主操作与关键驳回节点，否则主焦点即刻失焦。",
  },
];

const HARD_THRESHOLDS = [
  { dim: "每屏色彩", threshold: "≤ 5 色", why: "主色唯一；超过 5 种即丧失视觉区分功能。" },
  { dim: "强调面积", threshold: "≤ 8%", why: "超标后主按钮失去牵引力，焦点失散。", accent: true },
  { dim: "正文对比度", threshold: "≥ 4.5:1", why: "大字 ≥ 3:1；WCAG AA 可测下限。" },
  { dim: "字重阶梯", threshold: "双字重", why: "常规（400）+ 加粗（700）；每多一档都要维护额外层级。" },
  { dim: "阅读行宽", threshold: "32–36 em", why: "拉丁 65–75 ch；过宽易换行丢行首。" },
];

const NINE_CHECKS = [
  { id: "01", name: "对比度", note: "全量实色 Hex ≥ 4.5:1（本站实测最低 5.79:1）" },
  { id: "02", name: "字重数", note: "严格双字重 400 + 700，消除 600 伪粗" },
  { id: "03", name: "强调色", note: "朱红 #A6342B 严格控在单屏 ≤ 8% 面积" },
  { id: "04", name: "奇间距", note: "统一 4/8px 模数与 12 栏栅格步长" },
  { id: "05", name: "阴影用", note: "静态布局零投影，仅留白与 1px 细线分层" },
  { id: "06", name: "圆角混", note: "全局统一 0px 几何直角，杜绝半径漂移" },
  { id: "07", name: "色彩数", note: "单屏严格 ≤ 5 个色相与中性阶" },
  { id: "08", name: "焦点动", note: "每屏至多 1–2 处景深/交互高光，尊重减弱动效" },
  { id: "09", name: "打印态", note: "隐藏导航栏与辅助工具条，保证纸面干净导出" },
];

export function MinimalDesignCasePage() {
  const project = getProjectBySlug("minimal-design");
  const [selectedStep, setSelectedStep] = useState(6);
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState(7);
  const [labMode, setLabMode] = useState<"compare" | "good" | "bad">("compare");
  const [checkedItems, setCheckedItems] = useState<string[]>(
    NINE_CHECKS.map((c) => c.id)
  );

  const activeStep = PIPELINE_STEPS[selectedStep];
  const activeSwatch = DESIGN_TOKENS_AUDIT[selectedSwatchIdx];

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <CaseWorldLayout
      project={project}
      world={CASE_WORLDS["minimal-design"]}
      heroId="md-hero"
      headline="把审美写成硬门禁：既对齐研发，更管住 AI 出图。"
      lead="独立开源的人机共用前端与 UI 决策规则库（18,974 字符 · 13 节 · 166 色实测色板 · 18 次提交）。无论研设协同还是 AI 直接生成页面，都容易因缺硬标准而滑向泛滥样板页；通过七步流水线与四道硬门禁，把主观审美转成 AI 与前端必须遵守的可拒阈值。"
      heroCaption="由同一规则体系约束建成的 KKH 工具站入口页；本作品集网站亦为该规则库的完整实践自证"
      boundaryNote="全部阈值、四道门禁与 166 色实测色板口径由本人定夺（LLM 仅辅助长文结构整理）；它证明规则可以被工程化编写并在个人项目与本作品集稳定跑通，尚未引入外部跨团队长期协作验证。"
      chapters={CHAPTERS}
      ledger={[
        {
          label: "开源仓库",
          value: "YMaTaZ/frontend-assets",
          sub: "RULES.md · craft-floor · 配色 · 字体",
        },
        {
          label: "规模与结构",
          value: "18,974 字符 · 13 节",
          sub: "v0.3.0 · 18 次提交 · 6 款 woff2 子集",
        },
        {
          label: "核心色板",
          value: "166 色实测色板",
          sub: "110 中性色 + 56 亮色 · 附对比度脚本",
        },
        {
          label: "自证实践",
          value: "本网站全量直接执行",
          sub: "零投影 · 0px 圆角 · 实测 ≥ 5.79:1 AA",
        },
      ]}
    >
      {/* Chapter 1: Interactive 7-step 4-gate pipeline */}
      <section id="md-pipeline" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
            七步流水线与四道硬门禁（点击任意步骤展开判退规则）
          </h2>
          <span className="text-[13px] font-bold text-accent">
            4 道门禁 · 默认拒绝
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {PIPELINE_STEPS.map((step, i) => {
            const active = i === selectedStep;
            return (
              <button
                key={step.num}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedStep(i)}
                className={`min-h-[112px] p-3 text-left flex flex-col justify-between border cursor-pointer transition-colors ${
                  active
                    ? "border-accent border-2 bg-paper"
                    : step.gate
                    ? "border-ink-title bg-plate hover:border-accent"
                    : "border-rule bg-plate hover:border-ink-title"
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[13px] font-bold tabular-nums">
                  <span className={step.gate ? "text-accent" : "text-ink-muted"}>
                    {step.num}
                  </span>
                  {step.gate && (
                    <span className="px-1.5 py-0.5 bg-accent text-paper text-[13px] leading-none">
                      GATE
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <div className="text-[14px] font-bold text-ink-title leading-snug">
                    {step.title.replace(/^门禁 \d+ · /, "")}
                  </div>
                  <div className="mt-1 text-[13px] text-ink-muted line-clamp-2">
                    {step.summary}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 border border-ink-title bg-plate p-5">
          <div className="flex items-center gap-2 text-[13px] font-bold">
            <span
              className={`px-2 py-0.5 ${
                activeStep.gate
                  ? "bg-accent text-paper"
                  : "bg-ink-title text-paper"
              }`}
            >
              {activeStep.gate ? "硬门禁（可否决产出）" : "结构约束步骤"}
            </span>
            <span className="text-ink-muted tabular-nums">
              STEP {activeStep.num} / 07
            </span>
          </div>
          <h3 className="mt-2.5 text-[18px] font-bold text-ink-title">
            {activeStep.title} — {activeStep.summary}
          </h3>
          <p className="mt-2 text-[15px] leading-[1.65] text-ink-body">
            {activeStep.detail}
          </p>
        </div>
      </section>

      {/* Chapter 2: Thresholds & Interactive WCAG Swatch Meter */}
      <section id="md-thresholds" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
          每个数字后面都有一个「为什么」：硬阈值与实测色阶
        </h2>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-t-[1.5px] border-ink-title border-b border-rule-mid text-[13px] text-ink-sub">
                  <th className="py-2 pr-3">维度</th>
                  <th className="py-2 pr-3">硬阈值</th>
                  <th className="py-2">为什么是这个数</th>
                </tr>
              </thead>
              <tbody>
                {HARD_THRESHOLDS.map((row) => (
                  <tr key={row.dim} className="border-b border-rule-soft">
                    <td className="py-3 pr-3 font-bold text-ink-title whitespace-nowrap">
                      {row.dim}
                    </td>
                    <td
                      className={`py-3 pr-3 font-bold tabular-nums whitespace-nowrap ${
                        row.accent ? "text-accent" : "text-ink-title"
                      }`}
                    >
                      {row.threshold}
                    </td>
                    <td className="py-3 text-ink-body">{row.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 border-t-[1.5px] border-ink-title pt-4">
            <h3 className="text-[16px] font-bold text-ink-title">
              本站实测 11 色阶对比度验算条（点击色块查看参数）
            </h3>
            <p className="mt-1.5 text-[14px] text-ink-body">
              本站彻底弃用半透明 rgba 文字，全部文字改用经公式预计算的实色 Hex Token（自 166 色实测色板体系抽取）。
            </p>

            <div className="mt-4 grid grid-cols-11 h-11 border border-ink-title">
              {DESIGN_TOKENS_AUDIT.map((token, idx) => {
                const active = idx === selectedSwatchIdx;
                return (
                  <button
                    key={token.name}
                    type="button"
                    aria-label={`${token.name} ${token.hex}`}
                    aria-pressed={active}
                    onClick={() => setSelectedSwatchIdx(idx)}
                    style={{ backgroundColor: token.hex }}
                    className={`h-full w-full cursor-pointer relative ${
                      active ? "ring-2 ring-inset ring-accent z-10" : ""
                    }`}
                  />
                );
              })}
            </div>

            <div className="mt-3 border border-rule bg-plate p-3.5 text-[14px] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-block w-5 h-5 border border-rule"
                  style={{ backgroundColor: activeSwatch.hex }}
                  aria-hidden="true"
                />
                <span className="font-bold text-ink-title">
                  {activeSwatch.name}（{activeSwatch.role}）
                </span>
              </div>
              <div className="font-mono text-[13px] text-ink-title tabular-nums">
                {activeSwatch.hex} · 纸面对比度 {activeSwatch.ratioOnPaper}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 3: Interactive Anti-Pattern Lab */}
      <section id="md-antipatterns" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
              反模式交互实验室：四类高频界面病灶即时对照
            </h2>
            <p className="mt-1 text-[14px] text-ink-muted">
              依据仓库 anti-patterns.html 重绘 4 组病灶，切换下方视图模式对比阈值的拦截效果。
            </p>
          </div>

          <div
            role="group"
            aria-label="切换反模式对照显示"
            className="inline-flex border border-ink-title"
          >
            {[
              { id: "compare", label: "并排对照" },
              { id: "bad", label: "仅看 ✕ 病灶" },
              { id: "good", label: "仅看 ✓ 通过" },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                aria-pressed={labMode === mode.id}
                onClick={() => setLabMode(mode.id as "compare" | "bad" | "good")}
                className={`min-h-[44px] px-3 text-[13px] font-bold cursor-pointer transition-colors ${
                  labMode === mode.id
                    ? "bg-ink-title text-paper"
                    : "bg-plate text-ink-title hover:bg-paper-alt"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Specimen 01 */}
          <article className="border-t-[1.5px] border-ink-title pt-4">
            <h3 className="text-[16px] font-bold text-ink-title mb-3">
              01 · 强调色失控 vs 单一主操作焦点（≤ 8%）
            </h3>
            <div
              className={`grid gap-4 ${
                labMode === "compare" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {labMode !== "good" && (
                <div className="border border-rule-mid border-t-[2.5px] border-t-accent bg-plate p-4 flex flex-col justify-between gap-3">
                  <div className="text-[13px] font-bold text-accent">
                    ✕ 拒绝 · 强调色铺满操作栏
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["导出", "筛选", "编辑", "新增"].map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-1 bg-accent text-paper text-[13px] font-bold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="text-[13px] text-ink-body">
                    四个高强调色块同等权重，面积超标且失去主次路径。
                  </p>
                </div>
              )}
              {labMode !== "bad" && (
                <div className="border border-rule-mid border-t-[2.5px] border-t-ink-title bg-plate p-4 flex flex-col justify-between gap-3">
                  <div className="text-[13px] font-bold text-ink-title">
                    ✓ 通过 · 仅唯一主动作给色块
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 border border-rule bg-paper text-ink-sub text-[13px]">
                      筛选
                    </span>
                    <span className="px-2.5 py-1 border border-rule bg-paper text-ink-sub text-[13px]">
                      导出
                    </span>
                    <span className="px-3 py-1 bg-accent text-paper text-[13px] font-bold">
                      新增记录
                    </span>
                  </div>
                  <p className="text-[13px] text-ink-body">
                    次操作退回中性描边，强调色锁定唯一主路径。
                  </p>
                </div>
              )}
            </div>
          </article>

          {/* Specimen 02 */}
          <article className="border-t-[1.5px] border-ink-title pt-4">
            <h3 className="text-[16px] font-bold text-ink-title mb-3">
              02 · 低对比浅灰正文 vs WCAG AA 实色墨阶
            </h3>
            <div
              className={`grid gap-4 ${
                labMode === "compare" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {labMode !== "good" && (
                <div className="border border-rule-mid border-t-[2.5px] border-t-accent bg-plate p-4 flex flex-col justify-between gap-3">
                  <div className="text-[13px] font-bold text-accent">
                    ✕ 拒绝 · 灰底浅灰字（2.1:1）
                  </div>
                  <div data-qa-ignore-contrast="true" className="bg-[#E6E1D5] p-3">
                    <div
                      className="text-[14px]"
                      style={{ color: "rgba(26,26,26,0.28)" }}
                    >
                      审批单状态 · 等待复核
                    </div>
                    <div
                      className="text-[13px] mt-1"
                      style={{ color: "rgba(26,26,26,0.22)" }}
                    >
                      提交于 2026-06-19 15:15
                    </div>
                  </div>
                  <p className="text-[13px] text-ink-body">
                    常见「高级灰」误区，在普通办公屏几乎不可读。
                  </p>
                </div>
              )}
              {labMode !== "bad" && (
                <div className="border border-rule-mid border-t-[2.5px] border-t-ink-title bg-plate p-4 flex flex-col justify-between gap-3">
                  <div className="text-[13px] font-bold text-ink-title">
                    ✓ 通过 · 实色墨阶（≥ 9.4:1）
                  </div>
                  <div className="bg-paper border border-rule-mid p-3">
                    <div className="text-[14px] font-bold text-ink-title">
                      审批单状态 · 等待复核
                    </div>
                    <div className="text-[13px] mt-1 text-ink-body tabular-nums">
                      提交于 2026-06-19 15:15
                    </div>
                  </div>
                  <p className="text-[13px] text-ink-body">
                    全量实色 Hex 阶梯，消除透明度随底色飘移问题。
                  </p>
                </div>
              )}
            </div>
          </article>

          {/* Specimen 03 */}
          <article className="border-t-[1.5px] border-ink-title pt-4">
            <h3 className="text-[16px] font-bold text-ink-title mb-3">
              03 · 字重圆角混用 vs 统一几何骨架（双字重）
            </h3>
            <div
              className={`grid gap-4 ${
                labMode === "compare" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {labMode !== "good" && (
                <div className="border border-rule-mid border-t-[2.5px] border-t-accent bg-plate p-4 flex flex-col justify-between gap-3">
                  <div className="text-[13px] font-bold text-accent">
                    ✕ 拒绝 · 半径与字重漂移
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    <span
                      className="px-2.5 py-1 border border-ink-muted text-[13px]"
                      style={{ borderRadius: "18px", fontWeight: 300 }}
                    >
                      胶囊卡
                    </span>
                    <span className="px-2.5 py-1 border border-ink-muted text-[13px] font-bold">
                      直角块
                    </span>
                    <span
                      className="px-2.5 py-1 border border-ink-muted text-[13px]"
                      style={{ borderRadius: "10px" }}
                    >
                      10px
                    </span>
                  </div>
                  <p className="text-[13px] text-ink-body">
                    界面的拼凑感往往源于圆角半径与字重未收敛。
                  </p>
                </div>
              )}
              {labMode !== "bad" && (
                <div className="border border-rule-mid border-t-[2.5px] border-t-ink-title bg-plate p-4 flex flex-col justify-between gap-3">
                  <div className="text-[13px] font-bold text-ink-title">
                    ✓ 通过 · 统一几何 + 双字重
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="px-2.5 py-1 border border-ink-title font-bold text-[13px] text-ink-title">
                      主容器
                    </span>
                    <span className="px-2.5 py-1 border border-rule bg-paper text-[13px] text-ink-body">
                      次级项
                    </span>
                  </div>
                  <p className="text-[13px] text-ink-body">
                    固定几何直角与 400/700 双字重，秩序天然稳定。
                  </p>
                </div>
              )}
            </div>
          </article>

          {/* Specimen 04 */}
          <article className="border-t-[1.5px] border-ink-title pt-4">
            <h3 className="text-[16px] font-bold text-ink-title mb-3">
              04 · 多层投影堆叠 vs 1px 细线秩序
            </h3>
            <div
              className={`grid gap-4 ${
                labMode === "compare" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {labMode !== "good" && (
                <div className="border border-rule-mid border-t-[2.5px] border-t-accent bg-plate p-4 flex flex-col justify-between gap-3">
                  <div className="text-[13px] font-bold text-accent">
                    ✕ 拒绝 · 卡片套娃投影
                  </div>
                  <div
                    className="p-2.5 bg-plate"
                    style={{ boxShadow: "0 6px 18px rgba(26,26,26,0.18)" }}
                  >
                    <div
                      className="px-2.5 py-1 bg-plate text-[13px]"
                      style={{ boxShadow: "0 4px 10px rgba(26,26,26,0.14)" }}
                    >
                      多层投影嵌套
                    </div>
                  </div>
                  <p className="text-[13px] text-ink-body">
                    在数据密集型后台里，多层投影会制造视觉脏污。
                  </p>
                </div>
              )}
              {labMode !== "bad" && (
                <div className="border border-rule-mid border-t-[2.5px] border-t-ink-title bg-plate p-4 flex flex-col justify-between gap-3">
                  <div className="text-[13px] font-bold text-ink-title">
                    ✓ 通过 · 细线与留白分层
                  </div>
                  <div className="p-2.5 bg-paper border-t-2 border-rule">
                    <div className="px-2.5 py-1 bg-plate border border-rule-mid text-[13px] text-ink-title">
                      清晰平面层级
                    </div>
                  </div>
                  <p className="text-[13px] text-ink-body">
                    投影仅留给模态遮罩，静态布局纯靠线条与留白。
                  </p>
                </div>
              )}
            </div>
          </article>
        </div>
      </section>

      {/* Chapter 4: 9 Checks Interactive Grid */}
      <section id="md-checklist" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
            验收九查清单（{checkedItems.length} / 9 项已在当前网站实时通过）
          </h2>
          <span className="text-[13px] text-ink-muted">
            点击可逐项复核或展开底部「规则自检」栏
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {NINE_CHECKS.map((item) => {
            const ok = checkedItems.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={ok}
                onClick={() => toggleCheck(item.id)}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  ok
                    ? "border-ink-title bg-plate"
                    : "border-rule bg-paper-alt/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-bold text-ink-title tabular-nums">
                    {item.id} · {item.name}
                  </span>
                  {ok ? (
                    <CheckSquare
                      size={18}
                      weight="fill"
                      className="text-accent shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      size={18}
                      weight="regular"
                      className="text-ink-muted shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="mt-1.5 text-[13px] text-ink-body">{item.note}</p>
              </button>
            );
          })}
        </div>
      </section>
    </CaseWorldLayout>
  );
}
