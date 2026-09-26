"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { AutoFrame, BlobShadow, Studio } from "./scene";

const maps = (wood: string) => ({
  map: `/textures/wood/${wood}/diff.webp`,
  normalMap: `/textures/wood/${wood}/nor.webp`,
  roughnessMap: `/textures/wood/${wood}/rough.webp`,
});

/** A polished, floating sample block of the selected wood. */
export default function WoodStage({
  wood,
  allWoods,
  active,
  reducedMotion,
  onReady,
}: {
  wood: string;
  allWoods: string[];
  active: boolean;
  reducedMotion: boolean;
  onReady: () => void;
}) {
  useEffect(() => {
    for (const w of allWoods) useTexture.preload(Object.values(maps(w)));
  }, [allWoods]);

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [2.2, 1.5, 2.6], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={() => onReady()}
      style={{ touchAction: "pan-y" }}
    >
      <Studio intensity={1.1} />
      <Suspense fallback={null}>
        <Float speed={reducedMotion ? 0 : 1.6} rotationIntensity={0.25} floatIntensity={0.5} floatingRange={[0, 0.12]}>
          <Sample wood={wood} />
        </Float>
      </Suspense>
      <BlobShadow width={2.3} depth={1.25} y={-0.55} opacity={0.7} />
      {/* half the block's diagonal, plus room for it to float and turn */}
      <AutoFrame radius={1.45} targetY={-0.05} />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.7}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.55}
      />
    </Canvas>
  );
}

function Sample({ wood }: { wood: string }) {
  const textures = useTexture(maps(wood));
  const mesh = useRef<THREE.Mesh>(null);

  useEffect(() => {
    textures.map.colorSpace = THREE.SRGBColorSpace;
    for (const tex of Object.values(textures)) {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
    }
  }, [textures]);

  // A little turn each time the wood changes
  useEffect(() => {
    if (mesh.current) mesh.current.rotation.y -= 0.6;
  }, [wood]);
  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y = THREE.MathUtils.damp(mesh.current.rotation.y, 0, 4, delta);
  });

  return (
    <RoundedBox ref={mesh} args={[2.3, 0.34, 1.25]} radius={0.05} smoothness={6}>
      <meshPhysicalMaterial
        {...textures}
        normalScale={new THREE.Vector2(0.8, 0.8)}
        clearcoat={0.45}
        clearcoatRoughness={0.3}
        roughness={0.6}
      />
    </RoundedBox>
  );
}
