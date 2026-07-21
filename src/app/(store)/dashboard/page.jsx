import React from "react";
import Card from "@/components/ui/Card";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Dashboard</h1>
        <p className="text-neutral-500 text-sm mt-1">Real-time statistics for your grower shop.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-neutral-400">Total Sales</span>
          <span className="text-3xl font-extrabold text-neutral-900">$1,248.50</span>
          <span className="text-xs text-emerald-600 font-medium">↑ 12% this week</span>
        </Card>
        
        <Card className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-neutral-400">Active Orders</span>
          <span className="text-3xl font-extrabold text-neutral-900">4</span>
          <span className="text-xs text-amber-600 font-medium">2 pending shipment</span>
        </Card>

        <Card className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-neutral-400">Product Views</span>
          <span className="text-3xl font-extrabold text-neutral-900">382</span>
          <span className="text-xs text-neutral-400">Steady traffic</span>
        </Card>
      </div>
    </div>
  );
}
