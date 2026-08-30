"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

// Helper to extract clean category string (without emoji icons)
function getNormalizedCategory(cat) {
  if (!cat) return "";
  const catStr = typeof cat === "string" ? cat : cat?.name || "";
  return catStr.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, "").trim();
}

// Helper to check if a product matches a target category tab
function isCategoryMatch(productCat, selectedCatKey) {
  if (!selectedCatKey || selectedCatKey === "all") return true;
  const normProdCat = getNormalizedCategory(productCat).toLowerCase();
  const normSelCat = getNormalizedCategory(selectedCatKey).toLowerCase();
  if (!normProdCat || !normSelCat) return false;
  return normProdCat === normSelCat || normProdCat.includes(normSelCat) || normSelCat.includes(normProdCat);
}

export default function ProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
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
  }, [toast]);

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

  // Dynamically compute category names and dynamic counts
  const categoryTabs = useMemo(() => {
    const defaultCategories = ["Vegetables", "Grains"];
    const detectedCategories = Array.from(
      new Set(
        products
          .map((p) => getNormalizedCategory(p.category))
          .filter(Boolean)
      )
    );

    // Combine default categories with any additional detected categories
    const allCategoryNames = Array.from(
      new Set([...defaultCategories, ...detectedCategories])
    );

    return allCategoryNames.map((catName) => {
      const count = products.filter((p) => isCategoryMatch(p.category, catName)).length;
      return {
        name: catName,
        count,
      };
    });
  }, [products]);

  // Combined Search + Category Filter
  const filteredProducts = useMemo(() => {
    const cleanSearch = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      // 1. Category Matching
      const categoryMatch = isCategoryMatch(product.category, selectedCategory);

      // 2. Search Query Matching (by product name)
      const nameMatch = !cleanSearch || (product.name || "").toLowerCase().includes(cleanSearch);

      return categoryMatch && nameMatch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-100 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Products Marketplace</h1>
          <p className="text-neutral-500 text-sm mt-1">
            Explore all fresh agriculture products directly sourced from verified local stores.
          </p>
        </div>
      </div>

      {/* Search Bar & Filters Section */}
      <div className="flex flex-col gap-4">
        {/* Search Bar */}
        <div className="relative w-full max-w-2xl">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-10 py-3 rounded-2xl border border-neutral-200 bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 shadow-xs transition-all text-sm font-medium"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedCategory === "all"
                ? "bg-primary-600 text-white shadow-xs"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            All Products ({products.length})
          </button>
          {categoryTabs.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat.name
                  ? "bg-primary-600 text-white shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {/* Results Count Text */}
        <div className="flex items-center justify-between pt-1">
          <p className="text-sm font-semibold text-neutral-600">
            Showing <span className="text-neutral-900 font-bold">{filteredProducts.length}</span> {filteredProducts.length === 1 ? "product" : "products"}
            {(searchQuery.trim() || selectedCategory !== "all") && (
              <span className="text-xs font-normal text-neutral-400 ml-1.5">
                (filtered from {products.length} total)
              </span>
            )}
          </p>

          {(searchQuery.trim() || selectedCategory !== "all") && (
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="text-xs font-semibold text-primary-600 hover:text-primary-700 underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Product List / Loading / Empty States */}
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
          <p className="text-xs text-neutral-400 max-w-sm">
            {searchQuery || selectedCategory !== "all"
              ? "No products matched your search or selected category filter."
              : "No products are currently available in the marketplace."}
          </p>
          {(searchQuery || selectedCategory !== "all") && (
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
            >
              Clear Search & Filters
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const isWishlisted = wishlistIds.has(product._id);
            const isAvailable = product.isAvailable !== false && product.stockQuantity > 0;
            const categoryLabel = getNormalizedCategory(product.category) || "General";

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
                        {categoryLabel}
                      </span>
                      <span className="text-xs font-bold text-amber-500 flex items-center gap-0.5">
                        ★★★★★ <span className="text-neutral-700">5.0</span>
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-neutral-800 line-clamp-1 group-hover:text-primary-600 transition-colors">
                      {product.name}
                    </h3>

                    {product.storeId?.storeName && (
                      <span className="text-xs text-neutral-400 flex items-center gap-1 font-medium truncate">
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
