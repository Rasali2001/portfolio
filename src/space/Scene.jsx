import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

import { WAYPOINTS } from "./waypoints";
import Planet from "./Planet";
import Starfield from "./Starfield";
import Nebula from "./Nebula";
import Galaxy from "./Galaxy";
import AsteroidField from "./AsteroidField";
import StarBeam from "./StarBeam";
import DeadStar from "./DeadStar";
import CameraRig from "./CameraRig";
import KeyLight from "./KeyLight";

const ASTEROID_POS = WAYPOINTS.find((w) => w.type === "asteroids")?.pos || [-28, 4, -1050];
const CONTACT_POS = WAYPOINTS.find((w) => w.id === "contact")?.pos || [20, 12, -1320];

export default function Scene({ targetIndex, freeLook }) {
  const sunPos = useMemo(() => ({ current: new THREE.Vector3(0, 0, 0) }), []);

  return (
    <Canvas
      camera={{ fov: 58, near: 0.1, far: 4000, position: [0, 3, 95] }}
      gl={{ antialias: false, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
      dpr={[1, 2]}
      style={{ position: "fixed", inset: 0, zIndex: 0 }}
    >
      <color attach="background" args={["#01010a"]} />
      <fog attach="fog" args={["#01010a", 110, 360]} />

      <ambientLight intensity={0.13} />

      <Starfield />

      {/* cosmic wonders — edge-on glowing galaxies (intro hero + distant ones).
          The intro galaxy is pushed far to the lower-right, off the RASALI title. */}
      <Galaxy position={[78, -34, -34]} rotation={[0.4, 0.15, 0.62]} radius={74} count={18000} />
      <Galaxy position={[150, 64, -560]} rotation={[0.32, -0.4, 0.5]} radius={62} count={9000} />
      <Galaxy position={[-170, -54, -1180]} rotation={[0.5, 0.2, -0.42]} radius={72} count={10000} inside="#eaf2ff" mid="#5d8cff" outside="#142a72" />

      <Nebula />
      <AsteroidField />
      <StarBeam position={ASTEROID_POS} />
      <DeadStar position={CONTACT_POS} />

      <Suspense fallback={null}>
        <KeyLight posRef={sunPos} targetIndex={targetIndex} />
        {WAYPOINTS.map((wp) => (
          <Planet key={wp.id} wp={wp} sunPosRef={sunPos} />
        ))}
      </Suspense>

      <CameraRig targetIndex={targetIndex} freeLook={freeLook} />

      <EffectComposer multisampling={0}>
        <Bloom intensity={1.25} luminanceThreshold={0.16} luminanceSmoothing={0.9} mipmapBlur radius={0.8} />
        <Vignette eskil={false} offset={0.2} darkness={0.95} />
      </EffectComposer>
    </Canvas>
  );
}
