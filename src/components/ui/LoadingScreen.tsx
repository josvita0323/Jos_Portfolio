"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PORTFOLIO_PROFILE } from "@/data/portfolio";

interface LoadingScreenProps {
  isVisible: boolean;
  onSkipTo2D: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  isVisible,
  onSkipTo2D,
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="portfolio-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: "easeOut" } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#121814] px-6 text-center"
        >
          <div className="relative mb-7 flex h-16 w-16 items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-[#DFBE7F]/25 border-t-[#DFBE7F]"
            />
            <span className="font-display text-xl font-medium text-[#FAF6EE]">
              J
            </span>
          </div>

          <p className="mb-2 text-[11px] font-medium tracking-[0.28em] text-[#A8B8AA] uppercase">
            Nature Meets Technology
          </p>
          <h1 className="font-display text-3xl font-medium tracking-wide text-[#F6F1E7] sm:text-4xl">
            {PORTFOLIO_PROFILE.name}
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#D8D1C2]/75">
            Loading A World of Ideas...
          </p>

          <button
            type="button"
            onClick={onSkipTo2D}
            className="mt-8 rounded-sm border border-[#F6F1E7]/20 px-4 py-1.5 text-xs text-[#D8D1C2] transition hover:border-[#DFBE7F]/50 hover:text-[#FAF6EE]"
          >
            Switch to 2D View
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
