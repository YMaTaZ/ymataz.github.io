import { EditorialPlate } from "@/components/monograph/EditorialPlate";
import {
  MonographBand,
  MonographLayout,
  type ChapterItem,
} from "@/components/monograph/MonographLayout";

const CHAPTERS: ChapterItem[] = [
  { id: "digest-pipeline", label: "流式容错状态机" },
  { id: "digest-problems", label: "三大故障破局" },
  { id: "digest-outputs", label: "真实成稿与高清细读" },
];

const COMMITS = [
  "10-16 · Report real upstream failure",
  "10-16 · Salvage truncated output",
  "10-16 · Stream past 30s RPC ceiling",
];

const DIGEST_GALLERY = [
  {
    src: "/images/digest/digest-issue-20261009-print.jpg",
    fullSrc: "/images/digest/digest-issue-20261009.png",
    alt: "AI 开源日报 2026-10-09 实际成稿",
    plateCode: "PRESS · 01",
    caption:
      "真实成稿（2026-10-09）：8 源合并高扫读日报长表，灯箱可切 100% 原尺寸细读。",
  },
  {
    src: "/images/digest/digest-push-new-print.jpg",
    fullSrc: "/images/digest/digest-push-new.png",
    alt: "今日新项目推送卡片",
    plateCode: "PRESS · 02",
    caption: "推送卡片：适配高扫读场景的极简摘要卡。",
  },
  {
    src: "/images/digest/digest-card-tools-print.jpg",
    fullSrc: "/images/digest/digest-card-tools.png",
    alt: "热点开源工具卡片",
    plateCode: "PRESS · 03",
    caption: "热点开源工具速览卡：结构化标签与链接归类。",
  },
];

