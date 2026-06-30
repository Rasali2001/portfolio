// ─── The cinematic flight path ───
// Each waypoint is a dramatic "hero" moment, not a planet in a tidy line. The
// camera drifts continuously between them. The signature look is BACKLIGHT: the
// sun sits behind each hero body (derived from `cam`), so the body shows a
// brilliant crescent rim + god rays streaming around the limb — like the video.
// Scenes are spaced far apart and distance-culled so only the active hero is in
// frame (no "solar-system lineup"); camera distance ≈ 5–6× radius frames the
// whole body with black space around it.

export const WAYPOINTS = [
  {
    id: "home",
    label: "home",
    type: "galaxy", // intro hero is an edge-on glowing galaxy (no sun)
    size: 9,
    pos: [2, -6, -26],
    cam: [10, 14, 150],
    look: [-6, 2, 0], // frame the diagonal galaxy streak behind the title
    sunColor: "#cfe0ff",
  },
  {
    id: "about",
    label: "about",
    type: "earth",
    size: 11,
    pos: [30, -6, -220],
    cam: [-26, 9, 52], // ~5.5× radius → whole earth in frame
    look: [-7, 1, 0],
    lightDist: 120,
    sunOff: [24, 14, 0], // sun to the side → fat bright blue crescent (image 005114)
    sunColor: "#bfe0ff",
  },
  {
    id: "skills",
    label: "skills",
    type: "jupiter",
    size: 17,
    pos: [-34, 12, -500],
    cam: [38, -7, 74],
    look: [12, -2, 0],
    lightDist: 150,
    sunOff: [-46, 24, 0], // strong side-light → full banded disc (image 4)
    sunColor: "#dce9ff",
  },
  {
    id: "projects",
    label: "projects",
    type: "saturn",
    size: 11,
    pos: [34, -14, -780],
    cam: [-34, 18, 66],
    look: [-9, 3, 0],
    lightDist: 140,
    sunOff: [40, 18, 8], // side-light so body + rings read (image 5)
    sunColor: "#eaf0ff",
  },
  {
    id: "experience",
    label: "experience",
    type: "asteroids",
    size: 6,
    pos: [-28, 4, -1050],
    cam: [16, 3, 42],
    look: [-16, 2, 0], // aim left of the star → star + beam sit on the right
    lightDist: 64,
    sunOff: [-6, 3, 0],
    sunColor: "#cfe6ff",
  },
  {
    id: "contact",
    label: "contact",
    type: "deadstar", // a magical bright star in nebula clouds (no planet)
    size: 9,
    pos: [20, 12, -1320],
    cam: [-20, -6, 50],
    look: [-14, 0, 0], // aim left of the star → star sits on the right, off the panel
    lightDist: 130,
    sunOff: [28, -16, 8],
    sunColor: "#cfe0ff",
  },
];

// World position of the sun for a given waypoint: placed behind the hero body
// (opposite the camera) so it backlights it. The intro star is its own sun.
export function sunTargetFor(i) {
  const wp = WAYPOINTS[i] || WAYPOINTS[0];
  if (wp.type === "sun" || wp.type === "galaxy") return [...wp.pos];
  const [cx, cy, cz] = wp.cam;
  const len = Math.hypot(cx, cy, cz) || 1;
  const d = wp.lightDist ?? 150;
  const off = wp.sunOff ?? [0, 0, 0];
  return [
    wp.pos[0] - (cx / len) * d + off[0],
    wp.pos[1] - (cy / len) * d + off[1],
    wp.pos[2] - (cz / len) * d + off[2],
  ];
}
