import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, Moon, Pause, Play, RotateCcw, Sun, Sunrise, Sunset } from 'lucide-react';
import { gsap } from '../lib/motion';
import { useApp } from '../context/AppContext';

export type TimeOfDay = 'dawn' | 'noon' | 'sunset' | 'night';

interface ZoneMeta {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  unitsLabelAr: string;
  unitsLabelEn: string;
  camPos: [number, number, number];
  target: [number, number, number];
}

const ZONES: ZoneMeta[] = [
  {
    id: 'cliff-pavilions',
    slug: 'cliff-pavilions',
    nameAr: 'أجنحة الجرف',
    nameEn: 'Cliff Pavilions',
    descAr: '١٢ فيلا كابولية من ٣ مستويات فوق حافة الصخر مع مسابح مرايا لا متناهية.',
    descEn: '12 three-tier cantilevered villas poised on the cliff edge with mirror infinity pools.',
    unitsLabelAr: '٤–٦ غرف · من 610 م²',
    unitsLabelEn: '4–6 BR · From 610 sqm',
    camPos: [15, 9.5, 22],
    target: [-6, 2.8, 3],
  },
  {
    id: 'light-terraces',
    slug: 'light-terraces',
    nameAr: 'تراسات الضوء',
    nameEn: 'Light Terraces',
    descAr: '٢٤ مسكناً متدرجاً على ٤ طبقات مع مسابح غاطسة وشرائح برونز معتّق.',
    descEn: '24 stepped residences across 4 tiers with plunge pools and fluted bronze louvers.',
    unitsLabelAr: '٢–٤ غرف · من 285 م²',
    unitsLabelEn: '2–4 BR · From 285 sqm',
    camPos: [18, 12, 17],
    target: [4.5, 4.2, -1],
  },
  {
    id: 'panorama-crown',
    slug: 'panorama-crown',
    nameAr: 'دار البانوراما',
    nameEn: 'Panorama Crown',
    descAr: '٨ وحدات بنتهاوس نادرة على ٦ مستويات متراجعة تتوّج قمة شبه الجزيرة.',
    descEn: '8 rare setback sky penthouses crowning the western crest across 6 levels.',
    unitsLabelAr: '٣–٥ غرف · من 540 م²',
    unitsLabelEn: '3–5 BR · From 540 sqm',
    camPos: [25, 16, 14],
    target: [12, 8.2, -8],
  },
];

const FALLBACK_IMAGES: Record<TimeOfDay, string> = {
  dawn: '/images/hero-dawn-aerial.webp',
  noon: '/images/ext-pool-noon.webp',
  sunset: '/images/hero-golden-hour.webp',
  night: '/images/ext-night-sanctuary.webp',
};

function makeTravertineTexture(THREE: typeof import('three')) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d7cbb8';
  ctx.fillRect(0, 0, 512, 512);
  // Horizontal sedimentary veins
  for (let y = 0; y < 512; y += 2) {
    const shade = 205 + Math.sin(y * 0.08) * 10 + (Math.random() - 0.5) * 14;
    ctx.fillStyle = `rgb(${shade + 10}, ${shade}, ${shade - 16})`;
    ctx.fillRect(0, y, 512, 2);
  }
  // Slab joints (horizontal & staggered vertical)
  ctx.strokeStyle = 'rgba(72, 62, 50, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const offset = (row % 2) * 128;
    for (let x = offset; x < 512; x += 256) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 128);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(2, 1);
  return tex;
}

function makeBasaltTexture(THREE: typeof import('three')) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2d2c29';
  ctx.fillRect(0, 0, 512, 512);
  // Board-formed vertical bands
  for (let x = 0; x < 512; x += 32) {
    const v = 40 + (Math.random() - 0.5) * 12;
    ctx.fillStyle = `rgb(${v}, ${v - 1}, ${v - 3})`;
    ctx.fillRect(x, 0, 31, 512);
  }
  for (let i = 0; i < 1600; i++) {
    const v = 30 + Math.random() * 28;
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(3, 2);
  return tex;
}

function makeOakTexture(THREE: typeof import('three')) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4f3a2a';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 8) {
    ctx.fillStyle = '#2a1d14';
    ctx.fillRect(x, 0, 2, 256);
    ctx.fillStyle = `rgb(${78 + Math.random() * 14}, ${56 + Math.random() * 10}, ${39 + Math.random() * 8})`;
    ctx.fillRect(x + 2, 0, 6, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(2, 2);
  return tex;
}

