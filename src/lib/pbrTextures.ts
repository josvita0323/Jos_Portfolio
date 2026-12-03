import * as THREE from "three";

export interface PBRMapSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface AlphaFoliageMap {
  map: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function pseudo(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Fast 256x256 procedural timber wood grain with bump & satin roughness maps.
 */
export function createWoodTextures(
  tone: "walnut" | "oak" = "walnut",
  repeatX = 2,
  repeatY = 2
): PBRMapSet {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  const base =
    tone === "walnut"
      ? { r: 102, g: 68, b: 44 }
      : { r: 152, g: 112, b: 74 };
  const dark =
    tone === "walnut"
      ? { r: 58, g: 37, b: 23 }
      : { r: 106, g: 75, b: 46 };

  const imgCol = ctxCol.createImageData(size, size);
  const imgBump = ctxBump.createImageData(size, size);
  const imgRough = ctxRough.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    const nySin = Math.sin(ny * 14);
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = x / size;

      const warp = Math.sin(ny * Math.PI * 2 + Math.sin(nx * 3) * 0.25) * 0.16;
      const ring = Math.sin((nx * 8 + warp) * Math.PI * 2) * 0.5 + 0.5;
      const fiber = Math.sin(nx * 140 + nySin * 1.4) * 0.5 + 0.5;
      const pore = ((x * 73 + y * 1317) & 31) === 0 ? -0.14 : 0;

      const mix = Math.min(1, Math.max(0, ring * 0.24 + fiber * 0.45 + pore + 0.22));

      imgCol.data[idx] = Math.round(dark.r + (base.r - dark.r) * mix);
      imgCol.data[idx + 1] = Math.round(dark.g + (base.g - dark.g) * mix);
      imgCol.data[idx + 2] = Math.round(dark.b + (base.b - dark.b) * mix);
      imgCol.data[idx + 3] = 255;

      const bVal = Math.round(120 + (fiber * 0.6 + pore) * 110);
      imgBump.data[idx] = bVal;
      imgBump.data[idx + 1] = bVal;
      imgBump.data[idx + 2] = bVal;
      imgBump.data[idx + 3] = 255;

      const rVal = Math.round(98 + (1 - mix) * 60);
      imgRough.data[idx] = rVal;
      imgRough.data[idx + 1] = rVal;
      imgRough.data[idx + 2] = rVal;
      imgRough.data[idx + 3] = 255;
    }
  }

  ctxCol.putImageData(imgCol, 0, 0);
  ctxBump.putImageData(imgBump, 0, 0);
  ctxRough.putImageData(imgRough, 0, 0);

  ctxCol.strokeStyle = "rgba(28, 17, 10, 0.28)";
  ctxCol.lineWidth = 1.5;
  ctxBump.strokeStyle = "rgba(35, 35, 35, 0.65)";
  ctxBump.lineWidth = 1.5;
  for (let p = 1; p < 4; p++) {
    const px = (size / 4) * p;
    ctxCol.beginPath();
    ctxCol.moveTo(px, 0);
    ctxCol.lineTo(px, size);
    ctxCol.stroke();

    ctxBump.beginPath();
    ctxBump.moveTo(px, 0);
    ctxBump.lineTo(px, size);
    ctxBump.stroke();
  }

