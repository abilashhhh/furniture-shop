"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { AutoFrame, BlobShadow, FurnitureModel, Studio, preloadModel, type Fit } from "./scene";

type Props = {
  model: string;
  allModels: string[];
  tint: string;
  active: boolean;
  reducedMotion: boolean;
  onReady: () => void;
};

/** Hero turntable: one piece of furniture on a teak plinth, drag to rotate. */
export default function ShowcaseStage({ model, allModels, tint, active, reducedMotion, onReady }: Props) {
  const controls = useRef<OrbitControlsImpl>(null);
  const [fit, setFit] = useState<Fit>({ height: 1, width: 1, depth: 1 });

  useEffect(() => {
    allModels.forEach(preloadModel);
  }, [allModels]);

  const onFit = useCallback((f: Fit) => setFit(f), []);

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [2.6, 1.7, 3.1], fov: 30, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={() => onReady()}
      style={{ touchAction: "pan-y" }}
    >
      <Studio />
      <Suspense fallback={null}>
        <FurnitureModel url={model} tint={tint} radius={1.05} onFit={onFit} />
        <Plinth />
      </Suspense>
      <BlobShadow width={fit.width} depth={fit.depth} />
      {/* frame the piece and its 1.28-radius plinth */}
      <AutoFrame radius={1.3} targetY={fit.height * 0.42} margin={1} />
      <OrbitControls
        ref={controls}
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.9}
        minPolarAngle={Math.PI * 0.25}
        maxPolarAngle={Math.PI * 0.48}
      />
    </Canvas>
  );
}

/** A thin round teak turntable under the piece. */
function Plinth() {
  const map = useTexture("/textures/wood/teak/diff.webp");
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return (
    <mesh position={[0, -0.03, 0]} receiveShadow>
      <cylinderGeometry args={[1.25, 1.28, 0.06, 96]} />
      <meshStandardMaterial map={map} roughness={0.55} metalness={0} color="#f3e3cf" />
    </mesh>
  );
}
