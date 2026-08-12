"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useToast } from "@/context/ToastContext";

export default function CustomerProfilePage() {
  const router = useRouter();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState("account");
  const [loading, setLoading] = useState(true);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // User & Stats state
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    memberSince: "-",
    totalOrders: 0,
    wishlistCount: 0,
    customerRole: "Customer",
  });

  // Account Details form state
  const [accountForm, setAccountForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    avatar: "",
  });

  // Shipping Addresses state
  const [addresses, setAddresses] = useState([]);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
  });

  // Password Security form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Delete Account Confirmation Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Delete Address Confirmation Modal State
  const [deletingAddressId, setDeletingAddressId] = useState(null);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/user/profile");

      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        toast.error("Failed to load user profile");
        return;
      }

      const data = await res.json();
      setUser(data.user);
      setStats(data.stats || {});
      setAddresses(data.profile?.addresses || []);

      setAccountForm({
        fullName: data.user.ownerName || "",
        email: data.user.email || "",
        phone: data.profile?.phone || "",
        avatar: data.profile?.avatar || data.user.avatar || "",
      });
    } catch (err) {
      console.error("Fetch profile error:", err);
      toast.error("An error occurred while loading your profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [router]);

  // Account Form change
  const handleAccountChange = (e) => {
    const { name, value } = e.target;
    setAccountForm((prev) => ({ ...prev, [name]: value }));
  };

  // Profile Photo file upload simulator / URL
  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAccountForm((prev) => ({ ...prev, avatar: reader.result }));
      toast.success("Profile photo preview updated");
    };
    reader.readAsDataURL(file);
  };

  // Save Account Details
  const handleSaveAccount = async (e) => {
    e.preventDefault();
    if (!accountForm.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    try {
      setSavingAccount(true);
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerName: accountForm.fullName,
          phone: accountForm.phone,
          avatar: accountForm.avatar,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Account details saved successfully");
        if (data.user) {
          setUser((prev) => ({ ...prev, ...data.user }));
        }
      } else {
        toast.error(data.error || "Failed to save account details");
      }
    } catch (err) {
      console.error("Save account error:", err);
      toast.error("Failed to save changes");
    } finally {
      setSavingAccount(false);
    }
  };

  // Address Modal Openers
  const handleOpenAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm({
      fullName: accountForm.fullName || "",
      phone: accountForm.phone || "",
      addressLine: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
      isDefault: addresses.length === 0,
    });
    setAddressModalOpen(true);
  };

  const handleOpenEditAddress = (addr) => {
    setEditingAddressId(addr._id);
    setAddressForm({
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      addressLine: addr.addressLine || "",
      area: addr.area || "",
      city: addr.city || "",
      state: addr.state || "",
      pincode: addr.pincode || "",
      isDefault: Boolean(addr.isDefault),
    });
    setAddressModalOpen(true);
  };

  // Save Shipping Address (Add or Edit)
  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (
      !addressForm.fullName.trim() ||
      !addressForm.phone.trim() ||
      !addressForm.addressLine.trim() ||
      !addressForm.city.trim() ||
      !addressForm.pincode.trim()
    ) {
      toast.error("Please fill in all required address fields");
      return;
    }

    let updatedList = [...addresses];

    if (editingAddressId) {
      // Edit existing
      updatedList = updatedList.map((addr) => {
        if (addr._id === editingAddressId) {
          return { ...addr, ...addressForm };
        }
        return addr.isDefault && addressForm.isDefault ? { ...addr, isDefault: false } : addr;
      });
    } else {
      // Add new
      const newAddr = {
        _id: Date.now().toString(),
        ...addressForm,
      };
      if (addressForm.isDefault) {
        updatedList = updatedList.map((a) => ({ ...a, isDefault: false }));
      }
      updatedList.push(newAddr);
    }

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addresses: updatedList }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(editingAddressId ? "Address updated successfully" : "New address added successfully");
        setAddresses(data.profile?.addresses || updatedList);
        setAddressModalOpen(false);
      } else {
        toast.error(data.error || "Failed to save address");
      }
    } catch (err) {
      console.error("Save address error:", err);
      toast.error("An error occurred while saving address");
    }
  };

  // Mark Address as Default
  const handleSetDefaultAddress = async (addressId) => {
    const updatedList = addresses.map((addr) => ({
      ...addr,
      isDefault: addr._id === addressId,
    }));

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addresses: updatedList }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Default shipping address updated");
        setAddresses(data.profile?.addresses || updatedList);
      } else {
        toast.error(data.error || "Failed to set default address");
      }
    } catch (err) {
      console.error("Set default address error:", err);
      toast.error("Failed to update default address");
    }
  };

  // Delete Address
  const handleDeleteAddress = async (addressId) => {
    const updatedList = addresses.filter((addr) => addr._id !== addressId);
    if (updatedList.length > 0 && !updatedList.some((a) => a.isDefault)) {
      updatedList[0].isDefault = true;
    }

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addresses: updatedList }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Address deleted successfully");
        setAddresses(data.profile?.addresses || updatedList);
        setDeletingAddressId(null);
      } else {
        toast.error(data.error || "Failed to delete address");
      }
    } catch (err) {
      console.error("Delete address error:", err);
      toast.error("Failed to delete address");
    }
  };

  // Save Security Password
  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error("Please fill in all password fields");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long");
      return;
    }

    try {
      setSavingPassword(true);
      const res = await fetch("/api/user/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwordForm),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Password changed successfully");
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        toast.error(data.error || "Failed to update password");
      }
    } catch (err) {
      console.error("Password update error:", err);
      toast.error("An error occurred while updating password");
    } finally {
      setSavingPassword(false);
    }
  };

  // Danger Zone: Delete Account
  const handleConfirmDeleteAccount = async () => {
    try {
      setDeletingAccount(true);
      const res = await fetch("/api/user/profile", {
        method: "DELETE",
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Account deleted successfully");
        router.push("/");
        router.refresh();
      } else {
        toast.error(data.error || "Failed to delete account");
      }
    } catch (err) {
      console.error("Delete account error:", err);
      toast.error("An error occurred while deleting your account");
    } finally {
      setDeletingAccount(false);
      setDeleteModalOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 px-4 max-w-5xl mx-auto w-full flex flex-col items-center justify-center gap-3 text-neutral-400">
        <svg className="w-8 h-8 animate-spin text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <p className="text-sm font-medium">Loading your profile details...</p>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 max-w-5xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-8">
      {/* Profile Header */}
      <div className="border-b border-neutral-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Customer Profile</h1>
          <p className="text-neutral-500 text-sm mt-1">
            Manage your account credentials, shipping addresses, and security settings.
          </p>
        </div>
      </div>

      {/* Read-Only Account Stats Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col gap-1 border-neutral-100 bg-neutral-50/50">
          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Member Since</span>
          <span className="text-base font-extrabold text-neutral-900">{stats.memberSince || "Aug 2026"}</span>
        </Card>
        <Card className="p-4 flex flex-col gap-1 border-neutral-100 bg-neutral-50/50">
          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Total Orders</span>
          <span className="text-base font-extrabold text-neutral-900">{stats.totalOrders} Orders</span>
        </Card>
        <Card className="p-4 flex flex-col gap-1 border-neutral-100 bg-neutral-50/50">
          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Wishlist Items</span>
          <span className="text-base font-extrabold text-neutral-900">{stats.wishlistCount} Saved</span>
        </Card>
        <Card className="p-4 flex flex-col gap-1 border-neutral-100 bg-neutral-50/50">
          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Account Role</span>
          <span className="text-base font-extrabold text-emerald-700">{stats.customerRole || "Customer"}</span>
        </Card>
      </div>

      {/* Main Profile Grid: Tabs & Content */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        {/* Navigation Tabs Sidebar */}
        <div className="flex flex-col gap-1.5 bg-white p-2 rounded-2xl border border-neutral-100 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab("account")}
            className={`text-left px-4 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-2.5 ${
              activeTab === "account"
                ? "bg-primary-50 text-primary-700 shadow-2xs border border-primary-100"
                : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Account Details
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("shipping")}
            className={`text-left px-4 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-2.5 ${
              activeTab === "shipping"
                ? "bg-primary-50 text-primary-700 shadow-2xs border border-primary-100"
                : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Shipping Addresses
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={`text-left px-4 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-2.5 ${
              activeTab === "security"
                ? "bg-primary-50 text-primary-700 shadow-2xs border border-primary-100"
                : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Security & Password
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("danger")}
            className={`text-left px-4 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-2.5 ${
              activeTab === "danger"
                ? "bg-rose-50 text-rose-700 shadow-2xs border border-rose-100"
                : "text-neutral-600 hover:bg-rose-50/50 hover:text-rose-700"
            }`}
          >
            <svg className="w-4 h-4 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Danger Zone
          </button>
        </div>

        {/* Tab Content Cards */}
        <div className="md:col-span-3">

          {/* TAB 1: Account Details */}
          {activeTab === "account" && (
            <form onSubmit={handleSaveAccount}>
              <Card className="flex flex-col gap-6 p-6 shadow-sm border-neutral-100">
                <h3 className="text-lg font-extrabold text-neutral-900 tracking-tight border-b border-neutral-100 pb-3">
                  Account Details
                </h3>

                {/* Profile Photo Section */}
                <div className="flex items-center gap-5 pb-2">
                  <div className="relative w-20 h-20 rounded-2xl bg-neutral-100 border-2 border-neutral-200/80 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                    {accountForm.avatar ? (
                      <img src={accountForm.avatar} alt="Profile Photo" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-black text-neutral-400">
                        {accountForm.fullName?.charAt(0).toUpperCase() || "U"}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold rounded-xl transition-all shadow-2xs">
                      <svg className="w-4 h-4 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                      Upload New Photo
                      <input type="file" accept="image/*" onChange={handleAvatarFileChange} className="hidden" />
                    </label>
                    <span className="text-[11px] text-neutral-400">JPG, PNG, or GIF. Max size 2MB.</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    name="fullName"
                    value={accountForm.fullName}
                    onChange={handleAccountChange}
                    placeholder="Your Full Name"
                    required
                  />
                  <Input
                    label="Email Address (Read Only)"
                    name="email"
                    type="email"
                    value={accountForm.email}
                    disabled
                  />
                  <Input
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={accountForm.phone}
                    onChange={handleAccountChange}
                    placeholder="+91 98765 43210"
                  />
                  <Input
                    label="Account Role"
                    value={stats.customerRole}
                    disabled
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-neutral-100 pt-4 mt-2">
                  <Button type="submit" variant="primary" disabled={savingAccount}>
                    {savingAccount ? "Saving Changes..." : "Save Changes"}
                  </Button>
                </div>
              </Card>
            </form>
          )}

          {/* TAB 2: Shipping Addresses */}
          {activeTab === "shipping" && (
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-neutral-900 tracking-tight">Shipping Addresses</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">Manage multiple saved addresses for faster checkout.</p>
                </div>

                <Button variant="primary" size="sm" onClick={handleOpenAddAddress}>
                  + Add New Address
                </Button>
              </div>

              {addresses.length === 0 ? (
                <Card className="text-center py-12 flex flex-col items-center gap-3 border-neutral-100">
                  <div className="w-12 h-12 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                  </div>
                  <h4 className="text-base font-bold text-neutral-800">No saved addresses yet</h4>
                  <p className="text-xs text-neutral-400 max-w-xs">Add your delivery address to enjoy seamless checkout.</p>
                  <Button variant="outline" size="sm" onClick={handleOpenAddAddress}>
                    Add Address Now
                  </Button>
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {addresses.map((addr) => (
                    <Card
                      key={addr._id}
                      className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-neutral-100 transition-all ${
                        addr.isDefault ? "ring-2 ring-emerald-500/80 bg-emerald-50/20" : ""
                      }`}
                    >
                      <div className="flex flex-col gap-1 text-xs text-neutral-700">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-neutral-900 text-sm">{addr.fullName}</span>
                          {addr.isDefault && (
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                              Default Address
                            </span>
                          )}
                        </div>
                        <span className="font-medium text-neutral-600">{addr.addressLine} {addr.area ? `, ${addr.area}` : ""}</span>
                        <span className="font-medium text-neutral-600">{addr.city}, {addr.state} - {addr.pincode}</span>
                        <span className="text-neutral-400 font-semibold mt-0.5">Phone: {addr.phone}</span>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddress(addr._id)}
                            className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-bold text-neutral-600 hover:bg-neutral-100 transition-colors cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleOpenEditAddress(addr)}
                          className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-bold text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingAddressId(addr._id)}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Security Settings */}
          {activeTab === "security" && (
            <form onSubmit={handleSavePassword}>
              <Card className="flex flex-col gap-6 p-6 shadow-sm border-neutral-100">
                <div className="border-b border-neutral-100 pb-3">
                  <h3 className="text-lg font-extrabold text-neutral-900 tracking-tight">Security Settings</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">Update your password to keep your account secure.</p>
                </div>

                <div className="flex flex-col gap-4 max-w-md">
                  <Input
                    label="Current Password *"
                    type="password"
                    name="currentPassword"
                    placeholder="••••••••"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    required
                  />
                  <Input
                    label="New Password *"
                    type="password"
                    name="newPassword"
                    placeholder="••••••••"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    required
                  />
                  <Input
                    label="Confirm New Password *"
                    type="password"
                    name="confirmPassword"
                    placeholder="••••••••"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-neutral-100 pt-4 mt-2">
                  <Button type="submit" variant="primary" disabled={savingPassword}>
                    {savingPassword ? "Updating Password..." : "Update Password"}
                  </Button>
                </div>
              </Card>
            </form>
          )}

          {/* TAB 4: Danger Zone */}
          {activeTab === "danger" && (
            <Card className="flex flex-col gap-6 p-6 border-rose-200 bg-rose-50/20">
              <div className="border-b border-rose-100 pb-3">
                <h3 className="text-lg font-extrabold text-rose-900 tracking-tight">Danger Zone</h3>
                <p className="text-xs text-rose-600 mt-0.5">Irreversible actions regarding your customer account.</p>
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="text-sm font-bold text-neutral-900">Delete Account</h4>
                <p className="text-xs text-neutral-500 leading-relaxed max-w-xl">
                  Once you delete your account, your profile, order history, saved addresses, and wishlist items will be permanently erased. This action cannot be undone.
                </p>
              </div>

              <div className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDeleteModalOpen(true)}
                  className="text-xs font-bold text-rose-600 border-rose-200 hover:bg-rose-50"
                >
                  Delete My Account
                </Button>
              </div>
            </Card>
          )}

        </div>
      </div>

      {/* ADD / EDIT ADDRESS MODAL */}
      {addressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <form onSubmit={handleSaveAddress} className="bg-white rounded-2xl max-w-lg w-full p-6 flex flex-col gap-5 shadow-2xl border border-neutral-100">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="text-lg font-extrabold text-neutral-900">
                {editingAddressId ? "Edit Shipping Address" : "Add New Shipping Address"}
              </h3>
              <button
                type="button"
                onClick={() => setAddressModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Recipient Name *"
                  value={addressForm.fullName}
                  onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                  placeholder="Full Name"
                  required
                />
                <Input
                  label="Phone Number *"
                  type="tel"
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  required
                />
              </div>

              <Input
                label="Street Address / House No. *"
                value={addressForm.addressLine}
                onChange={(e) => setAddressForm({ ...addressForm, addressLine: e.target.value })}
                placeholder="123 Farm View Road"
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Area / Landmark"
                  value={addressForm.area}
                  onChange={(e) => setAddressForm({ ...addressForm, area: e.target.value })}
                  placeholder="Green Colony"
                />
                <Input
                  label="City *"
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  placeholder="Bengaluru"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="State *"
                  value={addressForm.state}
                  onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                  placeholder="Karnataka"
                  required
                />
                <Input
                  label="Pincode *"
                  value={addressForm.pincode}
                  onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                  placeholder="560001"
                  required
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-neutral-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                Set as default shipping address
              </label>
            </div>

            <div className="flex justify-end gap-3 border-t border-neutral-100 pt-4 mt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setAddressModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Address
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE ADDRESS CONFIRMATION MODAL */}
      {deletingAddressId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 flex flex-col gap-4 shadow-2xl border border-neutral-100 text-center">
            <h3 className="text-lg font-extrabold text-neutral-900">Delete Address?</h3>
            <p className="text-xs text-neutral-500">Are you sure you want to remove this address? This action cannot be undone.</p>
            <div className="flex items-center justify-center gap-3 border-t border-neutral-100 pt-3">
              <Button variant="outline" size="sm" onClick={() => setDeletingAddressId(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" className="bg-rose-600 hover:bg-rose-700" onClick={() => handleDeleteAddress(deletingAddressId)}>
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE ACCOUNT CONFIRMATION MODAL */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 flex flex-col gap-5 shadow-2xl border border-neutral-100">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-xl shrink-0">
                ⚠️
              </div>
              <h3 className="text-lg font-extrabold text-neutral-900">Confirm Account Deletion</h3>
            </div>

            <p className="text-xs text-neutral-600 leading-relaxed">
              This will permanently delete your customer account, addresses, wishlist, and profile information. Are you sure you wish to proceed?
            </p>

            <div className="flex justify-end gap-3 border-t border-neutral-100 pt-4">
              <Button variant="outline" size="sm" onClick={() => setDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={deletingAccount}
                onClick={handleConfirmDeleteAccount}
                className="bg-rose-600 hover:bg-rose-700"
              >
                {deletingAccount ? "Deleting..." : "Permanently Delete Account"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