  const map = finalizeTexture(cCol, true, repeatX, repeatY);
  const bumpMap = finalizeTexture(cBump, false, repeatX, repeatY);
  const roughnessMap = finalizeTexture(cRough, false, repeatX, repeatY);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Honed travertine / architectural limestone pavers (256x256 for fast startup).
 */
export function createStoneTextures(repeatX = 4, repeatY = 4): PBRMapSet {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#C9BEA9";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#888888";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#BEBEBE";
  ctxRough.fillRect(0, 0, size, size);

  for (let i = 0; i < 850; i++) {
    const x = pseudo(i * 3.1) * size;
    const y = pseudo(i * 7.7) * size;
    const w = 2 + pseudo(i * 11.3) * 12;
    const h = 1 + pseudo(i * 5.9) * 2.5;
    const bright = pseudo(i * 2.3) > 0.5;
    ctxCol.fillStyle = bright
      ? "rgba(235, 226, 208, 0.16)"
      : "rgba(130, 118, 98, 0.14)";
    ctxCol.fillRect(x, y, w, h);

    ctxBump.fillStyle = bright ? "rgba(165,165,165,0.2)" : "rgba(95,95,95,0.2)";
    ctxBump.fillRect(x, y, w, h);

    ctxRough.fillStyle = bright ? "rgba(165,165,165,0.22)" : "rgba(220,220,220,0.22)";
    ctxRough.fillRect(x, y, w, h);
  }

  ctxCol.strokeStyle = "rgba(95, 86, 72, 0.42)";
  ctxCol.lineWidth = 2;
  ctxBump.strokeStyle = "rgba(40, 40, 40, 0.85)";
  ctxBump.lineWidth = 2;
  for (let g = 0; g < 4; g++) {
    const pos = (size / 4) * g;
    ctxCol.strokeRect(pos, 0, size / 4, size);
    ctxBump.strokeRect(pos, 0, size / 4, size);
    ctxCol.strokeRect(0, pos, size, size / 4);
    ctxBump.strokeRect(0, pos, size, size / 4);
  }

  const map = finalizeTexture(cCol, true, repeatX, repeatY);
  const bumpMap = finalizeTexture(cBump, false, repeatX, repeatY);
  const roughnessMap = finalizeTexture(cRough, false, repeatX, repeatY);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Warm architectural lime plaster for study walls (128x128).
 */
export function createPlasterTextures(repeatX = 3, repeatY = 2): PBRMapSet {
  const size = 128;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#EAE0CF";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#808080";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#DEDEDE";
  ctxRough.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = pseudo(i * 4.3) * size;
    const y = pseudo(i * 9.1) * size;
    const r = 2 + pseudo(i * 6.7) * 9;
    ctxCol.fillStyle =
      i % 2 === 0 ? "rgba(252, 247, 238, 0.04)" : "rgba(186, 173, 152, 0.04)";
    ctxCol.beginPath();
    ctxCol.arc(x, y, r, 0, Math.PI * 2);
    ctxCol.fill();

    ctxBump.fillStyle =
      i % 2 === 0 ? "rgba(145,145,145,0.08)" : "rgba(115,115,115,0.08)";
    ctxBump.beginPath();
    ctxBump.arc(x, y, r, 0, Math.PI * 2);
    ctxBump.fill();
  }

  const map = finalizeTexture(cCol, true, repeatX, repeatY);
  const bumpMap = finalizeTexture(cBump, false, repeatX, repeatY);
  const roughnessMap = finalizeTexture(cRough, false, repeatX, repeatY);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Tactile woven / knitted textile maps (128x128).
 */
export function createFabricTextures(
  baseHex = "#C8BFA8",
  repeatX = 6,
  repeatY = 6
): PBRMapSet {
  const size = 128;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = baseHex;
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#777777";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#E6E6E6";
  ctxRough.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    ctxCol.fillStyle = y % 8 === 0 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
    ctxCol.fillRect(0, y, size, 2);
    ctxBump.fillStyle = y % 8 === 0 ? "rgba(210,210,210,0.35)" : "rgba(60,60,60,0.35)";
    ctxBump.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 4) {
    ctxCol.fillStyle = x % 8 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";
    ctxCol.fillRect(x, 0, 2, size);
    ctxBump.fillStyle = x % 8 === 0 ? "rgba(195,195,195,0.3)" : "rgba(75,75,75,0.3)";
    ctxBump.fillRect(x, 0, 2, size);
  }

  const map = finalizeTexture(cCol, true, repeatX, repeatY);
  const bumpMap = finalizeTexture(cBump, false, repeatX, repeatY);
  const roughnessMap = finalizeTexture(cRough, false, repeatX, repeatY);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Natural furrowed tree bark texture aligned along TubeGeometry U-axis (128x128).
 */
export function createBarkTextures(repeatX = 3, repeatY = 1): PBRMapSet {
  const size = 128;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#483729";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#808080";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#EFEFEF";
  ctxRough.fillRect(0, 0, size, size);

  for (let i = 0; i < 110; i++) {
    const y = pseudo(i * 2.7) * size;
    const h = 1 + pseudo(i * 5.3) * 3;
    ctxCol.fillStyle = i % 2 === 0 ? "rgba(32, 22, 15, 0.36)" : "rgba(96, 76, 56, 0.28)";
    ctxCol.fillRect(0, y, size, h);
    ctxBump.fillStyle = i % 2 === 0 ? "rgba(50,50,50,0.45)" : "rgba(185,185,185,0.4)";
    ctxBump.fillRect(0, y, size, h);
  }

  const map = finalizeTexture(cCol, true, repeatX, repeatY);
  const bumpMap = finalizeTexture(cBump, false, repeatX, repeatY);
  const roughnessMap = finalizeTexture(cRough, false, repeatX, repeatY);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Organic botanical leaf cluster cutout card texture (256x256).
 */
export function createFoliageLeafTexture(variant: "forest" | "olive" = "forest"): AlphaFoliageMap {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  const palette =
    variant === "forest"
      ? ["#2A4D30", "#38633C", "#487A4A", "#5A8E55"]
      : ["#3F5A3D", "#526F4C", "#65835B", "#7A966B"];

  ctx.strokeStyle = "#3E2F22";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size * 0.5, size * 0.94);
  ctx.quadraticCurveTo(size * 0.48, size * 0.55, size * 0.52, size * 0.16);
  ctx.stroke();

  for (let i = 0; i < 36; i++) {
    const t = i / 35;
    const cx =
      size * 0.5 +
      (pseudo(i * 4.1) - 0.5) * size * 0.62 * Math.sin(t * Math.PI * 0.85 + 0.2);
    const cy = size * (0.14 + t * 0.72);
    const rx = 14 + pseudo(i * 6.3) * 13;
    const ry = 7 + pseudo(i * 8.9) * 7;
    const rot = (pseudo(i * 11.7) - 0.5) * 2.4;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    ctx.fillStyle = palette[i % palette.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(214, 232, 180, 0.26)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.75, 0);
    ctx.lineTo(rx * 0.75, 0);
    ctx.stroke();

    ctx.restore();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;

  return {
    map,
    dispose: () => map.dispose(),
  };
}

// Singleton shared texture registry so Study & Estate reuse GPU textures without regenerating
let cachedBundle: {
  walnut: PBRMapSet;
  oakFloor: PBRMapSet;
  plaster: PBRMapSet;
  bark: PBRMapSet;
  forestLeaf: AlphaFoliageMap;
  stoneWalk: PBRMapSet;
  stonePlaza: PBRMapSet;
} | null = null;

export function getSharedWorldTextures() {
  if (!cachedBundle) {
    cachedBundle = {
      walnut: createWoodTextures("walnut", 2, 1),
      oakFloor: createWoodTextures("oak", 4, 3),
      plaster: createPlasterTextures(3, 2),
      bark: createBarkTextures(3, 1),
      forestLeaf: createFoliageLeafTexture("forest"),
      stoneWalk: createStoneTextures(3, 18),
      stonePlaza: createStoneTextures(4, 4),
    };
  }
  return cachedBundle;
}
