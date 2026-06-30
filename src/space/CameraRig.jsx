import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { WAYPOINTS } from "./waypoints";

// Autopilot with constant cinematic drift. The camera eases toward the active
// waypoint's parked pose, but a slow perpetual sway is layered on top so it is
// NEVER perfectly still — the gentle, always-moving feel of the reference video.
export default function CameraRig({ targetIndex, freeLook }) {
  const { camera } = useThree();
  const idx = useRef(targetIndex);
  idx.current = targetIndex;

  const look = useRef(new THREE.Vector3(0, 0, 0));
  const base = useRef(new THREE.Vector3(0, 3, 95));
  const tmpPos = useRef(new THREE.Vector3());
  const tmpLook = useRef(new THREE.Vector3());
  const appliedYaw = useRef(0);
  const appliedPitch = useRef(0);

  // Snap straight to the initial scene on mount, so deep-links (#projects …)
  // start already parked there instead of flying the whole way from home.
  useEffect(() => {
    const wp = WAYPOINTS[idx.current];
    base.current.set(wp.pos[0] + wp.cam[0], wp.pos[1] + wp.cam[1], wp.pos[2] + wp.cam[2]);
    camera.position.copy(base.current);
    look.current.set(wp.pos[0] + wp.look[0], wp.pos[1] + wp.look[1], wp.pos[2] + wp.look[2]);
    camera.lookAt(look.current);
  }, [camera]);

  useFrame((state, dt) => {
    const wp = WAYPOINTS[idx.current];
    const a = 1 - Math.pow(0.0018, Math.min(dt, 0.05));
    const t = state.clock.elapsedTime;

    // ease the smoothed "base" toward the parked pose
    tmpPos.current.set(wp.pos[0] + wp.cam[0], wp.pos[1] + wp.cam[1], wp.pos[2] + wp.cam[2]);
    base.current.lerp(tmpPos.current, a);

    // perpetual drift: slow sway + a tiny forward creep, so it never sits still
    camera.position.set(
      base.current.x + Math.sin(t * 0.18) * 2.2,
      base.current.y + Math.cos(t * 0.15) * 1.6,
      base.current.z + Math.sin(t * 0.11) * 1.4
    );

    tmpLook.current.set(wp.pos[0] + wp.look[0], wp.pos[1] + wp.look[1], wp.pos[2] + wp.look[2]);
    look.current.lerp(tmpLook.current, a);
    camera.lookAt(look.current);

    // free-look: drag/swipe/wheel lets the user glance around the current scene
    // without changing slide. Ease toward the target, which gently decays back
    // to centre so the scene re-frames itself when you let go.
    const fl = freeLook?.current;
    if (fl) {
      appliedYaw.current += (fl.yaw - appliedYaw.current) * (1 - Math.pow(0.02, Math.min(dt, 0.05)));
      appliedPitch.current += (fl.pitch - appliedPitch.current) * (1 - Math.pow(0.02, Math.min(dt, 0.05)));
      camera.rotateY(appliedYaw.current);
      camera.rotateX(appliedPitch.current);
      const decay = Math.pow(0.45, dt); // ~ returns to centre over a couple seconds
      fl.yaw *= decay;
      fl.pitch *= decay;
    }
  });

  return null;
}
