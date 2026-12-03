"use client";

import React from "react";
import { CHAPTERS } from "@/data/portfolio";

interface NavigationBarProps {
  activeChapterId: string;
  mode: "3d" | "2d";
  onToggleMode: () => void;
  onJumpToChapter: (chapterId: string) => void;
  onOpenConnect: () => void;
}

export const NavigationBar: React.FC<NavigationBarProps> = ({
  activeChapterId,
  mode,
  onToggleMode,
  onJumpToChapter,
  onOpenConnect,
}) => {
  const navChapters = CHAPTERS.filter((c) => c.id !== "portal");

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-[#FAF6EE]/10 bg-gradient-to-b from-[#111713]/85 via-[#111713]/60 to-[#111713]/35 backdrop-blur-[6px]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        {/* Clean Editorial Wordmark */}
        <button
          type="button"
          onClick={() => onJumpToChapter("workspace")}
          className="font-display text-xl font-medium tracking-wide text-[#FAF6EE] transition-colors hover:text-[#DFBE7F]"
        >
          Josvita
        </button>

        {/* Understated Inline Section Navigation */}
        <nav
          aria-label="Portfolio chapters"
          className="hidden md:flex items-center gap-6"
        >
          {navChapters.map((chapter) => {
            const isActive = activeChapterId === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onJumpToChapter(chapter.id)}
                className={`relative py-1 text-xs font-medium tracking-wide transition-colors ${
                  isActive
                    ? "text-[#FAF6EE]"
                    : "text-[#D4CEC0]/75 hover:text-[#FAF6EE]"
                }`}
              >
                <span>{chapter.label}</span>
                {isActive && (
                  <span className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#DFBE7F]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Clean Text-Based Mode Switch & Connect Action */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMode}
            title={
              mode === "3d"
                ? "Switch to lightweight 2D reading mode"
                : "Switch to immersive 3D experience"
            }
            className="rounded-sm border border-[#FAF6EE]/20 px-3 py-1.5 text-xs font-medium text-[#E6E0D3] transition-colors hover:border-[#FAF6EE]/45 hover:text-[#FAF6EE]"
          >
            {mode === "3d" ? "2D View" : "3D World"}
          </button>

          <button
            type="button"
            onClick={onOpenConnect}
            className="rounded-sm bg-[#DFBE7F] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#141D17] transition-colors hover:bg-[#ebd099]"
          >
            Let&apos;s Connect
          </button>
        </div>
      </div>

      {/* Compact Mobile Underlined Chapter Row */}
      <div className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[#FAF6EE]/8 px-5 py-2 no-scrollbar">
        {navChapters.map((chapter) => {
          const isActive = activeChapterId === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onJumpToChapter(chapter.id)}
              className={`shrink-0 border-b pb-0.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? "border-[#DFBE7F] text-[#FAF6EE]"
                  : "border-transparent text-[#D4CEC0]/75 hover:text-[#FAF6EE]"
              }`}
            >
              {chapter.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
