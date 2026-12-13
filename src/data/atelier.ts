import { ARCHIVE_PILLARS, type ArchiveDossierCase, type PillarKey } from "./archive";

export const ATELIER_ASSETS = {
  s1CoverBg: "/images/atelier/s1-cover-bg.webp",
  s1CoverMid: "/images/atelier/s1-cover-mid.webp",
  s1CoverNear: "/images/atelier/s1-cover-near.webp",
  s2PlinthBg: "/images/atelier/s2-plinth-bg.webp",
  s2PlinthNear: "/images/atelier/s2-plinth-near.webp",
  objPillar1: "/images/atelier/obj-pillar-1.webp",
  objPillar2: "/images/atelier/obj-pillar-2.webp",
  objPillar3: "/images/atelier/obj-pillar-3.webp",
  s4AtelierBg: "/images/atelier/s4-atelier-bg.webp",
  s4AtelierNear: "/images/atelier/s4-atelier-near.webp",
  s5SpecimensBg: "/images/atelier/s5-specimens-bg.webp",
  specKkh: "/images/atelier/spec-kkh.webp",
  specEodd: "/images/atelier/spec-eodd.webp",
  specMd: "/images/atelier/spec-md.webp",
  wipeKraftVertical: "/images/atelier/wipe-kraft-vertical.webp",
  wipeRulerHorizontal: "/images/atelier/wipe-ruler-horizontal.webp",
  wipeFoliosLeft: "/images/atelier/wipe-folios-left.webp",
  wipeFoliosRight: "/images/atelier/wipe-folios-right.webp",
} as const;

export type AtelierActKey =
  | "cover"
  | "plinth"
  | "atelier"
  | "specimens"
  | "finale";

export const ACT_STOPS = {
  cover: { start: 0.0, end: 0.17, anchor: 0.0, theme: "dark" as const, label: "封面" },
  plinth: { start: 0.225, end: 0.445, anchor: 0.32, theme: "light" as const, label: "展品" },
  atelier: { start: 0.50, end: 0.70, anchor: 0.60, theme: "dark" as const, label: "方法" },
  specimens: { start: 0.755, end: 0.885, anchor: 0.82, theme: "light" as const, label: "标本" },
  finale: { start: 0.915, end: 1.0, anchor: 0.99, theme: "dark" as const, label: "归档" },
} as const;

export const TRANSITION_WINDOWS = {
  t1: { start: 0.17, end: 0.225 },
  t2: { start: 0.445, end: 0.5 },
  t3: { start: 0.7, end: 0.755, swap: 0.728 },
  t4: { start: 0.885, end: 0.915 },
} as const;

export const CHAPTER_QA_STOPS = [0.0, 0.08, 0.32, 0.4, 0.6, 0.82, 0.99] as const;

export interface PlinthGroupSpec {
  pillar: PillarKey;
  title: string;
  subtitle: string;
  artifactImage: string;
  artifactAlt: string;
  peakP: number;
  cases: ArchiveDossierCase[];
}

export const PLINTH_GROUPS: PlinthGroupSpec[] = [
  {
    pillar: "I",
    title: ARCHIVE_PILLARS[0].title,
    subtitle: ARCHIVE_PILLARS[0].subtitle,
    artifactImage: ATELIER_ASSETS.objPillar1,
    artifactAlt: "主力交互系统立体档案盒与磨砂玻璃数据棱镜",
    peakP: 0.26,
    cases: ARCHIVE_PILLARS[0].cases,
  },
  {
    pillar: "II",
    title: ARCHIVE_PILLARS[1].title,
    subtitle: ARCHIVE_PILLARS[1].subtitle,
    artifactImage: ATELIER_ASSETS.objPillar2,
    artifactAlt: "规范与工程立体档案盒、黄铜游标卡尺与报纸印张样稿",
    peakP: 0.32,
    cases: ARCHIVE_PILLARS[1].cases,
  },
  {
    pillar: "III",
    title: ARCHIVE_PILLARS[2].title,
    subtitle: ARCHIVE_PILLARS[2].subtitle,
    artifactImage: ATELIER_ASSETS.objPillar3,
    artifactAlt: "田野研究与用研报告实木标本盒与公共座椅雪松木缩尺体块",
    peakP: 0.39,
    cases: ARCHIVE_PILLARS[2].cases,
  },
];

export interface HotspotPin {
  id: string;
  xPct: number;
  yPct: number;
  title: string;
  detail: string;
}

export interface CaseDarkroomTheme {
  bgHex: string;
  gridRgba: string;
  accentHex: string;
  plateCaption: string;
  pins: HotspotPin[];
}

