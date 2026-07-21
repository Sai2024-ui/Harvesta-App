import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function WishlistPage() {
  const dummyWishlist = [
    { id: 1, name: "Premium Extra Virgin Olive Oil", price: "$18.00 / bottle", category: "Pantry" },
    { id: 2, name: "Organic Honeycrisp Apples", price: "$4.99 / lb", category: "Fruits" },
  ];

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1">
      <div className="border-b border-neutral-100 pb-6 mb-8">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Wishlist</h1>
        <p className="text-neutral-500 text-sm mt-1">Keep track of crops you want to buy later.</p>
      </div>

      {dummyWishlist.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {dummyWishlist.map((item) => (
            <Card key={item.id} hoverable className="flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md self-start">
                  {item.category}
                </span>
                <h3 className="text-lg font-bold text-neutral-800 line-clamp-1">{item.name}</h3>
                <span className="text-lg font-extrabold text-neutral-950 mt-1">{item.price}</span>
              </div>
              
              <div className="flex gap-2 border-t border-neutral-50 pt-4 mt-2">
                <Button variant="primary" size="sm" className="flex-1">Add to Cart</Button>
                <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-neutral-200">
                  {/* Trash Can Icon */}
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-16">
          <p className="text-neutral-500 text-sm">Your wishlist is currently empty.</p>
        </Card>
      )}
    </div>
  );
}
