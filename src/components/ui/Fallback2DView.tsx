"use client";

import React from "react";
import {
  ExternalLink,
  Mail,
} from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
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

interface Fallback2DViewProps {
  reducedMotion: boolean;
  onSelectProject: (project: ProjectItem) => void;
  onOpenConnect: () => void;
  onSwitchTo3D: () => void;
}

export const Fallback2DView: React.FC<Fallback2DViewProps> = ({
  reducedMotion,
  onSelectProject,
  onOpenConnect,
  onSwitchTo3D,
}) => {
  return (
    <main className="relative z-10 min-h-screen bg-gradient-to-b from-[#132118] via-[#192C20] to-[#121F17] px-4 pt-28 pb-20 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-16">
        {/* Hero */}
        <section
          id="workspace"
          className="hud-panel rounded-md p-8 sm:p-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9CC7A5] uppercase">
              Nature Meets Technology — 2D Editorial View
            </span>
            <button
              type="button"
              onClick={onSwitchTo3D}
              className="rounded-sm border border-[#DFBE7F]/45 px-4 py-1.5 text-xs font-medium text-[#F5DFA9] transition hover:bg-[#DFBE7F]/15"
            >
              Launch 3D Experience
            </button>
          </div>

          <h1 className="font-display mt-5 text-4xl font-semibold text-[#FAF6EE] sm:text-6xl">
            {PORTFOLIO_PROFILE.name}
          </h1>
          <p className="mt-3 text-xl font-medium text-[#DFBE7F]">
            {PORTFOLIO_PROFILE.tagline}
          </p>
          <p className="mt-2 text-sm text-[#DCD5C6] sm:text-base">
            {PORTFOLIO_PROFILE.subtitle}
          </p>
        </section>

        {/* About */}
        <section id="about" className="grid gap-6 md:grid-cols-12">
          <div className="hud-panel md:col-span-7 rounded-md p-7">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#9CC7A5] uppercase">
              About Me
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold text-[#FAF6EE] sm:text-3xl">
              {PORTFOLIO_PROFILE.aboutHeadline}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#DCD5C6]">
              {PORTFOLIO_PROFILE.aboutInterests}
            </p>
          </div>

          <div className="hud-panel md:col-span-5 rounded-md p-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#DFBE7F] uppercase">
              Education
            </p>
            <h3 className="font-display mt-3 text-xl font-semibold text-[#FAF6EE]">
              {PORTFOLIO_PROFILE.education.institution}
            </h3>
            <p className="mt-1 text-sm text-[#CFE4D3]">
              {PORTFOLIO_PROFILE.education.degree}
            </p>
            <p className="mt-3 text-xs text-[#DCD5C6]">
              {PORTFOLIO_PROFILE.education.expectedGraduation}
            </p>
            <p className="mt-1 text-sm font-semibold text-[#DFBE7F]">
              {PORTFOLIO_PROFILE.education.cgpa}
            </p>
          </div>
        </section>

        {/* Skills */}
        <section id="skills">
          <div className="mb-5">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#9CC7A5] uppercase">
              Digital Greenhouse
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#FAF6EE]">
              Skills &amp; Technologies
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SKILL_CATEGORIES.map((category) => (
              <InteractiveSkillCard
                key={category.id}
                category={category}
                isHighlighted={false}
                onHoverChange={() => {}}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        </section>

        {/* Projects */}
        <section id="projects">
          <div className="mb-5">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#9CC7A5] uppercase">
              Enter My Creations
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#FAF6EE]">
              Featured Projects
            </h2>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {PROJECTS.map((project) => (
              <article
                key={project.id}
                className="hud-panel flex flex-col justify-between rounded-md p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm border border-[#9CC7A5]/35 bg-[#6BA37C]/12 px-2.5 py-0.5 text-[11px] text-[#E4F2E7]">
                      {project.subtitle}
                    </span>
                    {project.status && (
                      <span className="rounded-sm border border-[#DFBE7F]/40 bg-[#DFBE7F]/12 px-2.5 py-0.5 text-[11px] text-[#F5DFA9]">
                        {project.status}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-3 text-2xl font-semibold text-[#FAF6EE]">
                    {project.title}
                  </h3>
                  {project.achievement && (
                    <p className="mt-2 text-xs font-medium text-[#DFBE7F]">
                      {project.achievement}
                    </p>
                  )}
                  <p className="mt-2.5 text-sm leading-relaxed text-[#DCD5C6]">
                    {project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-[#1B3124] border border-white/10 px-2 py-0.5 font-mono text-[11px] text-[#C8E4CD]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2.5 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="rounded-sm bg-[#DFBE7F] px-4 py-1.5 text-xs font-semibold text-[#15241B] transition hover:bg-[#ebd099]"
                  >
                    Project Details
                  </button>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3.5 py-1.5 text-xs text-[#FAF6EE] transition hover:border-[#9CC7A5]/50"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Experience, Achievements & Volunteering */}
        <section id="journey" className="grid gap-6 lg:grid-cols-2">
          <div className="hud-panel rounded-md p-7">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#9CC7A5] uppercase">
              Experience
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold text-[#FAF6EE]">
              {EXPERIENCE.organization}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#DFBE7F]">
              {EXPERIENCE.role} | {EXPERIENCE.period}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#DCD5C6]">
              {EXPERIENCE.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9CC7A5]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <a
              href={EXPERIENCE.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#9CC7A5] hover:text-[#DFBE7F]"
            >
              <span>Visit DevHost ({EXPERIENCE.websiteLabel})</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="space-y-6">
            <div className="hud-panel rounded-md p-7">
              <p className="text-xs font-semibold tracking-[0.22em] text-[#DFBE7F] uppercase">
                Achievements
              </p>
              <div className="mt-4 space-y-3">
                {ACHIEVEMENTS.map((a) => (
                  <div key={a.id} className="border-b border-white/10 pb-3 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-[#FAF6EE]">{a.title}</h3>
                      <span className="font-mono text-xs text-[#C8C3B4]">{a.year}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#DCD5C6]">{a.detail}</p>
                    {a.linkUrl && (
                      <a
                        href={a.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#9CC7A5] hover:text-[#DFBE7F]"
                      >
                        <span>{a.linkLabel}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="hud-panel rounded-md p-7">
              <p className="text-xs font-semibold tracking-[0.22em] text-[#9CC7A5] uppercase">
                Volunteering
              </p>
              <div className="mt-4 space-y-2.5 text-sm">
                {VOLUNTEERING.map((v) => (
                  <div key={v.id} className="flex items-baseline justify-between gap-2">
                    <span className="font-medium text-[#FAF6EE]">
                      {v.role} — {v.organization}
                    </span>
                    <span className="font-mono text-xs text-[#C8C3B4]">{v.year}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Connect Footer */}
        <footer
          id="connect"
          className="hud-panel flex flex-col justify-between gap-5 rounded-md p-8 sm:flex-row sm:items-center"
        >
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#FAF6EE]">
              {PORTFOLIO_PROFILE.outro.headline}
            </h2>
            <p className="mt-1 text-sm text-[#DFBE7F]">
              {PORTFOLIO_PROFILE.outro.subheadline}
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#E4DED0]">
              <a
                href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[#DFBE7F]"
              >
                <Mail className="h-3.5 w-3.5 text-[#9CC7A5]" />
                {PORTFOLIO_PROFILE.contact.email}
              </a>
              <a
                href={PORTFOLIO_PROFILE.contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#DFBE7F]"
              >
                <LinkedInIcon className="h-3.5 w-3.5 text-[#9CC7A5]" />
                LinkedIn
              </a>
              <a
                href={PORTFOLIO_PROFILE.contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#DFBE7F]"
              >
                <GitHubIcon className="h-3.5 w-3.5 text-[#DFBE7F]" />
                GitHub
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenConnect}
            className="shrink-0 rounded-sm bg-[#DFBE7F] px-6 py-2.5 text-xs font-semibold text-[#15241B] transition hover:bg-[#ebd099]"
          >
            Let&apos;s Connect
          </button>
        </footer>
      </div>
    </main>
  );
};
