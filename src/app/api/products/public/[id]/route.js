import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import Store from '@/models/Store';
import mongoose from 'mongoose';

/**
 * GET /api/products/public/[id]
 * Public endpoint — no store auth required.
 * Returns a single product populated with its store details.
 */
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    await connectDB();

    const product = await Product.findById(id).populate({
      path: 'storeId',
      select: 'storeName city area state pincode addressLine logo phone whatsapp openingTime closingTime',
      model: Store,
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product: product.toObject() }, { status: 200 });
  } catch (error) {
    console.error('GET /api/products/public/[id] error:', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}