export const ALL_ARCHIVE_CASES: ArchiveDossierCase[] = ARCHIVE_PILLARS.flatMap(
  (group) => group.cases
);

export const CASE_DARKROOM_CONFIG: Record<string, CaseDarkroomTheme> = {
  kkh: {
    bgHex: "#0E1A1E",
    gridRgba: "rgba(232, 238, 236, 0.06)",
    accentHex: "#E05246",
    plateCaption: "KKH PREMs 脱敏交互首屏 · 深蓝单 KPI + 基准对比 + 晨会 A5 导出",
    pins: [
      {
        id: "kkh-pin-1",
        xPct: 26,
        yPct: 30,
        title: "单一主 KPI 强降维",
        detail: "舍弃原有 BI 多折线堆叠，首屏仅保留单一主得分与院内基准差，3 秒完成晨会扫读。",
      },
      {
        id: "kkh-pin-2",
        xPct: 68,
        yPct: 48,
        title: "隐私红线与术语翻译",
        detail: "严守禁用患者个例溯源约束，只展示脱敏聚类原话，并固定相关性不等同于因果的防误读提示。",
      },
      {
        id: "kkh-pin-3",
        xPct: 50,
        yPct: 76,
        title: "屏转纸双面 A5 晨会卡",
        detail: "数字工具在打印一刻退场，一键生成无屏病区晨会可携带的双面 A5 行动核对卡。",
      },
    ],
  },
  eodd: {
    bgHex: "#190E0E",
    gridRgba: "rgba(244, 226, 224, 0.055)",
    accentHex: "#E05246",
    plateCaption: "EODD 多智能体白盒审计界面 · 四字段可跳读决策轨迹",
    pins: [
      {
        id: "eodd-pin-1",
        xPct: 30,
        yPct: 34,
        title: "打开黑盒而非平铺文本",
        detail: "把 20 余步长推理收敛为可折叠层级，避免直接甩出单一结论或整面文字墙。",
      },
      {
        id: "eodd-pin-2",
        xPct: 64,
        yPct: 44,
        title: "四字段可跳读轨迹",
        detail: "推理日志、角色贡献、显性假设与置信度同屏对齐，低置信度假设自动标红提示复核。",
      },
      {
        id: "eodd-pin-3",
        xPct: 48,
        yPct: 74,
        title: "N=16 组内对照实证",
        detail: "240 次场景评估显示轨迹可核查质量提升（d=1.81, p<.001），NASA-TLX 心理负荷无显著增加（p=.37）。",
      },
    ],
  },
  "minimal-design": {
    bgHex: "#161513",
    gridRgba: "rgba(239, 235, 225, 0.055)",
    accentHex: "#E05246",
    plateCaption: "minimal-design UI 规则体系 · 4 道硬门禁与 166 色实测阈值",
    pins: [
      {
        id: "md-pin-1",
        xPct: 24,
        yPct: 28,
        title: "四道可否决硬门禁",
        detail: "大纲单目标、动效主张、空间主张与强调色 ≤ 8%，未过门禁直接拒发页面。",
      },
      {
        id: "md-pin-2",
        xPct: 62,
        yPct: 50,
        title: "0px 直角与双字重纪律",
        detail: "全局锁定 0px 几何直角与 400/700 双字重，彻底清除灰底低对比文字与圆角漂移。",
      },
      {
        id: "md-pin-3",
        xPct: 45,
        yPct: 78,
        title: "本作品集全站自证",
        detail: "18,974 字符开源规范直接驱动 KKH 工具站与本作品集，顶部自检面板可随时核验。",
      },
    ],
  },
  "cyber-newspaper": {
    bgHex: "#0F131C",
    gridRgba: "rgba(224, 232, 245, 0.055)",
    accentHex: "#E05246",
    plateCaption: "AI 开源日报成稿版面 · 流式分段与宿主动态对比度重算",
    pins: [
      {
        id: "cn-pin-1",
        xPct: 28,
        yPct: 32,
        title: "跨越 30 秒 RPC 超时",
        detail: "长生成拆为流式分段写入与显性截断抢救机制，拒绝静默白屏与假成功兜底。",
      },
      {
        id: "cn-pin-2",
        xPct: 66,
        yPct: 46,
        title: "换肤不塌陷对比度引擎",
        detail: "无头浏览器实测 3 套宿主皮肤 × 42 项检查全部通过 WCAG AA，最低实测 ≥ 4.74:1。",
      },
      {
        id: "cn-pin-3",
        xPct: 50,
        yPct: 74,
        title: "MIT 零依赖多格式导出",
        detail: "8 个开源源自动编校，支持 HTML、Markdown、.docx 与 PDF 四种格式直接导出。",
      },
    ],
  },
  "pet-bench": {
    bgHex: "#101914",
    gridRgba: "rgba(226, 238, 229, 0.055)",
    accentHex: "#E05246",
    plateCaption: "人宠共享公共座椅 · 手绘终稿线稿与概念空间渲染",
    pins: [
      {
        id: "pb-pin-1",
        xPct: 32,
        yPct: 38,
        title: "推翻盲目加座初始误判",
        detail: "通过 10 人现状/想象/量纲三段递进访谈发现宠物更需避暑与防踩踏空间，而非高台专座。",
      },
      {
        id: "pb-pin-2",
        xPct: 58,
        yPct: 52,
        title: "五个实体功能构件转译",
        detail: "将模糊田野偏好落地为遮阳壳体、幻彩板、散热木条座面、拱洞底座与侧边拴绳孔。",
      },
      {
        id: "pb-pin-3",
        xPct: 46,
        yPct: 76,
        title: "四轮形态演进边界清晰",
        detail: "1 周课程概念提案，沉淀本人手绘终稿线稿与 AI 概念渲染，诚实标注无工程打样。",
      },
    ],
  },
  "uxr-report": {
    bgHex: "#171310",
    gridRgba: "rgba(239, 232, 222, 0.055)",
    accentHex: "#E05246",
    plateCaption: "2026 专项用户研究与实证评估报告（10 页横版 PDF）",
    pins: [
      {
        id: "uxr-pin-1",
        xPct: 28,
        yPct: 34,
        title: "KKH 双场深访编码详录",
        detail: "完整拆解管理层 34 分钟与护士长 54 分钟访谈原话编码，及辅助问卷 n=2。",
      },
      {
        id: "uxr-pin-2",
        xPct: 62,
        yPct: 50,
        title: "EODD 三轮实证统计检验",
        detail: "覆盖 N=5 专家预研、N=100 可行性筛选与 N=16 组内对照配对统计细节。",
      },
      {
        id: "uxr-pin-3",
        xPct: 48,
        yPct: 76,
        title: "可打印离线归档载体",
        detail: "1440×900 横版 10 页报告（1.58 MB），与本站点边界总表互相印证。",
      },
    ],
  },
};

