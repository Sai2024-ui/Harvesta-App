"use client";

import React from "react";

export default function ChatWelcome({ onSelectExample, disabled }) {
  const suggestions = [
    {
      title: "Soil Report Analysis",
      prompt: "Analyze this soil report.",
      icon: "🌱",
    },
    {
      title: "Crop Disease Diagnosis",
      prompt: "What disease is this? Suggest medicines.",
      icon: "🔬",
    },
    {
      title: "Irrigation Schedule",
      prompt: "My pincode is 523316. Can I irrigate tomatoes tomorrow?",
      icon: "💧",
    },
    {
      title: "Market Price Advisory",
      prompt: "I have 300kg tomatoes and 150kg onions. Is today a good day to sell?",
      icon: "📈",
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center my-auto py-8 px-4 text-center space-y-6 max-w-2xl mx-auto animate-in fade-in duration-300">
      <div className="w-16 h-16 rounded-2xl bg-primary-100 border border-primary-200 flex items-center justify-center text-3xl shadow-xs">
        🤖
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
          Welcome to Clovy AI
        </h2>
        <p className="text-sm text-neutral-500 max-w-md mx-auto">
          Ask questions about soil health, crop diseases, irrigation schedules, or crop pricing advice.
        </p>
      </div>

      {/* Suggested Prompt Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full pt-2">
        {suggestions.map((item, idx) => (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => onSelectExample(item.prompt)}
            className="p-4 text-left bg-white border border-neutral-200/80 hover:border-primary-400 hover:bg-primary-50/40 rounded-2xl shadow-2xs hover:shadow-xs transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-2.5 mb-1">
              <span className="text-lg">{item.icon}</span>
              <span className="text-xs font-bold text-neutral-800 group-hover:text-primary-700">
                {item.title}
              </span>
            </div>
            <p className="text-xs text-neutral-500 line-clamp-2">{item.prompt}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
