import * as THREE from "three";

export interface CameraKeyframe {
  t: number;
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

/**
 * Scroll-driven cinematic camera keyframes from t = 0.0 (Opening Study)
 * through the Laptop Screen Portal (t = 0.12 - 0.22), across the Digital World
 * (t = 0.22 - 0.85), and back out of the laptop into the Real World (t = 0.86 - 1.0).
 */
export const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // 1. Opening Scene: Wide cinematic shot behind & slightly right of the girl at the desk
  { t: 0.0, position: [1.55, 1.88, 3.85], target: [-0.05, 1.15, -0.35], fov: 44 },
  { t: 0.06, position: [1.18, 1.72, 3.05], target: [-0.02, 1.12, -0.25], fov: 43 },
  { t: 0.11, position: [0.68, 1.52, 2.05], target: [0.0, 1.04, -0.1], fov: 42 },

  // 2. Laptop Transition: Arc cleanly past her right shoulder & physically zoom into the screen
  { t: 0.15, position: [0.42, 1.28, 1.05], target: [0.0, 0.96, -0.05], fov: 41 },
  { t: 0.178, position: [0.16, 1.06, 0.52], target: [0.0, 0.955, -0.05], fov: 40 },
  { t: 0.20, position: [0.01, 0.985, 0.25], target: [0.0, 0.955, -0.06], fov: 40 },
  { t: 0.216, position: [0.0, 0.965, 0.11], target: [0.0, 0.955, -0.08], fov: 40 },

  // 3. Portal Emerge -> The Study Veranda (About Me)
  { t: 0.235, position: [0.0, 1.5, -18.5], target: [0.0, 1.25, -28.0], fov: 45 },
  { t: 0.285, position: [-0.85, 1.62, -23.5], target: [0.3, 1.22, -30.5], fov: 44 },

  // 4. Skills: The Botanical Greenhouse (gentle S-curve past left and right specimen benches)
  { t: 0.36, position: [0.75, 1.68, -41.0], target: [-0.25, 1.3, -49.5], fov: 45 },
  { t: 0.43, position: [-0.65, 1.64, -45.5], target: [0.25, 1.28, -53.5], fov: 44 },

  // 5a. Project 1: CareerPilot AI Workstation (right-side studio bay, camera on left lane)
  { t: 0.51, position: [-1.05, 1.62, -66.2], target: [1.35, 1.42, -71.0], fov: 44 },

  // 5b. Project 2: DataVex Research Desk (left-side studio bay, camera on right lane)
  { t: 0.585, position: [1.05, 1.62, -85.7], target: [-1.35, 1.42, -90.5], fov: 44 },

  // 5c. Project 3: Vector-Driven DMS Archive Workspace (right-side studio bay, camera on left lane)
  { t: 0.655, position: [-1.05, 1.64, -105.2], target: [1.35, 1.42, -110.0], fov: 44 },

  // 6. Experience: The Garden Walkway (board placed cleanly in front of left pergola pillars)
  { t: 0.735, position: [0.85, 1.66, -121.0], target: [-1.1, 1.56, -127.2], fov: 44 },

  // 7. Achievements & Volunteering: The Garden Courtyard (plaque on right side, camera on left lane)
  { t: 0.81, position: [-0.75, 1.72, -138.2], target: [1.1, 1.52, -146.2], fov: 44 },

  // 8. Return Portal -> Emerge back out of the laptop screen
  { t: 0.865, position: [0.0, 1.45, -153.5], target: [0.0, 1.3, -162.0], fov: 43 },
  { t: 0.895, position: [0.0, 0.98, 0.14], target: [0.0, 0.96, -0.05], fov: 40 },
  { t: 0.935, position: [0.42, 1.24, 1.35], target: [0.0, 0.98, -0.05], fov: 42 },

  // 9. Final Scene: Zoom out to full desk, girl, coffee, plants & sunlit forest
  { t: 1.0, position: [1.85, 2.02, 4.45], target: [0.0, 1.12, -0.25], fov: 45 },
];

// Reusable scratch vectors so sampleCameraState produces zero per-frame GC allocations
const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _p2 = new THREE.Vector3();
const _p3 = new THREE.Vector3();
const _outPos = new THREE.Vector3();
const _outTarget = new THREE.Vector3();

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates smooth camera position, lookAt target, and FOV for any normalized
 * scroll progress in [0, 1], handling the instant spatial jump across the
 * laptop portal cleanly without interpolating through empty void.
 */
