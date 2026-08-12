"use client";

import React from "react";

export default function ThinkingBubble() {
  return (
    <div className="flex items-start gap-3 max-w-[80%] animate-in fade-in duration-200">
      <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center text-white text-base font-bold shadow-2xs shrink-0 mt-0.5">
        🤖
      </div>

      <div className="px-4 py-3.5 bg-neutral-100/90 border border-neutral-200/70 rounded-2xl rounded-tl-xs shadow-2xs flex items-center gap-1.5">
        <span className="text-xs font-semibold text-neutral-500 mr-1">Clovy is thinking</span>
        <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
        <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
        <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" />
      </div>
    </div>
  );
}
