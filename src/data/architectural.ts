export type SculpturePreset =
  | "cantilever-slab"
  | "optical-cube"
  | "stepped-vernier"
  | "orbital-drum"
  | "travertine-arch";

export type ChamberMotif =
  | "diagonal-beams"
  | "trace-nodes"
  | "vernier-ticks"
  | "stream-lines"
  | "sun-motes";

export interface ChamberTheme {
  bg: string;
  bgRadial: string;
  accent: string;
  ink: string;
  muted: string;
}

export interface ChamberSpecRow {
  label: string;
  value: string;
}

export interface ChamberWork {
  num: string;
  slug: string;
  routePath: string;
  catalogLabel: string;
  displayTitle: string;
  cnTitle: string;
  poeticLead: string;
  metricPill: string;
  specs: ChamberSpecRow[];
  microLedger: ChamberSpecRow[];
  filmSrc: string;
  filmPoster: string;
  coverImage: string;
  coverAlt: string;
  liveUrl?: string;
  repoUrl?: string;
  theme: ChamberTheme;
  motif: ChamberMotif;
  sculpture: SculpturePreset;
}

export interface MethodStage {
  index: number;
  num: string;
  code: string;
  label: string;
  title: string;
  cnTitle: string;
  summary: string;
  detail: string;
  metric: string;
}

export const ARCH_MEDIA = {
  heroVideo: "/media/arch/hero-sanctuary-scroll.mp4",
  heroPoster: "/media/arch/hero-sanctuary-poster.webp",
  heroNearPortal: "/media/arch/hero-near-portal.webp",
  heroFrameCount: 84,
  heroFrames: Array.from(
    { length: 84 },
    (_, i) => `/media/arch/hero-frames/f${String(i + 1).padStart(3, "0")}.webp`
  ),
  craftVideo: "/media/arch/craft-caustics.mp4",
  craftPoster: "/media/arch/craft-caustics-poster.webp",
} as const;

