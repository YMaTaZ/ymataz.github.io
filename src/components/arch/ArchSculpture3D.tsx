import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import type { SculpturePreset } from "@/data/architectural";
import { supportsWebGL } from "@/components/arch/webglSupport";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";
import { cn } from "@/lib/utils";

export interface ArchSculpture3DProps {
  mode: "chamber" | "morph";
  activeStageIndex?: number;
  preset?: SculpturePreset;
  accentHex: string;
  fallbackImage: string;
  fallbackAlt: string;
  className?: string;
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Graceful fallback handled by state
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface ProceduralTextures {
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  stoneRoughness: THREE.CanvasTexture;
  copperBump: THREE.CanvasTexture;
  copperRoughness: THREE.CanvasTexture;
  dispose: () => void;
}

function createProceduralTextures(): ProceduralTextures {
  // 1. Honed travertine / basalt mineral stone texture
  const stoneColorCanvas = document.createElement("canvas");
  stoneColorCanvas.width = 256;
  stoneColorCanvas.height = 256;
  const sCtx = stoneColorCanvas.getContext("2d");

  const stoneBumpCanvas = document.createElement("canvas");
  stoneBumpCanvas.width = 256;
  stoneBumpCanvas.height = 256;
  const bCtx = stoneBumpCanvas.getContext("2d");

  const stoneRoughCanvas = document.createElement("canvas");
  stoneRoughCanvas.width = 256;
  stoneRoughCanvas.height = 256;
  const rCtx = stoneRoughCanvas.getContext("2d");

  if (sCtx && bCtx && rCtx) {
    sCtx.fillStyle = "#cfc5b6";
    sCtx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);
    rCtx.fillStyle = "#b8b8b8";
    rCtx.fillRect(0, 0, 256, 256);

    // Sedimentary travertine strata lines
    for (let y = 0; y < 256; y += 2) {
      const wave = Math.sin(y * 0.09) * 0.5 + 0.5;
      const alpha = 0.04 + wave * 0.08;
      sCtx.fillStyle = wave > 0.5 ? `rgba(164,151,134,${alpha})` : `rgba(232,224,212,${alpha})`;
      sCtx.fillRect(0, y, 256, 2);

      const bVal = Math.round(115 + wave * 28);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(0, y, 256, 1);
    }

    // Deterministic mineral pores (no Math.random flicker on re-creation)
    for (let i = 0; i < 420; i++) {
      const px = ((i * 73) % 251) + 2;
      const py = ((i * 137) % 251) + 2;
      const pw = 2 + (i % 7);
      const ph = 1 + (i % 2);
      sCtx.fillStyle = i % 3 === 0 ? "rgba(75,66,57,0.16)" : "rgba(244,238,228,0.12)";
      sCtx.fillRect(px, py, pw, ph);
      bCtx.fillStyle = i % 2 === 0 ? "rgba(65,65,65,0.45)" : "rgba(175,175,175,0.22)";
      bCtx.fillRect(px, py, pw, ph);
      rCtx.fillStyle = i % 2 === 0 ? "rgba(225,225,225,0.35)" : "rgba(155,155,155,0.25)";
      rCtx.fillRect(px, py, pw, ph);
    }
  }

  // 2. Brushed anisotropic copper texture
  const copperBumpCanvas = document.createElement("canvas");
  copperBumpCanvas.width = 256;
  copperBumpCanvas.height = 256;
  const cbCtx = copperBumpCanvas.getContext("2d");

  const copperRoughCanvas = document.createElement("canvas");
  copperRoughCanvas.width = 256;
  copperRoughCanvas.height = 256;
  const crCtx = copperRoughCanvas.getContext("2d");

