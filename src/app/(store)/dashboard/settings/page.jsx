"use client";

import React, { useState, useEffect } from "react";
import { useToast } from "@/context/ToastContext";

const SETTINGS_SECTIONS = [
  {
    key: "account",
    label: "Account",
    description: "Manage your store identity and contact information.",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    key: "security",
    label: "Security",
    description: "Update your password and manage account access.",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    key: "notifications",
    label: "Notifications",
    description: "Control how and when you receive alerts from Harvesta.",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 01-6 0v-1m6 0H9" />
      </svg>
    ),
  },
  {
    key: "danger",
    label: "Danger Zone",
    description: "Irreversible actions that affect your store account.",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
];

const NOTIFICATION_TOGGLES = [
  { key: "emailNotifications", label: "Email Notifications", description: "Receive general email announcements and order status emails" },
  { key: "orderNotifications", label: "Order Notifications", description: "Get real-time alerts when a customer places a new order" },
  { key: "stockAlerts", label: "Stock Alerts", description: "Alert when a product stock level falls below threshold" },
  { key: "promotionalUpdates", label: "Promotional Updates", description: "Harvesta platform features, tips, and promotional updates" },
  { key: "aiSuggestions", label: "AI Suggestions", description: "Receive automated insights and recommendations from Clovy AI" },
];

