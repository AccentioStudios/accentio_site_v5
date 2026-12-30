"use client";

import { useEffect, useRef } from "react";
import { useMotionAllowed } from "./use-motion-allowed.vm";

/**
 * Lights of Accentio with film grain: wide, soft washes of color that drift and bend, with a fine
 * grain over them. The grain sits still on the pixels of the screen and only the light moves under
 * it, so it reads as film, never as static. One fragment shader on a canvas the size of its box, at
 * the density of the screen (up to 3× on a phone). It stops while off screen, and with «reduce
 * motion» it draws one frame and stays still.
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
  float t = uTime * 0.04;

  // A field warped by itself: it bends the edges of the lights so they never look like circles.
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2 q = vec2(fbm(p * 0.9 + vec2(0.0, t)), fbm(p * 0.9 + vec2(5.2, 1.3) - t));
  float f = fbm(p * 1.2 + 1.8 * q + vec2(t * 0.5, -t * 0.25));
  vec2 w = uv + 0.16 * (q - 0.5);

  // Three wide lights: blue low on the left, purple high on the right, the third one faint in the
  // middle. Each drifts a little and breathes with the field. Their size is in pixels of the page,
  // so on a phone they stay apart and leave the words on the dark.
  vec2 css = uRes / uGrain;
  float r = clamp(css.x * 0.26, 190.0, 400.0);
  vec2 d1 = (w - vec2(0.20 + 0.04 * sin(t * 2.1), 0.42)) * css / r;
  vec2 d2 = (w - vec2(0.78 + 0.04 * cos(t * 1.7), 0.70)) * css / (r * 1.13);
  vec2 d3 = (w - vec2(0.52, 0.30 + 0.05 * sin(t * 1.3))) * css / (r * 0.76);
  float g1 = exp(-dot(d1, d1)) * (0.55 + 0.9 * f);
  float g2 = exp(-dot(d2, d2)) * (0.55 + 0.9 * f);
  float g3 = exp(-dot(d3, d3)) * (0.35 + 0.6 * q.y);
  vec3 light = uA * g1 * 0.50 + uB * g2 * 0.55 + uC * g3 * 0.22;

  // A little less light behind the words, so the muted lines keep their contrast.
  vec2 m = (uv - vec2(0.5, 0.55)) * css / vec2(min(css.x * 0.42, 420.0), 220.0);
  light *= 1.0 - 0.45 * exp(-dot(m, m));

  // The light melts into the page on every side.
  float fade = smoothstep(0.0, 0.45, uv.y) * smoothstep(1.0, 0.82, uv.y) * smoothstep(0.0, 0.25, uv.x) * smoothstep(1.0, 0.75, uv.x);
  light *= fade;

  // The grain: one still seed per pixel of the page. It shades the light up and down, more where
  // the light is bright, and leaves a faint speckle in the dark.
  float seed = hash(floor(gl_FragCoord.xy / uGrain) + 0.5);
  float luma = dot(light, vec3(0.299, 0.587, 0.114));
  light += (seed - 0.5) * (0.035 + 0.55 * luma) * normalize(light + 0.02);
  light = clamp(light, 0.0, 1.0);

  // Light over the page: as opaque as its brightest channel, so the color never goes grey.
  float alpha = max(light.r, max(light.g, light.b));
  gl_FragColor = vec4(light, alpha);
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
