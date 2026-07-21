import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function OrdersPage() {
  const dummyOrders = [
    { id: "OR-9482", date: "July 12, 2026", status: "Delivered", total: "$24.90", items: "Organic Honeycrisp Apples x 2, Fresh Organic Hass Avocados x 4" },
    { id: "OR-8311", date: "June 28, 2026", status: "Delivered", total: "$12.50", items: "Raw Unfiltered Wildflower Honey x 1" },
  ];

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1">
      <div className="border-b border-neutral-100 pb-6 mb-8">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Orders</h1>
        <p className="text-neutral-500 text-sm mt-1">Track and manage your order history.</p>
      </div>

      <div className="flex flex-col gap-6">
        {dummyOrders.map((order) => (
          <Card key={order.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 gap-6">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <span className="text-base font-bold text-neutral-800">{order.id}</span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {order.status}
                </span>
              </div>
              <p className="text-xs text-neutral-400">Placed on {order.date}</p>
              <p className="text-sm text-neutral-600 mt-2 font-medium line-clamp-1">{order.items}</p>
            </div>

            <div className="flex items-center justify-between w-full md:w-auto gap-8 border-t md:border-t-0 border-neutral-100 pt-4 md:pt-0">
              <div className="flex flex-col md:items-end">
                <span className="text-xs text-neutral-400">Total Price</span>
                <span className="text-lg font-extrabold text-neutral-900">{order.total}</span>
              </div>
              <Button variant="outline" size="sm">View Details</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
