import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function StoresPage() {
  const dummyStores = [
    { id: 1, name: "Green Valley Organics", location: "California, USA", products: 45, rating: "4.9" },
    { id: 2, name: "Sunshine Citrus Farms", location: "Florida, USA", products: 28, rating: "4.8" },
    { id: 3, name: "Mountain Dairy Co-op", location: "Colorado, USA", products: 17, rating: "4.7" },
    { id: 4, name: "Prairie Wheat Growers", location: "Kansas, USA", products: 12, rating: "4.6" },
  ];

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-100 pb-6 mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Stores</h1>
          <p className="text-neutral-500 text-sm mt-1">Browse registered agricultural producers on Harvesta.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">Filter Stores</Button>
          <Button variant="primary">Register Your Store</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {dummyStores.map((store) => (
          <Card key={store.id} hoverable className="flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg mb-3">
                {store.name.charAt(0)}
              </div>
              <h3 className="text-lg font-bold text-neutral-800 line-clamp-1">{store.name}</h3>
              <p className="text-xs text-neutral-400 flex items-center gap-1 mt-1">
                <svg className="w-3.5 h-3.5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {store.location}
              </p>
            </div>
            
            <div className="pt-4 border-t border-neutral-50 flex items-center justify-between text-sm">
              <span className="text-neutral-500">{store.products} products</span>
              <span className="font-semibold text-neutral-800 flex items-center gap-0.5">
                ★ {store.rating}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
