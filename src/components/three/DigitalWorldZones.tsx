"use client";

import React, { memo, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Sky } from "@react-three/drei";
import * as THREE from "three";
import { SKILL_CATEGORIES } from "@/data/portfolio";
import { getSharedWorldTextures } from "@/lib/pbrTextures";
import { createProjectScreenTextures } from "@/lib/projectScreensTexture";

interface DigitalWorldZonesProps {
  activeRef: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
  activeSkillRef: React.MutableRefObject<string | null>;
}

const GREENHOUSE_BOARDS = [
  { id: "programming", x: -2.45, z: -45.5, rotY: 0.42 },
  { id: "frontend", x: 2.45, z: -46.5, rotY: -0.42 },
  { id: "backend", x: -2.45, z: -49.2, rotY: 0.42 },
  { id: "database", x: 2.45, z: -50.2, rotY: -0.42 },
  { id: "cloud", x: -2.45, z: -53.0, rotY: 0.42 },
  { id: "ai", x: 2.45, z: -53.8, rotY: -0.42 },
] as const;

function seeded(seed: number): number {
  const x = Math.sin(seed * 91.345 + 17.13) * 47453.5453;
  return x - Math.floor(x);
}

export const DigitalWorldZones: React.FC<DigitalWorldZonesProps> = memo(function DigitalWorldZones({
  activeRef,
  reducedMotion,
  activeSkillRef,
}) {
  const sharedTex = useMemo(() => getSharedWorldTextures(), []);
  const stoneTex = sharedTex.stoneWalk;
  const plazaStoneTex = sharedTex.stonePlaza;
  const walnutTex = sharedTex.walnut;
  const plasterTex = sharedTex.plaster;
  const barkTex = sharedTex.bark;
  const forestLeafTex = sharedTex.forestLeaf;
  const screenTex = useMemo(() => createProjectScreenTextures(), []);

  const skillBoardTextures = useMemo(
    () =>
      GREENHOUSE_BOARDS.map((b) => {
        const cat = SKILL_CATEGORIES.find((c) => c.id === b.id);
        return screenTex.greenhouseBoard(
          cat?.title ?? b.id,
          cat?.items.map((i) => i.name) ?? []
        );
      }),
    [screenTex]
  );

  useEffect(() => {
    return () => {
      screenTex.dispose();
    };
  }, [screenTex]);

  const greenhouseLampsRef = useRef<THREE.Group>(null);
  const forestCanopyRef = useRef<THREE.Group>(null);

  // Rolling forest terrain & vertical-bark tree trunks matching the opening world
  const worldGeos = useMemo(() => {
    const terrainGeo = new THREE.PlaneGeometry(80, 190, 56, 72);
    terrainGeo.rotateX(-Math.PI / 2);
    const attr = terrainGeo.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      const x = attr.getX(i);
      const z = attr.getZ(i);
      const absX = Math.abs(x);
      const corridorMask = Math.max(0, Math.min(1, (absX - 5.5) / 10));
      const ridge =
        (Math.sin(z * 0.06 + x * 0.08) * 1.6 +
          Math.cos(z * 0.03 - x * 0.1) * 1.4 +
          absX * 0.14) *
        corridorMask;
      attr.setY(i, -0.06 + ridge);
    }
    terrainGeo.computeVertexNormals();

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.06, 1.3, 0.03),
      new THREE.Vector3(-0.04, 2.6, -0.03),
      new THREE.Vector3(0.02, 3.6, 0.01),
    ]);
    const trunkGeo = new THREE.TubeGeometry(trunkCurve, 12, 0.11, 10, false);

    return { terrainGeo, trunkGeo };
  }, []);

  useEffect(() => {
    return () => {
      worldGeos.terrainGeo.dispose();
      worldGeos.trunkGeo.dispose();
    };
  }, [worldGeos]);

  // Split 38 estate trees into 8 swaying foreground trees + 30 instanced estate trees
  const { heroEstateTrees, bgEstateTrees, estateCanopyGeo } = useMemo(() => {
    const trees: { x: number; z: number; scale: number; rotY: number; phase: number }[] = [];
    for (let i = 0; i < 38; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -16 - i * 4.05;
      const x = side * (5.2 + seeded(i * 4 + 2) * 4.8);
      trees.push({
        x,
        z,
        scale: 0.78 + seeded(i * 4 + 3) * 0.52,
        rotY: seeded(i * 4 + 4) * Math.PI * 2,
        phase: seeded(i * 4 + 5) * Math.PI * 2,
      });
    }
    return {
      heroEstateTrees: trees.slice(0, 8),
      bgEstateTrees: trees.slice(8),
      estateCanopyGeo: new THREE.PlaneGeometry(2.4, 2.4),
    };
  }, []);

  const estateBgTrunksRef = useRef<THREE.InstancedMesh>(null);
  const estateBgCanopiesRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (!estateBgTrunksRef.current || !estateBgCanopiesRef.current) return;
    const dummy = new THREE.Object3D();
    const offsets: { pos: [number, number, number]; rot: [number, number, number] }[] = [
      { pos: [0, 3.3, 0], rot: [0.1, 0.2, 0] },
      { pos: [0.3, 2.9, 0.15], rot: [0.15, 1.4, 0] },
      { pos: [-0.28, 2.85, -0.15], rot: [-0.15, 2.4, 0] },
    ];
    let cIdx = 0;
    bgEstateTrees.forEach((tree, tIdx) => {
      dummy.position.set(tree.x, 0, tree.z);
      dummy.rotation.set(0, tree.rotY, 0);
      dummy.scale.setScalar(tree.scale);
      dummy.updateMatrix();
      estateBgTrunksRef.current!.setMatrixAt(tIdx, dummy.matrix);

      offsets.forEach((off) => {
        const local = new THREE.Object3D();
        local.position.set(off.pos[0], off.pos[1], off.pos[2]);
        local.rotation.set(off.rot[0], off.rot[1], off.rot[2]);
        local.updateMatrix();
        estateBgCanopiesRef.current!.setMatrixAt(
          cIdx++,
          dummy.matrix.clone().multiply(local.matrix)
        );
      });
    });
    estateBgTrunksRef.current.instanceMatrix.needsUpdate = true;
    estateBgCanopiesRef.current.instanceMatrix.needsUpdate = true;
  }, [bgEstateTrees]);

  useEffect(() => {
    return () => estateCanopyGeo.dispose();
  }, [estateCanopyGeo]);

  useFrame((state, delta) => {
    if (!activeRef.current) return;
    const t = state.clock.getElapsedTime();
    const hoveredSkill = activeSkillRef.current;

    // Subtle warm brass reading light response when hovering a skill board
    if (greenhouseLampsRef.current) {
      greenhouseLampsRef.current.children.forEach((group, i) => {
        const lamp = group.getObjectByName("boardLight") as THREE.PointLight | undefined;
        if (lamp) {
          const isMatch = hoveredSkill === GREENHOUSE_BOARDS[i]?.id;
          lamp.intensity = THREE.MathUtils.lerp(
            lamp.intensity,
            isMatch ? 1.4 : 0.35,
            1 - Math.exp(-delta * 8)
          );
        }
      });
    }

    if (reducedMotion) return;

    // Subtle natural forest wind sway on foreground trees
    if (forestCanopyRef.current) {
      forestCanopyRef.current.children.forEach((treeObj, idx) => {
        const cfg = heroEstateTrees[idx];
        if (!cfg) return;
        treeObj.rotation.z = Math.sin(t * 0.42 + cfg.phase) * 0.01;
      });
    }
  });

  return (
    <group>
      {/* Unified Morning-to-Afternoon Sunlit Forest Sky */}
      <Sky
        distance={450}
        sunPosition={[-20, 7.5, -95]}
        turbidity={3.2}
        rayleigh={0.55}
        mieCoefficient={0.003}
        mieDirectionalG={0.8}
      />

      {/* Consistent Natural Sunlight & Soft Bounce Lighting */}
      <ambientLight intensity={0.38} color="#F5EDE0" />
      <hemisphereLight args={["#F5E5C8", "#2B3D2C", 0.55]} />
      <directionalLight
        position={[-18, 16, -55]}
        intensity={2.0}
        color="#FFE2B3"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={5}
        shadow-camera-far={185}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-bias={-0.0004}
      />

      {/* Rolling Lush Forest Floor */}
      <mesh geometry={worldGeos.terrainGeo} position={[0, 0, -90]} receiveShadow>
        <meshStandardMaterial color="#344B32" roughness={0.94} />
      </mesh>

      {/* Continuous Stone Garden Walkway Connecting Every Space */}
      <mesh position={[0, 0.015, -90]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.4, 162]} />
        <meshStandardMaterial
          map={stoneTex.map}
          bumpMap={stoneTex.bumpMap}
          bumpScale={0.014}
          roughnessMap={stoneTex.roughnessMap}
          roughness={0.76}
        />
      </mesh>
      <mesh position={[-1.78, 0.05, -90]} receiveShadow>
        <boxGeometry args={[0.16, 0.08, 162]} />
        <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
      </mesh>
      <mesh position={[1.78, 0.05, -90]} receiveShadow>
        <boxGeometry args={[0.16, 0.08, 162]} />
        <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
      </mesh>

      {/* Lush Foreground + Instanced Estate Trees */}
      <group ref={forestCanopyRef}>
        {heroEstateTrees.map((tree, idx) => (
          <group
            key={idx}
            position={[tree.x, 0, tree.z]}
            scale={tree.scale}
            rotation={[0, tree.rotY, 0]}
          >
            <mesh geometry={worldGeos.trunkGeo} castShadow>
              <meshStandardMaterial
                map={barkTex.map}
                bumpMap={barkTex.bumpMap}
                bumpScale={0.03}
                roughness={0.92}
              />
            </mesh>
            {[
              { pos: [0, 3.3, 0] as [number, number, number], rot: [0.1, 0.2, 0] as [number, number, number] },
              { pos: [0.3, 2.9, 0.15] as [number, number, number], rot: [0.15, 1.4, 0] as [number, number, number] },
              { pos: [-0.28, 2.85, -0.15] as [number, number, number], rot: [-0.15, 2.4, 0] as [number, number, number] },
            ].map((c, ci) => (
              <mesh key={ci} position={c.pos} rotation={c.rot}>
                <planeGeometry args={[2.4, 2.4]} />
                <meshStandardMaterial
                  map={forestLeafTex.map}
                  alphaTest={0.42}
                  side={THREE.DoubleSide}
                  roughness={0.8}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <instancedMesh
        ref={estateBgTrunksRef}
        args={[worldGeos.trunkGeo, undefined, bgEstateTrees.length]}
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
        ref={estateBgCanopiesRef}
        args={[estateCanopyGeo, undefined, bgEstateTrees.length * 3]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          map={forestLeafTex.map}
          alphaTest={0.42}
          side={THREE.DoubleSide}
          roughness={0.8}
        />
      </instancedMesh>

      {/* ==================== 1. ABOUT ME — THE STUDY VERANDA (z = -29) ==================== */}
      <group position={[0, 0, -29]}>
        <RoundedBox args={[8.8, 0.16, 7.6]} radius={0.03} position={[0, 0.08, 0]} receiveShadow>
          <meshStandardMaterial
            map={plazaStoneTex.map}
            bumpMap={plazaStoneTex.bumpMap}
            bumpScale={0.014}
            roughness={0.74}
          />
        </RoundedBox>
        {/* Timber Veranda Posts & Pergola Beams */}
        {[-3.4, 3.4].map((px, pi) => (
          <group key={pi}>
            <mesh position={[px, 1.85, -2.5]} castShadow>
              <boxGeometry args={[0.22, 3.5, 0.22]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
            <mesh position={[px, 1.85, 2.5]} castShadow>
              <boxGeometry args={[0.22, 3.5, 0.22]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
          </group>
        ))}
        {[-2.2, -1.1, 0, 1.1, 2.2].map((pz, bi) => (
          <mesh key={bi} position={[0, 3.65, pz]} castShadow>
            <boxGeometry args={[7.4, 0.14, 0.14]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
          </mesh>
        ))}
        {/* Veranda Wooden Reading Bench & Potted Ferns */}
        <RoundedBox args={[2.1, 0.08, 0.56]} radius={0.02} position={[-2.1, 0.48, -1.5]} castShadow>
          <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
        </RoundedBox>
        <mesh position={[-2.9, 0.24, -1.5]} castShadow>
          <boxGeometry args={[0.12, 0.44, 0.48]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
        </mesh>
        <mesh position={[-1.3, 0.24, -1.5]} castShadow>
          <boxGeometry args={[0.12, 0.44, 0.48]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
        </mesh>
        {[
          [2.7, -1.8],
          [-2.8, 1.9],
        ].map(([px, pz], pi) => (
          <group key={pi} position={[px, 0.16, pz]}>
            <mesh position={[0, 0.2, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.17, 0.4, 20]} />
              <meshStandardMaterial color="#C8BEA9" roughness={0.75} />
            </mesh>
            {[0, 1, 2].map((li) => (
              <mesh key={li} position={[0, 0.65, 0]} rotation={[0.15, li * 1.05, 0]}>
                <planeGeometry args={[0.72, 0.72]} />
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

      {/* ==================== 2. SKILLS — THE BOTANICAL GREENHOUSE (z = -44 .. -55) ==================== */}
      <group>
        {/* Architectural Steel, Timber & Glass Greenhouse Structure */}
        {[-44.2, -46.8, -49.4, -52.0, -54.6].map((gz, idx) => (
          <group key={idx} position={[0, 0, gz]}>
            <mesh position={[-4.0, 1.75, 0]} castShadow>
              <boxGeometry args={[0.16, 3.5, 0.16]} />
              <meshStandardMaterial color="#27322A" metalness={0.55} roughness={0.42} />
            </mesh>
            <mesh position={[4.0, 1.75, 0]} castShadow>
              <boxGeometry args={[0.16, 3.5, 0.16]} />
              <meshStandardMaterial color="#27322A" metalness={0.55} roughness={0.42} />
            </mesh>
            <mesh position={[0, 3.55, 0]} castShadow>
              <boxGeometry args={[8.3, 0.16, 0.16]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
            </mesh>
            <mesh position={[0, 3.62, 1.2]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[7.8, 2.3]} />
              <meshPhysicalMaterial color="#F2F6EE" transparent opacity={0.14} roughness={0.08} />
            </mesh>
          </group>
        ))}

        {/* Lush Greenhouse Potting Benches & Planter Greenery */}
        {[-2.85, 2.85].map((bx, bi) => (
          <group key={bi} position={[bx, 0, -49.5]}>
            <RoundedBox args={[0.95, 0.08, 9.6]} radius={0.02} position={[0, 0.72, 0]} castShadow receiveShadow>
              <meshStandardMaterial map={walnutTex.map} roughness={0.64} />
            </RoundedBox>
            {[-4.2, -1.4, 1.4, 4.2].map((lz, li) => (
              <mesh key={li} position={[0, 0.36, lz]} castShadow>
                <boxGeometry args={[0.1, 0.72, 0.1]} />
                <meshStandardMaterial color="#27322A" metalness={0.5} roughness={0.45} />
              </mesh>
            ))}
            {[-3.6, -1.1, 1.2, 3.5].map((pz, pi) => (
              <group key={pi} position={[bi === 0 ? -0.22 : 0.22, 0.76, pz]}>
                <mesh position={[0, 0.09, 0]} castShadow>
                  <cylinderGeometry args={[0.13, 0.1, 0.18, 16]} />
                  <meshStandardMaterial color="#B57A5C" roughness={0.78} />
                </mesh>
                <mesh position={[0, 0.28, 0]} rotation={[0.15, pi * 0.9, 0]}>
                  <planeGeometry args={[0.42, 0.42]} />
                  <meshStandardMaterial
                    map={forestLeafTex.map}
                    alphaTest={0.42}
                    side={THREE.DoubleSide}
                    roughness={0.75}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* 6 Framed Architectural Skill Display Boards (Grounded on Greenhouse Benches) */}
        <group ref={greenhouseLampsRef}>
          {GREENHOUSE_BOARDS.map((board, idx) => (
            <group key={board.id} position={[board.x, 0.76, board.z]} rotation={[0, board.rotY, 0]}>
              <RoundedBox args={[0.96, 0.72, 0.05]} radius={0.015} position={[0, 0.44, 0]} castShadow>
                <meshStandardMaterial map={walnutTex.map} roughness={0.56} />
              </RoundedBox>
              <mesh position={[0, 0.44, 0.028]}>
                <planeGeometry args={[0.88, 0.64]} />
                <meshStandardMaterial
                  map={skillBoardTextures[idx]}
                  roughness={0.48}
                />
              </mesh>
              <pointLight
                name="boardLight"
                position={[0, 0.88, 0.25]}
                intensity={0.35}
                distance={2.2}
                color="#FFE3AA"
              />
            </group>
          ))}
        </group>
      </group>

      {/* ==================== 3. PROJECTS — THE CREATIVE WORKSPACE WING (z = -66 .. -114) ==================== */}
      {/* Continuous timber-and-plaster studio architecture connecting all 3 project workstations */}

      {/* 3A. CareerPilot AI Workstation (z = -70.5) */}
      <group position={[0, 0, -70.5]}>
        <RoundedBox args={[8.8, 0.16, 7.8]} radius={0.03} position={[0, 0.08, 0]} receiveShadow>
          <meshStandardMaterial map={plazaStoneTex.map} roughness={0.72} />
        </RoundedBox>
        {/* Outer flank wall + open corridor on the left/center so camera travels unobstructed */}
        <mesh position={[-4.2, 1.8, 0]} receiveShadow>
          <boxGeometry args={[0.22, 3.4, 7.4]} />
          <meshStandardMaterial map={plasterTex.map} roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.6, 0]} castShadow>
          <boxGeometry args={[8.8, 0.14, 7.6]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
        </mesh>

        {/* Angled Right-Side Studio Partition Wall & Architectural Display Board for CareerPilot AI */}
        <group position={[2.85, 0.16, -1.1]} rotation={[0, -0.48, 0]}>
          <mesh position={[0, 1.62, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.0, 3.24, 0.22]} />
            <meshStandardMaterial map={plasterTex.map} roughness={0.88} />
          </mesh>
          <group position={[0, 1.88, 0.14]}>
            <RoundedBox args={[2.35, 1.48, 0.06]} radius={0.015} castShadow>
              <meshStandardMaterial map={walnutTex.map} roughness={0.55} />
            </RoundedBox>
            <mesh position={[0, 0, 0.034]}>
              <planeGeometry args={[2.22, 1.36]} />
              <meshStandardMaterial
                map={screenTex.careerPilotBoard}
                emissiveMap={screenTex.careerPilotBoard}
                emissive="#FFFFFF"
                emissiveIntensity={0.32}
                roughness={0.5}
              />
            </mesh>
          </group>
        </group>

        {/* Angled Walnut Workstation Desk + Resume Folio + Monitor showing CareerPilot AI */}
        <group position={[1.9, 0.16, -0.1]} rotation={[0, -0.48, 0]}>
          <RoundedBox args={[2.2, 0.05, 0.94]} radius={0.012} position={[0, 0.74, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.55} />
          </RoundedBox>
          {[-0.96, 0.96].map((lx, li) => (
            <mesh key={li} position={[lx, 0.37, 0]} castShadow>
              <boxGeometry args={[0.06, 0.74, 0.8]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, 0.88, -0.25]} castShadow>
            <boxGeometry args={[0.08, 0.24, 0.06]} />
            <meshStandardMaterial color="#252B26" metalness={0.6} roughness={0.35} />
          </mesh>
          <RoundedBox args={[1.08, 0.66, 0.035]} radius={0.008} position={[0, 1.15, -0.22]} castShadow>
            <meshStandardMaterial color="#1A201C" roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, 1.15, -0.20]}>
            <planeGeometry args={[1.02, 0.60]} />
            <meshStandardMaterial
              map={screenTex.careerPilot}
              emissiveMap={screenTex.careerPilot}
              emissive="#FFFFFF"
              emissiveIntensity={0.48}
              roughness={0.48}
            />
          </mesh>
          <mesh position={[-0.72, 0.774, 0.16]} rotation={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.24, 0.016, 0.32]} />
            <meshStandardMaterial color="#EFE8D8" roughness={0.85} />
          </mesh>
          <mesh position={[-0.72, 0.785, 0.16]} rotation={[0, 0.12, 0]}>
            <planeGeometry args={[0.18, 0.04]} />
            <meshStandardMaterial color="#3A5942" roughness={0.7} />
          </mesh>
          <mesh position={[0.76, 0.785, 0.16]} castShadow>
            <boxGeometry args={[0.24, 0.04, 0.18]} />
            <meshStandardMaterial color="#2E4735" roughness={0.78} />
          </mesh>
          <mesh position={[0.74, 0.88, -0.15]} castShadow>
            <cylinderGeometry args={[0.02, 0.07, 0.25, 16]} />
            <meshStandardMaterial color="#B58E52" metalness={0.75} roughness={0.3} />
          </mesh>
          <RoundedBox args={[0.48, 0.06, 0.46]} radius={0.02} position={[0, 0.46, 0.65]} castShadow>
            <meshStandardMaterial color="#D4C7B2" roughness={0.85} />
          </RoundedBox>
          <RoundedBox args={[0.46, 0.36, 0.05]} radius={0.02} position={[0, 0.7, 0.86]} castShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
          </RoundedBox>
        </group>
      </group>

      {/* 3B. DataVex Research Desk — LEFT SIDE (z = -90) */}
      <group position={[0, 0, -90]}>
        <RoundedBox args={[8.8, 0.16, 7.8]} radius={0.03} position={[0, 0.08, 0]} receiveShadow>
          <meshStandardMaterial map={plazaStoneTex.map} roughness={0.72} />
        </RoundedBox>
        <mesh position={[4.2, 1.8, 0]} receiveShadow>
          <boxGeometry args={[0.22, 3.4, 7.4]} />
          <meshStandardMaterial map={plasterTex.map} roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.6, 0]} castShadow>
          <boxGeometry args={[8.8, 0.14, 7.6]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
        </mesh>

        {/* Angled Left-Side Studio Partition Wall & Display Board for DataVex Multi-Agent Pipeline */}
        <group position={[-2.85, 0.16, -1.1]} rotation={[0, 0.48, 0]}>
          <mesh position={[0, 1.62, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.0, 3.24, 0.22]} />
            <meshStandardMaterial map={plasterTex.map} roughness={0.88} />
          </mesh>
          <group position={[0, 1.88, 0.14]}>
            <RoundedBox args={[2.35, 1.48, 0.06]} radius={0.015} castShadow>
              <meshStandardMaterial map={walnutTex.map} roughness={0.55} />
            </RoundedBox>
            <mesh position={[0, 0, 0.034]}>
              <planeGeometry args={[2.22, 1.36]} />
              <meshStandardMaterial
                map={screenTex.dataVexBoard}
                emissiveMap={screenTex.dataVexBoard}
                emissive="#FFFFFF"
                emissiveIntensity={0.32}
                roughness={0.5}
              />
            </mesh>
          </group>
        </group>

        {/* Angled Left-Side Research Desk with Dual Displays showing DataVex Interface */}
        <group position={[-1.9, 0.16, -0.1]} rotation={[0, 0.48, 0]}>
          <RoundedBox args={[2.35, 0.05, 0.96]} radius={0.012} position={[0, 0.74, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.55} />
          </RoundedBox>
          {[-1.0, 1.0].map((lx, li) => (
            <mesh key={li} position={[lx, 0.37, 0]} castShadow>
              <boxGeometry args={[0.06, 0.74, 0.82]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
          ))}
          <RoundedBox args={[1.05, 0.64, 0.035]} radius={0.008} position={[-0.24, 1.14, -0.22]} rotation={[0, 0.1, 0]} castShadow>
            <meshStandardMaterial color="#1A201C" roughness={0.35} />
          </RoundedBox>
          <mesh position={[-0.238, 1.14, -0.20]} rotation={[0, 0.1, 0]}>
            <planeGeometry args={[0.99, 0.58]} />
            <meshStandardMaterial
              map={screenTex.dataVex}
              emissiveMap={screenTex.dataVex}
              emissive="#FFFFFF"
              emissiveIntensity={0.48}
              roughness={0.48}
            />
          </mesh>
          <RoundedBox args={[0.68, 0.52, 0.032]} radius={0.008} position={[0.68, 1.08, -0.15]} rotation={[0, -0.25, 0]} castShadow>
            <meshStandardMaterial color="#1A201C" roughness={0.35} />
          </RoundedBox>
          <mesh position={[0.674, 1.08, -0.132]} rotation={[0, -0.25, 0]}>
            <planeGeometry args={[0.63, 0.47]} />
            <meshStandardMaterial
              map={screenTex.dataVex}
              emissiveMap={screenTex.dataVex}
              emissive="#FFFFFF"
              emissiveIntensity={0.42}
              roughness={0.5}
            />
          </mesh>
          <mesh position={[-0.92, 0.8, 0.18]} castShadow>
            <boxGeometry args={[0.24, 0.06, 0.28]} />
            <meshStandardMaterial color="#2D4635" roughness={0.78} />
          </mesh>
          <RoundedBox args={[0.24, 0.012, 0.18]} radius={0.004} position={[0.15, 0.774, 0.22]} castShadow>
            <meshStandardMaterial color="#252B26" roughness={0.4} />
          </RoundedBox>
          <mesh position={[0.85, 0.81, 0.2]} castShadow>
            <cylinderGeometry args={[0.04, 0.035, 0.08, 18]} />
            <meshStandardMaterial color="#EAE1D0" roughness={0.32} />
          </mesh>
        </group>
      </group>

      {/* 3C. Vector-Driven DMS Archive & Library Workspace (z = -109.5) */}
      <group position={[0, 0, -109.5]}>
        <RoundedBox args={[8.8, 0.16, 7.8]} radius={0.03} position={[0, 0.08, 0]} receiveShadow>
          <meshStandardMaterial map={plazaStoneTex.map} roughness={0.72} />
        </RoundedBox>
        <mesh position={[-4.2, 1.8, 0]} receiveShadow>
          <boxGeometry args={[0.22, 3.4, 7.4]} />
          <meshStandardMaterial map={plasterTex.map} roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.6, 0]} castShadow>
          <boxGeometry args={[8.8, 0.14, 7.6]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
        </mesh>

        {/* Angled Right-Side Studio Partition Wall & Architectural Display Board for KMRL DMS */}
        <group position={[2.85, 0.16, -1.1]} rotation={[0, -0.48, 0]}>
          <mesh position={[0, 1.62, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.0, 3.24, 0.22]} />
            <meshStandardMaterial map={plasterTex.map} roughness={0.88} />
          </mesh>
          <group position={[0, 1.88, 0.14]}>
            <RoundedBox args={[2.35, 1.48, 0.06]} radius={0.015} castShadow>
              <meshStandardMaterial map={walnutTex.map} roughness={0.55} />
            </RoundedBox>
            <mesh position={[0, 0, 0.034]}>
              <planeGeometry args={[2.22, 1.36]} />
              <meshStandardMaterial
                map={screenTex.vectorDmsBoard}
                emissiveMap={screenTex.vectorDmsBoard}
                emissive="#FFFFFF"
                emissiveIntensity={0.32}
                roughness={0.5}
              />
            </mesh>
          </group>
        </group>

        {/* Organized Walnut Archive Bookshelves flanking outer bays */}
        {[
          { x: -3.4, z: -0.4, flip: 1 },
          { x: 3.75, z: 1.25, flip: -1 },
        ].map((shelf, li) => (
          <group key={li} position={[shelf.x, 0.16, shelf.z]}>
            <mesh position={[0, 1.25, -0.14]} castShadow>
              <boxGeometry args={[0.06, 2.5, 2.4]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
            {[0.5, 1.15, 1.8].map((sy, si) => (
              <group key={si} position={[0, sy, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.42, 0.035, 2.3]} />
                  <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
                </mesh>
                {[-0.85, -0.45, -0.05, 0.35, 0.75].map((bz, bi) => (
                  <mesh key={bi} position={[shelf.flip * 0.06, 0.16, bz]} castShadow>
                    <boxGeometry args={[0.24, 0.28, 0.08]} />
                    <meshStandardMaterial
                      color={["#2E4735", "#CFC3AE", "#7D5238", "#3D5642"][(si + bi) % 4]}
                      roughness={0.78}
                    />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        ))}

        {/* Angled Central Archive Terminal Desk with OCR Scanner + KMRL Monitor */}
        <group position={[1.9, 0.16, -0.1]} rotation={[0, -0.48, 0]}>
          <RoundedBox args={[2.15, 0.05, 0.92]} radius={0.012} position={[0, 0.74, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.55} />
          </RoundedBox>
          {[-0.9, 0.9].map((lx, li) => (
            <mesh key={li} position={[lx, 0.37, 0]} castShadow>
              <boxGeometry args={[0.06, 0.74, 0.76]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
          ))}
          <RoundedBox args={[1.08, 0.66, 0.035]} radius={0.008} position={[-0.1, 1.15, -0.22]} castShadow>
            <meshStandardMaterial color="#1A201C" roughness={0.35} />
          </RoundedBox>
          <mesh position={[-0.1, 1.15, -0.20]}>
            <planeGeometry args={[1.02, 0.60]} />
            <meshStandardMaterial
              map={screenTex.vectorDms}
              emissiveMap={screenTex.vectorDms}
              emissive="#FFFFFF"
              emissiveIntensity={0.48}
              roughness={0.48}
            />
          </mesh>
          <RoundedBox args={[0.38, 0.045, 0.46]} radius={0.008} position={[0.74, 0.785, 0.04]} castShadow>
            <meshStandardMaterial color="#272D29" roughness={0.45} metalness={0.35} />
          </RoundedBox>
          <mesh position={[0.74, 0.812, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.24, 0.32]} />
            <meshStandardMaterial color="#EFE9DB" roughness={0.85} />
          </mesh>
          <mesh position={[-0.78, 0.78, 0.14]} castShadow>
            <boxGeometry args={[0.26, 0.035, 0.32]} />
            <meshStandardMaterial color="#D8CEBA" roughness={0.82} />
          </mesh>
          <mesh position={[-0.77, 0.815, 0.15]} rotation={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.25, 0.03, 0.3]} />
            <meshStandardMaterial color="#38533F" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* ==================== 4. EXPERIENCE — THE GARDEN WALKWAY (z = -123 .. -132) ==================== */}
      <group>
        {[-123.5, -127.0, -130.5].map((wz, i) => (
          <group key={i} position={[0, 0, wz]}>
            <RoundedBox args={[0.45, 0.65, 2.8]} radius={0.03} position={[-2.95, 0.32, 0]} receiveShadow castShadow>
              <meshStandardMaterial map={plazaStoneTex.map} roughness={0.78} />
            </RoundedBox>
            <RoundedBox args={[0.45, 0.65, 2.8]} radius={0.03} position={[2.95, 0.32, 0]} receiveShadow castShadow>
              <meshStandardMaterial map={plazaStoneTex.map} roughness={0.78} />
            </RoundedBox>
            <mesh position={[-2.95, 1.85, 0]} castShadow>
              <boxGeometry args={[0.18, 2.8, 0.18]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
            </mesh>
            <mesh position={[2.95, 1.85, 0]} castShadow>
              <boxGeometry args={[0.18, 2.8, 0.18]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
            </mesh>
            <mesh position={[0, 3.28, 0]} castShadow>
              <boxGeometry args={[6.3, 0.14, 0.16]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
            </mesh>
          </group>
        ))}

        {/* Framed Outdoor SOSC & DevHost Exhibition Board placed cleanly IN FRONT of the left pergola pillars */}
        <group position={[-1.45, 0, -127.2]} rotation={[0, 0.42, 0]}>
          {/* Support posts tucked cleanly BEHIND the frame (z = -0.075) so they never overlap the board face */}
          <mesh position={[-0.76, 0.72, -0.075]} castShadow>
            <boxGeometry args={[0.09, 1.44, 0.08]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
          </mesh>
          <mesh position={[0.76, 0.72, -0.075]} castShadow>
            <boxGeometry args={[0.09, 1.44, 0.08]} />
            <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
          </mesh>
          <RoundedBox args={[2.0, 1.26, 0.06]} radius={0.015} position={[0, 1.94, 0]} castShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.56} />
          </RoundedBox>
          <mesh position={[0, 1.94, 0.034]}>
            <planeGeometry args={[1.88, 1.14]} />
            <meshStandardMaterial
              map={screenTex.experienceBoard}
              emissiveMap={screenTex.experienceBoard}
              emissive="#FFFFFF"
              emissiveIntensity={0.28}
              roughness={0.52}
            />
          </mesh>
        </group>
      </group>

      {/* ==================== 5. ACHIEVEMENTS & VOLUNTEERING — GARDEN COURTYARD (z = -144) ==================== */}
      <group position={[0, 0, -144]}>
        <RoundedBox args={[9.2, 0.16, 8.2]} radius={0.03} position={[0, 0.08, 0]} receiveShadow>
          <meshStandardMaterial
            map={plazaStoneTex.map}
            bumpMap={plazaStoneTex.bumpMap}
            bumpScale={0.014}
            roughness={0.74}
          />
        </RoundedBox>
        {/* Framed Stone-and-Walnut Courtyard Plaque displaying Achievements & Community */}
        <group position={[1.85, 0.16, -2.2]} rotation={[0, -0.42, 0]}>
          <RoundedBox args={[2.35, 0.76, 0.35]} radius={0.02} position={[0, 0.38, 0]} castShadow>
            <meshStandardMaterial map={plazaStoneTex.map} roughness={0.74} />
          </RoundedBox>
          <RoundedBox args={[2.22, 1.38, 0.07]} radius={0.015} position={[0, 1.48, 0]} castShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.56} />
          </RoundedBox>
          <mesh position={[0, 1.48, 0.038]}>
            <planeGeometry args={[2.1, 1.26]} />
            <meshStandardMaterial
              map={screenTex.courtyardBoard}
              emissiveMap={screenTex.courtyardBoard}
              emissive="#FFFFFF"
              emissiveIntensity={0.3}
              roughness={0.5}
            />
          </mesh>
        </group>
        {[-2.9, 2.9].map((bx, bi) => (
          <group key={bi} position={[bx, 0.16, -0.6]}>
            <RoundedBox args={[0.62, 0.44, 2.2]} radius={0.03} position={[0, 0.22, 0]} castShadow receiveShadow>
              <meshStandardMaterial map={plazaStoneTex.map} roughness={0.72} />
            </RoundedBox>
          </group>
        ))}
        {[-3.4, 3.4].map((px, pi) => (
          <group key={pi} position={[px, 0.16, -2.8]}>
            <mesh position={[0, 0.24, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.22, 0.48, 20]} />
              <meshStandardMaterial color="#C8BEA9" roughness={0.75} />
            </mesh>
            {[0, 1, 2].map((li) => (
              <mesh key={li} position={[0, 0.78, 0]} rotation={[0.12, li * 1.05, 0]}>
                <planeGeometry args={[0.92, 0.92]} />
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

      {/* ==================== 6. RETURN TIMBER BREEZEWAY TO THE STUDY (z = -161.5) ==================== */}
      <group position={[0, 0, -161.5]}>
        <RoundedBox args={[5.4, 0.16, 2.8]} radius={0.03} position={[0, 0.08, 0]} receiveShadow>
          <meshStandardMaterial map={plazaStoneTex.map} roughness={0.74} />
        </RoundedBox>
        <mesh position={[-2.1, 1.75, 0]} castShadow>
          <boxGeometry args={[0.28, 3.5, 0.28]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
        </mesh>
        <mesh position={[2.1, 1.75, 0]} castShadow>
          <boxGeometry args={[0.28, 3.5, 0.28]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
        </mesh>
        <mesh position={[0, 3.56, 0]} castShadow>
          <boxGeometry args={[4.7, 0.24, 0.36]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
});
