"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import EmptyState from "@/components/dashboard/EmptyState";
import { useToast } from "@/context/ToastContext";
import ProductModal from "@/components/modals/ProductModal";
import DeleteProductModal from "@/components/modals/DeleteProductModal";
import { PRODUCT_CATEGORIES } from "@/constants/categories";

export default function StoreProductsPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter & Sort State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedAvailability, setSelectedAvailability] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  const toast = useToast();

  const loadData = useCallback(async () => {
    try {
      const prodRes = await fetch("/api/products");
      const prodData = await prodRes.json();

      if (!prodRes.ok) {
        if (prodRes.status === 401) {
          toast.error("Session expired. Please log in again.");
          return;
        }
        throw new Error(prodData.error || "Failed to load products");
      }

      setProducts(prodData.products || []);
    } catch (err) {
      console.error("Fetch products error:", err);
      toast.error(err.message || "Failed to load products");
    }
  }, [toast]);

  useEffect(() => {
    let ignore = false;

    async function fetchOnMount() {
      try {
        setIsLoading(true);
        const prodRes = await fetch("/api/products");
        const prodData = await prodRes.json();

        if (!ignore) {
          if (!prodRes.ok) {
            if (prodRes.status === 401) {
              toast.error("Session expired. Please log in again.");
              return;
            }
            throw new Error(prodData.error || "Failed to load products");
          }

          setProducts(prodData.products || []);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Fetch products error:", err);
          toast.error(err.message || "Failed to load products");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchOnMount();

    return () => {
      ignore = true;
    };
  }, [toast]);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const handleOpenDeleteModal = (product) => {
    setDeletingProduct(product);
  };

  const handleProductSuccess = (message) => {
    toast.success(message);
    loadData();
  };

  const handleDeleteSuccess = (message) => {
    toast.success(message);
    loadData();
  };

  // Client-side search, filtering, and sorting
  const filteredAndSortedProducts = useMemo(() => {
    return products
      .filter((prod) => {
        const prodCategoryStr = typeof prod.category === "string"
          ? prod.category
          : prod.category?.name || "";

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          const matchName = prod.name?.toLowerCase().includes(q);
          const matchCategory = prodCategoryStr.toLowerCase().includes(q);
          if (!matchName && !matchCategory) return false;
        }

        // Category filter
        if (selectedCategory !== "all") {
          if (prodCategoryStr !== selectedCategory) return false;
        }

        // Availability filter
        if (selectedAvailability === "available") {
          if (!prod.isAvailable || prod.stockQuantity <= 0) return false;
        } else if (selectedAvailability === "unavailable") {
          if (prod.isAvailable && prod.stockQuantity > 0) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
        if (sortBy === "oldest") {
          return new Date(a.createdAt) - new Date(b.createdAt);
        }
        if (sortBy === "name-asc") {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === "name-desc") {
          return b.name.localeCompare(a.name);
        }
        if (sortBy === "price-low") {
          return a.price - b.price;
        }
        if (sortBy === "price-high") {
          return b.price - a.price;
        }
        return 0;
      });
  }, [products, searchQuery, selectedCategory, selectedAvailability, sortBy]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(dateString));
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedAvailability("all");
    setSortBy("newest");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Products
          </h2>
          <p className="text-sm text-neutral-500 mt-0.5">
            Manage your crop offerings, pricing, and stock visibility.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenAddModal}>
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </Button>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-2xs overflow-hidden">
        {/* Controls Header (Search, Filters & Sorting) */}
        {!isLoading && products.length > 0 && (
          <div className="p-4 sm:p-5 border-b border-neutral-100 bg-neutral-50/40 flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search Bar */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name or category..."
                  className="w-full pl-10 pr-8 py-2.5 rounded-xl text-sm border border-neutral-200 bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 transition-all duration-200"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Filter by Category */}
              <div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-neutral-200 bg-white text-neutral-800 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 transition-all duration-200"
                >
                  <option value="all">All Categories</option>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Availability */}
              <div>
                <select
                  value={selectedAvailability}
                  onChange={(e) => setSelectedAvailability(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-neutral-200 bg-white text-neutral-800 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 transition-all duration-200"
                >
                  <option value="all">All Availability</option>
                  <option value="available">In Stock / Available</option>
                  <option value="unavailable">Out of Stock / Disabled</option>
                </select>
              </div>

              {/* Sorting */}
              <div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-neutral-200 bg-white text-neutral-800 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-500 transition-all duration-200"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="oldest">Sort: Oldest First</option>
                  <option value="name-asc">Sort: Name (A to Z)</option>
                  <option value="name-desc">Sort: Name (Z to A)</option>
                  <option value="price-low">Sort: Price (Low to High)</option>
                  <option value="price-high">Sort: Price (High to Low)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-neutral-500 pt-1">
              <span>
                Showing {filteredAndSortedProducts.length} of {products.length} {products.length === 1 ? "product" : "products"}
              </span>
              {(searchQuery || selectedCategory !== "all" || selectedAvailability !== "all" || sortBy !== "newest") && (
                <button
                  onClick={clearFilters}
                  className="text-primary-600 hover:text-primary-700 font-medium transition-colors"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>
        )}

        {/* Content States */}
        {isLoading ? (
          <div className="py-20 flex justify-center items-center">
            <Loader size="md" />
          </div>
        ) : products.length === 0 ? (
          <div className="p-4 sm:p-6">
            <EmptyState
              title="No products added yet"
              description="Your store catalog is currently empty. Click 'Add Product' to list your first crop for customers."
              actionLabel="Add Product"
              onAction={handleOpenAddModal}
              icon={
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              }
            />
          </div>
        ) : filteredAndSortedProducts.length === 0 ? (
          <div className="py-16 text-center px-4">
            <div className="w-12 h-12 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h4 className="text-base font-semibold text-neutral-800">No matching products found</h4>
            <p className="text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
              Try adjusting your search keywords or clearing active filters to view all products.
            </p>
            <button
              onClick={clearFilters}
              className="mt-4 inline-flex items-center text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          /* Products Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/70 text-neutral-600 uppercase tracking-wider text-xs font-bold">
                  <th scope="col" className="py-3.5 px-6">
                    Product
                  </th>
                  <th scope="col" className="py-3.5 px-6">
                    Category
                  </th>
                  <th scope="col" className="py-3.5 px-6">
                    Price
                  </th>
                  <th scope="col" className="py-3.5 px-6">
                    Stock
                  </th>
                  <th scope="col" className="py-3.5 px-6">
                    Availability
                  </th>
                  <th scope="col" className="py-3.5 px-6">
                    Created Date
                  </th>
                  <th scope="col" className="py-3.5 px-6 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {filteredAndSortedProducts.map((prod) => {
                  const isAvailable = prod.isAvailable && prod.stockQuantity > 0;
                  const categoryName = typeof prod.category === "string"
                    ? prod.category
                    : prod.category?.name || "Uncategorized";

                  return (
                    <tr
                      key={prod._id}
                      className="hover:bg-neutral-50/60 transition-colors duration-150 group"
                    >
                      {/* Image & Product Name */}
                      <td className="py-4 px-6 font-semibold text-neutral-900">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary-100/70 text-primary-700 font-bold text-sm flex items-center justify-center shrink-0 border border-primary-200/50 uppercase shadow-2xs overflow-hidden">
                            {prod.image ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                            ) : (
                              <span>{prod.name.substring(0, 2)}</span>
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-neutral-900 font-bold">{prod.name}</span>
                            {prod.description && (
                              <span className="text-xs text-neutral-500 font-normal max-w-xs truncate">
                                {prod.description}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-neutral-100 text-neutral-700 border border-neutral-200/60">
                          {categoryName}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-4 px-6 font-bold text-neutral-900 whitespace-nowrap">
                        ₹{Number(prod.price).toFixed(2)}
                        <span className="text-xs font-normal text-neutral-500 ml-0.5">
                          / {prod.unit || "kg"}
                        </span>
                      </td>

                      {/* Stock */}
                      <td className="py-4 px-6 font-medium text-neutral-800 whitespace-nowrap">
                        <span className={`font-semibold ${prod.stockQuantity <= 5 ? "text-amber-600" : "text-neutral-900"}`}>
                          {prod.stockQuantity}
                        </span>{" "}
                        <span className="text-xs text-neutral-500">{prod.unit || "kg"}</span>
                      </td>

                      {/* Availability */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200/60">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            Out of Stock
                          </span>
                        )}
                      </td>

                      {/* Created Date */}
                      <td className="py-4 px-6 text-neutral-500 text-xs whitespace-nowrap">
                        {formatDate(prod.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenEditModal(prod)}
                            className="text-xs px-3 py-1.5"
                          >
                            <svg className="w-3.5 h-3.5 mr-1 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDeleteModal(prod)}
                            className="text-xs px-3 py-1.5 text-red-600 border-neutral-200 hover:bg-red-50 hover:border-red-200 focus:ring-red-500"
                          >
                            <svg className="w-3.5 h-3.5 mr-1 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Modal (Create / Edit) */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        product={editingProduct}
        onSuccess={handleProductSuccess}
      />

      {/* Delete Confirmation Modal */}
      <DeleteProductModal
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        product={deletingProduct}
        onConfirm={handleDeleteSuccess}
      />
    </div>
  );
}
