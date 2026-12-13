interface DraftingBlueprintSvgProps {
  progress: number;
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (p: number, start: number, span: number) => clamp01((p - start) / span);

// Positioned strictly cleanly around outer perimeter; zero wires cross inside any text box
const BOXES = [
  { x: 46, y: 76, w: 196, h: 82, code: "01", title: "多角色与媒介边界", meta: "DECISION + CONTEXT", t: 0.02 },
  { x: 358, y: 76, w: 196, h: 82, code: "02", title: "AI 广度收敛 20 -> 5", meta: "DIVERGE -> PRUNE", t: 0.22 },
  { x: 358, y: 242, w: 196, h: 82, code: "03", title: "四道可否决 UI 门禁", meta: "0PX · 400/700 · <=8%", t: 0.44 },
  { x: 46, y: 242, w: 196, h: 82, code: "04", title: "实证检验与无头验收", meta: "D=1.81 / WCAG AA", t: 0.64 },
] as const;

export function DraftingBlueprintSvg({
  progress,
  className = "",
}: DraftingBlueprintSvgProps) {
  const p = clamp01(progress);

  // Clean port-to-port orthogonal perimeter flow outside text boxes
  // Leg 1: Box 01 right (242,117) -> Box 02 left (358,117)
  // Leg 2: Box 02 bottom (456,158) -> Box 03 top (456,242)
  // Leg 3: Box 03 left (358,283) -> Box 04 right (242,283)
  // Leg 4: Box 04 top (144,242) -> Box 01 bottom (144,158)
  const leg1 = seg(p, 0.05, 0.22);
  const leg2 = seg(p, 0.27, 0.20);
  const leg3 = seg(p, 0.47, 0.22);
  const leg4 = seg(p, 0.69, 0.20);

  // Active drafting reticle tracks perimeter edges only (never inside a node header)
  let reticle: { x: number; y: number } | null = null;
  if (p > 0.05 && p < 0.89) {
    if (leg1 < 1) {
      reticle = { x: 242 + (358 - 242) * leg1, y: 117 };
    } else if (leg2 < 1) {
      reticle = { x: 456, y: 158 + (242 - 158) * leg2 };
    } else if (leg3 < 1) {
      reticle = { x: 358 - (358 - 242) * leg3, y: 283 };
    } else {
      reticle = { x: 144, y: 242 - (242 - 158) * leg4 };
    }
  }

  return (
    <svg
      viewBox="0 0 600 400"
      aria-label="交互设计闭环制图流程：界定约束、AI 发散收敛、硬门禁约束、实证检验"
      className={`w-full h-auto select-none ${className}`}
    >
      {/* Architectural cutting-mat registration border */}
      <g stroke="#EFEBE1" strokeOpacity="0.22" strokeWidth="1" fill="none">
        <rect x="24" y="24" width="552" height="352" />
        <line x1="24" y1="58" x2="576" y2="58" />
        <line x1="24" y1="342" x2="576" y2="342" />
        <line x1="300" y1="58" x2="300" y2="342" strokeDasharray="3 5" />
      </g>

      {/* Millimeter ruler ticks along top/bottom framing */}
      <g stroke="#EFEBE1" strokeOpacity="0.34" strokeWidth="1">
        {Array.from({ length: 24 }).map((_, i) => {
          const x = 36 + i * 23;
          const tall = i % 4 === 0 ? 10 : 5;
          return (
            <g key={i}>
              <line x1={x} y1={24} x2={x} y2={24 + tall} />
              <line x1={x} y1={376} x2={x} y2={376 - tall} />
            </g>
          );
        })}
      </g>

      {/* Coordinate labels */}
      <g
        fill="#C9C3B6"
        fontFamily="var(--font-mono)"
        fontSize="11"
        letterSpacing="0.06em"
      >
        <text x="36" y="46">SHEET / ATELIER-METHOD-04</text>
        <text x="424" y="46">SCALE 1:1 · REVERSIBLE</text>
        <text x="36" y="363">LOOP: DEFINE -&gt; CONVERGE -&gt; GATE -&gt; VERIFY</text>
      </g>

      {/* Faint ghost blueprint track between box edges */}
      <g stroke="#EFEBE1" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="4 6" fill="none">
        <line x1="242" y1="117" x2="358" y2="117" />
        <line x1="456" y1="158" x2="456" y2="242" />
        <line x1="358" y1="283" x2="242" y2="283" />
        <line x1="144" y1="242" x2="144" y2="158" />
      </g>

      {/* Scroll-Driven Vermilion Perimeter Edges */}
      <g stroke="#D9483B" strokeWidth="2.25" fill="none">
        <line x1="242" y1="117" x2="358" y2="117" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - leg1} />
        <line x1="456" y1="158" x2="456" y2="242" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - leg2} />
        <line x1="358" y1="283" x2="242" y2="283" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - leg3} />
        <line x1="144" y1="242" x2="144" y2="158" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - leg4} />
      </g>

      {/* 4 High-Contrast Architectural Method Nodes (all legible at baseline, brightening on reach) */}
      {BOXES.map((box) => {
        const active = seg(p, box.t, 0.14);
        const reached = active > 0.35;
        return (
          <g key={box.code} style={{ opacity: 0.78 + 0.22 * active }}>
            <rect
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              fill="#141311"
              stroke={reached ? "#EFEBE1" : "#8E897D"}
              strokeWidth="1"
            />
            <line
              x1={box.x}
              y1={box.y + 26}
              x2={box.x + box.w}
              y2={box.y + 26}
              stroke="#EFEBE1"
              strokeOpacity="0.26"
              strokeWidth="1"
            />
            <text
              x={box.x + 12}
              y={box.y + 17}
              fill="#E05246"
              fontFamily="var(--font-mono)"
              fontSize="11.5"
              fontWeight="700"
            >
              {box.code}
            </text>
            <text
              x={box.x + 38}
              y={box.y + 17}
              fill="#DCD7CC"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
            >
              {box.meta}
            </text>
            <text
              x={box.x + 12}
              y={box.y + 56}
              fill="#EFEBE1"
              fontFamily="var(--font-sans)"
              fontSize="14.5"
              fontWeight="700"
            >
              {box.title}
            </text>
          </g>
        );
      })}

      {/* Live Drafting Reticle Tracking Perimeter Edge */}
      {reticle && (
        <g transform={`translate(${reticle.x}, ${reticle.y})`}>
          <circle r="9" fill="none" stroke="#E05246" strokeOpacity="0.55" strokeWidth="1" />
          <circle r="4" fill="#E05246" stroke="#EFEBE1" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}
