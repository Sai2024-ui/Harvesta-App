"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function ProductPreviewModal({
  product,
  isWishlisted,
  onClose,
  onAddToCart,
  onWishlistToggle,
}) {
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [toggling, setToggling] = useState(false);

  // Reset quantity whenever a new product is opened
  useEffect(() => {
    setQuantity(1);
  }, [product?._id]);

  // Close on Escape key
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    // Prevent body scroll while modal is open
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  if (!product) return null;

  const isAvailable =
    product.isAvailable !== false && product.stockQuantity > 0;

  const categoryName =
    typeof product.category === "string"
      ? product.category
      : product.category?.name || "General";

  const storeName = product.storeId?.storeName || null;
  const storeId = product.storeId?._id || null;

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (adding || !isAvailable) return;
    setAdding(true);
    await onAddToCart(product, quantity);
    setAdding(false);
  };

  const handleWishlistToggle = async (e) => {
    e.stopPropagation();
    if (toggling) return;
    setToggling(true);
    await onWishlistToggle(product._id);
    setToggling(false);
  };

  const decrementQty = (e) => {
    e.stopPropagation();
    setQuantity((q) => Math.max(1, q - 1));
  };

  const incrementQty = (e) => {
    e.stopPropagation();
    const maxQty = product.stockQuantity || 99;
    setQuantity((q) => Math.min(maxQty, q + 1));
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Modal Panel */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/90 shadow-md backdrop-blur-xs flex items-center justify-center text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 transition-all"
          aria-label="Close preview"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Product Image */}
        <div className="relative w-full aspect-video bg-neutral-100 border-b border-neutral-100 overflow-hidden rounded-t-2xl">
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
            <div className="w-full h-full flex items-center justify-center text-neutral-300 font-semibold text-sm">
              No Product Image
            </div>
          )}

          {/* Availability badge overlay */}
          <div className="absolute bottom-3 left-3">
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm ${
                isAvailable
                  ? "bg-emerald-500 text-white"
                  : "bg-rose-500 text-white"
              }`}
            >
              {isAvailable ? "In Stock" : "Out of Stock"}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col gap-5">
          {/* Name + Category + Rating row */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-[11px] font-semibold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full">
                {categoryName}
              </span>
              <span className="text-xs font-bold text-amber-500 flex items-center gap-0.5">
                &#9733;&#9733;&#9733;&#9733;&#9733; <span className="text-neutral-700 font-semibold ml-0.5">5.0</span>
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight leading-tight">
              {product.name}
            </h2>
            {storeName && (
              <Link
                href={storeId ? `/stores/${storeId}` : "#"}
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-neutral-400 hover:text-primary-600 transition-colors flex items-center gap-1 font-medium w-fit"
              >
                <svg className="w-3 h-3 text-neutral-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                {storeName}
              </Link>
            )}
          </div>

          {/* Price + Unit + Stock */}
          <div className="flex items-end justify-between gap-4 py-4 border-y border-neutral-100">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-neutral-900">
                &#8377;{product.price}
              </span>
              <span className="text-sm text-neutral-400 font-medium">
                / {product.unit || "kg"}
              </span>
            </div>
            <div className="text-right">
              <p className="text-xs text-neutral-400 font-medium">Available Stock</p>
              <p className="text-sm font-bold text-neutral-700">
                {product.stockQuantity ?? "—"}{" "}
                <span className="font-normal text-neutral-400">{product.unit || "kg"}</span>
              </p>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                Description
              </p>
              <p className="text-sm text-neutral-600 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          {/* Quantity Selector + Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            {/* Quantity */}
            <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden h-10 shrink-0">
              <button
                type="button"
                onClick={decrementQty}
                disabled={quantity <= 1}
                className="w-10 h-10 flex items-center justify-center text-neutral-600 hover:bg-neutral-100 active:bg-neutral-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Decrease quantity"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
                </svg>
              </button>
              <span className="w-10 text-center text-sm font-bold text-neutral-900 select-none">
                {quantity}
              </span>
              <button
                type="button"
                onClick={incrementQty}
                disabled={quantity >= (product.stockQuantity || 99)}
                className="w-10 h-10 flex items-center justify-center text-neutral-600 hover:bg-neutral-100 active:bg-neutral-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Increase quantity"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            {/* Add to Cart */}
            <Button
              variant="primary"
              size="md"
              disabled={!isAvailable || adding}
              onClick={handleAddToCart}
              className="flex-1"
            >
              {adding ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Adding...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Add to Cart
                </span>
              )}
            </Button>

            {/* Wishlist */}
            <button
              type="button"
              onClick={handleWishlistToggle}
              disabled={toggling}
              className="w-10 h-10 shrink-0 rounded-xl border border-neutral-200 flex items-center justify-center hover:bg-rose-50 hover:border-rose-200 active:scale-95 transition-all disabled:opacity-50"
              aria-label="Toggle wishlist"
            >
              {isWishlisted ? (
                <span className="text-lg leading-none">&#10084;&#65039;</span>
              ) : (
                <span className="text-lg leading-none text-neutral-400">&#9825;</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
