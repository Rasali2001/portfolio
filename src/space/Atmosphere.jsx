import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Backlit atmospheric scattering. A back-side shell slightly larger than the
// planet. The glow is concentrated where the silhouette limb (Fresnel) meets
// the sun-facing side → the brilliant crescent rim from the reference video,
// fading to a hot white core and a coloured halo. Additive + Bloom.
const VERT = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunDir;   // world-space planet → sun
  uniform float uPower;
  uniform float uIntensity;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vec3 N = normalize(vNormalW);
    float rim = 1.0 - abs(dot(normalize(vViewDir), N));
    float sunFace = dot(N, normalize(uSunDir));          // -1 dark .. 1 lit
    float band = smoothstep(-0.25, 0.85, sunFace);        // only the lit limb
    float crescent = pow(clamp(rim, 0.0, 1.0), uPower) * band;
    // hot white where the crescent is most intense, coloured halo elsewhere
    vec3 col = mix(uColor, vec3(1.0), pow(crescent, 1.5));
    float a = crescent * uIntensity;
    gl_FragColor = vec4(col * a, clamp(crescent, 0.0, 1.0));
  }
`;

export default function Atmosphere({ radius, color, sunPosRef, planetPos, scale = 1.16, power = 2.4, intensity = 2.2 }) {
  const matRef = useRef();
  const sunDir = useRef(new THREE.Vector3(0, 0, 1));
  const planet = useRef(new THREE.Vector3(...(planetPos || [0, 0, 0])));

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uSunDir: { value: new THREE.Vector3(0, 0, 1) },
          uPower: { value: power },
          uIntensity: { value: intensity },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [color, power, intensity]
  );

  useFrame(() => {
    if (sunPosRef?.current) {
      sunDir.current.copy(sunPosRef.current).sub(planet.current).normalize();
      material.uniforms.uSunDir.value.copy(sunDir.current);
    }
  });

  return (
    <mesh scale={scale} material={material} ref={matRef}>
      <sphereGeometry args={[radius, 48, 48]} />
    </mesh>
  );
}
