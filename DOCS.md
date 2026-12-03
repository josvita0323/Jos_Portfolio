# A World of Ideas — Architecture & Art Direction Documentation

**Portfolio:** Josvita Theresa Concessao  
**Visual Direction:** Stylised Open-World Game Cinematic (*Nature Meets Technology — A World of Ideas*)  
**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Three.js, React Three Fiber, Drei, Postprocessing, GSAP ScrollTrigger, Framer Motion

---

## 1. Audit: What Was Reused vs. Replaced

When upgrading from the initial 3D scene to a stylised open-world game aesthetic:

- **Reused Core Infrastructure:**
  - `src/data/portfolio.ts` — Verified portfolio content, education, skills, projects, SOSC experience, achievements, volunteering, and contact channels.
  - `src/lib/cameraPath.ts` — Segmented Catmull-Rom spline camera path across the Real-World Study, Laptop Screen Portal, Digital Campus, and Return Sequence.
  - `src/components/PortfolioExperience.tsx` — GSAP `ScrollTrigger` zero-rerender `scrollProgressRef` pipeline, hardware-tier detection, `prefers-reduced-motion` support, and `Fallback2DView` switching.
  - `src/components/ui/ProjectDetailModal.tsx`, `ConnectModal.tsx`, `Fallback2DView.tsx`, `LoadingScreen.tsx`, `NavigationBar.tsx`.

- **Replaced / Deeply Upgraded:**
  - **Flat Untextured Materials → Procedural PBR Texture Suite (`src/lib/pbrTextures.ts`)**: Added `512×512` cached Albedo + Bump + Roughness texture sets for walnut/oak wood grain, honed travertine stone pavers, lime plaster walls, woven/knitted fabrics, furrowed tree bark, and alpha-cutout botanical leaf clusters.
  - **Primitive Tree Spheres → Organic Branching Trees**: Replaced icosahedron trees with curved `TubeGeometry` trunks/boughs and multi-plane `alphaTest` foliage cards catching warm sunlight.
  - **Mannequin Primitives → Sculpted Back-View Character Rig (`src/components/three/RealWorldStudy.tsx`)**: Replaced capsule limbs and sphere torso with a contoured `LatheGeometry` upper-body profile, ribbed sweater collar, continuous `CatmullRomCurve3` + `TubeGeometry` arms, natural hands over the laptop keyboard, and layered dark hair cascade + chignon (strictly seen from behind, with no invented facial features).
- **Unified Forest Estate Architecture (`src/components/three/DigitalWorldZones.tsx`, `src/lib/projectScreensTexture.ts`):**  
  Replaced disconnected floating primitives (floating spheres, tubes, crystals, documents, and trophies) with one cohesive architectural property connected by a stone garden walkway and lush forest canopy:
  - **About Me — The Study Veranda:** Timber pergola, stone veranda, reading bench, and potted greenery.
  - **Skills — The Greenhouse:** Steel-and-walnut glasshouse with potting benches and 6 framed architectural display boards with warm reading lights.
  - **Projects — The Creative Workspace Wing:** Three connected physical studio bays displaying live UI textures (`CareerPilot AI` workstation monitor, `DataVex` dual-monitor research desk, and `Vector-Driven DMS` archival bookshelves + KMRL search terminal).
  - **Experience & Honors — The Garden Walkway & Courtyard:** Travertine garden path, timber trellises, stone benches, and courtyard trees leading to the covered timber return breezeway.
  - **No IBL / Flat Shadows → Game Lighting & Filmic Color Grading (`src/components/three/PortfolioCanvas.tsx`)**: Added procedural `<Environment>` `<Lightformer>` IBL reflections, `<SoftShadows>`, `2048×2048` directional sun shadows, subtle steadicam drift, controlled `<DepthOfField>`, subtle sun-highlight `<Bloom>`, `<HueSaturation>`, and `<Vignette>`.
  - **Excessive Floating Glass → Grounded Game-HUD Lower-Thirds (`src/components/ui/StoryChaptersOverlay.tsx`, `src/app/globals.css`)**: Switched from translucent floating glass cards to compact matte charcoal-stone `.hud-panel` lower-thirds and side rails so the 3D environment commands the viewport.

---

## 2. Approach & Why These Choices Were Made

1. **Procedural PBR Maps (`CanvasTexture`) Over External `.glb`/HDRI Fetches:**  
   Self-contained procedural albedo, bump, and roughness maps + Drei `<Lightformer>` IBL guarantee zero broken external network assets, fast startup, and authentic specular/roughness response on wood, metal, stone, ceramic, and fabric.
2. **Real-Time Desktop OS & Portfolio Canvas on the Laptop (`src/lib/laptopScreenTexture.ts`):**  
   The laptop display renders a crisp `1280×800` OS window + portfolio studio preview that brightens as the camera approaches and switches to *"Thanks for visiting my world."* / *"Let's build something meaningful together."* on return.
3. **Scroll-Driven Cutscene Damping + Portal Segmentation:**  
   GSAP `ScrollTrigger` writes normalized progress into a mutable ref read by `useFrame` with exponential ease-out damping (`1 - exp(-delta * 7.5)`) and subtle handheld drift that zeros out smoothly near the laptop portal.
4. **Performance & Accessibility Safeguards:**  
   `PortfolioCanvas` is dynamically loaded (`ssr: false`), post-processing and soft shadows automatically disable on medium-tier GPUs or `prefers-reduced-motion`, and `Fallback2DView` activates automatically when WebGL is unavailable or `hardwareConcurrency <= 2`.

---

## 3. File Reference

| File | Role |
| --- | --- |
| `src/lib/pbrTextures.ts` | Procedural wood, stone, plaster, fabric, bark, and alpha-cutout foliage PBR texture generators. |
| `src/lib/laptopScreenTexture.ts` | Live `1280×800` laptop display canvas renderer (entry preview + outro message). |
| `src/lib/cameraPath.ts` | Three-segment Catmull-Rom camera rig with FOV, screen glow, and portal transitions. |
| `src/components/three/RealWorldStudy.tsx` | Detailed interior room, bookshelf, curtains, walnut desk, laptop, coffee cup, forest vista, and sculpted back-view character rig. |
| `src/components/three/DigitalWorldZones.tsx` | Sunlit hillside architectural campus: Courtyard Overlook, Botanical Conservatory, 3 Project Pavilions, Walk of Milestones, and Sunset Pergola. |
| `src/components/three/PortfolioCanvas.tsx` | `<Canvas>`, `<Environment>` IBL, `<SoftShadows>`, damped cutscene camera rig, and filmic post-processing. |
| `src/components/ui/StoryChaptersOverlay.tsx` | Grounded `.hud-panel` lower-thirds and docked chapter cards synced to scroll progress. |
| `src/components/PortfolioExperience.tsx` | Orchestrator for GSAP `ScrollTrigger`, device-tier fallback, 3D/2D mode toggle, and modals. |
