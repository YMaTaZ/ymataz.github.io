import { EditorialPlate } from "@/components/monograph/EditorialPlate";
import {
  MonographBand,
  MonographLayout,
  type ChapterItem,
} from "@/components/monograph/MonographLayout";
import { cn } from "@/lib/utils";

const CHAPTERS: ChapterItem[] = [
  { id: "chair-insight", label: "三段提问推翻预设" },
  { id: "chair-sketch", label: "手绘终稿与五个构件" },
  { id: "chair-evolution", label: "四轮形态演进与边界" },
];

const EVOLUTION_ROUNDS = [
  {
    round: "第 1 轮",
    title: "独立方凳",
    src: "/images/chair/chair_v0.jpg",
    alt: "第 1 轮：独立方凳造型，宠物尚无专属停留位置",
  },
  {
    round: "第 2 轮",
    title: "猫窝嵌入",
    src: "/images/chair/chair_v1_draft.jpg",
    alt: "第 2 轮：尝试在座面下方嵌入半封闭宠物窝结构",
  },
  {
    round: "第 3 轮",
    title: "侧端开洞",
    src: "/images/chair/chair_v2-print.jpg",
    alt: "第 3 轮：改为侧端贯通开洞设计，避免宠物受惊困于盲端",
  },
  {
    round: "第 4 轮",
    title: "圆座体",
    src: "/images/chair/chair_v3.jpg",
    alt: "第 4 轮：圆弧座体结合顶部遮阳与防踩踏拱洞底座收敛稿",
  },
];

const FIVE_COMPONENTS = [
  { num: "01", name: "壳体", desc: "应对新加坡烈日与阵雨的顶部庇护结构" },
  {
    num: "02",
    name: "幻彩板",
    desc: "过滤强眩光并形成轻松的公共空间辨识度",
  },
  { num: "03", name: "木条座面", desc: "透气快干且兼顾圆弧边缘防撞" },
  {
    num: "04",
    name: "拱洞底座",
    desc: "直接回应发现 ②，给宠物穿行遮蔽与防踩踏安全区",
    accent: true,
  },
  {
    num: "05",
    name: "拴绳孔",
    desc: "直接回应发现 ①③，让久歇人手得到解放",
    accent: true,
  },
];

