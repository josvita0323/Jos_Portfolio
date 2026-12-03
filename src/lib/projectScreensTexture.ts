import * as THREE from "three";

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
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

function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp, realistic UI screen textures for the three physical project
 * workstations inside the Creative Workspace wing.
 */
export function createProjectScreenTextures(): {
  careerPilot: THREE.CanvasTexture;
  careerPilotBoard: THREE.CanvasTexture;
  dataVex: THREE.CanvasTexture;
  dataVexBoard: THREE.CanvasTexture;
  vectorDms: THREE.CanvasTexture;
  vectorDmsBoard: THREE.CanvasTexture;
  experienceBoard: THREE.CanvasTexture;
  courtyardBoard: THREE.CanvasTexture;
  greenhouseBoard: (title: string, items: string[]) => THREE.CanvasTexture;
  dispose: () => void;
} {
  const created: THREE.CanvasTexture[] = [];

  // 1. CareerPilot AI Screen (640x400 for fast GPU upload)
  const [cpCanvas, cp] = makeCanvas(640, 400);
  cp.scale(640 / 1024, 400 / 640);
  cp.fillStyle = "#141C17";
  cp.fillRect(0, 0, 1024, 640);
  cp.fillStyle = "#1D2821";
  cp.fillRect(0, 0, 1024, 58);
  cp.fillStyle = "#FAF6EE";
  cp.font = "600 22px Georgia, serif";
  cp.fillText("CareerPilot AI", 36, 36);
  cp.fillStyle = "#DFBE7F";
  cp.font = "500 15px system-ui, sans-serif";
  cp.fillText("Agentic Career Assistant  •  ATS & Roadmap Engine", 220, 36);

  // ATS Score Card
  cp.fillStyle = "#1B241E";
  roundRect(cp, 36, 86, 300, 220, 12);
  cp.fill();
  cp.strokeStyle = "rgba(223,190,127,0.35)";
  cp.stroke();
  cp.fillStyle = "#A9C7AE";
  cp.font = "600 14px system-ui, sans-serif";
  cp.fillText("RESUME ATS SCORE", 60, 124);
  cp.fillStyle = "#FAF6EE";
  cp.font = "600 68px Georgia, serif";
  cp.fillText("92%", 60, 206);
  cp.fillStyle = "#D4CEC0";
  cp.font = "400 15px system-ui, sans-serif";
  cp.fillText("Backend & Full-Stack Alignment", 60, 252);

  // Career Path Roadmap Panel
  cp.fillStyle = "#1B241E";
  roundRect(cp, 360, 86, 628, 220, 12);
  cp.fill();
  cp.strokeStyle = "rgba(255,255,255,0.12)";
  cp.stroke();
  cp.fillStyle = "#DFBE7F";
  cp.font = "600 14px system-ui, sans-serif";
  cp.fillText("PERSONALIZED LEARNING ROADMAP", 386, 124);

  const cpSteps = [
    ["1. Distributed Systems & Spring Security", "95%"],
    ["2. LangGraph Multi-Step Tool Workflows", "88%"],
    ["3. AWS S3 + Docker Production Pipelines", "84%"],
  ];
  cpSteps.forEach(([label, pct], i) => {
    const y = 158 + i * 48;
    cp.fillStyle = "#EAE4D7";
    cp.font = "500 15px system-ui, sans-serif";
    cp.fillText(label, 386, y);
    cp.fillStyle = "rgba(255,255,255,0.1)";
    roundRect(cp, 386, y + 10, 520, 10, 5);
    cp.fill();
    cp.fillStyle = "#7BA886";
    roundRect(cp, 386, y + 10, i === 0 ? 480 : i === 1 ? 430 : 395, 10, 5);
    cp.fill();
    cp.fillStyle = "#DFBE7F";
    cp.fillText(pct, 922, y + 18);
  });

  // Bottom Interview & Job Match Strip
  cp.fillStyle = "#1B241E";
  roundRect(cp, 36, 330, 952, 268, 12);
  cp.fill();
  cp.fillStyle = "#A9C7AE";
  cp.font = "600 14px system-ui, sans-serif";
  cp.fillText("RECOMMENDED ROLE MATCHES & INTERVIEW PREP", 60, 368);
  ["Software Engineer Intern — Full-Stack (94% Match)", "Backend Systems Associate — Java / PostgreSQL (91% Match)", "AI Workflow Developer — LangGraph / FastAPI (89% Match)"].forEach((row, i) => {
    const ry = 398 + i * 58;
    cp.fillStyle = "rgba(255,255,255,0.04)";
    roundRect(cp, 60, ry, 904, 44, 8);
    cp.fill();
    cp.fillStyle = "#FAF6EE";
    cp.font = "500 16px system-ui, sans-serif";
    cp.fillText(row, 80, ry + 28);
  });
  const careerPilot = toTexture(cpCanvas);
  created.push(careerPilot);

  // 2. DataVex Screen
  const [dvCanvas, dv] = makeCanvas(640, 400);
  dv.scale(640 / 1024, 400 / 640);
  dv.fillStyle = "#131A17";
  dv.fillRect(0, 0, 1024, 640);
  dv.fillStyle = "#1B2420";
  dv.fillRect(0, 0, 1024, 58);
  dv.fillStyle = "#FAF6EE";
  dv.font = "600 22px Georgia, serif";
  dv.fillText("DataVex", 36, 36);
  dv.fillStyle = "#A9C7AE";
  dv.font = "500 15px system-ui, sans-serif";
  dv.fillText("Autonomous Lead Intelligence  •  FastAPI + LangChain + LLaMA 3.1", 155, 36);

  // Pipeline Stages
  const stages = ["1. Discovery (SerpAPI)", "2. Filtering", "3. Qualification", "4. Outreach Draft"];
  stages.forEach((st, i) => {
    const sx = 36 + i * 242;
    dv.fillStyle = "#1C2621";
    roundRect(dv, sx, 86, 224, 96, 10);
    dv.fill();
    dv.strokeStyle = i === 2 ? "rgba(223,190,127,0.55)" : "rgba(255,255,255,0.12)";
    dv.stroke();
    dv.fillStyle = "#DFBE7F";
    dv.font = "600 14px system-ui, sans-serif";
    dv.fillText(st, sx + 18, 122);
    dv.fillStyle = "#FAF6EE";
    dv.font = "600 28px Georgia, serif";
    dv.fillText(["148", "64", "29", "29"][i], sx + 18, 162);
  });

  // Qualified Leads Table
  dv.fillStyle = "#1A221E";
  roundRect(dv, 36, 206, 952, 396, 12);
  dv.fill();
  dv.fillStyle = "#A9C7AE";
  dv.font = "600 14px system-ui, sans-serif";
  dv.fillText("QUALIFIED PROSPECTS & PERSONALIZED OUTREACH", 60, 244);
  [
    ["Northwind Logistics Tech", "Score: 94/100", "AI Operations Lead", "Draft Ready"],
    ["Veridian Cloud Systems", "Score: 89/100", "Platform Engineering", "Draft Ready"],
    ["Solstice FinTech Labs", "Score: 86/100", "Developer Tooling", "Verified"],
    ["Arbor Health Analytics", "Score: 83/100", "Data Infrastructure", "Verified"],
  ].forEach(([org, score, sector, status], i) => {
    const ry = 274 + i * 74;
    dv.fillStyle = "rgba(255,255,255,0.035)";
    roundRect(dv, 60, ry, 904, 58, 8);
    dv.fill();
    dv.fillStyle = "#FAF6EE";
    dv.font = "600 17px system-ui, sans-serif";
    dv.fillText(org, 80, ry + 35);
    dv.fillStyle = "#DFBE7F";
    dv.font = "500 15px monospace";
    dv.fillText(score, 390, ry + 35);
    dv.fillStyle = "#C9C3B4";
    dv.font = "400 15px system-ui, sans-serif";
    dv.fillText(sector, 560, ry + 35);
    dv.fillStyle = "#9CC7A5";
    dv.fillText(status, 845, ry + 35);
  });
  const dataVex = toTexture(dvCanvas);
  created.push(dataVex);

  // 3. Vector-Driven DMS Screen
  const [dmCanvas, dm] = makeCanvas(640, 400);
  dm.scale(640 / 1024, 400 / 640);
  dm.fillStyle = "#151C18";
  dm.fillRect(0, 0, 1024, 640);
  dm.fillStyle = "#1D2620";
  dm.fillRect(0, 0, 1024, 58);
  dm.fillStyle = "#FAF6EE";
  dm.font = "600 22px Georgia, serif";
  dm.fillText("KMRL Vector Document Archive", 36, 36);
  dm.fillStyle = "#DFBE7F";
  dm.font = "500 15px system-ui, sans-serif";
  dm.fillText("Semantic Search  •  OCR & Role-Based Dashboards", 370, 36);

  // Search Input Bar
  dm.fillStyle = "#202A24";
  roundRect(dm, 36, 84, 952, 54, 10);
  dm.fill();
  dm.strokeStyle = "rgba(223,190,127,0.45)";
  dm.stroke();
  dm.fillStyle = "#EDE7D9";
  dm.font = "400 17px system-ui, sans-serif";
  dm.fillText("Search:  \"Rolling stock maintenance inspection schedule 2025\"", 60, 117);

  // Document Preview Cards
  [
    ["KMRL-OPS-204.pdf", "OCR Indexed  •  Vector Similarity 0.94", "Operations Division"],
    ["INFRA-SAFETY-118.pdf", "OCR Indexed  •  Vector Similarity 0.91", "Engineering & Safety"],
    ["METRO-SIGNAL-072.pdf", "OCR Indexed  •  Vector Similarity 0.88", "Systems Architecture"],
    ["COMPLIANCE-AUDIT-09.pdf", "OCR Indexed  •  Vector Similarity 0.85", "Governance Role"],
  ].forEach(([doc, sim, dept], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const dx = 36 + col * 488;
    const dy = 166 + row * 212;
    dm.fillStyle = "#1B231E";
    roundRect(dm, dx, dy, 464, 190, 12);
    dm.fill();
    dm.strokeStyle = "rgba(255,255,255,0.12)";
    dm.stroke();

    dm.fillStyle = "#DFBE7F";
    dm.font = "600 13px monospace";
    dm.fillText(dept.toUpperCase(), dx + 26, dy + 38);
    dm.fillStyle = "#FAF6EE";
    dm.font = "600 22px Georgia, serif";
    dm.fillText(doc, dx + 26, dy + 80);
    dm.fillStyle = "#A9C7AE";
    dm.font = "500 15px system-ui, sans-serif";
    dm.fillText(sim, dx + 26, dy + 118);

    // Faux document preview lines
    dm.fillStyle = "rgba(255,255,255,0.12)";
    dm.fillRect(dx + 26, dy + 142, 390, 6);
    dm.fillRect(dx + 26, dy + 158, 300, 6);
  });
  const vectorDms = toTexture(dmCanvas);
  created.push(vectorDms);

  function greenhouseBoard(title: string, items: string[]): THREE.CanvasTexture {
    const [bc, bctx] = makeCanvas(384, 288);
    bctx.scale(384 / 512, 288 / 384);
    bctx.fillStyle = "#19221D";
    bctx.fillRect(0, 0, 512, 384);
    bctx.strokeStyle = "rgba(223, 190, 127, 0.35)";
    bctx.lineWidth = 4;
    bctx.strokeRect(16, 16, 480, 352);

    bctx.fillStyle = "#DFBE7F";
    bctx.font = "600 15px system-ui, sans-serif";
    bctx.fillText("GREENHOUSE SPECIMEN", 40, 58);

    bctx.fillStyle = "#FAF6EE";
    bctx.font = "600 38px Georgia, serif";
    bctx.fillText(title, 40, 108);

    bctx.strokeStyle = "rgba(255,255,255,0.15)";
    bctx.lineWidth = 1.5;
    bctx.beginPath();
    bctx.moveTo(40, 130);
    bctx.lineTo(472, 130);
    bctx.stroke();

    items.forEach((item, idx) => {
      bctx.fillStyle = "#EAE4D7";
      bctx.font = "500 22px system-ui, sans-serif";
      bctx.fillText(`•  ${item}`, 44, 178 + idx * 44);
    });

    const t = toTexture(bc);
    created.push(t);
    return t;
  }

  function makeWallBoard(
    eyebrow: string,
    title: string,
    accent: string,
    rows: [string, string][]
  ): THREE.CanvasTexture {
    const [wc, wctx] = makeCanvas(640, 400);
    wctx.fillStyle = "#161E19";
    wctx.fillRect(0, 0, 640, 400);

    wctx.strokeStyle = accent;
    wctx.lineWidth = 3;
    wctx.strokeRect(18, 18, 604, 364);

    wctx.fillStyle = accent;
    wctx.font = "600 13px system-ui, sans-serif";
    wctx.fillText(eyebrow.toUpperCase(), 42, 60, 556);

    // Auto-fit heading inside the 556px bordered width so long project titles never clip
    let titleSize = 28;
    wctx.font = `600 ${titleSize}px Georgia, serif`;
    while (titleSize > 19 && wctx.measureText(title).width > 550) {
      titleSize -= 1;
      wctx.font = `600 ${titleSize}px Georgia, serif`;
    }
    wctx.fillStyle = "#FAF6EE";
    wctx.fillText(title, 42, 100, 556);

    wctx.strokeStyle = "rgba(255,255,255,0.14)";
    wctx.lineWidth = 1;
    wctx.beginPath();
    wctx.moveTo(42, 122);
    wctx.lineTo(598, 122);
    wctx.stroke();

    rows.forEach(([label, detail], idx) => {
      const y = 154 + idx * 56;
      wctx.fillStyle = "rgba(255,255,255,0.04)";
      roundRect(wctx, 42, y, 556, 44, 6);
      wctx.fill();

      wctx.fillStyle = accent;
      wctx.font = "600 13px monospace";
      wctx.fillText(`0${idx + 1}`, 58, y + 27);

      wctx.fillStyle = "#FAF6EE";
      wctx.font = "600 15px system-ui, sans-serif";
      wctx.fillText(label, 92, y + 27, 260);

      wctx.fillStyle = "#C6C0B2";
      wctx.font = "400 13px system-ui, sans-serif";
      wctx.textAlign = "right";
      wctx.fillText(detail, 580, y + 27, 210);
      wctx.textAlign = "left";
    });

    const tex = toTexture(wc);
    created.push(tex);
    return tex;
  }

  const careerPilotBoard = makeWallBoard(
    "Agentic Career Architecture",
    "CareerPilot AI — Workflow",
    "#DFBE7F",
    [
      ["Resume & ATS Parsing", "AWS S3 + Spring Boot"],
      ["Skill-Gap Analysis", "LangGraph Reasoning"],
      ["Job Match Scoring", "PostgreSQL Vector Match"],
      ["Interview & Learning Roadmap", "Next.js + TypeScript"],
    ]
  );

  const dataVexBoard = makeWallBoard(
    "Autonomous Lead Engine",
    "DataVex — Multi-Agent Pipeline",
    "#85B89A",
    [
      ["Lead Discovery Agent", "SerpAPI Web Signals"],
      ["Filtering & Deduplication", "FastAPI Async Pipeline"],
      ["AI Lead Qualification", "Cerebras LLaMA 3.1"],
      ["Personalized Outreach", "LangChain Prompt Chain"],
    ]
  );

  const vectorDmsBoard = makeWallBoard(
    "Top 10 · SIH 2025 Internal Round",
    "KMRL Document Management System",
    "#C9B27A",
    [
      ["OCR Document Ingestion", "Scanned Metro Files"],
      ["Vector Indexing & Search", "Semantic Retrieval"],
      ["Role-Based Dashboards", "Operations & Safety"],
      ["Responsive Web Client", "Next.js + Tailwind CSS"],
    ]
  );

  const experienceBoard = makeWallBoard(
    "2025 – Present · Open Source",
    "Sahyadri Open Source Community",
    "#9CC7A5",
    [
      ["DevHost Web Components", "Next.js + Tailwind CSS"],
      ["Animations & Profiles", "devhost.sosc.org.in"],
      ["Pomelo Admin Forms", "React Hook Form + Zod"],
      ["UI Component System", "ShadCN UI"],
    ]
  );

  const courtyardBoard = makeWallBoard(
    "Milestones & Community",
    "Achievements & Volunteering",
    "#DFBE7F",
    [
      ["200+ Problems Solved", "LeetCode Algorithms"],
      ["Top 10 · SIH Internal Round", "KMRL DMS · 2025"],
      ["Top 11 · Vexstrom Hackathon", "AI Systems · 2026"],
      ["Organizer, Mentor & Volunteer", "DevHost · HackHarbour · Synergia"],
    ]
  );

  return {
    careerPilot,
    careerPilotBoard,
    dataVex,
    dataVexBoard,
    vectorDms,
    vectorDmsBoard,
    experienceBoard,
    courtyardBoard,
    greenhouseBoard,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
