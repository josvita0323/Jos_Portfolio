export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  items: {
    name: string;
    detail: string;
  }[];
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status?: string;
  achievement?: string;
  visualTheme: "constellation" | "datastream" | "library";
  accentColor: string;
  secondaryColor: string;
  description: string;
  technologies: string[];
  features: string[];
  githubUrl: string;
  chapterRange: [number, number];
}

export interface AchievementItem {
  id: string;
  title: string;
  detail: string;
  year: string;
  badge: string;
  linkUrl?: string;
  linkLabel?: string;
}

export interface VolunteeringItem {
  id: string;
  role: string;
  organization: string;
  year: string;
  description: string;
}

export interface ChapterDefinition {
  id: string;
  label: string;
  shortLabel: string;
  progress: number;
  range: [number, number];
}

export const PORTFOLIO_PROFILE = {
  name: "Josvita Theresa Concessao",
  firstName: "Josvita",
  tagline: "Curiosity Creates. Code Brings Ideas to Life.",
  subtitle: "Computer Science Engineering Student | Aspiring Software Engineer",
  scrollHint: "Scroll to explore",
  aboutHeadline:
    "I'm Josvita, a Computer Science Engineering student who enjoys building useful applications and turning ideas into working software.",
  aboutInterests:
    "My engineering curiosity lives at the intersection of thoughtful interfaces and resilient systems — from crafting responsive frontend experiences in React and Next.js to designing Spring Boot and FastAPI backends, relational data models, and agentic AI workflows.",
  education: {
    institution: "Sahyadri College of Engineering and Management, Mangalore",
    degree: "B.E. Computer Science and Engineering",
    expectedGraduation: "Expected graduation: May 2027",
    cgpa: "CGPA: 8.38/10",
  },
  outro: {
    headline: "Thanks for visiting my world.",
    subheadline: "Let's build something meaningful together.",
  },
  contact: {
    email: "josvitatheresa@gmail.com",
    linkedin: "https://www.linkedin.com/in/josvita-concessao",
    github: "https://github.com/josvita0323",
    leetcode: "https://leetcode.com/u/josvita_concessao/",
  },
} as const;

