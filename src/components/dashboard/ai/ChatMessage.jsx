"use client";

import React, { useState } from "react";

export default function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.sender === "user";

  const handleCopy = () => {
    if (!message.text) return;
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    return (
      <div className="flex flex-col items-end space-y-1.5 animate-in fade-in slide-in-from-bottom-2 duration-200">
        <div className="max-w-[85%] sm:max-w-[75%] space-y-2">
          {/* File attachment preview if present */}
          {message.file && (
            <div className="flex items-center gap-2.5 p-2.5 bg-primary-700/80 text-white rounded-xl border border-primary-500/40 text-xs shadow-2xs ml-auto w-fit max-w-full">
              <div className="p-1.5 rounded-lg bg-primary-800/80 shrink-0">
                {message.file.type?.includes("pdf") || message.file.name?.toLowerCase().endsWith(".pdf") ? (
                  <svg className="w-4 h-4 text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
              </div>
              <span className="truncate font-medium max-w-[200px]" title={message.file.name}>
                {message.file.name}
              </span>
            </div>
          )}

          {/* User message text bubble */}
          {message.text && (
            <div className="px-4 py-3 bg-primary-600 text-white rounded-2xl rounded-tr-xs shadow-2xs text-sm leading-relaxed whitespace-pre-wrap font-sans">
              {message.text}
            </div>
          )}
        </div>
        {message.timestamp && (
          <span className="text-[10px] text-neutral-400 font-medium pr-1">{message.timestamp}</span>
        )}
      </div>
    );
  }

  // Clovy AI Response Bubble
  return (
    <div className="flex items-start gap-3 max-w-[90%] sm:max-w-[80%] animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center text-white text-base font-bold shadow-2xs shrink-0 mt-0.5">
        🤖
      </div>

      <div className="space-y-1 group">
        <div className="px-4 py-3.5 bg-neutral-100/90 text-neutral-900 border border-neutral-200/70 rounded-2xl rounded-tl-xs shadow-2xs text-sm leading-relaxed whitespace-pre-wrap font-sans">
          {message.text}
        </div>

        <div className="flex items-center gap-3 pl-1">
          {message.timestamp && (
            <span className="text-[10px] text-neutral-400 font-medium">{message.timestamp}</span>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-[11px] font-medium text-neutral-400 hover:text-neutral-700 flex items-center gap-1"
            title="Copy response"
          >
            {copied ? (
              <span className="text-emerald-600 font-semibold">Copied!</span>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
