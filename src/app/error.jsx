"use client";

import React, { useEffect } from "react";
import Button from "@/components/ui/Button";

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log error to console or error reporter
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center min-h-[60vh] p-6 text-center bg-white">
      <div className="max-w-md flex flex-col items-center gap-6">
        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-3xl font-bold">
          !
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Something went wrong
          </h2>
          <p className="text-neutral-500 text-sm">
            We encountered an unexpected error. Don't worry, the crops are safe! Please try reloading the page.
          </p>
        </div>
        <div className="flex gap-4">
          <Button variant="primary" onClick={() => reset()}>
            Try Again
          </Button>
          <Button variant="outline" onClick={() => window.location.href = "/"}>
            Go Back Home
          </Button>
        </div>
      </div>
    </div>
  );
}