export const CHAMBER_WORKS: ChamberWork[] = [
  {
    num: "01",
    slug: "kkh",
    routePath: "/work/kkh",
    catalogLabel: "01 / CLINICAL WORKFLOW",
    displayTitle: "CLINICAL CLARITY",
    cnTitle: "KKH PREMs 患者体验看板与工具包",
    poeticLead:
      "在新加坡 KK 妇幼医院真实实习中，通过两场深访（34m + 54m）定位管理层与病区一线媒介冲突，将多维 BI 报表重构为 5 分钟晨会「屏 + 纸」双轨交棒动线。",
    metricPill: "3 个月 · 5 并行方案",
    specs: [
      {
        label: "SCOPE",
        value: "KK 妇幼医院（KKH）3 个月实习 · 四人团队共创指南，本人主导方案与工具站",
      },
      {
        label: "METHOD",
        value: "两场院内深访（34m + 54m）· 辅助问卷（n=2）· AI 20→5 并行方案筛选",
      },
      {
        label: "OUTCOME",
        value: "交付脱敏工具站、A5 晨会卡原稿与 7 帧分镜至院方内部对接流程（非临床部署）",
      },
    ],
    microLedger: [
      { label: "PERIOD", value: "2026.05 – 08" },
      { label: "MODEL", value: "屏纸双轨交棒" },
      { label: "BOUNDARY", value: "非临床部署" },
    ],
    filmSrc: "/media/arch/work-01-kkh.mp4",
    filmPoster: "/media/arch/work-01-kkh-poster.webp",
    coverImage: "/images/kkh/03-px-dashboard-focus.jpg",
    coverAlt: "KKH 患者体验量化洞察首屏脱敏原型",
    liveUrl: "https://ymataz.github.io/kkh-prems-toolkit/",
    theme: {
      bg: "#1C100D",
      bgRadial:
        "radial-gradient(circle at 30% 35%, rgba(192,122,88,0.18), rgba(28,16,13,0) 68%)",
      accent: "#D88A66",
      ink: "#F2EEE8",
      muted: "#B8AEA4",
    },
    motif: "diagonal-beams",
    sculpture: "cantilever-slab",
  },
  {
    num: "02",
    slug: "eodd",
    routePath: "/work/eodd",
    catalogLabel: "02 / EXPLAINABLE AI",
    displayTitle: "TRACEABLE TRUST",
    cnTitle: "EODD 可解释多智能体决策界面",
    poeticLead:
      "针对高风险追责场景「黑盒不敢信、全展平又太累」悖论，用七步法与四字段可跳读轨迹拆解长推理链，在显著提升审计质量的同时避免认知负荷过载。",
    metricPill: "N=16 · d=1.81 / p=.37",
    specs: [
      {
        label: "SCOPE",
        value: "高风险 AI 人智协同团队研究 · 专注三轮实证设计、统计检验与 6 幅核心图表",
      },
      {
        label: "METHOD",
        value: "Phase 1（N=5）→ Phase 2（N=100）→ Phase 3 组内对照（N=16，240 次评估）",
      },
      {
        label: "OUTCOME",
        value: "轨迹质量显著提升（d=1.81, p<.001），心理负荷无显著增加（p=.37）；审稿中",
      },
    ],
    microLedger: [
      { label: "EFFECT", value: "d = 1.81" },
      { label: "NASA-TLX", value: "p = .37" },
      { label: "STATUS", value: "DSJ 审稿中" },
    ],
    filmSrc: "/media/arch/work-02-eodd.mp4",
    filmPoster: "/media/arch/work-02-eodd-poster.webp",
    coverImage: "/images/eodd/eodd-blackbox-open-focus.png",
    coverAlt: "EODD 个人重制交互阅读站：打开黑盒露出四角色卡片",
    liveUrl: "https://eodd.studio",
    repoUrl: "https://github.com/YMaTaZ/EODD",
    theme: {
      bg: "#0B0F19",
      bgRadial:
        "radial-gradient(circle at 32% 38%, rgba(216,138,102,0.16), rgba(11,15,25,0) 68%)",
      accent: "#D88A66",
      ink: "#F2EEE8",
      muted: "#A8B0BE",
    },
    motif: "trace-nodes",
    sculpture: "optical-cube",
  },
  {
    num: "03",
    slug: "minimal-design",
    routePath: "/work/minimal-design",
    catalogLabel: "03 / DESIGN SYSTEM",
    displayTitle: "QUANTIFIED GATES",
    cnTitle: "minimal-design 前端与 UI 设计规则库",
    poeticLead:
      "把主观 UI 评审写成机器可拒绝的硬阈值：七步流水线、四道可否决门禁与 166 色实测对比度库，既对齐研设口径，也约束 AI 生成前端产出。",
    metricPill: "1.9 万字 · 166 色",
    specs: [
      {
        label: "SCOPE",
        value: "独立开源人机共用前端与 UI 规则库（v0.3.0 · 18,974 字符 · 18 次提交）",
      },
      {
        label: "METHOD",
        value: "大纲单目标、动效、空间与强调色 ≤ 8% 四道硬门禁 + 对比度自动核验",
      },
      {
        label: "OUTCOME",
        value: "GitHub 公开可运行，直接落地于 KKH 工具站与个人前端工程工作流（≥4.74:1 AA）",
      },
    ],
    microLedger: [
      { label: "SPEC", value: "18,974 字符" },
      { label: "PALETTE", value: "166 色实测" },
      { label: "GATES", value: "4 道硬门禁" },
    ],
    filmSrc: "/media/arch/work-03-md.mp4",
    filmPoster: "/media/arch/work-03-md-poster.webp",
    coverImage: "/images/minimal-design/md-rules-specimen.png",
    coverAlt: "minimal-design 规则库：七步四门禁流水线、硬阈值与 166 色实测面板",
    repoUrl: "https://github.com/YMaTaZ/frontend-assets",
    theme: {
      bg: "#141210",
      bgRadial:
        "radial-gradient(circle at 34% 34%, rgba(192,122,88,0.18), rgba(20,18,16,0) 68%)",
      accent: "#D88A66",
      ink: "#F2EEE8",
      muted: "#B0A89E",
    },
    motif: "vernier-ticks",
    sculpture: "stepped-vernier",
  },
  {
    num: "04",
    slug: "cyber-newspaper",
    routePath: "/work/cyber-newspaper",
    catalogLabel: "04 / STREAMING SYSTEMS",
    displayTitle: "RESILIENT WIRE",
    cnTitle: "AI 开源日报（cyber-newspaper）",
    poeticLead:
      "在 3 天 13 次 Git 提交中以 5 次攻坚异常态交互：用流式分段破除 30 秒 RPC 超时、显性抢救截断段落并直报上游断连，多主题对比度全过 AA。",
    metricPill: "13 提交 · ≥4.74:1 AA",
    specs: [
      {
        label: "SCOPE",
        value: "MIT 协议开源项目 · 约 8,900 行 / 24 文件 · 端到端交互与零依赖工程主导",
      },
      {
        label: "METHOD",
        value: "流式容错状态机 + 截断段落抢救 + 3 套宿主皮肤 WCAG AA 动态对比度重算",
      },
      {
        label: "OUTCOME",
        value: "支持 HTML / MD / .docx / PDF 四态导出，3 主题 × 42 项实测 ≥ 4.74:1 AA",
      },
    ],
    microLedger: [
      { label: "COMMITS", value: "13（5 次排障）" },
      { label: "EXPORTS", value: "4 种零依赖" },
      { label: "WCAG", value: "≥ 4.74:1 AA" },
    ],
    filmSrc: "/media/arch/work-04-digest.mp4",
    filmPoster: "/media/arch/work-04-digest-poster.webp",
    coverImage: "/images/digest/digest-issue-20261009-print.jpg",
    coverAlt: "AI 开源日报 2026-10-09 真实成稿版面",
    repoUrl: "https://github.com/YMaTaZ/cyber-newspaper",
    theme: {
      bg: "#0B1312",
      bgRadial:
        "radial-gradient(circle at 34% 36%, rgba(192,122,88,0.17), rgba(11,19,18,0) 68%)",
      accent: "#D88A66",
      ink: "#F2EEE8",
      muted: "#A3B3B0",
    },
    motif: "stream-lines",
    sculpture: "orbital-drum",
  },
  {
    num: "05",
    slug: "pet-bench",
    routePath: "/work/pet-bench",
    catalogLabel: "05 / FIELD TRANSLATION",
    displayTitle: "SHARED SHELTER",
    cnTitle: "人宠共享公共座椅",
    poeticLead:
      "推翻「给宠物独立加座」初始主观误判，以 10 人三段递进访谈与宠物店田野约束核实，把模糊态度偏好结构化转译为五个实体功能构件。",
    metricPill: "10 人访谈 · 5 构件",
    specs: [
      {
        label: "SCOPE",
        value: "SUTD 社会科学课 1 周城市设施概念提案（独立调研、手绘终稿与构件转译）",
      },
      {
        label: "METHOD",
        value: "现状 / 想象 / 量纲三段递进提问（N=10）+ 宠物店田野核实 + 4 轮形态推演",
      },
      {
        label: "OUTCOME",
        value: "沉淀手绘终稿线稿、五功能构件与 AI 概念渲染（概念提案，无实物打样）",
      },
    ],
    microLedger: [
      { label: "SAMPLE", value: "10 位遛宠者" },
      { label: "ROUNDS", value: "4 轮演进" },
      { label: "BOUNDARY", value: "课程概念提案" },
    ],
    filmSrc: "/media/arch/work-05-chair.mp4",
    filmPoster: "/media/arch/work-05-chair-poster.webp",
    coverImage: "/images/chair/chair_final.jpg",
    coverAlt: "人宠共享公共座椅概念交付效果图（基于手绘终稿 AI 生成）",
    theme: {
      bg: "#17130E",
      bgRadial:
        "radial-gradient(circle at 32% 36%, rgba(216,138,102,0.18), rgba(23,19,14,0) 68%)",
      accent: "#D88A66",
      ink: "#F2EEE8",
      muted: "#B6AC9F",
    },
    motif: "sun-motes",
    sculpture: "travertine-arch",
  },
];

