import React from "react";

export default function Input({
  label,
  id,
  type = "text",
  placeholder = "",
  error = "",
  className = "",
  required = false,
  ...props
}) {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-neutral-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        type={type}
        id={id}
        name={id}
        placeholder={placeholder}
        required={required}
        className={`w-full px-4 py-2.5 rounded-xl border bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
          error
            ? "border-red-300 focus:ring-red-200 focus:border-red-500"
            : "border-neutral-200 focus:ring-primary-200 focus:border-primary-500"
        }`}
        {...props}
      />
      {error && <span className="text-xs text-red-600 font-medium">{error}</span>}
    </div>
  );
}
