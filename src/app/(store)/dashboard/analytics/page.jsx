import React from "react";
import Card from "@/components/ui/Card";

export default function StoreAnalyticsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Analytics</h1>
        <p className="text-neutral-500 text-sm mt-1">Review sales, visitor traffic, and popular crops.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="flex flex-col gap-4">
          <span className="font-bold text-neutral-800">Monthly Yield Earnings</span>
          <div className="h-48 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center text-neutral-400 text-sm">
            [ Earnings Graph Placeholder ]
          </div>
        </Card>

        <Card className="flex flex-col gap-4">
          <span className="font-bold text-neutral-800">Crop Category Distribution</span>
          <div className="h-48 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center text-neutral-400 text-sm">
            [ Category Pie Chart Placeholder ]
          </div>
        </Card>
      </div>
    </div>
  );
}