export const METHOD_STAGES: MethodStage[] = [
  {
    index: 0,
    num: "01",
    code: "01 DEFINE",
    label: "问题界定与角色收敛",
    title: "01 DEFINE",
    cnTitle: "问题界定 · 先定决策权，再排界面",
    summary: "拆解多角色真实诉求与场景约束，先消除伪需求与错位媒介。",
    detail:
      "无论是 KKH 病区晨会的无屏纸面约束，还是 EODD 强追责场景下的局部复核诉求，第一步永远是界定「谁来做决定、在几分钟内看什么」。",
    metric: "2 场院内深访 · N=10 田野",
  },
  {
    index: 1,
    num: "02",
    code: "02 CONVERGE",
    label: "AI 广度发散与硬门禁收敛",
    title: "02 CONVERGE",
    cnTitle: "发散收敛 · 规则门禁管住原型产出",
    summary: "先广度发散（20→5），再用可量化 UI 门禁与异常态状态机收口。",
    detail:
      "借助 AI 快速探索多形态可能，再以 minimal-design 四道硬门禁、≤8% 强调色面积与流式故障兜底约束落地，防止原型滑向装饰样板。",
    metric: "AI 20→5 筛案 · 4 道硬门禁",
  },
  {
    index: 2,
    num: "03",
    code: "03 VERIFY",
    label: "受控实证与无头验收",
    title: "03 VERIFY",
    cnTitle: "实证验收 · 统计检验与自动化质检",
    summary: "用组内对照实验统计与无头浏览器像素/对比度审计做最后把关。",
    detail:
      "通过 N=16 组内对照（d=1.81, p=.37）证实信息分层既提质又不增负，并在工程侧跑通 ≥4.74:1 AA 对比度与多视口零溢出校验。",
    metric: "d=1.81 / p=.37 · ≥4.74:1 AA",
  },
];

export function getChamberBySlug(slug: string): ChamberWork {
  return CHAMBER_WORKS.find((w) => w.slug === slug) ?? CHAMBER_WORKS[0];
}
