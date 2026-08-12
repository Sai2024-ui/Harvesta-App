"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useToast } from "@/context/ToastContext";

export default function CheckoutPage() {
  const toast = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [cart, setCart] = useState({
    items: [],
    stores: [],
    subtotal: 0,
    deliveryCharge: 0,
    platformFee: 0,
    grandTotal: 0,
  });

  // Delivery Address & Contact Form State
  const [addressData, setAddressData] = useState({
    fullName: "",
    email: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    async function loadCheckoutData() {
      try {
        setLoading(true);
        const [cartRes, meRes] = await Promise.all([
          fetch("/api/cart"),
          fetch("/api/auth/me"),
        ]);

        if (cartRes.ok) {
          const cartJson = await cartRes.json();
          setCart(cartJson);
        } else {
          toast.error("Failed to load cart items");
        }

        if (meRes.ok) {
          const meJson = await meRes.json();
          const u = meJson.user;
          const profile = u?.profile || {};
          setAddressData({
            fullName: u?.ownerName || profile.fullName || "",
            email: u?.email || "",
            phone: profile.phone || "",
            addressLine: profile.addressLine || "",
            city: profile.city || "",
            state: profile.state || "",
            pincode: profile.pincode || "",
          });
        }
      } catch (err) {
        console.error("Checkout load error:", err);
        toast.error("An error occurred loading checkout");
      } finally {
        setLoading(false);
      }
    }

    loadCheckoutData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAddressData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContinueToPayment = async (e) => {
    e.preventDefault();
    if (
      !addressData.fullName ||
      !addressData.addressLine ||
      !addressData.city ||
      !addressData.pincode ||
      !addressData.phone
    ) {
      toast.error("Please fill in all required delivery address fields");
      return;
    }

    try {
      setProcessing(true);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryAddress: addressData }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Order placed successfully!");
        router.push("/orders");
      } else {
        toast.error(data.error || "Failed to place order");
      }
    } catch (err) {
      console.error("Place order error:", err);
      toast.error("An error occurred while placing your order");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col items-center justify-center gap-3 text-neutral-400">
        <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <p className="text-sm font-medium">Preparing checkout details...</p>
      </div>
    );
  }

  const items = cart.items || [];
  const stores = cart.stores || [];
  const subtotal = cart.subtotal || 0;
  const deliveryCharge = cart.deliveryCharge || (items.length > 0 ? 50 : 0);
  const platformFee = cart.platformFee || 0;
  const grandTotal = cart.grandTotal || subtotal + deliveryCharge + platformFee;

  if (items.length === 0) {
    return (
      <div className="py-16 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col items-center justify-center">
        <Card className="text-center py-16 flex flex-col items-center gap-4 max-w-md w-full">
          <div className="w-14 h-14 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-neutral-800">Your cart is empty</h3>
          <p className="text-xs text-neutral-400">Add products to your cart before proceeding to checkout.</p>
          <Link href="/products">
            <Button variant="primary" size="sm">
              Browse Products
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-8">
      {/* Checkout Heading */}
      <div className="border-b border-neutral-100 pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Checkout</h1>
          <p className="text-neutral-500 text-sm mt-1">Provide delivery details and review your order summary.</p>
        </div>
        <Link href="/cart" className="text-xs font-bold text-primary-700 hover:text-primary-800 flex items-center gap-1">
          ← Return to Cart
        </Link>
      </div>

      <form onSubmit={handleContinueToPayment} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Columns: Contact & Address & Multi-Store Products */}
        <div className="lg:col-span-2 flex flex-col gap-8">

          {/* Customer Contact Information */}
          <Card className="flex flex-col gap-5 p-6 border-neutral-100">
            <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h2 className="text-lg font-extrabold text-neutral-900 tracking-tight">
                Customer Contact Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name *"
                name="fullName"
                placeholder="John Doe"
                value={addressData.fullName}
                onChange={handleInputChange}
                required
              />
              <Input
                label="Email Address *"
                name="email"
                type="email"
                placeholder="john@example.com"
                value={addressData.email}
                onChange={handleInputChange}
                required
              />
              <Input
                label="Phone Number *"
                name="phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={addressData.phone}
                onChange={handleInputChange}
                required
              />
            </div>
          </Card>

          {/* Delivery Address Section */}
          <Card className="flex flex-col gap-5 p-6 border-neutral-100">
            <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h2 className="text-lg font-extrabold text-neutral-900 tracking-tight">
                Delivery Address
              </h2>
            </div>

            <div className="flex flex-col gap-4">
              <Input
                label="Street Address / House No. *"
                name="addressLine"
                placeholder="123 Farm House Road, Greenfield"
                value={addressData.addressLine}
                onChange={handleInputChange}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="City *"
                  name="city"
                  placeholder="Bengaluru"
                  value={addressData.city}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  label="State *"
                  name="state"
                  placeholder="Karnataka"
                  value={addressData.state}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  label="Pincode *"
                  name="pincode"
                  placeholder="560001"
                  value={addressData.pincode}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
          </Card>

          {/* Products Grouped by Store */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-sm">
                3
              </div>
              <h2 className="text-lg font-extrabold text-neutral-900 tracking-tight">
                Order Items (Grouped by Store)
              </h2>
            </div>

            {stores.map((storeGroup) => (
              <Card key={storeGroup.storeId || storeGroup.storeName} className="p-5 flex flex-col gap-4 border-neutral-100">
                {/* Store Header */}
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <span className="text-sm font-extrabold text-neutral-900">
                      {storeGroup.storeName}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100">
                    Subtotal: ₹{storeGroup.subtotal.toFixed(2)}
                  </span>
                </div>

                {/* Items */}
                <div className="divide-y divide-neutral-100">
                  {storeGroup.items.map((item) => (
                    <div key={item.productId} className="py-3 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-neutral-100 border border-neutral-200/60 flex items-center justify-center shrink-0 overflow-hidden">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <svg className="w-5 h-5 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-bold text-neutral-900 truncate">{item.name}</span>
                          <span className="text-xs text-neutral-400">
                            Qty: {item.quantity} × ₹{item.price} / {item.unit}
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-neutral-900 shrink-0">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>

        </div>

        {/* Right Column: Order Summary & Continue Button */}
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

            <Button
              type="submit"
              variant="primary"
              disabled={processing}
              className="w-full text-center py-3 text-base shadow-sm"
            >
              {processing ? "Processing Order..." : "Continue to Payment"}
            </Button>
          </Card>
        </div>
      </form>
    </div>
  );
}
