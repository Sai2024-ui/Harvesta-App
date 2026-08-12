"use client";

import React, { useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import { useToast } from "@/context/ToastContext";

export default function ChatBubble({ message, onRegenerate }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const isUser = message.sender === "user";
  const isError = message.isError;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      toast.success("Copied response to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy text");
    }
  };

  if (isUser) {
    return (
      <div className="flex flex-col items-end my-3 gap-1.5 animate-in fade-in duration-200">
        <div className="flex items-start gap-2.5 max-w-[85%] sm:max-w-xl">
          <div className="bg-gradient-to-br from-emerald-600 to-primary-600 text-white rounded-2xl rounded-tr-none px-4 py-3 shadow-sm text-sm font-medium leading-relaxed">
            {message.file && (
              <div className="mb-2 pb-2 border-b border-emerald-400/40 text-xs font-semibold flex items-center gap-1.5 text-emerald-100">
                <span>{message.file.type?.startsWith("image/") ? "🖼" : "📄"}</span>
                <span className="truncate max-w-[200px]">{message.file.name}</span>
              </div>
            )}
            <p className="whitespace-pre-wrap">{message.text}</p>
          </div>

          <div className="w-8 h-8 rounded-full bg-neutral-200 text-neutral-700 flex items-center justify-center font-bold text-xs shrink-0">
            ME
          </div>
        </div>
        {message.timestamp && (
          <span className="text-[10px] text-neutral-400 font-medium mr-10">
            {message.timestamp}
          </span>
        )}
      </div>
    );
  }

  // Assistant Bubble
  return (
    <div className="flex flex-col items-start my-3 gap-1.5 animate-in fade-in duration-200">
      <div className="flex items-start gap-3 max-w-[92%] sm:max-w-2xl">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-primary-600 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
          🌱
        </div>

        <div
          className={`rounded-2xl rounded-tl-none p-4 shadow-xs border ${
            isError
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-white border-neutral-100/90 text-neutral-800"
          }`}
        >
          {isError ? (
            <div className="flex flex-col gap-1 text-sm font-medium">
              <p>Sorry, I couldn't process your request. Please try again.</p>
              <span className="text-xs text-rose-500 font-normal">{message.text}</span>
            </div>
          ) : (
            <MarkdownRenderer content={message.text} />
          )}

          {/* Response Actions: Copy & Regenerate */}
          {!isError && (
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-neutral-100 text-xs font-semibold text-neutral-400">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 hover:text-emerald-700 transition-colors cursor-pointer"
                title="Copy response text"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>

              <button
                type="button"
                onClick={() => onRegenerate && onRegenerate(message.promptId)}
                className="flex items-center gap-1 hover:text-emerald-700 transition-colors cursor-pointer"
                title="Regenerate AI response"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Regenerate</span>
              </button>
            </div>
          )}
        </div>
      </div>
      {message.timestamp && (
        <span className="text-[10px] text-neutral-400 font-medium ml-11">
          {message.timestamp}
        </span>
      )}
    </div>
  );
}
