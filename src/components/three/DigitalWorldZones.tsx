"use client";

import React, { useEffect, useMemo, useRef } from "react";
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

export const DigitalWorldZones: React.FC<DigitalWorldZonesProps> = ({
  activeRef,
  reducedMotion,
  activeSkillRef,
}) => {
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

  // Consistent lush forest trees lining the connected property
  const estateTrees = useMemo(() => {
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
    return trees;
  }, []);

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

    // Subtle natural forest wind sway matching the opening scene
    if (forestCanopyRef.current) {
      forestCanopyRef.current.children.forEach((treeObj, idx) => {
        const cfg = estateTrees[idx];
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

      {/* Lush Forest Trees Flanking the Entire Estate */}
      <group ref={forestCanopyRef}>
        {estateTrees.map((tree, idx) => (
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
      <group position={[0.2, 0, -70.5]}>
        <RoundedBox args={[8.4, 0.16, 7.6]} radius={0.03} position={[0, 0.08, 0]} receiveShadow>
          <meshStandardMaterial map={plazaStoneTex.map} roughness={0.72} />
        </RoundedBox>
        {/* Warm plaster studio backdrop wall with forest-view window framing */}
        <mesh position={[-3.9, 1.8, 0]} receiveShadow>
          <boxGeometry args={[0.22, 3.4, 7.2]} />
          <meshStandardMaterial map={plasterTex.map} roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.6, 0]} castShadow>
          <boxGeometry args={[8.4, 0.14, 7.4]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
        </mesh>

        {/* Walnut Workstation Desk + Chair + Monitor showing CareerPilot AI */}
        <group position={[0, 0.16, -0.4]}>
          <RoundedBox args={[2.1, 0.05, 0.92]} radius={0.012} position={[0, 0.74, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.55} />
          </RoundedBox>
          {[-0.92, 0.92].map((lx, li) => (
            <mesh key={li} position={[lx, 0.37, 0]} castShadow>
              <boxGeometry args={[0.06, 0.74, 0.8]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
          ))}
          {/* Desktop Widescreen Monitor */}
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
          {/* Notebook & Desk Lamp */}
          <mesh position={[-0.68, 0.775, 0.15]} castShadow>
            <boxGeometry args={[0.24, 0.02, 0.3]} />
            <meshStandardMaterial color="#E8DFCE" roughness={0.85} />
          </mesh>
          <mesh position={[0.74, 0.88, -0.15]} castShadow>
            <cylinderGeometry args={[0.02, 0.07, 0.25, 16]} />
            <meshStandardMaterial color="#B58E52" metalness={0.75} roughness={0.3} />
          </mesh>
          {/* Study Chair */}
          <RoundedBox args={[0.48, 0.06, 0.46]} radius={0.02} position={[0, 0.46, 0.65]} castShadow>
            <meshStandardMaterial color="#D4C7B2" roughness={0.85} />
          </RoundedBox>
          <RoundedBox args={[0.46, 0.36, 0.05]} radius={0.02} position={[0, 0.7, 0.86]} castShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
          </RoundedBox>
        </group>
      </group>

      {/* 3B. DataVex Research Desk (z = -90) */}
      <group position={[-0.2, 0, -90]}>
        <RoundedBox args={[8.4, 0.16, 7.6]} radius={0.03} position={[0, 0.08, 0]} receiveShadow>
          <meshStandardMaterial map={plazaStoneTex.map} roughness={0.72} />
        </RoundedBox>
        <mesh position={[3.9, 1.8, 0]} receiveShadow>
          <boxGeometry args={[0.22, 3.4, 7.2]} />
          <meshStandardMaterial map={plasterTex.map} roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.6, 0]} castShadow>
          <boxGeometry args={[8.4, 0.14, 7.4]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
        </mesh>

        {/* Research Desk with Dual Displays showing DataVex Interface */}
        <group position={[0, 0.16, -0.4]}>
          <RoundedBox args={[2.3, 0.05, 0.96]} radius={0.012} position={[0, 0.74, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.55} />
          </RoundedBox>
          {[-1.0, 1.0].map((lx, li) => (
            <mesh key={li} position={[lx, 0.37, 0]} castShadow>
              <boxGeometry args={[0.06, 0.74, 0.82]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
          ))}
          {/* Primary Wide Monitor */}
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
          {/* Secondary Companion Screen */}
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
          {/* Research Binders & Coffee Mug */}
          <mesh position={[-0.92, 0.8, 0.18]} castShadow>
            <boxGeometry args={[0.24, 0.06, 0.28]} />
            <meshStandardMaterial color="#2D4635" roughness={0.78} />
          </mesh>
          <mesh position={[0.85, 0.81, 0.2]} castShadow>
            <cylinderGeometry args={[0.04, 0.035, 0.08, 18]} />
            <meshStandardMaterial color="#EAE1D0" roughness={0.32} />
          </mesh>
        </group>
      </group>

      {/* 3C. Vector-Driven DMS Archive & Library Workspace (z = -109.5) */}
      <group position={[0.1, 0, -109.5]}>
        <RoundedBox args={[8.6, 0.16, 7.8]} radius={0.03} position={[0, 0.08, 0]} receiveShadow>
          <meshStandardMaterial map={plazaStoneTex.map} roughness={0.72} />
        </RoundedBox>
        <mesh position={[0, 3.6, 0]} castShadow>
          <boxGeometry args={[8.6, 0.14, 7.6]} />
          <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
        </mesh>

        {/* Organized Walnut Archive Bookshelves with Physical Binders */}
        {[-2.9, 2.9].map((lx, li) => (
          <group key={li} position={[lx, 0.16, -0.6]}>
            <mesh position={[0, 1.25, -0.14]} castShadow>
              <boxGeometry args={[0.06, 2.5, 2.6]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
            {[0.5, 1.15, 1.8].map((sy, si) => (
              <group key={si} position={[0, sy, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.42, 0.035, 2.5]} />
                  <meshStandardMaterial map={walnutTex.map} roughness={0.58} />
                </mesh>
                {[-0.9, -0.5, -0.1, 0.3, 0.7, 1.0].map((bz, bi) => (
                  <mesh key={bi} position={[li === 0 ? 0.06 : -0.06, 0.16, bz]} castShadow>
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

        {/* Central Archive Terminal Desk displaying KMRL Document Search Interface */}
        <group position={[0, 0.16, -0.5]}>
          <RoundedBox args={[2.0, 0.05, 0.9]} radius={0.012} position={[0, 0.74, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={walnutTex.map} roughness={0.55} />
          </RoundedBox>
          {[-0.86, 0.86].map((lx, li) => (
            <mesh key={li} position={[lx, 0.37, 0]} castShadow>
              <boxGeometry args={[0.06, 0.74, 0.76]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.6} />
            </mesh>
          ))}
          <RoundedBox args={[1.08, 0.66, 0.035]} radius={0.008} position={[0, 1.15, -0.22]} castShadow>
            <meshStandardMaterial color="#1A201C" roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, 1.15, -0.20]}>
            <planeGeometry args={[1.02, 0.60]} />
            <meshStandardMaterial
              map={screenTex.vectorDms}
              emissiveMap={screenTex.vectorDms}
              emissive="#FFFFFF"
              emissiveIntensity={0.48}
              roughness={0.48}
            />
          </mesh>
          {/* Physical Stacked Archive Folders on Desk */}
          <mesh position={[-0.72, 0.78, 0.14]} castShadow>
            <boxGeometry args={[0.26, 0.035, 0.32]} />
            <meshStandardMaterial color="#D8CEBA" roughness={0.82} />
          </mesh>
          <mesh position={[-0.71, 0.815, 0.15]} rotation={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.25, 0.03, 0.3]} />
            <meshStandardMaterial color="#38533F" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* ==================== 4. EXPERIENCE — THE GARDEN WALKWAY (z = -123 .. -132) ==================== */}
      <group>
        {/* Low Stone Garden Retaining Walls & Timber Trellis Posts */}
        {[-123.5, -127.0, -130.5].map((wz, i) => (
          <group key={i} position={[0, 0, wz]}>
            <RoundedBox args={[0.45, 0.65, 2.8]} radius={0.03} position={[-2.35, 0.32, 0]} receiveShadow castShadow>
              <meshStandardMaterial map={plazaStoneTex.map} roughness={0.78} />
            </RoundedBox>
            <RoundedBox args={[0.45, 0.65, 2.8]} radius={0.03} position={[2.35, 0.32, 0]} receiveShadow castShadow>
              <meshStandardMaterial map={plazaStoneTex.map} roughness={0.78} />
            </RoundedBox>
            <mesh position={[-2.35, 1.85, 0]} castShadow>
              <boxGeometry args={[0.18, 2.8, 0.18]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
            </mesh>
            <mesh position={[2.35, 1.85, 0]} castShadow>
              <boxGeometry args={[0.18, 2.8, 0.18]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
            </mesh>
            <mesh position={[0, 3.28, 0]} castShadow>
              <boxGeometry args={[5.1, 0.14, 0.16]} />
              <meshStandardMaterial map={walnutTex.map} roughness={0.62} />
            </mesh>
          </group>
        ))}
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
        {/* Quiet Architectural Stone Benches & Courtyard Planters (Zero Floating Trophies) */}
        {[-2.8, 2.8].map((bx, bi) => (
          <group key={bi} position={[bx, 0.16, -0.8]}>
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
};
