import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Asteroids as SMOOTH, rounded, UNtextured dark rocks — like real weathered
// boulders: irregular but with smooth curved surfaces and soft edges (not sharp
// facets, not popcorn lobes, not eggs). Each variant is a high-poly sphere
// displaced by organic 3D fractal noise (smooth, non-repetitive) with smooth
// shading. Lit only by the blue star → dark forms with a soft cold rim.
const COUNT = 1000;
const VARIANTS = 7;
const HERO = [-28, 4, -1050]; // the "experience" field the camera parks in
const CAM_Z = -1010;
const BELTS = [
  [-46, 12, -360],
  [40, -10, -880],
];

// Coherent 3D value noise (smooth, organic — no periodic sine bumps).
function makeNoise3(seed) {
  const lattice = (i, j, k) => {
    let h = (i * 374761393 + j * 668265263 + k * 1274126177 + seed * 97) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) / 4294967296;
  };
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + (b - a) * t;
  return (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = fade(xf), v = fade(yf), w = fade(zf);
    const c00 = lerp(lattice(xi, yi, zi), lattice(xi + 1, yi, zi), u);
    const c10 = lerp(lattice(xi, yi + 1, zi), lattice(xi + 1, yi + 1, zi), u);
    const c01 = lerp(lattice(xi, yi, zi + 1), lattice(xi + 1, yi, zi + 1), u);
    const c11 = lerp(lattice(xi, yi + 1, zi + 1), lattice(xi + 1, yi + 1, zi + 1), u);
    return lerp(lerp(c00, c10, v), lerp(c01, c11, v), w); // 0..1
  };
}

function fbm3(noise, x, y, z, oct = 3) {
  let val = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    val += amp * noise(x * freq, y * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return val / norm;
}

// One smooth, rounded, irregular rock geometry from a seed.
function makeRock(seed) {
  let s = (seed * 7919 + 13) >>> 0;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const noise = makeNoise3(seed * 131 + 7);
  const off = rnd() * 50;
  const fscale = 1.5 + rnd() * 0.8; // low frequency → big smooth lumps
  const amp = 0.18 + rnd() * 0.12; // moderate → rounded, not spiky
  const stretch = [0.78 + rnd() * 0.5, 0.78 + rnd() * 0.5, 0.78 + rnd() * 0.5];
  const geo = new THREE.SphereGeometry(1, 48, 32); // high-poly → smooth surface
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const d = 1 + (fbm3(noise, v.x * fscale + off, v.y * fscale + off, v.z * fscale + off) - 0.5) * 2 * amp;
    v.multiplyScalar(d);
    pos.setXYZ(i, v.x * stretch[0], v.y * stretch[1], v.z * stretch[2]);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals(); // smooth shading
  return geo;
}

export default function AsteroidField() {
  const geos = useMemo(() => Array.from({ length: VARIANTS }, (_, k) => makeRock(k + 1)), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3f4e", roughness: 1, metalness: 0 }), []);
  const refs = useRef([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const rocks = useMemo(() => {
    let s = 99;
    const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    return Array.from({ length: COUNT }, (_, i) => {
      let pos;
      let scale;
      if (i < 800) {
        // dense "experience" field filling the view cone, in front of the camera
        const fg = rnd() < 0.06; // a few big near-camera silhouettes
        if (fg) {
          pos = [HERO[0] + (rnd() - 0.5) * 150, HERO[1] + (rnd() - 0.5) * 120, CAM_Z - (10 + rnd() * 26)];
          scale = 2.4 + rnd() * 2.4;
        } else {
          const depth = 16 + rnd() * 170;
          const spread = 0.5 + depth / 150;
          pos = [HERO[0] + (rnd() - 0.5) * 120 * spread, HERO[1] + (rnd() - 0.5) * 85 * spread, CAM_Z - depth];
          scale = 0.3 + rnd() * 1.5;
        }
      } else if (i < 900) {
        const belt = BELTS[i % BELTS.length];
        pos = [belt[0] + (rnd() - 0.5) * 95, belt[1] + (rnd() - 0.5) * 55, belt[2] + (rnd() - 0.5) * 80];
        scale = 0.5 + rnd() * 2.0;
      } else {
        pos = [(rnd() - 0.5) * 170, (rnd() - 0.5) * 110, -rnd() * 1180 - 20];
        scale = 0.6 + rnd() * 1.6;
      }
      return {
        variant: i % VARIANTS,
        pos,
        scale,
        axis: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(),
        speed: 0.08 + rnd() * 0.4,
        phase: rnd() * Math.PI * 2,
        squash: [0.85 + rnd() * 0.3, 0.85 + rnd() * 0.3, 0.85 + rnd() * 0.3],
      };
    });
  }, []);

  // Group rocks by which shape variant they use.
  const groups = useMemo(() => {
    const g = Array.from({ length: VARIANTS }, () => []);
    rocks.forEach((r) => g[r.variant].push(r));
    return g;
  }, [rocks]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    for (let k = 0; k < VARIANTS; k++) {
      const mesh = refs.current[k];
      if (!mesh) continue;
      const group = groups[k];
      for (let i = 0; i < group.length; i++) {
        const r = group[i];
        dummy.position.set(r.pos[0], r.pos[1], r.pos[2]);
        dummy.quaternion.setFromAxisAngle(r.axis, r.phase + time * r.speed);
        dummy.scale.set(r.scale * r.squash[0], r.scale * r.squash[1], r.scale * r.squash[2]);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      {geos.map((g, k) => (
        <instancedMesh
          key={k}
          ref={(el) => (refs.current[k] = el)}
          args={[g, mat, groups[k].length]}
          frustumCulled={false}
        />
      ))}
    </>
  );
}
