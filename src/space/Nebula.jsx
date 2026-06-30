import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeNebulaTexture } from "./textures";

// Volumetric nebulas: each is a dense cluster of soft, camera-facing cloud puffs
// of layered hues at varied depths, so overlap reads as a glowing 3D gas cloud.
// Additive + Bloom makes them luminous; they drift slowly. Placed to frame the
// gas-giant and contact scenes (deep colour against the black like the video).
// Positioned to frame the scenes (see waypoints.js). Deep colour against black.
const CLOUDS = [
  { pos: [-70, 20, -90], colors: ["#3a1d8a", "#2f6bff", "#7b3df0"], size: 130, puffs: 30 }, // intro
  { pos: [30, -6, -220], colors: ["#1d2a6e", "#2f6bff", "#16b8a6"], size: 110, puffs: 26 }, // about
  { pos: [-34, 12, -500], colors: ["#3b1d8a", "#7b3df0", "#1f4fff", "#ff2d95"], size: 150, puffs: 38 }, // skills
  { pos: [60, 30, -640], colors: ["#0d4a8a", "#16b8a6"], size: 120, puffs: 26 }, // between
  { pos: [34, -14, -780], colors: ["#0d4a8a", "#16b8a6", "#1f6bff"], size: 130, puffs: 32 }, // projects
  { pos: [-28, 4, -1050], colors: ["#2a1d6e", "#6b3df0", "#2f6bff"], size: 130, puffs: 32 }, // experience
  { pos: [-90, -30, -1180], colors: ["#1d2a6e", "#3a7bff"], size: 140, puffs: 28 }, // deep
  // contact — compact "dead star" clouds hugging the star, leaving dark space
  // around so the scene reads as space, not a milky wash.
  { pos: [24, 14, -1332], colors: ["#1f3a9e", "#2f6bff", "#5fa8ff", "#16b8a6"], size: 95, puffs: 26, op: 1.15 },
  { pos: [8, -6, -1312], colors: ["#16276e", "#3a7bff", "#7fd0ff"], size: 78, puffs: 18, op: 1.05 },
];

function Cloud({ pos, colors, size, puffs, tex, op = 1 }) {
  const ref = useRef();
  const sprites = useMemo(() => {
    let s = pos[0] * 13 + 7;
    const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    return Array.from({ length: puffs }, () => ({
      p: [(rnd() - 0.5) * size, (rnd() - 0.5) * size * 0.7, (rnd() - 0.5) * size * 0.8],
      s: size * (0.35 + rnd() * 0.85),
      o: (0.06 + rnd() * 0.12) * op,
      rot: rnd() * Math.PI,
      c: colors[(rnd() * colors.length) | 0],
    }));
  }, [pos, colors, size, puffs, op]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.008;
  });

  return (
    <group ref={ref} position={pos}>
      {sprites.map((sp, i) => (
        <sprite key={i} position={sp.p} scale={[sp.s, sp.s, 1]}>
          <spriteMaterial map={tex} color={sp.c} transparent opacity={sp.o} blending={THREE.AdditiveBlending} depthWrite={false} rotation={sp.rot} />
        </sprite>
      ))}
    </group>
  );
}

export default function Nebula() {
  const tex = useMemo(() => makeNebulaTexture(21), []);
  return (
    <>
      {CLOUDS.map((c, i) => (
        <Cloud key={i} {...c} tex={tex} />
      ))}
    </>
  );
}
