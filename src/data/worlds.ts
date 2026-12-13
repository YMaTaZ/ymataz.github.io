export const ARCHIVE_ASSETS = {
  deskSurface: "/images/worlds/archive/desk-surface.webp",
  dossierClosedStage: "/images/worlds/archive/dossier-closed-stage.webp",
  dossierOpenStage: "/images/worlds/archive/dossier-open-stage.webp",
  archivePaperSheet: "/images/worlds/archive/archive-paper-sheet.webp",
  paperSheet01: "/images/worlds/archive/paper-sheet-01.webp",
  paperSheet02: "/images/worlds/archive/paper-sheet-02.webp",
  dossierOpenVideo: "/video/dossier-open.mp4",
  dossierPortrait: "/images/worlds/archive/dossier-portrait-bw.webp",
  hallBackdrop: "/images/worlds/archive/hall-backdrop.webp",
  pedestalStone: "/images/worlds/archive/pedestal-stone.webp",
  inspectDesk: "/images/worlds/archive/inspect-desk.webp",
} as const;

export type WorldTheme = "light" | "dark";
export type WorldFocalSide = "left" | "right" | "center";
export type CaseSlug =
  | "kkh"
  | "eodd"
  | "minimal-design"
  | "cyber-newspaper"
  | "pet-bench";

export interface WorldScene {
  id: string;
  label: string;
  image: string;
  theme: WorldTheme;
  focalSide: WorldFocalSide;
  chapterIds: string[];
  caption?: string;
}

export interface CaseWorldConfig {
  slug: CaseSlug;
  displayCode: string;
  monogramEn: string;
  worldTitle: string;
  defaultTheme: WorldTheme;
  midLayer: string;
  nearLayer: string;
  midAlt?: string;
  scenes: WorldScene[];
}

