"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

export default function StoreDetailsPage({ params }) {
  const resolvedParams = use(params);
  const storeId = resolvedParams.id;
  const toast = useToast();

  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [togglingWishlist, setTogglingWishlist] = useState(new Set());

  useEffect(() => {
    async function fetchStoreDetails() {
      try {
        setLoading(true);

        const [storeRes, wishlistRes] = await Promise.all([
          fetch(`/api/stores/${storeId}`),
          fetch("/api/wishlist"),
        ]);

        if (storeRes.ok) {
          const data = await storeRes.json();
          setStoreData(data);
        } else {
          toast.error("Store not found");
        }

        if (wishlistRes.ok) {
          const wlData = await wishlistRes.json();
          setWishlistIds(new Set(wlData.productIds || []));
        }
      } catch (err) {
        console.error("Error fetching store details:", err);
        toast.error("Failed to load store marketplace");
      } finally {
        setLoading(false);
      }
    }

    if (storeId) {
      fetchStoreDetails();
    }
  }, [storeId]);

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

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-neutral-400">
        <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <p className="text-sm font-medium">Loading store marketplace...</p>
      </div>
    );
  }

  if (!storeData || !storeData.store) {
    return (
      <div className="py-16 px-4 max-w-5xl mx-auto text-center flex flex-col items-center gap-4">
        <h2 className="text-2xl font-bold text-neutral-800">Store Not Found</h2>
        <p className="text-sm text-neutral-500">The store you are looking for does not exist or has been removed.</p>
        <Link href="/stores" className="px-5 py-2.5 bg-primary-600 text-white font-semibold rounded-xl text-sm">
          Browse All Stores
        </Link>
      </div>
    );
  }

  const { store, categories, groupedProducts } = storeData;
  const locationString = [store.addressLine, store.area, store.city, store.state, store.pincode]
    .filter(Boolean)
    .join(", ");

  const openingHoursString = store.openingTime && store.closingTime
    ? `${store.openingTime} - ${store.closingTime}`
    : "08:00 AM - 08:00 PM";

  return (
    <div className="flex-1 flex flex-col pb-16">
      {/* STORE BANNER & HEADER */}
      <div className="relative bg-gradient-to-r from-emerald-700 via-primary-700 to-teal-800 text-white">
        <div className="h-48 sm:h-64 w-full relative overflow-hidden">
          {store.coverImage ? (
            <img
              src={store.coverImage}
              alt={store.storeName}
              className="w-full h-full object-cover opacity-90"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent)] pointer-events-none" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>

        {/* Store Info Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-16 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              {store.logo ? (
                <img
                  src={store.logo}
                  alt={store.storeName}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-white shadow-xl bg-white shrink-0"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-primary-100 text-primary-700 font-extrabold text-3xl flex items-center justify-center border-4 border-white shadow-xl shrink-0">
                  {store.storeName ? store.storeName.charAt(0).toUpperCase() : "S"}
                </div>
              )}

              <div className="flex flex-col gap-1 mb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow-sm">
                    {store.storeName}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/80 text-white font-bold text-xs shadow-xs backdrop-blur-xs">
                    ★★★★★ 5.0
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-emerald-100 flex items-center gap-1.5 font-medium">
                  <svg className="w-4 h-4 text-emerald-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {locationString || "Local Farm Store"}
                </p>

                {store.phone && store.phone.trim() !== "" && (
                  <p className="text-xs sm:text-sm text-emerald-100 flex items-center gap-1.5 font-medium">
                    <svg className="w-4 h-4 text-emerald-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>{store.phone}</span>
                  </p>
                )}

                {store.whatsapp && store.whatsapp.trim() !== "" && (
                  <p className="text-xs sm:text-sm text-emerald-100 flex items-center gap-1.5 font-medium">
                    <span className="text-emerald-300 text-sm">💬</span>
                    <span>WhatsApp: {store.whatsapp}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Hours Badge */}
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/20 text-xs font-semibold text-emerald-100 self-stretch sm:self-auto justify-center">
              <svg className="w-4 h-4 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Opening Hours: {openingHoursString}</span>
            </div>
          </div>

          {store.description && (
            <p className="text-sm text-neutral-200 mt-4 max-w-3xl leading-relaxed">
              {store.description}
            </p>
          )}
        </div>
      </div>

      {/* CATEGORIES BAR */}
      {categories && categories.length > 0 && (
        <div className="bg-white border-b border-neutral-100 sticky top-16 z-30 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 mr-2 shrink-0">
              Categories:
            </span>
            {categories.map((cat) => (
              <a
                key={cat._id || cat.name}
                href={`#cat-${encodeURIComponent(cat.name)}`}
                className="px-3.5 py-1.5 rounded-full bg-neutral-100 hover:bg-primary-50 hover:text-primary-700 text-xs font-semibold text-neutral-700 transition-colors whitespace-nowrap"
              >
                {cat.name}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* MAIN PRODUCTS CONTENT — GROUPED CATEGORY-WISE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 flex flex-col gap-12">
        {groupedProducts.length === 0 ? (
          <Card className="text-center py-16 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-neutral-800">No products available in this store yet</h3>
            <p className="text-xs text-neutral-400">Please check back soon for fresh crop listings.</p>
          </Card>
        ) : (
          groupedProducts.map((group) => (
            <div key={group.categoryName} id={`cat-${encodeURIComponent(group.categoryName)}`} className="flex flex-col gap-5 scroll-mt-28">
              {/* Category Header */}
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-5 bg-primary-600 rounded-full" />
                  <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">
                    {group.categoryName}
                  </h2>
                  <span className="text-xs font-semibold text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">
                    {group.products.length} items
                  </span>
                </div>
                {group.description && (
                  <p className="text-xs text-neutral-400 hidden sm:block">
                    {group.description}
                  </p>
                )}
              </div>

              {/* Category Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {group.products.map((product) => {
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
                        <div className="relative aspect-4/3 w-full -mx-6 -mt-6 bg-neutral-100 border-b border-neutral-100 overflow-hidden mb-3">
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
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                                isAvailable
                                  ? "text-emerald-700 bg-emerald-50"
                                  : "text-rose-700 bg-rose-50"
                              }`}
                            >
                              {isAvailable ? "In Stock" : "Out of Stock"}
                            </span>
                            <span className="text-xs font-bold text-amber-500 flex items-center gap-0.5">
                              ★★★★★ <span className="text-neutral-700">5.0</span>
                            </span>
                          </div>

                          <h3 className="text-base font-bold text-neutral-800 line-clamp-1 group-hover:text-primary-600 transition-colors">
                            {product.name}
                          </h3>

                          {product.description && (
                            <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                              {product.description}
                            </p>
                          )}
                        </div>

                        {/* Price & Add To Cart */}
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
            </div>
          ))
        )}
      </div>
    </div>
  );
}
