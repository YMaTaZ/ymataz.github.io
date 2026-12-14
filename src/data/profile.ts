export interface CapabilityItem {
  code: string;
  tag?: string;
  title: string;
  desc: string;
}

export interface ProofMetric {
  value: string;
  unit?: string;
  label: string;
  detail: string;
}

export interface DownloadAsset {
  id: string;
  title: string;
  subtitle: string;
  pages: string;
  size: string;
  href: string;
  filename: string;
}

export interface ExternalLinkItem {
  label: string;
  url: string;
  note: string;
  kind: "live" | "repo";
}

export const PROFILE = {
  name: "袁烨",
  nameEn: "YUAN YE",
  year: "2026",
  yearShort: "26",
  role: "交互设计师",
  subRole: "兼顾 UI 量化规范与 AI 协同原型",
  education: "新加坡科技设计大学（SUTD）人本设计硕士",
  graduation: "2026.08",
  cities: "杭 / 沪 / 宁波随时到岗",
  languageNote: "具备全英文项目交付与跨文化协作经验",
  email: "Yachin.HCD@outlook.com",
  github: "https://github.com/YMaTaZ",
  githubHandle: "github.com/YMaTaZ",
  headline: "把复杂业务与多角色约束，收敛成一条可执行的界面动线。",
  subHeadline:
    "主投交互设计师（信息架构 · 复杂流程 · 异常与状态定义），延伸覆盖 UI 量化规范与 AI 协同前端原型。",
  thesis: "先定谁来做决定，再定屏幕上放什么。",
  bio: "袁烨，SUTD 人本设计硕士（2026.08 毕业）。主投交互设计，兼顾 UI 量化规范与 AI 协同原型。擅长在多角色、多指标的复杂业务中收敛信息架构，把不可读的数据与流程转译为清晰的操作路径。",
  aiLoop: "广度发散（20→5）→ 规则约束出原型 → 无头脚本验收",
  workflowTools: "AI 驱动 HTML 原型 · Figma 辅助 · Python 统计",
};

export const CAPABILITIES: CapabilityItem[] = [
  {
    code: "01",
    title: "用户研究与问题界定",
    desc: "深度访谈、民族志观察、组内对照实验设计与统计检验。",
  },
  {
    code: "02",
    tag: "主力",
    title: "信息架构与交互动线",
    desc: "多角色诉求收敛、复杂流程拆解、屏纸协同、异常与容错态定义。",
  },
  {
    code: "03",
    tag: "兼顾",
    title: "UI 界面层级与规范",
    desc: "色彩面积控制、对比度量化验收、严格网格与双字重。",
  },
  {
    code: "04",
    title: "AI 协同原型与前端交付",
    desc: "AI 广度发散、规则约束生成 HTML 原型，无头浏览器自动验排版与对比度。",
  },
];

export const PROOF_METRICS: ProofMetric[] = [
  {
    value: "3 个月",
    unit: "5 方案",
    label: "真实医疗机构实习",
    detail:
      "KK 妇幼医院真实实习，主导交互方案并借助 AI 搭建脱敏可交互工具站与原型。",
  },
  {
    value: "N=16",
    unit: "d=1.81",
    label: "受控实验统计检验",
    detail:
      "EODD 组内对照实验，轨迹质量显著提升（p<.001），心理负担无显著增加（p=.37）。",
  },
  {
    value: "1.9 万字",
    unit: "166 色",
    label: "工程化 UI 规则库",
    detail:
      "minimal-design 开源 UI 规则库（18 次提交），把主观审美写成可拒绝的阈值。",
  },
];

export const DOWNLOAD_ASSETS: DownloadAsset[] = [
  {
    id: "portfolio-pdf",
    title: "袁烨 · 交互设计作品集 2026（PDF 版）",
    subtitle: "16 页完整版式，含 5 项案例全貌、设计决策与原图细节（含完整投递联系方式）",
    pages: "16 页 · 1440×900",
    size: "4.71 MB",
    href: "/downloads/袁烨-交互设计作品集-2026.pdf",
    filename: "袁烨-交互设计作品集-2026.pdf",
  },
  {
    id: "uxr-pdf",
    title: "袁烨 · 用户研究与实证评估报告 2026（PDF 版）",
    subtitle: "10 页专项实证报告，深度还原 KKH 跨角色深访编码与 EODD 组内对照统计分析",
    pages: "10 页 · 1440×900",
    size: "1.58 MB",
    href: "/downloads/袁烨-用户研究报告-2026.pdf",
    filename: "袁烨-用户研究报告-2026.pdf",
  },
];

export const EXTERNAL_LINKS: ExternalLinkItem[] = [
  {
    label: "ymataz.github.io/kkh-prems-toolkit/",
    url: "https://ymataz.github.io/kkh-prems-toolkit/",
    note: "KKH 脱敏可交互工具站（个人交付）",
    kind: "live",
  },
  {
    label: "eodd.studio",
    url: "https://eodd.studio",
    note: "EODD 团队线上站",
    kind: "live",
  },
  {
    label: "github.com/YMaTaZ/frontend-assets",
    url: "https://github.com/YMaTaZ/frontend-assets",
    note: "minimal-design 规则库",
    kind: "repo",
  },
  {
    label: "github.com/YMaTaZ/cyber-newspaper",
    url: "https://github.com/YMaTaZ/cyber-newspaper",
    note: "AI 开源日报（MIT）",
    kind: "repo",
  },
  {
    label: "github.com/YMaTaZ/EODD",
    url: "https://github.com/YMaTaZ/EODD",
    note: "EODD 站点仓库",
    kind: "repo",
  },
];

export const DESIGN_TOKENS_AUDIT = [
  { name: "Obsidian", role: "暗域主石面", hex: "#0E0D0C", ratioOnPaper: "17.0:1", ratioOnPlate: "18.8:1" },
  { name: "Obsidian Elev", role: "暗域台面", hex: "#161412", ratioOnPaper: "15.1:1", ratioOnPlate: "16.8:1" },
  { name: "Warm Sand", role: "明域洞石底", hex: "#EDE6DC", ratioOnPaper: "—", ratioOnPlate: "—" },
  { name: "Travertine", role: "次级洞石", hex: "#E3DACD", ratioOnPaper: "—", ratioOnPlate: "—" },
  { name: "Plate", role: "图版托盘", hex: "#F6F2EB", ratioOnPaper: "—", ratioOnPlate: "—" },
  { name: "Ivory", role: "暗域主文字", hex: "#F2EEE8", ratioOnPaper: "16.6:1 (暗域)", ratioOnPlate: "15.9:1 (台面)" },
  { name: "Stone", role: "暗域元信息", hex: "#A89F95", ratioOnPaper: "7.09:1 (暗域)", ratioOnPlate: "7.05:1 (台面)" },
  { name: "Espresso", role: "明域主标题", hex: "#15120F", ratioOnPaper: "14.8:1", ratioOnPlate: "16.7:1" },
  { name: "Charcoal", role: "明域正文墨", hex: "#2E2823", ratioOnPaper: "11.7:1", ratioOnPlate: "13.0:1" },
  { name: "Terracotta Deep", role: "明域赤陶主色", hex: "#924B2B", ratioOnPaper: "5.21:1", ratioOnPlate: "5.77:1" },
  { name: "Terracotta Bright", role: "暗域铜陶高亮", hex: "#D88A66", ratioOnPaper: "7.16:1 (暗域)", ratioOnPlate: "6.84:1 (台面)" },
];
