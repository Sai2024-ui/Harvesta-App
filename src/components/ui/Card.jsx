import React from "react";

export default function Card({
  children,
  className = "",
  hoverable = false,
  onClick,
  ...props
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white border border-neutral-100/80 rounded-2xl p-6 shadow-xs transition-all duration-300 ${
        hoverable ? "hover:shadow-md hover:border-neutral-200/50 hover:translate-y-[-2px] cursor-pointer" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
