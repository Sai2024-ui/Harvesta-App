"use client";

import React, { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import EmptyState from "@/components/dashboard/EmptyState";
import { useToast } from "@/context/ToastContext";

const ORDER_TABS = [
  { label: "Pending", key: "Pending", color: "amber", emptyTitle: "No Pending Orders", emptyDesc: "No new customer orders awaiting acceptance right now." },
  { label: "Accepted", key: "Accepted", color: "blue", emptyTitle: "No Accepted Orders", emptyDesc: "Confirmed orders preparing for packing will appear here." },
  { label: "Packed", key: "Packed", color: "violet", emptyTitle: "No Packed Orders", emptyDesc: "Orders packed and ready for dispatch will appear here." },
  { label: "Out For Delivery", key: "Out For Delivery", color: "teal", emptyTitle: "No Deliveries In Progress", emptyDesc: "Orders currently out for delivery to customers will be tracked here." },
  { label: "Delivered", key: "Delivered", color: "emerald", emptyTitle: "No Delivered Orders", emptyDesc: "Completed customer deliveries will be recorded here." },
  { label: "Cancelled", key: "Cancelled", color: "rose", emptyTitle: "No Cancelled Orders", emptyDesc: "Cancelled or rejected orders will be archived here." },
];

const tabColorMap = {
  amber: { active: "bg-amber-50 text-amber-700 border-amber-200", icon: "text-amber-500", indicator: "bg-amber-500" },
  blue: { active: "bg-blue-50 text-blue-700 border-blue-200", icon: "text-blue-500", indicator: "bg-blue-500" },
  violet: { active: "bg-violet-50 text-violet-700 border-violet-200", icon: "text-violet-500", indicator: "bg-violet-500" },
  teal: { active: "bg-teal-50 text-teal-700 border-teal-200", icon: "text-teal-500", indicator: "bg-teal-500" },
  emerald: { active: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: "text-emerald-500", indicator: "bg-emerald-500" },
  rose: { active: "bg-rose-50 text-rose-700 border-rose-200", icon: "text-rose-500", indicator: "bg-rose-500" },
};

const STATUS_CONFIG = {
  Pending: { label: "Pending", style: "text-amber-700 bg-amber-50 border-amber-200", stepIndex: 0 },
  Accepted: { label: "Accepted", style: "text-blue-700 bg-blue-50 border-blue-200", stepIndex: 1 },
  Confirmed: { label: "Accepted", style: "text-blue-700 bg-blue-50 border-blue-200", stepIndex: 1 },
  Packed: { label: "Packed", style: "text-indigo-700 bg-indigo-50 border-indigo-200", stepIndex: 2 },
  Shipped: { label: "Out For Delivery", style: "text-teal-700 bg-teal-50 border-teal-200", stepIndex: 3 },
  "Out For Delivery": { label: "Out For Delivery", style: "text-teal-700 bg-teal-50 border-teal-200", stepIndex: 3 },
  "Out for Delivery": { label: "Out For Delivery", style: "text-teal-700 bg-teal-50 border-teal-200", stepIndex: 3 },
  Delivered: { label: "Delivered", style: "text-emerald-700 bg-emerald-50 border-emerald-200", stepIndex: 4 },
  Cancelled: { label: "Cancelled", style: "text-rose-700 bg-rose-50 border-rose-200", stepIndex: -1 },
};

const TIMELINE_STEPS = ["Order Placed", "Accepted", "Packed", "Out For Delivery", "Delivered"];

export default function FarmerOrdersDashboard() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/orders");
      const data = await res.json();

      if (res.ok) {
        setOrders(data.orders || []);
      } else {
        toast.error(data.error || "Failed to load store orders");
      }
    } catch (err) {
      console.error("Fetch store orders error:", err);
      toast.error("An error occurred while loading store orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update status handler
  const handleUpdateStatus = async (orderId, targetStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || `Order status updated to ${targetStatus}`);
        setOrders((prev) =>
          prev.map((ord) => (ord._id === orderId ? { ...ord, status: targetStatus } : ord))
        );
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, status: targetStatus } : null));
        }
      } else {
        toast.error(data.error || "Failed to update order status");
      }
    } catch (err) {
      console.error("Update order status error:", err);
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  // Notification count for Pending orders
  const pendingCount = orders.filter(
    (o) => o.status === "Pending"
  ).length;

  // Tab counts
  const tabCounts = ORDER_TABS.reduce((acc, tab) => {
    acc[tab.key] = orders.filter((o) => {
      if (tab.key === "Accepted") return o.status === "Accepted" || o.status === "Confirmed";
      if (tab.key === "Out For Delivery") return o.status === "Out For Delivery" || o.status === "Out for Delivery" || o.status === "Shipped";
      return o.status === tab.key;
    }).length;
    return acc;
  }, {});

  // Filter & Search & Sort logic
  const filteredOrders = orders.filter((o) => {
    // Tab filter
    let matchesTab = false;
    if (activeTab === "Accepted") {
      matchesTab = o.status === "Accepted" || o.status === "Confirmed";
    } else if (activeTab === "Out For Delivery") {
      matchesTab = o.status === "Out For Delivery" || o.status === "Out for Delivery" || o.status === "Shipped";
    } else {
      matchesTab = o.status === activeTab;
    }

    if (!matchesTab) return false;

    // Search filter
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const numMatch = (o.orderNumber || "").toLowerCase().includes(q);
      const nameMatch = (o.customerName || "").toLowerCase().includes(q);
      return numMatch || nameMatch;
    }

    return true;
  });

  // Sort logic
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime();
    const timeB = new Date(b.createdAt).getTime();
    return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
  });

  const currentTabInfo = ORDER_TABS.find((t) => t.key === activeTab);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-neutral-400">
        <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <p className="text-sm font-medium">Loading store fulfillment dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              Orders & Fulfillment Hub
            </h2>
            {pendingCount > 0 && (
              <span className="animate-pulse bg-amber-500 text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full shadow-2xs">
                {pendingCount} New Pending
              </span>
            )}
          </div>
          <p className="text-sm text-neutral-500 mt-0.5">
            Process incoming orders, manage fulfillment stages, and update order statuses in real-time.
          </p>
        </div>

        {/* Refresh button */}
        <Button variant="outline" size="sm" onClick={fetchOrders} className="self-start sm:self-auto border-neutral-200 text-xs font-bold">
          🔄 Refresh Orders
        </Button>
      </div>

      {/* Tabs & Filters Container */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs overflow-hidden flex flex-col gap-4">
        {/* Scrollable Tab Bar */}
        <div className="overflow-x-auto scrollbar-hide border-b border-neutral-100 bg-neutral-50/40">
          <div className="flex min-w-max px-4 pt-3 gap-1.5">
            {ORDER_TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              const tc = tabColorMap[tab.color];
              const count = tabCounts[tab.key] || 0;

              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold border border-b-0 transition-all duration-150 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? `${tc.active} shadow-2xs`
                      : "text-neutral-500 border-transparent hover:text-neutral-800 hover:bg-neutral-100/60"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                      isActive ? "bg-white text-neutral-900 shadow-2xs" : "bg-neutral-200/80 text-neutral-600"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Controls Bar: Search & Sort */}
        <div className="px-6 py-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-neutral-100">
          <div className="w-full sm:w-72">
            <Input
              placeholder="Search Order # or Customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="py-1.5 text-xs"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 self-end sm:self-auto">
            <span>Sort by:</span>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="bg-neutral-50 border border-neutral-200 text-neutral-800 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Orders Cards List */}
        <div className="p-6">
          {sortedOrders.length === 0 ? (
            <EmptyState
              title={currentTabInfo.emptyTitle}
              description={currentTabInfo.emptyDesc}
            />
          ) : (
            <div className="flex flex-col gap-6">
              {sortedOrders.map((order) => {
                const isUpdating = updatingId === order._id;
                const statusInfo = STATUS_CONFIG[order.status] || {
                  label: order.status,
                  style: "text-neutral-700 bg-neutral-100 border-neutral-200",
                };
                const address = order.deliveryAddress || {};
                const formattedDate = new Date(order.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <Card
                    key={order._id}
                    className="flex flex-col gap-5 p-6 border-neutral-100 hover:border-neutral-200 transition-all shadow-2xs"
                  >
                    {/* Header Row: Order Number, Customer, Date, Status */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-4">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="text-base font-extrabold text-neutral-900">
                            {order.orderNumber || `#${order._id.slice(-6).toUpperCase()}`}
                          </span>
                          <span className="text-xs text-neutral-400 font-medium">•</span>
                          <span className="text-sm font-bold text-neutral-800">
                            Customer: {order.customerName}
                          </span>
                        </div>
                        <span className="text-xs text-neutral-400 font-medium">
                          Ordered on {formattedDate}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center text-xs font-bold px-3 py-1 rounded-full border ${statusInfo.style}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                    </div>

                    {/* Middle Row: Items & Delivery Address */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-1">
                      {/* Products preview */}
                      <div className="md:col-span-2 flex flex-col gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                          Items Ordered ({order.items?.length || 0})
                        </span>
                        <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
                          {order.items?.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs bg-neutral-50/70 p-2 rounded-xl border border-neutral-100">
                              <div className="flex items-center gap-2.5 min-w-0">
                                {item.image && (
                                  <img src={item.image} alt={item.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                                )}
                                <span className="font-bold text-neutral-800 truncate">{item.name}</span>
                              </div>
                              <div className="flex items-center gap-3 shrink-0 font-medium text-neutral-600">
                                <span>Qty: <strong className="text-neutral-900">{item.quantity}</strong></span>
                                <span className="font-extrabold text-neutral-900">₹{(item.price * item.quantity).toFixed(2)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Delivery Address Brief */}
                      <div className="flex flex-col gap-1 bg-neutral-50/70 p-3 rounded-xl border border-neutral-100 text-xs text-neutral-600">
                        <span className="font-bold uppercase tracking-wider text-[10px] text-neutral-400 mb-0.5">
                          Delivery Address
                        </span>
                        <span className="font-bold text-neutral-900">{address.fullName || order.customerName}</span>
                        <span className="truncate">{address.addressLine || "Local Address"}</span>
                        <span>{address.city}, {address.state} - {address.pincode}</span>
                        <span className="mt-1 text-[11px] font-semibold text-neutral-500">Phone: {address.phone}</span>
                        <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 w-fit px-2 py-0.5 rounded mt-1">
                          Payment: Cash on Delivery / Future Payment
                        </span>
                      </div>
                    </div>

                    {/* Bottom Row: Financial Totals & Fulfillment Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-neutral-100 pt-4">
                      <div className="flex items-center gap-4 text-xs">
                        <div>
                          <span className="text-neutral-400">Subtotal: </span>
                          <strong className="text-neutral-800">₹{Number(order.subtotal || 0).toFixed(2)}</strong>
                        </div>
                        <div>
                          <span className="text-neutral-400">Delivery: </span>
                          <strong className="text-neutral-800">₹{Number(order.deliveryCharge || 50).toFixed(2)}</strong>
                        </div>
                        <div>
                          <span className="text-neutral-400">Total: </span>
                          <strong className="text-base font-extrabold text-primary-700">₹{Number(order.grandTotal || order.totalAmount || 0).toFixed(2)}</strong>
                        </div>
                      </div>

                      {/* Actions based on Status */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                          className="text-xs font-bold border-neutral-200"
                        >
                          View Details
                        </Button>

                        {/* Status Transition Action Buttons */}
                        {order.status === "Pending" && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={isUpdating}
                              onClick={() => handleUpdateStatus(order._id, "Accepted")}
                              className="text-xs bg-emerald-600 hover:bg-emerald-700"
                            >
                              Accept Order
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isUpdating}
                              onClick={() => handleUpdateStatus(order._id, "Cancelled")}
                              className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                            >
                              Reject Order
                            </Button>
                          </>
                        )}

                        {(order.status === "Accepted" || order.status === "Confirmed") && (
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus(order._id, "Packed")}
                            className="text-xs bg-indigo-600 hover:bg-indigo-700"
                          >
                            Mark as Packed
                          </Button>
                        )}

                        {order.status === "Packed" && (
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus(order._id, "Out For Delivery")}
                            className="text-xs bg-teal-600 hover:bg-teal-700"
                          >
                            Mark as Out For Delivery
                          </Button>
                        )}

                        {(order.status === "Out For Delivery" || order.status === "Out for Delivery" || order.status === "Shipped") && (
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus(order._id, "Delivered")}
                            className="text-xs bg-emerald-600 hover:bg-emerald-700"
                          >
                            Mark as Delivered
                          </Button>
                        )}

                        {(order.status === "Delivered" || order.status === "Cancelled") && (
                          <span className="text-xs font-semibold text-neutral-400 bg-neutral-100 px-3 py-1 rounded-lg">
                            Read Only
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* VIEW DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-6 shadow-2xl border border-neutral-100">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <div>
                <h3 className="text-xl font-extrabold text-neutral-900">
                  {selectedOrder.orderNumber || `#${selectedOrder._id.slice(-6).toUpperCase()}`}
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-neutral-400 hover:text-neutral-600 rounded-xl hover:bg-neutral-100 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Timeline in Modal */}
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-100 flex flex-col gap-4">
              <span className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Fulfillment Timeline
              </span>
              {selectedOrder.status === "Cancelled" ? (
                <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold">
                  This order was rejected or cancelled.
                </div>
              ) : (
                <div className="flex items-center justify-between gap-1 text-center">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const statusInfo = STATUS_CONFIG[selectedOrder.status] || {};
                    const isDone = idx <= (statusInfo.stepIndex ?? 0);
                    return (
                      <div key={step} className="flex flex-col items-center gap-1">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            isDone ? "bg-primary-600 text-white" : "bg-neutral-200 text-neutral-500"
                          }`}
                        >
                          {isDone ? "✓" : idx + 1}
                        </div>
                        <span className={`text-[10px] font-bold ${isDone ? "text-neutral-900" : "text-neutral-400"}`}>
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Customer & Address Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 flex flex-col gap-1">
                <span className="font-bold text-neutral-400 uppercase tracking-wider text-[10px]">Customer Info</span>
                <span className="font-extrabold text-neutral-900 text-sm">{selectedOrder.customerName}</span>
                {selectedOrder.deliveryAddress?.email && <span>Email: {selectedOrder.deliveryAddress.email}</span>}
                {selectedOrder.deliveryAddress?.phone && <span>Phone: {selectedOrder.deliveryAddress.phone}</span>}
              </div>

              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 flex flex-col gap-1">
                <span className="font-bold text-neutral-400 uppercase tracking-wider text-[10px]">Delivery Address</span>
                <span>{selectedOrder.deliveryAddress?.addressLine}</span>
                <span>{selectedOrder.deliveryAddress?.city}, {selectedOrder.deliveryAddress?.state} - {selectedOrder.deliveryAddress?.pincode}</span>
              </div>
            </div>

            {/* Products Table */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Products</span>
              <div className="divide-y divide-neutral-100 border border-neutral-100 rounded-xl overflow-hidden">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between gap-4 bg-white text-xs">
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      )}
                      <div className="flex flex-col">
                        <span className="font-bold text-neutral-900">{item.name}</span>
                        <span className="text-neutral-400">₹{item.price} / {item.unit || "kg"}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-medium text-neutral-500">Qty: {item.quantity}</span>
                      <p className="font-extrabold text-neutral-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Financial Summary */}
            <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 flex flex-col gap-2 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-bold text-neutral-900">₹{Number(selectedOrder.subtotal || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Delivery Charge</span>
                <span className="font-bold text-neutral-900">₹{Number(selectedOrder.deliveryCharge || 50).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Platform Fee</span>
                <span className="font-semibold text-emerald-600">FREE (₹0)</span>
              </div>
              <div className="border-t border-neutral-200 pt-2 flex justify-between text-sm font-extrabold text-neutral-900">
                <span>Grand Total</span>
                <span className="text-primary-700">₹{Number(selectedOrder.grandTotal || selectedOrder.totalAmount || 0).toFixed(2)}</span>
              </div>
            </div>

            {/* Modal Action Footer */}
            <div className="flex justify-end gap-3 border-t border-neutral-100 pt-4">
              <Button variant="outline" size="sm" onClick={() => setSelectedOrder(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
