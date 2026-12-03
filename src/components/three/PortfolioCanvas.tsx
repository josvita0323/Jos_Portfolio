"use client";

import React, { Suspense, memo, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { sampleCameraState } from "@/lib/cameraPath";
import { RealWorldStudy } from "./RealWorldStudy";
import { DigitalWorldZones } from "./DigitalWorldZones";

export interface PortfolioCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  portalFlashRef: React.MutableRefObject<HTMLDivElement | null>;
  activeSkillRef: React.MutableRefObject<string | null>;
  reducedMotion: boolean;
  highQuality: boolean;
  onSceneReady: () => void;
}

const StaticEnvironmentRig = memo(function StaticEnvironmentRig() {
  return (
    <Environment resolution={64} frames={1}>
      <Lightformer
        form="rect"
        intensity={2.1}
        color="#FFF1D4"
        position={[8, 6, -12]}
        scale={[14, 8, 1]}
        target={[0, 1, 0]}
      />
      <Lightformer
        form="ring"
        intensity={1.1}
        color="#C7DEC9"
        position={[-8, 8, 4]}
        scale={12}
        target={[0, 1, 0]}
      />
      <Lightformer
        form="rect"
        intensity={0.65}
        color="#6C5B46"
        position={[0, -5, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[24, 24, 1]}
      />
    </Environment>
  );
});

const SceneContent: React.FC<PortfolioCanvasProps> = ({
  scrollProgressRef,
  portalFlashRef,
  activeSkillRef,
  reducedMotion,
  onSceneReady,
}) => {
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const bgColorRef = useRef<THREE.Color | null>(null);
  const fogRef = useRef<THREE.FogExp2 | null>(null);
  const realWorldGroupRef = useRef<THREE.Group | null>(null);
  const digitalWorldGroupRef = useRef<THREE.Group | null>(null);

  const screenGlowRef = useRef(0);
  const isOutroRef = useRef(false);
  const inDigitalRef = useRef(false);
  const smoothedProgress = useRef(0);
  const readySignaled = useRef(false);
  const digitalRequestedRef = useRef(false);
  const [digitalMounted, setDigitalMounted] = useState(false);

  // Defer building the rest of the property until browser is idle after Frame 1
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const mountDigital = () => {
      if (!digitalRequestedRef.current) {
        digitalRequestedRef.current = true;
        setDigitalMounted(true);
      }
    };
    if (typeof win.requestIdleCallback === "function") {
      const idleId = win.requestIdleCallback(mountDigital, { timeout: 700 });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(mountDigital, 450);
    return () => window.clearTimeout(timer);
  }, []);

  const fogColorReal = useRef(new THREE.Color("#C9D4C0"));
  const fogColorDigital = useRef(new THREE.Color("#C9C2B0"));
  const currentLookAt = useRef(new THREE.Vector3(0, 1.1, -0.3));

  useFrame((_, delta) => {
    if (!readySignaled.current) {
      readySignaled.current = true;
      onSceneReady();
    }

    const targetProgress = scrollProgressRef.current;

    // Deliberate, game-cutscene camera ease-in / ease-out damping (no random wobble)
    const damp = reducedMotion ? 1 : 1 - Math.exp(-delta * 8.5);
    smoothedProgress.current = THREE.MathUtils.lerp(
      smoothedProgress.current,
      targetProgress,
      damp
    );

    const sampled = sampleCameraState(smoothedProgress.current);
    screenGlowRef.current = sampled.screenGlow;
    isOutroRef.current = sampled.isOutro;
    inDigitalRef.current = sampled.inDigitalWorld;

    if (sampled.inDigitalWorld && !digitalRequestedRef.current) {
      digitalRequestedRef.current = true;
      setDigitalMounted(true);
    }
    if (realWorldGroupRef.current) {
      realWorldGroupRef.current.visible = !sampled.inDigitalWorld;
    }
    if (digitalWorldGroupRef.current) {
      digitalWorldGroupRef.current.visible = sampled.inDigitalWorld;
    }

    const cam = cameraRef.current;
    if (cam) {
      cam.position.copy(sampled.position);
      currentLookAt.current.copy(sampled.target);
      cam.lookAt(currentLookAt.current);

      if (Math.abs(cam.fov - sampled.fov) > 0.01) {
        cam.fov = sampled.fov;
        cam.updateProjectionMatrix();
      }
    }

    const targetBg = sampled.inDigitalWorld
      ? fogColorDigital.current
      : fogColorReal.current;
    if (bgColorRef.current) {
      bgColorRef.current.lerp(targetBg, 0.2);
    }
    if (fogRef.current && bgColorRef.current) {
      fogRef.current.color.copy(bgColorRef.current);
      fogRef.current.density = sampled.inDigitalWorld ? 0.0075 : 0.009;
    }

    // Subtle, non-flashing warm screen blend right at the portal threshold
    if (portalFlashRef.current) {
      const opacity = Math.min(0.16, sampled.portalFlash * 0.16);
      portalFlashRef.current.style.opacity = opacity.toFixed(3);
    }
  });

  return (
    <>
      <PerspectiveCamera
        makeDefault
        ref={cameraRef}
        fov={44}
        near={0.04}
        far={240}
        position={[1.55, 1.88, 3.85]}
      />
      <color ref={bgColorRef} attach="background" args={["#DCE3D4"]} />
      <fogExp2 ref={fogRef} attach="fog" args={["#DCE3D4", 0.01]} />

      <StaticEnvironmentRig />

      <group ref={realWorldGroupRef} visible={true}>
        <RealWorldStudy
          activeRef={inDigitalRef}
          isDigitalScene={false}
          screenGlowRef={screenGlowRef}
          isOutroRef={isOutroRef}
          reducedMotion={reducedMotion}
        />
      </group>

      {digitalMounted && (
        <group ref={digitalWorldGroupRef} visible={false}>
          <DigitalWorldZones
            activeRef={inDigitalRef}
            reducedMotion={reducedMotion}
            activeSkillRef={activeSkillRef}
          />
        </group>
      )}
    </>
  );
};

export const PortfolioCanvas: React.FC<PortfolioCanvasProps> = memo(
  function PortfolioCanvas(props) {
    return (
      <div className="fixed inset-0 z-0 h-full w-full overflow-hidden pointer-events-none">
        <Canvas
          shadows
          dpr={props.highQuality ? [1, 1.5] : [1, 1.15]}
          style={{ width: "100%", height: "100%", display: "block" }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.86,
          }}
        >
          <Suspense fallback={null}>
            <SceneContent {...props} />
          </Suspense>
        </Canvas>
      </div>
    );
  }
);
