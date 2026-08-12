"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

export default function ProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [togglingWishlist, setTogglingWishlist] = useState(new Set());

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [prodRes, wishlistRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/wishlist"),
        ]);

        if (prodRes.ok) {
          const data = await prodRes.json();
          setProducts(data.products || []);
        }

        if (wishlistRes.ok) {
          const wlData = await wishlistRes.json();
          setWishlistIds(new Set(wlData.productIds || []));
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        toast.error("Failed to load products marketplace");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  // Handle Wishlist Toggle
  const handleWishlistToggle = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    if (togglingWishlist.has(productId)) return;

    // Optimistic UI update
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });

    setTogglingWishlist((prev) => new Set(prev).add(productId));

    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Wishlist updated");
      } else {
        // Revert optimistic update on failure
        setWishlistIds((prev) => {
          const next = new Set(prev);
          if (next.has(productId)) {
            next.delete(productId);
          } else {
            next.add(productId);
          }
          return next;
        });
        toast.error(data.error || "Please log in to manage your wishlist");
      }
    } catch (err) {
      console.error("Wishlist toggle error:", err);
      toast.error("Failed to update wishlist");
    } finally {
      setTogglingWishlist((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  // Add to Cart handler
  const handleAddToCart = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id, quantity: 1 }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || `Added ${product.name} to cart`);
      } else {
        if (res.status === 401) {
          toast.error("Please log in to add items to your cart");
        } else {
          toast.error(data.error || "Failed to add product to cart");
        }
      }
    } catch (err) {
      console.error("Cart update error:", err);
      toast.error("Failed to add product to cart");
    }
  };

  // Extract unique category names
  const categoryNames = Array.from(
    new Set(
      products
        .map((p) => (typeof p.category === "string" ? p.category : p.category?.name))
        .filter(Boolean)
    )
  );

  const filteredProducts = selectedCategory === "all"
    ? products
    : products.filter((p) => {
        const catStr = typeof p.category === "string" ? p.category : p.category?.name;
        return catStr === selectedCategory;
      });

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-100 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Products</h1>
          <p className="text-neutral-500 text-sm mt-1">
            Explore all premium agriculture products currently in harvest across verified local stores.
          </p>
        </div>
      </div>

      {/* Category Filter Pills */}
      {categoryNames.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedCategory === "all"
                ? "bg-primary-600 text-white shadow-xs"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            All Products ({products.length})
          </button>
          {categoryNames.map((catName) => {
            const count = products.filter((p) => p.category?.name === catName).length;
            return (
              <button
                key={catName}
                onClick={() => setSelectedCategory(catName)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === catName
                    ? "bg-primary-600 text-white shadow-xs"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {catName} ({count})
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-neutral-400">
          <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <p className="text-sm font-medium">Loading products marketplace...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <Card className="text-center py-16 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-neutral-800">No products found</h3>
          <p className="text-xs text-neutral-400">Try selecting another category or check back later.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const isWishlisted = wishlistIds.has(product._id);
            const isAvailable = product.isAvailable !== false && product.stockQuantity > 0;

            return (
              <Link
                key={product._id}
                href={`/products/${product._id}`}
                className="block group"
              >
                <Card
                  hoverable
                  className="flex flex-col justify-between overflow-hidden border-neutral-100/80 hover:border-primary-200 h-full"
                >
                  {/* Product Image & Wishlist Heart */}
                  <div className="relative aspect-4/3 -mx-6 -mt-6 bg-neutral-100 border-b border-neutral-100 overflow-hidden mb-3" style={{ width: 'calc(100% + 3rem)' }}>
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-300 font-semibold text-xs">
                        No Product Image
                      </div>
                    )}

                    {/* Wishlist Heart Icon */}
                    <button
                      type="button"
                      onClick={(e) => handleWishlistToggle(e, product._id)}
                      className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 shadow-md backdrop-blur-xs flex items-center justify-center text-rose-500 hover:scale-110 active:scale-95 transition-all"
                      aria-label="Wishlist toggle"
                    >
                      {isWishlisted ? (
                        <span className="text-base">❤️</span>
                      ) : (
                        <span className="text-base text-neutral-400 hover:text-rose-500">♡</span>
                      )}
                    </button>
                  </div>

                  {/* Details */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-primary-700 bg-primary-50 px-2 py-0.5 rounded truncate max-w-[120px]">
                        {typeof product.category === "string" ? product.category : product.category?.name || "General"}
                      </span>
                      <span className="text-xs font-bold text-amber-500 flex items-center gap-0.5">
                        ★★★★★ <span className="text-neutral-700">5.0</span>
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-neutral-800 line-clamp-1 group-hover:text-primary-600 transition-colors">
                      {product.name}
                    </h3>

                    {product.storeId?.storeName && (
                      <span
                        className="text-xs text-neutral-400 flex items-center gap-1 font-medium truncate"
                      >
                        <svg className="w-3 h-3 text-neutral-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        {product.storeId.storeName}
                      </span>
                    )}
                  </div>

                  {/* Price & Action */}
                  <div className="pt-3 mt-3 border-t border-neutral-50 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-neutral-900">
                        ₹{product.price}
                      </span>
                      <span className="text-xs text-neutral-400 ml-1">
                        / {product.unit || "kg"}
                      </span>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!isAvailable}
                      onClick={(e) => handleAddToCart(e, product)}
                    >
                      Add To Cart
                    </Button>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
