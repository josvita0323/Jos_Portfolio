"use client";

import React, { useState } from "react";
import { SkillCategory } from "@/data/portfolio";

interface InteractiveSkillCardProps {
  category: SkillCategory;
  isHighlighted: boolean;
  onHoverChange: (id: string | null) => void;
  reducedMotion?: boolean;
}

export const InteractiveSkillCard: React.FC<InteractiveSkillCardProps> = ({
  category,
  isHighlighted,
  onHoverChange,
}) => {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  return (
    <div
      onMouseEnter={() => onHoverChange(category.id)}
      onMouseLeave={() => {
        setHoveredItem(null);
        onHoverChange(null);
      }}
      className={`hud-panel rounded-sm p-3.5 transition-colors duration-200 ${
        isHighlighted
          ? "border-[#DFBE7F]/70 bg-[#171F1A]/95"
          : "hover:border-[#FAF6EE]/30"
      }`}
    >
      <div className="mb-2 flex items-baseline justify-between gap-2 border-b border-white/10 pb-2">
        <h3 className="font-display text-lg font-medium text-[#FAF6EE]">
          {category.title}
        </h3>
        <span className="text-[11px] text-[#B8B2A4]">{category.subtitle}</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {category.items.map((item) => {
          const isItemHovered = hoveredItem === item.name;
          return (
            <button
              key={item.name}
              type="button"
              onMouseEnter={() => setHoveredItem(item.name)}
              onFocus={() => setHoveredItem(item.name)}
              onBlur={() => setHoveredItem(null)}
              className={`rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                isItemHovered
                  ? "border-[#DFBE7F]/65 bg-[#DFBE7F]/15 text-[#FAF6EE]"
                  : "border-white/12 bg-white/[0.03] text-[#E6E0D3] hover:border-white/30"
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      <div className="mt-2 min-h-[16px] text-[11px] text-[#C6D4C8]">
        {hoveredItem
          ? category.items.find((i) => i.name === hoveredItem)?.detail
          : "Select or hover a technology for focus details"}
      </div>
    </div>
  );
};
