"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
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
        <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Login</h1>
        <p className="text-sm text-neutral-500">Sign in to manage your orders or shop fresh products.</p>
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
          label="Email Address"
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
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="••••••••"
          required
        />

        <div className="flex items-center justify-between text-sm mt-1">
          <label className="flex items-center gap-2 cursor-pointer text-neutral-600 font-medium select-none">
            <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500 border-neutral-300 w-4 h-4" />
            Remember me
          </label>
          <a href="#" className="font-semibold text-primary-600 hover:text-primary-700">
            Forgot Password?
          </a>
        </div>

        <Button type="submit" variant="primary" className="w-full mt-2" disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-neutral-500">
        Don't have an account?{" "}
        <Link href="/register" className="font-semibold text-primary-600 hover:text-primary-700">
          Register
        </Link>
      </div>
    </Card>
  );
}
