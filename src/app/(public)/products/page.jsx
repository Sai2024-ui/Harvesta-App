import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function ProductsPage() {
  const dummyProducts = [
    { id: 1, name: "Organic Honeycrisp Apples", price: "$4.99 / lb", category: "Fruits", status: "In Stock" },
    { id: 2, name: "Fresh Organic Hass Avocados", price: "$2.49 / unit", category: "Fruits", status: "In Stock" },
    { id: 3, name: "Heirloom Beefsteak Tomatoes", price: "$3.89 / lb", category: "Vegetables", status: "In Stock" },
    { id: 4, name: "Sweet Organic Strawberries", price: "$5.99 / pack", category: "Berries", status: "Low Stock" },
    { id: 5, name: "Raw Unfiltered Wildflower Honey", price: "$12.50 / jar", category: "Pantry", status: "In Stock" },
    { id: 6, name: "Premium Extra Virgin Olive Oil", price: "$18.00 / bottle", category: "Pantry", status: "In Stock" },
  ];

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-100 pb-6 mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Products</h1>
          <p className="text-neutral-500 text-sm mt-1">Explore all premium agriculture products currently in harvest.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">Filters</Button>
          <Button variant="primary">Add Product</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {dummyProducts.map((product) => (
          <Card key={product.id} hoverable className="flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <div className="aspect-video w-full rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center text-neutral-400 font-medium text-sm">
                Product Image Placeholder
              </div>
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md">
                  {product.category}
                </span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                  product.status === "In Stock" ? "text-emerald-700 bg-emerald-50" : "text-amber-700 bg-amber-50"
                }`}>
                  {product.status}
                </span>
              </div>
              <h3 className="text-lg font-bold text-neutral-800 line-clamp-1">{product.name}</h3>
            </div>
            
            <div className="flex items-center justify-between border-t border-neutral-50 pt-4">
              <span className="text-xl font-extrabold text-neutral-900">{product.price}</span>
              <Button variant="primary" size="sm">Add to Cart</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
