"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useControls } from "leva";
import { RocketModel } from "@/app/_three/rocket-model";

/**
 * Debug / tuning page for the rocket. Rocket centered at origin on a space-blue
 * background. Tune the background color + a few scene/transform/light knobs via
 * the leva panel (top-right). Toon shading is intentionally NOT applied yet —
 * the rocket renders flat with its own materials.
 */
export function RocketDebug() {
  const { background } = useControls("Escena", {
    background: { value: "#0E0B1E", label: "Fondo" },
  });

  const { scale, autoRotate, autoRotateSpeed } = useControls("Cohete", {
    scale: { value: 1, min: 0.1, max: 5, step: 0.1 },
    autoRotate: { value: true, label: "auto-rotar" },
    autoRotateSpeed: { value: 1.2, min: 0, max: 6, step: 0.1, label: "velocidad" },
  });

  const { ambient, keyLight, fillLight } = useControls("Luz", {
    ambient: { value: 1.5, min: 0, max: 3, step: 0.05 },
    keyLight: { value: 0, min: 0, max: 6, step: 0.1, label: "key" },
    fillLight: { value: 4, min: 0, max: 4, step: 0.1, label: "fill" },
  });

  return (
    <div style={{ position: "fixed", inset: 0, background }}>
      <Canvas shadows camera={{ position: [0, 0.6, 6], fov: 45 }}>
        <color attach="background" args={[background]} />
        <ambientLight intensity={ambient} />
        <directionalLight position={[4, 6, 5]} intensity={keyLight} castShadow />
        <directionalLight position={[-5, 2, -4]} intensity={fillLight} />
        <Suspense fallback={null}>
          <RocketModel scale={scale} />
        </Suspense>
        <OrbitControls
          makeDefault
          autoRotate={autoRotate}
          autoRotateSpeed={autoRotateSpeed}
          enablePan={false}
          target={[0, 0, 0]}
          minDistance={2}
          maxDistance={20}
        />
      </Canvas>
    </div>
  );
}
