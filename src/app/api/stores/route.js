import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Store from '@/models/Store';
import Product from '@/models/Product';

/**
 * GET /api/stores
 * Returns all active stores along with calculated total products for each store.
 */
export async function GET() {
  try {
    await connectDB();

    const stores = await Store.find({}).sort({ createdAt: -1 });

    // Calculate product count for each store
    const storeData = await Promise.all(
      stores.map(async (store) => {
        const totalProducts = await Product.countDocuments({ storeId: store._id });
        return {
          ...store.toObject(),
          totalProducts,
        };
      })
    );

    return NextResponse.json({ stores: storeData }, { status: 200 });
  } catch (error) {
    console.error('GET /api/stores error:', error);
    return NextResponse.json({ error: 'Failed to fetch stores' }, { status: 500 });
  }
}
