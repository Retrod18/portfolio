/* The latent-space world: one GPU particle system that morphs between five forms as the
   visitor scrolls (the name, a galaxy around the pole star, a neural network, an orbital
   ring, a wave field). The cursor pushes particles in a vortex; a click sends a shockwave.
   Bloom, chromatic aberration and grain sit on top. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const canvas = document.getElementById('world');
// 'Reduce motion' only slows the idle spin; the cursor, clicks and scroll still drive the world.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const reduce = false;
const small = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const COUNT = small ? 16000 : 36000;
const FORMS = 5;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x050507, 1);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 0, 14);

// ── deterministic randomness ──
let seed = 20050929;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const gauss = () => (rand() + rand() + rand() + rand() - 2) * 0.87;

// ── form 0: the name, sampled from type ──
// visible size at the name's depth, always from the hero shot: the window can resize while
// the camera is in another section
const visible = () => {
  const h = 2 * SHOTS[0].pos[2] * HALF_TAN;
  return { h, w: h * camera.aspect };
};
let textWidth = 1, nameTop = 0, nameBottom = 0;
async function nameForm() {
  try { await document.fonts.load('800 200px "Bricolage Grotesque"'); } catch (e) { /* fallback face */ }
  const c = document.createElement('canvas');
  const W = 1800, H = 820;
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 330px "Bricolage Grotesque", "Arial Black", sans-serif';
  ctx.fillText('DHRUV', W / 2, H * 0.29);
  ctx.fillText('SHARMA', W / 2, H * 0.72);
  const data = ctx.getImageData(0, 0, W, H).data;
  const pts = [];
  let minX = W, maxX = 0, minY = H, maxY = 0;
  for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) {
    if (data[(y * W + x) * 4 + 3] > 140) { pts.push(x, y); minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = y; }
  }
  const unit = 13 / W; // the name is 13 world units wide before fitting
  textWidth = (maxX - minX) * unit;
  nameTop = (H / 2 - minY) * unit;
  nameBottom = (H / 2 - maxY) * unit;
  const out = new Float32Array(COUNT * 3);
  const n = pts.length / 2;
  for (let i = 0; i < COUNT; i++) {
    const k = Math.floor(rand() * n) * 2;
    out[i * 3] = (pts[k] - W / 2) * unit + (rand() - 0.5) * 0.03;
    out[i * 3 + 1] = -(pts[k + 1] - H / 2) * unit + (rand() - 0.5) * 0.03;
    out[i * 3 + 2] = gauss() * 0.12;
  }
  return out;
}

// ── form 1: a spiral galaxy turning around the pole star ──
function galaxyForm() {
  const out = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const core = rand() < 0.18;
    const r = core ? Math.abs(gauss()) * 0.9 : Math.pow(rand(), 0.7) * 7.2 + 0.4;
    const arm = i % 3;
    const ang = r * 0.85 + (arm * Math.PI * 2) / 3 + gauss() * (core ? 3 : 0.32);
    out[i * 3] = Math.cos(ang) * r;
    out[i * 3 + 1] = gauss() * (core ? 0.35 : 0.18) * (1.2 - r / 8);
    out[i * 3 + 2] = Math.sin(ang) * r;
  }
  return out;
}

// ── form 2: a neural network; nodes in layers, particles along the weights ──
function networkForm() {
  const sizes = [5, 8, 10, 8, 4];
  const layers = sizes.map((n, li) => Array.from({ length: n }, (_, j) => [
    (li - 2) * 3.2,
    (j - (n - 1) / 2) * (n > 8 ? 0.95 : 1.15),
    gauss() * 0.6
  ]));
  const out = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    if (rand() < 0.28) {
      const L = layers[Math.floor(rand() * layers.length)];
      const nd = L[Math.floor(rand() * L.length)];
      out.set([nd[0] + gauss() * 0.09, nd[1] + gauss() * 0.09, nd[2] + gauss() * 0.09], i * 3);
    } else {
      const li = Math.floor(rand() * (layers.length - 1));
      const a = layers[li][Math.floor(rand() * layers[li].length)];
      const b = layers[li + 1][Math.floor(rand() * layers[li + 1].length)];
      const t = rand();
      out.set([a[0] + (b[0] - a[0]) * t + gauss() * 0.02, a[1] + (b[1] - a[1]) * t + gauss() * 0.02, a[2] + (b[2] - a[2]) * t + gauss() * 0.02], i * 3);
    }
  }
  return out;
}