export interface AtelierMethodStep {
  code: string;
  title: string;
  detail: string;
}

export const ATELIER_METHOD_STEPS: AtelierMethodStep[] = [
  {
    code: "01",
    title: "界定多角色与媒介约束",
    detail: "先查清谁做决定、现场是否有屏、隐私红线何在，再定屏幕上放什么。",
  },
  {
    code: "02",
    title: "AI 广度发散与动线收敛",
    detail: "从 20 案筛选收敛至 5 个轻工具，定义异常超限、局部驳回与状态切换。",
  },
  {
    code: "03",
    title: "量化门禁与无头脚本验收",
    detail: "用 minimal-design 对比度与版式规则脚本实测放行，交付可运行原型与实证统计。",
  },
];

export interface SpecimenCardData {
  caseId: string;
  code: string;
  title: string;
  metric: string;
  sublabel: string;
  image: string;
  imageAlt: string;
}

export const SPECIMEN_ITEMS: SpecimenCardData[] = [
  {
    caseId: "kkh",
    code: "KKH-01",
    title: "3 个月院方实习交付",
    metric: "20 → 5 方案 · 屏纸双轨",
    sublabel: "在线脱敏工具站 + 双面 A5 晨会卡",
    image: ATELIER_ASSETS.specKkh,
    imageAlt: "折叠暖米 A5 晨会行动卡与银色夹板标本",
  },
  {
    caseId: "eodd",
    code: "EODD-02",
    title: "三轮实证对照检验",
    metric: "N=16 · d=1.81 · p<.001",
    sublabel: "四字段可跳读轨迹，心理负荷 p=.37 无增负",
    image: ATELIER_ASSETS.specEodd,
    imageAlt: "三片错落排列的乳白磨砂玻璃实证轨迹薄片与黄铜定位针",
  },
  {
    caseId: "minimal-design",
    code: "RULE-03",
    title: "工程化 UI 规则库",
    metric: "1.9 万字 · 166 色实测",
    sublabel: "4 道可否决门禁 · ≥5.79:1 实测对比度",
    image: ATELIER_ASSETS.specMd,
    imageAlt: "暖米与朱红展开色卡本及折页印张校样标本",
  },
];

export function getArchiveCaseById(id: string): ArchiveDossierCase {
  return ALL_ARCHIVE_CASES.find((c) => c.id === id) ?? ALL_ARCHIVE_CASES[0];
}
