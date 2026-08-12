"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import ProfileDropdown from "./ProfileDropdown";

export default function Header({ onMenuClick }) {
  const pathname = usePathname();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          setUser(data.user || null);
        }
      } catch (err) {
        console.error("Error fetching user in Header:", err);
      }
    };
    fetchUser();
  }, []);

  const getPageTitle = () => {
    if (!pathname || pathname === "/dashboard") return "Dashboard Overview";
    if (pathname.startsWith("/dashboard/profile")) return "Store Profile";
    if (pathname.startsWith("/dashboard/products")) return "Product Catalog";
    if (pathname.startsWith("/dashboard/orders")) return "Orders & Fulfillment";
    if (pathname.startsWith("/dashboard/analytics")) return "Analytics";
    if (pathname.startsWith("/dashboard/settings")) return "Settings";
    return "Dashboard";
  };

  const storeOwnerName =
    user?.profile?.storeName || user?.ownerName || "Store Owner";

  return (
    <header className="h-16 bg-white border-b border-neutral-200/80 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20 shadow-2xs">
      {/* Left side: Hamburger mobile toggle & Page title / welcome */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 transition-colors focus:outline-none"
          aria-label="Open Sidebar"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-neutral-800 tracking-tight leading-none">
            {getPageTitle()}
          </h1>
          <p className="text-xs text-neutral-500 font-medium hidden sm:block mt-0.5">
            Welcome back, <span className="font-semibold text-neutral-700">{storeOwnerName}</span>
          </p>
        </div>
      </div>

      {/* Right side: Notification Icon + Profile Dropdown */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Notification Icon Placeholder */}
        <button
          className="relative p-2 rounded-xl text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100/80 transition-colors focus:outline-none cursor-pointer"
          title="Notifications"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 01-6 0v-1m6 0H9"
            />
          </svg>
          {/* Notification Badge Dot */}
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
        </button>

        <div className="h-6 w-px bg-neutral-200 hidden sm:block" />

        {/* Profile Dropdown */}
        <ProfileDropdown user={user} />
      </div>
    </header>
  );
}
