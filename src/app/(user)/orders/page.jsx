"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

const STATUS_CONFIG = {
  Pending: {
    label: "Pending",
    style: "text-amber-700 bg-amber-50 border-amber-200",
  },
  Confirmed: {
    label: "Confirmed",
    style: "text-blue-700 bg-blue-50 border-blue-200",
  },
  Accepted: {
    label: "Confirmed",
    style: "text-blue-700 bg-blue-50 border-blue-200",
  },
  Packed: {
    label: "Packed",
    style: "text-indigo-700 bg-indigo-50 border-indigo-200",
  },
  Shipped: {
    label: "Shipped",
    style: "text-purple-700 bg-purple-50 border-purple-200",
  },
  "Out For Delivery": {
    label: "Out For Delivery",
    style: "text-teal-700 bg-teal-50 border-teal-200",
  },
  "Out for Delivery": {
    label: "Out For Delivery",
    style: "text-teal-700 bg-teal-50 border-teal-200",
  },
  Delivered: {
    label: "Delivered",
    style: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  Cancelled: {
    label: "Cancelled",
    style: "text-rose-700 bg-rose-50 border-rose-200",
  },
};

export default function CustomerOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      try {
        setLoading(true);
        const res = await fetch("/api/orders");
        const data = await res.json();

        if (res.ok) {
          setOrders(data.orders || []);
        } else {
          if (res.status === 401) {
            toast.error("Please log in to view your orders");
          } else {
            toast.error(data.error || "Failed to load orders");
          }
        }
      } catch (err) {
        console.error("Fetch orders error:", err);
        toast.error("An error occurred while loading your orders");
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="py-20 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col items-center justify-center gap-3 text-neutral-400">
        <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <p className="text-sm font-medium">Loading your order history...</p>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-8">
      {/* Page Header */}
      <div className="border-b border-neutral-100 pb-6">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Your Orders</h1>
        <p className="text-neutral-500 text-sm mt-1">
          Track real-time status and view order details for purchases across local farm stores.
        </p>
      </div>

      {orders.length === 0 ? (
        /* Empty State */
        <Card className="text-center py-20 flex flex-col items-center justify-center gap-4 max-w-md mx-auto w-full">
          <div className="w-16 h-16 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-bold text-neutral-800">No Orders Yet</h3>
            <p className="text-xs text-neutral-400">When you place orders, they will appear right here.</p>
          </div>
          <Link href="/products" className="mt-2">
            <Button variant="primary" size="md">
              Start Shopping
            </Button>
          </Link>
        </Card>
      ) : (
        /* Orders List */
        <div className="flex flex-col gap-6">
          {orders.map((order) => {
            const store = order.storeId || {};
            const storeName = store.storeName || "Farm Store";
            const storeLogo = store.logo;
            const statusInfo = STATUS_CONFIG[order.status] || {
              label: order.status,
              style: "text-neutral-700 bg-neutral-100 border-neutral-200",
            };

            const formattedDate = new Date(order.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            });

            return (
              <Card
                key={order._id}
                className="flex flex-col gap-5 p-6 border-neutral-100 hover:border-neutral-200 transition-all shadow-2xs"
              >
                {/* Header Row: Order Number, Store Info, Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-4">
                  <div className="flex items-center gap-3">
                    {/* Store Logo / Icon */}
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/60 flex items-center justify-center shrink-0 overflow-hidden">
                      {storeLogo ? (
                        <img src={storeLogo} alt={storeName} className="w-full h-full object-cover" />
                      ) : (
                        <svg className="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      )}
                    </div>

                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-extrabold text-neutral-900">
                          {order.orderNumber || `#${order._id.slice(-6).toUpperCase()}`}
                        </span>
                        <span className="text-xs font-semibold text-neutral-400">•</span>
                        <span className="text-xs font-bold text-neutral-700">
                          {storeName}
                        </span>
                      </div>
                      <span className="text-xs text-neutral-400 font-medium mt-0.5">
                        Ordered on {formattedDate}
                      </span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div>
                    <span className={`inline-flex items-center text-xs font-bold px-3 py-1 rounded-full border ${statusInfo.style}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                </div>

                {/* Items Summary & Financial Row */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  {/* Items List Summary */}
                  <div className="flex items-center gap-3 overflow-x-auto max-w-full pb-1 no-scrollbar">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-100 shrink-0"
                      >
                        {item.image && (
                          <img src={item.image} alt={item.name} className="w-7 h-7 rounded-lg object-cover" />
                        )}
                        <div className="flex flex-col text-xs">
                          <span className="font-bold text-neutral-800 line-clamp-1">{item.name}</span>
                          <span className="text-neutral-400 font-medium">Qty: {item.quantity}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Grand Total & View Details Button */}
                  <div className="flex items-center justify-between w-full sm:w-auto gap-6 shrink-0 border-t sm:border-t-0 border-neutral-100 pt-3 sm:pt-0">
                    <div className="flex flex-col sm:items-end">
                      <span className="text-xs text-neutral-400 font-medium">Grand Total</span>
                      <span className="text-lg font-extrabold text-neutral-900">
                        ₹{Number(order.grandTotal || order.totalAmount || 0).toFixed(2)}
                      </span>
                    </div>

                    <Link href={`/orders/${order._id}`}>
                      <Button variant="outline" size="sm" className="font-bold text-xs border-neutral-200">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
