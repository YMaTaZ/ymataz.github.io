import { useRef, useState } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  DownloadSimple,
  SlidersHorizontal,
} from "@phosphor-icons/react";
import {
  CAPABILITIES,
  DOWNLOAD_ASSETS,
  PROFILE,
  PROOF_METRICS,
} from "../data/profile";
import { PROJECTS } from "../data/projects";
import {
  DepthLayer,
  MagneticControl,
  ParallaxWindow,
} from "../components/Parallax";
import { Plate } from "../components/Plate";
import { EmailCopyButton } from "../components/EmailCopyButton";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const farLayerRef = useRef<HTMLDivElement>(null);
  const typeLayerRef = useRef<HTMLDivElement>(null);
  const artifactsRef = useRef<HTMLDivElement>(null);
  const pointerShiftRef = useRef<HTMLDivElement>(null);
  const daylightBeamRef = useRef<HTMLDivElement>(null);
  const [splitPos, setSplitPos] = useState(52);

  const kkh = PROJECTS[0];
  const eodd = PROJECTS[1];
  const md = PROJECTS[2];
  const digest = PROJECTS[3];
  const chair = PROJECTS[4];
  const portfolioPdf = DOWNLOAD_ASSETS[0];

  useGSAP(
    () => {
      const hero = heroRef.current;
      const far = farLayerRef.current;
      const typeLayer = typeLayerRef.current;
      const artifacts = artifactsRef.current;
      const pointerShift = pointerShiftRef.current;
      const beam = daylightBeamRef.current;
      if (!hero || !far || !typeLayer || !artifacts) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (beam) {
            gsap.fromTo(
              beam,
              { xPercent: -4, yPercent: -2, opacity: 0.42 },
              {
                xPercent: 5,
                yPercent: 3,
                opacity: 0.65,
                duration: 11,
                ease: "sine.inOut",
                repeat: -1,
                yoyo: true,
              }
            );
          }
          gsap.fromTo(
            far,
            { yPercent: 0 },
            {
              yPercent: 14,
              ease: "none",
              scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );

          gsap.fromTo(
            typeLayer,
            { yPercent: 0 },
            {
              yPercent: 7,
              ease: "none",
              scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );

          gsap.fromTo(
            artifacts,
            { yPercent: 0 },
            {
              yPercent: -7,
              ease: "none",
              scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );

          if (pointerShift) {
            const xTo = gsap.quickTo(pointerShift, "x", {
              duration: 0.6,
              ease: "power2.out",
            });
            const yTo = gsap.quickTo(pointerShift, "y", {
              duration: 0.6,
              ease: "power2.out",
            });

            const onMove = (e: PointerEvent) => {
              if (e.pointerType !== "mouse") return;
              const nx = e.clientX / window.innerWidth - 0.5;
              const ny = e.clientY / window.innerHeight - 0.5;
              xTo(-nx * 14);
              yTo(-ny * 10);
            };

            const onLeave = () => {
              xTo(0);
              yTo(0);
            };

            hero.addEventListener("pointermove", onMove);
            hero.addEventListener("pointerleave", onLeave);
            return () => {
              hero.removeEventListener("pointermove", onMove);
              hero.removeEventListener("pointerleave", onLeave);
            };
          }
        }
      );
    },
    { scope: heroRef }
  );

  return (
    <div>
      {/* ====================================================================
          HERO: 3-Plane 2.5D Z-Sandwiched Swiss Depth Stage
          ==================================================================== */}
      <section
        ref={heroRef}
        aria-label="首屏作品导览"
        className="relative min-h-[100dvh] w-full overflow-hidden border-b border-rule flex flex-col justify-between pt-14"
      >
        {/* z-far: Flow 2K architectural plate + GPU-composited daylight drift */}
        <div
          ref={farLayerRef}
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none"
        >
          <img
            src="/images/flow/hero-depth.jpeg"
            alt=""
            fetchPriority="high"
            loading="eager"
            decoding="sync"
            className="w-full h-full object-cover object-center opacity-80"
          />
          <div
            ref={daylightBeamRef}
            className="hidden md:block absolute -inset-[12%] pointer-events-none will-change-transform"
            style={{
              background:
                "linear-gradient(128deg, rgba(255,252,244,0.38) 0%, rgba(255,252,244,0.06) 38%, rgba(33,32,30,0.06) 56%, rgba(239,235,225,0) 80%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, #EFEBE1 0%, rgba(239,235,225,0.95) 38%, rgba(239,235,225,0.68) 68%, rgba(239,235,225,0.30) 100%)",
            }}
          />
        </div>

        {/* z-mid-type: Monumental sans-serif display layer behind artifacts */}
        <div
          ref={typeLayerRef}
          aria-hidden="true"
          className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-3 sm:pt-5 pointer-events-none select-none"
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-ink-title/20 pb-2">
            <span className="text-[13px] font-bold tracking-wide text-ink-title whitespace-nowrap">
              交互设计作品集 · {PROFILE.year}
            </span>
            <span className="text-[13px] font-bold tabular-nums text-ink-muted whitespace-nowrap">
              <span className="sm:hidden">SUTD HCD</span>
              <span className="hidden sm:inline">SUTD HUMAN-CENTERED DESIGN</span>
            </span>
          </div>
          <div className="mt-2 flex items-start justify-between gap-4">
            <div className="text-[clamp(3.2rem,min(10.5vw,13dvh),9.5rem)] font-bold leading-[0.86] tracking-[-0.055em] text-ink-title/90">
              YUAN YE
            </div>
            <div className="text-[clamp(3.2rem,min(10.5vw,13dvh),9.5rem)] font-bold leading-[0.86] tracking-[-0.06em] text-ink-title/85 tabular-nums">
              26
            </div>
          </div>
        </div>

        {/* z-mid-artifacts + z-near foreground thesis */}
        <div className="relative z-20 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-8 sm:pb-10 lg:pb-12 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          {/* z-near: Left Foreground Thesis & Primary Action */}
          <div className="lg:col-span-6 order-2 lg:order-1 bg-paper/90 lg:bg-transparent p-4 sm:p-5 lg:p-0 border border-rule lg:border-0">
            <div className="w-10 h-1 bg-accent mb-4" aria-hidden="true" />
            <h1
              className="text-[clamp(1.65rem,min(3vw,4.3dvh),2.65rem)] font-bold leading-[1.18] tracking-[-0.02em] text-ink-title"
              style={{ textWrap: "balance" }}
            >
              {PROFILE.headline}
            </h1>
            <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.65] text-ink-body prose-measure">
              {PROFILE.name} · {PROFILE.education}（{PROFILE.graduation}）· 主投{" "}
              <b className="text-accent whitespace-nowrap">{PROFILE.role}</b>
              ，延伸覆盖 UI 量化规范与 AI 协同前端原型。
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <MagneticControl>
                <a href="#featured-work" className="swiss-btn-primary">
                  <span>浏览 5 项案例</span>
                  <ArrowDown size={16} weight="bold" aria-hidden="true" />
                </a>
              </MagneticControl>
              <a
                href={portfolioPdf.href}
                download={portfolioPdf.filename}
                className="swiss-btn-secondary"
              >
                <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                <span>下载 2026 PDF 作品集</span>
              </a>
            </div>
          </div>

          {/* z-mid-artifacts: Overlapping Z-sandwiched real work UI frames */}
          <div
            ref={artifactsRef}
            className="lg:col-span-6 order-1 lg:order-2 lg:-mt-20"
          >
            <div ref={pointerShiftRef} className="relative">
              <Link
                to="/work/kkh"
                data-hero-kkh="true"
                aria-label="查看主力案例 01：KKH PREMs 患者体验看板"
                className="group block border border-ink-title bg-plate p-1.5 sm:p-2 transition-colors hover:border-accent"
              >
                <div
                  data-hero-kkh-caption="true"
                  className="mb-1.5 pb-1.5 border-b border-rule-soft px-1 flex items-center justify-between gap-2 text-[13px]"
                >
                  <span className="font-bold text-ink-title">
                    01 · KKH PREMs 患者体验看板（主力案例）
                  </span>
                  <span className="text-accent font-bold inline-flex items-center gap-1 shrink-0">
                    <span>查看拆解</span>
                    <ArrowRight size={13} weight="bold" aria-hidden="true" />
                  </span>
                </div>
                <div className="overflow-hidden border border-rule-soft">
                  <img
                    src="/images/kkh/03-px-dashboard-focus.jpg"
                    alt="KKH 患者体验量化洞察首屏脱敏原型"
                    fetchPriority="high"
                    loading="eager"
                    decoding="sync"
                    className="w-full h-auto aspect-[16/10] object-cover object-top block transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                  />
                </div>
              </Link>

              <Link
                to="/work/eodd"
                data-hero-eodd="true"
                aria-label="查看案例 02：EODD 可解释多智能体决策界面"
                className="hidden sm:block group sm:mt-3 lg:mt-0 lg:absolute lg:-bottom-4 lg:-left-5 w-full sm:w-[46%] lg:w-[42%] border border-paper/30 bg-stage-dark p-1.5 transition-colors hover:border-accent"
              >
                <div className="overflow-hidden">
                  <img
                    src="/images/eodd/eodd-blackbox-open-focus.png"
                    alt="EODD 可解释多智能体决策界面暗房截图"
                    fetchPriority="high"
                    loading="eager"
                    className="w-full h-auto aspect-[16/9] object-cover block transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-1 px-0.5 flex items-center justify-between text-[13px] text-paper">
                  <span className="font-bold truncate">02 · EODD 决策轨迹</span>
                  <span className="text-paper/80 tabular-nums shrink-0">d=1.81</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          PROOF STRIP & 4 CAPABILITY PILLARS
          ==================================================================== */}
      <section className="border-b border-rule bg-paper">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-rule">
            <div className="lg:col-span-7">
              <h2 className="text-[24px] sm:text-[28px] font-bold leading-[1.25] tracking-[-0.015em] text-ink-title">
                {PROFILE.thesis}
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] leading-[1.65] text-ink-body">
                {PROFILE.bio}
              </p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            {PROOF_METRICS.map((m, idx) => (
              <div
                key={m.value}
                className={`border-t-[2px] pt-4 ${
                  idx === 1 ? "border-accent" : "border-ink-title"
                }`}
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[32px] sm:text-[38px] font-bold leading-none tracking-[-0.03em] text-ink-title tabular-nums">
                    {m.value}
                  </span>
                  {m.unit && (
                    <span className="text-[18px] font-bold text-accent tabular-nums">
                      / {m.unit}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-[14px] font-bold text-ink-sub">
                  {m.label}
                </div>
                <p className="mt-1.5 text-[15px] leading-[1.58] text-ink-body">
                  {m.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-rule grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.code}
                className={`border-t pt-3 ${
                  cap.tag === "主力" ? "border-accent border-t-2" : "border-rule"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2 text-[13px] font-bold">
                  <span className="text-ink-muted tabular-nums">
                    {cap.code}
                  </span>
                  {cap.tag && (
                    <span
                      className={
                        cap.tag === "主力" ? "text-accent" : "text-ink-title"
                      }
                    >
                      {cap.tag}
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 text-[16px] font-bold text-ink-title">
                  {cap.title}
                </h3>
                <p className="mt-1 text-[14px] leading-[1.55] text-ink-body">
                  {cap.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          FEATURED 01: KKH PREMs (Sticky Narrative + Parallax Windows)
          ==================================================================== */}
      <section
        id="featured-work"
        className="border-b border-rule bg-paper"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-6">
              <div className="border-t-[2px] border-accent pt-4">
                <div className="flex items-center justify-between text-[13px] font-bold tabular-nums">
                  <span className="text-ink-muted">
                    {kkh.num} · {kkh.category}
                  </span>
                  <span className="text-accent">{kkh.featuredLabel}</span>
                </div>
                <h2
                  className="mt-3 text-[25px] sm:text-[30px] font-bold leading-[1.24] tracking-[-0.02em] text-ink-title"
                  style={{ textWrap: "balance" }}
                >
                  {kkh.title}
                </h2>
                <p className="mt-4 text-[15px] leading-[1.68] text-ink-body">
                  {kkh.summary}
                </p>
              </div>

              <dl className="border-t border-rule pt-4 space-y-3 text-[14px]">
                <div className="flex justify-between gap-4 border-b border-rule-soft pb-2">
                  <dt className="text-ink-muted font-bold">研究规模</dt>
                  <dd className="text-ink-title font-bold tabular-nums">
                    2 场深访（34m + 54m）· 辅助问卷 n=2
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-rule-soft pb-2">
                  <dt className="text-ink-muted font-bold">方案发散收敛</dt>
                  <dd className="text-ink-title font-bold tabular-nums">
                    AI 20 案筛为 5 个并行轻工具
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-rule-soft pb-2">
                  <dt className="text-ink-muted font-bold">交付状态</dt>
                  <dd className="text-ink-title font-bold">{kkh.outcome}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-3">
                <Link to={kkh.path} className="swiss-btn-primary">
                  <span>进入完整案例拆解</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
                {kkh.liveUrl && (
                  <a
                    href={kkh.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swiss-btn-secondary"
                  >
                    <span>在线脱敏工具站</span>
                    <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-8">
              <div className="border-t-[1.5px] border-rule pt-3">
                <ParallaxWindow className="border border-rule-mid bg-plate p-3">
                  <img
                    src="/images/kkh/03-px-dashboard-focus.jpg"
                    alt="KKH 患者体验量化洞察首屏交互界面"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto block"
                  />
                </ParallaxWindow>
                <p className="mt-2.5 text-[13px] text-ink-body">
                  <b>改版后首屏降维：</b>4 项单栏联动筛选 + 单深蓝主 KPI（72.1% Top Box）+ 2,847 份响应样本前置，满足 5 分钟晨会速读。
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Plate
                  src="/images/kkh/a5-huddle-card-spec.png"
                  alt="方案 02 双面 A5 晨会速查卡原稿正反面"
                  caption="方案 02（主推）：A5 晨会速查卡原稿正反面（原型示意数据），正面单趋势与警戒项，背面 30 秒开口话术。"
                />
                <Plate
                  src="/images/kkh/01-prems-site.png"
                  alt="KKH PREMs 工具站入口首页"
                  caption="线上工具站入口：Read → Understand → Act 三步动线直接对接线下纸面打印清单。"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          FLOW EDITORIAL DEPTH BAND: Screen-to-Paper Bridge
          ==================================================================== */}
      <section
        aria-label="方法论转场说明"
        className="relative border-b border-rule overflow-hidden bg-paper-alt"
      >
        <ParallaxWindow
          shiftPercent={8}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <img
            src="/images/flow/transition-paper.jpeg"
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-right opacity-85"
          />
        </ParallaxWindow>
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, #EFEBE1 0%, rgba(239,235,225,0.96) 46%, rgba(239,235,225,0.55) 75%, rgba(239,235,225,0.18) 100%)",
          }}
        />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <div className="max-w-[540px]">
            <h2 className="text-[24px] sm:text-[28px] font-bold leading-[1.28] text-ink-title">
              真实工作现场往往在屏幕之外：让线上工具在交棒时刻主动退场。
            </h2>
            <p className="mt-3 text-[15px] leading-[1.68] text-ink-body">
              无论是医院病区的 5 分钟无屏晨会，还是高风险 AI 的人工复核决策，好的交互设计不是把页面堆满功能，而是精准定义「系统何时推进、人类何时接手」。
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          FEATURED 02: EODD (Sticky Narrative + Darkroom Parallax Windows)
          ==================================================================== */}
      <section className="border-b border-rule bg-paper">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-6">
              <div className="border-t-[2px] border-ink-title pt-4">
                <div className="flex items-center justify-between text-[13px] font-bold tabular-nums">
                  <span className="text-ink-muted">
                    {eodd.num} · {eodd.category}
                  </span>
                  <span className="text-ink-title">{eodd.stage}</span>
                </div>
                <h2 className="mt-3 text-[26px] sm:text-[32px] font-bold leading-[1.22] tracking-[-0.02em] text-ink-title">
                  {eodd.title}
                </h2>
                <p className="mt-4 text-[15px] leading-[1.68] text-ink-body">
                  {eodd.summary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-rule pt-4">
                <div className="border-t-2 border-accent pt-2">
                  <div className="text-[28px] font-bold text-accent tabular-nums leading-none">
                    d = 1.81
                  </div>
                  <div className="mt-1.5 text-[13px] font-bold text-ink-title">
                    决策轨迹质量（p&lt;.001）
                  </div>
                </div>
                <div className="border-t border-ink-title pt-2">
                  <div className="text-[28px] font-bold text-ink-title tabular-nums leading-none">
                    p = .37
                  </div>
                  <div className="mt-1.5 text-[13px] font-bold text-ink-body">
                    心理负担无显著增负
                  </div>
                </div>
              </div>

              <p className="text-[13px] text-ink-muted">
                本人职责：{eodd.role}。团队合作论文投稿 Design Science Journal 审稿中。
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link to={eodd.path} className="swiss-btn-primary">
                  <span>进入实验与轨迹交互</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
                {eodd.liveUrl && (
                  <a
                    href={eodd.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swiss-btn-secondary"
                  >
                    <span>团队线上站</span>
                    <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-8">
              <div className="border-t-[1.5px] border-rule pt-3">
                <ParallaxWindow className="border border-rule-mid bg-stage-dark p-3">
                  <img
                    src="/images/eodd/eodd-blackbox-open-focus.png"
                    alt="EODD 个人重制交互阅读站：剖开黑盒展示四角色卡片"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto block"
                  />
                </ParallaxWindow>
                <p className="mt-2.5 text-[13px] text-ink-body">
                  <b>「打开黑盒」交互阅读站（个人重制）：</b>点击剖开 4 角色职责卡，在长推理链中按需展开薄弱步骤，兼顾审计精度与阅读负担。
                </p>
              </div>

              <Plate
                src="/images/eodd/eodd-trace-compare-ui.png"
                alt="单体黑盒输出与 EODD 四字段轨迹折叠对照"
                caption="黑盒（左）vs 四字段轨迹手风琴（右）：显性假设标红高亮，给高风险决策者提供精准的驳回抓手。"
                dark
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          03 minimal-design: Interactive Before/After Split-Wipe Showcase
          ==================================================================== */}
      <section className="border-b border-rule bg-paper-alt/50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="text-[13px] font-bold text-ink-muted tabular-nums">
                {md.num} · {md.category}
              </div>
              <h2 className="text-[26px] sm:text-[32px] font-bold leading-[1.22] tracking-[-0.02em] text-ink-title">
                把审美写成硬门禁：本作品集网站就是第 1 套完整落地自证。
              </h2>
              <p className="text-[15px] leading-[1.68] text-ink-body">
                {md.summary}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to={md.path} className="swiss-btn-primary">
                  <span>进入规则与反模式实验室</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
                {md.repoUrl && (
                  <a
                    href={md.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swiss-btn-secondary"
                  >
                    <span>GitHub 仓库</span>
                    <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            {/* Interactive Split-Wipe Comparison */}
            <div className="lg:col-span-7">
              <div className="border-t-[1.5px] border-ink-title pt-3">
                <div className="relative border border-rule bg-plate overflow-hidden select-none min-h-[290px] sm:min-h-[310px]">
                  {/* Right / Base Layer: Rule-Compliant Interface */}
                  <div className="p-5 sm:p-7 bg-paper h-full flex flex-col justify-between min-h-[290px] sm:min-h-[310px]">
                    <div className="flex items-center justify-between border-b border-rule pb-3">
                      <span className="text-[14px] font-bold text-ink-title">
                        ✓ 通过 · minimal-design 规则态
                      </span>
                      <span className="text-[13px] font-bold text-ink-muted tabular-nums">
                        对比度 ≥ 9.4:1 · 强调色 ≤ 8%
                      </span>
                    </div>

                    <div className="my-5 space-y-3">
                      <div className="border-t-[1.5px] border-ink-title bg-plate p-4 border-x border-b border-rule-mid">
                        <div className="text-[16px] font-bold text-ink-title">
                          审批单状态 · 等待人工复核
                        </div>
                        <div className="mt-1 text-[14px] text-ink-body tabular-nums">
                          提交于 2026-06-19 15:15 · 实色墨阶清晰易读
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="px-3.5 py-1.5 border border-rule bg-plate text-[14px] text-ink-title">
                          筛选
                        </span>
                        <span className="px-3.5 py-1.5 border border-rule bg-plate text-[14px] text-ink-title">
                          导出
                        </span>
                        <span className="px-4 py-1.5 bg-accent text-paper text-[14px] font-bold">
                          唯一主动作 · 新增记录
                        </span>
                      </div>
                    </div>

                    <div className="text-[13px] text-ink-muted">
                      统一 0px 直角骨架 · 双字重（400/700）· 纯线条与留白分层
                    </div>
                  </div>

                  {/* Left / Clipped Overlay: Anti-Pattern Failures */}
                  <div
                    className="absolute inset-0 p-5 sm:p-7 bg-[#E6E1D5] flex flex-col justify-between"
                    style={{
                      clipPath: `inset(0 ${100 - splitPos}% 0 0)`,
                    }}
                  >
                    <div className="flex items-center justify-between border-b border-accent pb-3">
                      <span className="text-[14px] font-bold text-accent">
                        ✕ 拒绝 · 常见失控病灶
                      </span>
                      <span className="text-[13px] font-bold text-accent tabular-nums">
                        低对比 2.1:1 · 强调色超标
                      </span>
                    </div>

                    <div className="my-5 space-y-3">
                      <div
                        className="p-4 bg-[#EFEBE1]"
                        style={{
                          borderRadius: "14px",
                          boxShadow: "0 8px 20px rgba(26,26,26,0.16)",
                        }}
                      >
                        <div
                          className="text-[16px]"
                          style={{ color: "rgba(26,26,26,0.28)" }}
                        >
                          审批单状态 · 等待人工复核
                        </div>
                        <div
                          className="mt-1 text-[14px]"
                          style={{ color: "rgba(26,26,26,0.22)" }}
                        >
                          提交于 2026-06-19 15:15 · 浅灰字难以辨认
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className="px-3 py-1.5 bg-accent text-paper text-[14px] font-bold"
                          style={{ borderRadius: "16px" }}
                        >
                          筛选
                        </span>
                        <span
                          className="px-3 py-1.5 bg-accent text-paper text-[14px] font-bold"
                          style={{ borderRadius: "4px" }}
                        >
                          导出
                        </span>
                        <span
                          className="px-3 py-1.5 bg-accent text-paper text-[14px] font-bold"
                          style={{ borderRadius: "10px" }}
                        >
                          编辑
                        </span>
                        <span className="px-3 py-1.5 bg-accent text-paper text-[14px] font-bold">
                          新增
                        </span>
                      </div>
                    </div>

                    <div className="text-[13px] text-ink-body">
                      四角半径漂移 + 四红按钮失焦 + 多层投影脏污
                    </div>
                  </div>

                  {/* Vertical Divider Hairline */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-[2px] bg-ink-title pointer-events-none"
                    style={{ left: `${splitPos}%` }}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                  <label
                    htmlFor="home-md-split"
                    className="inline-flex items-center gap-2 text-[13px] font-bold text-ink-title"
                  >
                    <SlidersHorizontal size={15} weight="bold" aria-hidden="true" />
                    <span>拖动对照反模式与规则态（{splitPos}%）</span>
                  </label>
                  <input
                    id="home-md-split"
                    type="range"
                    min={10}
                    max={90}
                    value={splitPos}
                    onChange={(e) => setSplitPos(Number(e.target.value))}
                    className="w-full sm:w-56 accent-accent cursor-pointer min-h-[44px] sm:min-h-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          04 & 05: Asymmetric Swiss Editorial Dual Column
          ==================================================================== */}
      <section className="border-b border-rule bg-paper">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* 04 Cyber Newspaper */}
            <article className="lg:col-span-7 border-t-[1.5px] border-ink-title pt-5 flex flex-col gap-5">
              <div className="flex items-center justify-between text-[13px] font-bold text-ink-muted tabular-nums">
                <span>
                  {digest.num} · {digest.category}
                </span>
                <span>{digest.period}</span>
              </div>
              <h2 className="text-[24px] sm:text-[28px] font-bold leading-[1.25] text-ink-title">
                {digest.title}
              </h2>
              <p className="text-[15px] leading-[1.65] text-ink-body">
                {digest.summary}
              </p>
              <DepthLayer offsetPx={14}>
                <Plate
                  src="/images/digest/digest-issue-20261009-print.jpg"
                  fullSrc="/images/digest/digest-issue-20261009.png"
                  alt="AI 开源日报 2026-10-09 真实成稿长图"
                  caption="真实成稿（2026-10-09）：8 源抓取去重并流式生成，点击放大可 1:1 审阅 2000px 原图。"
                />
              </DepthLayer>
              <div>
                <Link to={digest.path} className="swiss-btn-secondary">
                  <span>查看异常态交互与工程详情</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {/* 05 Pet Bench */}
            <article className="lg:col-span-5 border-t-[1.5px] border-rule pt-5 flex flex-col gap-5 lg:mt-16">
              <div className="flex items-center justify-between text-[13px] font-bold text-ink-muted tabular-nums">
                <span>
                  {chair.num} · {chair.category}
                </span>
                <span>{chair.stage}</span>
              </div>
              <h2 className="text-[24px] sm:text-[28px] font-bold leading-[1.25] text-ink-title">
                {chair.title}
              </h2>
              <p className="text-[15px] leading-[1.65] text-ink-body">
                {chair.summary}
              </p>
              <Plate
                src="/images/chair/chair_final.jpg"
                alt="人宠共享公共座椅概念交付效果图"
                caption="基于本人手绘终稿线稿与 10 人访谈转译的 5 个构件约束生成的概念图。"
              />
              <div>
                <Link to={chair.path} className="swiss-btn-secondary">
                  <span>查看 4 轮形态演进</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ====================================================================
          CLOSING ATELIER FINALE & DUAL PDF DOWNLOADS
          ==================================================================== */}
      <section className="relative overflow-hidden bg-paper-alt">
        <ParallaxWindow
          shiftPercent={6}
          className="hidden lg:block absolute inset-y-0 right-0 w-[60%] pointer-events-none"
        >
          <img
            src="/images/flow/closing-atelier.jpeg"
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-right"
          />
        </ParallaxWindow>
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, #E6E1D5 0%, #E6E1D5 42%, rgba(230,225,213,0.78) 68%, rgba(230,225,213,0.12) 100%)",
          }}
        />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="max-w-[600px] border-t-[2px] border-accent pt-5">
            <h2 className="text-[28px] sm:text-[34px] font-bold leading-[1.2] text-ink-title">
              从业务界定到可运行原型，每一步皆可验证。
            </h2>
            <p className="mt-4 text-[15px] leading-[1.68] text-ink-body">
              如果您需要更完整的书面归档或专项用户研究细节，可直接下载以下两份完整 PDF 文档，或通过邮箱联系沟通面试与团队协作。
            </p>

            <div className="mt-6 flex flex-col gap-3">
              {DOWNLOAD_ASSETS.map((doc) => (
                <a
                  key={doc.id}
                  href={doc.href}
                  download={doc.filename}
                  className="min-h-[52px] px-4 py-3 border border-ink-title bg-plate flex items-center justify-between gap-4 hover:border-accent hover:bg-paper transition-colors"
                >
                  <div>
                    <div className="text-[15px] font-bold text-ink-title">
                      {doc.title}
                    </div>
                    <div className="text-[13px] text-ink-muted tabular-nums">
                      {doc.pages} · {doc.size}
                    </div>
                  </div>
                  <DownloadSimple
                    size={20}
                    weight="bold"
                    className="text-accent shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-rule flex flex-wrap items-center justify-between gap-4">
              <EmailCopyButton />
              <Link to="/about" className="swiss-link text-[15px] font-bold">
                查看个人能力与边界总表 →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
