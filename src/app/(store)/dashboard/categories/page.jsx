import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function StoreCategoriesPage() {
  const dummyCategories = ["Fruits", "Vegetables", "Berries", "Grains & Cereals"];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Categories</h1>
          <p className="text-neutral-500 text-sm mt-1">Organize your crop listings into categories.</p>
        </div>
        <Button variant="primary">Create Category</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {dummyCategories.map((category) => (
          <Card key={category} hoverable className="flex items-center justify-between p-6">
            <span className="font-bold text-neutral-800">{category}</span>
            <span className="text-xs text-neutral-400">Active</span>
          </Card>
        ))}
      </div>
    </div>
  );
}
