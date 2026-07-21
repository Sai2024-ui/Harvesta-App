"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function StoreLayout({ children }) {
  const pathname = usePathname();

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: "📊" },
    { name: "Products", href: "/dashboard/products", icon: "🌾" },
    { name: "Categories", href: "/dashboard/categories", icon: "🏷️" },
    { name: "Orders", href: "/dashboard/orders", icon: "📦" },
    { name: "Analytics", href: "/dashboard/analytics", icon: "📈" },
    { name: "Settings", href: "/dashboard/settings", icon: "⚙️" },
  ];

  return (
    <div className="flex-1 min-h-screen flex flex-col md:flex-row bg-neutral-50/50">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-neutral-200 flex flex-col">
        {/* Sidebar Header */}
        <div className="h-16 px-6 border-b border-neutral-100 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              H
            </div>
            <span className="text-lg font-bold tracking-tight text-neutral-800">
              Harvesta <span className="text-xs bg-primary-50 text-primary-700 px-1.5 py-0.5 rounded-md font-semibold">Store</span>
            </span>
          </Link>
        </div>

        {/* Sidebar Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-primary-50 text-primary-700 shadow-2xs"
                    : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer Link */}
        <div className="p-4 border-t border-neutral-100">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 w-full py-2 border border-neutral-200 text-neutral-600 rounded-xl text-sm font-medium hover:bg-neutral-50 hover:text-neutral-900 transition-all"
          >
            ← Marketplace
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-16 bg-white border-b border-neutral-200/80 flex items-center px-8 justify-between sticky top-0 z-30">
          <span className="text-sm font-medium text-neutral-500">Welcome Back, Farmer Store</span>
          <div className="w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center text-xs font-bold text-neutral-700">
            FS
          </div>
        </header>
        <div className="flex-1 p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