export function ChairCasePage() {
  const evolutionGallery = EVOLUTION_ROUNDS.map((item) => ({
    src: item.src,
    alt: item.alt,
    plateCode: item.round,
    caption: `${item.round} · ${item.title}：${item.alt.replace(/^第 \d 轮：/, "")}`,
  }));

  return (
    <MonographLayout
      slug="pet-bench"
      defaultBandTone="light"
      headline="推翻「给宠物加座」误判，把研究落成五个构件。"
      lead="SUTD 社会科学课 1 周城市设施课题，面向新加坡遛宠群体设计人宠共享公共座椅概念。初始预设想为宠物单独加座，但通过 10 位遛宠者访谈与宠物店田野核实，发现真正痛点在于遮阳、防踩踏与解放双手，于是推翻初案重译为五个实体功能构件。"
      heroCaption="课程交付概念图（由本人输出结构与材质描述、AI 生成渲染）"
      boundaryNote="本案为 1 周课程概念提案，无工程尺寸、无实物打样、无场地实测；原始访谈录音记录与田野日记已丢失，手绘终稿线稿为本人独立绘制。"
      chapters={CHAPTERS}
      ledger={[
        {
          label: "背景",
          value: "城市人宠共享公共座椅",
          sub: "SUTD 社会科学课期末作业（1 周）",
        },
        {
          label: "调研方式",
          value: "10 人访谈 + 宠物店田野",
          sub: "三段递进问题（现状 / 想象 / 量纲）",
        },
        {
          label: "形态与产出",
          value: "4 轮形态 · 手绘终稿 · 5 构件",
          sub: "概念效果图由 AI 按本人描述文生图生成",
        },
        {
          label: "案例价值",
          value: "用户研究向实体转译",
          sub: "展示如何用结构化提问推翻主观预设",
        },
      ]}
    >
      {/* Chapter 1: 3-Stage Interview Funnel */}
      <MonographBand id="chair-insight" tone="light">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          CHAPTER 01 · FIELD INTERVIEW FUNNEL
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
          如何破解「偏好太模糊」：三段递进提问推翻初始预设
        </h2>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="border-t border-[#15120F]/30 pt-4">
            <div className="font-mono text-[12px] font-bold text-[#3D3630]">
              提问 ① · 现状
            </div>
            <h3 className="mt-1.5 text-[18px] font-bold text-[#15120F]">
              遛宠途中是否有稳定歇脚点？
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.7] text-[#2E2823]">
              发现牵绳状态下无法双手腾空处理随身物品或饮水，解放双手是刚性高频需求。
            </p>
          </div>

          <div className="border-t-2 border-[#7A3B1E] pt-4">
            <div className="font-mono text-[12px] font-bold text-[#7A3B1E]">
              提问 ② · 想象
            </div>
            <h3 className="mt-1.5 text-[18px] font-bold text-[#15120F]">
              是否愿意与宠物共享同一遮蔽空间？
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.7] text-[#2E2823]">
              推翻「独立加座」假设：宠物不愿被孤立在陌生高台，而是倾向贴近主人脚边钻入下方庇护。
            </p>
          </div>

          <div className="border-t border-[#15120F]/30 pt-4">
            <div className="font-mono text-[12px] font-bold text-[#3D3630]">
              提问 ③ · 量纲
            </div>
            <h3 className="mt-1.5 text-[18px] font-bold text-[#15120F]">
              出行频率与单次停留时长？
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.7] text-[#2E2823]">
              将主观态度偏好转化为停留量纲参数，并走访本地宠物店核实常见牵绳与清洁约束。
            </p>
          </div>
        </div>
      </MonographBand>

      {/* Chapter 2: Travertine — 5 Components & Hand-Drawn Sketch + AI Render */}
      <MonographBand
        id="chair-sketch"
        tone="light"
        surface="alt"
      >
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          CHAPTER 02 · PHYSICAL TRANSLATION
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
          本人手绘终稿线稿与五个实体构件映射
        </h2>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {FIVE_COMPONENTS.map((comp) => (
            <div
              key={comp.num}
              className={cn(
                "pt-4 border-t",
                comp.accent
                  ? "border-t-2 border-[#7A3B1E]"
                  : "border-[#15120F]/25"
              )}
            >
              <div
                className={cn(
                  "font-mono text-[12px] font-bold tabular-nums",
                  comp.accent ? "text-[#7A3B1E]" : "text-[#3D3630]"
                )}
              >
                {comp.num}
              </div>
              <div className="mt-1.5 text-[17px] font-bold text-[#15120F]">
                {comp.name}
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.64] text-[#2E2823]">
                {comp.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <EditorialPlate
            src="/images/chair/chair_sketch.jpg"
            alt="本人手绘终稿线稿与功能标注"
            plateCode="DRAWING"
            caption="本人手绘终稿线稿：明确标注挂钩、遮阳、防踩踏、圆弧与易清洁约束。"
          />
          <EditorialPlate
            src="/images/chair/chair_final.jpg"
            alt="AI 文生图概念交付效果图"
            plateCode="CONCEPT RENDER"
            caption="AI 文生图概念渲染：基于左侧本人手绘终稿的结构与材质约束快速可视化。"
            cover
          />
        </div>
      </MonographBand>

      {/* Chapter 3: 4-Round Evolution Gallery & Honest Boundary */}
      <MonographBand id="chair-evolution" tone="light">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A3B1E]">
          CHAPTER 03 · 4-ROUND FORM EVOLUTION
        </div>
        <h2 className="mt-2 text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#15120F]">
          四轮形态演进之后，才是那张线稿
        </h2>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {EVOLUTION_ROUNDS.map((item, idx) => (
            <EditorialPlate
              key={item.round}
              src={item.src}
              alt={item.alt}
              plateCode={item.round}
              caption={`${item.round} · ${item.title}：${item.alt.replace(/^第 \d 轮：/, "")}`}
              gallery={evolutionGallery}
              initialGalleryIndex={idx}
            />
          ))}
        </div>

        <div className="mt-12 border-t border-[#15120F]/25 pt-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A3B1E] shrink-0">
            SCOPE BOUNDARY · 课程范围诚实声明
          </span>
          <p className="text-[14px] leading-[1.68] text-[#2E2823] max-w-[54em]">
            本案定位为支持性案例，用以证明从 10 人三段访谈与宠物店田野核实中推翻初始假设、并将研究发现转译为具体功能构件的方法能力；无工程尺寸、无实物打样、无场地实测，原始访谈录音记录与田野日记已丢失。
          </p>
        </div>
      </MonographBand>
    </MonographLayout>
  );
}
