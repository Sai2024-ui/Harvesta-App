"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

export default function ProductDetailPage({ params }) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  const router = useRouter();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [prodRes, wishlistRes] = await Promise.all([
          fetch(`/api/products/public/${productId}`),
          fetch("/api/wishlist"),
        ]);

        if (prodRes.ok) {
          const data = await prodRes.json();
          setProduct(data.product);
        } else {
          toast.error("Product not found");
          router.push("/products");
          return;
        }

        if (wishlistRes.ok) {
          const wlData = await wishlistRes.json();
          setIsWishlisted(new Set(wlData.productIds || []).has(productId));
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        toast.error("Failed to load product details");
      } finally {
        setLoading(false);
      }
    }

    if (productId) fetchData();
  }, [productId]);

  const handleAddToCart = async () => {
    if (addingToCart || !product) return;
    setAddingToCart(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id, quantity }),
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
      console.error("Cart error:", err);
      toast.error("Failed to add product to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (togglingWishlist || !product) return;
    setTogglingWishlist(true);

    // Optimistic update
    setIsWishlisted((prev) => !prev);

    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Wishlist updated");
      } else {
        // Revert on failure
        setIsWishlisted((prev) => !prev);
        toast.error(data.error || "Please log in to manage your wishlist");
      }
    } catch (err) {
      setIsWishlisted((prev) => !prev);
      console.error("Wishlist error:", err);
      toast.error("Failed to update wishlist");
    } finally {
      setTogglingWishlist(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3 text-neutral-400">
        <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        <p className="text-sm font-medium">Loading product details...</p>
      </div>
    );
  }

  if (!product) return null;

  const isAvailable = product.isAvailable !== false && product.stockQuantity > 0;
  const categoryName =
    typeof product.category === "string"
      ? product.category
      : product.category?.name || "General";
  const store = product.storeId;
  const locationParts = [store?.addressLine, store?.area, store?.city, store?.state, store?.pincode].filter(Boolean);
  const locationString = locationParts.join(", ");

  return (
    <div className="flex-1 py-10 px-4 max-w-6xl mx-auto w-full sm:px-6 lg:px-8">
      {/* Back navigation */}
      <div className="mb-6">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-primary-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Products
        </Link>
      </div>

      {/* Main layout: image left, details right */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

        {/* LEFT — Product Image */}
        <div className="w-full rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-100 shadow-sm aspect-square lg:aspect-auto lg:h-[480px]">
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
            <div className="w-full h-full min-h-[320px] flex items-center justify-center text-neutral-300 font-semibold text-sm">
              No Product Image
            </div>
          )}
        </div>

        {/* RIGHT — Product Details */}
        <div className="flex flex-col gap-6">

          {/* Category + Rating */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-[11px] font-semibold text-primary-700 bg-primary-50 px-3 py-1 rounded-full">
              {categoryName}
            </span>
            <span className="text-sm font-bold text-amber-500 flex items-center gap-1">
              ★★★★★ <span className="text-neutral-700 font-semibold">5.0</span>
            </span>
          </div>

          {/* Product Name */}
          <div>
            <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Store Info */}
          {store && (
            <div className="flex flex-col gap-1 p-4 bg-neutral-50 rounded-xl border border-neutral-100">
              <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-1">
                Sold by
              </p>
              <Link
                href={`/stores/${store._id}`}
                className="flex items-center gap-2 group w-fit"
              >
                {store.logo ? (
                  <img
                    src={store.logo}
                    alt={store.storeName}
                    className="w-8 h-8 rounded-lg object-cover border border-neutral-200 shrink-0"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-700 font-extrabold text-sm flex items-center justify-center shrink-0">
                    {store.storeName?.charAt(0).toUpperCase() || "S"}
                  </div>
                )}
                <span className="text-sm font-bold text-neutral-800 group-hover:text-primary-600 transition-colors">
                  {store.storeName}
                </span>
              </Link>
              {locationString && (
                <p className="text-xs text-neutral-400 flex items-center gap-1 mt-0.5">
                  <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {locationString}
                </p>
              )}
            </div>
          )}

          {/* Price + Unit + Stock */}
          <div className="flex items-end justify-between gap-4 py-5 border-y border-neutral-100">
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold text-neutral-900">
                ₹{product.price}
              </span>
              <span className="text-base text-neutral-400 font-medium">
                / {product.unit || "kg"}
              </span>
            </div>
            <div className="text-right flex flex-col gap-1">
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  isAvailable
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {isAvailable ? "In Stock" : "Out of Stock"}
              </span>
              <p className="text-xs text-neutral-400">
                {product.stockQuantity ?? "—"} {product.unit || "kg"} available
              </p>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                Description
              </p>
              <p className="text-sm text-neutral-600 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Quantity
            </p>
            <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden w-fit h-11">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="w-11 h-11 flex items-center justify-center text-neutral-600 hover:bg-neutral-100 active:bg-neutral-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Decrease quantity"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
                </svg>
              </button>
              <span className="w-12 text-center text-base font-bold text-neutral-900 select-none">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stockQuantity || 99, q + 1))}
                disabled={quantity >= (product.stockQuantity || 99)}
                className="w-11 h-11 flex items-center justify-center text-neutral-600 hover:bg-neutral-100 active:bg-neutral-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Increase quantity"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              disabled={!isAvailable || addingToCart}
              onClick={handleAddToCart}
              className="flex-1"
            >
              {addingToCart ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Adding...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Add to Cart
                </span>
              )}
            </Button>

            <button
              type="button"
              onClick={handleWishlistToggle}
              disabled={togglingWishlist}
              className="w-12 h-12 shrink-0 rounded-xl border border-neutral-200 flex items-center justify-center hover:bg-rose-50 hover:border-rose-200 active:scale-95 transition-all disabled:opacity-50"
              aria-label="Toggle wishlist"
            >
              {isWishlisted ? (
                <span className="text-xl leading-none">❤️</span>
              ) : (
                <span className="text-xl leading-none text-neutral-400">♡</span>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
