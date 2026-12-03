"use client";

import React, { memo, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Sky } from "@react-three/drei";
import * as THREE from "three";
import { createLaptopScreenController } from "@/lib/laptopScreenTexture";
import {
  createFabricTextures,
  getSharedWorldTextures,
} from "@/lib/pbrTextures";

interface RealWorldStudyProps {
  activeRef: React.MutableRefObject<boolean>;
  isDigitalScene: boolean;
  screenGlowRef: React.MutableRefObject<number>;
  isOutroRef: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const RealWorldStudy: React.FC<RealWorldStudyProps> = memo(function RealWorldStudy({
  activeRef,
  isDigitalScene,
  screenGlowRef,
  isOutroRef,
  reducedMotion,
}) {
  // Live laptop display texture
  const laptopController = useMemo(() => createLaptopScreenController(), []);

  // Shared cached PBR texture sets (zero duplicate generation)
  const sharedTex = useMemo(() => getSharedWorldTextures(), []);
  const walnutTex = sharedTex.walnut;
  const oakFloorTex = sharedTex.oakFloor;
  const plasterTex = sharedTex.plaster;
  const barkTex = sharedTex.bark;
  const forestLeafTex = sharedTex.forestLeaf;

  const sweaterTex = useMemo(() => createFabricTextures("#C7BFA9", 6, 6), []);
  const rugTex = useMemo(() => createFabricTextures("#D7CEBA", 8, 6), []);
  const curtainTex = useMemo(() => createFabricTextures("#EDE5D5", 5, 8), []);

  useEffect(() => {
    return () => {
      laptopController.dispose();
      sweaterTex.dispose();
      rugTex.dispose();
      curtainTex.dispose();
    };
  }, [laptopController, sweaterTex, rugTex, curtainTex]);

  const screenMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const screenLightRef = useRef<THREE.PointLight>(null);

  // Character animation refs
  const upperBodyRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const leftWristRef = useRef<THREE.Group>(null);
  const rightWristRef = useRef<THREE.Group>(null);

  // Environment animation refs
  const forestGroupRef = useRef<THREE.Group>(null);
  const steamGroupRef = useRef<THREE.Group>(null);
  const dustPointsRef = useRef<THREE.Points>(null);
  const birdsGroupRef = useRef<THREE.Group>(null);
  const curtainLeftRef = useRef<THREE.Mesh>(null);
  const curtainRightRef = useRef<THREE.Mesh>(null);
  const plantGroupRef = useRef<THREE.Group>(null);

  // Sculpted organic geometries for character & ceramic mug
  const sculptedGeos = useMemo(() => {
    // 1. Contoured torso lathe profile seated naturally down onto pelvis
    const torsoPts = [
      new THREE.Vector2(0.0, -0.31),
      new THREE.Vector2(0.158, -0.305),
      new THREE.Vector2(0.15, -0.21),
      new THREE.Vector2(0.132, -0.11),
      new THREE.Vector2(0.155, 0.02),
      new THREE.Vector2(0.178, 0.14),
      new THREE.Vector2(0.11, 0.21),
      new THREE.Vector2(0.055, 0.235),
      new THREE.Vector2(0.0, 0.235),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPts, 28);
    torsoGeo.scale(1.14, 1.0, 0.76);

    // 2. Continuous seated leg curves (hip -> thigh across cushion -> knee bend -> shin -> ankle)
    const leftThighCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.088, 0.56, 0.02),
      new THREE.Vector3(-0.095, 0.555, -0.16),
      new THREE.Vector3(-0.1, 0.52, -0.31),
    ]);
    const rightThighCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.088, 0.56, 0.02),
      new THREE.Vector3(0.095, 0.555, -0.16),
      new THREE.Vector3(0.1, 0.52, -0.31),
    ]);
    const leftCalfCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.1, 0.52, -0.31),
      new THREE.Vector3(-0.105, 0.31, -0.34),
      new THREE.Vector3(-0.105, 0.065, -0.35),
    ]);
    const rightCalfCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.1, 0.52, -0.31),
      new THREE.Vector3(0.105, 0.31, -0.34),
      new THREE.Vector3(0.105, 0.065, -0.35),
    ]);
    const leftThighGeo = new THREE.TubeGeometry(leftThighCurve, 14, 0.066, 14, false);
    const rightThighGeo = new THREE.TubeGeometry(rightThighCurve, 14, 0.066, 14, false);
    const leftCalfGeo = new THREE.TubeGeometry(leftCalfCurve, 14, 0.048, 14, false);
    const rightCalfGeo = new THREE.TubeGeometry(rightCalfCurve, 14, 0.048, 14, false);

    // 2. Flowing back-of-head hair silhouette
    const hairBackCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.1, 0.01),
      new THREE.Vector3(0, 0.02, 0.095),
      new THREE.Vector3(0, -0.09, 0.11),
      new THREE.Vector3(0, -0.17, 0.105),
    ]);
    const hairCascadeGeo = new THREE.TubeGeometry(hairBackCurve, 14, 0.075, 14, false);
    hairCascadeGeo.scale(1.25, 1.0, 0.55);

    // 3. Relaxed natural left & right sleeve + forearm curves reaching laptop keyboard at y ~ 0.785
    const leftArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.175, 0.14, -0.02),
      new THREE.Vector3(-0.215, -0.01, -0.14),
      new THREE.Vector3(-0.165, -0.07, -0.34),
      new THREE.Vector3(-0.105, -0.08, -0.52),
    ]);
    const rightArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.175, 0.14, -0.02),
      new THREE.Vector3(0.215, -0.01, -0.14),
      new THREE.Vector3(0.165, -0.07, -0.34),
      new THREE.Vector3(0.105, -0.08, -0.52),
    ]);
    const leftArmGeo = new THREE.TubeGeometry(leftArmCurve, 20, 0.046, 12, false);
    const rightArmGeo = new THREE.TubeGeometry(rightArmCurve, 20, 0.046, 12, false);

    // 4. Sculpted ceramic coffee mug lathe profile
    const mugPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.036, 0.0),
      new THREE.Vector2(0.04, 0.018),
      new THREE.Vector2(0.045, 0.078),
      new THREE.Vector2(0.046, 0.088),
      new THREE.Vector2(0.041, 0.088),
      new THREE.Vector2(0.038, 0.02),
      new THREE.Vector2(0.0, 0.02),
    ];
    const mugGeo = new THREE.LatheGeometry(mugPts, 28);

    // 5. Rolling distant forest hillside mesh
    const hillGeo = new THREE.PlaneGeometry(54, 28, 48, 24);
    hillGeo.rotateX(-Math.PI / 2);
    const posAttr = hillGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const dist = Math.max(0, -z - 2);
      const h =
        Math.sin(x * 0.14) * 1.1 +
        Math.cos(z * 0.18 + x * 0.08) * 0.9 +
        Math.pow(dist * 0.08, 1.35);
      posAttr.setY(i, h - 0.5);
    }
    hillGeo.computeVertexNormals();

    // 6. Organic tree trunk curve
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.06, 1.1, 0.02),
      new THREE.Vector3(-0.04, 2.3, -0.03),
      new THREE.Vector3(0.02, 3.2, 0.01),
    ]);
    const trunkGeo = new THREE.TubeGeometry(trunkCurve, 12, 0.11, 10, false);

    const branchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.85, 0),
      new THREE.Vector3(0.45, 2.35, 0.18),
      new THREE.Vector3(0.82, 2.7, 0.25),
    ]);
    const branchGeo = new THREE.TubeGeometry(branchCurve, 8, 0.045, 8, false);

    return {
      torsoGeo,
      leftThighGeo,
      rightThighGeo,
      leftCalfGeo,
      rightCalfGeo,
      hairCascadeGeo,
      leftArmGeo,
      rightArmGeo,
      mugGeo,
      hillGeo,
      trunkGeo,
      branchGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(sculptedGeos).forEach((g) => g.dispose());
    };
  }, [sculptedGeos]);

  // Subtle dust motes drifting slowly inside the sunbeam
  const dustGeometry = useMemo(() => {
    const count = 24;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seeded(i * 3 + 1) - 0.5) * 2.6;
      positions[i * 3 + 1] = 0.85 + seeded(i * 3 + 2) * 1.6;
      positions[i * 3 + 2] = -1.2 + seeded(i * 3 + 3) * 2.2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  // Split trees into 8 swaying foreground hero trees + 22 instanced background trees
  const { heroTrees, bgTrees, canopyPlaneGeo } = useMemo(() => {
    const all: {
      x: number;
      z: number;
      scale: number;
      rotY: number;
      phase: number;
    }[] = [];
    for (let i = 0; i < 30; i++) {
      const layer = i < 8 ? 0 : i < 19 ? 1 : 2;
      const z = -3.8 - layer * 4.4 - seeded(i * 7 + 1) * 3.6;
      const spread = 6.5 + layer * 4.5;
      const x = (seeded(i * 7 + 2) - 0.5) * spread * 2;
      all.push({
        x,
        z,
        scale: 0.78 + seeded(i * 7 + 3) * 0.65 + layer * 0.22,
        rotY: seeded(i * 7 + 4) * Math.PI * 2,
        phase: seeded(i * 7 + 5) * Math.PI * 2,
      });
    }
    return {
      heroTrees: all.slice(0, 8),
      bgTrees: all.slice(8),
      canopyPlaneGeo: new THREE.PlaneGeometry(2.15, 2.15),
    };
  }, []);

  const bgTrunksRef = useRef<THREE.InstancedMesh>(null);
  const bgCanopiesRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (!bgTrunksRef.current || !bgCanopiesRef.current) return;
    const dummy = new THREE.Object3D();
    const canopyOffsets: { pos: [number, number, number]; rot: [number, number, number] }[] = [
      { pos: [0, 3.05, 0], rot: [0.15, 0.2, 0] },
      { pos: [0.35, 2.7, 0.2], rot: [0.2, 1.35, 0.1] },
      { pos: [-0.35, 2.65, -0.15], rot: [-0.15, 2.4, -0.1] },
    ];
    let cIdx = 0;
    bgTrees.forEach((tree, tIdx) => {
      dummy.position.set(tree.x, -0.2, tree.z);
      dummy.rotation.set(0, tree.rotY, 0);
      dummy.scale.setScalar(tree.scale);
      dummy.updateMatrix();
      bgTrunksRef.current!.setMatrixAt(tIdx, dummy.matrix);

      canopyOffsets.forEach((off) => {
        const local = new THREE.Object3D();
        local.position.set(off.pos[0], off.pos[1], off.pos[2]);
        local.rotation.set(off.rot[0], off.rot[1], off.rot[2]);
        local.updateMatrix();
        const combined = dummy.matrix.clone().multiply(local.matrix);
        bgCanopiesRef.current!.setMatrixAt(cIdx++, combined);
      });
    });
    bgTrunksRef.current.instanceMatrix.needsUpdate = true;
    bgCanopiesRef.current.instanceMatrix.needsUpdate = true;
  }, [bgTrees]);

  useEffect(() => {
    return () => canopyPlaneGeo.dispose();
  }, [canopyPlaneGeo]);

  const birdConfigs = useMemo(
    () => [
      { baseX: -2.2, baseY: 3.15, z: -12.0, speed: 0.38, phase: 0.3, scale: 0.15 },
      { baseX: -1.5, baseY: 3.38, z: -13.2, speed: 0.35, phase: 1.4, scale: 0.13 },
      { baseX: 1.0, baseY: 3.02, z: -14.5, speed: 0.32, phase: 2.8, scale: 0.14 },
      { baseX: 1.6, baseY: 3.28, z: -15.8, speed: 0.29, phase: 4.1, scale: 0.12 },
    ],
    []
  );

  useFrame((state) => {
    if (activeRef.current !== isDigitalScene) return;
    const t = state.clock.getElapsedTime();
    const glow = screenGlowRef.current;
    const isOutro = isOutroRef.current;

    laptopController.draw(reducedMotion ? 0 : t, glow, isOutro);
    if (screenMatRef.current) {
      screenMatRef.current.emissiveIntensity = 0.82 + glow * 1.35;
    }
    if (screenLightRef.current) {
      screenLightRef.current.intensity = 0.45 + glow * 1.1;
    }

    if (reducedMotion) return;

    // Calm organic breathing & natural typing bursts with reading pauses
    if (upperBodyRef.current) {
      upperBodyRef.current.position.y = 0.89 + Math.sin(t * 1.05) * 0.003;
      upperBodyRef.current.rotation.x = 0.11 + Math.sin(t * 1.05) * 0.005;
    }
    if (headGroupRef.current) {
      headGroupRef.current.rotation.y = Math.sin(t * 0.28) * 0.03;
      headGroupRef.current.rotation.x = 0.2 + Math.sin(t * 0.55) * 0.012;
    }
    if (leftWristRef.current && rightWristRef.current) {
      const burstEnvelope = Math.max(0, Math.sin(t * 0.65));
      leftWristRef.current.position.y =
        -0.08 + Math.sin(t * 5.2) * 0.003 * burstEnvelope;
      rightWristRef.current.position.y =
        -0.08 + Math.cos(t * 5.7 + 0.7) * 0.003 * burstEnvelope;
    }

    // Gentle wind sway on foreground hero trees
    if (forestGroupRef.current) {
      forestGroupRef.current.children.forEach((treeObj, idx) => {
        const cfg = heroTrees[idx];
        if (!cfg) return;
        treeObj.rotation.z = Math.sin(t * 0.45 + cfg.phase) * 0.012;
      });
    }

    // Sheer curtain morning breeze
    if (curtainLeftRef.current) {
      curtainLeftRef.current.rotation.z = Math.sin(t * 0.6) * 0.01;
    }
    if (curtainRightRef.current) {
      curtainRightRef.current.rotation.z = Math.cos(t * 0.55) * 0.01;
    }

    if (plantGroupRef.current) {
      plantGroupRef.current.rotation.z = Math.sin(t * 0.55) * 0.01;
    }

    // Coffee steam wisps
    if (steamGroupRef.current) {
      steamGroupRef.current.children.forEach((wisp, idx) => {
        const cycle = (t * 0.24 + idx * 0.33) % 1;
        wisp.position.y = cycle * 0.2;
        wisp.position.x = Math.sin(t * 1.2 + idx * 1.8) * 0.01;
        wisp.scale.setScalar(0.55 + cycle * 0.75);
        const mesh = wisp as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(cycle * Math.PI) * 0.08;
      });
    }

    if (dustPointsRef.current) {
      dustPointsRef.current.rotation.y = Math.sin(t * 0.05) * 0.02;
    }

    if (birdsGroupRef.current) {
      birdsGroupRef.current.children.forEach((bird, idx) => {
        const cfg = birdConfigs[idx];
        if (!cfg) return;
        const span = 9.0;
        const travel = ((t * cfg.speed + cfg.phase) % span) - span / 2;
        bird.position.x = cfg.baseX * 0.4 + travel;
        bird.position.y = cfg.baseY + Math.sin(t * 1.3 + cfg.phase) * 0.12;
        const flap = Math.sin(t * 7.0 + cfg.phase * 2.5) * 0.42;
        if (bird.children[0]) bird.children[0].rotation.z = flap;
        if (bird.children[1]) bird.children[1].rotation.z = -flap;
      });
    }
  });

  return (
    <group>
      {/* Realistic Morning Sky Atmospheric Scattering */}
      <Sky
        distance={450}
        sunPosition={[18, 4.8, -38]}
        turbidity={2.6}
        rayleigh={0.42}
        mieCoefficient={0.0025}
        mieDirectionalG={0.78}
      />

      {/* Cinematic Interior + Exterior Daylight Rig */}
      <ambientLight intensity={0.36} color="#F5EDE0" />
      <hemisphereLight args={["#F5E5C8", "#2B3D2C", 0.52]} />
      <directionalLight
        position={[4.2, 5.4, -6.2]}
        intensity={1.85}
        color="#FFE0AC"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.00035}
      />
      {/* Soft warm interior bounce light */}
      <directionalLight position={[-3.0, 2.5, 4.2]} intensity={0.42} color="#E2D6C3" />
      <pointLight position={[-0.78, 1.15, 0.04]} intensity={0.95} distance={3.5} color="#FFC778" />
      <pointLight
        ref={screenLightRef}
        position={[0, 0.98, 0.18]}
        intensity={0.45}
        distance={2.0}
        color="#E6EFE4"
      />

      {/* ==================== OUTDOOR FOREST LANDSCAPE ==================== */}
      <group>
        {/* Distant atmospheric forested mountain ridges for open-world depth */}
        <mesh position={[-4, 2.2, -26]} rotation={[0, 0.1, 0]}>
          <coneGeometry args={[18, 9, 7]} />
          <meshStandardMaterial color="#3A543E" roughness={0.95} />
        </mesh>
        <mesh position={[9, 2.8, -32]} rotation={[0, -0.2, 0]}>
          <coneGeometry args={[22, 11, 7]} />
          <meshStandardMaterial color="#4B6652" roughness={0.95} />
        </mesh>
        <mesh position={[1, 3.2, -38]}>
          <coneGeometry args={[26, 12, 8]} />
          <meshStandardMaterial color="#5D7765" roughness={0.95} />
        </mesh>

        {/* Sculpted rolling forest hillside */}
        <mesh geometry={sculptedGeos.hillGeo} position={[0, 0, -14]} receiveShadow>
          <meshStandardMaterial color="#2D472D" roughness={0.95} />
        </mesh>

        {/* Lush midground forest undergrowth shrubs along the tree line */}
        {[-3.2, -1.8, -0.4, 1.0, 2.5, 3.8].map((sx, si) => (
          <mesh
            key={si}
            position={[sx, 1.05, -4.4 - (si % 2) * 1.4]}
            rotation={[0.1, si * 0.85, 0]}
          >
            <planeGeometry args={[2.1, 1.8]} />
            <meshStandardMaterial
              map={forestLeafTex.map}
              alphaTest={0.42}
              side={THREE.DoubleSide}
              roughness={0.82}
            />
          </mesh>
        ))}

        {/* Foreground Swaying Hero Trees */}
        <group ref={forestGroupRef}>
          {heroTrees.map((tree, idx) => (
            <group
              key={idx}
              position={[tree.x, -0.2, tree.z]}
              scale={tree.scale}
              rotation={[0, tree.rotY, 0]}
            >
              <mesh geometry={sculptedGeos.trunkGeo} castShadow>
                <meshStandardMaterial
                  map={barkTex.map}
                  bumpMap={barkTex.bumpMap}
                  bumpScale={0.04}
                  roughnessMap={barkTex.roughnessMap}
                  roughness={0.92}
                />
              </mesh>
              <mesh geometry={sculptedGeos.branchGeo}>
                <meshStandardMaterial
                  map={barkTex.map}
                  bumpMap={barkTex.bumpMap}
                  bumpScale={0.03}
                  roughness={0.92}
                />
              </mesh>
              <mesh geometry={sculptedGeos.branchGeo} rotation={[0, 2.2, 0]} position={[0, 0.3, 0]}>
                <meshStandardMaterial
                  map={barkTex.map}
                  bumpMap={barkTex.bumpMap}
                  bumpScale={0.03}
                  roughness={0.92}
                />
              </mesh>

              {[
                { pos: [0, 3.05, 0] as [number, number, number], rot: [0.15, 0.2, 0] as [number, number, number], s: 2.3 },
                { pos: [0.35, 2.7, 0.2] as [number, number, number], rot: [0.2, 1.35, 0.1] as [number, number, number], s: 2.0 },
                { pos: [-0.35, 2.65, -0.15] as [number, number, number], rot: [-0.15, 2.4, -0.1] as [number, number, number], s: 1.95 },
                { pos: [0, 3.35, 0] as [number, number, number], rot: [1.15, 0.5, 0.3] as [number, number, number], s: 1.85 },
              ].map((canopy, ci) => (
                <mesh key={ci} position={canopy.pos} rotation={canopy.rot}>
                  <planeGeometry args={[canopy.s, canopy.s]} />
                  <meshStandardMaterial
                    map={forestLeafTex.map}
                    alphaTest={0.42}
                    side={THREE.DoubleSide}
                    roughness={0.78}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* Instanced Background Forest Trees (22 trees rendered in 2 GPU draw calls) */}
        <instancedMesh
          ref={bgTrunksRef}
          args={[sculptedGeos.trunkGeo, undefined, bgTrees.length]}
          frustumCulled={false}
        >
          <meshStandardMaterial
            map={barkTex.map}
            bumpMap={barkTex.bumpMap}
            bumpScale={0.03}
            roughness={0.92}
          />
        </instancedMesh>
        <instancedMesh
          ref={bgCanopiesRef}
          args={[canopyPlaneGeo, undefined, bgTrees.length * 3]}
          frustumCulled={false}
        >
          <meshStandardMaterial
            map={forestLeafTex.map}
            alphaTest={0.42}
            side={THREE.DoubleSide}
            roughness={0.8}
          />
        </instancedMesh>

        {/* Distant Gliding Birds */}
        <group ref={birdsGroupRef}>
          {birdConfigs.map((b, i) => (
            <group key={i} position={[b.baseX, b.baseY, b.z]} scale={b.scale}>
              <mesh position={[-0.45, 0, 0]} rotation={[0, 0, 0.25]}>
                <boxGeometry args={[0.9, 0.04, 0.18]} />
                <meshBasicMaterial color="#253228" />
              </mesh>
              <mesh position={[0.45, 0, 0]} rotation={[0, 0, -0.25]}>
                <boxGeometry args={[0.9, 0.04, 0.18]} />
                <meshBasicMaterial color="#253228" />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ==================== DETAILED ARCHITECTURAL STUDY ROOM ==================== */}
      <group>
        {/* Oak Plank Floor */}
        <mesh position={[0, 0, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 8]} />
          <meshStandardMaterial
            map={oakFloorTex.map}
            bumpMap={oakFloorTex.bumpMap}
            bumpScale={0.015}
            roughnessMap={oakFloorTex.roughnessMap}
            roughness={0.62}
          />
        </mesh>

        {/* Textured Woven Area Rug */}
        <mesh position={[0, 0.008, 0.62]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.5, 2.55]} />
          <meshStandardMaterial
            map={rugTex.map}
            bumpMap={rugTex.bumpMap}
            bumpScale={0.02}
            roughnessMap={rugTex.roughnessMap}
            roughness={0.94}
          />
        </mesh>

        {/* Plaster Walls around Picture Window */}
        {[
          { pos: [-3.9, 2.15, -1.65] as [number, number, number], args: [3.3, 4.5, 0.24] as [number, number, number] },
          { pos: [3.9, 2.15, -1.65] as [number, number, number], args: [3.3, 4.5, 0.24] as [number, number, number] },
          { pos: [0, 0.32, -1.65] as [number, number, number], args: [4.6, 0.64, 0.24] as [number, number, number] },
          { pos: [0, 3.92, -1.65] as [number, number, number], args: [4.6, 1.04, 0.24] as [number, number, number] },
        ].map((w, idx) => (
          <mesh key={idx} position={w.pos} receiveShadow>
            <boxGeometry args={w.args} />
            <meshStandardMaterial
              map={plasterTex.map}
              bumpMap={plasterTex.bumpMap}
              bumpScale={0.012}
              roughnessMap={plasterTex.roughnessMap}
              roughness={0.88}
            />
          </mesh>
        ))}

        {/* Side Walls */}
        <mesh position={[-5.4, 2.15, 1.6]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[7.2, 4.5]} />
          <meshStandardMaterial map={plasterTex.map} bumpMap={plasterTex.bumpMap} bumpScale={0.01} roughness={0.9} />
        </mesh>
        <mesh position={[5.4, 2.15, 1.6]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[7.2, 4.5]} />
          <meshStandardMaterial map={plasterTex.map} bumpMap={plasterTex.bumpMap} bumpScale={0.01} roughness={0.9} />
        </mesh>

        {/* Architectural Timber Baseboards */}
        <mesh position={[-3.9, 0.06, -1.52]} receiveShadow>
          <boxGeometry args={[3.3, 0.12, 0.04]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.65} />
        </mesh>
        <mesh position={[3.9, 0.06, -1.52]} receiveShadow>
          <boxGeometry args={[3.3, 0.12, 0.04]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.65} />
        </mesh>

        {/* Window Timber Casing, Sill & Physical Glass */}
        <group position={[0, 2.02, -1.63]}>
          <mesh position={[0, -1.36, 0.08]} castShadow receiveShadow>
            <boxGeometry args={[4.65, 0.075, 0.38]} />
            <meshStandardMaterial map={walnutTex.map} bumpMap={walnutTex.bumpMap} bumpScale={0.012} roughness={0.55} />
          </mesh>
          <mesh position={[0, 1.38, 0]}>
            <boxGeometry args={[4.65, 0.1, 0.28]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </mesh>
          <mesh position={[-2.25, 0, 0]}>
            <boxGeometry args={[0.1, 2.76, 0.28]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </mesh>
          <mesh position={[2.25, 0, 0]}>
            <boxGeometry args={[0.1, 2.76, 0.28]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </mesh>
          <mesh position={[-0.78, 0, 0]} castShadow>
            <boxGeometry args={[0.045, 2.68, 0.09]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </mesh>
          <mesh position={[0.78, 0, 0]} castShadow>
            <boxGeometry args={[0.045, 2.68, 0.09]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </mesh>
          {/* Curtain Rod */}
          <mesh position={[0, 1.49, 0.18]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.014, 0.014, 4.9, 12]} />
            <meshStandardMaterial color="#383028" metalness={0.75} roughness={0.35} />
          </mesh>
          {/* Sheer Linen Curtains */}
          <mesh ref={curtainLeftRef} position={[-1.98, 0.08, 0.17]} castShadow>
            <boxGeometry args={[0.56, 2.76, 0.06]} />
            <meshStandardMaterial
              map={curtainTex.map}
              bumpMap={curtainTex.bumpMap}
              bumpScale={0.02}
              transparent
              opacity={0.9}
              roughness={0.92}
            />
          </mesh>
          <mesh ref={curtainRightRef} position={[1.98, 0.08, 0.17]} castShadow>
            <boxGeometry args={[0.56, 2.76, 0.06]} />
            <meshStandardMaterial
              map={curtainTex.map}
              bumpMap={curtainTex.bumpMap}
              bumpScale={0.02}
              transparent
              opacity={0.9}
              roughness={0.92}
            />
          </mesh>
          {/* Anti-reflective Window Glass */}
          <mesh position={[0, 0, -0.02]}>
            <planeGeometry args={[4.4, 2.66]} />
            <meshPhysicalMaterial
              color="#FAFDF8"
              transparent
              opacity={0.07}
              roughness={0.06}
              metalness={0.08}
              reflectivity={0.9}
            />
          </mesh>
        </group>

        {/* Open-Frame Walnut Bookshelf with Visible Books */}
        <group position={[-2.45, 0, -0.75]} rotation={[0, 0.35, 0]}>
          {/* Back panel */}
          <mesh position={[0, 1.05, -0.15]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 2.1, 0.03]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
          </mesh>
          {/* Left & right side boards */}
          <mesh position={[-0.44, 1.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.04, 2.1, 0.32]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </mesh>
          <mesh position={[0.44, 1.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.04, 2.1, 0.32]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </mesh>
          {/* Top & bottom boards */}
          <mesh position={[0, 2.08, 0]} castShadow>
            <boxGeometry args={[0.92, 0.04, 0.32]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.05, 0]} receiveShadow>
            <boxGeometry args={[0.92, 0.08, 0.32]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
          </mesh>
          {/* Horizontal shelves + books */}
          {[0.52, 1.04, 1.56].map((sy, si) => (
            <group key={si} position={[0, sy, 0]}>
              <mesh position={[0, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.86, 0.03, 0.3]} />
                <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
              </mesh>
              {[-0.31, -0.22, -0.13, -0.02, 0.09, 0.21, 0.32].map((bx, bi) => (
                <mesh
                  key={bi}
                  position={[bx, 0.13, 0.02]}
                  rotation={[0, 0, bi === 3 ? -0.14 : 0]}
                  castShadow
                >
                  <boxGeometry args={[0.048, 0.22 + (bi % 3) * 0.04, 0.2]} />
                  <meshStandardMaterial
                    color={["#2E4735", "#9B5F43", "#CFC3AE", "#445B6E", "#6F4E37", "#3D5642", "#B59053"][(si + bi) % 7]}
                    roughness={0.78}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* Subtle Volumetric Morning Sunbeams */}
        <group position={[0.35, 1.75, -0.5]} rotation={[0.42, 0, -0.24]}>
          <mesh>
            <planeGeometry args={[3.5, 3.8]} />
            <meshBasicMaterial
              color="#FFE6AE"
              transparent
              opacity={0.04}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>

        <points ref={dustPointsRef} geometry={dustGeometry}>
          <pointsMaterial
            color="#FFF0C4"
            size={0.008}
            transparent
            opacity={0.2}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {/* ==================== WALNUT STUDY DESK & REALISTIC PROPS ==================== */}
      <group>
        {/* Chamfered Walnut Tabletop */}
        <RoundedBox
          args={[2.22, 0.048, 0.94]}
          radius={0.012}
          smoothness={4}
          position={[0, 0.73, 0.22]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={walnutTex.map}
            bumpMap={walnutTex.bumpMap}
            bumpScale={0.014}
            roughnessMap={walnutTex.roughnessMap}
            roughness={0.5}
          />
        </RoundedBox>

        {/* Tapered Walnut Legs */}
        {[
          [-0.98, 0.36, -0.16],
          [0.98, 0.36, -0.16],
          [-0.98, 0.36, 0.58],
          [0.98, 0.36, 0.58],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow receiveShadow>
            <cylinderGeometry args={[0.028, 0.018, 0.72, 14]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </mesh>
        ))}

        {/* Sage Leather Desk Mat */}
        <RoundedBox args={[0.96, 0.008, 0.52]} radius={0.003} position={[0, 0.758, 0.17]} receiveShadow>
          <meshStandardMaterial color="#304135" roughness={0.86} />
        </RoundedBox>

        {/* ==================== ANODIZED ALUMINUM LAPTOP (PORTAL) ==================== */}
        <group position={[0, 0.764, 0.14]}>
          <RoundedBox args={[0.56, 0.014, 0.37]} radius={0.005} position={[0, 0.007, 0.02]} castShadow receiveShadow>
            <meshStandardMaterial color="#BFC1BB" metalness={0.82} roughness={0.26} />
          </RoundedBox>
          {/* Dark Keyboard Deck */}
          <mesh position={[0, 0.015, -0.02]}>
            <boxGeometry args={[0.47, 0.002, 0.19]} />
            <meshStandardMaterial color="#1E2420" roughness={0.55} />
          </mesh>
          {/* Trackpad */}
          <mesh position={[0, 0.015, 0.125]}>
            <boxGeometry args={[0.165, 0.002, 0.095]} />
            <meshStandardMaterial color="#ABADA7" metalness={0.65} roughness={0.32} />
          </mesh>

          {/* Screen Lid */}
          <group position={[0, 0.014, -0.16]} rotation={[-0.17, 0, 0]}>
            <RoundedBox args={[0.566, 0.366, 0.012]} radius={0.004} position={[0, 0.18, -0.008]} castShadow>
              <meshStandardMaterial color="#B5B7B1" metalness={0.84} roughness={0.24} />
            </RoundedBox>
            <mesh position={[0, 0.18, 0]}>
              <boxGeometry args={[0.554, 0.354, 0.004]} />
              <meshStandardMaterial color="#121613" roughness={0.35} />
            </mesh>
            {/* Live Interactive Portfolio Screen */}
            <mesh position={[0, 0.18, 0.003]}>
              <planeGeometry args={[0.535, 0.334]} />
              <meshStandardMaterial
                ref={screenMatRef}
                map={laptopController.texture}
                emissiveMap={laptopController.texture}
                emissive="#FFFFFF"
                emissiveIntensity={0.9}
                roughness={0.55}
                metalness={0.0}
              />
            </mesh>
          </group>
        </group>

        {/* Wireless Aluminum Mouse */}
        <RoundedBox args={[0.056, 0.022, 0.092]} radius={0.01} position={[0.37, 0.768, 0.22]} castShadow>
          <meshStandardMaterial color="#C8C7C0" metalness={0.6} roughness={0.28} />
        </RoundedBox>

        {/* Open Notebook & Brass Pen */}
        <group position={[-0.48, 0.76, 0.3]} rotation={[0, 0.18, 0]}>
          <mesh position={[0, 0.006, 0]} castShadow>
            <boxGeometry args={[0.21, 0.012, 0.27]} />
            <meshStandardMaterial color="#F1EAD9" roughness={0.88} />
          </mesh>
          <mesh position={[0.13, 0.014, 0.01]} rotation={[Math.PI / 2, 0, -0.22]} castShadow>
            <cylinderGeometry args={[0.004, 0.004, 0.15, 10]} />
            <meshStandardMaterial color="#C7A05A" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>

        {/* Sculpted Ceramic Coffee Mug + Saucer + Subtle Steam */}
        <group position={[0.52, 0.758, 0.22]}>
          <mesh position={[0, 0.004, 0]} receiveShadow>
            <cylinderGeometry args={[0.062, 0.048, 0.008, 24]} />
            <meshStandardMaterial color="#E2D9C7" roughness={0.35} />
          </mesh>
          <mesh geometry={sculptedGeos.mugGeo} position={[0, 0.008, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#EAE1D0" roughness={0.28} metalness={0.04} />
          </mesh>
          <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.04, 24]} />
            <meshStandardMaterial color="#311D11" roughness={0.12} />
          </mesh>
          <mesh position={[0.045, 0.054, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.022, 0.0055, 12, 22, Math.PI]} />
            <meshStandardMaterial color="#EAE1D0" roughness={0.28} />
          </mesh>
          <group ref={steamGroupRef} position={[0, 0.11, 0]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[0, i * 0.05, 0]} rotation={[0, i * 0.9, 0]}>
                <planeGeometry args={[0.026, 0.055]} />
                <meshBasicMaterial color="#FFF8EC" transparent opacity={0.06} depthWrite={false} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Stacked Hardcover Books */}
        <group position={[-0.68, 0.758, 0.15]} rotation={[0, 0.25, 0]}>
          <RoundedBox args={[0.25, 0.036, 0.18]} radius={0.004} position={[0, 0.018, 0]} castShadow>
            <meshStandardMaterial color="#2C4433" roughness={0.78} />
          </RoundedBox>
          <RoundedBox args={[0.23, 0.03, 0.165]} radius={0.004} position={[0.01, 0.051, -0.01]} rotation={[0, -0.14, 0]} castShadow>
            <meshStandardMaterial color="#D4C7B0" roughness={0.82} />
          </RoundedBox>
          <RoundedBox args={[0.21, 0.024, 0.145]} radius={0.004} position={[-0.01, 0.078, 0.01]} rotation={[0, 0.08, 0]} castShadow>
            <meshStandardMaterial color="#8A5238" roughness={0.75} />
          </RoundedBox>
        </group>

        {/* Articulated Brass & Forest Architect Lamp */}
        <group position={[-0.88, 0.758, -0.08]}>
          <mesh position={[0, 0.012, 0]} castShadow>
            <cylinderGeometry args={[0.085, 0.095, 0.024, 24]} />
            <meshStandardMaterial color="#B58E52" metalness={0.82} roughness={0.28} />
          </mesh>
          <mesh position={[-0.02, 0.22, 0]} rotation={[0, 0, -0.15]} castShadow>
            <cylinderGeometry args={[0.01, 0.012, 0.42, 12]} />
            <meshStandardMaterial color="#B58E52" metalness={0.82} roughness={0.28} />
          </mesh>
          <mesh position={[0.1, 0.41, 0.04]} rotation={[0.25, 0, -0.55]} castShadow>
            <cylinderGeometry args={[0.045, 0.105, 0.13, 24]} />
            <meshStandardMaterial color="#263B2D" roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh position={[0.095, 0.388, 0.035]}>
            <sphereGeometry args={[0.02, 12, 12]} />
            <meshBasicMaterial color="#FFE3A8" />
          </mesh>
        </group>

        {/* Detailed Terracotta Desk Plant with Cutout Leaf Fronds */}
        <group position={[0.82, 0.758, -0.06]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.052, 0.12, 24]} />
            <meshStandardMaterial color="#B97B5B" roughness={0.76} />
          </mesh>
          <group ref={plantGroupRef} position={[0, 0.11, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh
                key={i}
                position={[0, 0.12, 0]}
                rotation={[0.25, (i * Math.PI) / 2, 0]}
                castShadow
              >
                <planeGeometry args={[0.28, 0.28]} />
                <meshStandardMaterial
                  map={forestLeafTex.map}
                  alphaTest={0.42}
                  side={THREE.DoubleSide}
                  roughness={0.72}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* Floor Ceramic Planter beside Window */}
        <group position={[-1.62, 0, -0.92]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.18, 0.44, 28]} />
            <meshStandardMaterial color="#D8CEBC" roughness={0.68} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              position={[0, 0.72, 0]}
              rotation={[0.15, (i * Math.PI) / 2.5, 0]}
              castShadow
            >
              <planeGeometry args={[0.72, 0.72]} />
              <meshStandardMaterial
                map={forestLeafTex.map}
                alphaTest={0.42}
                side={THREE.DoubleSide}
                roughness={0.72}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================== STUDY CHAIR & SCULPTED GIRL (BACK VIEW) ==================== */}
      <group position={[0, 0, 0.86]}>
        {/* Upholstered Walnut & Linen Desk Chair */}
        <group>
          {/* Walnut seat frame apron */}
          <RoundedBox args={[0.47, 0.032, 0.45]} radius={0.01} position={[0, 0.452, 0]} castShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
          </RoundedBox>
          {/* Seat cushion */}
          <RoundedBox args={[0.46, 0.052, 0.44]} radius={0.02} position={[0, 0.486, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={rugTex.map} bumpMap={rugTex.bumpMap} bumpScale={0.015} roughness={0.88} />
          </RoundedBox>
          {[
            [-0.2, 0.225, -0.18],
            [0.2, 0.225, -0.18],
            [-0.2, 0.225, 0.18],
            [0.2, 0.225, 0.18],
          ].map(([cx, cy, cz], i) => (
            <mesh key={i} position={[cx, cy, cz]} castShadow>
              <cylinderGeometry args={[0.019, 0.014, 0.45, 12]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
          ))}
          {/* Backrest stiles aligned cleanly to rear apron */}
          <mesh position={[-0.185, 0.64, 0.205]} rotation={[-0.06, 0, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.36, 12]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
          </mesh>
          <mesh position={[0.185, 0.64, 0.205]} rotation={[-0.06, 0, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.36, 12]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
          </mesh>
          <RoundedBox args={[0.44, 0.135, 0.04]} radius={0.016} position={[0, 0.77, 0.21]} rotation={[-0.06, 0, 0]} castShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
          </RoundedBox>
        </group>

        {/* Sculpted Seated Character Rig (Strictly Back Silhouette — No Facial Invention) */}
        <group>
          {/* Seated Pelvis & Hips resting naturally on seat cushion */}
          <mesh position={[0, 0.568, -0.01]} scale={[1.32, 0.68, 1.0]} castShadow receiveShadow>
            <sphereGeometry args={[0.128, 20, 16]} />
            <meshStandardMaterial color="#253129" roughness={0.86} />
          </mesh>

          {/* Continuous Thighs -> Knees -> Calves -> Shoes on Floor */}
          <mesh geometry={sculptedGeos.leftThighGeo} castShadow>
            <meshStandardMaterial color="#253129" roughness={0.86} />
          </mesh>
          <mesh geometry={sculptedGeos.rightThighGeo} castShadow>
            <meshStandardMaterial color="#253129" roughness={0.86} />
          </mesh>
          <mesh position={[-0.1, 0.52, -0.31]} castShadow>
            <sphereGeometry args={[0.06, 14, 14]} />
            <meshStandardMaterial color="#253129" roughness={0.86} />
          </mesh>
          <mesh position={[0.1, 0.52, -0.31]} castShadow>
            <sphereGeometry args={[0.06, 14, 14]} />
            <meshStandardMaterial color="#253129" roughness={0.86} />
          </mesh>
          <mesh geometry={sculptedGeos.leftCalfGeo} castShadow>
            <meshStandardMaterial color="#253129" roughness={0.86} />
          </mesh>
          <mesh geometry={sculptedGeos.rightCalfGeo} castShadow>
            <meshStandardMaterial color="#253129" roughness={0.86} />
          </mesh>
          {/* Low-profile dark loafers resting flat on the rug under the desk */}
          <RoundedBox args={[0.078, 0.042, 0.16]} radius={0.018} position={[-0.105, 0.032, -0.39]} castShadow>
            <meshStandardMaterial color="#2A221D" roughness={0.62} />
          </RoundedBox>
          <RoundedBox args={[0.078, 0.042, 0.16]} radius={0.018} position={[0.105, 0.032, -0.39]} castShadow>
            <meshStandardMaterial color="#2A221D" roughness={0.62} />
          </RoundedBox>

          {/* Contoured Upper Body in Knitted Sweater (seated smoothly over pelvis) */}
          <group ref={upperBodyRef} position={[0, 0.89, -0.02]} rotation={[0.11, 0, 0]}>
            <mesh geometry={sculptedGeos.torsoGeo} castShadow receiveShadow>
              <meshStandardMaterial
                map={sweaterTex.map}
                bumpMap={sweaterTex.bumpMap}
                bumpScale={0.018}
                roughnessMap={sweaterTex.roughnessMap}
                roughness={0.9}
              />
            </mesh>
            {/* Ribbed Sweater Collar */}
            <mesh position={[0, 0.23, -0.01]} rotation={[Math.PI / 2 + 0.15, 0, 0]}>
              <torusGeometry args={[0.062, 0.018, 12, 24]} />
              <meshStandardMaterial map={sweaterTex.map} roughness={0.92} />
            </mesh>

            {/* Smooth shoulder caps blending torso into sleeves */}
            <mesh position={[-0.162, 0.105, -0.02]} scale={[0.85, 0.85, 0.85]} castShadow>
              <sphereGeometry args={[0.05, 14, 14]} />
              <meshStandardMaterial map={sweaterTex.map} roughness={0.9} />
            </mesh>
            <mesh position={[0.162, 0.105, -0.02]} scale={[0.85, 0.85, 0.85]} castShadow>
              <sphereGeometry args={[0.05, 14, 14]} />
              <meshStandardMaterial map={sweaterTex.map} roughness={0.9} />
            </mesh>

            {/* Continuous Articulated Left & Right Arms */}
            <mesh geometry={sculptedGeos.leftArmGeo} castShadow>
              <meshStandardMaterial
                map={sweaterTex.map}
                bumpMap={sweaterTex.bumpMap}
                bumpScale={0.015}
                roughness={0.9}
              />
            </mesh>
            <mesh geometry={sculptedGeos.rightArmGeo} castShadow>
              <meshStandardMaterial
                map={sweaterTex.map}
                bumpMap={sweaterTex.bumpMap}
                bumpScale={0.015}
                roughness={0.9}
              />
            </mesh>

            {/* Natural Wrists, Palms & Tapered Fingers over Keyboard */}
            <group ref={leftWristRef} position={[-0.105, -0.08, -0.52]}>
              <RoundedBox args={[0.052, 0.018, 0.056]} radius={0.007} position={[0, 0, -0.022]} castShadow>
                <meshStandardMaterial color="#B1886B" roughness={0.68} />
              </RoundedBox>
              <RoundedBox args={[0.048, 0.012, 0.036]} radius={0.004} position={[0, -0.006, -0.06]} rotation={[0.24, 0, 0]} castShadow>
                <meshStandardMaterial color="#B1886B" roughness={0.68} />
              </RoundedBox>
            </group>
            <group ref={rightWristRef} position={[0.105, -0.08, -0.52]}>
              <RoundedBox args={[0.052, 0.018, 0.056]} radius={0.007} position={[0, 0, -0.022]} castShadow>
                <meshStandardMaterial color="#B1886B" roughness={0.68} />
              </RoundedBox>
              <RoundedBox args={[0.048, 0.012, 0.036]} radius={0.004} position={[0, -0.006, -0.06]} rotation={[0.24, 0, 0]} castShadow>
                <meshStandardMaterial color="#B1886B" roughness={0.68} />
              </RoundedBox>
            </group>

            {/* Head & Natural Layered Chestnut Hair (Back View Only) */}
            <group ref={headGroupRef} position={[0, 0.28, -0.02]} rotation={[0.2, 0, 0]}>
              <mesh position={[0, -0.05, 0]}>
                <cylinderGeometry args={[0.044, 0.052, 0.09, 16]} />
                <meshStandardMaterial color="#A98064" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.04, 0]} castShadow>
                <sphereGeometry args={[0.112, 24, 22]} />
                <meshStandardMaterial color="#231814" roughness={0.66} />
              </mesh>
              <mesh geometry={sculptedGeos.hairCascadeGeo} castShadow>
                <meshStandardMaterial color="#1E1410" roughness={0.68} />
              </mesh>
              {/* Soft Low Chignon / Bun + Sage Ribbon */}
              <mesh position={[0, -0.01, 0.115]} scale={[1.1, 0.9, 0.8]} castShadow>
                <sphereGeometry args={[0.048, 16, 16]} />
                <meshStandardMaterial color="#19100D" roughness={0.7} />
              </mesh>
              <mesh position={[0, -0.01, 0.092]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.038, 0.008, 10, 20]} />
                <meshStandardMaterial color="#587B5E" roughness={0.62} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
});
