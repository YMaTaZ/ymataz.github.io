# Design System: Yuan Ye Portfolio 2026 (`yuan-ye-portfolio`)

Derived from `ui-ux-pro-max` (`--variance 8 --motion 8 --density 4`), `impeccable` craft floor, `nano-banana-parallax` 3-plane depth architecture, and the `minimal-design` ruleset.

## Visual Direction
- **Pattern:** Scroll-Triggered Storytelling × Swiss Asymmetric Architectural Grid (12-column desktop / 6-column tablet / 4-column mobile).
- **Surface:** Pure Warm Rag Paper (`#EFEBE1`), Secondary Paper (`#E6E1D5`), Plate Bed (`#F8F5EE`), Darkroom Stage (`#1A1A1A`).
- **Typography:** Sans-serif first (`Instrument Sans` variable 400–700 + cross-platform Chinese sans-serif stack: `PingFang SC`, `DengXian`, `Hiragino Sans GB`, `Noto Sans SC`, `Microsoft YaHei`). Strictly **2 weights (`400` / `700`)** and **3 body sizes** (`24–28px` section headings, `15–16px` body & lists with `tabular-nums`, `13px` captions/meta — zero `<13px` text). `IBM Plex Mono` strictly reserved for Git commit logs, code identifiers, and measured HEX/contrast telemetry.
- **Solid WCAG AA Ink Tokens (computed on `#EFEBE1` / `#E6E1D5`):**
  - `--color-ink-title: #21201E` (`13.7:1` / `12.5:1`)
  - `--color-ink-sub: #2C2B28` (`11.8:1` / `10.7:1`)
  - `--color-ink-body: #353430` (`10.3:1` / `9.4:1`)
  - `--color-ink-muted: #57544D` (`6.35:1` / `5.79:1`)
  - `--color-accent: #A6342B` (`5.62:1` / `5.12:1` — strictly ≤ 8% screen area)
  - `--color-rule: #C3BEB2` / `--color-rule-mid: #D1CCC0` / `--color-rule-soft: #DDD8CC`
- **Geometry & Layering:** Zero border radius (`0px`), zero decorative static box shadows; hierarchy expressed purely through 1px–1.5px structural rules, scale contrast, and physical 3-plane Z-depth.
- **Motion System (`gsap` + `@gsap/react`):**
  - Hero 3-plane Z-sandwiched parallax (`z-far` Flow architectural plate + ambient daylight video, `z-mid-type` monumental `YUAN YE / 26`, `z-mid-artifacts` real KKH + EODD UI frames, `z-near` calm warm-paper thesis & primary CTA).
  - Sticky narrative + scrubbed `ParallaxWindow` overscan (`scale(1.12)`, `-6% -> +6%`) for visual plates ONLY — never parallax body copy.
  - Desktop fine-pointer clamped magnetic CTA (`<= 0.25`).
  - Full `gsap.matchMedia()` fallback to clean static layout on `<768px` and `prefers-reduced-motion: reduce`.
- **Accessibility:** Semantic headings (`h1 -> h2 -> h3`), WCAG 2.2 Focus Not Obscured (`scroll-padding-top: 76px`, high-contrast 2px focus ring), skip-to-content link, `@phosphor-icons/react` uniform stroke icons, ≥44px mobile touch targets, Lightbox focus trap & restoration.