export const CHAPTERS: ChapterDefinition[] = [
  {
    id: "workspace",
    label: "The Study",
    shortLabel: "01 Study",
    progress: 0.0,
    range: [0.0, 0.12],
  },
  {
    id: "portal",
    label: "Entering Screen",
    shortLabel: "02 Portal",
    progress: 0.16,
    range: [0.12, 0.22],
  },
  {
    id: "about",
    label: "About Me",
    shortLabel: "03 About",
    progress: 0.27,
    range: [0.22, 0.34],
  },
  {
    id: "skills",
    label: "Digital Greenhouse",
    shortLabel: "04 Skills",
    progress: 0.41,
    range: [0.34, 0.48],
  },
  {
    id: "projects",
    label: "Creations",
    shortLabel: "05 Projects",
    progress: 0.56,
    range: [0.48, 0.69],
  },
  {
    id: "journey",
    label: "Journey & Honors",
    shortLabel: "06 Journey",
    progress: 0.76,
    range: [0.69, 0.85],
  },
  {
    id: "connect",
    label: "Return & Connect",
    shortLabel: "07 Connect",
    progress: 0.96,
    range: [0.85, 1.0],
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "programming",
    title: "Programming",
    subtitle: "Core languages & algorithmic foundations",
    accent: "#4E7A5B",
    items: [
      { name: "Java", detail: "OOP, data structures & Spring ecosystem" },
      { name: "JavaScript", detail: "Modern ES2024 & async web runtimes" },
      { name: "TypeScript", detail: "End-to-end type-safe architectures" },
      { name: "Python", detail: "AI pipelines, FastAPI & automation" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    subtitle: "Interactive & accessible interfaces",
    accent: "#5F8D6B",
    items: [
      { name: "React", detail: "Component systems & rich state flows" },
      { name: "Next.js", detail: "App Router, SSR & high-craft apps" },
      { name: "Tailwind CSS", detail: "Design tokens & fluid layouts" },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    subtitle: "Reliable APIs & service orchestration",
    accent: "#3D664B",
    items: [
      { name: "Spring Boot", detail: "Structured Java enterprise services" },
      { name: "REST APIs", detail: "Clean contracts, auth & validation" },
      { name: "FastAPI", detail: "High-speed Python inference services" },
    ],
  },
  {
    id: "database",
    title: "Database",
    subtitle: "Structured persistence & querying",
    accent: "#7C6A4E",
    items: [
      { name: "PostgreSQL", detail: "Relational schemas, indexing & integrity" },
    ],
  },
  {
    id: "cloud",
    title: "Cloud",
    subtitle: "Deployment & scalable storage",
    accent: "#5D7B70",
    items: [
      { name: "AWS EC2", detail: "Compute hosting & service deployment" },
      { name: "AWS S3", detail: "Durable document & artifact storage" },
    ],
  },
  {
    id: "ai",
    title: "AI",
    subtitle: "Agentic workflows & LLM orchestration",
    accent: "#8A7742",
    items: [
      { name: "LangGraph", detail: "Stateful multi-step agent graphs" },
      { name: "LangChain", detail: "Tool calling, prompts & RAG chains" },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "careerpilot-ai",
    slug: "careerpilot-ai",
    title: "CareerPilot AI",
    subtitle: "Agentic Career Assistant",
    status: "Ongoing",
    visualTheme: "constellation",
    accentColor: "#6BA37C",
    secondaryColor: "#D6B26E",
    description:
      "A cloud-based AI-powered career assistant designed to automate resume analysis, job matching and personalized career guidance.",
    technologies: [
      "Next.js",
      "TypeScript",
      "Spring Boot",
      "PostgreSQL",
      "AWS S3",
      "Docker",
      "LangGraph",
    ],
    features: [
      "Resume analysis and ATS scoring",
      "Job matching",
      "Skill-gap identification",
      "Interview preparation",
      "Personalized learning roadmaps",
    ],
    githubUrl: "https://github.com/josvita0323/CareerPilot-AI",
    chapterRange: [0.48, 0.55],
  },
  {
    id: "datavex",
    slug: "datavex",
    title: "DataVex",
    subtitle: "Autonomous Intelligence Engine",
    visualTheme: "datastream",
    accentColor: "#4E8D7C",
    secondaryColor: "#E0B973",
    description:
      "An autonomous AI-powered lead generation engine that automates lead discovery, filtering, qualification and personalized outreach generation.",
    technologies: [
      "Python",
      "FastAPI",
      "LangChain",
      "React",
      "Tailwind CSS",
      "Cerebras LLaMA 3.1",
      "SerpAPI",
    ],
    features: [
      "Multi-agent pipeline",
      "Lead discovery and filtering",
      "Lead qualification",
      "Personalized email generation",
    ],
    githubUrl: "https://github.com/josvita0323/DataVex",
    chapterRange: [0.55, 0.62],
  },
  {
    id: "vector-dms",
    slug: "vector-driven-dms",
    title: "Vector-Driven Document Management System",
    subtitle: "Semantic Knowledge Platform for KMRL",
    achievement: "Top 10 – Smart India Hackathon 2025 Internal College Round",
    visualTheme: "library",
    accentColor: "#78986A",
    secondaryColor: "#CBB07A",
    description:
      "Developed the frontend for a Vector-Driven Document Management System for KMRL.",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
    features: [
      "Role-based dashboards",
      "Semantic search interfaces",
      "OCR and vector database integration",
      "Responsive interface design",
    ],
    githubUrl: "https://github.com/josvita0323/Vector-Document-Management",
    chapterRange: [0.62, 0.69],
  },
];

export const EXPERIENCE = {
  organization: "Sahyadri Open Source Community (SOSC Club)",
  role: "Web Development Contributor",
  period: "2025 – Present",
  websiteUrl: "https://devhost.sosc.org.in/",
  websiteLabel: "devhost.sosc.org.in",
  highlights: [
    "Built and improved DevHost website frontend components using Next.js and Tailwind CSS.",
    "Implemented animations and dynamic profile pages.",
    "Developed admin-side event and test management forms for Pomelo using React Hook Form, Zod and ShadCN UI.",
  ],
};

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "leetcode",
    title: "200+ Problems Solved",
    detail: "LeetCode algorithmic problem solving across trees, graphs, DP & systems.",
    year: "Ongoing",
    badge: "Algorithms",
    linkUrl: "https://leetcode.com/u/josvita_concessao/",
    linkLabel: "View LeetCode Profile",
  },
  {
    id: "sih-2025",
    title: "Top 10 – Smart India Hackathon",
    detail: "Internal College Round — Vector-Driven Document Management System for KMRL.",
    year: "2025",
    badge: "Internal Round",
  },
  {
    id: "vexstrom-2026",
    title: "Top 11 – Vexstrom Hackathon",
    detail: "Recognized among top teams for rapid autonomous AI system engineering.",
    year: "2026",
    badge: "Hackathon",
  },
];

export const VOLUNTEERING: VolunteeringItem[] = [
  {
    id: "devhost-2025",
    role: "DevHost Organizer",
    organization: "SOSC",
    year: "2025",
    description: "Coordinated developer community sessions, web experience, and student participation.",
  },
  {
    id: "hackharbour-2025",
    role: "HackHarbour Student Mentor",
    organization: "HackHarbour",
    year: "2025",
    description: "Guided student teams through architecture scoping, debugging, and rapid prototyping.",
  },
  {
    id: "synergia-2023",
    role: "Synergia Hackathon Volunteer",
    organization: "Synergia",
    year: "2023",
    description: "Supported event logistics, participant onboarding, and smooth team coordination.",
  },
];
