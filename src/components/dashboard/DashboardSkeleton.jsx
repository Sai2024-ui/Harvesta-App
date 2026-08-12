"use client";

import React from "react";

/** Single pulsing skeleton block */
function Bone({ className = "" }) {
  return (
    <div className={`animate-pulse rounded-lg bg-neutral-100 ${className}`} />
  );
}

/** Skeleton for a single stat card */
function CardSkeleton() {
  return (
    <div className="p-6 rounded-2xl bg-white border border-neutral-100 shadow-xs flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between">
        <Bone className="h-4 w-24" />
        <Bone className="h-10 w-10 rounded-xl" />
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <Bone className="h-9 w-16" />
        <Bone className="h-6 w-20 rounded-full" />
      </div>
      <Bone className="h-3 w-32" />
    </div>
  );
}

/** Skeleton for a recent-orders table row */
function OrderRowSkeleton() {
  return (
    <div className="flex items-center gap-4 py-3">
      <Bone className="h-4 w-24" />
      <Bone className="h-4 flex-1" />
      <Bone className="h-4 w-16" />
      <Bone className="h-6 w-20 rounded-full" />
      <Bone className="h-4 w-20 hidden sm:block" />
    </div>
  );
}

/** Skeleton for a low-stock product row */
function LowStockRowSkeleton() {
  return (
    <div className="flex items-center gap-4 py-3">
      <Bone className="h-10 w-10 rounded-xl shrink-0" />
      <div className="flex-1 flex flex-col gap-1.5">
        <Bone className="h-4 w-36" />
        <Bone className="h-3 w-20" />
      </div>
      <Bone className="h-6 w-16 rounded-full" />
    </div>
  );
}

/** Full dashboard skeleton — mirrors the exact layout of the real page */
export default function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      {/* Page title */}
      <div className="flex flex-col gap-2">
        <Bone className="h-7 w-64" />
        <Bone className="h-4 w-96" />
      </div>

      {/* 4 stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>

      {/* Two columns: recent orders + low stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent orders */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Bone className="h-6 w-36" />
            <Bone className="h-4 w-16" />
          </div>
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-5 flex flex-col divide-y divide-neutral-50">
            {Array.from({ length: 5 }).map((_, i) => (
              <OrderRowSkeleton key={i} />
            ))}
          </div>
        </div>

        {/* Low stock products */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Bone className="h-6 w-40" />
            <Bone className="h-4 w-24" />
          </div>
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-5 flex flex-col divide-y divide-neutral-50">
            {Array.from({ length: 3 }).map((_, i) => (
              <LowStockRowSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
