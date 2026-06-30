import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeStarTexture } from "./textures";

// A magical "dead star" for the contact scene: a brilliant blue-white point with
// a tall vertical light pillar and a multi-point diffraction sparkle, breathing
// slowly. Sits inside the contact nebula clouds (see Nebula). Pure additive glow
// + Bloom — references 005301 / 005309.
const tex = makeStarTexture();

function Ray({ length, width, rotation = 0, color, opacity }) {
  return (
    <sprite scale={[width, length, 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={opacity} rotation={rotation} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );
}

export default function DeadStar({ position = [0, 0, 0] }) {
  const core = useRef();
  const halo = useRef();
  useFrame((state) => {
    const p = 0.8 + Math.sin(state.clock.elapsedTime * 1.4) * 0.12;
    if (core.current) core.current.material.opacity = p;
    if (halo.current) halo.current.material.opacity = 0.18 + (p - 0.8) * 0.4;
  });

  return (
    <group position={position}>
      {/* soft cool glow pooled around the star (small, so clouds + dark show) */}
      <sprite ref={halo} scale={[46, 46, 1]}>
        <spriteMaterial map={tex} color="#6aa2ff" transparent opacity={0.13} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>

      {/* diffraction spikes: tall vertical pillar, horizontal, two diagonals */}
      <Ray length={200} width={3.5} color="#eaf3ff" opacity={0.4} />
      <Ray length={90} width={2.5} rotation={Math.PI / 2} color="#dfeeff" opacity={0.3} />
      <Ray length={120} width={2} rotation={Math.PI / 4} color="#bcd6ff" opacity={0.22} />
      <Ray length={120} width={2} rotation={-Math.PI / 4} color="#bcd6ff" opacity={0.22} />

      {/* bright core */}
      <sprite scale={[16, 16, 1]}>
        <spriteMaterial map={tex} color="#aeccff" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite ref={core} scale={[8, 8, 1]}>
        <spriteMaterial map={tex} color="#ffffff" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>

      <pointLight color="#bcd6ff" intensity={4} distance={300} decay={1.0} />
    </group>
  );
}
