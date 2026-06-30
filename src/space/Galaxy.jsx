import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeStarTexture } from "./textures";

// A hyperreal glowing spiral galaxy made of additive star particles: warm dense
// core fading to cool blue arms, with a flattened disc + central bulge. Slowly
// rotates. With Bloom it reads like a luminous Milky Way. Used as the intro hero
// and as distant background wonders.
export default function Galaxy({
  position = [0, 0, 0],
  rotation = [0.4, 0.15, 0.6], // near edge-on + diagonal roll (NOT top-down/flower)
  scale = 1,
  count = 16000,
  radius = 90,
  branches = 5,
  spin = 1.0,
  inside = "#f0f6ff", // bright white-blue core
  mid = "#6f9bff",
  outside = "#16265f", // deep blue arms
}) {
  const tex = useMemo(makeStarTexture, []);
  const group = useRef();

  const { geom, mat } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cIn = new THREE.Color(inside);
    const cMid = new THREE.Color(mid);
    const cOut = new THREE.Color(outside);
    const randomness = 0.32;
    const pow = 2.6;
    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), pow) * radius;
      const branch = ((i % branches) / branches) * Math.PI * 2;
      const spinA = r * spin * 0.02;
      // thinner disc toward the edge, fatter bulge in the core
      const thick = (0.18 + 0.5 * Math.pow(1 - r / radius, 2)) * radius * 0.25;
      const rx = (Math.random() - 0.5) * randomness * r;
      const ry = (Math.random() - 0.5) * thick;
      const rz = (Math.random() - 0.5) * randomness * r;
      const a = branch + spinA;
      pos[i * 3] = Math.cos(a) * r + rx;
      pos[i * 3 + 1] = ry;
      pos[i * 3 + 2] = Math.sin(a) * r + rz;

      const t = r / radius;
      const c = cIn.clone();
      if (t < 0.5) c.lerp(cMid, t * 2);
      else c.copy(cMid).lerp(cOut, (t - 0.5) * 2);
      const b = 0.6 + Math.random() * 0.5;
      col[i * 3] = c.r * b;
      col[i * 3 + 1] = c.g * b;
      col[i * 3 + 2] = c.b * b;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geom.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: radius * 0.012,
      map: tex,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    return { geom, mat };
  }, [count, radius, branches, spin, inside, outside, mid, tex]);

  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.02;
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={group}>
        <points geometry={geom} material={mat} frustumCulled={false} />
        {/* bright white-blue nucleus */}
        <sprite scale={[radius * 0.42, radius * 0.42, 1]}>
          <spriteMaterial map={tex} color={inside} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
        {/* soft blue halo around the whole galaxy */}
        <sprite scale={[radius * 1.6, radius * 1.6, 1]}>
          <spriteMaterial map={tex} color={mid} transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
      </group>
    </group>
  );
}
