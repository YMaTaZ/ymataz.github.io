import {
  CaseWorldLayout,
  type ChapterItem,
} from "../components/spatial/CaseWorldLayout";
import { Plate } from "../components/Plate";
import { getProjectBySlug } from "../data/projects";
import { CASE_WORLDS } from "../data/worlds";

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

export function DigestCasePage() {
  const project = getProjectBySlug("cyber-newspaper");

  return (
    <CaseWorldLayout
      project={project}
      world={CASE_WORLDS["cyber-newspaper"]}
      heroId="digest-hero"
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
      {/* Scene 1 (Dark: Midnight Wire-Room) */}
      <section id="digest-pipeline" className="scroll-mt-24 world-plane-dark p-5 sm:p-7 lg:p-9">
        <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
          流式容错管线与异常态状态机
        </h2>
        <p className="mt-3 py-0.5 text-[15px] leading-[1.68] text-ink-body prose-measure">
          标准由人定，模型只做整理；面对真实网络抖动与长生成截断，核心原则是「失败要看得见，上游挂了就直报上游挂了，绝不靠空白加载圈掩盖故障」。
        </p>

        <div className="mt-6">
          <Plate
            src="/images/digest/fig-state-machine.svg"
            alt="AI 开源日报流式管线与异常态状态机图"
            caption="流式容错管线（13 次提交中 5 次专注异常态交互）：覆盖上游瞬时断连重试直报、30 秒 RPC 截断抢救已生成段落并明示截断态、宿主主题对比度重算。"
          />
        </div>

        <div className="mt-6 border-t-[1.5px] border-rule pt-4">
          <div className="text-[13px] font-bold text-ink-muted mb-2">
            真实故障提交记录（节选）
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[13px]">
            {COMMITS.map((c) => (
              <li
                key={c}
                className="border border-rule bg-plate px-3 py-2.5 text-ink-title"
              >
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Scene 2 (Dark: Press Debug Station) */}
      <section id="digest-problems" className="scroll-mt-24 world-plane-dark p-5 sm:p-7 lg:p-9">
        <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
          实跑中攻克的三大真实难题
        </h2>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="border-t-2 border-accent pt-4">
            <h3 className="text-[16px] font-bold text-ink-title">
              难题 01 · 宿主换肤导致字色发虚
            </h3>
            <p className="mt-2 py-0.5 text-[14px] leading-[1.68] text-ink-body">
              <b>解法：</b>锁死瑞士表格骨相，随背景亮度重算正文黑白并加深强调色；无头浏览器实测{" "}
              <b className="text-accent">3 主题 × 42 项全达标（最低 4.74:1）</b>。
            </p>
          </article>

          <article className="border-t-[1.5px] border-ink-title pt-4">
            <h3 className="text-[16px] font-bold text-ink-title">
              难题 02 · 30s 超时、上游挂断与截断
            </h3>
            <p className="mt-2 py-0.5 text-[14px] leading-[1.68] text-ink-body">
              <b>解法：</b>13 提交中 5 次攻坚异常态：改流式破 30s RPC 上限、故障直报真实上游、
              <b className="text-accent">截断时抢救已生成段落并显性标明状态</b>。
            </p>
          </article>

          <article className="border-t-[1.5px] border-ink-title pt-4">
            <h3 className="text-[16px] font-bold text-ink-title">
              难题 03 · 自动化插件越权引发不信任
            </h3>
            <p className="mt-2 py-0.5 text-[14px] leading-[1.68] text-ink-body">
              <b>解法：</b>坚守最小权限原则，仅开 8 个公开域名与模型推理，明确拒绝读会话、派生进程、读凭证与写本地磁盘。
            </p>
          </article>
        </div>
      </section>

      {/* Scene 3 (Light Transition: Golden Morning Press Table) */}
      <section id="digest-outputs" className="scroll-mt-24 world-plane-light p-5 sm:p-7 lg:p-9">
        <h2 className="text-[24px] sm:text-[28px] font-bold text-ink-title">
          真实输出成品（点击任意图版加载 2000px 原图，支持 100% 滚动细读）
        </h2>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <Plate
            src="/images/digest/digest-issue-20261009-print.jpg"
            fullSrc="/images/digest/digest-issue-20261009.png"
            alt="AI 开源日报 2026-10-09 实际成稿"
            caption="真实成稿（2026-10-09）：8 源合并高扫读日报长表，灯箱可切 100% 原尺寸细读。"
          />
          <Plate
            src="/images/digest/digest-push-new-print.jpg"
            fullSrc="/images/digest/digest-push-new.png"
            alt="今日新项目推送卡片"
            caption="推送卡片：适配高扫读场景的极简摘要卡。"
          />
          <Plate
            src="/images/digest/digest-card-tools-print.jpg"
            fullSrc="/images/digest/digest-card-tools.png"
            alt="热点开源工具卡片"
            caption="热点开源工具速览卡：结构化标签与链接归类。"
          />
        </div>
      </section>
    </CaseWorldLayout>
  );
}
