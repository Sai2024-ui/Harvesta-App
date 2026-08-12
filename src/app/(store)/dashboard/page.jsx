"use client";

import React, { useState, useEffect } from "react";
import DashboardCard from "@/components/dashboard/DashboardCard";
import EmptyState from "@/components/dashboard/EmptyState";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import Button from "@/components/ui/Button";

const STATUS_COLOR_MAP = {
  Pending: "text-amber-700 bg-amber-50 border-amber-200",
  Accepted: "text-blue-700 bg-blue-50 border-blue-200",
  Packed: "text-violet-700 bg-violet-50 border-violet-200",
  "Out for Delivery": "text-orange-700 bg-orange-50 border-orange-200",
  Delivered: "text-emerald-700 bg-emerald-50 border-emerald-200",
  Cancelled: "text-rose-700 bg-rose-50 border-rose-200",
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard", {
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to fetch dashboard data");
      }

      setData(json);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 rounded-2xl bg-white border border-rose-100 shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-neutral-900 tracking-tight">Unable to Load Dashboard</h3>
        <p className="text-sm text-neutral-500 max-w-md mt-1 mb-6 leading-relaxed">{error}</p>
        <Button variant="primary" onClick={fetchDashboardData}>
          Try Again
        </Button>
      </div>
    );
  }

  const {
    totalProducts = 0,
    activeProducts = 0,
    totalCategories = 0,
    activeCategories = 0,
    pendingOrders = 0,
    completedOrders = 0,
    recentOrders = [],
    lowStockProducts = [],
  } = data || {};

  return (
    <div className="flex flex-col gap-8">
      {/* Title & Overview Banner */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
          Store Dashboard Overview
        </h2>
        <p className="text-sm text-neutral-500">
          Monitor your store metrics, inventory, and order activity at a glance.
        </p>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <DashboardCard
          title="Products"
          value={totalProducts.toString()}
          subtext={totalProducts === 0 ? "No items listed yet" : `${activeProducts} available for sale`}
          change={`${activeProducts} Active`}
          changeType={activeProducts > 0 ? "positive" : "neutral"}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />

        <DashboardCard
          title="Pending Orders"
          value={pendingOrders.toString()}
          subtext="Awaiting fulfillment"
          change={`${pendingOrders} Pending`}
          changeType={pendingOrders > 0 ? "negative" : "neutral"}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />

        <DashboardCard
          title="Completed Orders"
          value={completedOrders.toString()}
          subtext="Delivered successfully"
          change={`${completedOrders} Delivered`}
          changeType="positive"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Two columns: Recent Orders & Low Stock Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders Card */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-neutral-800 tracking-tight">
              Recent Orders
            </h3>
            <span className="text-xs font-semibold text-neutral-400">
              Live Feed
            </span>
          </div>

          {recentOrders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description="When customers place orders with your store, they will show up right here."
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              }
            />
          ) : (
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50/50 text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50 text-sm">
                    {recentOrders.map((order) => {
                      const orderIdFormatted = `#${String(order._id).slice(-6).toUpperCase()}`;
                      const statusStyle = STATUS_COLOR_MAP[order.status] || "text-neutral-700 bg-neutral-100 border-neutral-200";
                      const formattedDate = new Date(order.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      });

                      return (
                        <tr key={order._id} className="hover:bg-neutral-50/60 transition-colors">
                          <td className="py-3 px-4 font-bold text-neutral-900 text-xs">
                            {orderIdFormatted}
                          </td>
                          <td className="py-3 px-4 font-medium text-neutral-700">
                            {order.customerName}
                          </td>
                          <td className="py-3 px-4 font-extrabold text-neutral-900">
                            ${Number(order.totalAmount || 0).toFixed(2)}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-md border ${statusStyle}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right text-xs font-medium text-neutral-400">
                            {formattedDate}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Low Stock Products Card */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-neutral-800 tracking-tight">
              Low Stock Products
            </h3>
            <span className="text-xs font-semibold text-neutral-400">
              Inventory Alert
            </span>
          </div>

          {lowStockProducts.length === 0 ? (
            <EmptyState
              title="All items are well-stocked."
              description="No low stock items or stock alerts at the moment. Add products to get started."
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              }
            />
          ) : (
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs divide-y divide-neutral-100 overflow-hidden">
              {lowStockProducts.map((product) => (
                <div key={product._id} className="p-4 flex items-center justify-between gap-4 hover:bg-neutral-50/60 transition-colors">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/60 flex items-center justify-center shrink-0 overflow-hidden">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <svg className="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold text-neutral-800 truncate">
                        {product.name}
                      </span>
                      <span className="text-xs text-neutral-400 font-medium">
                        Unit: {product.unit || "kg"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full border ${
                        product.stockQuantity === 0
                          ? "text-rose-700 bg-rose-50 border-rose-200"
                          : "text-amber-700 bg-amber-50 border-amber-200"
                      }`}
                    >
                      {product.stockQuantity === 0
                        ? "Out of stock"
                        : `${product.stockQuantity} ${product.unit || "kg"} left`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
