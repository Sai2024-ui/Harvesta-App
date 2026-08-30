"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

export default function CartPage() {
  const toast = useToast();
  const [cart, setCart] = useState({
    items: [],
    stores: [],
    subtotal: 0,
    deliveryCharge: 0,
    platformFee: 0,
    grandTotal: 0,
  });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/cart");
      const data = await res.json();

      if (res.ok) {
        setCart(data);
      } else {
        if (res.status === 401) {
          toast.error("Please log in to view your cart");
        } else {
          toast.error(data.error || "Failed to fetch cart");
        }
      }
    } catch (err) {
      console.error("Fetch cart error:", err);
      toast.error("An error occurred while loading your cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Update item quantity
  const handleUpdateQuantity = async (productId, currentQty, delta, stockQuantity) => {
    const targetQty = currentQty + delta;

    if (targetQty > stockQuantity) {
      toast.error(`Only ${stockQuantity} units available.`);
      return;
    }

    setUpdatingId(productId);
    const prevCart = { ...cart };

    // Optimistic UI state update
    setCart((prev) => {
      let nextItems = prev.items.map((item) => {
        if (item.productId === productId) {
          return { ...item, quantity: targetQty };
        }
        return item;
      }).filter((item) => item.quantity > 0);

      // Re-group stores
      const storeMap = new Map();
      nextItems.forEach((item) => {
        const key = item.storeId || item.storeName;
        if (!storeMap.has(key)) {
          const existingStore = prev.stores?.find((s) => (s.storeId || s.storeName) === key) || {};
          storeMap.set(key, {
            storeId: item.storeId,
            storeName: item.storeName,
            deliveryCharge: item.storeDeliveryCharge ?? existingStore.deliveryCharge ?? 0,
            freeDeliveryAbove: item.storeFreeDeliveryAbove ?? existingStore.freeDeliveryAbove ?? 0,
            minimumOrder: item.storeMinimumOrder ?? existingStore.minimumOrder ?? 0,
            items: [],
            subtotal: 0,
            calculatedDeliveryCharge: 0,
          });
        }
        const group = storeMap.get(key);
        group.items.push(item);
        group.subtotal += item.price * item.quantity;
      });

      let nextDelivery = 0;
      storeMap.forEach((group) => {
        const isFree = group.freeDeliveryAbove > 0 && group.subtotal >= group.freeDeliveryAbove;
        group.calculatedDeliveryCharge = isFree ? 0 : group.deliveryCharge;
        nextDelivery += group.calculatedDeliveryCharge;
      });

      const nextSubtotal = nextItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
      const nextTotal = nextSubtotal + nextDelivery;

      return {
        ...prev,
        items: nextItems,
        stores: Array.from(storeMap.values()),
        subtotal: nextSubtotal,
        deliveryCharge: nextDelivery,
        grandTotal: nextTotal,
      };
    });

    try {
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          action: delta > 0 ? "increase" : "decrease",
        }),
      });

      const data = await res.json();

      if (res.ok && data.cart) {
        setCart(data.cart);
      } else {
        setCart(prevCart);
        toast.error(data.error || "Failed to update quantity");
      }
    } catch (err) {
      console.error("Update quantity error:", err);
      setCart(prevCart);
      toast.error("Failed to update item quantity");
    } finally {
      setUpdatingId(null);
    }
  };

  // Remove item from cart
  const handleRemoveItem = async (productId) => {
    setUpdatingId(productId);
    const prevCart = { ...cart };

    setCart((prev) => {
      const nextItems = prev.items.filter((item) => item.productId !== productId);
      const storeMap = new Map();
      nextItems.forEach((item) => {
        const key = item.storeId || item.storeName;
        if (!storeMap.has(key)) {
          const existingStore = prev.stores?.find((s) => (s.storeId || s.storeName) === key) || {};
          storeMap.set(key, {
            storeId: item.storeId,
            storeName: item.storeName,
            deliveryCharge: item.storeDeliveryCharge ?? existingStore.deliveryCharge ?? 0,
            freeDeliveryAbove: item.storeFreeDeliveryAbove ?? existingStore.freeDeliveryAbove ?? 0,
            minimumOrder: item.storeMinimumOrder ?? existingStore.minimumOrder ?? 0,
            items: [],
            subtotal: 0,
            calculatedDeliveryCharge: 0,
          });
        }
        const group = storeMap.get(key);
        group.items.push(item);
        group.subtotal += item.price * item.quantity;
      });

      let nextDelivery = 0;
      storeMap.forEach((group) => {
        const isFree = group.freeDeliveryAbove > 0 && group.subtotal >= group.freeDeliveryAbove;
        group.calculatedDeliveryCharge = isFree ? 0 : group.deliveryCharge;
        nextDelivery += group.calculatedDeliveryCharge;
      });

      const nextSubtotal = nextItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
      const nextTotal = nextSubtotal + nextDelivery;

      return {
        ...prev,
        items: nextItems,
        stores: Array.from(storeMap.values()),
        subtotal: nextSubtotal,
        deliveryCharge: nextDelivery,
        grandTotal: nextTotal,
      };
    });

    try {
      const res = await fetch(`/api/cart/${productId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (res.ok && data.cart) {
        setCart(data.cart);
        toast.success(data.message || "Item removed from cart");
      } else {
        setCart(prevCart);
        toast.error(data.error || "Failed to remove item");
      }
    } catch (err) {
      console.error("Remove item error:", err);
      setCart(prevCart);
      toast.error("Failed to remove item from cart");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-16 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col items-center justify-center gap-3 text-neutral-400">
        <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <p className="text-sm font-medium">Loading your shopping cart...</p>
      </div>
    );
  }

  const items = cart.items || [];
  const stores = cart.stores || [];
  const subtotal = cart.subtotal || 0;
  const deliveryCharge = cart.deliveryCharge ?? 0;
  const platformFee = cart.platformFee || 0;
  const grandTotal = cart.grandTotal ?? (subtotal + deliveryCharge + platformFee);

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-8">
      {/* Header */}
      <div className="border-b border-neutral-100 pb-6">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Shopping Cart</h1>
        <p className="text-neutral-500 text-sm mt-1">
          Review items from local farm stores and prepare for checkout.
        </p>
      </div>

      {items.length === 0 ? (
        /* Empty Cart State */
        <Card className="text-center py-20 flex flex-col items-center justify-center gap-4 max-w-md mx-auto w-full">
          <div className="w-16 h-16 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-bold text-neutral-800">Your cart is empty.</h3>
            <p className="text-xs text-neutral-400">Explore fresh farm-direct crops and add them to your cart.</p>
          </div>
          <Link href="/products" className="mt-2">
            <Button variant="primary" size="md">
              Browse Products
            </Button>
          </Link>
        </Card>
      ) : (
        /* Multi-Store Cart Items Content */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Cart items grouped by Store */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {stores.map((storeGroup) => (
              <div key={storeGroup.storeId || storeGroup.storeName} className="flex flex-col gap-3">
                {/* Store Header Banner */}
                <div className="flex items-center justify-between bg-emerald-50/80 border border-emerald-100/80 px-4 py-2.5 rounded-xl">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <span className="text-sm font-extrabold text-emerald-900 tracking-tight">
                      {storeGroup.storeName}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-white px-2.5 py-0.5 rounded-md border border-emerald-200/60 shadow-2xs">
                    Subtotal: ₹{storeGroup.subtotal.toFixed(2)}
                  </span>
                </div>

                {/* Items under this store */}
                <div className="flex flex-col gap-3">
                  {storeGroup.items.map((item) => {
                    const isUpdating = updatingId === item.productId;
                    const isMaxStockReached = item.quantity >= item.stockQuantity;

                    return (
                      <Card
                        key={item.productId}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-5 gap-4 relative overflow-hidden group hover:border-neutral-200 transition-all"
                      >
                        <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto">
                          {/* Product Image */}
                          <div className="w-16 h-16 rounded-xl bg-neutral-100 border border-neutral-200/60 flex items-center justify-center shrink-0 overflow-hidden">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            ) : (
                              <svg className="w-6 h-6 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            )}
                          </div>

                          {/* Product Details */}
                          <div className="flex flex-col min-w-0 gap-0.5 flex-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-primary-700 bg-primary-50 px-2 py-0.5 rounded w-fit">
                              {item.category}
                            </span>
                            <h3 className="text-base font-bold text-neutral-900 truncate mt-0.5">
                              {item.name}
                            </h3>
                            <div className="flex items-baseline gap-1 text-sm font-semibold text-neutral-600">
                              <span className="text-neutral-900 font-extrabold">₹{item.price}</span>
                              <span className="text-xs text-neutral-400 font-normal">/ {item.unit}</span>
                            </div>
                            <span className="text-[11px] text-neutral-400 font-medium">
                              Stock: {item.stockQuantity} available
                            </span>
                          </div>
                        </div>

                        {/* Quantity Controls & Total & Remove */}
                        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                          {/* [-] QTY [+] */}
                          <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden bg-neutral-50 shadow-2xs">
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleUpdateQuantity(item.productId, item.quantity, -1, item.stockQuantity)}
                              className="w-8 h-8 flex items-center justify-center font-bold text-neutral-600 hover:bg-neutral-200 active:bg-neutral-300 disabled:opacity-50 transition-colors cursor-pointer select-none"
                              aria-label="Decrease quantity"
                            >
                              -
                            </button>
                            <span className="w-10 text-center text-sm font-extrabold text-neutral-900 select-none">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={isUpdating || isMaxStockReached}
                              onClick={() => handleUpdateQuantity(item.productId, item.quantity, 1, item.stockQuantity)}
                              className="w-8 h-8 flex items-center justify-center font-bold text-neutral-600 hover:bg-neutral-200 active:bg-neutral-300 disabled:opacity-40 transition-colors cursor-pointer select-none"
                              aria-label="Increase quantity"
                              title={isMaxStockReached ? `Only ${item.stockQuantity} units available.` : ""}
                            >
                              +
                            </button>
                          </div>

                          {/* Total Item Price */}
                          <div className="text-right min-w-[70px]">
                            <span className="text-base font-extrabold text-neutral-900">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>

                          {/* Delete / Remove Button */}
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleRemoveItem(item.productId)}
                            className="p-2 rounded-xl text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Remove product from cart"
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary Card */}
          <div className="sticky top-24">
            <Card className="flex flex-col gap-6 p-6 shadow-sm border-neutral-100">
              <h3 className="text-lg font-extrabold text-neutral-900 tracking-tight border-b border-neutral-100 pb-3">
                Order Summary
              </h3>

              <div className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between text-neutral-600 font-medium">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="font-extrabold text-neutral-900">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-600 font-medium">
                  <span>Delivery Charge</span>
                  <span className="font-bold text-neutral-900">₹{deliveryCharge.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-600 font-medium">
                  <span>Platform Fee</span>
                  <span className="font-semibold text-emerald-600">
                    {platformFee === 0 ? "FREE (₹0)" : `₹${platformFee.toFixed(2)}`}
                  </span>
                </div>

                <div className="border-t border-neutral-100 pt-4 flex justify-between text-lg font-extrabold text-neutral-900">
                  <span>Grand Total</span>
                  <span className="text-primary-700">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <Link href="/checkout" className="w-full mt-2">
                <Button variant="primary" className="w-full text-center py-3 text-base shadow-sm">
                  Proceed to Checkout
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
