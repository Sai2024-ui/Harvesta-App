import mongoose from 'mongoose';
import { PRODUCT_CATEGORIES } from '@/constants/categories';

const ProductSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      required: [true, 'Store ID is required'],
    },
    category: {
      type: String,
      required: [true, 'Please select a valid category'],
      enum: PRODUCT_CATEGORIES,
    },
    name: {
      type: String,
      required: [true, 'Please provide a product name'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Please provide a product price'],
      min: [0.01, 'Price must be greater than zero'],
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Please provide stock quantity'],
      min: [0, 'Stock quantity cannot be negative'],
      default: 0,
    },
    unit: {
      type: String,
      trim: true,
      default: 'kg',
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast lookup by store and category
ProductSchema.index({ storeId: 1, createdAt: -1 });
ProductSchema.index({ storeId: 1, category: 1 });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
