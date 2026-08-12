"use client";

import React from "react";

export default function PromptInput({ prompt, setPrompt, disabled }) {
  const examplePrompts = [
    "Analyze this soil report.",
    "What disease is this? Suggest medicines.",
    "My pincode is 523316. Can I irrigate tomatoes tomorrow?",
    "I have 300kg tomatoes and 150kg onions. Is today a good day to sell?",
  ];

  return (
    <div className="space-y-3">
      <label htmlFor="clovy-prompt" className="block text-sm font-semibold text-neutral-700">
        Prompt <span className="text-red-500">*</span>
      </label>

      <textarea
        id="clovy-prompt"
        rows={5}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        disabled={disabled}
        placeholder="Ask anything about agriculture..."
        className={`w-full p-4 text-sm bg-white border border-neutral-200 rounded-xl shadow-2xs resize-y transition-all focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 placeholder:text-neutral-400 ${
          disabled ? "bg-neutral-50 text-neutral-400 cursor-not-allowed" : "text-neutral-900"
        }`}
      />

      {/* Suggested Examples */}
      <div className="space-y-2 pt-1">
        <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
          Suggested Examples
        </span>
        <div className="flex flex-wrap gap-2">
          {examplePrompts.map((example, idx) => (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              onClick={() => setPrompt(example)}
              className="text-xs px-3 py-1.5 bg-neutral-100/80 hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200 border border-neutral-200/60 rounded-lg text-neutral-700 font-medium transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
            >
              ✨ {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
