"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";


export interface PlanetRedProps {
  scale?: number;
}

const COLORS: Record<string, string> = {
  Planeta: "#e11d2a",
  Atmosfera: "#e11d2a",
};

export function PlanetRed ({ scale = 1 }: PlanetRedProps) {

}