import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WAYPOINTS, sunTargetFor } from "./waypoints";

// Invisible key light. The sun is gone entirely (user's request), but planets
// still need a directional source for their lit limb / crescent rim. This is a
// point light with no visible mesh that glides to sit behind the active hero,
// and publishes its position via `posRef` so the atmosphere shaders know which
// way the light comes from.
export default function KeyLight({ posRef, targetIndex }) {
  const light = useRef();
  const target = useRef(new THREE.Vector3(...sunTargetFor(targetIndex)));
  const idx = useRef(targetIndex);
  idx.current = targetIndex;

  useEffect(() => {
    posRef.current.set(...sunTargetFor(idx.current));
  }, [posRef]);

  useFrame((_, dt) => {
    target.current.set(...sunTargetFor(idx.current));
    const a = 1 - Math.pow(0.002, Math.min(dt, 0.05));
    posRef.current.lerp(target.current, a);
    if (light.current) {
      light.current.position.copy(posRef.current);
      light.current.color.set(WAYPOINTS[idx.current]?.sunColor || "#cfe0ff");
    }
  });

  return <pointLight ref={light} intensity={8.5} distance={0} decay={0.3} color="#cfe0ff" />;
}
