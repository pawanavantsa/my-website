"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  RoundedBox,
} from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

/**
 * Real-time WebGL stage for the products showcase: a procedurally modelled
 * laptop and phone on a turned pedestal. Everything is built from primitives
 * (no downloaded meshes or HDRIs), so the scene weighs nothing beyond three.js
 * and the product screenshots it maps onto the screens.
 *
 * Units are loosely "decimetres": the laptop is 3.0 wide, the phone 1.5 tall.
 */

/** "plinth" = turned stand under the devices; "floor" = open studio floor. */
export type StageVariant = "plinth" | "floor" | "mirror" | "slab";

export type DeviceSceneProps = {
  variant?: StageVariant;
  /** Laptop lid open with web UI. */
  laptopOpen: boolean;
  /** Phone standing with mobile UI (otherwise laid flat, screen off). */
  phoneUp: boolean;
  /** Mobile-only product: phone steps forward into the centre. */
  phoneLead: boolean;
  webSrc?: string;
  mobileSrc?: string;
  /** Blank the screens while flat flight anchors own the shared morph. */
  hideScreens: boolean;
  reduced: boolean;
  /** Stop rendering while the detail view covers the stage. */
  paused: boolean;
  /** DOM proxies kept on the projected screen rects (for layout morphs). */
  webProxyRef: RefObject<HTMLDivElement | null>;
  mobileProxyRef: RefObject<HTMLDivElement | null>;
};

/* ------------------------------------------------------------------------ */
/* Dimensions                                                                */
/* ------------------------------------------------------------------------ */

const LAPTOP = {
  width: 3.0,
  depth: 2.06,
  baseH: 0.07,
  lidH: 0.042,
  /** Screen glass inside the lid, 16:10. */
  screenW: 2.8,
  screenH: 1.75,
  /** Lid angle when open, measured back from closed (degrees). */
  openDeg: 106,
} as const;

const PHONE = {
  width: 0.74,
  height: 1.52,
  depth: 0.062,
  radius: 0.115,
  bezel: 0.03,
} as const;

const PHONE_SCREEN_W = PHONE.width - PHONE.bezel * 2;
const PHONE_SCREEN_H = PHONE.height - PHONE.bezel * 2;
const PEDESTAL_TOP = 0;

/* ------------------------------------------------------------------------ */
/* Motion helpers                                                            */
/* ------------------------------------------------------------------------ */

/**
 * Critically damped spring (the SmoothDamp most engines ship). Eases in and
 * out like a tween, but retargets mid-flight without a kink, which matters
 * because hovering the list changes targets constantly.
 */
type Spring = { value: number; velocity: number };

function spring(value: number): Spring {
  return { value, velocity: 0 };
}

function step(s: Spring, target: number, smoothTime: number, dt: number) {
  const omega = 2 / Math.max(0.0001, smoothTime);
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = s.value - target;
  const temp = (s.velocity + omega * change) * dt;
  s.velocity = (s.velocity - omega * temp) * exp;
  s.value = target + (change + temp) * exp;
  return s.value;
}

/* ------------------------------------------------------------------------ */
/* Textures                                                                  */
/* ------------------------------------------------------------------------ */

const loader = typeof window !== "undefined" ? new THREE.TextureLoader() : null;
const textureCache = new Map<string, Promise<THREE.Texture>>();

