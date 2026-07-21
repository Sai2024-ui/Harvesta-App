"use client";

import React from "react";
import Loader from "@/components/ui/Loader";

export default function Loading() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center min-h-[60vh] p-6 gradient-bg">
      <div className="flex flex-col items-center gap-4 max-w-sm text-center">
        <Loader size="lg" />
        <h2 className="text-xl font-bold tracking-tight text-neutral-800 mt-2">
          Preparing Fresh Harvest...
        </h2>
        <p className="text-neutral-500 text-sm">
          Please wait while we gather the latest marketplace listings.
        </p>
      </div>
    </div>
  );
}
