import { useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { AnnotatedPlate, type PinItem } from "../components/AnnotatedPlate";
import {
  CaseWorldLayout,
  type ChapterItem,
} from "../components/spatial/CaseWorldLayout";
import { DecisionCard } from "../components/DecisionCard";
import { Plate } from "../components/Plate";
import { getProjectBySlug } from "../data/projects";
import { CASE_WORLDS } from "../data/worlds";

const CHAPTERS: ChapterItem[] = [
  { id: "kkh-blockers", label: "四道落地死结" },
  { id: "kkh-research", label: "跨角色深访与五方案" },
  { id: "kkh-ia", label: "屏纸双轨与三条决策" },
  { id: "kkh-ui", label: "新旧看板图钉解剖" },
  { id: "kkh-guide", label: "可打印指南系统" },
  { id: "kkh-storyboard", label: "七帧分镜与复盘" },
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
  const project = getProjectBySlug("kkh");
  const [frameIdx, setFrameIdx] = useState(4);
  const currentFrame = STORYBOARD_FRAMES[frameIdx];

  return (
    <CaseWorldLayout
      project={project}
      world={CASE_WORLDS.kkh}
      heroId="kkh-hero"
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
      {/* Chapter 1 */}
      <section id="kkh-blockers" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
          四道落地死结：为何原有 BI 无人翻阅
        </h2>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="border-t-2 border-accent pt-3">
            <h3 className="text-[16px] font-bold text-ink-title">
              难点 01 · 仅 5 分钟晨会
            </h3>
            <p className="mt-1.5 text-[15px] text-ink-body">
              多维度 BI 根本来不及筛。<b>解法：</b>首屏强降维，只留 1 主 KPI + 基准 + 异动点。
            </p>
          </div>
          <div className="border-t border-ink-title pt-3">
            <h3 className="text-[16px] font-bold text-ink-title">
              难点 02 · 上下游媒介冲突
            </h3>
            <p className="mt-1.5 text-[15px] text-ink-body">
              管理层拒纸卡，病区只认纸。<b>解法：</b>改为线上钻取 + 一键出纸的双轨交棒。
            </p>
          </div>
          <div className="border-t border-ink-title pt-3">
            <h3 className="text-[16px] font-bold text-ink-title">
              难点 03 · 禁用患者个例
            </h3>
            <p className="mt-1.5 text-[15px] text-ink-body">
              受隐私红线限制难以溯源。<b>解法：</b>按聚合异动锁周期，再跳脱敏原话验证。
            </p>
          </div>
          <div className="border-t border-ink-title pt-3">
            <h3 className="text-[16px] font-bold text-ink-title">
              难点 04 · 基层术语断层
            </h3>
            <p className="mt-1.5 text-[15px] text-ink-body">
              读不懂指标也不知怎么讲。<b>解法：</b>内嵌翻译层与 30 秒开口话术。
            </p>
          </div>
        </div>

        <div className="mt-8">
          <Plate
            src="/images/kkh/meeting.jpg"
            alt="KKH 项目团队与院方讨论现场"
            caption="院内项目沟通现场（2026.05–08 真实机构实习协作）"
            cover
          />
        </div>
      </section>

      {/* Chapter 2 */}
      <section id="kkh-research" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
            突破单看板思维：用两场深访与 AI 发散收敛五方案
          </h2>
          <span className="text-[22px] font-bold text-ink-title tabular-nums">
            34m + 54m
          </span>
        </div>
        <p className="mt-3 text-[15px] text-ink-body prose-measure">
          拆解国际 PREMs/HCAHPS 标杆案例并结合两场深访，定位上下游诉求分叉；经院方评审迭代，结合院内约束让 AI 批量生成 20 个备选方案，再人工筛选优化收敛出 5 个互补轻工具（A5 为纸张尺寸，非迭代序列）。
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border-t border-ink-title pt-3">
            <div className="flex justify-between items-baseline text-[13px] text-ink-muted tabular-nums">
              <span className="font-bold text-ink-title text-[16px]">深访 01 · 管理层</span>
              <span>06/19 · 34 分钟</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-[14px] text-ink-body">
              <li><b>关注三项：</b>推荐分、驱动因子、出院信息。</li>
              <li><b>核心卡点：</b>难导航、多折线过载。</li>
              <li><b>明确否决：</b>拒绝零散的实体卡片。</li>
            </ul>
          </div>

          <div className="border-t-2 border-accent pt-3">
            <div className="flex justify-between items-baseline text-[13px] text-ink-title tabular-nums">
              <span className="font-bold text-ink-title text-[16px]">深访 02 · 护士长</span>
              <span className="font-bold text-accent">06/23 · 54 分钟</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-[14px] text-ink-body">
              <li><b className="text-accent">先扫后钻：</b>只先看整体趋势，有异常才往下钻取。</li>
              <li><b>反直觉发现：</b>正面表扬会被编成故事正向动员，并非只看投诉。</li>
              <li><b>最大断层：</b>缺翻译层，须把 KPI 转成「本诊所具体案例」。</li>
            </ul>
          </div>

          <div className="border-t border-ink-title pt-3">
            <div className="flex justify-between items-baseline text-[13px] text-ink-muted tabular-nums">
              <span className="font-bold text-ink-title text-[16px]">辅助问卷（6 题）</span>
              <span>n = 2</span>
            </div>
            <p className="mt-2.5 text-[14px] text-ink-body">
              面向一线投放 6 题简表辅助印证：<b>2/2 倾向静态速查报告</b>、<b>1/2 需交班话术辅助</b>（只记计数、不算百分比），进一步印证病区高频快扫诉求。
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-t-[1.5px] border-ink-title border-b border-rule-mid text-[13px] text-ink-sub">
                  <th className="py-2 pr-3">编号</th>
                  <th className="py-2 pr-3">方案名称与形态</th>
                  <th className="py-2 pr-3">对应的一线痛点与分工</th>
                  <th className="py-2 text-right">状态</th>
                </tr>
              </thead>
              <tbody>
                {PARALLEL_SOLUTIONS.map((row) => (
                  <tr
                    key={row.id}
                    className={`border-b border-rule-soft ${
                      row.highlight ? "bg-paper-alt font-bold text-ink-title" : ""
                    }`}
                  >
                    <td
                      className={`py-2.5 pr-3 tabular-nums ${
                        row.highlight ? "pl-2 text-accent font-bold" : ""
                      }`}
                    >
                      {row.id}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-ink-title">{row.name}</div>
                      <div className="text-[13px] text-ink-muted font-normal">
                        {row.form}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 font-normal text-ink-body">
                      {row.pain}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 text-[13px] font-bold border ${
                          row.highlight
                            ? "bg-accent border-accent text-paper"
                            : row.status === "设计完成"
                            ? "bg-ink-title border-ink-title text-paper"
                            : "border-rule text-ink-sub"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[13px] text-ink-muted">
              筛选与优先级：从 20 案中淘汰高门槛的游戏化与纯视频，优先将高频、零系统改造成本的 02 与 04 推至设计完成作为 MVP。
            </p>
          </div>

          <div className="lg:col-span-4">
            <Plate
              src="/images/kkh/a5-huddle-card-spec.png"
              alt="方案 02 双面 A5 晨会速查卡原稿正反面排版"
              caption="方案 02 · A5 晨会卡原稿正反面（含原型示意数据：正面单趋势与警戒项，背面 30 秒话术与患者原声）"
              flush
            />
          </div>
        </div>
      </section>

      {/* Chapter 3 */}
      <section id="kkh-ia" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
          用「读数 → 归因 → 行动 → 复盘」一条动线，替代图表墙
        </h2>
        <div className="mt-6">
          <Plate
            src="/images/kkh/fig-ia-flow.svg"
            alt="KKH 屏纸双轨交互流程图：线上读数归因与线下晨会行动闭环"
            caption="屏纸双轨交互架构：管理层与护士长在线上 10 秒扫数、异动下钻原话，到第 3 步一键交棒纸面进入 5 分钟病区晨会，30 天后回看同一指标闭环验证。"
          />
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <DecisionCard
            num="01"
            title="破局媒介死结：屏纸双轨"
            problem="管理层明拒零散实体卡；病区晨会却无屏幕，只认打印纸。"
            trap="试图说服一方妥协，强做纯线上看板。"
            solution="按场景分工：线上承接筛选钻取，末端一键导出 A5 晨会卡与单页清单。"
            tradeoff="屏幕结构须兼顾打印版面，主动克制全量字段平铺。"
          />
          <DecisionCard
            num="02"
            title="破局信息过载：首屏降维"
            problem="原看板并列十余维度与多折线，5 分钟内根本抓不出异动。"
            trap="以为同屏指标越全，决策依据越充分。"
            solution="匹配「先扫后钻」：首屏压成 1 主 KPI + 基准仪表 + 单条趋势 + 样本卡。"
            tradeoff="细分维度折叠进筛选与次级页，需配套指南说明入口。"
          />
          <DecisionCard
            num="03"
            title="破局统计误判：防误读护栏"
            problem="相关性排行易被一线误当成临床因果，盲目照第一名乱改。"
            trap="直接输出自动 Top1 建议，跳过人工核验。"
            solution="在质性表底部强制固定护栏卡：要求先读原话、本地验证再立项。"
            tradeoff="多一步人工核验，主动放弃「一键生成方案」的捷径。"
          />
        </div>
      </section>

      {/* Chapter 4 */}
      <section id="kkh-ui" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
          改版前后对比与交付界面：从多图过载到单一焦点
        </h2>
        <p className="mt-2 text-[14px] text-ink-muted">
          点击图版中的编号锚点或下方图例，逐项核对首屏交互决策；点击右上角「放大」可全屏查看脱敏原型细节。
        </p>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 flex flex-col gap-6">
            <Plate
              src="/images/kkh/kkh-before-bi-desensitized.png"
              alt="改版前原院方 BI 看板（已强脱敏模糊处理）"
              caption="改版前（已强脱敏）：大图标占位、多折线密铺、无视觉主次，一线难以在 5 分钟内抓出本周焦点。"
            />
            <div className="border-t-2 border-accent pt-3 text-[14px] space-y-1.5 text-ink-body">
              <div className="font-bold text-ink-title">如何破解旧看板三难题</div>
              <p><b>去噪音：</b>砍掉大图标与多色杂条。</p>
              <p><b className="text-accent">立焦点：</b>单深蓝主 KPI + 基准表。</p>
              <p><b>补断链：</b>异动点接原话与打印单。</p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <AnnotatedPlate
              src="/images/kkh/03-px-dashboard-focus.jpg"
              alt="KKH 患者体验量化洞察视图"
              aspectRatio="1440 / 900"
              pins={QUANT_PINS}
              caption="改版后 · 量化洞察首屏交互解剖（聚焦截取核心看板区 · 脱敏原型界面）"
            />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <Plate
              src="/images/kkh/01-prems-site.png"
              alt="KKH PREMs 工具站首页框架"
              caption="工具站入口页：左侧固定导航，主区直呈 Read → Understand → Act 三步动线，支持 56MB PDF 按需加载与失败重试。"
            />
          </div>
          <div className="lg:col-span-7">
            <AnnotatedPlate
              src="/images/kkh/04-website-framework-focus.png"
              alt="KKH 质性反馈原话分析视图"
              aspectRatio="1440 / 630"
              pins={QUAL_PINS}
              caption="质性原话视图：按重要度与 30 天变化排序；节点 5 为防误读护栏提示「相关性非因果」。"
            />
          </div>
        </div>
      </section>

      {/* Chapter 5 */}
      <section id="kkh-guide" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
          破解「线上看得到、晨会带不走」：四人团队共创可打印指南
        </h2>
        <p className="mt-2 text-[15px] text-ink-body">
          围绕同一交互逻辑，四人团队共同完成 8 页 Resource Guide 与 4 步可打印行动清单；线上工具站与交互架构由本人主导设计与搭建。
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <Plate
            src="/images/kkh/rg3-priority.jpg"
            alt="Resource Guide 第 3 页优先级判定规则"
            caption="指南第 3 页 · 优先级判定（四人团队共创）：将「影响力 × 相对表现」映射为维持优势与最高改进项，限定每次晨会仅选 1–2 个焦点。"
          />
          <Plate
            src="/images/kkh/rg7-checklist.jpg"
            alt="Resource Guide 第 7 页四步管理闭环清单"
            caption="指南第 7 页 · 晨会闭环清单（四人团队共创）：将四步闭环收口为 5 条执行项（选 1 题 → 论证据 → 定 1 动 → 指 1 人 → 30 天复核）。"
          />
        </div>
      </section>

      {/* Chapter 6: Interactive 7-frame Storyboard Viewer */}
      <section id="kkh-storyboard" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
          七帧场景分镜与诚实复盘：屏幕在何时退场，纸面在何时接手
        </h2>

        <div className="mt-6 border-t-[1.5px] border-ink-title pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <Plate
                src={currentFrame.src}
                alt={`分镜 ${currentFrame.num} ${currentFrame.title}`}
                flush
                gallery={STORYBOARD_FRAMES.map((f) => ({
                  src: f.src,
                  alt: `分镜 ${f.num} ${f.title}`,
                  caption: `${f.num} · ${f.title}：${f.desc}`,
                }))}
              />
            </div>

            <div className="lg:col-span-4 flex flex-col justify-between gap-4 border-t border-rule pt-3">
              <div>
                <div className="flex items-center justify-between text-[13px] font-bold tabular-nums">
                  <span className={currentFrame.pivot ? "text-accent" : "text-ink-muted"}>
                    分镜 {currentFrame.num} / 07
                  </span>
                  {currentFrame.pivot && (
                    <span className="text-accent">架构核心枢纽</span>
                  )}
                </div>
                <h3 className="mt-2 text-[19px] font-bold text-ink-title">
                  {currentFrame.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.62] text-ink-body">
                  {currentFrame.desc}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setFrameIdx((i) => (i - 1 + STORYBOARD_FRAMES.length) % STORYBOARD_FRAMES.length)
                  }
                  aria-label="上一帧分镜"
                  className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 border border-rule font-bold text-[14px] text-ink-title hover:border-ink-title cursor-pointer"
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
                  className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 border border-ink-title bg-ink-title text-paper font-bold text-[14px] hover:bg-accent hover:border-accent cursor-pointer"
                >
                  <span>下一帧</span>
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* 7-frame selector strip */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {STORYBOARD_FRAMES.map((frame, i) => {
              const active = i === frameIdx;
              return (
                <button
                  key={frame.num}
                  type="button"
                  onClick={() => setFrameIdx(i)}
                  aria-pressed={active}
                  className={`text-left border p-1.5 transition-colors cursor-pointer ${
                    active
                      ? "border-accent border-2 bg-plate"
                      : frame.pivot
                      ? "border-accent/60 bg-paper-alt hover:border-accent"
                      : "border-rule bg-plate hover:border-ink-title"
                  }`}
                >
                  <img
                    src={frame.src}
                    alt=""
                    loading="lazy"
                    className="w-full h-auto aspect-video object-cover block"
                  />
                  <div className="mt-1.5 text-[13px] leading-snug">
                    <span
                      className={`font-bold tabular-nums mr-1 ${
                        active || frame.pivot ? "text-accent" : "text-ink-muted"
                      }`}
                    >
                      {frame.num}
                    </span>
                    <span className="font-bold text-ink-title line-clamp-1">
                      {frame.title.split("：")[0]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-rule pt-6">
          <div>
            <h3 className="text-[14px] font-bold text-ink-title">交付进展</h3>
            <p className="mt-1.5 text-[14px] text-ink-body">
              2026.08 完成方案与工具包交付，进入院方内部对接流程，供项目团队持续推进落地（非临床部署）。
            </p>
          </div>
          <div>
            <h3 className="text-[14px] font-bold text-ink-title">方法沉淀</h3>
            <p className="mt-1.5 text-[14px] text-ink-body">
              以管理层与护士长两场深度访谈（88 分钟）与多轮走查为锚点，跑通「线上降维 + 纸面晨会」跨媒介闭环。
            </p>
          </div>
          <div>
            <h3 className="text-[14px] font-bold text-ink-title">度量指标与演进</h3>
            <p className="mt-1.5 text-[14px] text-ink-body">
              锚定调研痛点定义 3 项验收指标：找焦点耗时（≤5 分钟）、A5 卡周使用率、异动下钻原话率；接入真实数据时前置补齐业务数据四态。
            </p>
          </div>
        </div>
      </section>
    </CaseWorldLayout>
  );
}
