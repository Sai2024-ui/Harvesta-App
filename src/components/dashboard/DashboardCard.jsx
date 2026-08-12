"use client";

import React from "react";

export default function DashboardCard({
  title,
  value,
  subtext,
  change,
  changeType = "positive", // positive, negative, neutral
  icon,
  className = "",
}) {
  const getChangeStyles = () => {
    if (changeType === "positive") {
      return "text-emerald-700 bg-emerald-50 border-emerald-100";
    }
    if (changeType === "negative") {
      return "text-rose-700 bg-rose-50 border-rose-100";
    }
    return "text-neutral-600 bg-neutral-100 border-neutral-200";
  };

  return (
    <div
      className={`p-6 rounded-2xl bg-white border border-neutral-100 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-neutral-500 tracking-wide">
          {title}
        </span>
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center text-lg shadow-2xs">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="text-3xl font-extrabold text-neutral-900 tracking-tight">
          {value}
        </span>
        {change && (
          <span
            className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full border ${getChangeStyles()}`}
          >
            {change}
          </span>
        )}
      </div>

      {subtext && (
        <p className="text-xs text-neutral-400 font-medium mt-2">
          {subtext}
        </p>
      )}
    </div>
  );
}
