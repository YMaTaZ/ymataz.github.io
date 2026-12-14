import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight } from "@phosphor-icons/react";
import { ARCH_MEDIA } from "@/data/architectural";
import { PROFILE } from "@/data/profile";
import { soundEngine } from "@/lib/soundEngine";
import { cn } from "@/lib/utils";
import { useRouteTransition } from "@/components/arch/RouteTransitionCurtain";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

interface HeroScrollCanvasProps {
  onExplore: () => void;
}

interface DustMote {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  scaleExtra = 1
) {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) return;
  const scale = Math.max(dstW / srcW, dstH / srcH) * scaleExtra;
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const dx = (dstW - drawW) * 0.5;
  const dy = (dstH - drawH) * 0.5;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

export function HeroScrollCanvas({ onExplore }: HeroScrollCanvasProps) {
  const { isReducedMotion } = useSmoothScroll();
  const { navigateWithCurtain } = useRouteTransition();

  const sectionRef = useRef<HTMLElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const layer1Ref = useRef<HTMLDivElement>(null);
  const layer2Ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const daylightWashRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0.5, y: 0.45, active: false });
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(ARCH_MEDIA.heroFrameCount).fill(null)
  );
  const posterRef = useRef<HTMLImageElement | null>(null);
  const fallbackPosterRef = useRef<HTMLImageElement | null>(null);

  const [revealed, setRevealed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const [portalFailed, setPortalFailed] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [framesDecoded, setFramesDecoded] = useState(0);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setRevealed(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Viewport visibility gate for dust mote animation loop
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Load heroPoster + local fallback immediately, then progressively decode 84 WebP frames (even first, then odd)
  useEffect(() => {
    let cancelled = false;

    const loadFallback = () => {
      const fb = new Image();
      fb.decoding = "async";
      fb.onload = () => {
        if (!cancelled && fb.naturalWidth > 0) {
          fallbackPosterRef.current = fb;
          drawFrameAtProgress(progressRef.current);
        }
      };
      fb.src = "/images/flow/hero-depth.jpeg";
    };

    const posterImg = new Image();
    posterImg.decoding = "async";
    posterImg.onload = () => {
      if (!cancelled && posterImg.naturalWidth > 0) {
        posterRef.current = posterImg;
        drawFrameAtProgress(progressRef.current);
      }
    };
    posterImg.onerror = loadFallback;
    posterImg.src = ARCH_MEDIA.heroPoster;

    if (!isDesktop || isReducedMotion) {
      return () => {
        cancelled = true;
      };
    }

    const indices: number[] = [];
    for (let i = 0; i < ARCH_MEDIA.heroFrameCount; i += 2) indices.push(i);
    for (let i = 1; i < ARCH_MEDIA.heroFrameCount; i += 2) indices.push(i);

    let cursor = 0;
    const CONCURRENCY = 6;

    const spawnNext = () => {
      if (cancelled || cursor >= indices.length) return;
      const idx = indices[cursor++];
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        const finishDecode = () => {
          if (cancelled || img.naturalWidth === 0) return;
          framesRef.current[idx] = img;
          setFramesDecoded((c) => c + 1);
          if (Math.abs(idx / (ARCH_MEDIA.heroFrameCount - 1) - progressRef.current) < 0.08) {
            drawFrameAtProgress(progressRef.current);
          }
          spawnNext();
        };
        if (typeof img.decode === "function") {
          img.decode().then(finishDecode).catch(finishDecode);
        } else {
          finishDecode();
        }
      };
      img.onerror = () => {
        if (!cancelled) spawnNext();
      };
      img.src = ARCH_MEDIA.heroFrames[idx];
    };

    for (let w = 0; w < CONCURRENCY; w++) {
      spawnNext();
    }

    return () => {
      cancelled = true;
    };
  }, [isDesktop, isReducedMotion]);

  const drawFrameAtProgress = (p: number) => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0E0D0C";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const frameIdx = Math.min(
      ARCH_MEDIA.heroFrameCount - 1,
      Math.max(0, Math.round(p * (ARCH_MEDIA.heroFrameCount - 1)))
    );

    let chosen: HTMLImageElement | null = framesRef.current[frameIdx];
    if (!chosen) {
      for (let offset = 1; offset < ARCH_MEDIA.heroFrameCount; offset++) {
        if (frameIdx - offset >= 0 && framesRef.current[frameIdx - offset]) {
          chosen = framesRef.current[frameIdx - offset];
          break;
        }
        if (
          frameIdx + offset < ARCH_MEDIA.heroFrameCount &&
          framesRef.current[frameIdx + offset]
        ) {
          chosen = framesRef.current[frameIdx + offset];
          break;
        }
      }
    }

    const img = chosen || posterRef.current || fallbackPosterRef.current;
    if (img && img.naturalWidth > 0) {
      drawCoverImage(
        ctx,
        img,
        img.naturalWidth,
        img.naturalHeight,
        canvas.width,
        canvas.height,
        1 + p * 0.045
      );
    } else {
      const grad = ctx.createRadialGradient(
        canvas.width * 0.72,
        canvas.height * 0.36,
        canvas.width * 0.04,
        canvas.width * 0.55,
        canvas.height * 0.5,
        canvas.width * 0.75
      );
      grad.addColorStop(0, "rgba(216,138,102,0.22)");
      grad.addColorStop(0.42, "rgba(146,75,43,0.10)");
      grad.addColorStop(1, "rgba(14,13,12,1)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  // GSAP ScrollTrigger scrub 0 -> 1 driving Layer 0 frames + Layer 1/2 parallax + Act II travertine daylight wash
  useEffect(() => {
    drawFrameAtProgress(0);
    if (!isDesktop || isReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          setHasScrolled(p > 0.02);
          drawFrameAtProgress(p);

          if (videoRef.current) {
            const vidOpacity = p <= 0.02 ? 1 : Math.max(0, 1 - (p - 0.02) / 0.07);
            videoRef.current.style.opacity = String(vidOpacity);
          }

          if (layer1Ref.current) {
            layer1Ref.current.style.transform = `translate3d(0, ${(-p * 36).toFixed(2)}px, 0)`;
          }
          if (layer2Ref.current) {
            layer2Ref.current.style.transform = `translate3d(${(p * 28).toFixed(2)}px, ${(-p * 42).toFixed(2)}px, 0) scale(${(1.08 + p * 0.08).toFixed(3)})`;
          }
          if (daylightWashRef.current) {
            const glowProgress = p <= 0.82 ? 0 : Math.min(1, (p - 0.82) / 0.18);
            daylightWashRef.current.style.opacity = String(glowProgress);
          }
        },
      });
    }, sectionRef);

    const onResize = () => drawFrameAtProgress(progressRef.current);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, [isDesktop, isReducedMotion]);

  // Layer 1: Real-time 3D-projected backlit dust motes + diagonal volumetric sunbeam parting around cursor
  useEffect(() => {
    const canvas = dustCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motes: DustMote[] = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 89) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      z: 0.35 + ((i * 19) % 65) / 100,
      vx: (((i % 5) - 2) * 0.00018) + 0.00012,
      vy: -0.00022 - (i % 4) * 0.00008,
      radius: 0.9 + (i % 4) * 0.65,
      alpha: 0.2 + ((i * 11) % 45) / 100,
      phase: i * 0.7,
    }));

    const renderFrame = (timeMs: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.clearRect(0, 0, w, h);

      // Diagonal volumetric sunbeam from upper-right
      const pX = pointerRef.current.x;
      const pY = pointerRef.current.y;
      const beamShift = pointerRef.current.active ? (pX - 0.5) * w * 0.05 : 0;

      const beamGrad = ctx.createLinearGradient(w * 0.92, 0, w * 0.25, h * 0.95);
      beamGrad.addColorStop(0, "rgba(242, 238, 232, 0.14)");
      beamGrad.addColorStop(0.38, "rgba(216, 138, 102, 0.09)");
      beamGrad.addColorStop(1, "rgba(14, 13, 12, 0)");

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w * 0.68 + beamShift, 0);
      ctx.lineTo(w * 0.98 + beamShift, 0);
      ctx.lineTo(w * 0.56 - beamShift, h);
      ctx.lineTo(w * 0.22 - beamShift, h);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.fill();
      ctx.restore();

      // Backlit 3D dust motes parting gently around cursor
      const mx = pX * w;
      const my = pY * h;
      const repelRadius = 150 * dpr;

      for (const m of motes) {
        if (!isReducedMotion) {
          m.x += m.vx * m.z;
          m.y += m.vy * m.z;
          if (m.x > 1.05) m.x = -0.05;
          if (m.x < -0.05) m.x = 1.05;
          if (m.y < -0.05) m.y = 1.05;
        }

        let drawX = m.x * w;
        let drawY = m.y * h;

        if (pointerRef.current.active) {
          const dx = drawX - mx;
          const dy = drawY - my;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.001 && dist < repelRadius) {
            const push = Math.pow(1 - dist / repelRadius, 1.5) * 42 * dpr * m.z;
            drawX += (dx / dist) * push;
            drawY += (dy / dist) * push;
          }
        }

        const shimmer = isReducedMotion
          ? 1
          : 0.65 + 0.35 * Math.sin(timeMs * 0.002 + m.phase);
        const r = m.radius * dpr * (0.6 + m.z * 0.7);

        ctx.beginPath();
        ctx.arc(drawX, drawY, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(242, 232, 216, ${(m.alpha * shimmer).toFixed(3)})`;
        ctx.fill();
      }
    };

    if (isReducedMotion || !inView) {
      renderFrame(0);
      return;
    }

    let rafId = 0;
    const tick = (t: number) => {
      renderFrame(t);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [isReducedMotion, inView]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    pointerRef.current = { x: nx, y: ny, active: true };

    if (glowRef.current) {
      glowRef.current.style.setProperty("--mx", `${(nx * 100).toFixed(2)}%`);
      glowRef.current.style.setProperty("--my", `${(ny * 100).toFixed(2)}%`);
      glowRef.current.style.opacity = "1";
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  };

  const showLiveVideo =
    !videoFailed &&
    !isReducedMotion &&
    (!isDesktop || (!hasScrolled && framesDecoded < 6));

  return (
    <section
      ref={sectionRef}
      id="hero-stage"
      data-nav-tone="dark"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative bg-[#0E0D0C] text-[#F2EEE8] stone-dark",
        isDesktop && !isReducedMotion ? "h-[260vh]" : "min-h-[100dvh]"
      )}
    >
      <div
        className={cn(
          "w-full overflow-hidden bg-[#0E0D0C]",
          isDesktop && !isReducedMotion
            ? "sticky top-0 h-[100dvh]"
            : "relative min-h-[100dvh]"
        )}
      >
        {/* Layer 0: Full-bleed Canvas (84 progressive frames + instant poster) & looping ambient video */}
        <canvas
          ref={bgCanvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {!videoFailed && !isReducedMotion && (
          <video
            ref={videoRef}
            src={ARCH_MEDIA.heroVideo}
            poster={ARCH_MEDIA.heroPoster}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            aria-hidden="true"
            className={cn(
              "absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500",
              videoReady && showLiveVideo ? "opacity-100" : "opacity-0"
            )}
          />
        )}

        {/* Layer 1 (+0.04x): 3D-projected volumetric sunbeams, cursor-parting dust motes & terracotta-gold spotlight */}
        <div
          ref={layer1Ref}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none will-change-transform"
        >
          <canvas
            ref={dustCanvasRef}
            className="w-full h-full block"
          />
          <div
            ref={glowRef}
            className="absolute inset-0 opacity-0 transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(540px circle at var(--mx, 52%) var(--my, 46%), rgba(216, 138, 102, 0.17), rgba(192, 122, 88, 0.06) 40%, transparent 72%)",
            }}
          />
        </div>

        {/* Layer 2 (+0.24x + subtle lens DoF blur): Darkened basalt right-edge foreground portal (1920x1080 RGBA cutout) */}
        {!portalFailed && (
          <div
            ref={layer2Ref}
            aria-hidden="true"
            style={{ transform: "scale(1.08)" }}
            className={cn(
              "hidden lg:block absolute inset-0 pointer-events-none will-change-transform transition-opacity duration-500",
              portalReady ? "opacity-100" : "opacity-0"
            )}
          >
            <img
              src={ARCH_MEDIA.heroNearPortal}
              alt=""
              loading="eager"
              decoding="async"
              onLoad={(e) => {
                if (e.currentTarget.naturalWidth > 0) setPortalReady(true);
              }}
              onError={() => setPortalFailed(true)}
              className="w-full h-full object-cover object-right brightness-[0.58] contrast-[1.08] blur-[1.1px]"
            />
          </div>
        )}

        {/* Left dark legibility gradient veil */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(14,13,12,0.94) 0%, rgba(14,13,12,0.82) 38%, rgba(14,13,12,0.34) 72%, rgba(14,13,12,0.16) 100%)",
          }}
        />
        {/* Dedicated <1024px full-width dark legibility veil over sunlit travertine */}
        <div
          aria-hidden="true"
          className="lg:hidden absolute inset-0 pointer-events-none bg-gradient-to-b from-[#0E0D0C]/88 via-[#0E0D0C]/72 to-[#0E0D0C]/92"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40 pointer-events-none bg-gradient-to-t from-[#0E0D0C]/94 via-[#0E0D0C]/55 to-transparent"
        />

        {/* Seamlessly expanding warm travertine daylight glow across 0.82 -> 1.0 */}
        <div
          ref={daylightWashRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 100%, #EDE6DC 0%, rgba(237,230,220,0.88) 46%, rgba(237,230,220,0.18) 84%, transparent 100%)",
          }}
        />

        {/* Layer 3: Editorial Sanctuary Foreground */}
        <div className="relative z-10 h-full min-h-[100dvh] max-w-[1440px] mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 xl:pr-28 pt-20 sm:pt-24 pb-6 sm:pb-10 flex flex-col justify-between">
          <div className="pt-2 sm:pt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#F2EEE8]/14 max-w-[660px]">
            <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#D88A66]">
              YUAN YE · 2026 ARCHITECTURAL DOSSIER
            </span>
            <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#C8BFB4] tabular-nums whitespace-nowrap shrink-0">
              5 CASES · 2 PDFS
            </span>
          </div>

          <div className="my-auto py-4 sm:py-6 max-w-[960px]">
            <h1 className="font-display font-extrabold uppercase tracking-[-0.045em] leading-[0.88] text-[clamp(40px,9.2vw,114px)] sm:text-[clamp(50px,7.2vw,114px)] text-[#F2EEE8]">
              <span className="reveal-clip" data-revealed={revealed}>
                <span className="reveal-clip-inner">SYSTEMS</span>
              </span>
              <span className="reveal-clip" data-revealed={revealed}>
                <span
                  className="reveal-clip-inner"
                  style={{ transitionDelay: "90ms" }}
                >
                  DESIGNED FOR
                </span>
              </span>
              <span className="reveal-clip" data-revealed={revealed}>
                <span
                  className="reveal-clip-inner text-[#D88A66]"
                  style={{ transitionDelay: "180ms" }}
                >
                  CLARITY.
                </span>
              </span>
            </h1>

            <div className="mt-5 sm:mt-7 max-w-[580px] space-y-1.5 sm:space-y-2">
              <p className="text-[16px] sm:text-[18px] font-medium text-[#F2EEE8] leading-[1.5]">
                {PROFILE.thesis}
              </p>
              <p className="text-[14px] sm:text-[15px] text-[#DCD5CB] leading-[1.6]">
                {PROFILE.headline}
              </p>
            </div>

            <div className="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-[#F2EEE8]/16 max-w-[600px] font-mono text-[11px] sm:text-[12px] tracking-[0.1em] text-[#C8BFB4] flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{PROFILE.education}</span>
              <span aria-hidden="true" className="text-[#D88A66]">
                /
              </span>
              <span className="tabular-nums whitespace-nowrap">{PROFILE.graduation} 届</span>
              <span aria-hidden="true" className="text-[#D88A66]">
                /
              </span>
              <span className="whitespace-nowrap">{PROFILE.cities}</span>
            </div>

            <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTick();
                  onExplore();
                }}
                data-cursor="WORKS"
                className="min-h-[44px] px-6 py-3 inline-flex items-center gap-2.5 bg-[#7D3D20] border border-[#C07A58] text-[#F2EEE8] font-semibold text-[14px] tracking-wide hover:bg-[#693219] transition-colors cursor-pointer"
              >
                <span>探索作品集 · EXPLORE</span>
                <ArrowDown size={16} weight="bold" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  navigateWithCurtain("/about", "ARCHIVAL DOSSIER")
                }
                data-cursor="DOSSIER"
                className="min-h-[44px] px-4 py-3 inline-flex items-center gap-2 border border-[#F2EEE8]/24 text-[#F2EEE8] text-[14px] font-medium hover:border-[#D88A66] hover:text-[#D88A66] transition-colors cursor-pointer"
              >
                <span>关于与能力档案</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#F2EEE8]/12 pt-3">
            <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#A89F95]">
              ACT I — SANCTUARY THRESHOLD
            </span>
            {isDesktop && !isReducedMotion && (
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#D88A66]">
                SCROLL TO ADVANCE LIGHT
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
