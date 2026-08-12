"use client";

import React, { useState, useEffect } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const STORE_TYPES = [
  "Grocery",
  "Organic Farm",
  "Fruits & Vegetables",
  "Dairy & Fresh",
  "Supermarket",
  "Specialty Produce",
  "General Store",
];

export default function StoreProfilePage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState("all");

  const [formData, setFormData] = useState({
    storeName: "",
    description: "",
    storeType: "Grocery",
    phone: "",
    email: "",
    whatsapp: "",
    addressLine: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    googleMapsUrl: "",
    openingTime: "08:00",
    closingTime: "22:00",
    workingDays: DAYS_OF_WEEK,
    is24HoursOpen: false,
    deliveryRadius: 5,
    minimumOrder: 0,
    deliveryCharge: 0,
    freeDeliveryAbove: 0,
    logo: "",
    coverImage: "",
    instagram: "",
    facebook: "",
    youtube: "",
    isOpen: true,
    isVacationMode: false,
  });

  const [errors, setErrors] = useState({});

  // Fetch Store Profile on mount
  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        const res = await fetch("/api/store/profile");
        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.error || "Failed to load store profile");
        }

        if (json.store) {
          const s = json.store;
          setFormData({
            storeName: s.storeName || "",
            description: s.description || "",
            storeType: s.storeType || "Grocery",
            phone: s.phone || "",
            email: s.email || "",
            whatsapp: s.whatsapp || "",
            addressLine: s.addressLine || "",
            area: s.area || "",
            city: s.city || "",
            state: s.state || "",
            pincode: s.pincode || "",
            googleMapsUrl: s.googleMapsUrl || "",
            openingTime: s.openingTime || "08:00",
            closingTime: s.closingTime || "22:00",
            workingDays: Array.isArray(s.workingDays) && s.workingDays.length > 0 ? s.workingDays : DAYS_OF_WEEK,
            is24HoursOpen: Boolean(s.is24HoursOpen),
            deliveryRadius: s.deliveryRadius !== undefined ? s.deliveryRadius : 5,
            minimumOrder: s.minimumOrder !== undefined ? s.minimumOrder : 0,
            deliveryCharge: s.deliveryCharge !== undefined ? s.deliveryCharge : 0,
            freeDeliveryAbove: s.freeDeliveryAbove !== undefined ? s.freeDeliveryAbove : 0,
            logo: s.logo || "",
            coverImage: s.coverImage || "",
            instagram: s.instagram || "",
            facebook: s.facebook || "",
            youtube: s.youtube || "",
            isOpen: s.isOpen !== undefined ? s.isOpen : true,
            isVacationMode: Boolean(s.isVacationMode),
          });
        }
      } catch (err) {
        console.error("Fetch profile error:", err);
        toast.error(err.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Clear error for field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleWorkingDayToggle = (day) => {
    setFormData((prev) => {
      const current = prev.workingDays || [];
      const updated = current.includes(day)
        ? current.filter((d) => d !== day)
        : [...current, day];
      return { ...prev, workingDays: updated };
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.storeName.trim()) {
      newErrors.storeName = "Store Name is required";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone Number is required";
    }
    if (!formData.addressLine.trim()) {
      newErrors.addressLine = "Address Line is required";
    }
    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }
    if (!formData.state.trim()) {
      newErrors.state = "State is required";
    }
    if (!formData.pincode.trim()) {
      newErrors.pincode = "Pincode is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/store/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || json.error || "Failed to update profile");
      }

      toast.success("Store profile updated successfully.");
      if (json.store) {
        const s = json.store;
        setFormData((prev) => ({
          ...prev,
          storeName: s.storeName || prev.storeName,
          phone: s.phone || prev.phone,
          addressLine: s.addressLine || prev.addressLine,
          city: s.city || prev.city,
          state: s.state || prev.state,
          pincode: s.pincode || prev.pincode,
        }));
      }
    } catch (err) {
      console.error("Save profile error:", err);
      toast.error(err.message || "Failed to update store profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 max-w-5xl animate-pulse">
        <div className="h-8 w-48 bg-neutral-200 rounded-lg" />
        <div className="h-44 bg-neutral-200 rounded-2xl w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-neutral-100 rounded-2xl" />
          <div className="h-64 bg-neutral-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8 max-w-5xl pb-16">
      {/* Page Title & Save Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-200/80 pb-5">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Store Profile Management
          </h2>
          <p className="text-sm text-neutral-500 mt-0.5">
            Configure your store identity, contact details, business hours, and operational preferences.
          </p>
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={saving}
          className="shrink-0 flex items-center gap-2 shadow-sm"
        >
          {saving ? (
            <>
              <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              Saving Changes...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Save Profile
            </>
          )}
        </Button>
      </div>

      {/* Brand Header Banner Preview */}
      <div className="rounded-2xl border border-neutral-200/80 bg-white overflow-hidden shadow-xs relative">
        <div className="h-44 bg-neutral-900 relative overflow-hidden flex items-center justify-center">
          {formData.coverImage ? (
            <img
              src={formData.coverImage}
              alt="Cover preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-primary-700 via-emerald-600 to-primary-800 flex items-center justify-center">
              <span className="text-white/60 text-xs font-semibold tracking-wider uppercase bg-black/20 px-3 py-1 rounded-full backdrop-blur-xs">
                No Cover Image Set
              </span>
            </div>
          )}
        </div>

        <div className="px-6 pb-6 pt-0 -mt-12 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <div className="w-24 h-24 rounded-2xl bg-white border-4 border-white shadow-md flex items-center justify-center overflow-hidden shrink-0">
              {formData.logo ? (
                <img
                  src={formData.logo}
                  alt="Logo preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              ) : (
                <div className="w-full h-full bg-primary-50 flex flex-col items-center justify-center text-primary-600 gap-1">
                  <svg className="w-8 h-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
                  </svg>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary-500">Logo</span>
                </div>
              )}
            </div>

            <div className="mb-1">
              <h3 className="text-xl font-bold text-neutral-900">
                {formData.storeName || "Your Store Name"}
              </h3>
              <p className="text-xs text-neutral-500 font-medium flex items-center gap-2 mt-0.5">
                <span>{formData.storeType}</span>
                <span>•</span>
                <span>{formData.city || "City"}, {formData.state || "State"}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-1">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                formData.isOpen && !formData.isVacationMode
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-rose-50 text-rose-700 border-rose-200"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  formData.isOpen && !formData.isVacationMode ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
              {formData.isVacationMode
                ? "Vacation Mode"
                : formData.isOpen
                ? "Store Open"
                : "Store Closed"}
            </span>
          </div>
        </div>
      </div>

      {/* Sections Container */}
      <div className="flex flex-col gap-8">
        {/* Section 1: Basic Information */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">1. Basic Information</h3>
              <p className="text-xs text-neutral-400">Core store identity visible to customers.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Store Name"
              id="storeName"
              name="storeName"
              value={formData.storeName}
              onChange={handleChange}
              placeholder="e.g. Green Valley Organic Farm"
              required
              error={errors.storeName}
            />

            <div className="flex flex-col gap-1.5 w-full">
              <label htmlFor="storeType" className="text-sm font-semibold text-neutral-700">
                Store Type
              </label>
              <select
                id="storeType"
                name="storeType"
                value={formData.storeType}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 transition-all duration-200 text-sm"
              >
                {STORE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="description" className="text-sm font-semibold text-neutral-700">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell customers about your farm, fresh produce, and story..."
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 transition-all duration-200 text-sm resize-y"
            />
          </div>
        </div>

        {/* Section 2: Contact Information */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">2. Contact Information</h3>
              <p className="text-xs text-neutral-400">Communication channels for customer support and order updates.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Input
              label="Phone Number"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 9876543210"
              required
              error={errors.phone}
            />

            <Input
              label="Email Address"
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="contact@greenvalley.com"
            />

            <Input
              label="WhatsApp Number"
              id="whatsapp"
              name="whatsapp"
              value={formData.whatsapp}
              onChange={handleChange}
              placeholder="+91 9876543210"
            />
          </div>
        </div>

        {/* Section 3: Address */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">3. Address & Location</h3>
              <p className="text-xs text-neutral-400">Physical store location for order dispatch and customer reference.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Address Line"
              id="addressLine"
              name="addressLine"
              value={formData.addressLine}
              onChange={handleChange}
              placeholder="Plot 42, Farm Road, Sector 12"
              required
              error={errors.addressLine}
            />

            <Input
              label="Area / Landmark"
              id="area"
              name="area"
              value={formData.area}
              onChange={handleChange}
              placeholder="Near Central Market"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Input
              label="City"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Bengaluru"
              required
              error={errors.city}
            />

            <Input
              label="State"
              id="state"
              name="state"
              value={formData.state}
              onChange={handleChange}
              placeholder="Karnataka"
              required
              error={errors.state}
            />

            <Input
              label="Pincode"
              id="pincode"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              placeholder="560001"
              required
              error={errors.pincode}
            />
          </div>

          <Input
            label="Google Maps URL"
            id="googleMapsUrl"
            name="googleMapsUrl"
            value={formData.googleMapsUrl}
            onChange={handleChange}
            placeholder="https://maps.google.com/..."
          />
        </div>

        {/* Section 4: Business Hours */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-base font-bold text-neutral-900">4. Business Hours</h3>
                <p className="text-xs text-neutral-400">Daily store operation hours and working days.</p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-neutral-700">
              <input
                type="checkbox"
                name="is24HoursOpen"
                checked={formData.is24HoursOpen}
                onChange={handleChange}
                className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500 border-neutral-300"
              />
              Open 24 Hours
            </label>
          </div>

          {!formData.is24HoursOpen && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input
                label="Opening Time"
                id="openingTime"
                name="openingTime"
                type="time"
                value={formData.openingTime}
                onChange={handleChange}
              />

              <Input
                label="Closing Time"
                id="closingTime"
                name="closingTime"
                type="time"
                value={formData.closingTime}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-neutral-700">Working Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const isSelected = formData.workingDays.includes(day);
                return (
                  <button
                    type="button"
                    key={day}
                    onClick={() => handleWorkingDayToggle(day)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-150 ${
                      isSelected
                        ? "bg-primary-50 text-primary-700 border-primary-200 shadow-2xs"
                        : "bg-neutral-50 text-neutral-500 border-neutral-200 hover:bg-neutral-100"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 5: Delivery Preferences */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">5. Delivery Preferences</h3>
              <p className="text-xs text-neutral-400">Configure delivery radius, charges, and minimum threshold.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Input
              label="Delivery Radius (km)"
              id="deliveryRadius"
              name="deliveryRadius"
              type="number"
              min="0"
              step="0.5"
              value={formData.deliveryRadius}
              onChange={handleChange}
            />

            <Input
              label="Minimum Order ($)"
              id="minimumOrder"
              name="minimumOrder"
              type="number"
              min="0"
              step="0.01"
              value={formData.minimumOrder}
              onChange={handleChange}
            />

            <Input
              label="Delivery Charge ($)"
              id="deliveryCharge"
              name="deliveryCharge"
              type="number"
              min="0"
              step="0.01"
              value={formData.deliveryCharge}
              onChange={handleChange}
            />

            <Input
              label="Free Delivery Above ($)"
              id="freeDeliveryAbove"
              name="freeDeliveryAbove"
              type="number"
              min="0"
              step="0.01"
              value={formData.freeDeliveryAbove}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Section 6: Branding Media */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">6. Branding Media</h3>
              <p className="text-xs text-neutral-400">Direct image URLs for your logo and store banner.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Logo Image URL"
              id="logo"
              name="logo"
              value={formData.logo}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/photo-..."
            />

            <Input
              label="Cover Banner URL"
              id="coverImage"
              name="coverImage"
              value={formData.coverImage}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/photo-..."
            />
          </div>
        </div>

        {/* Section 7: Social Links */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">7. Social Links</h3>
              <p className="text-xs text-neutral-400">Links to your store's social media presence.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Input
              label="Instagram URL"
              id="instagram"
              name="instagram"
              value={formData.instagram}
              onChange={handleChange}
              placeholder="https://instagram.com/yourstore"
            />

            <Input
              label="Facebook URL"
              id="facebook"
              name="facebook"
              value={formData.facebook}
              onChange={handleChange}
              placeholder="https://facebook.com/yourstore"
            />

            <Input
              label="YouTube URL"
              id="youtube"
              name="youtube"
              value={formData.youtube}
              onChange={handleChange}
              placeholder="https://youtube.com/@yourstore"
            />
          </div>
        </div>

        {/* Section 8: Store Status */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728M9.879 16.121a3 3 0 104.242 0" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">8. Store Status Controls</h3>
              <p className="text-xs text-neutral-400">Manage store visibility and vacation pause mode.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <label className="flex items-start gap-3 p-4 rounded-xl border border-neutral-200/80 bg-neutral-50/50 cursor-pointer hover:bg-neutral-50 transition-colors">
              <input
                type="checkbox"
                name="isOpen"
                checked={formData.isOpen}
                onChange={handleChange}
                className="w-5 h-5 rounded text-primary-600 focus:ring-primary-500 border-neutral-300 mt-0.5"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-neutral-800">Store Open for Orders</span>
                <span className="text-xs text-neutral-500">Uncheck to temporarily stop accepting new orders on marketplace.</span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 rounded-xl border border-neutral-200/80 bg-neutral-50/50 cursor-pointer hover:bg-neutral-50 transition-colors">
              <input
                type="checkbox"
                name="isVacationMode"
                checked={formData.isVacationMode}
                onChange={handleChange}
                className="w-5 h-5 rounded text-primary-600 focus:ring-primary-500 border-neutral-300 mt-0.5"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-neutral-800">Vacation Mode</span>
                <span className="text-xs text-neutral-500">Enable when taking an extended break to inform customers.</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Bottom Save Action */}
      <div className="flex justify-end pt-4">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={saving}
          className="flex items-center gap-2 shadow-md"
        >
          {saving ? (
            <>
              <svg className="w-5 h-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              Saving Store Profile...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Save Store Profile
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
