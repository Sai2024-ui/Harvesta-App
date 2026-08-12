"use client";

import React from "react";

export default function LoadingState() {
  return (
    <div className="bg-white border border-primary-100 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-600">
          <svg className="w-5 h-5 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-neutral-800 text-base">Clovy is Thinking...</h3>
          <p className="text-xs text-neutral-500">Analyzing your agricultural query and document</p>
        </div>
      </div>

      <div className="space-y-2.5 pt-2">
        <div className="h-4 bg-neutral-100 rounded-md w-full animate-pulse" />
        <div className="h-4 bg-neutral-100 rounded-md w-5/6 animate-pulse" />
        <div className="h-4 bg-neutral-100 rounded-md w-4/6 animate-pulse" />
      </div>
    </div>
  );
}