  if (cbCtx && crCtx) {
    cbCtx.fillStyle = "#808080";
    cbCtx.fillRect(0, 0, 256, 256);
    crCtx.fillStyle = "#525252";
    crCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 640; i++) {
      const y = (i * 17) % 256;
      const x = (i * 53) % 192;
      const len = 36 + (i % 64);
      const shade = 110 + (i % 38);
      cbCtx.fillStyle = `rgba(${shade},${shade},${shade},0.35)`;
      cbCtx.fillRect(x, y, len, 1);

      const rShade = 62 + (i % 46);
      crCtx.fillStyle = `rgba(${rShade},${rShade},${rShade},0.42)`;
      crCtx.fillRect(x, y, len, 1);
    }
  }

  const stoneMap = new THREE.CanvasTexture(stoneColorCanvas);
  const stoneBump = new THREE.CanvasTexture(stoneBumpCanvas);
  const stoneRoughness = new THREE.CanvasTexture(stoneRoughCanvas);
  const copperBump = new THREE.CanvasTexture(copperBumpCanvas);
  const copperRoughness = new THREE.CanvasTexture(copperRoughCanvas);

  stoneMap.colorSpace = THREE.SRGBColorSpace;
  for (const tex of [stoneMap, stoneBump, stoneRoughness, copperBump, copperRoughness]) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
    tex.needsUpdate = true;
  }

  return {
    stoneMap,
    stoneBump,
    stoneRoughness,
    copperBump,
    copperRoughness,
    dispose: () => {
      stoneMap.dispose();
      stoneBump.dispose();
      stoneRoughness.dispose();
      copperBump.dispose();
      copperRoughness.dispose();
    },
  };
}

interface SculptureMaterials {
  basalt: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  copper: THREE.MeshPhysicalMaterial;
  frostedGlass: THREE.MeshPhysicalMaterial;
  smokedCrystal: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

function useArchitecturalMaterials(accentHex: string): SculptureMaterials {
  const textures = useMemo(() => createProceduralTextures(), []);

  const materials = useMemo(() => {
    const basalt = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#3E3833"),
      bumpMap: textures.stoneBump,
      bumpScale: 0.024,
      roughnessMap: textures.stoneRoughness,
      roughness: 0.58,
      metalness: 0.16,
    });

    const travertine = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#DDD3C3"),
      map: textures.stoneMap,
      bumpMap: textures.stoneBump,
      bumpScale: 0.022,
      roughnessMap: textures.stoneRoughness,
      roughness: 0.76,
      metalness: 0.04,
    });

    const copper = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentHex || "#C07A58"),
      bumpMap: textures.copperBump,
      bumpScale: 0.012,
      roughnessMap: textures.copperRoughness,
      roughness: 0.3,
      metalness: 0.92,
      clearcoat: 0.25,
      clearcoatRoughness: 0.25,
    });

    const frostedGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ECE6DC"),
      roughness: 0.24,
      metalness: 0.0,
      transmission: 0.72,
      thickness: 0.55,
      ior: 1.46,
      transparent: true,
      opacity: 0.92,
    });

    const smokedCrystal = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1A202C"),
      roughness: 0.14,
      metalness: 0.05,
      transmission: 0.58,
      thickness: 0.8,
      ior: 1.52,
      transparent: true,
      opacity: 0.84,
    });

    return {
      basalt,
      travertine,
      copper,
      frostedGlass,
      smokedCrystal,
      dispose: () => {
        basalt.dispose();
        travertine.dispose();
        copper.dispose();
        frostedGlass.dispose();
        smokedCrystal.dispose();
      },
    };
  }, [textures, accentHex]);

  useEffect(() => {
    return () => {
      materials.dispose();
      textures.dispose();
    };
  }, [materials, textures]);

  return materials;
}

