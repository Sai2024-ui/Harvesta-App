"use client";

import React, { useRef } from "react";

export default function ChatInputBar({
  prompt,
  setPrompt,
  file,
  setFile,
  onSend,
  disabled,
}) {
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if ((prompt.trim() || file) && !disabled) {
        onSend();
      }
    }
  };

  const isPdf = file?.type === "application/pdf" || file?.name.toLowerCase().endsWith(".pdf");

  return (
    <div className="sticky bottom-0 bg-neutral-50/90 backdrop-blur-md pt-2 pb-4 px-2 sm:px-4 border-t border-neutral-200/60 z-20">
      <div className="max-w-4xl mx-auto space-y-2">
        {/* Attachment Chip Preview (Above Input Bar) */}
        {file && (
          <div className="flex items-center gap-2 animate-in fade-in slide-in-from-bottom-1 duration-150">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-neutral-200 rounded-xl shadow-2xs text-xs text-neutral-800 font-medium">
              <span className={`p-1 rounded-md ${isPdf ? "bg-red-100 text-red-600" : "bg-emerald-100 text-emerald-600"}`}>
                {isPdf ? (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
              </span>
              <span className="truncate max-w-[220px]" title={file.name}>
                {file.name}
              </span>
              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={disabled}
                className="p-0.5 text-neutral-400 hover:text-red-500 rounded-md transition-colors ml-1"
                aria-label="Remove attached file"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Input Control Box */}
        <div className="relative flex items-center bg-white border border-neutral-200/90 rounded-2xl shadow-xs focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500 transition-all">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*,.pdf,application/pdf"
            disabled={disabled}
            className="hidden"
            id="chat-file-input"
          />

          {/* Paperclip / Attachment Button */}
          <label
            htmlFor="chat-file-input"
            className={`p-3 text-neutral-400 hover:text-primary-600 transition-colors cursor-pointer shrink-0 ${
              disabled ? "opacity-50 cursor-not-allowed" : ""
            }`}
            title="Attach image or PDF document"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </label>

          {/* Prompt Textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Ask Clovy anything about agriculture..."
            className="w-full py-3 px-2 text-sm text-neutral-900 placeholder:text-neutral-400 bg-transparent resize-none focus:outline-none max-h-32 min-h-[44px]"
          />

          {/* Send Button */}
          <div className="p-2 shrink-0">
            <button
              type="button"
              onClick={onSend}
              disabled={disabled || (!prompt.trim() && !file)}
              className={`p-2.5 rounded-xl text-white transition-all flex items-center justify-center ${
                disabled || (!prompt.trim() && !file)
                  ? "bg-neutral-200 text-neutral-400 cursor-not-allowed"
                  : "bg-primary-600 hover:bg-primary-700 active:scale-95 shadow-2xs"
              }`}
              title="Send message"
            >
              {disabled ? (
                <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <p className="text-[11px] text-center text-neutral-400">
          Clovy provides intelligent agricultural recommendations. Verify critical decisions with local agronomists.
        </p>
      </div>
    </div>
  );
}
