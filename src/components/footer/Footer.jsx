import React from "react";
import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-neutral-900 text-neutral-400 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* Brand logo & tagline */}
          <div className="flex flex-col gap-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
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
              <span className="text-lg font-bold tracking-tight text-white">
                Harvest<span className="text-primary-500">a</span>
              </span>
            </Link>
            <p className="text-sm max-w-sm">
              Cultivating direct connection between quality producers and selective consumers.
            </p>
          </div>

          {/* Links Section */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
            <Link href="/about" className="hover:text-white transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms & Conditions
            </Link>
          </div>
        </div>

        {/* Separator / Copyright info */}
        <div className="mt-8 pt-8 border-t border-neutral-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
          <p>© {currentYear} Harvesta Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-neutral-600">Fresh from field to market</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
