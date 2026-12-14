import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CHAMBER_WORKS, type ChamberWork } from "@/data/architectural";
import { soundEngine } from "@/lib/soundEngine";
import { cn } from "@/lib/utils";
import { supportsWebGL } from "@/components/arch/webglSupport";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

interface GlslGalleryStageProps {
  onOpenChamber: (slug: string) => void;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTime;
  varying vec2 vUv;
  varying float vCurve;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float arch = sin(uv.x * 3.14159265);
    float velCurve = clamp(uVelocity, -1.5, 1.5) * 0.28 * arch;
    pos.z += velCurve + uHover * 0.14 * arch;
    pos.y += sin(uv.x * 3.14159265 + uTime * 1.4) * 0.015 * uHover;
    vCurve = velCurve;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uTexAspect;
  uniform float uPlaneAspect;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying float vCurve;

  vec2 coverUv(vec2 uv, float texAspect, float planeAspect) {
    vec2 outUv = uv;
    if (texAspect > planeAspect) {
      float scale = planeAspect / max(texAspect, 0.001);
      outUv.x = (uv.x - 0.5) * scale + 0.5;
    } else {
      float scale = texAspect / max(planeAspect, 0.001);
      outUv.y = (uv.y - 0.5) * scale + 0.5;
    }
    return outUv;
  }

