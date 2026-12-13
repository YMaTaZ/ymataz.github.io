import { useId } from "react";

interface FinaleWordmarkSvgProps {
  progress: number;
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function FinaleWordmarkSvg({
  progress,
  className = "",
}: FinaleWordmarkSvgProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `wordmark-reveal-${uid}`;
  const hatchId = `wordmark-hatch-${uid}`;
  const p = clamp01(progress);
  const revealW = Math.round(p * 1440);

  return (
    <svg
      viewBox="0 0 1440 210"
      aria-label="YUAN YE 个人品牌字标"
      className={`w-full h-auto block select-none ${className}`}
    >
      <defs>
        <pattern
          id={hatchId}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <rect width="8" height="8" fill="#B53328" />
          <path
            d="M 0 4 L 8 4 M 4 0 L 4 8"
            stroke="#DF584B"
            strokeWidth="1.2"
          />
          <rect x="2" y="2" width="4" height="4" fill="none" stroke="#7A2018" strokeWidth="0.7" />
        </pattern>
        <clipPath id={clipId}>
          <rect x="0" y="0" width={revealW} height="210" />
        </clipPath>
      </defs>

      {/* Architectural outline blueprint letterforms (always cleanly legible as drafting guide) */}
      <text
        x="720"
        y="168"
        textAnchor="middle"
        fill="#1E1816"
        stroke="#E05246"
        strokeOpacity="0.38"
        strokeWidth="1.25"
        fontFamily="var(--font-sans)"
        fontWeight="700"
        fontSize="196"
        letterSpacing="18"
      >
        YUAN YE
      </text>

      {/* Progressive Scroll-Revealed Vermilion Hatch Drafting Wordmark */}
      <g clipPath={`url(#${clipId})`}>
        <text
          x="720"
          y="168"
          textAnchor="middle"
          fill={`url(#${hatchId})`}
          stroke="#E05246"
          strokeOpacity="0.45"
          strokeWidth="1"
          fontFamily="var(--font-sans)"
          fontWeight="700"
          fontSize="196"
          letterSpacing="18"
        >
          YUAN YE
        </text>
      </g>

      {/* Baseline architectural hairline + active reveal drafting hairline */}
      <line x1="0" y1="194" x2="1440" y2="194" stroke="#EFEBE1" strokeOpacity="0.22" strokeWidth="1" />
      <line x1="0" y1="194" x2={revealW} y2="194" stroke="#E05246" strokeWidth="2" />
      {p > 0.02 && p < 0.995 && (
        <g>
          <line
            x1={revealW}
            y1="14"
            x2={revealW}
            y2="198"
            stroke="#E05246"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <circle cx={revealW} cy="194" r="4" fill="#E05246" stroke="#EFEBE1" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}
