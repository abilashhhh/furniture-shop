"use client";

// Shared pieces for the 3D scenes. Only imported by the lazily-loaded stage components,
// so three.js never lands in the initial page bundle.
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";

/** Soft, warm studio lighting built from light panels — no HDR file to download. */
export function Studio({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <ambientLight intensity={0.8 * intensity} color="#fff6ec" />
      <hemisphereLight intensity={0.6 * intensity} color="#fff3e2" groundColor="#b89a7a" />
      <directionalLight position={[3, 5, 3]} intensity={2.4 * intensity} color="#fff1df" />
      <directionalLight position={[-4, 3, -2]} intensity={0.9 * intensity} color="#eef1ff" />
      <directionalLight position={[0, 2, 5]} intensity={0.8 * intensity} color="#ffffff" />
      <Environment resolution={256} frames={1} environmentIntensity={1.4 * intensity}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="circle" intensity={6} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} color="#fff1e0" />
          <Lightformer form="circle" intensity={3} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
          <Lightformer form="circle" intensity={3} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={2} />
          <Lightformer form="circle" intensity={4} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} color="#ffe9d2" />
          <Lightformer form="rect" intensity={2} position={[0, 0, 8]} scale={[10, 4, 1]} color="#fff8f0" />
        </group>
      </Environment>
    </>
  );
}

export type Fit = { height: number; width: number; depth: number };

let shadowTexture: THREE.Texture | null = null;
function getShadowTexture() {
  if (shadowTexture) return shadowTexture;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(42,28,18,0.55)");
  gradient.addColorStop(0.45, "rgba(42,28,18,0.28)");
  gradient.addColorStop(1, "rgba(42,28,18,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  shadowTexture = new THREE.CanvasTexture(canvas);
  return shadowTexture;
}

/** A soft pre-baked shadow under a piece — much cheaper than a real-time shadow pass. */
export function BlobShadow({ width, depth, y = 0.002, opacity = 1 }: { width: number; depth: number; y?: number; opacity?: number }) {
  const map = useMemo(getShadowTexture, []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]} renderOrder={-1}>
      <planeGeometry args={[width * 1.5, depth * 1.5]} />
      <meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/**
 * Moves the camera (keeping its viewing angle) so a sphere of `radius` around the target fills the
 * view — works for any canvas shape, so wide pieces aren't cropped on narrow phone screens.
 * Needs <OrbitControls makeDefault />.
 */
export function AutoFrame({ radius, targetY, margin = 1.08 }: { radius: number; targetY: number; margin?: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const controls = useThree((s) => s.controls) as unknown as {
    target: THREE.Vector3;
    update: () => void;
    saveState: () => void;
  } | null;

  useEffect(() => {
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * (width / height));
    const distance = (radius * margin) / Math.sin(Math.min(vfov, hfov) / 2);
    const target = new THREE.Vector3(0, targetY, 0);
    const direction = camera.position.clone().sub(controls?.target ?? target).normalize();
    camera.position.copy(target).addScaledVector(direction, distance);
    camera.updateProjectionMatrix();
    if (controls) {
      controls.target.copy(target);
      controls.update();
      controls.saveState();
    }
  }, [camera, controls, width, height, radius, targetY, margin]);

  return null;
}

export function preloadModel(url: string) {
  useGLTF.preload(url, false, false);
}

/**
 * Loads a .glb, scales it so its bounding sphere has radius `radius`, and stands it on y = 0.
 * `tint` multiplies the wood colour (glass is left alone) and eases between finishes.
 * Reports the fitted size so the camera can aim at the piece and the shadow can match it.
 */
export function FurnitureModel({
  url,
  tint = "#ffffff",
  radius = 1,
  onFit,
}: {
  url: string;
  tint?: string;
  radius?: number;
  onFit?: (fit: Fit) => void;
}) {
  const { scene } = useGLTF(url, false, false);
  const group = useRef<THREE.Group>(null);
  const target = useMemo(() => new THREE.Color(tint), [tint]);

  const { object, materials, scale, fit } = useMemo(() => {
    const object = scene.clone(true);
    const materials: THREE.MeshStandardMaterial[] = [];
    object.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (!mesh.isMesh) return;
      // Own copies, so tinting one scene never affects another
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => m.clone()) : mesh.material.clone();
      for (const m of [mesh.material].flat() as THREE.MeshStandardMaterial[]) {
        if (!m.name.toLowerCase().includes("glass")) materials.push(m);
      }
    });
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = radius / (size.length() / 2);
    object.position.set(-center.x, -box.min.y, -center.z);
    return { object, materials, scale, fit: { height: size.y * scale, width: size.x * scale, depth: size.z * scale } };
  }, [scene, radius]);

  useEffect(() => onFit?.(fit), [fit, onFit]);

  // Pop in when the model changes
  useEffect(() => {
    group.current?.scale.setScalar(scale * 0.9);
  }, [scale, object]);

  useFrame((_, delta) => {
    const g = group.current;
    if (g && Math.abs(g.scale.x - scale) > 0.0005) g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, scale, 8, delta));
    for (const m of materials) {
      if (!m.color.equals(target)) m.color.lerp(target, Math.min(1, delta * 6));
    }
  });

  return (
    <group ref={group} scale={scale}>
      <primitive object={object} />
    </group>
  );
}