export const CASE_WORLDS: Record<CaseSlug, CaseWorldConfig> = {
  kkh: {
    slug: "kkh",
    displayCode: "01",
    monogramEn: "KKH PREMs",
    worldTitle: "KKH 医院实地现场",
    defaultTheme: "light",
    midLayer: "/images/worlds/layers/kkh-mid.webp",
    nearLayer: "/images/worlds/layers/kkh-near.webp",
    midAlt: "医护银色铝制夹板与暖米 A5 晨会卡",
    scenes: [
      {
        id: "data-office",
        label: "数据分析室 · 四道死结",
        image: "/images/worlds/kkh/data-office.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["kkh-hero", "kkh-blockers"],
        caption: "原有 BI 报表多折线堆积，分析室与病区交班动线完全脱节",
      },
      {
        id: "meeting-room",
        label: "院内会议室 · 跨角色深访",
        image: "/images/worlds/kkh/meeting-room.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["kkh-research"],
        caption: "管理层与护士长两场深度访谈（88 分钟），定位媒介与术语断层",
      },
      {
        id: "nurse-station",
        label: "病区护士站 · 屏纸交棒",
        image: "/images/worlds/kkh/nurse-station.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["kkh-ia", "kkh-ui"],
        caption: "首屏强降维后一键导出双面 A5 晨会卡，线上与纸面各自归位",
      },
      {
        id: "ward-corridor",
        label: "病区走廊 · 五分钟晨会",
        image: "/images/worlds/kkh/ward-corridor.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["kkh-guide", "kkh-storyboard"],
        caption: "数字工具在打印一刻主动退场，一线携纸面走入无屏交班现场",
      },
    ],
  },
  eodd: {
    slug: "eodd",
    displayCode: "02",
    monogramEn: "EODD TRACE",
    worldTitle: "EODD 高风险决策实验室",
    defaultTheme: "dark",
    midLayer: "/images/worlds/layers/eodd-mid.webp",
    nearLayer: "/images/worlds/layers/eodd-near.webp",
    midAlt: "磨砂硼硅校准玻璃棱镜与黄铜定位针",
    scenes: [
      {
        id: "lab-atrium",
        label: "实验大厅 · 七步四角色",
        image: "/images/worlds/eodd/lab-atrium.webp",
        theme: "dark",
        focalSide: "left",
        chapterIds: ["eodd-hero", "eodd-method"],
        caption: "把多智能体长推理拆成可立基、可编排的七步白盒结构",
      },
      {
        id: "darkroom-console",
        label: "暗房审计台 · 四字段轨迹",
        image: "/images/worlds/eodd/darkroom-console.webp",
        theme: "dark",
        focalSide: "left",
        chapterIds: ["eodd-decisions", "eodd-simulator"],
        caption: "剖开四角色职责卡并标红低置信度显性假设，支撑局部驳回",
      },
      {
        id: "eval-booth",
        label: "对照评估舱 · 三轮实证",
        image: "/images/worlds/eodd/eval-booth.webp",
        theme: "dark",
        focalSide: "left",
        chapterIds: ["eodd-evidence"],
        caption: "N=5 / 100 / 16 三阶段验证，轨迹质量跃升而心理负担无显著增负",
      },
    ],
  },
  "minimal-design": {
    slug: "minimal-design",
    displayCode: "03",
    monogramEn: "MINIMAL",
    worldTitle: "UI 规范制图工坊",
    defaultTheme: "light",
    midLayer: "/images/worlds/layers/md-mid.webp",
    nearLayer: "/images/worlds/layers/md-near.webp",
    midAlt: "阳极黑铝制丁字尺、黄铜游标卡尺与朱红制图铅笔",
    scenes: [
      {
        id: "drafting-table",
        label: "制图长桌 · 七步四门禁",
        image: "/images/worlds/minimal-design/drafting-table.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["md-hero", "md-pipeline"],
        caption: "大纲单目标、动效主张、空间主张与强调色上限四道可否决硬门禁",
      },
      {
        id: "optical-lightbox",
        label: "光学看片台 · 实测色阶",
        image: "/images/worlds/minimal-design/optical-lightbox.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["md-thresholds", "md-antipatterns"],
        caption: "166 色实测对比度与四类高频 UI 病灶同台对照",
      },
      {
        id: "qc-bench",
        label: "质检验收台 · 九查清单",
        image: "/images/worlds/minimal-design/qc-bench.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["md-checklist"],
        caption: "全站直接执行的 0px 直角、双字重与 WCAG AA 实时验算台",
      },
    ],
  },
  "cyber-newspaper": {
    slug: "cyber-newspaper",
    displayCode: "04",
    monogramEn: "DIGEST",
    worldTitle: "AI 开源日报编校现场",
    defaultTheme: "dark",
    midLayer: "/images/worlds/layers/cn-mid.webp",
    nearLayer: "/images/worlds/layers/cn-near.webp",
    midAlt: "折叠暖米对开印张校样与黄铜压纸条",
    scenes: [
      {
        id: "wire-room",
        label: "深夜电报房 · 流式抓源",
        image: "/images/worlds/cyber-newspaper/wire-room.webp",
        theme: "dark",
        focalSide: "left",
        chapterIds: ["digest-hero", "digest-pipeline"],
        caption: "8 个公开源定时汇聚与流式分段管线，跨越 30 秒 RPC 超时上限",
      },
      {
        id: "press-debug",
        label: "排障印务台 · 异常直报",
        image: "/images/worlds/cyber-newspaper/press-debug.webp",
        theme: "dark",
        focalSide: "left",
        chapterIds: ["digest-problems"],
        caption: "上游故障直报、截断抢救段落、三套宿主皮肤对比度重算",
      },
      {
        id: "morning-table",
        label: "晨光读报桌 · 真实成稿",
        image: "/images/worlds/cyber-newspaper/morning-table.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["digest-outputs"],
        caption: "天亮转入温暖纸面读报桌：HTML / Markdown / .docx / PDF 四态导出",
      },
    ],
  },
  "pet-bench": {
    slug: "pet-bench",
    displayCode: "05",
    monogramEn: "PET BENCH",
    worldTitle: "新加坡公园田野现场",
    defaultTheme: "light",
    midLayer: "/images/worlds/layers/pb-mid.webp",
    nearLayer: "/images/worlds/layers/pb-near.webp",
    midAlt: "深色雪松木条格栅座面与哑光青铜构件节点",
    scenes: [
      {
        id: "park-walkway",
        label: "林荫步道 · 三段访谈",
        image: "/images/worlds/pet-bench/park-walkway.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["chair-hero", "chair-insight"],
        caption: "以现状、想象与量纲三段递进访谈 10 位遛宠者，推翻加座误判",
      },
      {
        id: "shade-plaza",
        label: "树荫广场 · 五构件转译",
        image: "/images/worlds/pet-bench/shade-plaza.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["chair-sketch"],
        caption: "从手绘终稿线稿落出壳体、幻彩板、木条座面、拱洞底座与拴绳孔",
      },
      {
        id: "dusk-pavilion",
        label: "黄昏凉亭 · 四轮演进",
        image: "/images/worlds/pet-bench/dusk-pavilion.webp",
        theme: "light",
        focalSide: "left",
        chapterIds: ["chair-evolution"],
        caption: "回顾四轮形态收敛与课程概念提案的诚实工程边界",
      },
    ],
  },
};

export function getCaseWorld(slug: string): CaseWorldConfig {
  if (slug in CASE_WORLDS) {
    return CASE_WORLDS[slug as CaseSlug];
  }
  return CASE_WORLDS.kkh;
}
