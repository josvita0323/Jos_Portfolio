import * as THREE from "three";

export interface LaptopCanvasController {
  texture: THREE.CanvasTexture;
  draw: (time: number, glow: number, isOutro: boolean) => void;
  dispose: () => void;
}

/**
 * Renders a crisp, modern desktop OS & portfolio interface onto the 3D laptop screen,
 * transitioning between the live portfolio workspace (entry) and the closing message (outro).
 */
export function createLaptopScreenController(): LaptopCanvasController {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext("2d")!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;

  let lastDrawKey = "";

  function draw(time: number, glow: number, isOutro: boolean) {
    const bucket = Math.floor(time * 20);
    const key = `${isOutro ? "outro" : "entry"}_${Math.round(glow * 18)}_${bucket}`;
    if (key === lastDrawKey) return;
    lastDrawKey = key;

    const w = canvas.width;
    const h = canvas.height;

    // Warm sunlit hillside coastal sky gradient desktop wallpaper
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    if (isOutro) {
      bgGrad.addColorStop(0, "#1C241E");
      bgGrad.addColorStop(0.5, "#28352B");
      bgGrad.addColorStop(1, "#3A4435");
    } else {
      bgGrad.addColorStop(0, "#18211B");
      bgGrad.addColorStop(0.48, "#243228");
      bgGrad.addColorStop(1, "#3B4A38");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle golden-hour horizon sunlight wash
    const pulse = 0.5 + 0.5 * Math.sin(time * 1.1);
    const sun = ctx.createRadialGradient(w * 0.78, h * 0.25, 30, w * 0.78, h * 0.25, 520);
    sun.addColorStop(0, `rgba(245, 206, 138, ${0.24 + glow * 0.22 + pulse * 0.04})`);
    sun.addColorStop(0.55, `rgba(128, 162, 126, ${0.1 + glow * 0.1})`);
    sun.addColorStop(1, "rgba(24, 33, 27, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    // OS Top Menu Bar
    ctx.fillStyle = "rgba(18, 22, 19, 0.72)";
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = "rgba(244, 238, 226, 0.86)";
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Josvita OS", 24, 22);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(220, 212, 196, 0.75)";
    ctx.fillText("Portfolio Studio  •  Mangalore", w - 24, 22);

    // Main Browser Window Frame
    const wx = 54;
    const wy = 56;
    const ww = w - 108;
    const wh = h - 108;

    ctx.fillStyle = "rgba(22, 28, 24, 0.88)";
    roundRect(ctx, wx, wy, ww, wh, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(236, 226, 205, 0.2)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, wx, wy, ww, wh, 18);
    ctx.stroke();

    // Browser Chrome Bar
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    roundRect(ctx, wx, wy, ww, 46, 18);
    ctx.fill();

    ["#C97E6B", "#D9B76E", "#7FA682"].forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(wx + 28 + i * 20, wy + 23, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    // Address pill
    ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
    roundRect(ctx, wx + 130, wy + 10, 420, 26, 13);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(232, 226, 212, 0.72)";
    ctx.font = "400 13px monospace";
    ctx.fillText("https://josvita.world/a-world-of-ideas", wx + 150, wy + 28);

    if (isOutro) {
      ctx.textAlign = "center";

      ctx.fillStyle = "#DFBE7F";
      ctx.font = "600 16px system-ui, -apple-system, sans-serif";
      ctx.fillText("JOSVITA THERESA CONCESSAO", w / 2, h * 0.36);

      ctx.fillStyle = "#F7F2E8";
      ctx.font = "600 50px Georgia, serif";
      ctx.fillText("Thanks for visiting my world.", w / 2, h * 0.49);

      ctx.fillStyle = "rgba(232, 226, 212, 0.9)";
      ctx.font = "400 26px system-ui, -apple-system, sans-serif";
      ctx.fillText("Let's build something meaningful together.", w / 2, h * 0.59);

      ctx.strokeStyle = "rgba(223, 190, 127, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 140, h * 0.67);
      ctx.lineTo(w / 2 + 140, h * 0.67);
      ctx.stroke();

      ctx.fillStyle = "rgba(196, 218, 198, 0.85)";
      ctx.font = "500 17px system-ui, -apple-system, sans-serif";
      ctx.fillText("josvitatheresa@gmail.com  •  github.com/josvita0323", w / 2, h * 0.75);
    } else {
      ctx.textAlign = "left";
      ctx.fillStyle = "#9CC7A5";
      ctx.font = "600 14px system-ui, -apple-system, sans-serif";
      ctx.fillText("INTERACTIVE DEVELOPER PORTFOLIO", wx + 52, wy + 108);

      ctx.fillStyle = "#FAF6EE";
      ctx.font = "600 50px Georgia, serif";
      ctx.fillText("Josvita Theresa Concessao", wx + 52, wy + 168);

      ctx.fillStyle = "#DFBE7F";
      ctx.font = "500 22px system-ui, -apple-system, sans-serif";
      ctx.fillText("Curiosity Creates. Code Brings Ideas to Life.", wx + 52, wy + 212);

      // Editorial split layout inside laptop preview
      ctx.strokeStyle = "rgba(255, 248, 232, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(wx + 52, wy + 244);
      ctx.lineTo(wx + ww - 52, wy + 244);
      ctx.stroke();

      const chapters = [
        { k: "01", title: "About & Education", desc: "Sahyadri CSE '27  •  CGPA 8.38/10" },
        { k: "02", title: "Digital Greenhouse", desc: "Java, Python, Next.js, Spring, AWS, AI" },
        { k: "03", title: "Creations", desc: "CareerPilot AI  •  DataVex  •  Vector DMS" },
        { k: "04", title: "Journey & Honors", desc: "SOSC DevHost  •  SIH Top 10  •  LeetCode 200+" },
      ];

      chapters.forEach((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = wx + 52 + col * 536;
        const cy = wy + 278 + row * 140;
        const cw = 510;
        const ch = 118;

        ctx.fillStyle = `rgba(250, 245, 234, ${0.05 + glow * 0.05})`;
        roundRect(ctx, cx, cy, cw, ch, 12);
        ctx.fill();
        ctx.strokeStyle = `rgba(223, 190, 127, ${0.22 + glow * 0.25})`;
        ctx.lineWidth = 1;
        roundRect(ctx, cx, cy, cw, ch, 12);
        ctx.stroke();

        ctx.fillStyle = "#DFBE7F";
        ctx.font = "600 13px monospace";
        ctx.fillText(item.k, cx + 24, cy + 36);

        ctx.fillStyle = "#FAF6EE";
        ctx.font = "600 22px Georgia, serif";
        ctx.fillText(item.title, cx + 24, cy + 68);

        ctx.fillStyle = "rgba(220, 214, 200, 0.82)";
        ctx.font = "400 15px system-ui, -apple-system, sans-serif";
        ctx.fillText(item.desc, cx + 24, cy + 96);
      });

      ctx.fillStyle = `rgba(223, 190, 127, ${0.78 + pulse * 0.2})`;
      ctx.font = "500 17px system-ui, -apple-system, sans-serif";
      ctx.fillText("Entering World →", wx + 52, wy + wh - 34);
    }

    // Subtle sunlit luminance boost when camera zooms directly into screen
    if (glow > 0.05 && !isOutro) {
      ctx.fillStyle = `rgba(247, 242, 230, ${Math.min(0.32, glow * 0.28)})`;
      ctx.fillRect(0, 0, w, h);
    }

    texture.needsUpdate = true;
  }

  draw(0, 0, false);

  return {
    texture,
    draw,
    dispose: () => texture.dispose(),
  };
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