// ── form 3: an orbital ring with a loose halo, behind the project carousel ──
function ringForm() {
  const out = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const a = rand() * Math.PI * 2;
    const halo = rand() < 0.22;
    const R = halo ? 4 + rand() * 6 : 6.4 + gauss() * 0.35;
    out[i * 3] = Math.cos(a) * R;
    out[i * 3 + 1] = gauss() * (halo ? 1.6 : 0.16);
    out[i * 3 + 2] = Math.sin(a) * R;
  }
  return out;
}

// ── form 4: a wave field (animated in the shader) ──
function waveForm() {
  const out = new Float32Array(COUNT * 3);
  const cols = Math.round(Math.sqrt(COUNT * 2.2));
  for (let i = 0; i < COUNT; i++) {
    const cx = (i % cols) / cols, cz = Math.floor(i / cols) / (COUNT / cols);
    out[i * 3] = (cx - 0.5) * 26 + (rand() - 0.5) * 0.05;
    out[i * 3 + 1] = -1.4;
    out[i * 3 + 2] = (cz - 0.5) * 16 + (rand() - 0.5) * 0.05;
  }
  return out;
}

// ── particles ──
const geo = new THREE.BufferGeometry();
const start = new Float32Array(COUNT * 3);
for (let i = 0; i < COUNT; i++) {
  const r = 10 + rand() * 18, a = rand() * Math.PI * 2, b = Math.acos(2 * rand() - 1);
  start.set([Math.sin(b) * Math.cos(a) * r, Math.sin(b) * Math.sin(a) * r, Math.cos(b) * r], i * 3);
}
geo.setAttribute('position', new THREE.BufferAttribute(start, 3));
const aRand = new Float32Array(COUNT * 4);
for (let i = 0; i < COUNT; i++) aRand.set([rand(), 0.55 + Math.pow(rand(), 3) * 2.2, rand(), rand() * 6.283], i * 4);
geo.setAttribute('aRand', new THREE.BufferAttribute(aRand, 4));
const forms = [galaxyForm(), galaxyForm(), networkForm(), ringForm(), waveForm()];
['aF0', 'aF1', 'aF2', 'aF3', 'aF4'].forEach((n, i) => geo.setAttribute(n, new THREE.BufferAttribute(forms[i], 3)));

const uniforms = {
  uTime: { value: 0 },
  uMorph: { value: 0 },
  uIntro: { value: reduce ? 1 : 0 },
  uSize: { value: small ? 2.1 : 1.7 },
  uPixelRatio: { value: renderer.getPixelRatio() },
  uTextScale: { value: 1 },
  uNameY: { value: 0 },
  uMouse: { value: new THREE.Vector3(999, 999, 999) },
  uMouseStrength: { value: 0 },
  uCamDir: { value: new THREE.Vector3(0, 0, -1) },
  uClick: { value: new THREE.Vector4(0, 0, 0, -10) },
  uPulse: { value: 0 },
  uAccent: { value: new THREE.Color('#ff5b24') },
  uCool: { value: new THREE.Color('#8fa8ff') },
  uWhite: { value: new THREE.Color('#f2f0ff') }
};

