"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

const STATUS_CONFIG = {
  Pending: {
    label: "Pending",
    style: "text-amber-700 bg-amber-50 border-amber-200",
    stepIndex: 0,
  },
  Confirmed: {
    label: "Confirmed",
    style: "text-blue-700 bg-blue-50 border-blue-200",
    stepIndex: 1,
  },
  Accepted: {
    label: "Confirmed",
    style: "text-blue-700 bg-blue-50 border-blue-200",
    stepIndex: 1,
  },
  Packed: {
    label: "Packed",
    style: "text-indigo-700 bg-indigo-50 border-indigo-200",
    stepIndex: 2,
  },
  Shipped: {
    label: "Shipped",
    style: "text-purple-700 bg-purple-50 border-purple-200",
    stepIndex: 3,
  },
  "Out For Delivery": {
    label: "Out For Delivery",
    style: "text-teal-700 bg-teal-50 border-teal-200",
    stepIndex: 3,
  },
  "Out for Delivery": {
    label: "Out For Delivery",
    style: "text-teal-700 bg-teal-50 border-teal-200",
    stepIndex: 3,
  },
  Delivered: {
    label: "Delivered",
    style: "text-emerald-700 bg-emerald-50 border-emerald-200",
    stepIndex: 4,
  },
  Cancelled: {
    label: "Cancelled",
    style: "text-rose-700 bg-rose-50 border-rose-200",
    stepIndex: -1,
  },
};

const TIMELINE_STEPS = [
  "Order Placed",
  "Confirmed",
  "Packed",
  "Shipped",
  "Delivered",
];

