import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Clock,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  FogExp2,
  Group,
  HemisphereLight,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  RepeatWrapping,
  RingGeometry,
  Scene,
  SpotLight,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";
import gsap from "gsap";
import { ARCHIVE_PILLARS, type PillarKey } from "../../data/archive";
import { ARCHIVE_ASSETS } from "../../data/worlds";

export interface ArchiveHallCanvasProps {
  activePillar: PillarKey;
  onSelectPillar: (pillar: PillarKey) => void;
  onOpenSpread: () => void;
  onWebGLError?: () => void;
}

const PILLAR_ORDER: PillarKey[] = ["I", "II", "III"];
const PILLAR_ANGLES: Record<PillarKey, number> = {
  I: 0,
  II: (2 * Math.PI) / 3,
  III: -(2 * Math.PI) / 3,
};
const TARGET_ROTATIONS: Record<PillarKey, number> = {
  I: 0,
  II: -(2 * Math.PI) / 3,
  III: (2 * Math.PI) / 3,
};

function shortestAngleTarget(current: number, target: number): number {
  const twoPi = Math.PI * 2;
  const diff = ((((target - current) % twoPi) + twoPi + Math.PI) % twoPi) - Math.PI;
  return current + diff;
}

function createProceduralStoneTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5B564D";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const w = 4 + (i % 18);
      const h = 1 + (i % 3);
      ctx.fillStyle =
        i % 3 === 0
          ? "rgba(239,235,225,0.06)"
          : i % 3 === 1
          ? "rgba(20,19,17,0.10)"
          : "rgba(187,166,126,0.05)";
      ctx.fillRect(x, y, w, h);
    }
    // Subtle architectural stone block joint lines
    ctx.strokeStyle = "rgba(20,19,17,0.18)";
    ctx.lineWidth = 1;
    for (let y = 64; y < 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createBeamAlphaTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#000000");
    grad.addColorStop(0.28, "#000000");
    grad.addColorStop(0.56, "#363636");
    grad.addColorStop(0.82, "#1c1c1c");
    grad.addColorStop(1, "#000000");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 256);
  }
  const tex = new CanvasTexture(canvas);
  return tex;
}

function createFloorAlphaTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.55, "#b8b8b8");
    grad.addColorStop(0.85, "#3a3a3a");
    grad.addColorStop(1, "#000000");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new CanvasTexture(canvas);
}

function drawPlaqueCanvas(
  canvas: HTMLCanvasElement,
  pillar: PillarKey,
  title: string,
  active: boolean
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = active ? "#1F1D1A" : "#171513";
  ctx.fillRect(0, 0, w, h);

  // Outer brass/stone architectural hairline
  ctx.strokeStyle = active ? "#D8C7A6" : "#6E685C";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Top vermilion registration bar when active
  ctx.fillStyle = active ? "#E05246" : "#5B554B";
  ctx.fillRect(24, 22, w - 48, 6);

  // Roman numeral
  ctx.fillStyle = active ? "#EFEBE1" : "#B8B2A6";
  ctx.font = '700 116px "Instrument Sans", Georgia, serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pillar, w / 2, h * 0.45);

  // Subtitle
  ctx.fillStyle = active ? "#D8C7A6" : "#8F8A80";
  ctx.font = '700 34px "Instrument Sans", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(title, w / 2, h * 0.79);
}

interface PedestalRig {
  pillar: PillarKey;
  title: string;
  pivotGroup: Group;
  facingGroup: Group;
  hoverGroup: Group;
  baseHoverY: number;
  plaqueCanvas: HTMLCanvasElement;
  plaqueTexture: CanvasTexture;
  tabMaterial: MeshStandardMaterial;
  edgeMaterial: MeshStandardMaterial;
}

