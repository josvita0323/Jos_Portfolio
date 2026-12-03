"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTERS, ProjectItem } from "@/data/portfolio";
import { LoadingScreen } from "./ui/LoadingScreen";
import { NavigationBar } from "./ui/NavigationBar";
import { StoryChaptersOverlay, StoryStage } from "./ui/StoryChaptersOverlay";
import { Fallback2DView } from "./ui/Fallback2DView";
import { ProjectDetailModal } from "./ui/ProjectDetailModal";
import { ConnectModal } from "./ui/ConnectModal";

const PortfolioCanvas = dynamic(
  () => import("./three/PortfolioCanvas").then((mod) => mod.PortfolioCanvas),
  { ssr: false }
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

function subscribeReducedMotion(callback: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeNoop(): () => void {
  return () => {};
}

function getHardwareTierSnapshot(): "high" | "medium" | "fallback" {
  const webglOk = detectWebGLSupport();
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  if (!webglOk || cores <= 2) return "fallback";
  if (cores <= 4 || mem <= 4) return "medium";
  return "high";
}

function resolveStoryStage(p: number): StoryStage {
  if (p < 0.12) return "opening";
  if (p < 0.175) return "portal-approach";
  if (p < 0.215) return "portal-enter";
  if (p < 0.225) return "portal-crossing";
  if (p < 0.34) return "about";
  if (p < 0.48) return "skills";
  if (p < 0.55) return "project-0";
  if (p < 0.62) return "project-1";
  if (p < 0.69) return "project-2";
  if (p < 0.77) return "experience";
  if (p < 0.855) return "honors";
  if (p < 0.905) return "portal-return";
  return "outro";
}

function resolveChapterId(stage: StoryStage): string {
  switch (stage) {
    case "opening":
      return "workspace";
    case "portal-approach":
    case "portal-enter":
    case "portal-crossing":
    case "portal-return":
      return "portal";
    case "about":
      return "about";
    case "skills":
      return "skills";
    case "project-0":
    case "project-1":
    case "project-2":
      return "projects";
    case "experience":
    case "honors":
      return "journey";
    case "outro":
      return "connect";
  }
}

export const PortfolioExperience: React.FC = () => {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const hardwareTier = useSyncExternalStore(
    subscribeNoop,
    getHardwareTierSnapshot,
    () => "high" as const
  );

  const [modeOverride, setModeOverride] = useState<"3d" | "2d" | null>(null);
  const mode: "3d" | "2d" =
    modeOverride ?? (hardwareTier === "fallback" ? "2d" : "3d");
  const highQuality = hardwareTier === "high";

  const [sceneReady, setSceneReady] = useState(false);
  const [storyStage, setStoryStage] = useState<StoryStage>("opening");
  const [activeSkillCategory, setActiveSkillCategory] = useState<string | null>(
    null
  );
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [connectOpen, setConnectOpen] = useState(false);

  const scrollRunwayRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0);
  const portalFlashRef = useRef<HTMLDivElement | null>(null);
  const activeSkillRef = useRef<string | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressLabelRef = useRef<HTMLSpanElement | null>(null);
  const lastStageRef = useRef<StoryStage>("opening");

  useEffect(() => {
    if (mode !== "3d" || sceneReady) return;
    const safetyTimer = window.setTimeout(() => {
      setSceneReady(true);
    }, 3500);
    return () => window.clearTimeout(safetyTimer);
  }, [mode, sceneReady]);

  // Continuous, lag-free scroll binding feeding scrollProgressRef without re-rendering 3D Canvas
  useEffect(() => {
    if (mode !== "3d" || !scrollRunwayRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const trigger = ScrollTrigger.create({
      trigger: scrollRunwayRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        scrollProgressRef.current = p;

        if (progressBarRef.current) {
          progressBarRef.current.style.height = `${Math.round(p * 100)}%`;
        }
        if (progressLabelRef.current) {
          progressLabelRef.current.textContent = `${Math.round(p * 100)}%`;
        }

        const nextStage = resolveStoryStage(p);
        if (nextStage !== lastStageRef.current) {
          lastStageRef.current = nextStage;
          setStoryStage(nextStage);
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, [mode]);

  const activeChapterId = useMemo(
    () => resolveChapterId(storyStage),
    [storyStage]
  );

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleSkillHover = useCallback((id: string | null) => {
    activeSkillRef.current = id;
    setActiveSkillCategory(id);
  }, []);

  const handleJumpToProgress = useCallback(
    (targetProgress: number) => {
      const clamped = Math.max(0, Math.min(1, targetProgress));
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({
        top: clamped * maxScroll,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [reducedMotion]
  );

  const handleJumpToChapter = useCallback(
    (chapterId: string) => {
      if (mode === "2d") {
        const el = document.getElementById(chapterId);
        if (el) {
          el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        }
        return;
      }
      const chapter = CHAPTERS.find((c) => c.id === chapterId);
      if (chapter) {
        handleJumpToProgress(chapter.progress);
      }
    },
    [mode, reducedMotion, handleJumpToProgress]
  );

  const handleToggleMode = useCallback(() => {
    const next = mode === "3d" ? "2d" : "3d";
    setModeOverride(next);
    if (next === "2d") {
      setSceneReady(true);
    } else {
      window.scrollTo({ top: 0 });
      scrollProgressRef.current = 0;
      lastStageRef.current = "opening";
      setStoryStage("opening");
    }
  }, [mode]);

  return (
    <div className="relative min-h-screen bg-[#151D17] text-[#F6F1E7]">
      <LoadingScreen
        isVisible={mode === "3d" && !sceneReady}
        onSkipTo2D={() => {
          setModeOverride("2d");
          setSceneReady(true);
        }}
      />

      <NavigationBar
        activeChapterId={activeChapterId}
        mode={mode}
        onToggleMode={handleToggleMode}
        onJumpToChapter={handleJumpToChapter}
        onOpenConnect={() => setConnectOpen(true)}
      />

      {mode === "3d" ? (
        <>
          <PortfolioCanvas
            scrollProgressRef={scrollProgressRef}
            portalFlashRef={portalFlashRef}
            activeSkillRef={activeSkillRef}
            reducedMotion={reducedMotion}
            highQuality={highQuality}
            onSceneReady={handleSceneReady}
          />

          {/* Gentle Warm Morning Cream Veil right across Portal Crossing (never dark green) */}
          <div
            ref={portalFlashRef}
            style={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(circle_at_center,rgba(246,239,224,0.9)_0%,rgba(232,223,200,0.45)_65%,rgba(232,223,200,0)_100%)]"
          />

          <StoryChaptersOverlay
            storyStage={storyStage}
            progressBarRef={progressBarRef}
            progressLabelRef={progressLabelRef}
            reducedMotion={reducedMotion}
            activeSkillCategory={activeSkillCategory}
            onSkillHover={handleSkillHover}
            onSelectProject={setSelectedProject}
            onJumpToProgress={handleJumpToProgress}
            onOpenConnect={() => setConnectOpen(true)}
          />

          <div
            ref={scrollRunwayRef}
            aria-hidden="true"
            className="relative z-0 h-[900vh] w-full"
          />
        </>
      ) : (
        <Fallback2DView
          reducedMotion={reducedMotion}
          onSelectProject={setSelectedProject}
          onOpenConnect={() => setConnectOpen(true)}
          onSwitchTo3D={() => {
            window.scrollTo({ top: 0 });
            scrollProgressRef.current = 0;
            lastStageRef.current = "opening";
            setStoryStage("opening");
            setModeOverride("3d");
          }}
        />
      )}

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ConnectModal
        isOpen={connectOpen}
        onClose={() => setConnectOpen(false)}
      />
    </div>
  );
};
