"use client";

import { useEffect, useRef } from "react";
import { useMotionAllowed } from "./use-motion-allowed.vm";

/**
 * Lights of Accentio drawn as grain: a slow field of light, warped and drifting, printed as single
 * dots of color. The dots sit still on the pixels of the screen and only the light moves through
 * them, so it reads as film grain, never as static. One fragment shader on a canvas the size of its
 * box, at the density of the screen (up to 3× on a phone). It stops while off screen, and with
 * «reduce motion» it draws one frame and stays still.
 */

const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uGrain;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;

// Hash without sine (Dave Hoskins): no stripes from the precision of sin on a phone.
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float w = 0.5;
  mat2 turn = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += w * noise(p);
    p = turn * p * 2.02 + 17.0;
    w *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = uTime * 0.05;

  // A field warped by itself: it bends the ribbons so they never repeat.
  vec2 q = vec2(fbm(p * 1.3 + vec2(0.0, t)), fbm(p * 1.3 + vec2(5.2, 1.3) - t));
  float f = fbm(p * 1.6 + 2.2 * q + vec2(t * 0.6, -t * 0.3));

  // Two ribbons of aurora across the box: a wide one and a thinner one under it.
  float y1 = 0.22 + 0.08 * sin(p.x * 1.8 + t * 1.3) + 0.24 * (f - 0.5);
  float w1 = 0.15 + 0.13 * f;
  float band1 = exp(-pow((p.y - y1) / w1, 2.0));
  float y2 = -0.33 + 0.05 * sin(p.x * 2.6 - t * 1.1 + 1.7) + 0.18 * (q.x - 0.5);
  float w2 = 0.08 + 0.07 * q.y;
  float band2 = 0.75 * exp(-pow((p.y - y2) / w2, 2.0));

  // Curtains: the light thickens and thins along the ribbon, the way an aurora hangs.
  float curtain = 0.45 + 0.9 * fbm(vec2(p.x * 4.0 + 3.0 * q.x, p.y * 0.9 + t * 0.8));
  float level = (band1 + band2) * curtain;

  // Blue on the left turning purple to the right; the thin ribbon in teal.
  float k = smoothstep(0.15, 0.85, uv.x + 0.25 * (f - 0.5));
  vec3 color = mix(mix(uA, uB, k), uC, band2 / (band1 + band2 + 1e-4));

  // Less light behind the words in the middle, and none at the edges of the box.
  vec2 m = (uv - vec2(0.5, 0.56)) / vec2(0.30, 0.26);
  level *= 1.0 - 0.88 * exp(-dot(m, m) * 1.4);
  float edge = smoothstep(0.0, 0.18, uv.x) * smoothstep(1.0, 0.82, uv.x) * smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.78, uv.y);
  level = smoothstep(0.05, 1.0, clamp(level * edge, 0.0, 1.0));

  // The grain: one still dot per cell of the screen, lit when the light is stronger than its seed.
  float seed = hash(floor(gl_FragCoord.xy / uGrain) + 0.5);
  float lit = step(seed, pow(level, 1.2) * 0.82);

  // A faint wash of the same color under the dots keeps the light whole without going grey.
  float alpha = clamp(level * 0.16 + lit * (0.55 + 0.45 * level), 0.0, 1.0);
  gl_FragColor = vec4(color * alpha, alpha);
}
`;

/** The red, green and blue of a CSS color, from 0 to 1, as the browser paints it. */
function rgb(css: string): [number, number, number] {
  const paint = document.createElement("canvas").getContext("2d");
  if (!paint) return [0.3, 0.5, 1];
  paint.fillStyle = css;
  paint.fillRect(0, 0, 1, 1);
  const [r, g, b] = paint.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

function program(gl: WebGLRenderingContext) {
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("grain light:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = shader(gl.VERTEX_SHADER, VERTEX);
  const fs = shader(gl.FRAGMENT_SHADER, FRAGMENT);
  const p = gl.createProgram();
  if (!vs || !fs || !p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.warn("grain light:", gl.getProgramInfoLog(p));
    return null;
  }
  return p;
}

/** The three colors of the light, as CSS colors of the theme. */
export type GrainColors = [string, string, string];

export function useGrainLight(colors: GrainColors) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useMotionAllowed();
  const [a, b, c] = colors;

  useEffect(() => {
    const node = canvas.current;
    const gl = node?.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!node || !gl) return;
    const p = program(gl);
    if (!p) return;
    gl.useProgram(p);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, "a");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(p, name);
    const style = getComputedStyle(node);
    const read = (value: string) => rgb(value.startsWith("var(") ? style.getPropertyValue(value.slice(4, -1)).trim() : value);
    gl.uniform3fv(u("uA"), read(a));
    gl.uniform3fv(u("uB"), read(b));
    gl.uniform3fv(u("uC"), read(c));
    const uRes = u("uRes");
    const uTime = u("uTime");
    const uGrain = u("uGrain");

    let raf = 0;
    let visible = false;
    const start = performance.now();
    // With reduced motion the light keeps the frame of a still moment, never the first one.
    const still = 14;

    const draw = (now: number) => {
      gl.uniform1f(uTime, motion ? 6 + (now - start) / 1000 : still);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (!visible) return;
      if (motion) raf = requestAnimationFrame(loop);
      else draw(0);
    };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const box = node.getBoundingClientRect();
      node.width = Math.max(1, Math.round(box.width * dpr));
      node.height = Math.max(1, Math.round(box.height * dpr));
      gl.viewport(0, 0, node.width, node.height);
      gl.uniform2f(uRes, node.width, node.height);
      // A dot is one pixel of the page: one device pixel on a plain screen, two or three on a phone.
      gl.uniform1f(uGrain, dpr);
      if (visible && !motion) draw(0);
    };
    const resize = new ResizeObserver(size);
    resize.observe(node);
    size();

    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    view.observe(node);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      view.disconnect();
    };
  }, [a, b, c, motion]);

  return canvas;
}