export function ArchiveHallCanvas({
  activePillar,
  onSelectPillar,
  onOpenSpread,
  onWebGLError,
}: ArchiveHallCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const activePillarRef = useRef<PillarKey>(activePillar);
  const onSelectPillarRef = useRef(onSelectPillar);
  const onOpenSpreadRef = useRef(onOpenSpread);
  const onWebGLErrorRef = useRef(onWebGLError);

  activePillarRef.current = activePillar;
  onSelectPillarRef.current = onSelectPillar;
  onOpenSpreadRef.current = onOpenSpread;
  onWebGLErrorRef.current = onWebGLError;

  const sceneRefs = useRef<{
    turntableGroup: Group;
    rigs: Map<PillarKey, PedestalRig>;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Silent pre-flight WebGL probe before Three instantiates WebGLRenderer (prevents console error if WebGL disabled)
    let hasWebGL = false;
    try {
      const probe = document.createElement("canvas");
      const gl =
        probe.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
        probe.getContext("webgl", { failIfMajorPerformanceCaveat: false });
      if (gl) {
        hasWebGL = true;
        if ("getExtension" in gl) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      }
    } catch {
      hasWebGL = false;
    }

    if (!hasWebGL) {
      onWebGLErrorRef.current?.();
      return;
    }

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLErrorRef.current?.();
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const geometries: BufferGeometry[] = [];
    const materials: Material[] = [];
    const textures: Texture[] = [];

    const trackGeo = <T extends BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    const scene = new Scene();
    scene.fog = new FogExp2(0x141311, 0.042);

    const camera = new PerspectiveCamera(35, width / height, 0.1, 45);
    camera.position.set(0, 3.1, 9.05);
    camera.lookAt(0, 1.08, 0.55);

    // Subtle museum floor & orbital gallery rings with soft radial horizon fade
    const floorAlphaTex = trackTex(createFloorAlphaTexture());
    const floorGeo = trackGeo(new CircleGeometry(11.5, 64));
    const floorMat = trackMat(
      new MeshStandardMaterial({
        color: 0x151412,
        alphaMap: floorAlphaTex,
        transparent: true,
        roughness: 0.92,
        metalness: 0.04,
      })
    );
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ringGeo = trackGeo(new RingGeometry(3.14, 3.22, 96));
    const ringMat = trackMat(
      new MeshBasicMaterial({
        color: 0x35312a,
        side: DoubleSide,
        transparent: true,
        opacity: 0.7,
      })
    );
    const ring = new Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    const outerRingGeo = trackGeo(new RingGeometry(3.86, 3.89, 96));
    const outerRing = new Mesh(outerRingGeo, ringMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.005;
    scene.add(outerRing);

    // Ambient + rim lights so rear pedestals keep architectural silhouette
    const ambient = new AmbientLight(0xeee7da, 0.38);
    scene.add(ambient);

    const hemi = new HemisphereLight(0xf3ece0, 0x191714, 0.55);
    scene.add(hemi);

    const rimLight = new DirectionalLight(0xd9d0c1, 0.6);
    rimLight.position.set(-5.5, 5.5, -4.5);
    scene.add(rimLight);

    // Real warm-white museum SpotLight locked onto C-position pedestal
    const RADIUS = 3.15;
    const spotLight = new SpotLight(0xfff4e0, 58, 18, 0.42, 0.68, 1.65);
    spotLight.position.set(0.35, 6.4, RADIUS + 0.9);
    spotLight.castShadow = true;
    spotLight.shadow.mapSize.set(1024, 1024);
    spotLight.shadow.bias = -0.0005;
    spotLight.target.position.set(0, 1.35, RADIUS);
    scene.add(spotLight);
    scene.add(spotLight.target);

    // Soft translucent volumetric light beam cone fading smoothly at top and floor
    const beamTex = trackTex(createBeamAlphaTexture());
    const beamGeo = trackGeo(new CylinderGeometry(0.18, 1.56, 6.4, 32, 1, true));
    const beamMat = trackMat(
      new MeshBasicMaterial({
        color: 0xfff3de,
        alphaMap: beamTex,
        transparent: true,
        opacity: 0.44,
        blending: AdditiveBlending,
        depthWrite: false,
        side: DoubleSide,
      })
    );
    const beamCone = new Mesh(beamGeo, beamMat);
    beamCone.position.set(0.14, 3.2, RADIUS + 0.34);
    beamCone.rotation.x = -0.1;
    beamCone.rotation.z = 0.04;
    scene.add(beamCone);

    // Shared procedural stone material (+ optional async WebP texture swap)
    const fallbackStoneTex = trackTex(createProceduralStoneTexture());
    const stoneMat = trackMat(
      new MeshStandardMaterial({
        map: fallbackStoneTex,
        color: 0xaba396,
        roughness: 0.85,
        metalness: 0.04,
      })
    );
    const darkStoneMat = trackMat(
      new MeshStandardMaterial({
        color: 0x3b3730,
        roughness: 0.88,
        metalness: 0.06,
      })
    );

    const loader = new TextureLoader();
    let disposed = false;
    loader.load(
      ARCHIVE_ASSETS.pedestalStone,
      (loadedTex) => {
        if (disposed) {
          loadedTex.dispose();
          return;
        }
        loadedTex.colorSpace = SRGBColorSpace;
        loadedTex.wrapS = RepeatWrapping;
        loadedTex.wrapT = RepeatWrapping;
        loadedTex.repeat.set(2, 2);
        textures.push(loadedTex);
        stoneMat.map = loadedTex;
        stoneMat.color.setHex(0xd8d1c4);
        stoneMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Silent procedural fallback if texture is unavailable
      }
    );

    // Shared pedestal geometries
    const baseLowerGeo = trackGeo(new BoxGeometry(1.18, 0.14, 1.18));
    const baseUpperGeo = trackGeo(new BoxGeometry(1.02, 0.1, 1.02));
    const shaftGeo = trackGeo(new CylinderGeometry(0.41, 0.45, 1.16, 24));
    const fluteRibGeo = trackGeo(new BoxGeometry(0.052, 1.14, 0.045));
    const capLowerGeo = trackGeo(new BoxGeometry(1.02, 0.1, 1.02));
    const capUpperGeo = trackGeo(new BoxGeometry(1.16, 0.1, 1.16));
    const plaqueGeo = trackGeo(new PlaneGeometry(0.62, 0.35));

    // Shared folder geometries & materials
    const folioBaseGeo = trackGeo(new BoxGeometry(0.78, 0.026, 0.56));
    const folderBodyGeo = trackGeo(new BoxGeometry(0.74, 0.024, 0.54));
    const paperInsertGeo = trackGeo(new BoxGeometry(0.66, 0.014, 0.48));
    const tabGeo = trackGeo(new BoxGeometry(0.22, 0.026, 0.08));
    const edgeStripGeo = trackGeo(new BoxGeometry(0.742, 0.01, 0.018));

    const folioBaseMat = trackMat(
      new MeshStandardMaterial({ color: 0xbba67e, roughness: 0.78 })
    );
    const midFolderMat = trackMat(
      new MeshStandardMaterial({ color: 0xd8c7a6, roughness: 0.74 })
    );
    const topFolderMat = trackMat(
      new MeshStandardMaterial({ color: 0xe3d4b7, roughness: 0.7 })
    );
    const paperInsertMat = trackMat(
      new MeshStandardMaterial({ color: 0xefebe1, roughness: 0.85 })
    );

    // Turntable group holding 3 pedestals in isosceles triangle
    const turntableGroup = new Group();
    const initialPillar = activePillarRef.current;
    turntableGroup.rotation.y = TARGET_ROTATIONS[initialPillar];
    scene.add(turntableGroup);

    const rigs = new Map<PillarKey, PedestalRig>();
    const hitTargets: Object3D[] = [];

    const registerHitMesh = (mesh: Object3D, pillar: PillarKey) => {
      mesh.userData.pillarKey = pillar;
      hitTargets.push(mesh);
    };

    for (const pillar of PILLAR_ORDER) {
      const groupMeta = ARCHIVE_PILLARS.find((g) => g.pillar === pillar);
      const angle = PILLAR_ANGLES[pillar];
      const isActive = pillar === initialPillar;

      const pivotGroup = new Group();
      pivotGroup.position.set(
        RADIUS * Math.sin(angle),
        0,
        RADIUS * Math.cos(angle)
      );

      // Counter-rotating facingGroup keeps plaques & folders facing the viewer
      const facingGroup = new Group();
      facingGroup.rotation.y = -turntableGroup.rotation.y;

      // Pedestal Base
      const baseLower = new Mesh(baseLowerGeo, darkStoneMat);
      baseLower.position.y = 0.07;
      baseLower.castShadow = true;
      baseLower.receiveShadow = true;
      facingGroup.add(baseLower);
      registerHitMesh(baseLower, pillar);

      const baseUpper = new Mesh(baseUpperGeo, stoneMat);
      baseUpper.position.y = 0.19;
      baseUpper.castShadow = true;
      baseUpper.receiveShadow = true;
      facingGroup.add(baseUpper);
      registerHitMesh(baseUpper, pillar);

      // Fluted Architectural Column Shaft
      const shaft = new Mesh(shaftGeo, stoneMat);
      shaft.position.y = 0.82;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      facingGroup.add(shaft);
      registerHitMesh(shaft, pillar);

      for (let f = 0; f < 12; f++) {
        const theta = (f / 12) * Math.PI * 2;
        const rib = new Mesh(fluteRibGeo, darkStoneMat);
        rib.position.set(Math.sin(theta) * 0.42, 0.82, Math.cos(theta) * 0.42);
        rib.rotation.y = theta;
        rib.castShadow = true;
        facingGroup.add(rib);
      }

      // Stepped Capital
      const capLower = new Mesh(capLowerGeo, stoneMat);
      capLower.position.y = 1.45;
      capLower.castShadow = true;
      capLower.receiveShadow = true;
      facingGroup.add(capLower);
      registerHitMesh(capLower, pillar);

      const capUpper = new Mesh(capUpperGeo, darkStoneMat);
      capUpper.position.y = 1.55;
      capUpper.castShadow = true;
      capUpper.receiveShadow = true;
      facingGroup.add(capUpper);
      registerHitMesh(capUpper, pillar);

      // Procedural Canvas Roman Numeral Plaque on front face
      const plaqueCanvas = document.createElement("canvas");
      plaqueCanvas.width = 512;
      plaqueCanvas.height = 288;
      drawPlaqueCanvas(
        plaqueCanvas,
        pillar,
        groupMeta?.title ?? "",
        isActive
      );
      const plaqueTexture = trackTex(new CanvasTexture(plaqueCanvas));
      plaqueTexture.colorSpace = SRGBColorSpace;
      const plaqueMat = trackMat(
        new MeshBasicMaterial({ map: plaqueTexture })
      );
      const plaqueMesh = new Mesh(plaqueGeo, plaqueMat);
      plaqueMesh.position.set(0, 1.02, 0.465);
      facingGroup.add(plaqueMesh);
      registerHitMesh(plaqueMesh, pillar);

      // Tactile 3D Stack of Manila Folders on top (y = 1.60)
      const stackBaseY = 1.615;
      const folioBase = new Mesh(folioBaseGeo, folioBaseMat);
      folioBase.position.set(0, stackBaseY, 0);
      folioBase.rotation.y = -0.04;
      folioBase.castShadow = true;
      folioBase.receiveShadow = true;
      facingGroup.add(folioBase);
      registerHitMesh(folioBase, pillar);

      const midFolder = new Mesh(folderBodyGeo, midFolderMat);
      midFolder.position.set(-0.015, stackBaseY + 0.026, 0.01);
      midFolder.rotation.y = 0.05;
      midFolder.castShadow = true;
      midFolder.receiveShadow = true;
      facingGroup.add(midFolder);
      registerHitMesh(midFolder, pillar);

      const baseHoverY = stackBaseY + 0.054;
      const hoverGroup = new Group();
      hoverGroup.position.set(0.01, baseHoverY, 0);
      hoverGroup.rotation.y = -0.025;

      const topFolder = new Mesh(folderBodyGeo, topFolderMat);
      topFolder.castShadow = true;
      topFolder.receiveShadow = true;
      hoverGroup.add(topFolder);
      registerHitMesh(topFolder, pillar);

      const paperInsert = new Mesh(paperInsertGeo, paperInsertMat);
      paperInsert.position.set(0.025, 0.008, -0.018);
      hoverGroup.add(paperInsert);

      const tabMaterial = trackMat(
        new MeshStandardMaterial({
          color: isActive ? 0xa6342b : 0x8f7b59,
          emissive: isActive ? 0x380d09 : 0x000000,
          roughness: 0.65,
        })
      );
      const tabMesh = new Mesh(tabGeo, tabMaterial);
      tabMesh.position.set(0.22, 0.002, -0.285);
      tabMesh.castShadow = true;
      hoverGroup.add(tabMesh);
      registerHitMesh(tabMesh, pillar);

      const edgeMaterial = trackMat(
        new MeshStandardMaterial({
          color: isActive ? 0xe05246 : 0xbba67e,
          emissive: isActive ? 0x3b110d : 0x000000,
          roughness: 0.5,
        })
      );
      const edgeStrip = new Mesh(edgeStripGeo, edgeMaterial);
      edgeStrip.position.set(0, 0.004, 0.272);
      hoverGroup.add(edgeStrip);
      registerHitMesh(edgeStrip, pillar);

      facingGroup.add(hoverGroup);
      pivotGroup.add(facingGroup);
      turntableGroup.add(pivotGroup);

      rigs.set(pillar, {
        pillar,
        title: groupMeta?.title ?? "",
        pivotGroup,
        facingGroup,
        hoverGroup,
        baseHoverY,
        plaqueCanvas,
        plaqueTexture,
        tabMaterial,
        edgeMaterial,
      });
    }

    sceneRefs.current = { turntableGroup, rigs };

    // Drifting ambient dust motes inside spotlight volume
    const dustCount = 85;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 4.4;
      dustPositions[i * 3 + 1] = 0.4 + Math.random() * 4.2;
      dustPositions[i * 3 + 2] = RADIUS - 1.5 + (Math.random() - 0.5) * 3.8;
      dustSeeds[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = trackGeo(new BufferGeometry());
    dustGeo.setAttribute("position", new BufferAttribute(dustPositions, 3));
    const dustMat = trackMat(
      new PointsMaterial({
        size: 0.036,
        color: 0xefe5d2,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
        blending: AdditiveBlending,
      })
    );
    const dustPoints = new Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Raycaster interaction
    const raycaster = new Raycaster();
    const pointer = new Vector2();
    let hoveredPillar: PillarKey | null = null;
    let downX = 0;
    let downY = 0;

    const getHitPillar = (clientX: number, clientY: number): PillarKey | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      const hitKey = hits[0]?.object?.userData?.pillarKey as PillarKey | undefined;
      return hitKey ?? null;
    };

    const onPointerMove = (e: PointerEvent) => {
      hoveredPillar = getHitPillar(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hoveredPillar ? "pointer" : "default";
    };

    const onPointerLeave = () => {
      hoveredPillar = null;
      renderer.domElement.style.cursor = "default";
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onClick = (e: MouseEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 12) return;
      const hitPillar = getHitPillar(e.clientX, e.clientY);
      if (!hitPillar) return;
      if (hitPillar === activePillarRef.current) {
        onOpenSpreadRef.current();
      } else {
        onSelectPillarRef.current(hitPillar);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("click", onClick);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.round(entry.contentRect.width), 320);
      const h = Math.max(Math.round(entry.contentRect.height), 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Gentle dust mote drift
      const posAttr = dustGeo.getAttribute("position") as BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        const seed = dustSeeds[i];
        let y = posAttr.getY(i) + 0.0018;
        if (y > 4.7) y = 0.45;
        posAttr.setY(i, y);
        posAttr.setX(
          i,
          posAttr.getX(i) + Math.sin(elapsed * 0.45 + seed) * 0.0007
        );
      }
      posAttr.needsUpdate = true;

      // Hover lift feedback on top manila folder
      rigs.forEach((rig) => {
        const isHover = hoveredPillar === rig.pillar;
        const targetY = isHover ? rig.baseHoverY + 0.068 : rig.baseHoverY;
        const targetRotX = isHover ? -0.055 : 0;
        rig.hoverGroup.position.y += (targetY - rig.hoverGroup.position.y) * 0.16;
        rig.hoverGroup.rotation.x += (targetRotX - rig.hoverGroup.rotation.x) * 0.16;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      gsap.killTweensOf(turntableGroup.rotation);

      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("click", onClick);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
  }, []);

  // Rotate triangle smoothly to bring chosen pillar into C-position & update active highlights
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const { turntableGroup, rigs } = refs;

    const targetY = shortestAngleTarget(
      turntableGroup.rotation.y,
      TARGET_ROTATIONS[activePillar]
    );

    gsap.killTweensOf(turntableGroup.rotation);
    gsap.to(turntableGroup.rotation, {
      y: targetY,
      duration: 0.85,
      ease: "power3.inOut",
      onUpdate: () => {
        rigs.forEach((rig) => {
          rig.facingGroup.rotation.y = -turntableGroup.rotation.y;
        });
      },
    });

    rigs.forEach((rig) => {
      const isActive = rig.pillar === activePillar;
      drawPlaqueCanvas(rig.plaqueCanvas, rig.pillar, rig.title, isActive);
      rig.plaqueTexture.needsUpdate = true;

      rig.tabMaterial.color.setHex(isActive ? 0xa6342b : 0x8f7b59);
      rig.tabMaterial.emissive.setHex(isActive ? 0x380d09 : 0x000000);
      rig.edgeMaterial.color.setHex(isActive ? 0xe05246 : 0xbba67e);
      rig.edgeMaterial.emissive.setHex(isActive ? 0x3b110d : 0x000000);
    });
  }, [activePillar]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="w-full h-full relative select-none"
    />
  );
}