const material = new THREE.ShaderMaterial({
  uniforms,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: /* glsl */`
    uniform float uTime, uMorph, uIntro, uSize, uPixelRatio, uTextScale, uNameY, uMouseStrength, uPulse;
    uniform vec3 uMouse, uCamDir, uAccent, uCool, uWhite;
    uniform vec4 uClick;
    attribute vec3 aF0, aF1, aF2, aF3, aF4;
    attribute vec4 aRand;
    varying vec3 vColor;
    varying float vAlpha;

    vec3 form(int i) {
      if (i == 0) return aF0 * vec3(uTextScale, uTextScale, 1.0) + vec3(0.0, uNameY, 0.0);
      if (i == 1) return aF1;
      if (i == 2) return aF2;
      if (i == 3) return aF3;
      vec3 w = aF4;
      float d = length(w.xz);
      w.y += sin(w.x * 0.55 + uTime * 0.9) * cos(w.z * 0.6 + uTime * 0.7) * 0.55;
      w.y += uPulse * sin(d * 1.4 - uTime * 7.0) * exp(-d * 0.12) * 1.1;
      return w;
    }

    void main() {
      float m = clamp(uMorph, 0.0, 4.0);
      int i0 = int(floor(m));
      int i1 = min(i0 + 1, 4);
      float d = aRand.x * 0.45;
      float t = smoothstep(d, d + 0.55, fract(m));
      if (m >= 4.0) t = 0.0;
      vec3 p = mix(form(i0), form(i1), t);

      // fly in from the scattered start on load
      float intro = smoothstep(aRand.x * 0.6, aRand.x * 0.6 + 0.4, uIntro);
      p = mix(position, p, intro);

      // drift, stronger mid-transition
      float tr = sin(t * 3.14159) + (1.0 - intro) * 0.6;
      float ph = aRand.w;
      p += vec3(sin(p.y * 1.3 + uTime * 0.5 + ph), cos(p.x * 1.1 + uTime * 0.4 + ph), sin(p.x * 0.7 + p.y * 0.9 + uTime * 0.3)) * (0.025 + tr * 0.9);

      // cursor: push away in a vortex around the pointer
      vec3 dir = p - uMouse;
      float dist = length(dir);
      float fall = exp(-dist * dist / 1.7) * uMouseStrength;
      vec3 swirl = normalize(cross(dir + 1e-4, uCamDir));
      p += normalize(dir + 1e-4) * fall * 1.25 + swirl * fall * 0.95;

      // click: an expanding shockwave
      float age = uTime - uClick.w;
      float wave = 0.0;
      if (age > 0.0 && age < 2.4) {
        float cd = length(p - uClick.xyz);
        wave = exp(-pow(cd - age * 7.5, 2.0) * 1.4) * (1.0 - age / 2.4);
        p += normalize(p - uClick.xyz + 1e-4) * wave * 1.4;
      }

      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float twinkle = 0.75 + 0.25 * sin(uTime * 2.0 + ph * 3.0);
      gl_PointSize = uSize * aRand.y * uPixelRatio * (1.0 + fall * 1.8 + wave * 2.0) * (16.0 / -mv.z);

      vec3 base = mix(uWhite, uCool, smoothstep(0.35, 1.0, aRand.z));
      if (aRand.z < 0.07) base = uAccent;
      vColor = mix(base, uAccent, clamp(fall * 1.4 + wave, 0.0, 1.0));
      vAlpha = twinkle * (0.5 + 0.3 * intro) * (0.75 + 0.25 * aRand.z);
    }`,
  fragmentShader: /* glsl */`
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = pow(smoothstep(0.5, 0.0, d), 1.7);
      gl_FragColor = vec4(vColor, a * vAlpha);
    }`
});
const points = new THREE.Points(geo, material);
points.frustumCulled = false;
scene.add(points);

// ── the pole star: one fixed light at the galaxy's heart ──
const polarisMat = new THREE.ShaderMaterial({
  uniforms: { uTime: uniforms.uTime, uOpacity: { value: 0 }, uPixelRatio: uniforms.uPixelRatio },
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `uniform float uPixelRatio; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mv; gl_PointSize = 260. * uPixelRatio * (10. / -mv.z); }`,
  fragmentShader: `uniform float uTime, uOpacity; void main(){ vec2 c = gl_PointCoord - .5; float d = length(c);
    float core = exp(-d * 38.); float glow = exp(-d * 9.) * .35;
    float flare = (exp(-abs(c.x) * 90.) + exp(-abs(c.y) * 90.)) * exp(-d * 5.) * (.8 + .2 * sin(uTime * 1.7));
    gl_FragColor = vec4(vec3(1., .93, .82) * (core + glow + flare), (core + glow + flare) * uOpacity); }`
});
const polaris = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3)), polarisMat);
polaris.frustumCulled = false;
scene.add(polaris);

