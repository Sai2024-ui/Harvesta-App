"use client";

import React, { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { PRODUCT_CATEGORIES } from "@/constants/categories";

function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function ProductModal({
  isOpen,
  onClose,
  product = null, // null for create, product object for edit
  onSuccess,
}) {
  if (!isOpen) return null;

  return (
    <ProductModalContent
      key={product?._id || "new-product"}
      onClose={onClose}
      product={product}
      onSuccess={onSuccess}
    />
  );
}

function ProductModalContent({
  onClose,
  product,
  onSuccess,
}) {
  const isEditMode = Boolean(product && product._id);

  const initialCategory = typeof product?.category === "string"
    ? product.category
    : product?.category?.name || "";

  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [category, setCategory] = useState(initialCategory);
  const [price, setPrice] = useState(
    product?.price !== undefined ? String(product.price) : ""
  );
  const [stockQuantity, setStockQuantity] = useState(
    product?.stockQuantity !== undefined ? String(product.stockQuantity) : "10"
  );
  const [unit, setUnit] = useState(product?.unit || "kg");
  const [image, setImage] = useState(product?.image || "");
  const [isAvailable, setIsAvailable] = useState(
    product?.isAvailable !== undefined ? product.isAvailable : true
  );

  // Field Errors
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Product name is required.";
    }

    if (!category) {
      newErrors.category = "Please select a category.";
    }

    const numPrice = Number(price);
    if (!price || isNaN(numPrice) || numPrice <= 0) {
      newErrors.price = "Price must be greater than zero.";
    }

    const numStock = Number(stockQuantity);
    if (stockQuantity === "" || isNaN(numStock) || numStock < 0) {
      newErrors.stockQuantity = "Stock quantity cannot be negative.";
    }

    if (image.trim() && !isValidUrl(image.trim())) {
      newErrors.image = "Please enter a valid URL (e.g. https://example.com/image.jpg)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const url = isEditMode ? `/api/products/${product._id}` : "/api/products";
      const method = isEditMode ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          category,
          price: Number(price),
          stockQuantity: Number(stockQuantity),
          unit,
          image: image.trim(),
          isAvailable,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save product");
      }

      onSuccess(
        isEditMode
          ? "Product updated successfully."
          : "Product created successfully."
      );
      onClose();
    } catch (err) {
      setServerError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-neutral-100 transform transition-all animate-in fade-in zoom-in-95 duration-200 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-neutral-50/50">
          <div>
            <h3 className="text-xl font-bold text-neutral-900">
              {isEditMode ? "Edit Product" : "Add Product"}
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              {isEditMode
                ? "Update product pricing, stock availability and details."
                : "List a new agricultural product or crop in your store."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors disabled:opacity-50"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
          {serverError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium flex items-start gap-2.5">
              <svg className="w-5 h-5 text-red-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{serverError}</span>
            </div>
          )}

          {/* Product Name */}
          <Input
            id="product-name"
            label="Product Name"
            placeholder="e.g. Organic Tomatoes, Premium Wheat"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
            }}
            error={errors.name}
            required
            disabled={isSubmitting}
            autoFocus
          />

          {/* Category Selection Dropdown */}
          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="product-category" className="text-sm font-semibold text-neutral-700">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              id="product-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category) setErrors((prev) => ({ ...prev, category: "" }));
              }}
              disabled={isSubmitting}
              className={`w-full px-4 py-2.5 rounded-xl border bg-white text-neutral-900 focus:outline-none focus:ring-2 transition-all duration-200 ${
                errors.category
                  ? "border-red-300 focus:ring-red-200 focus:border-red-500"
                  : "border-neutral-200 focus:ring-primary-200 focus:border-primary-500"
              }`}
            >
              <option value="">Select a Category</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <span className="text-xs text-red-600 font-medium">{errors.category}</span>
            )}
          </div>

          {/* Price, Stock & Unit Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Price */}
            <Input
              id="product-price"
              label="Price (₹)"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                if (errors.price) setErrors((prev) => ({ ...prev, price: "" }));
              }}
              error={errors.price}
              required
              disabled={isSubmitting}
            />

            {/* Stock Quantity */}
            <Input
              id="product-stock"
              label="Stock Quantity"
              type="number"
              min="0"
              placeholder="0"
              value={stockQuantity}
              onChange={(e) => {
                setStockQuantity(e.target.value);
                if (errors.stockQuantity) setErrors((prev) => ({ ...prev, stockQuantity: "" }));
              }}
              error={errors.stockQuantity}
              required
              disabled={isSubmitting}
            />

            {/* Unit */}
            <div className="flex flex-col gap-1.5 w-full">
              <label htmlFor="product-unit" className="text-sm font-semibold text-neutral-700">
                Unit <span className="text-red-500">*</span>
              </label>
              <select
                id="product-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 transition-all duration-200"
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="g">g (Gram)</option>
                <option value="quintal">quintal</option>
                <option value="ton">ton</option>
                <option value="bunch">bunch</option>
                <option value="box">box</option>
                <option value="piece">piece</option>
                <option value="liter">liter</option>
              </select>
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-neutral-200/80 bg-neutral-50/50">
            <div>
              <label htmlFor="is-available" className="text-sm font-semibold text-neutral-800 cursor-pointer">
                Available for Sale
              </label>
              <p className="text-xs text-neutral-500">
                In-stock items will be visible to shoppers.
              </p>
            </div>
            <input
              id="is-available"
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              disabled={isSubmitting}
              className="w-5 h-5 text-primary-600 rounded-md border-neutral-300 focus:ring-primary-500 accent-primary-600 cursor-pointer"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="product-description" className="text-sm font-semibold text-neutral-700">
              Description <span className="text-neutral-400 font-normal">(Optional)</span>
            </label>
            <textarea
              id="product-description"
              name="description"
              rows={2}
              placeholder="Freshness details, harvest location, organic certification info..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 transition-all duration-200 resize-none"
            />
          </div>

          {/* Product Image URL Input */}
          <Input
            id="product-image-url"
            label="Product Image URL"
            type="url"
            placeholder="https://example.com/product-image.jpg"
            value={image}
            onChange={(e) => {
              setImage(e.target.value);
              if (errors.image) setErrors((prev) => ({ ...prev, image: "" }));
            }}
            error={errors.image}
            disabled={isSubmitting}
          />

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-100 mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="min-w-[140px]"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isEditMode ? "Saving..." : "Creating..."}</span>
                </div>
              ) : isEditMode ? (
                "Save Changes"
              ) : (
                "Create Product"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