export default function OrderDetailsPage({ params }) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.orderId;
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrderDetails() {
      try {
        setLoading(true);
        const res = await fetch(`/api/orders/${orderId}`);
        const data = await res.json();

        if (res.ok) {
          setOrder(data.order);
        } else {
          toast.error(data.error || "Order not found");
        }
      } catch (err) {
        console.error("Fetch order details error:", err);
        toast.error("An error occurred while loading order details");
      } finally {
        setLoading(false);
      }
    }

    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  if (loading) {
    return (
      <div className="py-20 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col items-center justify-center gap-3 text-neutral-400">
        <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <p className="text-sm font-medium">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-16 px-4 max-w-5xl mx-auto text-center flex flex-col items-center gap-4">
        <h2 className="text-2xl font-bold text-neutral-800">Order Not Found</h2>
        <p className="text-sm text-neutral-500">The order you are looking for does not exist or access is restricted.</p>
        <Link href="/orders" className="px-5 py-2.5 bg-primary-600 text-white font-semibold rounded-xl text-sm">
          Return to Orders
        </Link>
      </div>
    );
  }

  const store = order.storeId || {};
  const storeName = store.storeName || "Farm Store";
  const storeLogo = store.logo;
  const address = order.deliveryAddress || {};
  const statusInfo = STATUS_CONFIG[order.status] || {
    label: order.status,
    style: "text-neutral-700 bg-neutral-100 border-neutral-200",
    stepIndex: 0,
  };

  const formattedDate = new Date(order.createdAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const isCancelled = order.status === "Cancelled";
  const currentStepIndex = statusInfo.stepIndex;

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-8">
      {/* Header & Back Link */}
      <div className="border-b border-neutral-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
              Order Details
            </h1>
            <span className="text-base font-bold text-neutral-500">
              {order.orderNumber || `#${order._id.slice(-6).toUpperCase()}`}
            </span>
          </div>
          <p className="text-neutral-500 text-sm mt-1">Placed on {formattedDate}</p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center text-xs font-bold px-3 py-1 rounded-full border ${statusInfo.style}`}>
            {statusInfo.label}
          </span>
          <Link href="/orders">
            <Button variant="outline" size="sm" className="border-neutral-200">
              ← Back to Orders
            </Button>
          </Link>
        </div>
      </div>

      {/* ORDER TIMELINE */}
      <Card className="p-6 sm:p-8 flex flex-col gap-6 border-neutral-100">
        <h2 className="text-lg font-extrabold text-neutral-900 tracking-tight">
          Order Progress Timeline
        </h2>

        {isCancelled ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold flex items-center gap-2">
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            This order was cancelled.
          </div>
        ) : (
          <div className="relative flex items-center justify-between w-full">
            {/* Horizontal Line behind steps */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-neutral-100 z-0" />
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary-600 transition-all duration-500 z-0"
              style={{
                width: `${(Math.max(0, currentStepIndex) / (TIMELINE_STEPS.length - 1)) * 100}%`,
              }}
            />

            {TIMELINE_STEPS.map((stepLabel, idx) => {
              const isCompleted = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;

              return (
                <div key={stepLabel} className="relative z-10 flex flex-col items-center gap-2 text-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                      isCompleted
                        ? "bg-primary-600 text-white shadow-md scale-105"
                        : "bg-white border-2 border-neutral-200 text-neutral-400"
                    }`}
                  >
                    {isCompleted ? "✓" : idx + 1}
                  </div>
                  <span
                    className={`text-xs font-bold whitespace-nowrap hidden sm:block ${
                      isCurrent
                        ? "text-primary-700"
                        : isCompleted
                        ? "text-neutral-800"
                        : "text-neutral-400"
                    }`}
                  >
                    {stepLabel}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* MAIN DETAILS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Columns: Store Info & Products List */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Store Info Banner */}
          <Card className="p-5 flex items-center justify-between border-neutral-100 bg-neutral-50/60">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white border border-neutral-200 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                {storeLogo ? (
                  <img src={storeLogo} alt={storeName} className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-6 h-6 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">Fulfilled by Store</span>
                <span className="text-base font-extrabold text-neutral-900">{storeName}</span>
                {store.city && <span className="text-xs text-neutral-500 font-medium">{store.city}, {store.area}</span>}
              </div>
            </div>
            {store._id && (
              <Link href={`/stores/${store._id}`}>
                <Button variant="outline" size="sm" className="text-xs font-bold border-neutral-200">
                  Visit Store
                </Button>
              </Link>
            )}
          </Card>

          {/* Ordered Products List */}
          <Card className="p-6 flex flex-col gap-4 border-neutral-100">
            <h3 className="text-base font-extrabold text-neutral-900 border-b border-neutral-100 pb-3">
              Items Ordered ({order.items?.length || 0})
            </h3>

            <div className="divide-y divide-neutral-100">
              {order.items?.map((item, idx) => (
                <div key={idx} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-14 h-14 rounded-xl bg-neutral-100 border border-neutral-200/60 flex items-center justify-center shrink-0 overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <svg className="w-6 h-6 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      )}
                    </div>

                    <div className="flex flex-col min-w-0">
                      <span className="text-base font-bold text-neutral-900 truncate">{item.name}</span>
                      <span className="text-xs text-neutral-500 font-medium">
                        ₹{item.price} / {item.unit || "kg"} × <strong className="text-neutral-800">{item.quantity}</strong>
                      </span>
                    </div>
                  </div>

                  <span className="text-base font-extrabold text-neutral-900 shrink-0">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Delivery Address Card */}
          <Card className="p-6 flex flex-col gap-3 border-neutral-100">
            <h3 className="text-base font-extrabold text-neutral-900 border-b border-neutral-100 pb-3">
              Delivery Address
            </h3>

            <div className="flex flex-col gap-1 text-sm text-neutral-700 font-medium">
              <span className="font-bold text-neutral-900 text-base">{address.fullName || order.customerName}</span>
              <span>{address.addressLine}</span>
              <span>{address.city}, {address.state} - {address.pincode}</span>
              <span className="text-xs text-neutral-400 mt-1">Phone: {address.phone}</span>
              {address.email && <span className="text-xs text-neutral-400">Email: {address.email}</span>}
            </div>
          </Card>

        </div>

        {/* Right Column: Financial Summary */}
        <div className="sticky top-24">
          <Card className="flex flex-col gap-6 p-6 shadow-sm border-neutral-100">
            <h3 className="text-lg font-extrabold text-neutral-900 tracking-tight border-b border-neutral-100 pb-3">
              Financial Summary
            </h3>

            <div className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between text-neutral-600 font-medium">
                <span>Subtotal</span>
                <span className="font-extrabold text-neutral-900">
                  ₹{Number(order.subtotal || 0).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600 font-medium">
                <span>Delivery Charge</span>
                <span className="font-bold text-neutral-900">
                  ₹{Number(order.deliveryCharge || 50).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600 font-medium">
                <span>Platform Fee</span>
                <span className="font-semibold text-emerald-600">
                  {order.platformFee === 0 || !order.platformFee ? "FREE (₹0)" : `₹${order.platformFee.toFixed(2)}`}
                </span>
              </div>

              <div className="border-t border-neutral-100 pt-4 flex justify-between text-lg font-extrabold text-neutral-900">
                <span>Grand Total</span>
                <span className="text-primary-700">
                  ₹{Number(order.grandTotal || order.totalAmount || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
