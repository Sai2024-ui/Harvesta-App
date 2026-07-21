import React from "react";
import Link from "next/link";

export default function AuthLayout({ children }) {
  return (
    <div className="flex-1 min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left panel: Brand and background gradient */}
      <div className="hidden md:flex md:w-1/2 gradient-hero text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.08),transparent)] pointer-events-none" />
        <Link href="/" className="flex items-center gap-2 relative z-10 self-start">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center backdrop-blur-md">
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707.707M12 7a5 5 0 015 5c0 2.2-1 4.5-5 7-4-2.5-5-4.8-5-7a5 5 0 015-5z"
              />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-white">Harvesta</span>
        </Link>

        <div className="flex flex-col gap-4 relative z-10 max-w-md">
          <h2 className="text-3xl font-bold tracking-tight leading-snug">
            Fresh harvest, fair prices, delivered directly to your doorstep.
          </h2>
          <p className="text-sm text-emerald-100/80 leading-relaxed font-light">
            Join the Harvesta community today and experience the future of digital farming marketplaces.
          </p>
        </div>

        <div className="text-xs text-emerald-200/50 relative z-10">
          © {new Date().getFullYear()} Harvesta Inc. All rights reserved.
        </div>
      </div>

      {/* Right panel: Children pages */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 py-12 sm:px-6 lg:px-8 bg-neutral-50/50">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
}
