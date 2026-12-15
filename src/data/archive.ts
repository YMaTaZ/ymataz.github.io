export type PillarKey = "I" | "II" | "III";

export interface ArchiveDossierCase {
  id: string;
  code: string;
  tabLabel: string;
  title: string;
  category: string;
  stage: string;
  background: string;
  pain: string;
  solution: string;
  outcome: string;
  routePath: string;
  secondaryRoutePath?: string;
  downloadHref?: string;
  downloadFilename?: string;
  coverImage: string;
  coverAlt: string;
  darkTheme?: boolean;
  metricsBadge?: string;
}

export interface ArchivePillarGroup {
  pillar: PillarKey;
  title: string;
  tabTitle: string;
  subtitle: string;
  placard: string;
  cases: ArchiveDossierCase[];
}

export const ARCHIVE_PILLARS: ArchivePillarGroup[] = [
  {
    pillar: "I",
    title: "主力交互系统",
    tabTitle: "I · 主力交互系统",
    subtitle: "真实医疗机构与高风险 AI 人工复核",
    placard:
      "收录 01 KKH 妇幼医院 PREMs 看板与 02 EODD 多智能体决策界面两项主力交互系统。",
    cases: [
      {
        id: "kkh",
        code: "01",
        tabLabel: "01 · KKH 看板",
        title: "KKH PREMs 患者体验看板与工具包",
        category: "真实医院实习 · 复杂信息架构",
        stage: "已交付（非临床部署）",
        background:
          "新加坡 KK 妇幼医院（KKH）3 个月真实实习项目，四人团队共同完成资料整理、8 页 Resource Guide 与 4 步可打印行动清单；本人负责拆解 HCAHPS 标杆完成问题界定、两场院内深访（34m + 54m）与辅助问卷（n=2）、五方案统筹及脱敏工具站原型交付。",
        pain: "原有 BI 报表多折线密铺且缺术语翻译，5 分钟病区晨会读不动；同时管理层明确拒绝零散实体卡、病区晨会却无屏幕只认纸面，且受隐私红线限制禁用患者个例溯源。",
        solution:
          "借助 AI 从 20 案筛选收敛为 5 个并行轻工具，重构「读数 → 归因 → 行动 → 复盘」动线：首屏强降维为单深蓝主 KPI + 基准 + 异动下钻脱敏原话，末端一键导出双面 A5 晨会卡，并在质性表固定「相关性 ≠ 因果」防误读护栏。",
        outcome:
          "2026.08 完成在线脱敏工具站、5 个并行方案、A5 原稿、7 帧场景分镜与 13 页英文汇报，交付至院方内部对接流程（非临床部署）。",
        routePath: "/work/kkh",
        coverImage: "/images/kkh/03-px-dashboard-focus.jpg",
        coverAlt: "KKH 患者体验量化洞察首屏脱敏原型",
        metricsBadge: "3 个月 · 5 方案",
      },
      {
        id: "eodd",
        code: "02",
        tabLabel: "02 · EODD 决策",
        title: "EODD 可解释多智能体决策界面",
        category: "高风险 AI 交互 · 实证研究",
        stage: "审稿中",
        background:
          "面向自动驾驶、AR/VR 等强追责场景的团队研究项目。本人专注三轮实证链路设计（N=5 专家深访、N=100 可行性、N=16 组内对照实验）、数据统计检验、6 幅论文核心图表产出与界面交互方向。",
        pain: "黑盒直接给单一结论让专家不敢盲信、只能整单弃用；而若将多智能体 20 余步推理全量展平，又会形成文字墙并迅速拖垮认知负荷。",
        solution:
          "提出七步设计法与两级渐进披露的「四字段可跳读轨迹」（推理日志 / 角色贡献 / 显性假设 / 置信度），默认折叠长链并高亮低置信度显性假设，让专家能精准核查并局部驳回。",
        outcome:
          "Phase 3 组内对照（N=16，240 次场景评估）显示决策轨迹质量显著跃升（d=1.81, p<.001），NASA-TLX 心理负担无显著增负（p=.37）；团队合作论文投稿 Design Science Journal 审稿中。",
        routePath: "/work/eodd",
        coverImage: "/images/eodd/eodd-blackbox-open-focus.png",
        coverAlt: "EODD 个人重制交互阅读站：打开黑盒露出四角色卡片",
        darkTheme: true,
        metricsBadge: "N=16 · d=1.81",
      },
    ],
  },
  {
    pillar: "II",
    title: "规范与工程",
    tabTitle: "II · 规范与工程",
    subtitle: "量化 UI 门禁与流式异常态交付",
    placard:
      "收录 03 minimal-design 开源 UI 规则库与 04 AI 开源日报（cyber-newspaper）。",
    cases: [
      {
        id: "minimal-design",
        code: "03",
        tabLabel: "03 · 规则库",
        title: "minimal-design 前端与 UI 设计规则库",
        category: "开源设计规范 · UI 量化判据",
        stage: "已公开",
        background:
          "独立撰写与系统验证的开源人机共用 UI 决策规则库（v0.3.0，18,974 字符 · 13 节 · 18 次提交 · 166 色实测色板），用于对齐研发团队并约束 AI 生成前端界面。",
        pain: "缺乏量化门槛时，人工评审易停留在主观争执，AI 出页也极易滑向浅灰低对比文字、圆角漂移、投影堆叠与强调色铺满导致的焦点散失。",
        solution:
          "建立七步流水线与四道可否决硬门禁（大纲单目标、动效主张、空间主张、强调色 ≤ 8%），强制统一 0px 几何直角、400/700 双字重及实色 Hex WCAG AA 对比度阈值。",
        outcome:
          "仓库于 GitHub 公开可运行，已直接约束建成 KKH 工具站与个人前端工程工作流（实测对比度 ≥ 4.74:1 AA、零静态投影）。",
        routePath: "/work/minimal-design",
        coverImage: "/images/minimal-design/md-rules-specimen.png",
        coverAlt: "minimal-design 规则库：七步四门禁流水线、硬阈值与 166 色实测面板",
        metricsBadge: "1.9 万字 · 166 色",
      },
      {
        id: "cyber-newspaper",
        code: "04",
        tabLabel: "04 · AI 日报",
        title: "AI 开源日报（cyber-newspaper）",
        category: "开源工程 · 流式异常态交互",
        stage: "已公开",
        background:
          "MIT 协议开源项目，由本人独立主导端到端交互设计与零依赖工程落地（约 8,900 行 · 24 文件 · 13 次提交），自动抓取 8 个公开开源源并流式整理输出每日技术简报。",
        pain: "实跑中集中暴露三大故障：长生成撞上 30 秒 RPC 超时白屏、上游源断连被静默兜底掩盖真实报错、宿主换肤时字色发虚导致对比度崩塌。",
        solution:
          "13 次提交中 5 次集中攻坚异常态：采用流式分段生成并显性抢救截断段落、直报真实上游故障、锁死瑞士表格结构并随背景亮度动态重算对比度，严守最小权限边界。",
        outcome:
          "支持 HTML / Markdown / .docx / PDF 四种零依赖导出；无头浏览器实测 3 套宿主主题 × 42 项全数通过 WCAG AA（最低 ≥ 4.74:1）。",
        routePath: "/work/cyber-newspaper",
        coverImage: "/images/digest/digest-issue-20261009-print.jpg",
        coverAlt: "AI 开源日报 2026-10-09 真实成稿版面",
        darkTheme: true,
        metricsBadge: "13 提交 · ≥4.74:1",
      },
    ],
  },
  {
    pillar: "III",
    title: "研究与延伸",
    tabTitle: "III · 研究与延伸",
    subtitle: "田野需求转译与 10 页用研实证报告",
    placard:
      "收录 05 人宠共享公共座椅用研转译与 06 专项用户研究报告 PDF 下载归档。",
    cases: [
      {
        id: "pet-bench",
        code: "05",
        tabLabel: "05 · 公共座椅",
        title: "人宠共享公共座椅",
        category: "支持性案例 · 用户研究与转译",
        stage: "概念提案",
        background:
          "SUTD 社会科学课 1 周城市设施概念课题，面向新加坡高温多雨环境下的遛宠群体，由本人独立完成用户访谈、4 轮形态推演、手绘终稿线稿与构件功能转译。",
        pain: "最初盲目预设要为宠物单独加座，且受访者在公共家具问题上表达模糊，难以直接转化为具体产品结构与尺寸约束。",
        solution:
          "构建「现状 / 想象 / 量纲」三段递进提问访谈 10 位遛宠者并走访宠物店核实约束，推翻「给宠物加座」误判，转译出壳体、幻彩板、木条座面、防踩踏拱洞底座与拴绳孔五个功能构件。",
        outcome:
          "沉淀 4 轮形态演进、本人手绘终稿线稿及 AI 概念渲染图（概念提案，无工程打样与场地实测）。",
        routePath: "/work/pet-bench",
        coverImage: "/images/chair/chair_final.jpg",
        coverAlt: "人宠共享公共座椅概念交付效果图（基于手绘终稿 AI 生成）",
        metricsBadge: "10 人访谈 · 5 构件",
      },
      {
        id: "uxr-report",
        code: "06",
        tabLabel: "06 · 用研报告",
        title: "用户研究与实证评估报告 2026",
        category: "专项实证 PDF · 10 页完整归档",
        stage: "可下载",
        background:
          "10 页专项实证报告（1440×900 · 1.58 MB），系统梳理 KKH 跨角色深访编码（34 分钟管理层 + 54 分钟护士长 + 辅助问卷 n=2）与 EODD 三轮受控实验（N=5/100/16）统计细节。",
        pain: "网页案例篇幅聚焦核心交互动线与决策取舍，完整访谈编码表、量表维度与独立样本统计检验推演需独立档案载体承接。",
        solution:
          "独立编排可离线传阅与打印的 10 页横版用研专项 PDF，与本作品集「关于与边界总表」页面互相印证，方便用研及资深交互评审深度核验。",
        outcome:
          "可直接下载《袁烨-用户研究报告-2026.pdf》，或进入档案登记台查阅 4 项能力闭环、5 项成果边界总表与公开代码仓库。",
        routePath: "/about",
        secondaryRoutePath: "/about",
        downloadHref: "/downloads/袁烨-用户研究报告-2026.pdf",
        downloadFilename: "袁烨-用户研究报告-2026.pdf",
        coverImage: "/images/kkh/meeting.jpg",
        coverAlt: "KKH 院内深度调研与实证评估专项档案",
        metricsBadge: "10 页 · 1.58 MB",
      },
    ],
  },
];
