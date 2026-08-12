"use client";

import React from "react";

const SUGGESTED_PROMPTS = [
  { text: "Analyze my soil report", icon: "🌱" },
  { text: "Detect disease from this image", icon: "🍅" },
  { text: "Can I irrigate tomorrow?", icon: "🌦" },
  { text: "Should I sell tomatoes today?", icon: "📈" },
  { text: "Recommend crops for my land", icon: "🥬" },
];

export default function SuggestedPrompts({ onSelectPrompt, disabled }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 max-w-2xl mx-auto w-full gap-6 animate-in fade-in duration-300">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-primary-600 text-white flex items-center justify-center text-3xl shadow-lg shadow-emerald-200">
        🌱
      </div>

      <div className="flex flex-col gap-1 max-w-lg">
        <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
          How can Clovy AI help your harvest today?
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 font-medium">
          Ask questions about soil health, crop disease detection, weather forecasts, or market pricing trends.
        </p>
      </div>

      {/* Grid of suggested prompt buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-2">
        {SUGGESTED_PROMPTS.map((item, idx) => (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => onSelectPrompt(`${item.icon} ${item.text}`)}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition-all duration-150 group cursor-pointer disabled:opacity-50"
          >
            <span className="text-xl shrink-0 group-hover:scale-110 transition-transform">
              {item.icon}
            </span>
            <span className="text-xs font-bold text-neutral-700 group-hover:text-emerald-900 leading-snug">
              {item.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
