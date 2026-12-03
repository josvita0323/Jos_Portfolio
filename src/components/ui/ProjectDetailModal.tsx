"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";
import { GitHubIcon } from "./BrandIcons";
import { ProjectItem } from "@/data/portfolio";

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B140E]/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="hud-panel relative w-full max-w-2xl rounded-md p-6 sm:p-8 text-[#F6F1E7]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute top-5 right-5 rounded-full border border-white/15 bg-white/5 p-2 text-[#D8D1C2] transition hover:border-[#DFBE7F]/50 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-3 flex flex-wrap items-center gap-2 pr-10">
              <span
                className="rounded-sm px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase"
                style={{
                  backgroundColor: `${project.accentColor}22`,
                  color: "#EBF4EC",
                  border: `1px solid ${project.accentColor}55`,
                }}
              >
                {project.subtitle}
              </span>

              {project.status && (
                <span className="rounded-sm border border-[#DFBE7F]/45 bg-[#DFBE7F]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#F5DFA9]">
                  Status: {project.status}
                </span>
              )}

              {project.achievement && (
                <span className="rounded-sm border border-[#DFBE7F]/45 bg-[#DFBE7F]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#F5DFA9]">
                  {project.achievement}
                </span>
              )}
            </div>

            <h2 className="font-display text-3xl font-semibold text-[#FAF6EE] sm:text-4xl">
              {project.title}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#DFD8CA] sm:text-base">
              {project.description}
            </p>

            <div className="mt-6">
              <h3 className="text-xs font-semibold tracking-[0.2em] text-[#9CC7A5] uppercase">
                Key Capabilities
              </h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {project.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-[#EFE9DC]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#89BC95]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-semibold tracking-[0.2em] text-[#9CC7A5] uppercase">
                Technology Stack
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/15 bg-[#1B2F23]/80 px-3 py-1 font-mono text-xs text-[#E5DFD2]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-[#DFBE7F] px-5 py-2 text-xs font-semibold text-[#15241B] transition hover:bg-[#ebd099]"
              >
                <GitHubIcon className="h-4 w-4" />
                <span>View Repository on GitHub</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-sm border border-white/15 px-4 py-2 text-xs text-[#D8D1C2] transition hover:border-white/35 hover:text-white"
              >
                Return to World
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
