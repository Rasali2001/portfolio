import * as THREE from "three";

// Procedural soft cloud puff used by the volumetric nebulas. (Planets now use
// real photographic texture maps from /public/textures.)

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

// Seeded value-noise → fBm, for organic cloud density.
function makeNoise(seed = 1) {
  const N = 256;
  const perm = new Uint8Array(N);
  for (let i = 0; i < N; i++) perm[i] = i;
  let s = (seed * 9973 + 12345) >>> 0;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = N - 1; i > 0; i--) {
    const j = (rnd() * (i + 1)) | 0;
    const t = perm[i];
    perm[i] = perm[j];
    perm[j] = t;
  }
  const grad = new Float32Array(N);
  for (let i = 0; i < N; i++) grad[i] = rnd();
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + (b - a) * t;
  const at = (xi, yi) => grad[(perm[xi & 255] + (yi & 255)) & 255];
  return function noise(x, y) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const xf = x - x0;
    const yf = y - y0;
    const u = fade(xf);
    const v = fade(yf);
    return lerp(lerp(at(x0, y0), at(x0 + 1, y0), u), lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), u), v);
  };
}

function fbm(noise, x, y, octaves = 5) {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    v += amp * noise(x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return v / norm;
}

// Soft round star/point sprite (white core → transparent). Used for star
// points and galaxy particles so they render as smooth dots, not GL squares.
export function makeStarTexture() {
  const S = 64;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(255,255,255,0.9)");
  g.addColorStop(0.45, "rgba(255,255,255,0.25)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft radial cloud puff (white, alpha = density) for additive nebula sprites.
export function makeNebulaTexture(seed = 21) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d");
  const noise = makeNoise(seed);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (x / S - 0.5) * 2;
      const dy = (y / S - 0.5) * 2;
      const r = Math.sqrt(dx * dx + dy * dy);
      const falloff = clamp01(1 - r);
      const cloud = fbm(noise, (x / S) * 5, (y / S) * 5, 5);
      const a = clamp01(falloff * falloff * cloud * 1.7);
      const i = (y * S + x) * 4;
      img.data[i] = 255;
      img.data[i + 1] = 255;
      img.data[i + 2] = 255;
      img.data[i + 3] = a * 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
