"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown, ExternalLink } from "lucide-react";
import {
  PORTFOLIO_PROFILE,
  SKILL_CATEGORIES,
  PROJECTS,
  EXPERIENCE,
  ACHIEVEMENTS,
  VOLUNTEERING,
  ProjectItem,
} from "@/data/portfolio";
import { InteractiveSkillCard } from "./InteractiveSkillCard";

export type StoryStage =
  | "opening"
  | "portal-approach"
  | "portal-enter"
  | "portal-crossing"
  | "about"
  | "skills"
  | "project-0"
  | "project-1"
  | "project-2"
  | "experience"
  | "honors"
  | "portal-return"
  | "outro";

interface StoryChaptersOverlayProps {
  storyStage: StoryStage;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  progressLabelRef: React.RefObject<HTMLSpanElement | null>;
  reducedMotion: boolean;
  activeSkillCategory: string | null;
  onSkillHover: (id: string | null) => void;
  onSelectProject: (project: ProjectItem) => void;
  onJumpToProgress: (targetProgress: number) => void;
  onOpenConnect: () => void;
}

export const StoryChaptersOverlay: React.FC<StoryChaptersOverlayProps> = ({
  storyStage,
  progressBarRef,
  progressLabelRef,
  reducedMotion,
  activeSkillCategory,
  onSkillHover,
  onSelectProject,
  onJumpToProgress,
  onOpenConnect,
}) => {
  const showOpening = storyStage === "opening";
  const showTransitionCaption =
    storyStage === "portal-approach" || storyStage === "portal-enter";
  const showAbout = storyStage === "about";
  const showSkills = storyStage === "skills";
  const showProjects =
    storyStage === "project-0" ||
    storyStage === "project-1" ||
    storyStage === "project-2";
  const showExperience = storyStage === "experience";
  const showHonors = storyStage === "honors";
  const showOutro = storyStage === "outro";

  const activeProject =
    storyStage === "project-0"
      ? PROJECTS[0]
      : storyStage === "project-1"
      ? PROJECTS[1]
      : PROJECTS[2];

  const fadeAnim = reducedMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-end p-4 pb-5 sm:p-7 sm:pb-7 lg:p-9">
      {/* Subtle Left-Edge Progress Track */}
      <div className="fixed left-4 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 lg:flex">
        <div className="h-28 w-[1.5px] overflow-hidden bg-[#FAF6EE]/20">
          <div
            ref={progressBarRef}
            className="w-full bg-[#DFBE7F]"
            style={{ height: "0%" }}
          />
        </div>
        <span
          ref={progressLabelRef}
          className="font-mono text-[10px] text-[#FAF6EE]/70"
        >
          0%
        </span>
      </div>

      <AnimatePresence>
        {/* ==================== 1. OPENING CUTSCENE TITLE ==================== */}
        {showOpening && (
          <motion.section
            key="chapter-opening"
            {...fadeAnim}
            transition={{ duration: 0.28 }}
            className="mx-auto flex w-full max-w-7xl items-end justify-between"
          >
            <div className="hud-panel max-w-md border-l-2 border-l-[#DFBE7F] px-5 py-4">
              <p className="text-[10px] font-semibold tracking-[0.26em] text-[#DFBE7F] uppercase">
                A World of Ideas
              </p>
              <h1 className="font-display mt-1 text-3xl font-medium tracking-tight text-[#FAF6EE] sm:text-4xl">
                {PORTFOLIO_PROFILE.name}
              </h1>
              <p className="mt-1.5 text-sm font-medium text-[#E8E2D4]">
                {PORTFOLIO_PROFILE.tagline}
              </p>
              <p className="mt-1 text-xs text-[#C2BDB0]">
                {PORTFOLIO_PROFILE.subtitle}
              </p>

              <div className="mt-3.5">
                <button
                  type="button"
                  onClick={() => onJumpToProgress(0.27)}
                  className="pointer-events-auto inline-flex items-center gap-2 rounded-sm border border-[#DFBE7F]/45 px-3.5 py-1.5 text-xs font-medium text-[#FAF6EE] transition-colors hover:bg-[#DFBE7F] hover:text-[#141D17]"
                >
                  <span>{PORTFOLIO_PROFILE.scrollHint}</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.section>
        )}

        {/* ==================== 2. LAPTOP PORTAL CAPTION ==================== */}
        {showTransitionCaption && (
          <motion.section
            key="chapter-portal"
            {...fadeAnim}
            transition={{ duration: 0.22 }}
            className="mx-auto mb-3 flex max-w-md flex-col items-center text-center"
          >
            <div className="hud-panel rounded-sm px-4 py-1.5 text-xs font-medium tracking-wide text-[#F0EAD9]">
              {storyStage === "portal-approach"
                ? "Approaching the workspace"
                : "Entering the digital world"}
            </div>
          </motion.section>
        )}

        {/* ==================== 3. ABOUT ME ==================== */}
        {showAbout && (
          <motion.section
            key="chapter-about"
            {...fadeAnim}
            transition={{ duration: 0.25 }}
            className="mx-auto flex w-full max-w-7xl items-end justify-between gap-4 pt-16"
          >
            <div className="pointer-events-auto hud-panel max-w-xl border-l-2 border-l-[#9CC7A5] p-5 sm:p-6">
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#A8C8AE] uppercase">
                01 — About Me · The Study Veranda
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-medium leading-snug text-[#FAF6EE] sm:text-3xl">
                {PORTFOLIO_PROFILE.aboutHeadline}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#D8D2C5]">
                {PORTFOLIO_PROFILE.aboutInterests}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {[
                  "Full-Stack Development",
                  "Frontend Engineering",
                  "Backend Systems",
                  "Problem-Solving",
                ].map((area) => (
                  <span
                    key={area}
                    className="rounded-sm border border-white/12 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[#E5E0D4]"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="pointer-events-auto hud-panel hidden md:block w-80 p-5">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#DFBE7F] uppercase">
                Education
              </p>
              <h3 className="font-display mt-2 text-lg font-medium text-[#FAF6EE]">
                {PORTFOLIO_PROFILE.education.institution}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#CFE4D3]">
                {PORTFOLIO_PROFILE.education.degree}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="text-[#C8C3B4]">
                  {PORTFOLIO_PROFILE.education.expectedGraduation}
                </span>
                <span className="font-semibold text-[#DFBE7F]">
                  {PORTFOLIO_PROFILE.education.cgpa}
                </span>
              </div>
            </div>
          </motion.section>
        )}

        {/* ==================== 4. SKILLS ==================== */}
        {showSkills && (
          <motion.section
            key="chapter-skills"
            {...fadeAnim}
            transition={{ duration: 0.25 }}
            className="mx-auto w-full max-w-7xl pt-16"
          >
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div className="hud-panel border-l-2 border-l-[#DFBE7F] px-5 py-3">
                <p className="text-[11px] font-semibold tracking-[0.22em] text-[#A8C8AE] uppercase">
                  02 — The Greenhouse
                </p>
                <h2 className="font-display text-2xl font-medium text-[#FAF6EE]">
                  Technical Stack &amp; Capabilities
                </h2>
              </div>
            </div>

            <div className="pointer-events-auto grid max-h-[52vh] overflow-y-auto pr-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {SKILL_CATEGORIES.map((category) => (
                <InteractiveSkillCard
                  key={category.id}
                  category={category}
                  isHighlighted={activeSkillCategory === category.id}
                  onHoverChange={onSkillHover}
                  reducedMotion={reducedMotion}
                />
              ))}
            </div>
          </motion.section>
        )}

        {/* ==================== 5. PROJECTS ==================== */}
        {showProjects && (
          <motion.section
            key={`chapter-project-${activeProject.id}`}
            {...fadeAnim}
            transition={{ duration: 0.24 }}
            className="mx-auto flex w-full max-w-7xl flex-col justify-end pt-16"
          >
            <div className="pointer-events-auto mb-2.5 flex flex-wrap items-center gap-2">
              {PROJECTS.map((proj, idx) => {
                const isCurrent = proj.id === activeProject.id;
                const midProgress =
                  (proj.chapterRange[0] + proj.chapterRange[1]) / 2;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onJumpToProgress(midProgress)}
                    className={`rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      isCurrent
                        ? "bg-[#DFBE7F] text-[#141D17] font-semibold"
                        : "hud-panel text-[#E2DCD0] hover:border-[#FAF6EE]/40"
                    }`}
                  >
                    0{idx + 1}. {proj.title}
                  </button>
                );
              })}
            </div>

            <div className="pointer-events-auto hud-panel max-w-xl border-l-2 border-l-[#DFBE7F] p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-[0.18em] text-[#A8C8AE] uppercase">
                  {activeProject.subtitle}
                </span>
                {activeProject.status && (
                  <span className="rounded-sm border border-[#DFBE7F]/45 bg-[#DFBE7F]/12 px-2 py-0.5 text-[11px] font-medium text-[#F5DFA9]">
                    {activeProject.status}
                  </span>
                )}
                {activeProject.achievement && (
                  <span className="rounded-sm border border-[#DFBE7F]/45 bg-[#DFBE7F]/12 px-2 py-0.5 text-[11px] font-medium text-[#F5DFA9]">
                    {activeProject.achievement}
                  </span>
                )}
              </div>

              <h2 className="font-display mt-2 text-2xl font-medium text-[#FAF6EE] sm:text-3xl">
                {activeProject.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#DCD5C6]">
                {activeProject.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeProject.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-sm bg-white/[0.04] border border-white/12 px-2 py-0.5 font-mono text-[11px] text-[#D7E4D9]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectProject(activeProject)}
                  className="rounded-sm bg-[#DFBE7F] px-4 py-2 text-xs font-semibold text-[#141D17] transition-colors hover:bg-[#ebd099]"
                >
                  Inspect Project Details
                </button>
                <a
                  href={activeProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#FAF6EE] transition-colors hover:border-[#FAF6EE]/45"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </motion.section>
        )}

        {/* ==================== 6A. EXPERIENCE ==================== */}
        {showExperience && (
          <motion.section
            key="chapter-experience"
            {...fadeAnim}
            transition={{ duration: 0.25 }}
            className="mx-auto w-full max-w-4xl pt-16"
          >
            <div className="pointer-events-auto hud-panel border-l-2 border-l-[#9CC7A5] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-[0.22em] text-[#A8C8AE] uppercase">
                  Experience · The Garden Walkway
                </span>
                <button
                  type="button"
                  onClick={() => onJumpToProgress(0.8)}
                  className="rounded-sm border border-white/15 px-3 py-1 text-[11px] text-[#D8D1C2] transition-colors hover:border-[#DFBE7F]/50 hover:text-white"
                >
                  Next: Achievements &amp; Volunteering →
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#FAF6EE]">
                    {EXPERIENCE.organization}
                  </h2>
                  <p className="mt-0.5 text-sm font-medium text-[#DFBE7F]">
                    {EXPERIENCE.role} | {EXPERIENCE.period}
                  </p>
                </div>
                <a
                  href={EXPERIENCE.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#9CC7A5]/40 bg-[#6BA37C]/12 px-3.5 py-1.5 text-xs font-medium text-[#EAF5EC] transition-colors hover:bg-[#6BA37C]/25"
                >
                  <span>DevHost ({EXPERIENCE.websiteLabel})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <ul className="mt-3.5 space-y-2">
                {EXPERIENCE.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#E5DFD2]"
                  >
                    <span className="mt-2 h-1 w-1 shrink-0 bg-[#DFBE7F]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.section>
        )}

        {/* ==================== 6B. ACHIEVEMENTS & VOLUNTEERING ==================== */}
        {showHonors && (
          <motion.section
            key="chapter-honors"
            {...fadeAnim}
            transition={{ duration: 0.25 }}
            className="mx-auto grid w-full max-w-6xl gap-3.5 pt-16 lg:grid-cols-2 max-h-[68vh] overflow-y-auto pr-1"
          >
            <div className="pointer-events-auto hud-panel p-5">
              <p className="mb-3 text-[11px] font-semibold tracking-[0.22em] text-[#DFBE7F] uppercase">
                Achievements · The Garden Courtyard
              </p>
              <div className="space-y-2.5">
                {ACHIEVEMENTS.map((ach) => (
                  <div
                    key={ach.id}
                    className="rounded-sm border border-white/10 bg-white/[0.02] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold text-[#DFBE7F] uppercase">
                        {ach.badge}
                      </span>
                      <span className="font-mono text-[11px] text-[#C8C3B4]">
                        {ach.year}
                      </span>
                    </div>
                    <h3 className="font-display mt-1 text-lg font-medium text-[#FAF6EE]">
                      {ach.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#D8D1C2]">{ach.detail}</p>
                    {ach.linkUrl && (
                      <a
                        href={ach.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#A8C8AE] hover:text-[#DFBE7F]"
                      >
                        <span>{ach.linkLabel}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="pointer-events-auto hud-panel p-5">
              <p className="mb-3 text-[11px] font-semibold tracking-[0.22em] text-[#A8C8AE] uppercase">
                Volunteering · The Community Space
              </p>
              <div className="space-y-2.5">
                {VOLUNTEERING.map((vol) => (
                  <div
                    key={vol.id}
                    className="rounded-sm border border-white/10 bg-white/[0.02] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#A8C8AE]">
                        {vol.organization}
                      </span>
                      <span className="font-mono text-[11px] text-[#C8C3B4]">
                        {vol.year}
                      </span>
                    </div>
                    <h3 className="font-display mt-1 text-lg font-medium text-[#FAF6EE]">
                      {vol.role}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#D8D1C2]">
                      {vol.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        {/* ==================== 7. FINAL SCENE — COMPACT CINEMATIC ENDING ==================== */}
        {showOutro && (
          <motion.section
            key="chapter-outro"
            {...fadeAnim}
            transition={{ duration: 0.3 }}
            className="mx-auto flex w-full max-w-7xl items-end justify-start"
          >
            <div className="pointer-events-auto max-w-lg border-l-2 border-[#DFBE7F] bg-[#121714]/82 px-5 py-4 backdrop-blur-[4px]">
              <h2 className="font-display text-2xl font-medium text-[#FAF6EE] sm:text-3xl">
                {PORTFOLIO_PROFILE.outro.headline}
              </h2>
              <p className="mt-1 text-xs font-medium tracking-wide text-[#DFBE7F] sm:text-sm">
                {PORTFOLIO_PROFILE.outro.subheadline}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#E4DED0]">
                <a
                  href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
                  className="transition-colors hover:text-[#DFBE7F]"
                >
                  {PORTFOLIO_PROFILE.contact.email}
                </a>
                <span className="text-white/25">·</span>
                <a
                  href={PORTFOLIO_PROFILE.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#DFBE7F]"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>
                <span className="text-white/25">·</span>
                <a
                  href={PORTFOLIO_PROFILE.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#DFBE7F]"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenConnect}
                  className="rounded-sm bg-[#DFBE7F] px-4 py-1.5 text-xs font-semibold text-[#141D17] transition-colors hover:bg-[#ebd099]"
                >
                  Let&apos;s Connect
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToProgress(0)}
                  className="text-xs font-medium text-[#D4CEC0] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#FAF6EE]"
                >
                  Replay Journey from Top
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};
