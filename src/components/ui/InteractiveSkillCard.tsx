"use client";

import React, { useState } from "react";
import { SkillCategory } from "@/data/portfolio";

interface InteractiveSkillCardProps {
  category: SkillCategory;
  index: number;
  isHighlighted: boolean;
  onHoverChange: (id: string | null) => void;
}

export const InteractiveSkillCard: React.FC<InteractiveSkillCardProps> = ({
  category,
  index,
  isHighlighted,
  onHoverChange,
}) => {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const activeDetail = hoveredItem
    ? category.items.find((i) => i.name === hoveredItem)?.detail
    : category.subtitle;

  return (
    <div
      onMouseEnter={() => onHoverChange(category.id)}
      onMouseLeave={() => {
        setHoveredItem(null);
        onHoverChange(null);
      }}
      className={`editorial-plate border-t-2 p-4 transition-colors duration-200 ${
        isHighlighted
          ? "border-t-[#DFBE7F] bg-[#161E19]/95"
          : "border-t-white/15 hover:border-t-[#DFBE7F]/60"
      }`}
    >
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[10px] tracking-widest text-[#DFBE7F]/85">
            0{index + 1}
          </span>
          <h3 className="font-display text-xl font-medium text-[#FAF6EE]">
            {category.title}
          </h3>
        </div>
        <span className="font-mono text-[10px] text-[#A8B8AA]">
          {category.items.length} {category.items.length === 1 ? "tech" : "stack"}
        </span>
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
              className={`border px-2.5 py-1 text-xs font-medium transition-colors ${
                isItemHovered
                  ? "border-[#DFBE7F]/70 bg-[#DFBE7F]/15 text-[#FAF6EE]"
                  : "border-white/12 bg-white/[0.03] text-[#E6E0D3] hover:border-white/30"
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      <p className="mt-2.5 border-t border-white/8 pt-2 text-[11px] leading-snug text-[#C4BFB2]">
        {activeDetail}
      </p>
    </div>
  );
};
