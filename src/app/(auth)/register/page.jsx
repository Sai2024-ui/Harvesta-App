"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    ownerName: "",
    email: "",
    password: "",
    confirmPassword: "",
    storeName: "",
    addressLine: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role,
          ownerName: formData.ownerName,
          email: formData.email,
          password: formData.password,
          storeName: formData.storeName,
          addressLine: formData.addressLine,
          area: formData.area,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Something went wrong");
      }

      if (role === "store") {
        router.push("/dashboard");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-8 shadow-md">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Register</h1>
        <p className="text-sm text-neutral-500">Create an account to begin buying or selling on Harvesta.</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium border border-red-200">
          {error}
        </div>
      )}

      <div className="flex gap-4 mb-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="role"
            value="user"
            checked={role === "user"}
            onChange={(e) => setRole(e.target.value)}
            className="text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm font-semibold">Customer</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="role"
            value="store"
            checked={role === "store"}
            onChange={(e) => setRole(e.target.value)}
            className="text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm font-semibold">Store Partner</span>
        </label>
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Input
          label={role === "store" ? "Owner Name" : "Full Name"}
          id="ownerName"
          name="ownerName"
          value={formData.ownerName}
          onChange={handleChange}
          placeholder="John Doe"
          required
        />
        
        {role === "store" && (
          <Input
            label="Store Name"
            id="storeName"
            name="storeName"
            value={formData.storeName}
            onChange={handleChange}
            placeholder="Fresh Farms"
            required
          />
        )}

        <Input
          label={role === "store" ? "Store Email Address" : "Email Address"}
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="your.name@example.com"
          required
        />
        <Input
          label="Password"
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          value={formData.password}
          onChange={handleChange}
          placeholder="••••••••"
          required
        />
        <Input
          label="Confirm Password"
          id="confirmPassword"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="••••••••"
          required
        />

        <label className="flex items-center gap-2 cursor-pointer text-sm text-neutral-600 select-none">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
            className="rounded text-primary-600 focus:ring-primary-500 border-neutral-300 w-4 h-4"
          />
          <span>Show Password</span>
        </label>

        <div className="border-t border-neutral-200 pt-4 mt-2 flex flex-col gap-4">
          <h3 className="text-sm font-bold text-neutral-800">Address Details</h3>
          <Input
            label="Address Line"
            id="addressLine"
            name="addressLine"
            value={formData.addressLine}
            onChange={handleChange}
            placeholder="123 Main St"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Area"
              id="area"
              name="area"
              value={formData.area}
              onChange={handleChange}
              placeholder="Downtown"
              required
            />
            <Input
              label="City"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="New York"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="State"
              id="state"
              name="state"
              value={formData.state}
              onChange={handleChange}
              placeholder="NY"
              required
            />
            <Input
              label="Pincode"
              id="pincode"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              placeholder="10001"
              required
            />
          </div>
        </div>

        <label className="flex items-start gap-2 cursor-pointer text-xs text-neutral-500 select-none mt-2">
          <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500 border-neutral-300 w-4 h-4 mt-0.5" required />
          <span>
            I agree to the{" "}
            <Link href="/terms" className="font-semibold text-primary-600 hover:text-primary-700">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-semibold text-primary-600 hover:text-primary-700">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        <Button type="submit" variant="primary" className="w-full mt-2" disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-neutral-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary-600 hover:text-primary-700">
          Login
        </Link>
      </div>
    </Card>
  );
}