export default function StoreSettingsPage() {
  const toast = useToast();
  const [activeSection, setActiveSection] = useState("account");
  const [loading, setLoading] = useState(true);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [deletingStore, setDeletingStore] = useState(false);

  // Account State
  const [accountForm, setAccountForm] = useState({
    storeName: "",
    ownerName: "",
    email: "",
    phone: "",
    profilePicture: "",
  });

  // Security State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");

  // Notifications State
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    orderNotifications: true,
    stockAlerts: true,
    promotionalUpdates: false,
    aiSuggestions: true,
  });

  // Danger Zone State
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Fetch Existing Settings
  useEffect(() => {
    async function fetchSettings() {
      try {
        setLoading(true);
        const res = await fetch("/api/settings");
        const data = await res.json();

        if (res.ok) {
          if (data.account) {
            setAccountForm({
              storeName: data.account.storeName || "",
              ownerName: data.account.ownerName || "",
              email: data.account.email || "",
              phone: data.account.phone || "",
              profilePicture: data.account.profilePicture || "",
            });
          }
          if (data.notifications) {
            setNotifications((prev) => ({
              ...prev,
              ...data.notifications,
            }));
          }
        } else {
          toast.error(data.error || "Failed to load settings");
        }
      } catch (err) {
        console.error("Error loading settings:", err);
        toast.error("Failed to load settings from server");
      } finally {
        setLoading(false);
      }
    }

    fetchSettings();
  }, []);

  // Account Save Handler
  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    try {
      setSavingAccount(true);
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ account: accountForm }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Account settings updated successfully");
        if (data.account) {
          setAccountForm((prev) => ({
            ...prev,
            ...data.account,
          }));
        }
      } else {
        toast.error(data.message || data.error || "Failed to update account settings");
      }
    } catch (err) {
      console.error("Account update error:", err);
      toast.error("An error occurred while updating account settings");
    } finally {
      setSavingAccount(false);
    }
  };

  // Password Update Handler
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }

    try {
      setSavingPassword(true);
      const res = await fetch("/api/settings/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwordForm),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Password updated successfully");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        setPasswordError(data.error || "Failed to update password");
        toast.error(data.error || "Failed to update password");
      }
    } catch (err) {
      console.error("Password update error:", err);
      toast.error("An error occurred while updating password");
    } finally {
      setSavingPassword(false);
    }
  };

  // Notifications Toggle & Save Handler
  const handleNotificationToggle = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNotificationsSave = async () => {
    try {
      setSavingNotifications(true);
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notifications }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Notification preferences saved");
      } else {
        toast.error(data.error || "Failed to save notification preferences");
      }
    } catch (err) {
      console.error("Notifications save error:", err);
      toast.error("An error occurred while saving notification preferences");
    } finally {
      setSavingNotifications(false);
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        toast.success("Logged out successfully");
        window.location.href = "/login";
      } else {
        toast.error("Logout failed");
      }
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("Logout failed");
    }
  };

  // Delete Store Handler
  const handleDeleteStore = async () => {
    if (deleteConfirmText !== "DELETE") return;

    try {
      setDeletingStore(true);
      const res = await fetch("/api/store", { method: "DELETE" });
      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Store deleted successfully");
        window.location.href = "/login";
      } else {
        toast.error(data.error || "Failed to delete store");
      }
    } catch (err) {
      console.error("Delete store error:", err);
      toast.error("An error occurred while deleting the store");
    } finally {
      setDeletingStore(false);
    }
  };

  const current = SETTINGS_SECTIONS.find((s) => s.key === activeSection) || SETTINGS_SECTIONS[0];

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Settings</h2>
        <p className="text-sm text-neutral-500">
          Manage your store account preferences, security, and notification settings.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar Nav */}
        <nav className="w-full lg:w-56 bg-white rounded-2xl border border-neutral-100 shadow-xs p-2 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible shrink-0">
          {SETTINGS_SECTIONS.map((section) => {
            const isActive = activeSection === section.key;
            const isDanger = section.key === "danger";
            return (
              <button
                key={section.key}
                onClick={() => setActiveSection(section.key)}
                className={`flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 whitespace-nowrap text-left focus:outline-none ${
                  isActive
                    ? isDanger
                      ? "bg-rose-50 text-rose-700 border border-rose-100"
                      : "bg-primary-50 text-primary-700 border border-primary-100"
                    : isDanger
                    ? "text-rose-500 hover:bg-rose-50/60 hover:text-rose-600"
                    : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                }`}
              >
                <span
                  className={`shrink-0 ${
                    isActive
                      ? isDanger
                        ? "text-rose-500"
                        : "text-primary-600"
                      : isDanger
                      ? "text-rose-400"
                      : "text-neutral-400"
                  }`}
                >
                  {section.icon}
                </span>
                <span className="truncate">{section.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Section Content Panel */}
        <div className="flex-1 min-w-0 bg-white rounded-2xl border border-neutral-100 shadow-xs overflow-hidden">
          {/* Section Header */}
          <div
            className={`px-6 py-5 border-b ${
              current.key === "danger"
                ? "border-rose-100 bg-rose-50/40"
                : "border-neutral-50 bg-neutral-50/50"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  current.key === "danger"
                    ? "bg-rose-100 text-rose-600"
                    : "bg-primary-50 text-primary-600"
                }`}
              >
                {current.icon}
              </div>
              <div>
                <h3
                  className={`text-base font-extrabold tracking-tight ${
                    current.key === "danger" ? "text-rose-700" : "text-neutral-800"
                  }`}
                >
                  {current.label}
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">{current.description}</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12 text-neutral-400 gap-3">
                <svg className="w-5 h-5 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
                <span className="text-sm font-medium">Loading settings...</span>
              </div>
            ) : (
              <>
                {/* ACCOUNT PANEL */}
                {activeSection === "account" && (
                  <form onSubmit={handleAccountSubmit} className="flex flex-col gap-5 max-w-lg">
                    {/* Profile Picture Preview / Input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                        Profile Picture (Image URL)
                      </label>
                      <div className="flex items-center gap-3">
                        {accountForm.profilePicture ? (
                          <img
                            src={accountForm.profilePicture}
                            alt="Profile"
                            className="w-12 h-12 rounded-full object-cover border border-neutral-200 shadow-xs"
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-400 text-sm font-semibold">
                            {accountForm.storeName ? accountForm.storeName.charAt(0).toUpperCase() : "S"}
                          </div>
                        )}
                        <input
                          type="url"
                          placeholder="https://example.com/image.png"
                          value={accountForm.profilePicture}
                          onChange={(e) => setAccountForm({ ...accountForm, profilePicture: e.target.value })}
                          className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-800 placeholder:text-neutral-300 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                        Store Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Your store display name"
                        value={accountForm.storeName}
                        onChange={(e) => setAccountForm({ ...accountForm, storeName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-800 placeholder:text-neutral-300 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                        Owner Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Full name of the store owner"
                        value={accountForm.ownerName}
                        onChange={(e) => setAccountForm({ ...accountForm, ownerName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-800 placeholder:text-neutral-300 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                          Email Address
                        </label>
                        <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded">
                          Read-Only
                        </span>
                      </div>
                      <input
                        type="email"
                        disabled
                        readOnly
                        value={accountForm.email}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-500 text-sm cursor-not-allowed focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        placeholder="+91 XXXXX XXXXX"
                        value={accountForm.phone}
                        onChange={(e) => setAccountForm({ ...accountForm, phone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-800 placeholder:text-neutral-300 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                      />
                    </div>

                    <div className="pt-3 border-t border-neutral-100">
                      <button
                        type="submit"
                        disabled={savingAccount}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl text-white bg-primary-600 hover:bg-primary-700 active:bg-primary-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                      >
                        {savingAccount ? (
                          <>
                            <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                            </svg>
                            <span>Saving Changes...</span>
                          </>
                        ) : (
                          <span>Save Changes</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {/* SECURITY PANEL */}
                {activeSection === "security" && (
                  <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-5 max-w-lg">
                    {passwordError && (
                      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                        {passwordError}
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Enter your current password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-800 placeholder:text-neutral-300 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Choose a strong new password (min. 8 characters)"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-800 placeholder:text-neutral-300 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Re-enter your new password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-800 placeholder:text-neutral-300 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                      />
                    </div>

                    <div className="pt-3 border-t border-neutral-100">
                      <button
                        type="submit"
                        disabled={savingPassword}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl text-white bg-primary-600 hover:bg-primary-700 active:bg-primary-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                      >
                        {savingPassword ? (
                          <>
                            <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                            </svg>
                            <span>Updating Password...</span>
                          </>
                        ) : (
                          <span>Update Password</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {/* NOTIFICATIONS PANEL */}
                {activeSection === "notifications" && (
                  <div className="flex flex-col divide-y divide-neutral-50 max-w-2xl">
                    {NOTIFICATION_TOGGLES.map((toggle) => {
                      const isOn = !!notifications[toggle.key];
                      return (
                        <div
                          key={toggle.key}
                          className="flex items-center justify-between gap-4 py-4"
                        >
                          <div>
                            <p className="text-sm font-semibold text-neutral-800">{toggle.label}</p>
                            <p className="text-xs text-neutral-400 mt-0.5">{toggle.description}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleNotificationToggle(toggle.key)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none shrink-0 ${
                              isOn ? "bg-primary-600" : "bg-neutral-200"
                            }`}
                            aria-pressed={isOn}
                            aria-label={toggle.label}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                isOn ? "translate-x-6" : "translate-x-1"
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}

                    <div className="pt-5 border-t border-neutral-100 flex items-center justify-between">
                      <p className="text-xs text-neutral-400">
                        Preferences are synced across device logins.
                      </p>
                      <button
                        type="button"
                        onClick={handleNotificationsSave}
                        disabled={savingNotifications}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl text-white bg-primary-600 hover:bg-primary-700 active:bg-primary-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                      >
                        {savingNotifications ? (
                          <>
                            <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                            </svg>
                            <span>Saving Preferences...</span>
                          </>
                        ) : (
                          <span>Save Notification Preferences</span>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* DANGER ZONE PANEL */}
                {activeSection === "danger" && (
                  <div className="flex flex-col gap-6 max-w-2xl">
                    {/* Logout Option */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4.5 rounded-xl border border-neutral-200 bg-neutral-50/60">
                      <div>
                        <p className="text-sm font-bold text-neutral-800">
                          Account Logout
                        </p>
                        <p className="text-xs text-neutral-500 mt-0.5 max-w-md leading-relaxed">
                          Sign out of your Harvesta store account session on this browser.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl border border-neutral-300 text-neutral-700 bg-white hover:bg-neutral-100 hover:text-neutral-900 transition-all shrink-0 shadow-xs"
                      >
                        Logout
                      </button>
                    </div>

                    {/* Delete Store Option */}
                    <div className="flex flex-col gap-4 p-5 rounded-xl border border-rose-200 bg-rose-50/60">
                      <div>
                        <p className="text-sm font-bold text-rose-700">
                          Delete Store
                        </p>
                        <p className="text-xs text-neutral-600 mt-1 max-w-md leading-relaxed">
                          Permanently deletes your store, all products, categories, and associated data. This action cannot be undone.
                        </p>
                      </div>

                      <div className="flex flex-col gap-3 pt-2 border-t border-rose-200/60">
                        <label className="text-xs font-semibold text-rose-800">
                          Type <span className="font-mono font-bold bg-rose-200/80 px-1.5 py-0.5 rounded text-rose-900">DELETE</span> to confirm:
                        </label>
                        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                          <input
                            type="text"
                            placeholder="Type DELETE"
                            value={deleteConfirmText}
                            onChange={(e) => setDeleteConfirmText(e.target.value)}
                            className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-rose-300 bg-white text-rose-900 placeholder:text-rose-300 text-sm focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200 font-mono"
                          />
                          <button
                            type="button"
                            disabled={deleteConfirmText !== "DELETE" || deletingStore}
                            onClick={handleDeleteStore}
                            className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border transition-all shrink-0 ${
                              deleteConfirmText === "DELETE" && !deletingStore
                                ? "border-rose-600 text-white bg-rose-600 hover:bg-rose-700 cursor-pointer shadow-xs"
                                : "border-rose-200 text-rose-300 bg-rose-100/50 cursor-not-allowed opacity-70"
                            }`}
                          >
                            {deletingStore ? (
                              <>
                                <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                </svg>
                                <span>Deleting Store...</span>
                              </>
                            ) : (
                              <span>Delete Store</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