export function sampleCameraState(progress: number): {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  inDigitalWorld: boolean;
  portalFlash: number;
  screenGlow: number;
  isOutro: boolean;
} {
  const p = Math.max(0, Math.min(1, progress));

  // Entry portal sits between t = 0.215 and t = 0.235
  // Exit portal sits between t = 0.865 and t = 0.895
  const entryPortalCenter = 0.223;
  const exitPortalCenter = 0.88;

  const inDigitalWorld = p >= entryPortalCenter && p <= exitPortalCenter;
  const isOutro = p >= exitPortalCenter;

  // Screen brightness ramps as camera approaches the laptop (0.12 -> 0.215)
  const entryScreenGlow = smoothstep(0.11, 0.205, p) * (1 - smoothstep(0.22, 0.24, p));
  const outroScreenGlow = p > 0.88 ? 0.85 : 0;
  const screenGlow = Math.max(entryScreenGlow, outroScreenGlow);

  // Brief soft sunlit cream bloom right across the portal threshold
  const entryFlash =
    Math.exp(-Math.pow((p - entryPortalCenter) / 0.014, 2));
  const exitFlash =
    Math.exp(-Math.pow((p - exitPortalCenter) / 0.015, 2));
  const portalFlash = Math.max(entryFlash, exitFlash);

  // Split keyframes into 3 contiguous segments so Catmull-Rom never interpolates across portal jumps
  const segment1 = CAMERA_KEYFRAMES.slice(0, 7); // 0.0 -> 0.216 (Real World Entry)
  const segment2 = CAMERA_KEYFRAMES.slice(7, 17); // 0.235 -> 0.865 (Digital World)
  const segment3 = CAMERA_KEYFRAMES.slice(17); // 0.895 -> 1.0 (Real World Return)

  let activeSeg = segment1;
  if (p >= exitPortalCenter) {
    activeSeg = segment3;
  } else if (p >= entryPortalCenter) {
    activeSeg = segment2;
  }

  // Find bounding keyframes in active segment
  if (p <= activeSeg[0].t) {
    const kf = activeSeg[0];
    _outPos.set(...kf.position);
    _outTarget.set(...kf.target);
    return {
      position: _outPos,
      target: _outTarget,
      fov: kf.fov ?? 44,
      inDigitalWorld,
      portalFlash,
      screenGlow,
      isOutro,
    };
  }
  const last = activeSeg[activeSeg.length - 1];
  if (p >= last.t) {
    _outPos.set(...last.position);
    _outTarget.set(...last.target);
    return {
      position: _outPos,
      target: _outTarget,
      fov: last.fov ?? 44,
      inDigitalWorld,
      portalFlash,
      screenGlow,
      isOutro,
    };
  }

  let idx = 0;
  for (let i = 0; i < activeSeg.length - 1; i++) {
    if (p >= activeSeg[i].t && p <= activeSeg[i + 1].t) {
      idx = i;
      break;
    }
  }

  const k0 = activeSeg[Math.max(0, idx - 1)];
  const k1 = activeSeg[idx];
  const k2 = activeSeg[idx + 1];
  const k3 = activeSeg[Math.min(activeSeg.length - 1, idx + 2)];

  const localT = smoothstep(k1.t, k2.t, p);

  // Centripetal-style Catmull-Rom using reusable scratch vectors (zero allocations)
  _p0.set(...k0.position);
  _p1.set(...k1.position);
  _p2.set(...k2.position);
  _p3.set(...k3.position);
  catmullRomVec3Into(_p0, _p1, _p2, _p3, localT, _outPos);

  _p0.set(...k0.target);
  _p1.set(...k1.target);
  _p2.set(...k2.target);
  _p3.set(...k3.target);
  catmullRomVec3Into(_p0, _p1, _p2, _p3, localT, _outTarget);

  const fov = THREE.MathUtils.lerp(k1.fov ?? 44, k2.fov ?? 44, localT);

  return {
    position: _outPos,
    target: _outTarget,
    fov,
    inDigitalWorld,
    portalFlash,
    screenGlow,
    isOutro,
  };
}

function catmullRomVec3Into(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3,
  t: number,
  out: THREE.Vector3
): void {
  const t2 = t * t;
  const t3 = t2 * t;

  out.x =
    0.5 *
    (2 * p1.x +
      (-p0.x + p2.x) * t +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
  out.y =
    0.5 *
    (2 * p1.y +
      (-p0.y + p2.y) * t +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
  out.z =
    0.5 *
    (2 * p1.z +
      (-p0.z + p2.z) * t +
      (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
      (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3);
}
