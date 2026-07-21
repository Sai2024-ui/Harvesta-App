import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function CartPage() {
  const dummyItems = [
    { id: 1, name: "Organic Honeycrisp Apples", price: 4.99, quantity: 2, unit: "lb" },
    { id: 2, name: "Fresh Organic Hass Avocados", price: 2.49, quantity: 4, unit: "unit" },
  ];

  const subtotal = dummyItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const delivery = 3.50;
  const total = subtotal + delivery;

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1">
      <div className="border-b border-neutral-100 pb-6 mb-8">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Cart</h1>
        <p className="text-neutral-500 text-sm mt-1">Review your products and prepare for checkout.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {dummyItems.map((item) => (
            <Card key={item.id} className="flex flex-row items-center justify-between p-4 sm:p-6 gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center font-bold text-neutral-400">
                  Crop
                </div>
                <div>
                  <h3 className="text-base font-bold text-neutral-800">{item.name}</h3>
                  <p className="text-sm text-neutral-400">
                    ${item.price} / {item.unit}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                <span className="text-sm text-neutral-500 font-medium">Qty: {item.quantity}</span>
                <span className="text-base font-bold text-neutral-900">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div>
          <Card className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-neutral-800">Order Summary</h3>
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between text-neutral-500">
                <span>Subtotal</span>
                <span className="font-semibold text-neutral-800">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>Estimated Delivery</span>
                <span className="font-semibold text-neutral-800">${delivery.toFixed(2)}</span>
              </div>
              <div className="border-t border-neutral-100 pt-3 flex justify-between text-base font-bold text-neutral-900">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
            <Button variant="primary" className="w-full">Proceed to Checkout</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
