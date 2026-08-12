"use client";

import React from "react";

export default function UploadPreview({ file, onRemove }) {
  if (!file) return null;

  const isImage = file.type?.startsWith("image/") || /\.(jpg|jpeg|png)$/i.test(file.name);
  const icon = isImage ? "🖼" : "📄";

  return (
    <div className="flex items-center justify-between gap-3 px-3.5 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-semibold mb-2 shadow-2xs animate-in slide-in-from-bottom-2 duration-150">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-base shrink-0">{icon}</span>
        <span className="truncate max-w-[220px] sm:max-w-xs">{file.name}</span>
        <span className="text-[10px] text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 uppercase font-bold shrink-0">
          {(file.size / 1024).toFixed(0)} KB
        </span>
      </div>

      <button
        type="button"
        onClick={onRemove}
        className="w-6 h-6 rounded-lg bg-emerald-100 hover:bg-rose-100 hover:text-rose-600 text-emerald-700 flex items-center justify-center transition-colors cursor-pointer shrink-0 font-bold"
        aria-label="Remove attached file"
        title="Remove file"
      >
        ✕
      </button>
    </div>
  );
}