function ChamberMonolith({
  preset,
  materials,
  reducedMotion,
}: {
  preset: SculpturePreset;
  materials: SculptureMaterials;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const floatRefs = useRef<(THREE.Object3D | null)[]>([]);

  useFrame((state, delta) => {
    if (reducedMotion || !rootRef.current) return;
    const t = state.clock.elapsedTime;
    rootRef.current.rotation.y += delta * 0.14;
    rootRef.current.position.y = Math.sin(t * 0.8) * 0.05;

    floatRefs.current.forEach((obj, idx) => {
      if (!obj) return;
      if (preset === "optical-cube") {
        obj.position.y = -0.45 + idx * 0.3 + Math.sin(t * 1.15 + idx * 0.9) * 0.035;
      } else if (preset === "orbital-drum") {
        obj.rotation.z = (idx === 0 ? 0.55 : -0.62) + Math.sin(t * 0.5 + idx) * 0.08;
        obj.rotation.y = t * (idx === 0 ? 0.4 : -0.32);
      } else if (preset === "stepped-vernier") {
        obj.position.x = Math.sin(t * 0.75) * 0.22;
      }
    });
  });

  if (preset === "cantilever-slab") {
    return (
      <group ref={rootRef} position={[0, 0.12, 0]}>
        {/* Heavy basalt plinth pier */}
        <mesh position={[-0.62, -0.58, 0]} material={materials.basalt} castShadow>
          <boxGeometry args={[0.92, 1.48, 0.96]} />
        </mesh>
        {/* Cantilevered upper basalt beam */}
        <mesh position={[0.25, 0.32, 0]} material={materials.basalt} castShadow>
          <boxGeometry args={[2.38, 0.34, 0.88]} />
        </mesh>
        {/* Suspended frosted transmission slab */}
        <mesh position={[0.68, -0.14, 0.04]} material={materials.frostedGlass}>
          <boxGeometry args={[1.38, 0.56, 0.62]} />
        </mesh>
        {/* Honed travertine counterweight base */}
        <mesh position={[0.02, -1.36, 0]} material={materials.travertine}>
          <boxGeometry args={[2.25, 0.18, 1.18]} />
        </mesh>
        {/* Brushed copper datum rod piercing overhang */}
        <mesh position={[0.88, 0.18, 0]} material={materials.copper}>
          <cylinderGeometry args={[0.032, 0.032, 1.38, 24]} />
        </mesh>
      </group>
    );
  }

  if (preset === "optical-cube") {
    return (
      <group ref={rootRef} position={[0, 0.02, 0]}>
        {/* Smoked crystal outer housing */}
        <mesh material={materials.smokedCrystal}>
          <boxGeometry args={[1.56, 1.56, 1.56]} />
        </mesh>
        {/* Precision basalt corner rails */}
        <mesh position={[0, -0.88, 0]} material={materials.basalt}>
          <boxGeometry args={[1.82, 0.18, 1.82]} />
        </mesh>
        <mesh position={[0, 0.88, 0]} material={materials.basalt}>
          <boxGeometry args={[1.82, 0.14, 1.82]} />
        </mesh>
        {/* 4 floating brushed copper trajectory planes */}
        {[0, 1, 2, 3].map((idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              floatRefs.current[idx] = el;
            }}
            position={[0, -0.45 + idx * 0.3, 0]}
            rotation={[0, (idx * Math.PI) / 14, 0]}
            material={materials.copper}
          >
            <boxGeometry args={[1.05 - idx * 0.08, 0.045, 1.05 - idx * 0.08]} />
          </mesh>
        ))}
      </group>
    );
  }

  if (preset === "stepped-vernier") {
    return (
      <group ref={rootRef} position={[0, -0.15, 0]}>
        {/* 4-tier architectural ziggurat */}
        <mesh position={[0, -0.92, 0]} material={materials.basalt}>
          <boxGeometry args={[2.32, 0.36, 1.44]} />
        </mesh>
        <mesh position={[-0.14, -0.52, 0]} material={materials.travertine}>
          <boxGeometry args={[1.82, 0.36, 1.18]} />
        </mesh>
        <mesh position={[-0.26, -0.12, 0]} material={materials.basalt}>
          <boxGeometry args={[1.34, 0.36, 0.92]} />
        </mesh>
        <mesh position={[-0.36, 0.28, 0]} material={materials.travertine}>
          <boxGeometry args={[0.88, 0.36, 0.68]} />
        </mesh>
        {/* Vertical brushed copper vernier seam */}
        <mesh position={[0.42, -0.18, 0.44]} material={materials.copper}>
          <boxGeometry args={[0.04, 1.86, 0.14]} />
        </mesh>
        {/* Sliding copper calibration caliper bar */}
        <mesh
          ref={(el) => {
            floatRefs.current[0] = el;
          }}
          position={[0, 0.68, 0]}
          material={materials.copper}
        >
          <boxGeometry args={[1.28, 0.075, 0.24]} />
        </mesh>
      </group>
    );
  }

  if (preset === "orbital-drum") {
    return (
      <group ref={rootRef} position={[0, 0, 0]}>
        {/* Fluted obsidian cylindrical drum */}
        <mesh material={materials.basalt}>
          <cylinderGeometry args={[0.62, 0.66, 1.48, 28]} />
        </mesh>
        <mesh position={[0, 0, 0]} material={materials.travertine}>
          <cylinderGeometry args={[0.64, 0.64, 0.12, 28]} />
        </mesh>
        {/* Twin inclined brass/copper orbital rings */}
        <mesh
          ref={(el) => {
            floatRefs.current[0] = el;
          }}
          rotation={[0.42, 0, 0.55]}
          material={materials.copper}
        >
          <torusGeometry args={[1.18, 0.036, 20, 72]} />
        </mesh>
        <mesh
          ref={(el) => {
            floatRefs.current[1] = el;
          }}
          rotation={[-0.38, 0.5, -0.62]}
          material={materials.copper}
        >
          <torusGeometry args={[0.98, 0.028, 20, 72]} />
        </mesh>
        {/* Base plinth */}
        <mesh position={[0, -0.96, 0]} material={materials.travertine}>
          <cylinderGeometry args={[0.92, 1.02, 0.22, 36]} />
        </mesh>
      </group>
    );
  }

  // travertine-arch
  return (
    <group ref={rootRef} position={[0, -0.1, 0]}>
      {/* Twin travertine columns + upper arch crown */}
      <mesh position={[-0.78, -0.35, 0]} material={materials.travertine}>
        <boxGeometry args={[0.42, 1.45, 0.72]} />
      </mesh>
      <mesh position={[0.78, -0.35, 0]} material={materials.travertine}>
        <boxGeometry args={[0.42, 1.45, 0.72]} />
      </mesh>
      <mesh
        position={[0, 0.38, 0]}
        rotation={[0, 0, 0]}
        material={materials.travertine}
      >
        <torusGeometry args={[0.78, 0.24, 24, 48, Math.PI]} />
      </mesh>
      {/* Smoked basalt inner suspended core */}
      <mesh position={[0, -0.18, 0]} material={materials.smokedCrystal}>
        <cylinderGeometry args={[0.32, 0.32, 1.06, 28]} />
      </mesh>
      {/* Twin copper tension rods */}
      <mesh position={[0, -0.66, 0.24]} rotation={[0, 0, Math.PI / 2]} material={materials.copper}>
        <cylinderGeometry args={[0.024, 0.024, 1.85, 16]} />
      </mesh>
      <mesh position={[0, -1.16, 0]} material={materials.basalt}>
        <boxGeometry args={[2.22, 0.18, 1.08]} />
      </mesh>
    </group>
  );
}

