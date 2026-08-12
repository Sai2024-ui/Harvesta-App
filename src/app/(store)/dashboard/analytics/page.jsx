"use client";

import React, { useState, useEffect } from "react";
import DashboardCard from "@/components/dashboard/DashboardCard";
import EmptyState from "@/components/dashboard/EmptyState";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import Button from "@/components/ui/Button";

export default function StoreAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/store/analytics", {
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to fetch store analytics");
      }

      setData(json);
    } catch (err) {
      console.error("Store analytics fetch error:", err);
      setError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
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
        <h3 className="text-lg font-bold text-neutral-900 tracking-tight">Unable to Load Analytics</h3>
        <p className="text-sm text-neutral-500 max-w-md mt-1 mb-6 leading-relaxed">{error}</p>
        <Button variant="primary" onClick={fetchAnalytics}>
          Try Again
        </Button>
      </div>
    );
  }

  const {
    totalProducts = 0,
    activeProducts = 0,
    lowStockProducts = [],
    recentProducts = [],
    totalOrders = 0,
    totalCustomers = 0,
  } = data || {};

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
          Analytics
        </h2>
        <p className="text-sm text-neutral-500">
          Monitor your store performance across products, orders, and customers.
        </p>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <DashboardCard
          title="Total Products"
          value={totalProducts.toString()}
          subtext={totalProducts === 0 ? "No products listed yet" : `${activeProducts} available for sale`}
          change={`${activeProducts} Active`}
          changeType={activeProducts > 0 ? "positive" : "neutral"}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />

        <DashboardCard
          title="Total Orders"
          value={totalOrders.toString()}
          subtext={totalOrders === 0 ? "No orders received yet" : `${totalOrders} total store orders`}
          change={`${totalOrders} Total`}
          changeType={totalOrders > 0 ? "positive" : "neutral"}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />

        <DashboardCard
          title="Total Customers"
          value={totalCustomers.toString()}
          subtext={totalCustomers === 0 ? "No customers yet" : `${totalCustomers} unique customers`}
          change={`${totalCustomers} Unique`}
          changeType={totalCustomers > 0 ? "positive" : "neutral"}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
      </div>

      {/* Dynamic Products Sections: Recent Products & Low Stock Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Products (temporary replacement for Recent Orders until Orders implemented) */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-neutral-800 tracking-tight">
              Recent Products
            </h3>
            <span className="text-xs font-semibold text-neutral-400">
              Latest Added
            </span>
          </div>

          {recentProducts.length === 0 ? (
            <EmptyState
              title="No recent products"
              description="Products added to your store will appear right here."
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              }
            />
          ) : (
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50/50 text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4 text-right">Created Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50 text-sm">
                    {recentProducts.map((product) => {
                      const formattedDate = new Date(product.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });

                      return (
                        <tr key={product._id} className="hover:bg-neutral-50/60 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg bg-neutral-100 border border-neutral-200/60 flex items-center justify-center shrink-0 overflow-hidden">
                                {product.image ? (
                                  <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                )}
                              </div>
                              <span className="font-bold text-neutral-900 text-sm truncate max-w-[140px] sm:max-w-none">
                                {product.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center text-xs font-semibold text-neutral-600 bg-neutral-100 px-2.5 py-0.5 rounded-md">
                              {product.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-extrabold text-neutral-900">
                            ${Number(product.price || 0).toFixed(2)}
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

        {/* Low Stock Products Alert Section */}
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
              title="All items are well stocked."
              description="No items currently require inventory replenishment."
              icon={
                <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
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
                      <div className="flex items-center gap-2 text-xs text-neutral-400 font-medium">
                        <span className="bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded text-[11px] font-semibold">{product.category}</span>
                        <span>•</span>
                        <span className="font-bold text-neutral-700">${Number(product.price || 0).toFixed(2)}</span>
                      </div>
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
                        : `${product.stockQuantity} ${product.unit || "kg"} remaining`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Placeholders for Revenue & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Card */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-50 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-neutral-800">Revenue Over Time</h3>
              <p className="text-xs text-neutral-400 mt-0.5">Monthly sales performance</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary-600 bg-primary-50 px-2.5 py-1 rounded-full border border-primary-100">
              Coming Soon
            </span>
          </div>
          <div className="h-52 flex flex-col items-center justify-center gap-3 text-neutral-400 px-6">
            <svg className="w-10 h-10 text-neutral-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
            <p className="text-xs text-center text-neutral-400 max-w-xs leading-relaxed">
              Revenue analytics will be available once your store starts receiving orders.
            </p>
          </div>
        </div>

        {/* Top Selling Products Card */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-50 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-neutral-800">Top Selling Products</h3>
              <p className="text-xs text-neutral-400 mt-0.5">Best performers by volume</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary-600 bg-primary-50 px-2.5 py-1 rounded-full border border-primary-100">
              Coming Soon
            </span>
          </div>
          <div className="h-52 flex flex-col items-center justify-center gap-3 text-neutral-400 px-6">
            <svg className="w-10 h-10 text-neutral-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="text-xs text-center text-neutral-400 max-w-xs leading-relaxed">
              Product performance data will appear here after your first sales are recorded.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
