# Three.js Learning & Implementation Guide — *A World of Ideas*

Welcome to your complete technical and beginner-friendly guide to how **A World of Ideas — Nature Meets Technology** works under the hood using **Three.js**, **React Three Fiber (R3F)**, **Drei**, **GSAP ScrollTrigger**, and **Next.js**.

---

## 1. Project Architecture Overview

Your portfolio splits cleanly into two cooperating layers:

1. **The 3D World Layer (`src/components/three/`)**: A fixed full-screen WebGL `<Canvas>` rendering the study room, seated figure, forest, greenhouse, project studio bays, and garden courtyard.
2. **The HTML Interface Layer (`src/components/ui/` & `src/components/PortfolioExperience.tsx`)**: An accessible HTML overlay (`NavigationBar`, `StoryChaptersOverlay`, `ProjectDetailModal`, `ConnectModal`, and `Fallback2DView`) that floats above the canvas without forcing Three.js to render long paragraphs as blurry 3D textures.

```
PortfolioExperience.tsx (GSAP ScrollTrigger + discrete StoryStage state)
   ├── PortfolioCanvas.tsx (React.memo, <Canvas>, camera rig, lighting IBL)
   │      ├── RealWorldStudy.tsx (Study desk, girl, laptop, forest, birds)
   │      └── DigitalWorldZones.tsx (Study Veranda -> Greenhouse -> Studios -> Courtyard)
   ├── StoryChaptersOverlay.tsx (Editorial lower-thirds synced to scroll)
   └── Fallback2DView.tsx (Accessible 2D mode for low-power / no-WebGL devices)
```

---

## 2. Core Three.js Concepts Explained Through Your Project

### 2.1 Scene, Camera, and Renderer
- **What is it?** Think of making a movie:
  - **Scene:** The film set containing every prop, wall, tree, and light.
  - **Camera:** The physical lens filming the set. Only what is inside the camera's field of view (`fov`) appears on screen.
  - **Renderer (`WebGLRenderer`):** The projector/GPU engine that turns 3D geometry + lights into 2D pixels on your screen 60 times per second.
- **Where is it used?** In `src/components/three/PortfolioCanvas.tsx`, `<Canvas>` creates the Three.js `Scene` and `WebGLRenderer`, and `<PerspectiveCamera makeDefault ref={cameraRef} fov={44} near={0.04} far={240} />` defines our lens.
- **Why `near={0.04}`?** `near` is the closest distance the camera can see before clipping. Because the camera zooms to `z = 0.11` right in front of the laptop screen (`z = -0.02`), a tiny `near={0.04}` prevents the laptop screen from disappearing when you get close!

---

### 2.2 X, Y, and Z Coordinates
- **What is it?** Three.js uses a right-handed 3D coordinate system (in meters here):
  - **X:** Left (`-`) and Right (`+`)
  - **Y:** Down (`-`) and Up (`+`) — floor is `y = 0`, desk top is `y = 0.75`
  - **Z:** Away from you (`-`) and Toward you (`+`) — the study camera starts at `z = 3.85`, looks toward the laptop at `z = 0.14` and window at `z = -1.65`, and travels deep into the connected estate along `-Z` (`z = -18` to `z = -161.5`).

---

### 2.3 Geometry, Materials, and Meshes
- **What is it?**
  - **Geometry:** The 3D skeleton/shape of an object (vertices and triangles — e.g. `boxGeometry`, `LatheGeometry`, `TubeGeometry`).
  - **Material:** The "skin" describing how light bounces off that shape (color, shininess/roughness, metalness, wood grain).
  - **Mesh:** The combination `<mesh geometry={...} material={...} />` placed at a `[x, y, z]` position in the scene.
- **Simple Example:**
  ```tsx
  <mesh position={[0, 0.73, 0.22]}>
    <boxGeometry args={[2.2, 0.05, 0.94]} />
    <meshStandardMaterial color="#66442C" roughness={0.5} />
  </mesh>
  ```
- **In Your Project:** Instead of simple boxes everywhere, `RealWorldStudy.tsx` builds sculpted organic shapes:
  - `THREE.LatheGeometry` spins a 2D profile curve `360°` to form the contoured sweater torso and the curved ceramic coffee mug.
  - `THREE.TubeGeometry` extrudes a cylinder along a smooth 3D `CatmullRomCurve3` to form curved tree trunks, hair cascades, and bent arms without robotic ball-joint gaps.

---

