"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";

export const ROCKET_URL = "/models/accentio_rocket.glb";

const gradientMap = new THREE.DataTexture(
  new Uint8Array([0, 128, 255]), 3, 1, THREE.RedFormat
);

gradientMap.minFilter = THREE.NearestFilter;
gradientMap.magFilter = THREE.NearestFilter;
gradientMap.needsUpdate = true;

const COLORS: Record<string, string> = {
  Cuerpo: "#3b5b8c",
  Blancos: "#d8dde6",
  Ventana: "#0e1430",
  Cuadrito: "#1a2550",

};

export interface RocketModelProps {
  scale?: number;
}

export function RocketModel({ scale = 1 }: RocketModelProps) {
  const { scene } = useGLTF(ROCKET_URL);
  const centered = useMemo(() => {
    const obj = scene.clone(true);
    obj.traverse((child) => {
      if (child instanceof THREE.Mesh) {

        const prev = child.material as THREE.MeshStandardMaterial;
        const color = COLORS[prev.name] ?? `#${prev.color.getHexString()}`;
        if (prev.name === "Cuerpo") {
          child.material = new THREE.MeshToonMaterial({
            color: color,
            map: prev.map ?? null,
            gradientMap,
          });
        }
        else if (prev.name === "Material.008") {
          child.material = new THREE.MeshBasicMaterial({
            color: prev.emissive && prev.emissive.getHexString() !== "000000"
              ? prev.emissive
              : new THREE.Color("#e11d2a"),
          });
        }
        else {
          child.material = new THREE.MeshStandardMaterial({
            color: color,
            map: prev.map ?? null,
          });
        }
      }
    });
    obj.position.sub(new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3()));
    return obj;
  }, [scene]);
  return <primitive object={centered} scale={scale} />;
}

useGLTF.preload(ROCKET_URL);