interface MorphFragmentTarget {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
}

// 3 architectural spatial configurations across 01 DEFINE / 02 CONVERGE / 03 VERIFY
const MORPH_CONFIGS: MorphFragmentTarget[][] = [
  // Stage 0: 01 DEFINE — Exploded orthogonal inquiry diagram
  [
    { pos: [-1.18, 0.56, -0.22], rot: [0.12, -0.28, 0.08], scale: [1.1, 0.3, 0.9] },
    { pos: [1.05, 0.42, 0.24], rot: [-0.08, 0.34, -0.1], scale: [1.0, 0.26, 0.85] },
    { pos: [-0.88, -0.52, 0.3], rot: [0.05, 0.2, 0.04], scale: [1.25, 0.28, 0.95] },
    { pos: [0.95, -0.64, -0.25], rot: [-0.06, -0.24, -0.05], scale: [1.15, 0.32, 0.9] },
    { pos: [0, 0.98, 0], rot: [0, 0.4, 0], scale: [1.85, 0.07, 0.12] },
    { pos: [0, -0.98, 0], rot: [0, -0.4, 0], scale: [1.85, 0.07, 0.12] },
    { pos: [0, 0.04, 0], rot: [0.35, 0.78, 0.2], scale: [0.68, 0.68, 0.68] },
  ],
  // Stage 1: 02 CONVERGE — Interlocking cantilevered lattice truss
  [
    { pos: [-0.42, 0.48, 0], rot: [0, 0, 0], scale: [1.55, 0.26, 0.86] },
    { pos: [0.46, 0.12, 0.08], rot: [0, Math.PI / 2, 0], scale: [1.32, 0.26, 0.82] },
    { pos: [-0.28, -0.26, -0.06], rot: [0, 0, 0], scale: [1.75, 0.26, 0.9] },
    { pos: [0.24, -0.68, 0], rot: [0, Math.PI / 2, 0], scale: [1.45, 0.34, 0.94] },
    { pos: [-0.48, 0.04, 0.48], rot: [0, 0, Math.PI / 2], scale: [1.45, 0.065, 0.09] },
    { pos: [0.54, -0.1, -0.46], rot: [0, 0, Math.PI / 2], scale: [1.45, 0.065, 0.09] },
    { pos: [0.12, 0.16, 0], rot: [0, 0.25, 0], scale: [0.85, 0.56, 0.75] },
  ],
  // Stage 2: 03 VERIFY — Unified calibrated plumb monolith
  [
    { pos: [0, 0.68, 0], rot: [0, 0, 0], scale: [1.18, 0.28, 1.18] },
    { pos: [0, 0.28, 0], rot: [0, 0, 0], scale: [1.28, 0.34, 1.28] },
    { pos: [0, -0.22, 0], rot: [0, 0, 0], scale: [1.38, 0.38, 1.38] },
    { pos: [0, -0.78, 0], rot: [0, 0, 0], scale: [1.56, 0.42, 1.56] },
    { pos: [0.72, -0.05, 0], rot: [0, 0, Math.PI / 2], scale: [1.85, 0.055, 0.12] },
    { pos: [-0.72, -0.05, 0], rot: [0, 0, Math.PI / 2], scale: [1.85, 0.055, 0.12] },
    { pos: [0, 0.02, 0], rot: [0, 0, 0], scale: [0.95, 1.18, 0.95] },
  ],
];

