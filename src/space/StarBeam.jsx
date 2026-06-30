import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeStarTexture, makeNebulaTexture } from "./textures";

// The asteroid field's heart: a bright white-blue star with a thin vertical
// shaft + cross flare, sunk in a glowing blue atmospheric haze that fills the
// frame (the reference frames are bathed in blue, not black). A cold point light
// rims the surrounding rocks. Pure additive; Bloom does the rest.
const starTex = makeStarTexture();
const hazeA = makeNebulaTexture(33);
const hazeB = makeNebulaTexture(57);

export default function StarBeam({ position = [0, 0, 0] }) {
  const flicker = useRef();
  useFrame((state) => {
    if (flicker.current) {
      const t = state.clock.elapsedTime;
      flicker.current.material.opacity = 0.85 + Math.sin(t * 3.0) * 0.12;
    }
  });

  return (
    <group position={position}>
      {/* broad, DEEP blue atmosphere filling the view — layered for volume */}
      <sprite scale={[460, 380, 1]}>
        <spriteMaterial map={hazeA} color="#123a9e" transparent opacity={0.24} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite scale={[300, 300, 1]} position={[-20, 10, 14]}>
        <spriteMaterial map={hazeB} color="#1f56cc" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite scale={[210, 230, 1]} position={[24, -16, 20]}>
        <spriteMaterial map={hazeA} color="#1747aa" transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      {/* modest glow pooled around the star (don't blow out the centre) */}
      <sprite scale={[88, 88, 1]}>
        <spriteMaterial map={starTex} color="#6fa0ff" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>

      {/* vertical light shaft (biased downward) + horizontal cross flare */}
      <sprite scale={[5, 160, 1]} position={[0, -50, 0]}>
        <spriteMaterial map={starTex} color="#eaf3ff" transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite scale={[80, 3, 1]}>
        <spriteMaterial map={starTex} color="#dfeeff" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>

      {/* tight hot core */}
      <sprite scale={[26, 26, 1]}>
        <spriteMaterial map={starTex} color="#bcd6ff" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite ref={flicker} scale={[10, 10, 1]}>
        <spriteMaterial map={starTex} color="#ffffff" transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>

      {/* cold key light for the surrounding rocks */}
      <pointLight color="#bcd6ff" intensity={6} distance={320} decay={1.0} />
    </group>
  );
}