  void main() {
    vec2 baseUv = coverUv(vUv, uTexAspect, uPlaneAspect);
    float dist = distance(vUv, uPointer);
    float ripple = sin(dist * 24.0 - uTime * 4.8) * exp(-dist * 3.8) * uHover * 0.011;
    vec2 dir = normalize(vUv - uPointer + vec2(0.0001));
    vec2 uv = clamp(baseUv + dir * ripple, 0.002, 0.998);

    float dispersion = uHover * 0.0075 + min(abs(uVelocity), 1.2) * 0.0035;
    vec2 shift = vec2(dispersion, dispersion * 0.35);

    float r = texture2D(uTexture, clamp(uv + shift, 0.002, 0.998)).r;
    float g = texture2D(uTexture, uv).g;
    float b = texture2D(uTexture, clamp(uv - shift, 0.002, 0.998)).b;
    vec3 col = vec3(r, g, b);

    // Subtle edge vignette
    vec2 vigUv = vUv * (1.0 - vUv.yx);
    float vig = pow(clamp(vigUv.x * vigUv.y * 16.0, 0.0, 1.0), 0.24);
    col *= mix(0.76, 1.0, vig);

    // Subtle copper rim highlight on hover
    float edge = smoothstep(0.46, 0.5, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
    col = mix(col, uAccent, edge * uHover * 0.24);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function createFallbackCanvasTexture(work: ChamberWork): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = work.theme.bg;
    ctx.fillRect(0, 0, 512, 320);

    const grad = ctx.createRadialGradient(170, 110, 20, 256, 160, 320);
    grad.addColorStop(0, "rgba(216,138,102,0.28)");
    grad.addColorStop(1, "rgba(14,13,12,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    ctx.strokeStyle = "rgba(216,138,102,0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(18, 18, 476, 284);

    ctx.fillStyle = "#F2EEE8";
    ctx.font = "700 28px sans-serif";
    ctx.fillText(work.displayTitle, 32, 165);

    ctx.fillStyle = "#D88A66";
    ctx.font = "600 13px monospace";
    ctx.fillText(work.catalogLabel, 32, 132);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface PlateBundle {
  material: THREE.ShaderMaterial;
  placeholderTex: THREE.CanvasTexture;
  imageTex: THREE.Texture | null;
  videoTex: THREE.VideoTexture | null;
  videoEl: HTMLVideoElement | null;
  hoverVal: number;
}

function GalleryWebGLScene({
  containerRef,
  plateRefs,
  velocityRef,
  hoveredIndexRef,
  pointerUvRef,
  onFirstReady,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  plateRefs: React.MutableRefObject<(HTMLButtonElement | null)[]>;
  velocityRef: React.MutableRefObject<number>;
  hoveredIndexRef: React.MutableRefObject<number | null>;
  pointerUvRef: React.MutableRefObject<{ x: number; y: number }>;
  onFirstReady: () => void;
}) {
  const { viewport } = useThree();
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const readyNotifiedRef = useRef(false);
  const onFirstReadyRef = useRef(onFirstReady);
  onFirstReadyRef.current = onFirstReady;

  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1, 28, 18), []);

  const bundles = useMemo<PlateBundle[]>(() => {
    const loader = new THREE.TextureLoader();

    return CHAMBER_WORKS.map((work) => {
      const placeholderTex = createFallbackCanvasTexture(work);
      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uTexture: { value: placeholderTex },
          uVelocity: { value: 0 },
          uHover: { value: 0 },
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
          uTexAspect: { value: 16 / 10 },
          uPlaneAspect: { value: 16 / 10 },
          uAccent: { value: new THREE.Color(work.theme.accent) },
        },
      });

      const bundle: PlateBundle = {
        material,
        placeholderTex,
        imageTex: null,
        videoTex: null,
        videoEl: null,
        hoverVal: 0,
      };

      const applyImageTexture = (tex: THREE.Texture) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        bundle.imageTex = tex;
        if (!bundle.videoTex) {
          const img = tex.image as { width?: number; height?: number } | undefined;
          if (img?.width && img?.height) {
            material.uniforms.uTexAspect.value = img.width / img.height;
          }
          material.uniforms.uTexture.value = tex;
        }
        if (!readyNotifiedRef.current) {
          readyNotifiedRef.current = true;
          onFirstReadyRef.current();
        }
      };

      loader.load(
        work.filmPoster,
        applyImageTexture,
        undefined,
        () => {
          loader.load(work.coverImage, applyImageTexture);
        }
      );

      // Attach looping muted video texture ONLY once a real decoded video frame has rendered
      const video = document.createElement("video");
      video.src = work.filmSrc;
      video.poster = work.filmPoster;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "metadata";
      bundle.videoEl = video;

      const promoteVideoTexture = () => {
        if (bundle.videoTex || video.videoWidth <= 0 || video.readyState < 2) return;
        const vTex = new THREE.VideoTexture(video);
        vTex.colorSpace = THREE.SRGBColorSpace;
        vTex.minFilter = THREE.LinearFilter;
        vTex.magFilter = THREE.LinearFilter;
        vTex.needsUpdate = true;
        bundle.videoTex = vTex;
        material.uniforms.uTexAspect.value =
          video.videoWidth / Math.max(1, video.videoHeight);
        material.uniforms.uTexture.value = vTex;
        if (!readyNotifiedRef.current) {
          readyNotifiedRef.current = true;
          onFirstReadyRef.current();
        }
      };

      const onCanPlay = () => {
        video.play().catch(() => {});
      };

      const onTimeUpdate = () => {
        if (video.currentTime > 0.03 && video.readyState >= 2) {
          promoteVideoTexture();
          video.removeEventListener("timeupdate", onTimeUpdate);
        }
      };

      video.addEventListener("canplay", onCanPlay);
      video.addEventListener("timeupdate", onTimeUpdate);
      video.addEventListener("error", () => {
        // Stay gracefully on filmPoster / coverImage texture
      });
      video.load();

      return bundle;
    });
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      for (const b of bundles) {
        b.material.dispose();
        b.placeholderTex.dispose();
        b.imageTex?.dispose();
        b.videoTex?.dispose();
        if (b.videoEl) {
          b.videoEl.pause();
          b.videoEl.removeAttribute("src");
          b.videoEl.load();
        }
      }
    };
  }, [geometry, bundles]);

  useFrame((state, delta) => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    if (cRect.width <= 0 || cRect.height <= 0) return;

    const elapsed = state.clock.elapsedTime;
    const vel = velocityRef.current;

    bundles.forEach((bundle, idx) => {
      const mesh = meshRefs.current[idx];
      const domEl = plateRefs.current[idx];
      if (!mesh || !domEl) return;

      const r = domEl.getBoundingClientRect();
      const centerX = r.left + r.width * 0.5 - cRect.left;
      const centerY = r.top + r.height * 0.5 - cRect.top;

      const ndcX = (centerX / cRect.width) * 2 - 1;
      const ndcY = -((centerY / cRect.height) * 2 - 1);

      const worldW = (r.width / cRect.width) * viewport.width;
      const worldH = (r.height / cRect.height) * viewport.height;

      const targetHover = hoveredIndexRef.current === idx ? 1 : 0;
      bundle.hoverVal = THREE.MathUtils.damp(bundle.hoverVal, targetHover, 7, delta);

      mesh.position.x = ndcX * (viewport.width * 0.5);
      mesh.position.y = ndcY * (viewport.height * 0.5);
      mesh.position.z = -Math.abs(ndcX) * 0.55 + bundle.hoverVal * 0.25;
      mesh.scale.set(worldW, worldH, 1);

      // Saltline-inspired 3D tilted gallery plane perspective
      mesh.rotation.y = THREE.MathUtils.clamp(-ndcX * 0.26, -0.34, 0.34);
      mesh.rotation.x = THREE.MathUtils.clamp(vel * 0.04, -0.06, 0.06);

      bundle.material.uniforms.uVelocity.value = vel;
      bundle.material.uniforms.uHover.value = bundle.hoverVal;
      bundle.material.uniforms.uTime.value = elapsed;
      bundle.material.uniforms.uPlaneAspect.value = r.width / Math.max(1, r.height);
      if (hoveredIndexRef.current === idx) {
        bundle.material.uniforms.uPointer.value.set(
          pointerUvRef.current.x,
          pointerUvRef.current.y
        );
      }
    });
  });

  return (
    <>
      {bundles.map((bundle, idx) => (
        <mesh
          key={CHAMBER_WORKS[idx].slug}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          geometry={geometry}
          material={bundle.material}
        />
      ))}
    </>
  );
}