function MorphingMonolith({
  stageIndex,
  materials,
  reducedMotion,
}: {
  stageIndex: number;
  materials: SculptureMaterials;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const clampedStage = Math.max(0, Math.min(2, stageIndex));

  useFrame((state, delta) => {
    const targets = MORPH_CONFIGS[clampedStage] ?? MORPH_CONFIGS[0];
    const smoothSpeed = reducedMotion ? 24 : 5.5;

    if (rootRef.current && !reducedMotion) {
      rootRef.current.rotation.y += delta * 0.16;
      rootRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.04;
    }

    meshRefs.current.forEach((mesh, idx) => {
      const target = targets[idx];
      if (!mesh || !target) return;
      mesh.position.x = THREE.MathUtils.damp(mesh.position.x, target.pos[0], smoothSpeed, delta);
      mesh.position.y = THREE.MathUtils.damp(mesh.position.y, target.pos[1], smoothSpeed, delta);
      mesh.position.z = THREE.MathUtils.damp(mesh.position.z, target.pos[2], smoothSpeed, delta);

      mesh.rotation.x = THREE.MathUtils.damp(mesh.rotation.x, target.rot[0], smoothSpeed, delta);
      mesh.rotation.y = THREE.MathUtils.damp(mesh.rotation.y, target.rot[1], smoothSpeed, delta);
      mesh.rotation.z = THREE.MathUtils.damp(mesh.rotation.z, target.rot[2], smoothSpeed, delta);

      mesh.scale.x = THREE.MathUtils.damp(mesh.scale.x, target.scale[0], smoothSpeed, delta);
      mesh.scale.y = THREE.MathUtils.damp(mesh.scale.y, target.scale[1], smoothSpeed, delta);
      mesh.scale.z = THREE.MathUtils.damp(mesh.scale.z, target.scale[2], smoothSpeed, delta);
    });
  });

  const initial = MORPH_CONFIGS[clampedStage] ?? MORPH_CONFIGS[0];
  const matPool = [
    materials.basalt,
    materials.travertine,
    materials.basalt,
    materials.travertine,
    materials.copper,
    materials.copper,
    materials.smokedCrystal,
  ];

  return (
    <group ref={rootRef} position={[0, 0.05, 0]}>
      {initial.map((frag, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          position={frag.pos}
          rotation={frag.rot}
          scale={frag.scale}
          material={matPool[idx]}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  );
}

function SculptureScene({
  mode,
  activeStageIndex,
  preset,
  accentHex,
  reducedMotion,
}: {
  mode: "chamber" | "morph";
  activeStageIndex: number;
  preset: SculpturePreset;
  accentHex: string;
  reducedMotion: boolean;
}) {
  const materials = useArchitecturalMaterials(accentHex);

  return (
    <>
      <ambientLight intensity={0.44} />
      <directionalLight position={[4, 6, 5]} intensity={1.55} color="#FFF4E6" />
      <directionalLight position={[-4.5, 2.8, -3.2]} intensity={0.95} color="#EAE2D6" />
      <pointLight position={[-3.5, -1.5, 3.5]} intensity={0.85} color={accentHex} />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#FFF8EF"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#D88A66"
          position={[-5, 1.2, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#E2E8F0"
          position={[5, 0.5, -2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 4, 1]}
        />
      </Environment>

      {mode === "chamber" ? (
        <ChamberMonolith
          preset={preset}
          materials={materials}
          reducedMotion={reducedMotion}
        />
      ) : (
        <MorphingMonolith
          stageIndex={activeStageIndex}
          materials={materials}
          reducedMotion={reducedMotion}
        />
      )}

      <ContactShadows
        position={[0, -1.52, 0]}
        opacity={0.48}
        scale={6}
        blur={2.3}
        far={3.4}
        color="#070605"
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.5}
        minPolarAngle={Math.PI * 0.25}
        maxPolarAngle={Math.PI * 0.68}
      />
    </>
  );
}

export function ArchSculpture3D({
  mode,
  activeStageIndex = 0,
  preset = "cantilever-slab",
  accentHex,
  fallbackImage,
  fallbackAlt,
  className,
}: ArchSculpture3DProps) {
  const { isReducedMotion } = useSmoothScroll();
  const [webglOk] = useState(() => supportsWebGL());
  const [imgFailed, setImgFailed] = useState(false);

  const fallbackNode = (
    <div className="relative w-full h-full min-h-[300px] bg-[#161412] border border-[#F2EEE8]/12 flex items-center justify-center overflow-hidden">
      {!imgFailed && fallbackImage ? (
        <img
          src={fallbackImage}
          alt={fallbackAlt}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover opacity-85"
        />
      ) : (
        <div className="flex flex-col items-center gap-2 px-6 text-center">
          <span className="w-3 h-3 rotate-45 bg-[#D88A66]" aria-hidden="true" />
          <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#A89F95]">
            {fallbackAlt}
          </span>
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0E0D0C]/70 via-transparent to-transparent"
      />
      <span className="absolute bottom-3 left-3 font-mono text-[10px] tracking-[0.16em] uppercase text-[#D88A66]">
        ARCHITECTURAL STUDY · {preset.toUpperCase()}
      </span>
    </div>
  );

  return (
    <div
      className={cn(
        "relative w-full h-full min-h-[320px] select-none overflow-hidden",
        className
      )}
      data-cursor="DRAG 3D"
    >
      {webglOk ? (
        <CanvasErrorBoundary fallback={fallbackNode}>
          <Canvas
            className="!absolute !inset-0"
            dpr={[1, 1.75]}
            camera={{ position: [0, 0.35, 5.1], fov: 36 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
          >
            <SculptureScene
              mode={mode}
              activeStageIndex={activeStageIndex}
              preset={preset}
              accentHex={accentHex}
              reducedMotion={isReducedMotion}
            />
          </Canvas>
        </CanvasErrorBoundary>
      ) : (
        fallbackNode
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 w-3 h-3 border-t border-l border-[#D88A66]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 w-3 h-3 border-b border-r border-[#D88A66]/55"
      />
    </div>
  );
}
