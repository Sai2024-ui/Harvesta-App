"use client";

import React from "react";

export default function LoadingBubble() {
  return (
    <div className="flex items-start gap-3 my-3 animate-in fade-in duration-200">
      {/* Clovy AI Avatar */}
      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-primary-600 text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
        🌱
      </div>

      <div className="bg-white border border-neutral-100 rounded-2xl rounded-tl-none p-4 shadow-xs flex items-center gap-2.5 text-xs font-semibold text-neutral-600">
        <span>Clovy is thinking</span>
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.3s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.15s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
        </div>
      </div>
    </div>
  );
}