export const Maqam3DScene: React.FC<{
  initialTime?: TimeOfDay;
  compact?: boolean;
  onSelectZone?: (slug: string) => void;
}> = ({ initialTime = 'sunset', compact = false, onSelectZone }) => {
  const { lang, t } = useApp();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(initialTime);
  const [exploded, setExploded] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [selectedZone, setSelectedZone] = useState<ZoneMeta | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  const timeRef = useRef<TimeOfDay>(timeOfDay);
  const explodedRef = useRef<boolean>(exploded);
  const tourRef = useRef<boolean>(false);
  const tourProgressRef = useRef<{ t: number }>({ t: 0 });
  const tourTweenRef = useRef<gsap.core.Tween | null>(null);
  const camTargetGoal = useRef<{ pos: [number, number, number]; target: [number, number, number] } | null>(null);

  useEffect(() => {
    timeRef.current = timeOfDay;
  }, [timeOfDay]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  const stopSplineTour = () => {
    tourRef.current = false;
    setTourActive(false);
    tourTweenRef.current?.kill();
    tourTweenRef.current = null;
  };

  const toggleSplineTour = () => {
    if (tourRef.current) {
      stopSplineTour();
      return;
    }
    camTargetGoal.current = null;
    tourRef.current = true;
    setTourActive(true);
    tourProgressRef.current.t = 0;
    tourTweenRef.current = gsap.to(tourProgressRef.current, {
      t: 1,
      duration: 12,
      ease: 'power1.inOut',
      repeat: -1,
      yoyo: true,
    });
  };

  const handleReset = () => {
    stopSplineTour();
    setSelectedZone(null);
    setExploded(false);
    camTargetGoal.current = { pos: [31, 18, 36], target: [2.5, 5.2, -2.5] };
  };

  const focusZone = (z: ZoneMeta) => {
    stopSplineTour();
    setSelectedZone(z);
    camTargetGoal.current = { pos: z.camPos, target: z.target };
    onSelectZone?.(z.slug);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;

    (async () => {
      try {
        const THREE = await import('three');
        const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
        if (disposed) return;

        // Test WebGL support safely
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
        if (!gl) {
          setWebglFailed(true);
          setLoading(false);
          return;
        }

        const isMobile = window.innerWidth < 768;
        const width = container.clientWidth || 960;
        const height = container.clientHeight || 540;

        const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.domElement.className = 'viewer-3d-canvas';
        const onContextLost = (e: Event) => {
          e.preventDefault();
          cancelAnimationFrame(rafId);
          setWebglFailed(true);
        };
        const onContextRestored = () => {
          if (!disposed) {
            setWebglFailed(false);
          }
        };
        renderer.domElement.addEventListener('webglcontextlost', onContextLost);
        renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x1f2228, 0.0085);

        const camera = new THREE.PerspectiveCamera(38, width / height, 0.5, 320);
        camera.position.set(31, 18, 36);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.target.set(2.5, 5.2, -2.5);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.maxPolarAngle = Math.PI * 0.485;
        controls.minPolarAngle = 0.18;
        controls.minDistance = 12;
        controls.maxDistance = 62;
        controls.update();

        // Cancel auto fly-to & spline tour immediately when user grabs controls
        const onStart = () => {
          camTargetGoal.current = null;
          if (tourRef.current) stopSplineTour();
        };
        controls.addEventListener('start', onStart);

        // Smooth CatmullRomCurve3 architectural fly-through path
        const camSpline = new THREE.CatmullRomCurve3([
          new THREE.Vector3(31, 18, 36),
          new THREE.Vector3(14, 11, 27),
          new THREE.Vector3(-4, 9.5, 21),
          new THREE.Vector3(14, 14, 16),
          new THREE.Vector3(28, 19, 12),
        ]);
        const lookSpline = new THREE.CatmullRomCurve3([
          new THREE.Vector3(2.5, 5.2, -2.5),
          new THREE.Vector3(-4, 2.8, 2.5),
          new THREE.Vector3(-5, 3.2, 2.0),
          new THREE.Vector3(5, 4.8, -1.5),
          new THREE.Vector3(12, 8.2, -7.2),
        ]);

        // Textures & PBR Materials
        const travTex = makeTravertineTexture(THREE);
        const basaltTex = makeBasaltTexture(THREE);
        const oakTex = makeOakTexture(THREE);

        const travertineMat = new THREE.MeshStandardMaterial({
          map: travTex,
          bumpMap: travTex,
          bumpScale: 0.06,
          roughness: 0.72,
          metalness: 0.03,
        });
        const basaltMat = new THREE.MeshStandardMaterial({
          map: basaltTex,
          bumpMap: basaltTex,
          bumpScale: 0.1,
          roughness: 0.88,
          metalness: 0.08,
        });
        const bronzeMat = new THREE.MeshStandardMaterial({
          color: 0x6e5638,
          roughness: 0.38,
          metalness: 0.82,
        });
        const oakMat = new THREE.MeshStandardMaterial({
          map: oakTex,
          roughness: 0.75,
          metalness: 0.05,
        });
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0x9cb4c2,
          roughness: 0.08,
          metalness: 0.32,
          transparent: true,
          opacity: 0.58,
          envMapIntensity: 1.25,
        });
        const interiorGlowMat = new THREE.MeshStandardMaterial({
          color: 0x2c241b,
          emissive: 0xffb766,
          emissiveIntensity: 0.9,
          roughness: 0.9,
        });
        const poolWaterMat = new THREE.MeshStandardMaterial({
          color: 0x16313a,
          roughness: 0.09,
          metalness: 0.7,
        });
        const seaMat = new THREE.MeshStandardMaterial({
          color: 0x19313d,
          roughness: 0.24,
          metalness: 0.55,
        });
        const oliveLeafMat = new THREE.MeshStandardMaterial({
          color: 0x5c6850,
          roughness: 0.92,
        });
        const trunkMat = new THREE.MeshStandardMaterial({
          color: 0x453b31,
          roughness: 0.95,
        });
        const bollardGlowMat = new THREE.MeshStandardMaterial({
          color: 0xffd296,
          emissive: 0xffb45c,
          emissiveIntensity: 1.2,
        });

        // Sky dome shader
        const skyGeo = new THREE.SphereGeometry(180, 32, 20);
        const skyUniforms = {
          topColor: { value: new THREE.Color(0x28384e) },
          horizonColor: { value: new THREE.Color(0xe6a777) },
          bottomColor: { value: new THREE.Color(0x161a1f) },
        };
        const skyMat = new THREE.ShaderMaterial({
          side: THREE.BackSide,
          depthWrite: false,
          uniforms: skyUniforms,
          vertexShader: `
            varying vec3 vWorldPos;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `,
          fragmentShader: `
            uniform vec3 topColor;
            uniform vec3 horizonColor;
            uniform vec3 bottomColor;
            varying vec3 vWorldPos;
            void main() {
              float h = normalize(vWorldPos).y;
              vec3 col = h >= 0.0
                ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.52))
                : mix(horizonColor, bottomColor, pow(clamp(-h, 0.0, 1.0), 0.55));
              gl_FragColor = vec4(col, 1.0);
            }
          `,
        });
        scene.add(new THREE.Mesh(skyGeo, skyMat));

        // Lights
        const hemiLight = new THREE.HemisphereLight(0xffdfb0, 0x2a2c30, 0.65);
        scene.add(hemiLight);

        const sunLight = new THREE.DirectionalLight(0xffd2a0, 2.4);
        sunLight.position.set(-28, 16, 22);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = isMobile ? 512 : 1024;
        sunLight.shadow.mapSize.height = isMobile ? 512 : 1024;
        sunLight.shadow.camera.near = 2;
        sunLight.shadow.camera.far = 90;
        const d = 28;
        sunLight.shadow.camera.left = -d;
        sunLight.shadow.camera.right = d;
        sunLight.shadow.camera.top = d;
        sunLight.shadow.camera.bottom = -d;
        sunLight.shadow.bias = -0.0005;
        scene.add(sunLight);

        const poolLight1 = new THREE.PointLight(0x5da9b8, 1.2, 16);
        poolLight1.position.set(-6, 1.4, 8.2);
        scene.add(poolLight1);

        const interiorPoint = new THREE.PointLight(0xffb563, 2.2, 24);
        interiorPoint.position.set(-5.5, 4.2, 3.5);
        scene.add(interiorPoint);

        // Sea Plane
        const seaGeo = new THREE.PlaneGeometry(360, 360, 16, 16);
        const seaMesh = new THREE.Mesh(seaGeo, seaMat);
        seaMesh.rotation.x = -Math.PI / 2;
        seaMesh.position.y = -3.8;
        scene.add(seaMesh);

        // Sculpted basalt cliff headland
        const cliffGroup = new THREE.Group();
        const cliffBlocks: Array<[number, number, number, number, number, number]> = [
          [-5, -2.0, 2.5, 22, 4.2, 18],
          [5, -0.8, -1.5, 19, 6.6, 16],
          [13, 0.8, -7.5, 17, 9.8, 15],
          [-13, -2.5, -3.5, 11, 3.2, 12],
          [2, -2.9, 9.5, 15, 2.4, 6],
        ];
        cliffBlocks.forEach(([x, y, z, w, h, dz]) => {
          const g = new THREE.BoxGeometry(w, h, dz);
          const m = new THREE.Mesh(g, basaltMat);
          m.position.set(x, y, z);
          m.castShadow = true;
          m.receiveShadow = true;
          cliffGroup.add(m);
        });
        scene.add(cliffGroup);

        // Helper: Olive tree
        function addOliveTree(x: number, y: number, z: number, scale = 1) {
          const g = new THREE.Group();
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.24 * scale, 1.3 * scale, 7), trunkMat);
          trunk.position.y = 0.65 * scale;
          trunk.rotation.z = 0.12;
          trunk.castShadow = true;
          g.add(trunk);
          const puffOffsets: Array<[number, number, number, number]> = [
            [0, 1.55, 0, 0.72],
            [0.45, 1.45, 0.2, 0.55],
            [-0.4, 1.42, -0.25, 0.52],
            [0.15, 1.8, -0.1, 0.48],
          ];
          for (const [px, py, pz, r] of puffOffsets) {
            const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r * scale, 1), oliveLeafMat);
            p.position.set(px * scale, py * scale, pz * scale);
            p.scale.set(1.25, 0.72, 1.1);
            p.castShadow = true;
            g.add(p);
          }
          g.position.set(x, y, z);
          scene.add(g);
        }

        // Helper: Bollard light
        function addBollard(x: number, y: number, z: number) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.14), bronzeMat);
          post.position.set(x, y + 0.34, z);
          scene.add(post);
          const glow = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.15), bollardGlowMat);
          glow.position.set(x, y + 0.58, z);
          scene.add(glow);
        }

        // Helper: Cantilevered Architectural Slab Tier
        function createTier(w: number, h: number, d: number, overhang: number, hasLouvers = true) {
          const g = new THREE.Group();
          // Floor slab
          const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.36, d), travertineMat);
          floor.position.y = 0.18;
          floor.castShadow = true;
          floor.receiveShadow = true;
          g.add(floor);

          // Interior glowing core
          const core = new THREE.Mesh(new THREE.BoxGeometry(w - 1.8, h - 0.55, d - 2.1), interiorGlowMat);
          core.position.set(0, h / 2, -0.4);
          g.add(core);

          // Smoked oak soffit lining
          const soffit = new THREE.Mesh(new THREE.BoxGeometry(w - 0.15, 0.1, d + overhang - 0.2), oakMat);
          soffit.position.set(0, h - 0.28, overhang / 2);
          g.add(soffit);

          // Glass facade front
          const glass = new THREE.Mesh(new THREE.BoxGeometry(w - 1.2, h - 0.5, 0.14), glassMat);
          glass.position.set(0, h / 2, d / 2 - 0.5);
          g.add(glass);

          // Side return travertine wall
          const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.52, h, d - 0.6), travertineMat);
          sideWall.position.set(-w / 2 + 0.26, h / 2, -0.2);
          sideWall.castShadow = true;
          sideWall.receiveShadow = true;
          g.add(sideWall);

          // Vertical fluted bronze louver screens
          if (hasLouvers) {
            const louverCount = Math.max(4, Math.floor(w * 0.6));
            const startX = -w * 0.1;
            for (let i = 0; i < louverCount; i++) {
              const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, h - 0.45, 0.22), bronzeMat);
              fin.position.set(startX + i * 0.28, h / 2, d / 2 - 0.34);
              fin.castShadow = true;
              g.add(fin);
            }
          }

          // Glass balustrade along terrace front
          const rail = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, 0.72, 0.06), glassMat);
          rail.position.set(0, 0.72, d / 2 + overhang - 0.25);
          g.add(rail);

          // Roof cantilevered travertine slab
          const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.42, d + overhang), travertineMat);
          roof.position.set(0, h + 0.02, overhang / 2);
          roof.castShadow = true;
          roof.receiveShadow = true;
          g.add(roof);

          return g;
        }

        const explodableLayers: Array<{ obj: import('three').Object3D; baseY: number; offset: number }> = [];
        const interactiveRoots: Array<{ obj: import('three').Object3D; zone: ZoneMeta }> = [];

        // --- ZONE 1: Cliff Pavilions ---
        const cliffGroupBuilding = new THREE.Group();
        cliffGroupBuilding.position.set(-6, 0.1, 2.5);
        cliffGroupBuilding.userData = { zoneId: 'cliff-pavilions' };

        // Mirror infinity pool terrace
        const deck = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.5, 7.2), travertineMat);
        deck.position.set(0.2, 0.25, 5.2);
        deck.receiveShadow = true;
        cliffGroupBuilding.add(deck);

        const poolFrame = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.58, 3.8), basaltMat);
        poolFrame.position.set(-0.2, 0.32, 6.2);
        cliffGroupBuilding.add(poolFrame);

        const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 3.2), poolWaterMat);
        poolWater.rotation.x = -Math.PI / 2;
        poolWater.position.set(-0.2, 0.62, 6.2);
        cliffGroupBuilding.add(poolWater);

        const cp1 = createTier(10.4, 2.55, 6.0, 1.3, false);
        cp1.position.set(-0.4, 0.5, 0);
        cliffGroupBuilding.add(cp1);

        const cp2 = createTier(11.6, 2.45, 5.8, 1.8, true);
        cp2.position.set(0.4, 3.05, 0.35);
        cliffGroupBuilding.add(cp2);
        explodableLayers.push({ obj: cp2, baseY: 3.05, offset: 2.2 });

        const cp3 = createTier(9.4, 2.35, 5.2, 2.1, true);
        cp3.position.set(-0.9, 5.5, 0.7);
        cliffGroupBuilding.add(cp3);
        explodableLayers.push({ obj: cp3, baseY: 5.5, offset: 4.5 });

        cliffGroupBuilding.traverse((o) => {
          o.userData.zoneId = 'cliff-pavilions';
        });
        scene.add(cliffGroupBuilding);
        interactiveRoots.push({ obj: cliffGroupBuilding, zone: ZONES[0] });

        // --- ZONE 2: Light Terraces (4 stepped tiers) ---
        const terraceGroup = new THREE.Group();
        terraceGroup.position.set(4.5, 2.4, -1.8);
        for (let i = 0; i < 4; i++) {
          const tier = createTier(8.6 - i * 0.4, 2.15, 4.8, 1.0, i % 2 === 1);
          const baseY = i * 2.18;
          tier.position.set(i * 0.35, baseY, -i * 1.35);
          terraceGroup.add(tier);
          if (i > 0) explodableLayers.push({ obj: tier, baseY, offset: i * 1.45 });
        }
        // Plunge pool on lowest terrace
        const plunge = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.8), poolWaterMat);
        plunge.rotation.x = -Math.PI / 2;
        plunge.position.set(0.4, 0.44, 3.2);
        terraceGroup.add(plunge);

        terraceGroup.traverse((o) => {
          o.userData.zoneId = 'light-terraces';
        });
        scene.add(terraceGroup);
        interactiveRoots.push({ obj: terraceGroup, zone: ZONES[1] });

        // --- ZONE 3: Panorama Crown (6 stepped levels) ---
        const crownGroup = new THREE.Group();
        crownGroup.position.set(12.2, 5.6, -7.8);
        for (let i = 0; i < 6; i++) {
          const w = 9.0 - i * 0.55;
          const d = 5.0 - i * 0.25;
          const tier = createTier(w, 2.05, d, 0.9, i % 2 === 0);
          const baseY = i * 2.08;
          tier.position.set(-i * 0.12, baseY, -i * 0.55);
          crownGroup.add(tier);
          if (i > 1) explodableLayers.push({ obj: tier, baseY, offset: (i - 1) * 1.4 });
        }
        crownGroup.traverse((o) => {
          o.userData.zoneId = 'panorama-crown';
        });
        scene.add(crownGroup);
        interactiveRoots.push({ obj: crownGroup, zone: ZONES[2] });

        // Landscape olive trees & bronze bollards
        addOliveTree(-12.2, 0.1, 3.2, 1.15);
        addOliveTree(-1.0, 0.1, 8.2, 0.92);
        addOliveTree(0.8, 2.5, 4.4, 0.88);
        addOliveTree(9.2, 2.6, 2.2, 0.95);
        addOliveTree(15.5, 5.7, -3.5, 1.0);
        addOliveTree(-11.4, -0.8, -4.5, 1.05);

        addBollard(-10.5, 0.5, 7.6);
        addBollard(-5.5, 0.5, 8.4);
        addBollard(-0.5, 0.5, 8.4);
        addBollard(3.2, 0.5, 6.2);
        addBollard(7.8, 2.5, 3.6);

        // Subtle starfield visible at night
        const starsGeo = new THREE.BufferGeometry();
        const starPositions = new Float32Array(320 * 3);
        for (let i = 0; i < 320; i++) {
          const r = 130;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI * 0.42;
          starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          starPositions[i * 3 + 1] = r * Math.cos(phi) + 12;
          starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        }
        starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        const starsMat = new THREE.PointsMaterial({ color: 0xebe3d5, size: 0.75, transparent: true, opacity: 0 });
        scene.add(new THREE.Points(starsGeo, starsMat));

        // Lighting preset targets
        const PRESETS: Record<
          TimeOfDay,
          {
            top: number;
            horizon: number;
            bottom: number;
            fog: number;
            sunColor: number;
            sunInt: number;
            sunPos: [number, number, number];
            hemiSky: number;
            hemiInt: number;
            emissive: number;
            sea: number;
            stars: number;
            exposure: number;
            pointInt: number;
          }
        > = {
          dawn: {
            top: 0x5c7291,
            horizon: 0xf0c7b4,
            bottom: 0x262932,
            fog: 0xa08e8f,
            sunColor: 0xffd5be,
            sunInt: 1.75,
            sunPos: [30, 11, -18],
            hemiSky: 0xd9c7d4,
            hemiInt: 0.72,
            emissive: 0.48,
            sea: 0x3b5263,
            stars: 0,
            exposure: 1.06,
            pointInt: 0.7,
          },
          noon: {
            top: 0x3870aa,
            horizon: 0xb9d0e4,
            bottom: 0x3e4c59,
            fog: 0xaec4d6,
            sunColor: 0xfff8ec,
            sunInt: 2.9,
            sunPos: [14, 38, 18],
            hemiSky: 0xcbe2f5,
            hemiInt: 0.95,
            emissive: 0.08,
            sea: 0x1c516b,
            stars: 0,
            exposure: 1.02,
            pointInt: 0.25,
          },
          sunset: {
            top: 0x2b3e57,
            horizon: 0xe6a167,
            bottom: 0x191817,
            fog: 0x5e4d46,
            sunColor: 0xffbc78,
            sunInt: 2.55,
            sunPos: [-28, 11, 20],
            hemiSky: 0xffcda0,
            hemiInt: 0.62,
            emissive: 1.05,
            sea: 0x1d3442,
            stars: 0.08,
            exposure: 1.08,
            pointInt: 2.2,
          },
          night: {
            top: 0x0c1930,
            horizon: 0x243b5c,
            bottom: 0x0a101a,
            fog: 0x162438,
            sunColor: 0xb7cef0,
            sunInt: 1.45,
            sunPos: [-22, 26, 16],
            hemiSky: 0x5c7ca8,
            hemiInt: 0.78,
            emissive: 1.9,
            sea: 0x122638,
            stars: 0.92,
            exposure: 1.24,
            pointInt: 4.8,
          },
        };

        // Raycaster for zone picking
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let downX = 0;
        let downY = 0;

        const onPointerDown = (e: PointerEvent) => {
          downX = e.clientX;
          downY = e.clientY;
        };
        const onPointerUp = (e: PointerEvent) => {
          if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
          const rect = renderer.domElement.getBoundingClientRect();
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(
            interactiveRoots.map((r) => r.obj),
            true
          );
          if (hits.length > 0) {
            const zId = hits[0].object.userData.zoneId;
            const found = ZONES.find((z) => z.id === zId);
            if (found) focusZone(found);
          }
        };
        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        renderer.domElement.addEventListener('pointerup', onPointerUp);

        // ResizeObserver
        const onResize = () => {
          if (disposed || !container) return;
          const w = container.clientWidth || 800;
          const h = container.clientHeight || 480;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        const ro = new ResizeObserver(onResize);
        ro.observe(container);

        // Visibility & Intersection pause for GPU efficiency
        let inViewport = true;
        let tabVisible = !document.hidden;
        const io = new IntersectionObserver(
          (entries) => {
            inViewport = entries[0]?.isIntersecting ?? true;
          },
          { threshold: 0.05 }
        );
        io.observe(container);

        const onVis = () => {
          tabVisible = !document.hidden;
        };
        document.addEventListener('visibilitychange', onVis);

        const targetColor = new THREE.Color();
        const targetVec = new THREE.Vector3();
        const targetLookVec = new THREE.Vector3();
        const clock = new THREE.Clock();

        setLoading(false);

        const animate = () => {
          if (disposed) return;
          rafId = requestAnimationFrame(animate);
          if (!inViewport || !tabVisible) return;

          const dt = Math.min(clock.getDelta(), 0.05);
          const lerpFactor = Math.min(1, dt * 3.2);
          const p = PRESETS[timeRef.current];

          skyUniforms.topColor.value.lerp(targetColor.setHex(p.top), lerpFactor);
          skyUniforms.horizonColor.value.lerp(targetColor.setHex(p.horizon), lerpFactor);
          skyUniforms.bottomColor.value.lerp(targetColor.setHex(p.bottom), lerpFactor);
          if (scene.fog instanceof THREE.FogExp2) {
            scene.fog.color.lerp(targetColor.setHex(p.fog), lerpFactor);
          }
          sunLight.color.lerp(targetColor.setHex(p.sunColor), lerpFactor);
          sunLight.intensity += (p.sunInt - sunLight.intensity) * lerpFactor;
          sunLight.position.lerp(targetVec.set(...p.sunPos), lerpFactor);
          hemiLight.color.lerp(targetColor.setHex(p.hemiSky), lerpFactor);
          hemiLight.intensity += (p.hemiInt - hemiLight.intensity) * lerpFactor;
          interiorGlowMat.emissiveIntensity += (p.emissive - interiorGlowMat.emissiveIntensity) * lerpFactor;
          bollardGlowMat.emissiveIntensity += (p.emissive * 1.1 - bollardGlowMat.emissiveIntensity) * lerpFactor;
          seaMat.color.lerp(targetColor.setHex(p.sea), lerpFactor);
          starsMat.opacity += (p.stars - starsMat.opacity) * lerpFactor;
          interiorPoint.intensity += (p.pointInt - interiorPoint.intensity) * lerpFactor;
          poolLight1.intensity += ((timeRef.current === 'night' ? 2.4 : timeRef.current === 'sunset' ? 1.4 : 0.4) - poolLight1.intensity) * lerpFactor;
          renderer.toneMappingExposure += (p.exposure - renderer.toneMappingExposure) * lerpFactor;

          // Exploded floor transitions
          for (const layer of explodableLayers) {
            const goalY = explodedRef.current ? layer.baseY + layer.offset : layer.baseY;
            layer.obj.position.y += (goalY - layer.obj.position.y) * Math.min(1, dt * 4.5);
          }

          // GSAP CatmullRomCurve3 cinematic camera fly-through
          if (tourRef.current) {
            const pT = tourProgressRef.current.t;
            camera.position.lerp(camSpline.getPointAt(pT), Math.min(1, dt * 6));
            controls.target.lerp(lookSpline.getPointAt(pT), Math.min(1, dt * 6));
          } else if (camTargetGoal.current) {
            camera.position.lerp(targetVec.set(...camTargetGoal.current.pos), Math.min(1, dt * 3.5));
            controls.target.lerp(targetLookVec.set(...camTargetGoal.current.target), Math.min(1, dt * 3.5));
            if (camera.position.distanceTo(targetVec.set(...camTargetGoal.current.pos)) < 0.25) {
              camTargetGoal.current = null;
            }
          }

          controls.update();
          renderer.render(scene, camera);
        };
        animate();

        cleanupFn = () => {
          cancelAnimationFrame(rafId);
          tourTweenRef.current?.kill();
          ro.disconnect();
          io.disconnect();
          document.removeEventListener('visibilitychange', onVis);
          controls.removeEventListener('start', onStart);
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          renderer.domElement.removeEventListener('pointerup', onPointerUp);
          renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
          renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
          controls.dispose();
          travTex.dispose();
          basaltTex.dispose();
          oakTex.dispose();
          scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
              obj.geometry?.dispose();
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              for (const mat of mats) {
                if (!mat) continue;
                mat.dispose();
              }
            }
          });
          renderer.dispose();
        };
      } catch {
        setWebglFailed(true);
        setLoading(false);
      }
    })();

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, []);

  const times: Array<{ id: TimeOfDay; label: string; Icon: typeof Sun }> = [
    { id: 'dawn', label: t('الفجر', 'Dawn'), Icon: Sunrise },
    { id: 'noon', label: t('الظهيرة', 'Noon'), Icon: Sun },
    { id: 'sunset', label: t('الغروب', 'Sunset'), Icon: Sunset },
    { id: 'night', label: t('الليل', 'Night'), Icon: Moon },
  ];

  return (
    <div className="viewer-3d-shell" style={compact ? { height: 'clamp(380px, 56vh, 560px)' } : undefined}>
      {webglFailed ? (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <img
            src={FALLBACK_IMAGES[timeOfDay]}
            alt={t('مشهد معماري لمجمع مَقَام', 'MAQAM architectural elevation')}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.5s' }}
          />
          <div className="viewer-3d-badge">
            {t('وضع العرض الفوتوغرافي التكيّفي (WebGL غير متاح)', 'Adaptive Photographic Mode (WebGL unavailable)')}
          </div>
        </div>
      ) : (
        <>
          <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
          {loading && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#121210',
                color: 'var(--ink-light-muted)',
                fontSize: '0.9rem',
              }}
            >
              {t('جاري تهيئة المجسم المعماري ثلاثي الأبعاد...', 'Initializing interactive 3D architecture...')}
            </div>
          )}
          <div className="viewer-3d-badge">
            {t(
              'مجسم كتلي تفاعلي للدراسة المعمارية · اسحب للدوران · اضغط على الكتل للاستكشاف',
              'Interactive Architectural Study Maquette · Drag to orbit · Select a volume to inspect'
            )}
          </div>
        </>
      )}

      {selectedZone && (
        <div className="viewer-info-drawer">
          <div className="flex-between" style={{ marginBottom: '0.4rem' }}>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 400 }}>
              {lang === 'ar' ? selectedZone.nameAr : selectedZone.nameEn}
            </strong>
            <button
              type="button"
              className="viewer-btn"
              style={{ padding: '0.15rem 0.45rem' }}
              onClick={() => setSelectedZone(null)}
              aria-label={t('إغلاق', 'Close')}
            >
              ×
            </button>
          </div>
          <p className="muted" style={{ fontSize: '0.82rem', margin: '0 0 0.65rem' }}>
            {lang === 'ar' ? selectedZone.descAr : selectedZone.descEn}
          </p>
          <div className="tabular" style={{ fontSize: '0.78rem', color: 'var(--accent-champagne)', marginBottom: '0.85rem' }}>
            {lang === 'ar' ? selectedZone.unitsLabelAr : selectedZone.unitsLabelEn}
          </div>
          <div className="flex-row" style={{ gap: '0.5rem' }}>
            <Link to={`/projects/${selectedZone.slug}`} className="btn btn-primary btn-sm">
              {t('استكشف المشروع', 'View Project')}
            </Link>
            <Link to={`/units?project=${selectedZone.slug}`} className="btn btn-outline btn-sm">
              {t('الوحدات', 'Units')}
            </Link>
          </div>
        </div>
      )}

      <div className="viewer-3d-controls">
        <div className="viewer-pill-group" role="group" aria-label={t('أوقات اليوم', 'Time of day')}>
          {times.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`viewer-btn ${timeOfDay === id ? 'active' : ''}`}
              onClick={() => setTimeOfDay(id)}
              id={`btn-time-${id}`}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="viewer-pill-group">
          {ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              className={`viewer-btn ${selectedZone?.id === z.id ? 'active' : ''}`}
              onClick={() => focusZone(z)}
            >
              {lang === 'ar' ? z.nameAr : z.nameEn}
            </button>
          ))}
        </div>

        {!webglFailed && (
          <div className="viewer-pill-group">
            <button
              type="button"
              className={`viewer-btn ${tourActive ? 'active' : ''}`}
              onClick={toggleSplineTour}
              id="btn-camera-tour"
            >
              {tourActive ? <Pause size={14} /> : <Play size={14} />}
              <span>{tourActive ? t('إيقاف الكاميرا', 'Pause Tour') : t('جولة الكاميرا', 'Camera Tour')}</span>
            </button>
            <button
              type="button"
              className={`viewer-btn ${exploded ? 'active' : ''}`}
              onClick={() => setExploded((v) => !v)}
              id="btn-exploded-view"
            >
              <Layers size={14} />
              <span>{t('تفكيك الطوابق', 'Exploded')}</span>
            </button>
            <button type="button" className="viewer-btn" onClick={handleReset} aria-label={t('إعادة الكاميرا', 'Reset camera')}>
              <RotateCcw size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