export function DigestCasePage() {
  return (
    <MonographLayout
      slug="cyber-newspaper"
      defaultBandTone="dark"
      headline="管线处处会崩：如何解决超时、故障与换肤三难题。"
      lead="独立开发的开源 AI 资讯聚合插件（MIT 协议，3 天 13 次提交），自动抓取 8 个公开开源源并流式整理成每日结构化技术简报，支持 HTML / Markdown / .docx / PDF 四种零依赖导出；实跑中重点攻克了宿主换肤失真、30 秒 RPC 超时截断与权限信任三大难题。"
      heroCaption="AI 开源日报 2026-10-09 真实成稿版面（点击可放大查看 2000px 原图）"
      boundaryNote="MIT 协议开源项目，由本人独立主导端到端设计与工程落地，代码与全部提交记录在 GitHub 公开可查。"
      chapters={CHAPTERS}
      ledger={[
        {
          label: "工程实测",
          value: "约 8,900 行 · 24 文件",
          sub: "2026.10.15–17（3 天 · 13 次提交）",
        },
        {
          label: "硬核验收",
          value: "5 次修故障 · ≥ 4.74:1",
          sub: "3 套宿主主题 × 42 项过 WCAG AA",
        },
        {
          label: "零依赖导出",
          value: "HTML / MD / .docx / PDF",
          sub: "8 源抓取 → 去重 → 流式生成",
        },
        {
          label: "Git 提交记录",
          value: "13 次中 5 次攻坚异常态",
          sub: "MIT 开源 · YMaTaZ/cyber-newspaper",
        },
      ]}
    >
      {/* Scene 1: Obsidian Midnight Wire-Room — State Machine + 3 Commits */}
      <MonographBand id="digest-pipeline" tone="dark">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D88A66]">
          CHAPTER 01 · MIDNIGHT WIRE-ROOM
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#F2EEE8]">
          流式容错管线与异常态状态机
        </h2>
        <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.72] text-[#D8D1C7] max-w-[44em]">
          标准由人定，模型只做整理；面对真实网络抖动与长生成截断，核心原则是「失败要看得见，上游挂了就直报上游挂了，绝不靠空白加载圈掩盖故障」。
        </p>

        <div className="mt-8">
          <EditorialPlate
            src="/images/digest/fig-state-machine.svg"
            alt="AI 开源日报流式管线与异常态状态机图"
            plateCode="FIG. 01"
            caption="流式容错管线（13 次提交中 5 次专注异常态交互）：覆盖上游瞬时断连重试直报、30 秒 RPC 截断抢救已生成段落并明示截断态、宿主主题对比度重算。"
          />
        </div>

        <div className="mt-10 border-t border-[#F2EEE8]/20 pt-6">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A89F95] mb-4">
            GIT LOG · 真实故障提交记录（节选）
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-[13px]">
            {COMMITS.map((c, idx) => (
              <li
                key={c}
                className="border border-[#F2EEE8]/18 bg-[#161412] px-4 py-3.5 text-[#F2EEE8] flex items-center gap-3"
              >
                <span className="text-[#D88A66] font-bold tabular-nums">
                  0{idx + 1}
                </span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </MonographBand>

      {/* Scene 2: Obsidian — 3 Breakthroughs */}
      <MonographBand
        id="digest-problems"
        tone="dark"
        surface="alt"
      >
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D88A66]">
          CHAPTER 02 · FAULT ENGINEERING
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#F2EEE8]">
          实跑中攻克的三大真实难题
        </h2>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-10">
          <article className="border-t-2 border-[#D88A66] pt-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D88A66]">
              BREAKTHROUGH 01
            </div>
            <h3 className="mt-1.5 text-[18px] font-bold text-[#F2EEE8]">
              难题 01 · 宿主换肤导致字色发虚
            </h3>
            <p className="mt-3 text-[14px] leading-[1.72] text-[#D8D1C7]">
              <strong className="text-[#F2EEE8]">解法：</strong>
              锁死瑞士表格骨相，随背景亮度重算正文黑白并加深强调色；无头浏览器实测{" "}
              <strong className="text-[#D88A66]">
                3 主题 × 42 项全达标（最低 4.74:1）
              </strong>
              。
            </p>
          </article>

          <article className="border-t border-[#F2EEE8]/30 pt-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A89F95]">
              BREAKTHROUGH 02
            </div>
            <h3 className="mt-1.5 text-[18px] font-bold text-[#F2EEE8]">
              难题 02 · 30s 超时、上游挂断与截断
            </h3>
            <p className="mt-3 text-[14px] leading-[1.72] text-[#D8D1C7]">
              <strong className="text-[#F2EEE8]">解法：</strong>
              13 提交中 5 次攻坚异常态：改流式破 30s RPC 上限、故障直报真实上游、
              <strong className="text-[#D88A66]">
                截断时抢救已生成段落并显性标明状态
              </strong>
              。
            </p>
          </article>

          <article className="border-t border-[#F2EEE8]/30 pt-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A89F95]">
              BREAKTHROUGH 03
            </div>
            <h3 className="mt-1.5 text-[18px] font-bold text-[#F2EEE8]">
              难题 03 · 自动化插件越权引发不信任
            </h3>
            <p className="mt-3 text-[14px] leading-[1.72] text-[#D8D1C7]">
              <strong className="text-[#F2EEE8]">解法：</strong>
              坚守最小权限原则，仅开 8 个公开域名与模型推理，明确拒绝读会话、派生进程、读凭证与写本地磁盘。
            </p>
          </article>
        </div>
      </MonographBand>

      {/* Scene 3: Transition to Warm Sand Morning Press Band — 3 Zoomable 2000px Plates */}
      <MonographBand id="digest-outputs" tone="light">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          CHAPTER 03 · MORNING PRESS TABLE
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
          真实输出成品（点击任意图版加载 2000px 原图，支持 100% 滚动细读）
        </h2>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {DIGEST_GALLERY.map((item, idx) => (
            <EditorialPlate
              key={item.src}
              src={item.src}
              fullSrc={item.fullSrc}
              alt={item.alt}
              plateCode={item.plateCode}
              caption={item.caption}
              gallery={DIGEST_GALLERY}
              initialGalleryIndex={idx}
            />
          ))}
        </div>
      </MonographBand>
    </MonographLayout>
  );
}
