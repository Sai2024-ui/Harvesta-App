"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

export default function WishlistPage() {
  const toast = useToast();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/wishlist");
      if (res.ok) {
        const data = await res.json();
        setWishlistItems(data.wishlist || []);
      } else {
        toast.error("Failed to load wishlist");
      }
    } catch (err) {
      console.error("Wishlist load error:", err);
      toast.error("An error occurred while loading your wishlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemoveFromWishlist = async (productId) => {
    try {
      setRemovingId(productId);
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (res.ok) {
        setWishlistItems((prev) => prev.filter((item) => item.productId?._id !== productId));
        toast.success("Removed from wishlist");
      } else {
        toast.error("Failed to remove item from wishlist");
      }
    } catch (err) {
      console.error("Remove wishlist error:", err);
      toast.error("Failed to remove item");
    } finally {
      setRemovingId(null);
    }
  };

  const handleAddToCart = async (product) => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id, quantity: 1 }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || `Added ${product.name} to cart`);
      } else if (res.status === 401) {
        toast.error("Please log in to add items to your cart");
      } else {
        toast.error(data.error || "Failed to add product to cart");
      }
    } catch (err) {
      console.error("Cart update error:", err);
      toast.error("Failed to add product to cart");
    }
  };

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-6">
      {/* Header */}
      <div className="border-b border-neutral-100 pb-6">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Wishlist</h1>
        <p className="text-neutral-500 text-sm mt-1">Keep track of your saved organic crops and products.</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-neutral-400">
          <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <p className="text-sm font-medium">Loading your saved items...</p>
        </div>
      ) : wishlistItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => {
            const product = item.productId;
            if (!product) return null;

            return (
              <Card key={item._id} hoverable className="flex flex-col justify-between overflow-hidden gap-4">
                {/* Product Image Header */}
                <div className="relative aspect-4/3 -mx-6 -mt-6 bg-neutral-100 border-b border-neutral-100 overflow-hidden" style={{ width: 'calc(100% + 3rem)' }}>
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-300 font-semibold text-xs">
                      No Image Available
                    </div>
                  )}

                  {/* Heart indicator */}
                  <div className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 shadow-md flex items-center justify-center text-rose-500 text-sm">
                    ❤️
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-primary-700 bg-primary-50 px-2 py-0.5 rounded truncate max-w-[140px]">
                      {typeof product.category === "string" ? product.category : product.category?.name || "Crop"}
                    </span>
                    <span className="text-xs font-bold text-amber-500">★★★★★ 5.0</span>
                  </div>

                  <h3 className="text-base font-bold text-neutral-800 line-clamp-1">
                    {product.name}
                  </h3>

                  {product.storeId?.storeName && (
                    <p className="text-xs text-neutral-400 flex items-center gap-1 font-medium truncate">
                      <svg className="w-3.5 h-3.5 text-neutral-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      Store: {product.storeId.storeName}
                    </p>
                  )}

                  <span className="text-lg font-extrabold text-neutral-900 mt-1">
                    ₹{product.price} <span className="text-xs text-neutral-400 font-normal">/ {product.unit || "kg"}</span>
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 border-t border-neutral-100 pt-4 mt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={removingId === product._id}
                    onClick={() => handleRemoveFromWishlist(product._id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 border-neutral-200"
                    title="Remove from Wishlist"
                  >
                    {/* Trash Icon */}
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="text-center py-16 flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center text-2xl">
            ♡
          </div>
          <h3 className="text-lg font-bold text-neutral-800">Your wishlist is currently empty</h3>
          <p className="text-xs text-neutral-400 max-w-sm">
            Save crops and products you are interested in while browsing stores to find them easily later.
          </p>
          <Link
            href="/products"
            className="mt-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl text-sm transition-all shadow-xs"
          >
            Explore Products
          </Link>
        </Card>
      )}
    </div>
  );
}