### 2.4 React Three Fiber (`<Canvas>`), `useFrame`, and `useRef`
- **What is it?** React Three Fiber lets you write Three.js objects as declarative React components (`<mesh>`, `<group>`, `<directionalLight>`).
- **Why `useRef` + `useFrame` instead of `useState`?**
  - React `useState` triggers component re-renders, which is great for UI buttons (`StoryStage`), **terrible** for 60fps 3D animations.
  - `useFrame((state, delta) => { ... })` runs right before every GPU frame (~60 times/sec). Modifying a `useRef` (like `cameraRef.current.position.copy(...)` or `upperBodyRef.current.position.y = ...`) updates Three.js directly with **zero React re-renders**.
- **Rule of `delta`:** `delta` is the seconds elapsed since the last frame (`~0.0167s` at 60Hz, `~0.0083s` at 120Hz). Using `1 - Math.exp(-delta * 8.5)` makes camera damping feel identical on both 60Hz and 120Hz monitors!

---

### 2.5 Drei Helpers Used in Your Project
- **`<PerspectiveCamera>`:** Lets us bind a `ref` directly to the active camera (`makeDefault`).
- **`<RoundedBox>`:** Creates chamfered/beveled furniture edges (walnut tabletop, laptop aluminum shell, study chair cushion, stone benches) so light catches realistic edges instead of razor-sharp 90° OpenGL corners.
- **`<Sky>`:** Physical atmospheric Rayleigh/Mie scattering dome creating warm morning and golden-afternoon horizons.
- **`<Environment>` + `<Lightformer>`:** Generates a procedural HDRI reflection cubemap (`resolution={64}, frames={1}`) so anodized aluminum, window glass, and ceramic mugs reflect light naturally without external HDRI downloads.

---

### 2.6 Textures and PBR Materials (`src/lib/pbrTextures.ts`)
- **What is PBR?** Physically Based Rendering simulates how real materials interact with light using multiple texture maps:
  - **Albedo (`map`):** Base color/grain (e.g. wood streaks, travertine flecks).
  - **Bump (`bumpMap`):** Grayscale height data that fakes micro-surface relief (wood pores, plaster texture, bark ridges) without adding extra triangles.
  - **Roughness (`roughnessMap`):** Controls where a surface is matte (`1.0`, white) vs. glossy (`0.0`, black).
  - **Alpha Cutout (`alphaTest={0.42}`):** Draws crisp multi-leaf botanical foliage clusters on flat `<planeGeometry>` cards (`createFoliageLeafTexture`), making dense trees cheap for the GPU.

---

### 2.7 Lighting and Shadows
- **`ambientLight` (`0.36`):** Soft base fill so shadows aren't pitch black.
- **`hemisphereLight`:** Sky color from above (`#F5E5C8`) + ground bounce from below (`#2B3D2C`).
- **`directionalLight` (`castShadow`):** Simulates the distant sun with parallel rays casting crisp window-mullion shadows across the walnut desk and woven rug (`1024×1024` shadow map).
- **`pointLight`:** Local warm pools (desk lamp, laptop screen illumination, greenhouse board lamps).

---

### 2.8 Camera Movement, `lookAt`, and Catmull-Rom Splines (`src/lib/cameraPath.ts`)
- **How `lookAt` works:** A camera has both a `position` (where the cameraman stands) and a `target` (what the lens points at). Calling `cam.lookAt(target)` every frame rotates the camera smoothly toward `target`.
- **What is a Catmull-Rom Spline?** Given 4 keyframes (`k0, k1, k2, k3`), a Catmull-Rom curve calculates a smooth curved path passing directly through `k1` and `k2` without sharp corners.
- **Why 3 Separate Segments?**
  - Segment 1 (`0.0 → 0.216`): Study room → arcs around the right shoulder → zooms into the laptop screen until it fills the viewport.
  - Segment 2 (`0.235 → 0.865`): Travels through the connected estate (Study Veranda → Greenhouse → Creative Workspace Wing → Garden Walkway → Garden Courtyard).
  - Segment 3 (`0.895 → 1.0`): Emerges back out of the laptop screen (`"Thanks for visiting my world."`) and pulls back to frame the entire desk and forest.
  - Splitting into 3 segments ensures the spline never interpolates across the instant portal cut (`0.223` and `0.88`).

---

### 2.9 GSAP ScrollTrigger & Interpolation (`src/components/PortfolioExperience.tsx`)
- A tall invisible runway (`<div className="h-[900vh]" />`) gives the browser a natural scrollbar.
- `ScrollTrigger.create({ scrub: true, onUpdate: (self) => ... })` maps scroll position (`0.0` at top to `1.0` at bottom) into `scrollProgressRef.current`.
- Inside `useFrame`, `THREE.MathUtils.lerp(smoothedProgress.current, targetProgress, damp)` smoothly accelerates and decelerates the camera toward `scrollProgressRef.current`.

---

