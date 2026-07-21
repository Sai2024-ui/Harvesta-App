import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function StoreSettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Settings</h1>
        <p className="text-neutral-500 text-sm mt-1">Configure your farm store details and payouts.</p>
      </div>

      <Card className="flex flex-col gap-6 max-w-2xl">
        <h3 className="text-lg font-bold text-neutral-800">Store Profile</h3>
        <div className="flex flex-col gap-4">
          <Input label="Store Name" defaultValue="Farmer Store" />
          <Input label="Store Location / Address" defaultValue="California, USA" />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-neutral-700">Store Description</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 transition-all"
              rows={4}
              defaultValue="Providing premium crops and organic honey directly to the community."
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-neutral-50 pt-4 mt-2">
          <Button variant="outline">Cancel</Button>
          <Button variant="primary">Save Configuration</Button>
        </div>
      </Card>
    </div>
  );
}
