import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function StoreOrdersPage() {
  const dummyStoreOrders = [
    { id: "SO-1283", date: "July 15, 2026", status: "Pending Shipment", total: "$19.98", customer: "John Doe" },
    { id: "SO-1192", date: "July 10, 2026", status: "Shipped", total: "$32.40", customer: "Jane Smith" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Orders</h1>
        <p className="text-neutral-500 text-sm mt-1">Manage vendor fulfillment and shipping status.</p>
      </div>

      <div className="flex flex-col gap-4">
        {dummyStoreOrders.map((order) => (
          <Card key={order.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 gap-6">
            <div>
              <div className="flex items-center gap-3">
                <h4 className="font-extrabold text-neutral-800">{order.id}</h4>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                  order.status === "Shipped" ? "text-emerald-700 bg-emerald-50" : "text-amber-700 bg-amber-50"
                }`}>
                  {order.status}
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-1">Placed on {order.date} by {order.customer}</p>
            </div>
            
            <div className="flex items-center justify-between w-full sm:w-auto gap-8 border-t sm:border-t-0 border-neutral-100 pt-4 sm:pt-0">
              <div className="flex flex-col sm:items-end">
                <span className="text-xs text-neutral-400">Payout</span>
                <span className="text-lg font-extrabold text-neutral-900">{order.total}</span>
              </div>
              <Button variant="primary" size="sm">
                {order.status === "Shipped" ? "Track Package" : "Ship Order"}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
