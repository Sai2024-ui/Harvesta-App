"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function StoresPage() {
  const [stores, setStores] = useState([]);
  const [userPincode, setUserPincode] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);

        // Fetch Stores & User Profile in parallel
        const [storesRes, userRes] = await Promise.all([
          fetch("/api/stores"),
          fetch("/api/auth/me"),
        ]);

        if (storesRes.ok) {
          const storesData = await storesRes.json();
          setStores(storesData.stores || []);
        }

        if (userRes.ok) {
          const userData = await userRes.json();
          const pincode = userData?.user?.profile?.pincode || null;
          setUserPincode(pincode);
        }
      } catch (err) {
        console.error("Error loading stores data:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  // Filter Nearby Stores based on pincode match
  const nearbyStores = userPincode
    ? stores.filter((store) => store.pincode && store.pincode.toString().trim() === userPincode.toString().trim())
    : [];

  const renderStoreCard = (store, isNearby = false) => {
    const locationString = [store.area, store.city, store.pincode]
      .filter(Boolean)
      .join(", ") || store.addressLine || "Local Region";

    return (
      <Card
        key={store._id}
        hoverable
        className="flex flex-col justify-between overflow-hidden group transition-all duration-200 border-neutral-100/80 hover:border-primary-200 hover:shadow-md"
      >
        {/* Banner Header */}
        <div className="relative h-28 -mx-6 -mt-6 bg-gradient-to-r from-emerald-600 via-primary-600 to-teal-700 overflow-hidden mb-4">
          {store.coverImage ? (
            <img
              src={store.coverImage}
              alt={store.storeName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent)]" />
          )}

          {/* Nearby Badge */}
          {isNearby && (
            <span className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-emerald-500/90 text-white font-bold text-[11px] tracking-wide uppercase rounded-full backdrop-blur-xs shadow-xs">
              Nearby Store
            </span>
          )}
        </div>

        {/* Store Info */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            {store.logo ? (
              <img
                src={store.logo}
                alt={store.storeName}
                className="w-12 h-12 rounded-xl object-cover border-2 border-white shadow-sm shrink-0"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-700 font-bold text-lg flex items-center justify-center border-2 border-white shadow-sm shrink-0">
                {store.storeName ? store.storeName.charAt(0).toUpperCase() : "S"}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-extrabold text-neutral-900 truncate group-hover:text-primary-600 transition-colors">
                {store.storeName}
              </h3>
              <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5 truncate">
                <svg className="w-3.5 h-3.5 text-neutral-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {locationString}
              </p>
            </div>
          </div>

          {/* Description */}
          {store.description && (
            <p className="text-xs text-neutral-500 line-clamp-2 mt-1 leading-relaxed">
              {store.description}
            </p>
          )}
        </div>

        {/* Card Footer */}
        <div className="pt-4 mt-4 border-t border-neutral-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-neutral-400 font-medium">
              {store.totalProducts || 0} Products
            </span>
            <span className="text-xs font-bold text-amber-500 flex items-center gap-1 mt-0.5">
              ★★★★★ <span className="text-neutral-700">5.0</span>
            </span>
          </div>

          <Link
            href={`/stores/${store._id}`}
            className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold rounded-xl text-primary-700 bg-primary-50 hover:bg-primary-600 hover:text-white transition-all duration-200 active:scale-95 shadow-xs"
          >
            Visit Store
          </Link>
        </div>
      </Card>
    );
  };

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-10">
      {/* Page Header */}
      <div className="border-b border-neutral-100 pb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Stores</h1>
        <p className="text-neutral-500 text-sm">
          Discover local agricultural producers and direct farm vendors on Harvesta.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-neutral-400">
          <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <p className="text-sm font-medium">Loading verified stores...</p>
        </div>
      ) : stores.length === 0 ? (
        <Card className="text-center py-16 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-neutral-800">No stores available yet</h3>
          <p className="text-xs text-neutral-400 max-w-sm">
            Check back soon for new local farms and agricultural vendors joining Harvesta.
          </p>
        </Card>
      ) : (
        <>
          {/* SECTION 1: NEARBY STORES */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-6 bg-emerald-500 rounded-full" />
              <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">
                Nearby Stores
              </h2>
              {userPincode && (
                <span className="text-xs text-neutral-400 font-medium ml-1">
                  (Pincode: {userPincode})
                </span>
              )}
            </div>

            {nearbyStores.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {nearbyStores.map((store) => renderStoreCard(store, true))}
              </div>
            ) : (
              <div className="p-5 rounded-2xl border border-neutral-100 bg-neutral-50/80 text-neutral-500 text-sm">
                No nearby stores found near your location.
              </div>
            )}
          </div>

          {/* SECTION 2: ALL STORES */}
          <div className="flex flex-col gap-4 pt-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-6 bg-primary-600 rounded-full" />
              <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">
                All Stores
              </h2>
              <span className="text-xs text-neutral-400 font-semibold ml-1">
                ({stores.length})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {stores.map((store) => renderStoreCard(store, false))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
