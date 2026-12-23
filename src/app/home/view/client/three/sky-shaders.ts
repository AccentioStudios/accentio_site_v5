/**
 * How each kind of faraway light is drawn. Every one is a flat plane in the sky:
 * `vPlane` runs from -1 to 1 across it, and the light goes out before the edge.
 */

export const skyVertex = /* glsl */ `
  varying vec2 vPlane;

  void main() {
    vPlane = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const shared = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uFlat;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vPlane;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  // cloudy noise, around 0.47 on average
  float cloud(vec2 p) {
    float sum = 0.0;
    float weight = 0.5;
    for (int i = 0; i < 4; i++) {
      sum += weight * noise(p);
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1;
      weight *= 0.5;
    }
    return sum;
  }

  // 1 well inside the plane, 0 before its edge
  float inside(float distance) {
    return 1.0 - smoothstep(0.6, 1.0, distance);
  }

  // slow pulse between 'low' and 1, out of step from one light to the next
  float pulse(float seconds, float low) {
    return mix(low, 1.0, 0.5 + 0.5 * sin(6.2831853 * (uTime / seconds + uSeed)));
  }

  // slow to and fro, so that the gas moves and keeps the shape its seed picked
  float sway(float seconds, float reach) {
    return reach * sin(6.2831853 * uTime / seconds);
  }

  // a scatter of small stars, one per cell at most
  float dust(vec2 p, float share) {
    vec2 cell = floor(p);
    vec2 spot = 0.2 + 0.6 * vec2(hash(cell + 3.1), hash(cell + 17.7));
    float size = mix(0.05, 0.13, hash(cell + 41.3));
    float star = 1.0 - smoothstep(0.0, size, length(fract(p) - spot));
    return star * step(1.0 - share, hash(cell + 71.9)) * (0.4 + 0.6 * hash(cell + 5.5));
  }

  // a grain too fine to see, so that the darkest gradients do not show steps
  float grain() {
    return (hash(gl_FragCoord.xy) - 0.5) / 160.0;
  }
`;

const light = (body: string) => /* glsl */ `
  ${shared}
  void main() {
    vec2 p = vPlane;
    vec3 color = uColorA;
    float glow = 0.0;
    float stars = 0.0;
    ${body}
    glow += stars;
    color = mix(color, vec3(1.0), stars / max(glow, 0.0001));
    gl_FragColor = vec4(color, max(glow + grain(), 0.0));

    #include <colorspace_fragment>
  }
`;

/** A spiral disc that turns about once every 40 s and pulses. */
const galaxy = light(/* glsl */ `
  float turn = uTime * 0.15;
  p = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p;
  float r = length(p);
  float winding = mix(3.6, 6.4, fract(uSeed * 7.0));
  float arms = 0.5 + 0.5 * cos(2.0 * atan(p.y, p.x) - winding * log(r + 0.08));
  arms = mix(1.0, arms, smoothstep(0.02, 0.2, r));
  float clumps = 0.7 + 0.9 * noise(p * 7.0 + uSeed * 40.0);
  float disc = exp(-3.0 * r) * mix(0.2, clumps, arms * arms) * inside(r);
  float core = exp(-60.0 * r * r);
  float beat = pulse(10.0, 0.5);

  color = mix(mix(uColorA, uColorB, smoothstep(0.1, 0.8, r)), vec3(1.0), core * 0.75);
  glow = (disc * 1.3 + core * 0.45) * beat;
  stars = dust(p * 16.0, 0.4) * disc * 1.4 * beat;
`);

/** A cloud of gas in two colors, with bright veins and a few stars inside. */
const nebula = light(/* glsl */ `
  vec2 q = p * vec2(1.0, uFlat) * 1.7 + uSeed * 40.0;
  float drift = sway(80.0, 0.15);
  vec2 swirl = vec2(cloud(q + drift), cloud(q + 5.2 - drift)) - 0.47;
  float gas = cloud(q * 1.5 + swirl * 3.4);
  float veins = 1.0 - abs(2.0 * cloud(q * 2.6 + swirl * 3.4 + 3.7) - 1.0);

  // the gas thins out from the middle, further on some sides than on others
  float r = length(p);
  float shape = inside(r) * (1.0 - smoothstep(-0.1, 0.85, r + swirl.x * 1.5));
  float body = smoothstep(0.1, 0.62, gas * (0.35 + shape)) * shape;
  float hot = smoothstep(0.82, 1.0, veins) * smoothstep(0.4, 1.0, body);
  float fine = 0.84 + 0.32 * noise(q * 20.0 + swirl * 9.0);

  color = mix(uColorA, uColorB, smoothstep(-0.12, 0.12, swirl.y + p.x * 0.1));
  color = mix(color, vec3(1.0, 0.8, 0.66), hot * 0.42);
  glow = body * fine * (0.3 + 0.55 * veins * veins * veins) * pulse(16.0, 0.82);
  stars = (dust(q * 10.0, 0.12) + 0.7 * dust(q * 23.0 + 5.0, 0.22)) * smoothstep(0.0, 0.3, shape);
`);