// ── camera framing for each form ──
const SHOTS = [
  { pos: [0, 0, 14], look: [0, 0, 0] },
  { pos: [-3.4, 8.2, 9.8], look: [-3.4, -0.6, 0] },
  { pos: [-5, 1.4, 12.5], look: [-3.2, 0.2, 0] },
  { pos: [0, 4.2, 13], look: [0, 0.4, 0] },
  { pos: [0, 2.6, 10.5], look: [0, -1.2, 0] }
];
const SPIN = [0, 1, 0, 0.5, 0];
// split view: the camera backs off until the whole galaxy fits the right half of the screen
const HALF_TAN = Math.tan((camera.fov * Math.PI) / 360);
const SPLIT_W = 33.4; // visible width in world units; half of it holds the galaxy with a margin
const wide = () => innerWidth > 980; // same breakpoint as the stylesheet
const sidePos = new THREE.Vector3(), sideLook = new THREE.Vector3();
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
function shotAt(m) {
  const i = Math.min(FORMS - 1, Math.floor(m)), j = Math.min(FORMS - 1, i + 1);
  const f = m - i;
  const e = f * f * (3 - 2 * f);
  camPos.copy(tmpA.fromArray(SHOTS[i].pos)).lerp(tmpB.fromArray(SHOTS[j].pos), e);
  camLook.copy(tmpA.fromArray(SHOTS[i].look)).lerp(tmpB.fromArray(SHOTS[j].look), e);
  if (state.side > 0.001 && wide()) {
    const D = SPLIT_W / (2 * HALF_TAN * camera.aspect), x = -SPLIT_W / 4;
    camPos.lerp(sidePos.set(x, D * 0.668 - 0.6, D * 0.744), state.side);
    camLook.lerp(sideLook.set(x, -0.6, 0), state.side);
  }
}