/** object-fit: cover, anchored top — matches the DOM screens it morphs into. */
function loadScreenTexture(src: string, aspect: number, maxAnisotropy: number) {
  const key = `${src}@${aspect.toFixed(3)}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const promise = new Promise<THREE.Texture>((resolve, reject) => {
    loader!.load(
      src,
      (tex) => {
        const img = tex.image as { width: number; height: number };
        const imgAspect = img.width / img.height;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, maxAnisotropy);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        if (imgAspect < aspect) {
          const frac = imgAspect / aspect;
          tex.repeat.set(1, frac);
          tex.offset.set(0, 1 - frac);
        } else {
          const frac = aspect / imgAspect;
          tex.repeat.set(frac, 1);
          tex.offset.set((1 - frac) / 2, 0);
        }
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      reject,
    );
  });
  textureCache.set(key, promise);
  promise.catch(() => textureCache.delete(key));
  return promise;
}

/**
 * Holds the last loaded texture until the next one is ready, so switching
 * products never flashes an empty screen.
 */
function useScreenTexture(src: string | undefined, aspect: number) {
  const gl = useThree((s) => s.gl);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!src) return;
    let alive = true;
    loadScreenTexture(src, aspect, gl.capabilities.getMaxAnisotropy())
      .then((tex) => {
        if (alive) setTexture(tex);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [src, aspect, gl]);

  return texture;
}

/* ------------------------------------------------------------------------ */
/* Geometry                                                                  */
/* ------------------------------------------------------------------------ */

function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Flat rounded rect with 0..1 UVs across its bounds (ShapeGeometry's are raw). */
function roundedPlane(w: number, h: number, r: number, segments = 10) {
  const geo = new THREE.ShapeGeometry(roundedRectShape(w, h, r), segments);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Slab with a softly bevelled rim, centred on Z, front face at +depth/2. */
function roundedSlab(
  w: number,
  h: number,
  r: number,
  depth: number,
  bevel: number,
) {
  const geo = new THREE.ExtrudeGeometry(
    roundedRectShape(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)),
    {
      depth: depth - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 5,
      curveSegments: 18,
    },
  );
  geo.translate(0, 0, -(depth - bevel * 2) / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Turned plinth: flat top, a small chamfer that catches a thin line of light,
 * straight walls, and a recessed foot so it reads as floating just off the
 * ground rather than as a plate.
 */
function pedestalGeometry(radius: number, height: number) {
  const c = 0.035;
  const foot = 0.16;
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius - c, 0),
    new THREE.Vector2(radius, -c),
    new THREE.Vector2(radius, -height + 0.05),
    new THREE.Vector2(radius - 0.05, -height),
    new THREE.Vector2(radius - foot, -height),
    new THREE.Vector2(radius - foot, -height - 0.06),
    new THREE.Vector2(0, -height - 0.06),
  ];
  const geo = new THREE.LatheGeometry(pts, 128);
  geo.computeVertexNormals();
  return geo;
}

/** Key layout for a compact laptop keyboard: [x, z, w, d] in deck space. */
function keyboardLayout() {
  const keys: Array<[number, number, number, number]> = [];
  const pitch = 0.176;
  const gap = 0.024;
  const rowW = 14 * pitch;
  const left = -rowW / 2;
  const rows = [
    { z: -0.86, h: 0.09, widths: Array(14).fill(1) as number[] },
    { z: -0.71, h: 0.152, widths: [...Array(13).fill(1), 1] as number[] },
    {
      z: -0.535,
      h: 0.152,
      widths: [1.45, ...Array(12).fill(1), 0.55] as number[],
    },
    {
      z: -0.36,
      h: 0.152,
      widths: [1.75, ...Array(11).fill(1), 1.25] as number[],
    },
    {
      z: -0.185,
      h: 0.152,
      widths: [2.3, ...Array(10).fill(1), 1.7] as number[],
    },
    {
      z: -0.01,
      h: 0.152,
      widths: [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1.5] as number[],
    },
  ];

  for (const row of rows) {
    const total = row.widths.reduce((a, b) => a + b, 0);
    const unit = rowW / total;
    let x = left;
    for (const w of row.widths) {
      const kw = w * unit - gap;
      keys.push([x + (w * unit) / 2, row.z, kw, row.h - gap * 0.4]);
      x += w * unit;
    }
  }
  return keys;
}

/* ------------------------------------------------------------------------ */
/* Materials                                                                 */
/* ------------------------------------------------------------------------ */

function useMaterials() {
  return useMemo(() => {
    const aluminium = new THREE.MeshPhysicalMaterial({
      color: "#a3a7ad",
      metalness: 0.9,
      roughness: 0.36,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
      envMapIntensity: 1.05,
    });
    const darkAluminium = new THREE.MeshPhysicalMaterial({
      color: "#2b2f36",
      metalness: 0.85,
      roughness: 0.32,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
      envMapIntensity: 1.1,
    });
    // Kept soft and dim on purpose: a mirror finish picks up the overhead
    // light card as a hard white rectangle whenever the phone tilts.
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#050608",
      metalness: 0.1,
      roughness: 0.3,
      clearcoat: 0.3,
      clearcoatRoughness: 0.35,
      envMapIntensity: 0.3,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const key = new THREE.MeshStandardMaterial({
      color: "#121417",
      metalness: 0.1,
      roughness: 0.55,
    });
    const well = new THREE.MeshStandardMaterial({
      color: "#1b1e23",
      metalness: 0.5,
      roughness: 0.6,
    });
    const trackpad = new THREE.MeshPhysicalMaterial({
      color: "#8d939c",
      metalness: 0.75,
      roughness: 0.22,
      clearcoat: 0.6,
      envMapIntensity: 1,
    });
    const pedestal = new THREE.MeshPhysicalMaterial({
      color: "#0b0e13",
      metalness: 0.2,
      roughness: 0.78,
      envMapIntensity: 0.4,
    });
    const pedestalSide = new THREE.MeshPhysicalMaterial({
      color: "#4b525d",
      metalness: 0.92,
      roughness: 0.3,
      envMapIntensity: 1,
    });
    const lens = new THREE.MeshPhysicalMaterial({
      color: "#07080b",
      metalness: 0.3,
      roughness: 0.2,
      clearcoat: 0.4,
      envMapIntensity: 0.4,
    });
    return {
      aluminium,
      darkAluminium,
      glass,
      key,
      well,
      trackpad,
      pedestal,
      pedestalSide,
      lens,
    };
  }, []);
}

type Materials = ReturnType<typeof useMaterials>;

/* ------------------------------------------------------------------------ */
/* Screen                                                                    */
/* ------------------------------------------------------------------------ */

/**
 * Unlit screen plane: UI art is shown at its true colours (no tone mapping),
 * with brightness driven per frame for power-on / product-swap fades.
 */
function ScreenSurface({
  geometry,
  texture,
  brightness,
  meshRef,
}: {
  geometry: THREE.BufferGeometry;
  texture: THREE.Texture | null;
  brightness: RefObject<number>;
  meshRef: RefObject<THREE.Mesh | null>;
}) {
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#000000",
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => {
    material.map = texture;
    material.needsUpdate = true;
  }, [material, texture]);

  useFrame(() => {
    const b = texture ? brightness.current : 0;
    material.color.setScalar(b);
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} />;
}

/** Faint diagonal sheen over the glass so the screen reads as a surface. */
function useSheenMaterial() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, "rgba(255,255,255,0.10)");
    g.addColorStop(0.32, "rgba(255,255,255,0.025)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
  }, []);
}

/* ------------------------------------------------------------------------ */
/* Laptop                                                                    */
/* ------------------------------------------------------------------------ */

function Laptop({
  m,
  open,
  webSrc,
  hideScreen,
  reduced,
  screenRef,
}: {
  m: Materials;
  open: boolean;
  webSrc?: string;
  hideScreen: boolean;
  reduced: boolean;
  screenRef: RefObject<THREE.Mesh | null>;
}) {
  const lidRef = useRef<THREE.Group>(null);
  const hinge = useRef(spring(open ? LAPTOP.openDeg : 0));
  const brightness = useRef(open && !hideScreen ? 1 : 0);
  const glow = useRef(spring(open ? 1 : 0));
  const keyRef = useRef<THREE.InstancedMesh>(null);
  const shownSrc = useRef(webSrc);
  const swapT = useRef(1);
  const texture = useScreenTexture(webSrc, LAPTOP.screenW / LAPTOP.screenH);
  const sheen = useSheenMaterial();

  const keys = useMemo(keyboardLayout, []);
  const screenGeo = useMemo(
    () => roundedPlane(LAPTOP.screenW, LAPTOP.screenH, 0.035),
    [],
  );
  const bezelGeo = useMemo(
    () => roundedPlane(LAPTOP.width - 0.03, LAPTOP.depth - 0.03, 0.09),
    [],
  );

  useEffect(() => {
    const mesh = keyRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    keys.forEach(([x, z, w, d], i) => {
      dummy.position.set(x, 0, z);
      dummy.scale.set(w, 1, d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [keys]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const target = open ? LAPTOP.openDeg : 0;
    const deg = reduced
      ? (hinge.current.value = target)
      : step(hinge.current, target, 0.42, dt);
    if (lidRef.current) {
      lidRef.current.rotation.x = -THREE.MathUtils.degToRad(deg);
    }

    // Product swap while open: dip the backlight, change art, bring it back.
    if (webSrc !== shownSrc.current) {
      shownSrc.current = webSrc;
      swapT.current = 0;
    }
    swapT.current = Math.min(1, swapT.current + dt / 0.38);
    const dip = reduced
      ? 1
      : 0.35 + 0.65 * Math.abs(Math.cos(swapT.current * Math.PI));

    // The panel only lights once the lid is well past vertical-ish.
    const powered = open ? THREE.MathUtils.smoothstep(deg, 60, 100) : 0;
    const on = hideScreen ? 0 : powered;
    // Hiding is instant: the flat flight tile is already covering the panel.
    const g =
      reduced || hideScreen
        ? ((glow.current.velocity = 0), (glow.current.value = on))
        : step(glow.current, on, 0.14, dt);
    brightness.current = g * dip;
    sheen.opacity = brightness.current;
  });

  const halfD = LAPTOP.depth / 2;

  return (
    <group>
      {/* Base */}
      <RoundedBox
        args={[LAPTOP.width, LAPTOP.baseH, LAPTOP.depth]}
        radius={0.03}
        smoothness={4}
        position={[0, LAPTOP.baseH / 2, 0]}
        material={m.aluminium}
        castShadow
      />
      {/* Rubber feet so it sits on the plinth rather than in it. */}
      <mesh position={[0, -0.004, 0]} material={m.key}>
        <boxGeometry args={[LAPTOP.width * 0.9, 0.008, LAPTOP.depth * 0.86]} />
      </mesh>

      {/* Keyboard well + keys */}
      <mesh
        position={[0, LAPTOP.baseH + 0.0008, -0.43]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={m.well}
      >
        <planeGeometry args={[2.56, 1.02]} />
      </mesh>
      <instancedMesh
        ref={keyRef}
        args={[undefined, undefined, keys.length]}
        position={[0, LAPTOP.baseH + 0.006, 0]}
        material={m.key}
      >
        <boxGeometry args={[1, 0.01, 1]} />
      </instancedMesh>

      {/* Trackpad */}
      <RoundedBox
        args={[1.28, 0.004, 0.78]}
        radius={0.002}
        smoothness={2}
        position={[0, LAPTOP.baseH + 0.001, 0.55]}
        material={m.trackpad}
      />

      {/* Hinge barrel */}
      <mesh
        position={[0, LAPTOP.baseH + 0.01, -halfD + 0.02]}
        rotation={[0, 0, Math.PI / 2]}
        material={m.darkAluminium}
      >
        <cylinderGeometry args={[0.03, 0.03, LAPTOP.width * 0.82, 20]} />
      </mesh>

      {/* Lid pivots on the back edge of the base. Closed (0deg) it lies on
          the deck screen-down; opening swings the front edge up and back. */}
      <group ref={lidRef} position={[0, LAPTOP.baseH + 0.004, -halfD + 0.02]}>
        <group position={[0, LAPTOP.lidH / 2, halfD - 0.02]}>
          <RoundedBox
            args={[LAPTOP.width, LAPTOP.lidH, LAPTOP.depth]}
            radius={0.02}
            smoothness={4}
            material={m.aluminium}
            castShadow
          />
          {/* Black glass bezel across the inside face */}
          <mesh
            geometry={bezelGeo}
            material={m.glass}
            position={[0, -LAPTOP.lidH / 2 - 0.0008, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          {/* Panel: sits slightly nearer the top edge, as on real machines. */}
          <group
            position={[0, -LAPTOP.lidH / 2 - 0.0016, 0.04]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <ScreenSurface
              geometry={screenGeo}
              texture={texture}
              brightness={brightness}
              meshRef={screenRef}
            />
            <mesh
              geometry={screenGeo}
              material={sheen}
              position={[0, 0, 0.0006]}
              renderOrder={2}
            />
          </group>
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------------ */
/* Phone                                                                     */
/* ------------------------------------------------------------------------ */

function Phone({
  m,
  up,
  lead,
  mobileSrc,
  hideScreen,
  reduced,
  screenRef,
}: {
  m: Materials;
  up: boolean;
  lead: boolean;
  mobileSrc?: string;
  hideScreen: boolean;
  reduced: boolean;
  screenRef: RefObject<THREE.Mesh | null>;
}) {
  const group = useRef<THREE.Group>(null);
  const tilt = useRef(spring(up ? 0 : 1));
  const posX = useRef(spring(lead ? 0.55 : 1.64));
  const posZ = useRef(spring(lead ? 0.95 : 0.74));
  const size = useRef(spring(lead ? 1.28 : 1));
  const glow = useRef(spring(up ? 1 : 0));
  const brightness = useRef(0);
  const shownSrc = useRef(mobileSrc);
  const swapT = useRef(1);
  const texture = useScreenTexture(mobileSrc, PHONE_SCREEN_W / PHONE_SCREEN_H);
  const sheen = useSheenMaterial();

  const bodyGeo = useMemo(
    () =>
      roundedSlab(PHONE.width, PHONE.height, PHONE.radius, PHONE.depth, 0.014),
    [],
  );
  const screenGeo = useMemo(
    () =>
      roundedPlane(
        PHONE_SCREEN_W,
        PHONE_SCREEN_H,
        PHONE.radius - PHONE.bezel,
        12,
      ),
    [],
  );
  const glassGeo = useMemo(
    () =>
      roundedPlane(
        PHONE.width - 0.012,
        PHONE.height - 0.012,
        PHONE.radius - 0.006,
        12,
      ),
    [],
  );
  const islandGeo = useMemo(() => roundedPlane(0.2, 0.058, 0.029, 8), []);
  const bumpGeo = useMemo(() => roundedSlab(0.3, 0.3, 0.075, 0.022, 0.006), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const g = group.current;
    if (!g) return;

    const go = (s: Spring, target: number, time: number) =>
      reduced ? (s.value = target) : step(s, target, time, dt);

    const t = go(tilt.current, up ? 0 : 1, 0.4);
    const x = go(posX.current, lead ? 0.55 : 1.64, 0.45);
    const z = go(posZ.current, lead ? 0.95 : 0.74, 0.45);
    const s = go(size.current, lead ? 1.28 : 1, 0.45);

    // Standing: hovers a touch above the plinth with a slow bob.
    // Down: rests flat, face up, screen dark.
    const bob = reduced ? 0 : Math.sin(state.clock.elapsedTime * 1.1) * 0.018;
    const standY = (PHONE.height / 2) * s + 0.07 + bob;
    const flatY = PHONE.depth / 2 + 0.004;

    g.position.set(x, THREE.MathUtils.lerp(standY, flatY, t), z);
    g.rotation.set(
      THREE.MathUtils.lerp(-0.05, -Math.PI / 2, t),
      THREE.MathUtils.lerp(-0.38, -0.2, t),
      0,
      "YXZ",
    );
    g.scale.setScalar(THREE.MathUtils.lerp(s, 1, t));

    if (mobileSrc !== shownSrc.current) {
      shownSrc.current = mobileSrc;
      swapT.current = 0;
    }
    swapT.current = Math.min(1, swapT.current + dt / 0.38);
    const dip = reduced
      ? 1
      : 0.35 + 0.65 * Math.abs(Math.cos(swapT.current * Math.PI));
    const on = up && !hideScreen ? 1 : 0;
    if (hideScreen) {
      glow.current.value = 0;
      glow.current.velocity = 0;
    }
    brightness.current = go(glow.current, on, 0.14) * dip;
    // The glass sheen belongs to a lit panel; on a dark one it reads as a
    // stray white patch.
    sheen.opacity = brightness.current;
  });

  const front = PHONE.depth / 2;

  return (
    <group ref={group}>
      <mesh geometry={bodyGeo} material={m.darkAluminium} castShadow />
      <mesh
        geometry={glassGeo}
        material={m.glass}
        position={[0, 0, front + 0.002]}
      />
      <group position={[0, 0, front + 0.004]}>
        <ScreenSurface
          geometry={screenGeo}
          texture={texture}
          brightness={brightness}
          meshRef={screenRef}
        />
      </group>
      <mesh
        geometry={screenGeo}
        material={sheen}
        position={[0, 0, front + 0.0052]}
        renderOrder={2}
      />
      <mesh
        geometry={islandGeo}
        material={m.lens}
        position={[0, PHONE_SCREEN_H / 2 - 0.06, front + 0.0062]}
      />

      {/* Back: camera plateau with two lenses */}
      <group
        position={[
          -PHONE.width / 2 + 0.2,
          PHONE.height / 2 - 0.2,
          -front - 0.008,
        ]}
      >
        <mesh geometry={bumpGeo} material={m.darkAluminium} />
        {[
          [-0.065, 0.065],
          [0.065, -0.065],
        ].map(([lx, ly]) => (
          <mesh
            key={`${lx}`}
            position={[lx, ly, -0.014]}
            rotation={[Math.PI / 2, 0, 0]}
            material={m.lens}
          >
            <cylinderGeometry args={[0.05, 0.054, 0.01, 28]} />
          </mesh>
        ))}
      </group>

      {/* Side buttons */}
      <mesh
        position={[PHONE.width / 2 + 0.004, 0.25, 0]}
        material={m.darkAluminium}
      >
        <boxGeometry args={[0.012, 0.2, 0.026]} />
      </mesh>
      <mesh
        position={[-PHONE.width / 2 - 0.004, 0.36, 0]}
        material={m.darkAluminium}
      >
        <boxGeometry args={[0.012, 0.12, 0.026]} />
      </mesh>
      <mesh
        position={[-PHONE.width / 2 - 0.004, 0.2, 0]}
        material={m.darkAluminium}
      >
        <boxGeometry args={[0.012, 0.12, 0.026]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------------ */
/* Pedestal                                                                  */
/* ------------------------------------------------------------------------ */

/** Soft radial falloff used for the floor glow under the plinth. */
function useGlowTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);
}

const PEDESTAL_RADIUS = 2.1;
const PEDESTAL_HEIGHT = 0.42;

/** Glossy black floor that mirrors the devices and fades into the page. */
function MirrorFloor() {
  // alphaMap reads the green channel, so this is an opaque white-to-black ramp.
  const fade = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 256, 256);
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.5, "#bbb");
    g.addColorStop(1, "#000");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);
  const glowTex = useGlowTexture();
  const glow = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color: new THREE.Color("#3f86e6"),
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [glowTex],
  );
  return (
    <group>
      {/* Faint pool of the scene's blue light so the floor has presence. */}
      <mesh
        position={[0.1, 0.001, 0.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={glow}
        renderOrder={1}
      >
        <planeGeometry args={[6.4, 5]} />
      </mesh>
      <mesh position={[0.1, -0.002, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.1, 96]} />
        <MeshReflectorMaterial
          alphaMap={fade}
          transparent
          color="#0d1118"
          metalness={0.4}
          roughness={0.55}
          mirror={1}
          blur={[120, 40]}
          mixBlur={0.6}
          mixStrength={9}
          mixContrast={1}
          resolution={512}
          envMapIntensity={0.3}
        />
      </mesh>
    </group>
  );
}

const SLAB = { w: 4.7, d: 2.8, h: 0.08, r: 0.32, lift: 0.0 } as const;

/** Thin rounded glass slab floating over a pool of light. */
function GlassSlab({ reduced }: { reduced: boolean }) {
  const slabGeo = useMemo(() => {
    const g = roundedSlab(SLAB.w, SLAB.d, SLAB.r, SLAB.h, 0.02);
    g.rotateX(-Math.PI / 2);
    g.translate(0, -SLAB.h / 2, 0);
    return g;
  }, []);
  const edgeGeo = useMemo(() => {
    const outer = roundedRectShape(SLAB.w - 0.02, SLAB.d - 0.02, SLAB.r - 0.01);
    const inner = roundedRectShape(
      SLAB.w - 0.05,
      SLAB.d - 0.05,
      SLAB.r - 0.025,
    );
    outer.holes.push(new THREE.Path(inner.getPoints(48).reverse()));
    const g = new THREE.ShapeGeometry(outer, 24);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#10151d",
        metalness: 0.2,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.18,
        envMapIntensity: 0.55,
      }),
    [],
  );
  const edge = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#7ec8ff"),
        transparent: true,
        opacity: 0.55,
        toneMapped: false,
      }),
    [],
  );
  const glowTex = useGlowTexture();
  const glow = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color: new THREE.Color("#3f86e6"),
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [glowTex],
  );

  useFrame((state) => {
    if (reduced) return;
    const t = state.clock.elapsedTime;
    edge.opacity = 0.42 + Math.sin(t * 0.9) * 0.1;
    glow.opacity = 0.4 + Math.sin(t * 0.7) * 0.06;
  });

  return (
    <group position={[0.1, 0, 0.15]} rotation={[0, 0.06, 0]}>
      <mesh geometry={slabGeo} material={glass} />
      {/* Hairline of light around the top edge. */}
      <mesh geometry={edgeGeo} material={edge} position={[0, 0.0015, 0]} />
      {/* Light pooling under the slab, which floats clear of the floor. */}
      <mesh
        position={[0, -0.45, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={glow}
      >
        <planeGeometry args={[SLAB.w * 1.6, SLAB.d * 2.2]} />
      </mesh>
    </group>
  );
}

function Pedestal({
  m,
  reduced,
  variant,
}: {
  m: Materials;
  reduced: boolean;
  variant: StageVariant;
}) {
  const geo = useMemo(
    () => pedestalGeometry(PEDESTAL_RADIUS, PEDESTAL_HEIGHT),
    [],
  );
  const glowTex = useGlowTexture();
  const glowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color: new THREE.Color("#3f86e6"),
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [glowTex],
  );

  useFrame((state) => {
    if (reduced) return;
    const base = variant === "plinth" ? 0.28 : 0.5;
    glowMat.opacity = base + Math.sin(state.clock.elapsedTime * 0.7) * 0.05;
  });

  return (
    <group position={[0.15, PEDESTAL_TOP, 0.1]} scale={[1.14, 1, 0.86]}>
      {variant === "plinth" ? (
        <>
          <mesh geometry={geo} material={m.pedestalSide} />
          {/* Matte top laid over the lathe's cap so it doesn't mirror the scene. */}
          <mesh
            position={[0, 0.0015, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={m.pedestal}
          >
            <circleGeometry args={[PEDESTAL_RADIUS - 0.035, 128]} />
          </mesh>
        </>
      ) : null}
      {/* Cool light pooling on the ground below the floating plinth. */}
      <mesh
        position={[
          0,
          variant === "plinth" ? -PEDESTAL_HEIGHT - 0.12 : -0.01,
          0,
        ]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={glowMat}
        renderOrder={-1}
      >
        <planeGeometry args={[PEDESTAL_RADIUS * 3, PEDESTAL_RADIUS * 3]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------------ */
/* Rig: framing, pointer parallax, idle float, screen proxies                */
/* ------------------------------------------------------------------------ */

const CAMERA_TARGET = new THREE.Vector3(0.12, 0.62, 0.15);

function Rig({
  reduced,
  children,
  webScreen,
  mobileScreen,
  webProxyRef,
  mobileProxyRef,
}: {
  reduced: boolean;
  children: React.ReactNode;
  webScreen: RefObject<THREE.Mesh | null>;
  mobileScreen: RefObject<THREE.Mesh | null>;
  webProxyRef: RefObject<HTMLDivElement | null>;
  mobileProxyRef: RefObject<HTMLDivElement | null>;
}) {
  const group = useRef<THREE.Group>(null);
  const yaw = useRef(spring(0));
  const pitch = useRef(spring(0));
  const pointer = useRef({ x: 0, y: 0 });
  const { camera, size } = useThree();

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  // Fit the composition to the canvas aspect: pull back on narrow stages.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const dist = 9.4 * Math.max(1, 1.45 / aspect);
    const dir = new THREE.Vector3(0.36, 0.42, 1).normalize();
    cam.position.copy(CAMERA_TARGET).addScaledVector(dir, dist);
    cam.lookAt(CAMERA_TARGET);
    cam.updateProjectionMatrix();
  }, [camera, size]);

  const corners = useMemo(
    () => Array.from({ length: 4 }, () => new THREE.Vector3()),
    [],
  );

  const syncProxy = (
    mesh: THREE.Mesh | null,
    el: HTMLDivElement | null,
    w: number,
    h: number,
  ) => {
    if (!el) return;
    if (!mesh || !mesh.visible) {
      el.style.width = "0px";
      return;
    }
    const hw = w / 2;
    const hh = h / 2;
    corners[0].set(-hw, -hh, 0);
    corners[1].set(hw, -hh, 0);
    corners[2].set(hw, hh, 0);
    corners[3].set(-hw, hh, 0);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const c of corners) {
      c.applyMatrix4(mesh.matrixWorld).project(camera);
      const px = (c.x * 0.5 + 0.5) * size.width;
      const py = (-c.y * 0.5 + 0.5) * size.height;
      minX = Math.min(minX, px);
      maxX = Math.max(maxX, px);
      minY = Math.min(minY, py);
      maxY = Math.max(maxY, py);
    }
    el.style.left = `${minX}px`;
    el.style.top = `${minY}px`;
    el.style.width = `${maxX - minX}px`;
    el.style.height = `${maxY - minY}px`;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const g = group.current;
    if (g) {
      if (reduced) {
        g.rotation.set(0, 0, 0);
        g.position.y = 0;
      } else {
        const t = state.clock.elapsedTime;
        const ty = pointer.current.x * 0.09 + Math.sin(t * 0.21) * 0.035;
        const tx = pointer.current.y * 0.035;
        g.rotation.y = step(yaw.current, ty, 0.6, dt);
        g.rotation.x = step(pitch.current, tx, 0.6, dt);
        g.position.y = Math.sin(t * 0.55) * 0.025;
      }
      g.updateMatrixWorld();
    }
    syncProxy(
      webScreen.current,
      webProxyRef.current,
      LAPTOP.screenW,
      LAPTOP.screenH,
    );
    syncProxy(
      mobileScreen.current,
      mobileProxyRef.current,
      PHONE_SCREEN_W,
      PHONE_SCREEN_H,
    );
  });

  return <group ref={group}>{children}</group>;
}

/* ------------------------------------------------------------------------ */
/* Scene                                                                     */
/* ------------------------------------------------------------------------ */

function Scene(props: DeviceSceneProps) {
  const m = useMaterials();
  const webScreen = useRef<THREE.Mesh>(null);
  const mobileScreen = useRef<THREE.Mesh>(null);

  return (
    <>
      <ambientLight intensity={0.2} color="#dbe7ff" />
      <directionalLight position={[4, 7, 5]} intensity={1.4} color="#eef5ff" />
      <directionalLight
        position={[-5, 3, -4]}
        intensity={0.6}
        color="#6fa8f0"
      />

      {/* Studio reflections built from light cards — no HDRI download. */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="circle"
          intensity={1.6}
          position={[0, 6, 2]}
          rotation-x={Math.PI / 2}
          scale={[9, 9, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#cfe2ff"
          position={[6, 2, 3]}
          rotation-y={-Math.PI / 2}
          scale={[6, 2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#5b9cff"
          position={[-6, 1.5, -2]}
          rotation-y={Math.PI / 2}
          scale={[8, 2.5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={0.5}
          color="#7ec8ff"
          position={[0, 2, -7]}
          scale={4}
        />
      </Environment>

      <Rig
        reduced={props.reduced}
        webScreen={webScreen}
        mobileScreen={mobileScreen}
        webProxyRef={props.webProxyRef}
        mobileProxyRef={props.mobileProxyRef}
      >
        {(props.variant ?? "mirror") === "mirror" ? (
          <MirrorFloor />
        ) : props.variant === "slab" ? (
          <GlassSlab reduced={props.reduced} />
        ) : (
          <Pedestal
            m={m}
            reduced={props.reduced}
            variant={props.variant ?? "plinth"}
          />
        )}
        <ContactShadows
          position={[0.15, PEDESTAL_TOP + 0.002, 0.1]}
          scale={[5.4, 4.2]}
          resolution={512}
          blur={2.4}
          far={2.2}
          opacity={0.75}
          color="#000000"
        />
        <group position={[-0.55, PEDESTAL_TOP, -0.12]} rotation={[0, 0.3, 0]}>
          <Laptop
            m={m}
            open={props.laptopOpen}
            webSrc={props.webSrc}
            hideScreen={props.hideScreens}
            reduced={props.reduced}
            screenRef={webScreen}
          />
        </group>
        <Phone
          m={m}
          up={props.phoneUp}
          lead={props.phoneLead}
          mobileSrc={props.mobileSrc}
          hideScreen={props.hideScreens}
          reduced={props.reduced}
          screenRef={mobileScreen}
        />
      </Rig>
    </>
  );
}

export default function DeviceScene(props: DeviceSceneProps) {
  const [visible, setVisible] = useState(true);
  const [frozen, setFrozen] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  // Keep drawing through the stage's fade-out (and the screen blanking that
  // starts it), then stop. Resuming is immediate.
  useEffect(() => {
    if (!props.paused) {
      setFrozen(false);
      return;
    }
    const timer = window.setTimeout(() => setFrozen(true), 450);
    return () => window.clearTimeout(timer);
  }, [props.paused]);

  // Don't render frames for a stage that's scrolled or covered out of view.
  useEffect(() => {
    const el = host.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} className="absolute inset-0">
      <Canvas
        frameloop={frozen || !visible ? "never" : "always"}
        dpr={[1, 1.75]}
        camera={{ fov: 26, near: 2, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        style={{ pointerEvents: "none" }}
      >
        <Scene {...props} />
      </Canvas>
    </div>
  );
}