/** The Milky Way: a long band of gas and packed stars, with dark lanes along its spine. */
const milkyWay = light(/* glsl */ `
  vec2 q = p * vec2(1.0, uFlat) * 3.0 + uSeed * 40.0;
  float bend = cloud(vec2(p.x * 1.6, uSeed * 9.0)) - 0.47;
  float across = p.y + bend * 0.7;
  float bulge = exp(-5.0 * p.x * p.x);
  float width = 0.26 + 0.2 * bulge;
  float band = exp(-across * across / (width * width));
  float fade = (1.0 - smoothstep(0.3, 1.0, abs(p.x))) * (1.0 - smoothstep(0.6, 1.0, abs(p.y)));

  vec2 swirl = vec2(cloud(q * 1.3 + sway(100.0, 0.1)), cloud(q * 1.3 + 4.7)) - 0.47;
  float gas = cloud(q * 2.2 + swirl * 2.4);
  float lanes = smoothstep(0.46, 0.66, cloud(q * vec2(1.2, 2.6) + swirl * 1.6 + 7.7)) * exp(-across * across * 16.0);
  float body = band * fade * (0.1 + 1.5 * gas * gas) * (1.0 - 0.85 * lanes);
  float warm = smoothstep(0.12, 0.6, body) * (0.35 + 0.65 * bulge);

  color = mix(uColorA, uColorB, warm);
  glow = body * (0.88 + 0.24 * noise(q * 34.0));
  stars = (dust(q * 17.0, 0.45 * band) + 0.7 * dust(q * 36.0 + 9.0, 0.65 * band)) * fade;
`);

/** A bright star with a long level streak, a few uneven rays and some gas around it. */
const flare = light(/* glsl */ `
  float r = length(p);
  vec2 around = p / max(r, 0.0001);
  float beat = pulse(8.0, 0.75);
  float core = exp(-900.0 * r * r) + 0.5 * exp(-60.0 * r * r);
  float halo = 0.3 * exp(-6.0 * r);
  float gas = smoothstep(0.3, 0.8, cloud(p * 2.4 + uSeed * 40.0 + sway(60.0, 0.1))) * exp(-2.6 * r);
  float rays = pow(noise(around * 5.0 + uSeed * 40.0 + uTime * 0.05), 4.0) * exp(-5.0 * r);
  float streak = exp(-abs(p.y) * 120.0) * exp(-3.6 * abs(p.x));
  float post = exp(-abs(p.x) * 140.0) * exp(-9.0 * abs(p.y));

  color = mix(uColorA, uColorB, smoothstep(0.1, 0.5, r));
  color = mix(color, vec3(1.0), clamp(core + streak * 0.6 + post * 0.5, 0.0, 1.0));
  glow = (core + (halo + gas * 0.45 + rays * 1.2 + streak * 0.8 + post * 0.5) * beat) * inside(r);
`);

/** A comet: a small head and a tail that opens and fades. */
const comet = light(/* glsl */ `
  float along = (p.x + 0.86) / 1.86;
  float tail = along > 0.0 ? 1.0 - along : 0.0;
  float width = mix(0.05, 0.75, max(along, 0.0));
  float beam = exp(-p.y * p.y / (width * width)) * pow(tail, 2.6);
  float wisps = 0.7 + 0.6 * cloud(vec2(p.x * 2.0 - uTime * 0.05, p.y / width * 2.2 + uSeed * 40.0));
  float head = length((p - vec2(-0.86, 0.0)) * vec2(1.0, uFlat));

  color = mix(uColorB, uColorA, clamp(along * 1.6, 0.0, 1.0));
  color = mix(color, vec3(1.0), exp(-900.0 * head * head));
  glow = beam * wisps * 0.55 * (1.0 - smoothstep(0.7, 1.0, abs(p.y)));
  glow += exp(-1600.0 * head * head) + 0.35 * exp(-22.0 * head);
`);

export const skyFragments = { galaxy, nebula, milkyWay, flare, comet };