// ── post: bloom, then a lens pass (chromatic aberration, vignette, grain) ──
const composer = new EffectComposer(renderer);
composer.setPixelRatio(Math.min(devicePixelRatio, small ? 1 : 1.5));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), small ? 0.6 : 0.78, 0.42, 0.12);
composer.addPass(bloom);
const lens = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: uniforms.uTime, uAmount: { value: 0.0022 }, uLeft: { value: 0 }, uDim: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uAmount, uLeft, uDim; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){ vec2 c = vUv - .5; float r2 = dot(c,c); vec2 off = c * uAmount * (1. + r2 * 6.);
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      col *= uDim * mix(1., smoothstep(.46, .56, vUv.x), uLeft);
      col *= 1. - r2 * .9; col += (hash(vUv * 900. + uTime) - .5) * .028; col = max(col - .012, 0.);
      gl_FragColor = vec4(col, 1.); }`
});
composer.addPass(lens);

// ── pointer → a point on the plane through the origin facing the camera ──
const ndc = new THREE.Vector2();
const ray = new THREE.Raycaster();
const plane = new THREE.Plane();
const hit = new THREE.Vector3();
let pointerIn = false;
let strength = 0;
addEventListener('pointermove', (e) => {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  pointerIn = true;
}, { passive: true });
document.addEventListener('pointerleave', () => { pointerIn = false; });
function pointOnPlane(out) {
  ray.setFromCamera(ndc, camera);
  camera.getWorldDirection(uniforms.uCamDir.value);
  plane.setFromNormalAndCoplanarPoint(uniforms.uCamDir.value, camLook);
  return ray.ray.intersectPlane(plane, out) ? points.worldToLocal(out) : null;
}

// ── API for the page ──
let target = window.__morph || 0;
let sideTarget = window.__side ? 1 : 0;
const state = { morph: target, side: sideTarget };
const World = {
  // side: keep the particles in the right half, clear of a column of copy on the left
  go(i, side) { target = i; sideTarget = side ? 1 : 0; },
  shock(clientX, clientY) {
    ndc.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
    const p = pointOnPlane(new THREE.Vector3());
    if (p) uniforms.uClick.value.set(p.x, p.y, p.z, uniforms.uTime.value);
  },
  pulse() { uniforms.uPulse.value = 1; uniforms.uClick.value.set(0, -1.4, 0, uniforms.uTime.value); }
};
window.World = World;

// The name sits between the nav and the headline: centred when there is room, otherwise lifted
// so the two never touch. The hero's top padding in the stylesheet keeps that space free.
const headline = document.querySelector('.tagline'), navBar = document.getElementById('nav');
const GAP = 32; // px between name and headline, the same as the feather on .tagline::before
let nameLift = 0;
function fit() {
  const { h, w } = visible();
  const px = innerHeight / h; // screen pixels per world unit
  const ceiling = navBar.offsetTop + navBar.offsetHeight + 16;
  const floor = headline.getBoundingClientRect().top + scrollY - GAP;
  let scale = Math.min(1.05, (w * (small ? 0.9 : 0.74)) / textWidth);
  scale *= Math.min(1, Math.max(0.5, (floor - ceiling) / ((nameTop - nameBottom) * scale * px)));
  uniforms.uTextScale.value = scale;
  nameLift = Math.max(0, innerHeight / 2 - nameBottom * scale * px - floor) / px;
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  uniforms.uPixelRatio.value = renderer.getPixelRatio();
  fit();
});

// ── loop ──
const clock = new THREE.Clock();
let running = true;
function frame() {
  if (!running) return;
  const real = clock.getDelta();
  const dt = Math.min(real, 0.05);
  const t = (uniforms.uTime.value += dt);

  // ease the morph toward the section's form: about 1.4s of real time, even at a low frame rate
  const settle = Math.min(real, 0.5);
  state.morph += (target - state.morph) * (1 - Math.exp(-settle * 2.6));
  if (Math.abs(target - state.morph) < 0.0005) state.morph = target;
  uniforms.uMorph.value = state.morph;
  state.side += (sideTarget - state.side) * (1 - Math.exp(-settle * 3.2));
  lens.uniforms.uLeft.value = wide() ? state.side : 0;
  lens.uniforms.uDim.value = wide() ? 1 : 1 - state.side * 0.75;
  // the name is part of the hero, so it leaves the screen with it
  uniforms.uNameY.value = Math.min(16, nameLift + (scrollY / innerHeight) * visible().h);
  if (uniforms.uIntro.value < 1) uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt * 0.55);
  uniforms.uPulse.value *= Math.exp(-dt * 1.2);

  // camera: the shot for this form, plus a little parallax from the cursor
  shotAt(state.morph);
  const par = reduce ? 0 : 1;
  camera.position.set(camPos.x + ndc.x * 0.8 * par, camPos.y + ndc.y * 0.5 * par, camPos.z);
  camera.lookAt(camLook);

  // the galaxy and the ring turn; the other forms settle to face the camera
  const si = Math.min(FORMS - 1, Math.floor(state.morph)), sf = state.morph - si;
  const spinW = (SPIN[si] * (1 - sf) + SPIN[Math.min(FORMS - 1, si + 1)] * sf) * (reduce ? 0 : 1);
  points.rotation.y += dt * 0.07 * spinW * (calm ? 0.4 : 1);
  if (spinW < 0.25) {
    const r = points.rotation.y, home = Math.round(r / Math.PI) * Math.PI;
    points.rotation.y = r + (home - r) * Math.min(1, dt * 2.2);
  }

  // the cursor's push fades in while it moves and out when it leaves
  strength += ((pointerIn ? 1 : 0) - strength) * Math.min(1, dt * 4);
  uniforms.uMouseStrength.value = reduce ? 0 : strength;
  if (pointerIn) { const p = pointOnPlane(hit); if (p) uniforms.uMouse.value.copy(p); }

  // the pole star shows at the galaxy's heart
  polarisMat.uniforms.uOpacity.value = Math.max(0, 1 - Math.abs(state.morph - 1) * 1.6);

  composer.render();
  requestAnimationFrame(frame);
}

document.addEventListener('visibilitychange', () => {
  const was = running;
  running = !document.hidden;
  if (running && !was) { clock.getDelta(); requestAnimationFrame(frame); }
});

// build the name, then start
nameForm().then((name) => {
  geo.setAttribute('aF0', new THREE.BufferAttribute(name, 3));
  fit();
  new ResizeObserver(fit).observe(headline);
  document.documentElement.classList.add('world-ready');
  window.dispatchEvent(new Event('world:ready'));
  requestAnimationFrame(frame);
});
