"use client";

import React, { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Link from "next/link";

export default function HomePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          setUser(data.user || null);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Error fetching user on home page:", err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  const isFarmer = user?.role === "farmer" || user?.role === "store";

  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent)] pointer-events-none" />
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center gap-6 relative z-10">
          <span className="px-4 py-1.5 bg-emerald-500/20 text-emerald-300 font-semibold text-xs tracking-wider uppercase rounded-full border border-emerald-500/30">
            Marketplace Overview
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-3xl leading-none">
            {isFarmer ? "Welcome back to Harvesta." : "Home"}
          </h1>
          <p className="text-lg sm:text-xl text-emerald-100 max-w-2xl font-light">
            {isFarmer
              ? "Manage your farm and grow your business from the dashboard."
              : "Welcome to the Harvesta marketplace. Discover premium organic products directly sourced from local farms."}
          </p>
          <div className="flex gap-4 mt-2">
            {isFarmer ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 bg-accent-500 hover:bg-accent-600 text-white shadow-sm focus:ring-accent-400 px-6 py-3 text-lg active:scale-[0.98]"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 bg-accent-500 hover:bg-accent-600 text-white shadow-sm focus:ring-accent-400 px-6 py-3 text-lg active:scale-[0.98]"
                >
                  Explore Products
                </Link>
                <Link
                  href="/stores"
                  className="inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 border border-emerald-500/40 bg-transparent text-white hover:bg-emerald-800/40 px-6 py-3 text-lg active:scale-[0.98]"
                >
                  Browse Stores
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-16 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1">
        <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col gap-2">
          <h2 className="text-3xl font-bold text-neutral-800">Fresh Platform Features</h2>
          <p className="text-neutral-500">Connecting growers with active consumers in one unified system.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card hoverable className="flex flex-col gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-neutral-800">Verified Stores</h3>
            <p className="text-neutral-500 text-sm">
              Purchase directly from registered and verified agricultural vendors with certified quality standards.
            </p>
          </Card>

          <Card hoverable className="flex flex-col gap-4">
            <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-neutral-800">Fair Trade Prices</h3>
            <p className="text-neutral-500 text-sm">
              By removing middle-men, Harvesta allows farmers to receive standard market value and buyers to get fresh quality at optimal rates.
            </p>
          </Card>

          <Card hoverable className="flex flex-col gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-neutral-800">AI Assistant Integration</h3>
            <p className="text-neutral-500 text-sm">
              Receive smart suggestions on agricultural yield pricing, seasonality, and direct crop recommendations.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
