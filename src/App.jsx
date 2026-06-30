import { useEffect, useRef, useState } from "react";
import Scene from "./space/Scene";
import Overlay from "./ui/Overlay";
import Splash from "./ui/Splash";
import { WAYPOINTS } from "./space/waypoints";

// The whole site is a single space flight. `active` is the waypoint the camera
// is flying to; the 3D Scene reads it to steer, the Overlay reads it to show
// the matching section + highlight nav. The active waypoint is mirrored to the
// URL hash (e.g. #projects) so links are shareable and back/forward work.
const indexFromHash = () => {
  const id = window.location.hash.replace("#", "");
  const i = WAYPOINTS.findIndex((w) => w.id === id);
  return i >= 0 ? i : 0;
};

export default function App() {
  const [active, setActive] = useState(indexFromHash);
  // Free-look offsets (yaw/pitch) driven by drag/swipe/wheel — lets the user
  // wander around the current scene without changing slide. Shared between the
  // Overlay (writes from pointer input) and the Scene's CameraRig (applies it).
  const freeLook = useRef({ yaw: 0, pitch: 0 });
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const onHash = () => setActive(indexFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const id = WAYPOINTS[active].id;
    if (window.location.hash.replace("#", "") !== id) {
      window.history.replaceState(null, "", `#${id}`);
    }
  }, [active]);

  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", background: "#03030a" }}>
      <Scene targetIndex={active} freeLook={freeLook} />
      <Overlay active={active} setActive={setActive} freeLook={freeLook} />
      {booting && <Splash onDone={() => setBooting(false)} />}
    </div>
  );
}
