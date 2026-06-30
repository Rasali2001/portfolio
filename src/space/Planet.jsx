import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import Atmosphere from "./Atmosphere";

function srgb(t) {
  if (t) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Shared planet body: a slowly rotating textured sphere lit only by the moving
// sun (so it's a dark silhouette with a bright crescent), wrapped in a backlit
// atmosphere shell. Children add clouds / rings.
function Body({ wp, sunPosRef, children, mat, atmoColor, atmoScale = 1.16, atmoIntensity = 2.2, tilt = 0.2 }) {
  const spin = useRef();
  const root = useRef();
  const center = useMemo(() => new THREE.Vector3(...wp.pos), [wp.pos]);
  useFrame((state, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 0.03;
    // hide far scenes so only the active hero fills the frame (no lineup)
    if (root.current) root.current.visible = state.camera.position.distanceTo(center) < 150;
  });
  return (
    <group ref={root} position={wp.pos} rotation={[tilt, 0, tilt * 0.6]}>
      <mesh ref={spin}>
        <sphereGeometry args={[wp.size, 96, 96]} />
        {mat}
      </mesh>
      {children}
      <Atmosphere
        radius={wp.size}
        color={atmoColor}
        sunPosRef={sunPosRef}
        planetPos={wp.pos}
        scale={atmoScale}
        intensity={atmoIntensity}
      />
    </group>
  );
}

function EarthPlanet({ wp, sunPosRef }) {
  const t = useTexture({
    map: "/textures/earth_map.jpg",
    bumpMap: "/textures/earth_bump.jpg",
    roughnessMap: "/textures/earth_spec.jpg",
  });
  srgb(t.map);
  const clouds = useTexture("/textures/earth_clouds.jpg");
  srgb(clouds);
  const cloudRef = useRef();
  useFrame((_, dt) => {
    if (cloudRef.current) cloudRef.current.rotation.y += dt * 0.045;
  });
  return (
    <Body
      wp={wp}
      sunPosRef={sunPosRef}
      atmoColor="#cce6ff"
      atmoIntensity={6.5}
      atmoScale={1.2}
      mat={<meshStandardMaterial map={t.map} bumpMap={t.bumpMap} bumpScale={0.25} roughnessMap={t.roughnessMap} roughness={0.85} metalness={0.0} />}
    >
      <mesh ref={cloudRef} scale={1.012}>
        <sphereGeometry args={[wp.size, 64, 64]} />
        <meshStandardMaterial map={clouds} alphaMap={clouds} transparent opacity={0.85} depthWrite={false} roughness={1} />
      </mesh>
    </Body>
  );
}

function JupiterPlanet({ wp, sunPosRef }) {
  const map = srgb(useTexture("/textures/jupiter_map.jpg"));
  return (
    <Body
      wp={wp}
      sunPosRef={sunPosRef}
      atmoColor="#ffcaa0"
      atmoScale={1.12}
      atmoIntensity={2.2}
      mat={<meshStandardMaterial map={map} roughness={1} metalness={0} />}
    />
  );
}

function SaturnPlanet({ wp, sunPosRef }) {
  const map = srgb(useTexture("/textures/saturn_map.jpg"));
  const ring = srgb(useTexture("/textures/saturn_ring_color.jpg"));

  // Radial UVs so the ring strip maps from inner→outer edge.
  const ringGeo = useMemo(() => {
    const inner = wp.size * 1.25;
    const outer = wp.size * 2.3;
    const g = new THREE.RingGeometry(inner, outer, 160, 1);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const r = v.length();
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    return g;
  }, [wp.size]);

  return (
    <Body
      wp={wp}
      sunPosRef={sunPosRef}
      tilt={0.42}
      atmoColor="#ffe0b0"
      atmoScale={1.1}
      atmoIntensity={1.8}
      mat={<meshStandardMaterial map={map} roughness={1} metalness={0} />}
    >
      <mesh geometry={ringGeo} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial map={ring} alphaMap={ring} transparent side={THREE.DoubleSide} depthWrite={false} opacity={0.95} />
      </mesh>
    </Body>
  );
}

function MoonPlanet({ wp, sunPosRef }) {
  const t = useTexture({ map: "/textures/moon_map.jpg", bumpMap: "/textures/moon_bump.jpg" });
  srgb(t.map);
  return (
    <Body
      wp={wp}
      sunPosRef={sunPosRef}
      atmoColor="#cce6ff"
      atmoScale={1.16}
      atmoIntensity={6.0}
      mat={<meshStandardMaterial map={t.map} bumpMap={t.bumpMap} bumpScale={0.4} roughness={1} metalness={0} />}
    />
  );
}

// Dispatch by type. The sun + asteroid fields are rendered elsewhere.
export default function Planet({ wp, sunPosRef }) {
  switch (wp.type) {
    case "earth":
      return <EarthPlanet wp={wp} sunPosRef={sunPosRef} />;
    case "jupiter":
      return <JupiterPlanet wp={wp} sunPosRef={sunPosRef} />;
    case "saturn":
      return <SaturnPlanet wp={wp} sunPosRef={sunPosRef} />;
    case "nebula":
      return <MoonPlanet wp={wp} sunPosRef={sunPosRef} />;
    default:
      return null;
  }
}
