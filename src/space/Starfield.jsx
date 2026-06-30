import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeStarTexture } from "./textures";

// Realistic starfield: soft round points (not GL squares) with varied size,
// colour (white / blue / warm) and a gentle per-star twinkle. Two custom-shader
// layers give depth — a dense faint field plus sparser bright stars — spread
// through the whole travel volume so every scene has a sky.
const VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float tw = 0.7 + 0.3 * sin(uTime * 1.6 + aPhase); // twinkle
    gl_PointSize = aSize * tw * uPixelRatio * (300.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uTex;
  varying vec3 vColor;
  void main() {
    vec4 t = texture2D(uTex, gl_PointCoord);
    if (t.a < 0.02) discard;
    gl_FragColor = vec4(vColor, t.a);
  }
`;

const TINTS = [
  [1.0, 1.0, 1.0],
  [0.78, 0.86, 1.0], // blue
  [1.0, 0.9, 0.78], // warm
  [0.85, 0.95, 1.0],
];

function useStarLayer({ count, sizeMin, sizeMax, spreadXY, zFrom, zTo }) {
  const tex = useMemo(makeStarTexture, []);
  const { geom, mat } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spreadXY;
      pos[i * 3 + 1] = (Math.random() - 0.5) * spreadXY * 0.7;
      pos[i * 3 + 2] = zFrom + Math.random() * (zTo - zFrom);
      const t = TINTS[(Math.random() * TINTS.length) | 0];
      const b = 0.7 + Math.random() * 0.3;
      col[i * 3] = t[0] * b;
      col[i * 3 + 1] = t[1] * b;
      col[i * 3 + 2] = t[2] * b;
      size[i] = sizeMin + Math.random() * (sizeMax - sizeMin);
      phase[i] = Math.random() * Math.PI * 2;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geom.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geom.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geom.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTex: { value: tex },
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(typeof window !== "undefined" ? window.devicePixelRatio : 1, 2) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });
    return { geom, mat };
  }, [count, sizeMin, sizeMax, spreadXY, zFrom, zTo, tex]);

  return { geom, mat };
}

export default function Starfield() {
  const faint = useStarLayer({ count: 4200, sizeMin: 0.6, sizeMax: 1.6, spreadXY: 700, zFrom: 120, zTo: -1600 });
  const bright = useStarLayer({ count: 700, sizeMin: 1.8, sizeMax: 3.6, spreadXY: 700, zFrom: 120, zTo: -1600 });
  const refs = useRef([faint.mat, bright.mat]);
  refs.current = [faint.mat, bright.mat];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    faint.mat.uniforms.uTime.value = t;
    bright.mat.uniforms.uTime.value = t;
  });

  return (
    <>
      <points geometry={faint.geom} material={faint.mat} frustumCulled={false} />
      <points geometry={bright.geom} material={bright.mat} frustumCulled={false} />
    </>
  );
}
