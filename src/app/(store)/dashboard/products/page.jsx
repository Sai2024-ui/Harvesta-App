import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function StoreProductsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Products</h1>
          <p className="text-neutral-500 text-sm mt-1">Manage and edit your crop offerings.</p>
        </div>
        <Button variant="primary">Add New Crop</Button>
      </div>

      <Card className="p-0 overflow-hidden border border-neutral-100">
        <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
          <span className="font-bold text-neutral-800">Your Catalog</span>
          <span className="text-xs text-neutral-400">Showing 2 products</span>
        </div>
        <div className="divide-y divide-neutral-50">
          <div className="p-6 flex items-center justify-between hover:bg-neutral-50/50 transition-colors">
            <div>
              <h4 className="font-bold text-neutral-800">Organic Honeycrisp Apples</h4>
              <p className="text-xs text-neutral-400">Category: Fruits | Price: $4.99/lb</p>
            </div>
            <Button variant="outline" size="sm">Edit</Button>
          </div>
          <div className="p-6 flex items-center justify-between hover:bg-neutral-50/50 transition-colors">
            <div>
              <h4 className="font-bold text-neutral-800">Fresh Organic Hass Avocados</h4>
              <p className="text-xs text-neutral-400">Category: Fruits | Price: $2.49/unit</p>
            </div>
            <Button variant="outline" size="sm">Edit</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
