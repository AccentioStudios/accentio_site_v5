"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { flight } from "../../../vm/flight-progress.store";
import { SiderealLights } from "./sidereal-lights";
import { SKY_LIGHTS, placeLight, skyTurn, type SkyLight } from "./sky-lights";
import { skyFragments, skyVertex } from "./sky-shaders";
import { StarField } from "./star-field";

/** The square every light is drawn on. */
const plane = new THREE.PlaneGeometry(2, 2);

/**
 * Everything far away: the stars, the glints that come and go, and the lights of each
 * shot. The whole sky turns slowly with the scroll, behind the planets, so each section
 * sees another stretch of it. The lights stay lit all along: they pulse, turn or drift.
 * With reduced motion they hold still.
 */
export function Sky() {
  const sky = useRef<THREE.Group>(null);
  const { gl, scene, camera, size } = useThree();
  const onPhone = size.width <= size.height;
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // The shaders of the whole scene get ready while the page loads. Otherwise each one stops
  // the scroll the first time it comes into view.
  useLayoutEffect(() => {
    gl.compile(scene, camera);
  }, [gl, scene, camera]);

  useFrame((_, delta) => {
    if (!sky.current) return;
    // the same easing as the camera, so that both arrive together
    const ease = 1 - Math.exp(-flight.getDamp() * delta);
    sky.current.rotation.x += (skyTurn(flight.getProgress()) - sky.current.rotation.x) * ease;
  });

  return (
    <group ref={sky}>
      <StarField />
      <SiderealLights />
      {SKY_LIGHTS.map((light) => (
        <Light key={light.seed} light={light} onPhone={onPhone} still={still} />
      ))}
    </group>
  );
}

function Light({ light, onPhone, still }: { light: SkyLight; onPhone: boolean; still: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const [uniforms] = useState(() => ({
    uTime: { value: 0 },
    uSeed: { value: light.seed },
    uFlat: { value: light.flat },
    uColorA: { value: new THREE.Color(light.colors[0]) },
    uColorB: { value: new THREE.Color(light.colors[1]) },
  }));

  useFrame(({ clock }) => {
    if (material.current && !still) material.current.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <mesh geometry={plane} {...placeLight(light, onPhone)}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={skyVertex}
        fragmentShader={skyFragments[light.kind]}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        transparent
      />
    </mesh>
  );
}