## 3. Audit & Concrete Performance/Quality Improvements Applied

During our engineering audit of the codebase, we identified and fixed four real bottlenecks:

### Improvement 1: Eliminating 20×/sec GPU Texture Re-Uploads (`src/lib/laptopScreenTexture.ts`)
- **What was wrong?** `draw(time, glow, isOutro)` used `Math.floor(time * 20)` in its cache key, forcing the `1280×800` HTML5 canvas to repaint and re-upload a 4 MB texture + mipmaps to the GPU **20 times every second** even when idle.
- **Before:**
  ```ts
  const bucket = Math.floor(time * 20);
  const key = `${isOutro ? "outro" : "intro"}_${Math.round(glow * 18)}_${bucket}`;
  ```
- **After:**
  ```ts
  const glowStep = Math.round(glow * 12);
  const key = `${isOutro ? "outro" : "entry"}_${glowStep}`;
  if (key === lastDrawKey) return;
  ```
- **Result:** Redraws occur only when `isOutro` or quantized screen brightness actually changes (~0 uploads/sec while idle).

### Improvement 2: Zero Per-Frame Vector3 Garbage Collection (`src/lib/cameraPath.ts`)
- **What was wrong?** `sampleCameraState` allocated 10 `new THREE.Vector3()` instances inside `useFrame` every frame (~600 temporary objects/sec at 60fps).
- **After:** Pre-allocated module-level scratch vectors (`_p0`, `_p1`, `_p2`, `_p3`, `_outPos`, `_outTarget`) written in-place via `catmullRomVec3Into(...)`.

### Improvement 3: Instanced Forest Trees (`RealWorldStudy.tsx`, `DigitalWorldZones.tsx`)
- **What is `InstancedMesh`?** Instead of sending 22 separate tree trunks and 66 separate canopy planes to the GPU one by one, `<instancedMesh>` sends the geometry and material **once** with an array of position/rotation/scale matrices.
- **What changed:**
  - `RealWorldStudy.tsx` now animates `8` swaying hero foreground trees and renders `22` background trees (`22` trunks + `66` canopies) in just **2 instanced draw calls**.
  - `DigitalWorldZones.tsx` renders `8` swaying foreground trees and `30` estate trees (`30` trunks + `90` canopies) in **2 instanced draw calls**.

### Improvement 4: Natural Character Typing & Idle Scheduling (`RealWorldStudy.tsx`, `PortfolioCanvas.tsx`)
- **Character hands & typing:** Added tapered finger segments below the palms (`leftWristRef`, `rightWristRef`) and modulated typing with a calm burst envelope (`Math.max(0, Math.sin(t * 0.65))`) so she types in natural bursts with reading pauses rather than robotic continuous oscillation.
- **Idle background pre-warm:** `PortfolioCanvas.tsx` uses `requestIdleCallback` (with fallback timeout) to mount `DigitalWorldZones` after Frame 1 of the Opening Study paints cleanly.

---

## 4. File Responsibility Reference

| File | Responsibility |
| --- | --- |
| `src/data/portfolio.ts` | Single source of truth for all profile, education, skills, projects, SOSC experience, achievements, volunteering, and contact data. |
| `src/lib/cameraPath.ts` | Three-segment Catmull-Rom camera spline with zero per-frame allocations. |
| `src/lib/pbrTextures.ts` | Cached procedural Albedo, Bump, Roughness, and alpha-cutout foliage maps (`getSharedWorldTextures`). |
| `src/lib/laptopScreenTexture.ts` | Event-driven `1280×800` live laptop UI & closing screen texture controller. |
| `src/lib/projectScreensTexture.ts` | Crisp monitor textures for CareerPilot AI, DataVex, Vector-Driven DMS, and Greenhouse skill boards. |
| `src/components/three/PortfolioCanvas.tsx` | Memoized `<Canvas>`, `<StaticEnvironmentRig>`, damped camera controller, and visibility switching. |
| `src/components/three/RealWorldStudy.tsx` | Opening/closing room, desk, laptop, coffee mug, bookshelf, sculpted character rig, hero + instanced forest, birds. |
| `src/components/three/DigitalWorldZones.tsx` | Connected estate: Study Veranda, Greenhouse, Creative Studio Wing, Garden Walkway, Courtyard, and Breezeway. |
| `src/components/PortfolioExperience.tsx` | GSAP `ScrollTrigger` binding, hardware-tier & reduced-motion detection, `2D` fallback, and modals. |
| `src/components/ui/*` | Understated `NavigationBar`, `StoryChaptersOverlay`, `InteractiveSkillCard`, `ProjectDetailModal`, `ConnectModal`, `Fallback2DView`, `LoadingScreen`. |
