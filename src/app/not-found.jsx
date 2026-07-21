import React from "react";
import Button from "@/components/ui/Button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center min-h-[60vh] p-6 text-center bg-white">
      <div className="max-w-md flex flex-col items-center gap-6">
        <span className="text-8xl font-black text-primary-100 select-none">404</span>
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Page Not Found
          </h2>
          <p className="text-neutral-500 text-sm">
            We searched far and wide, but we couldn't find this crop. It might have been harvested already or moved.
          </p>
        </div>
        <Link href="/" className="inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 bg-primary-600 hover:bg-primary-700 text-white shadow-sm focus:ring-primary-500 px-5 py-2.5 text-base active:scale-[0.98]">
          Return Home
        </Link>
      </div>
    </div>
  );
}
