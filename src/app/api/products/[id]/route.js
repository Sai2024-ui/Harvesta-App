import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthStore } from '@/lib/authStore';
import Product from '@/models/Product';
import mongoose from 'mongoose';
import { PRODUCT_CATEGORIES } from '@/constants/categories';

function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    await connectDB();
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const product = await Product.findOne({
      _id: id,
      storeId: auth.store._id,
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    console.error('GET /api/products/[id] error:', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    await connectDB();
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const {
      name,
      description,
      price,
      category,
      stockQuantity,
      unit,
      image,
      isAvailable,
    } = body || {};

    const product = await Product.findOne({
      _id: id,
      storeId: auth.store._id,
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (name !== undefined) {
      if (!name || !name.trim()) {
        return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
      }
      product.name = name.trim();
    }

    if (description !== undefined) {
      product.description = typeof description === 'string' ? description.trim() : '';
    }

    if (category !== undefined) {
      if (!category || !PRODUCT_CATEGORIES.includes(category)) {
        return NextResponse.json({ error: 'Please select a valid category' }, { status: 400 });
      }
      product.category = category;
    }

    if (price !== undefined) {
      const parsedPrice = Number(price);
      if (isNaN(parsedPrice) || parsedPrice <= 0) {
        return NextResponse.json({ error: 'Price must be greater than zero' }, { status: 400 });
      }
      product.price = parsedPrice;
    }

    if (stockQuantity !== undefined) {
      const parsedStock = Number(stockQuantity);
      if (isNaN(parsedStock) || parsedStock < 0) {
        return NextResponse.json({ error: 'Stock quantity cannot be negative' }, { status: 400 });
      }
      product.stockQuantity = Math.floor(parsedStock);
    }

    if (unit !== undefined) {
      product.unit = typeof unit === 'string' ? unit.trim() : 'kg';
    }

    if (image !== undefined) {
      const trimmedImage = typeof image === 'string' ? image.trim() : '';
      if (trimmedImage && !isValidUrl(trimmedImage)) {
        return NextResponse.json({ error: 'Please enter a valid product image URL' }, { status: 400 });
      }
      product.image = trimmedImage;
    }

    if (isAvailable !== undefined) {
      product.isAvailable = Boolean(isAvailable);
    }

    await product.save();

    return NextResponse.json(
      { message: 'Product updated successfully', product },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT /api/products/[id] error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    await connectDB();
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const product = await Product.findOneAndDelete({
      _id: id,
      storeId: auth.store._id,
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Product deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('DELETE /api/products/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