function MobileExhibitionPlate({
  work,
  reducedMotion,
  onOpen,
}: {
  work: ChamberWork;
  reducedMotion: boolean;
  onOpen: () => void;
}) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={() => {
          soundEngine.playTick();
          onOpen();
        }}
        className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#924B2B]"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#161412] border border-[#15120F]/18">
          {!videoFailed && !reducedMotion ? (
            <video
              src={work.filmSrc}
              poster={posterFailed ? work.coverImage : work.filmPoster}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <img
              src={posterFailed ? work.coverImage : work.filmPoster}
              alt={work.coverAlt}
              loading="lazy"
              onError={() => setPosterFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          )}
          <span className="absolute top-3 left-3 px-2 py-0.5 bg-[#0E0D0C]/80 text-[#F2EEE8] font-mono text-[11px] tracking-[0.14em] tabular-nums">
            {work.num}
          </span>
        </div>

        <div className="mt-3.5 pt-3 border-t border-[#15120F]/20">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-[#924B2B]">
              {work.catalogLabel}
            </span>
            <span className="font-mono text-[11px] text-[#5E554D] tabular-nums">
              {work.metricPill}
            </span>
          </div>
          <h3 className="mt-1.5 font-display font-extrabold text-[22px] tracking-tight text-[#15120F] group-hover:text-[#924B2B] transition-colors">
            {work.displayTitle}
          </h3>
          <div className="mt-1 flex items-center justify-between gap-2 text-[14px] text-[#2E2823]">
            <span>{work.cnTitle}</span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] tracking-[0.12em] uppercase text-[#924B2B] shrink-0">
              CHAMBER <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}

export function GlslGalleryStage({ onOpenChamber }: GlslGalleryStageProps) {
  const { isReducedMotion } = useSmoothScroll();

  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const numeralsRef = useRef<HTMLDivElement>(null);
  const plateRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const velocityRef = useRef(0);
  const hoveredIndexRef = useRef<number | null>(null);
  const pointerUvRef = useRef({ x: 0.5, y: 0.5 });
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [webglOk] = useState(() => supportsWebGL());
  const [nearViewport, setNearViewport] = useState(false);
  const [glReady, setGlReady] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [fallbackPosterMap, setFallbackPosterMap] = useState<Record<string, boolean>>({});
  const handleFirstReady = useCallback(() => setGlReady(true), []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Gate single WebGL Canvas strictly by IntersectionObserver visibility
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        setNearViewport(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin: "900px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const usePinnedDesktop = isDesktop && !isReducedMotion;

  useEffect(() => {
    if (!usePinnedDesktop || !pinStageRef.current || !trackRef.current) {
      scrollTriggerRef.current = null;
      return;
    }

    const stage = pinStageRef.current;
    const track = trackRef.current;
    const numerals = numeralsRef.current;

    const getScrollDistance = () => {
      const firstCard = plateRefs.current[0];
      const lastCard = plateRefs.current[CHAMBER_WORKS.length - 1];
      if (!firstCard || !lastCard) {
        return Math.max(1200, track.scrollWidth - window.innerWidth * 0.65);
      }
      const firstCenter = firstCard.offsetLeft + firstCard.offsetWidth * 0.5;
      const lastCenter = lastCard.offsetLeft + lastCard.offsetWidth * 0.5;
      return Math.max(960, lastCenter - firstCenter);
    };

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          start: "top top",
          end: () => `+=${Math.round(getScrollDistance() * 1.15)}`,
          onUpdate: (self) => {
            const p = self.progress;
            const rawVel = self.getVelocity() / 2400;
            velocityRef.current = THREE.MathUtils.clamp(rawVel, -1.35, 1.35);

            const idx = Math.min(
              CHAMBER_WORKS.length - 1,
              Math.max(0, Math.round(p * (CHAMBER_WORKS.length - 1)))
            );
            setActiveIndex(idx);

            if (numerals) {
              const numShift = p * getScrollDistance() * 0.36;
              numerals.style.transform = `translate3d(${(-numShift).toFixed(2)}px, 0, 0)`;
            }
          },
        },
      });
      scrollTriggerRef.current = tween.scrollTrigger ?? null;
    }, sectionRef);

    // Smooth velocity decay when scroll pauses
    let decayRaf = 0;
    const decay = () => {
      velocityRef.current *= 0.88;
      decayRaf = requestAnimationFrame(decay);
    };
    decayRaf = requestAnimationFrame(decay);

    return () => {
      cancelAnimationFrame(decayRaf);
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [usePinnedDesktop]);

  const activeWork = CHAMBER_WORKS[activeIndex] ?? CHAMBER_WORKS[0];
  const showWebGLCanvas = usePinnedDesktop && nearViewport && webglOk;

  useEffect(() => {
    if (!showWebGLCanvas) {
      setGlReady(false);
    }
  }, [showWebGLCanvas]);

  return (
    <section
      ref={sectionRef}
      id="works"
      data-nav-tone="light"
      className="relative bg-[#EDE6DC] text-[#15120F] stone-light border-t border-[#15120F]/12"
    >
      {usePinnedDesktop ? (
        <div
          ref={pinStageRef}
          className="relative h-[100dvh] w-full overflow-hidden flex flex-col justify-between pt-20 pb-8"
        >
          {/* Top Header Row */}
          <div className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 xl:pr-28 flex items-center justify-between gap-4 border-b border-[#15120F]/16 pb-3.5">
            <div className="font-mono text-[12px] tracking-[0.2em] uppercase text-[#924B2B] font-medium">
              01 / SELECTED WORKS · 精选交互作品
            </div>
            <div className="font-mono text-[12px] tracking-[0.18em] text-[#15120F] tabular-nums flex items-center gap-2">
              <span className="font-bold text-[#924B2B]">{activeWork.num}</span>
              <span className="text-[#5E554D]">—</span>
              <span className="text-[#5E554D]">05</span>
            </div>
          </div>

          {/* Center Pinned 3D Exhibition Stage + Single WebGL Canvas */}
          <div
            ref={canvasWrapRef}
            className="relative flex-1 min-h-[380px] flex items-center overflow-hidden"
          >
            {/* Oversized translucent background architectural numerals moving at slower parallax depth */}
            <div
              ref={numeralsRef}
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-y-0 left-0 flex items-center pl-[14vw] gap-[38vw] will-change-transform z-0"
            >
              {CHAMBER_WORKS.map((w) => (
                <span
                  key={w.slug}
                  className="font-display font-extrabold text-[clamp(180px,24vw,340px)] leading-none tracking-[-0.06em] text-[#15120F]/[0.055] tabular-nums shrink-0"
                >
                  {w.num}
                </span>
              ))}
            </div>

            {/* Single IntersectionObserver-gated WebGL Canvas */}
            {showWebGLCanvas && (
              <div
                aria-hidden="true"
                className="absolute inset-0 z-10 pointer-events-none"
              >
                <Canvas
                  dpr={[1, 1.65]}
                  camera={{ position: [0, 0, 10], fov: 36 }}
                  gl={{
                    antialias: true,
                    alpha: true,
                    powerPreference: "high-performance",
                  }}
                >
                  <GalleryWebGLScene
                    containerRef={canvasWrapRef}
                    plateRefs={plateRefs}
                    velocityRef={velocityRef}
                    hoveredIndexRef={hoveredIndexRef}
                    pointerUvRef={pointerUvRef}
                    onFirstReady={handleFirstReady}
                  />
                </Canvas>
              </div>
            )}

            {/* Synchronized Horizontal Exhibition Track + Unboxed Architectural Captions */}
            <div
              ref={trackRef}
              className="relative z-20 flex items-center pl-[22vw] pr-[26vw] gap-[11vw] will-change-transform"
            >
              {CHAMBER_WORKS.map((work, idx) => {
                const renderDomMedia = !showWebGLCanvas;
                const offsetFromActive = idx - activeIndex;
                const fallbackRotateY = Math.max(-16, Math.min(16, offsetFromActive * -8));
                const posterSrc = fallbackPosterMap[work.slug]
                  ? work.coverImage
                  : work.filmPoster;

                return (
                  <div
                    key={work.slug}
                    className="group w-[min(44vw,74vh)] max-w-[600px] min-w-[380px] shrink-0 flex flex-col"
                  >
                    <button
                      ref={(el) => {
                        plateRefs.current[idx] = el;
                      }}
                      type="button"
                      data-cursor="OPEN"
                      onClick={() => {
                        soundEngine.playTransition();
                        onOpenChamber(work.slug);
                      }}
                      onMouseEnter={() => {
                        hoveredIndexRef.current = idx;
                        setHoveredIdx(idx);
                        soundEngine.playHover();
                      }}
                      onMouseLeave={() => {
                        if (hoveredIndexRef.current === idx) {
                          hoveredIndexRef.current = null;
                        }
                        setHoveredIdx((prev) => (prev === idx ? null : prev));
                      }}
                      onPointerMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const ux = (e.clientX - rect.left) / Math.max(1, rect.width);
                        const uy = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
                        pointerUvRef.current = { x: ux, y: uy };
                      }}
                      aria-label={`进入 ${work.cnTitle} 感官暗房`}
                      className="block relative w-full cursor-pointer text-left bg-transparent focus-visible:outline-2 focus-visible:outline-[#924B2B]"
                    >
                      <div
                        className={cn(
                          "relative aspect-[16/10] w-full overflow-hidden",
                          renderDomMedia
                            ? "bg-[#161412] border border-[#15120F]/20"
                            : "bg-transparent"
                        )}
                        style={
                          renderDomMedia
                            ? {
                                transform: `perspective(1200px) rotateY(${fallbackRotateY}deg)`,
                                transition: "transform 450ms cubic-bezier(0.16, 1, 0.3, 1)",
                              }
                            : undefined
                        }
                      >
                        {(renderDomMedia || !glReady) && (
                          <img
                            src={posterSrc}
                            alt={work.coverAlt}
                            loading={idx < 2 ? "eager" : "lazy"}
                            onError={() =>
                              setFallbackPosterMap((prev) => ({
                                ...prev,
                                [work.slug]: true,
                              }))
                            }
                            className={cn(
                              "block w-full h-full object-cover transition-opacity duration-300",
                              renderDomMedia ? "opacity-100" : "opacity-0"
                            )}
                          />
                        )}

                        {/* Architectural corner reticle markers on hover/focus */}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute top-0 left-0 w-4 h-4 border-t border-l transition-colors duration-200",
                            hoveredIdx === idx
                              ? "border-[#924B2B]"
                              : "border-[#15120F]/28"
                          )}
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b border-r transition-colors duration-200",
                            hoveredIdx === idx
                              ? "border-[#924B2B]"
                              : "border-[#15120F]/28"
                          )}
                        />
                      </div>
                    </button>

                    {/* Crisp clickable unboxed architectural caption below monolith */}
                    <button
                      type="button"
                      data-cursor="OPEN"
                      onClick={() => {
                        soundEngine.playTransition();
                        onOpenChamber(work.slug);
                      }}
                      onMouseEnter={() => {
                        hoveredIndexRef.current = idx;
                        setHoveredIdx(idx);
                      }}
                      onMouseLeave={() => {
                        if (hoveredIndexRef.current === idx) {
                          hoveredIndexRef.current = null;
                        }
                        setHoveredIdx((prev) => (prev === idx ? null : prev));
                      }}
                      className="mt-4 pt-3 border-t border-[#15120F]/22 text-left cursor-pointer group/cap"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#924B2B]">
                          {work.catalogLabel}
                        </span>
                        <span className="font-mono text-[11px] text-[#5E554D] tabular-nums">
                          {work.metricPill}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-baseline justify-between gap-4">
                        <h3 className="font-display font-extrabold text-[24px] xl:text-[26px] tracking-tight text-[#15120F] group-hover:text-[#924B2B] group-hover/cap:text-[#924B2B] transition-colors">
                          {work.displayTitle}
                        </h3>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] tracking-[0.14em] uppercase text-[#15120F] group-hover:text-[#924B2B] shrink-0">
                          ENTER CHAMBER{" "}
                          <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
                        </span>
                      </div>
                      <p className="mt-1 text-[14px] text-[#2E2823] truncate">
                        {work.cnTitle}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom 5-work hairline jump bar for 1-click access to any work chamber */}
          <nav
            aria-label="精选作品快速进入展室"
            className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:pl-14 lg:pr-24 xl:pr-28"
          >
            <div className="grid grid-cols-5 border-t border-[#15120F]/18">
              {CHAMBER_WORKS.map((work, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={work.slug}
                    type="button"
                    data-cursor="OPEN"
                    onClick={() => {
                      soundEngine.playTick();
                      setActiveIndex(idx);
                      onOpenChamber(work.slug);
                    }}
                    className={cn(
                      "min-h-[48px] pt-2.5 pb-1 px-2 text-left border-t-2 -mt-[1px] transition-colors cursor-pointer flex items-baseline justify-between gap-2",
                      isActive
                        ? "border-[#924B2B] text-[#15120F]"
                        : "border-transparent text-[#5E554D] hover:border-[#C07A58] hover:text-[#15120F]"
                    )}
                  >
                    <span className="truncate text-[13px] font-semibold">
                      <span
                        className={cn(
                          "font-mono text-[11px] mr-2 tabular-nums",
                          isActive ? "text-[#924B2B]" : "text-[#5E554D]"
                        )}
                      >
                        {work.num}
                      </span>
                      <span className="hidden xl:inline">{work.cnTitle}</span>
                      <span className="xl:hidden">{work.displayTitle}</span>
                    </span>
                    <ArrowUpRight
                      size={13}
                      weight="bold"
                      aria-hidden="true"
                      className="shrink-0 opacity-70"
                    />
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      ) : (
        /* Mobile (<1024px) & reduced-motion unpinned touch-friendly vertical exhibition flow */
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex items-center justify-between gap-4 border-b border-[#15120F]/18 pb-4">
            <h2 className="font-mono text-[12px] tracking-[0.18em] uppercase text-[#924B2B]">
              01 / SELECTED WORKS · 精选交互作品
            </h2>
            <span className="font-mono text-[12px] text-[#5E554D] tabular-nums">
              01 — 05
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-10">
            {CHAMBER_WORKS.map((work) => (
              <MobileExhibitionPlate
                key={work.slug}
                work={work}
                reducedMotion={isReducedMotion}
                onOpen={() => onOpenChamber(work.slug)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
