"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { AutoFrame, BlobShadow, FurnitureModel, Studio, type Fit } from "./scene";

/**
 * Full 3D viewer for one product: drag to rotate, scroll or pinch to zoom.
 * Increment `resetKey` to put the camera back where it started.
 */
export default function ProductStage({
  url,
  active,
  reducedMotion,
  resetKey,
  onReady,
}: {
  url: string;
  active: boolean;
  reducedMotion: boolean;
  resetKey: number;
  onReady: () => void;
}) {
  const controls = useRef<OrbitControlsImpl>(null);
  const [fit, setFit] = useState<Fit>({ height: 1, width: 1, depth: 1 });
  const [spinning, setSpinning] = useState(!reducedMotion);
  const onFit = useCallback((f: Fit) => setFit(f), []);

  useEffect(() => {
    if (resetKey === 0) return;
    controls.current?.reset();
    setSpinning(!reducedMotion);
  }, [resetKey, reducedMotion]);

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [2.5, 1.6, 3], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={() => onReady()}
    >
      <Studio />
      <Suspense fallback={null}>
        <FurnitureModel url={url} radius={1.1} onFit={onFit} />
      </Suspense>
      <BlobShadow width={fit.width} depth={fit.depth} />
      <AutoFrame radius={1.1} targetY={fit.height * 0.45} />
      <OrbitControls
        ref={controls}
        makeDefault
        enablePan={false}
        enableDamping
        minDistance={1.6}
        maxDistance={6}
        minPolarAngle={Math.PI * 0.12}
        maxPolarAngle={Math.PI * 0.5}
        autoRotate={spinning}
        autoRotateSpeed={1.2}
        onStart={() => setSpinning(false)}
      />
    </Canvas>
  );
}
