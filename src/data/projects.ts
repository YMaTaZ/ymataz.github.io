export interface ProjectMeta {
  num: string;
  slug: string;
  path: string;
  title: string;
  shortTitle: string;
  category: string;
  stage: string;
  period: string;
  role: string;
  summary: string;
  outcome: string;
  deliverables: string;
  contribution: string;
  coverImage: string;
  coverAlt: string;
  darkStage?: boolean;
  liveUrl?: string;
  repoUrl?: string;
  featuredLabel?: string;
}

export const PROJECTS: ProjectMeta[] = [
  {
    num: "01",
    slug: "kkh",
    path: "/work/kkh",
    title: "KKH PREMs 患者体验看板与工具包",
    shortTitle: "KKH PREMs 看板",
    category: "真实医院实习 · 复杂信息架构",
    stage: "已交付",
    period: "2026.05.21 – 08.20",
    role: "方案主导 · 交互与工具站独立交付",
    summary:
      "破解「BI 太重读不动、上下游媒介打架」难题，通过两场深访与 AI 20→5 方案收敛，重构为 5 分钟晨会「屏 + 纸」双轨动线。",
    outcome: "交付至院方内部对接流程（非临床部署）",
    deliverables: "在线脱敏工具站、5 个并行方案、A5 原稿、7 帧分镜、2 场深访",
    contribution: "多角色约束收敛、AI 20→5 方案筛选、屏纸双轨交互与工具站原型交付",
    coverImage: "/images/kkh/03-px-dashboard-focus.jpg",
    coverAlt: "KKH 患者体验量化洞察首屏脱敏原型",
    liveUrl: "https://ymataz.github.io/kkh-prems-toolkit/",
    featuredLabel: "主力案例",
  },
  {
    num: "02",
    slug: "eodd",
    path: "/work/eodd",
    title: "EODD 可解释多智能体决策界面",
    shortTitle: "EODD 决策界面",
    category: "高风险 AI 交互 · 实证研究",
    stage: "审稿中",
    period: "2025.09 – 2026.08",
    role: "团队研究 · 实证链路 + 图表 + 界面方向",
    summary:
      "破解「黑盒不敢信、全展平又太累」悖论，用七步法与「四字段可跳读轨迹」打通高追责场景下的人工复核，心理负荷 p=.37 无显著增负。",
    outcome: "团队合作论文投稿 Design Science Journal 审稿中",
    deliverables: "团队线上站 eodd.studio、24 页手稿、6 图、N=5/100/16 实证",
    contribution: "高风险 AI 可解释交互架构、三轮受控实证设计与统计检验（d=1.81 / p=.37）",
    coverImage: "/images/eodd/eodd-blackbox-open-focus.png",
    coverAlt: "EODD 个人重制交互阅读站：打开黑盒露出四角色卡片",
    darkStage: true,
    liveUrl: "https://eodd.studio",
    repoUrl: "https://github.com/YMaTaZ/EODD",
  },
  {
    num: "03",
    slug: "minimal-design",
    path: "/work/minimal-design",
    title: "minimal-design 前端与 UI 设计规则库",
    shortTitle: "minimal-design",
    category: "开源设计规范 · UI 量化判据",
    stage: "已公开",
    period: "2026 · v0.3.0",
    role: "独立撰写与系统验证",
    summary:
      "破解「审美凭感觉、AI 出页失控」困境，用 7 步流水线、4 道硬门禁与 166 色实测阈值约束人机产出，直接驱动 KKH 工具站与个人前端工程工作流（实测对比度 ≥ 4.74:1 AA）。",
    outcome: "GitHub 公开可运行 · KKH 工具站与个人前端工程工作流（实测对比度 ≥ 4.74:1 AA）",
    deliverables: "GitHub 公开仓库、1.9 万字规则、166 色实测库、18 次提交",
    contribution: "把主观审美写成 4 道可拒硬门禁，用于对齐研发与约束 AI 生成前端界面",
    coverImage: "/images/minimal-design/md-rules-specimen.png",
    coverAlt: "minimal-design 规则库：七步四门禁流水线、硬阈值与 166 色实测面板",
    repoUrl: "https://github.com/YMaTaZ/frontend-assets",
  },
  {
    num: "04",
    slug: "cyber-newspaper",
    path: "/work/cyber-newspaper",
    title: "AI 开源日报（cyber-newspaper）",
    shortTitle: "AI 开源日报",
    category: "开源工程 · 流式异常态交互",
    stage: "已公开",
    period: "2026.10.15 – 10.17",
    role: "MIT 开源 · 独立主导端到端设计与落地",
    summary:
      "破解「30 秒 RPC 超时、上游频挂、换肤对比度崩塌」难题，在 13 次提交中 5 次攻坚异常态，打造流式分段生成与显性截断抢救管线。",
    outcome: "约 8,900 行 · 24 文件 · 3 套主题 × 42 项过 WCAG AA（≥4.74:1）",
    deliverables: "MIT 开源仓库、13 次提交史、真实日报成稿、4.74:1 对比度实测",
    contribution: "AI 生成管线的异常态交互（超时 / 截断 / 换肤）与零依赖工程落地",
    coverImage: "/images/digest/digest-issue-20261009-print.jpg",
    coverAlt: "AI 开源日报 2026-10-09 真实成稿版面",
    repoUrl: "https://github.com/YMaTaZ/cyber-newspaper",
  },
  {
    num: "05",
    slug: "pet-bench",
    path: "/work/pet-bench",
    title: "人宠共享公共座椅",
    shortTitle: "人宠公共座椅",
    category: "支持性案例 · 用户研究与转译",
    stage: "概念提案",
    period: "2025.09 – 12（1 周课题）",
    role: "独立调研、手绘终稿与构件转译",
    summary:
      "推翻「盲目给宠物加座」初始误判，以 10 人三段递进访谈与宠物店田野核实，把模糊态度偏好转译为五个实体功能构件。",
    outcome: "4 轮形态演进 · 本人手绘终稿线稿 · AI 概念渲染",
    deliverables: "10 人访谈、4 轮形态演进、手绘终稿线稿、AI 概念渲染",
    contribution: "推翻初始预设，将模糊用户偏好结构化转译为五个实体功能构件",
    coverImage: "/images/chair/chair_final.jpg",
    coverAlt: "人宠共享公共座椅概念交付效果图（基于手绘终稿 AI 生成）",
  },
];

export function getProjectBySlug(slug: string): ProjectMeta {
  return PROJECTS.find((p) => p.slug === slug) ?? PROJECTS[0];
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectMeta;
  next: ProjectMeta;
} {
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  const safeIdx = index === -1 ? 0 : index;
  const prev = PROJECTS[(safeIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(safeIdx + 1) % PROJECTS.length];
  return { prev, next };
}
