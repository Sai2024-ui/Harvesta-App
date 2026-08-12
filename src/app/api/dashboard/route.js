import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthStore } from '@/lib/authStore';
import Product from '@/models/Product';
import Order from '@/models/Order';

/**
 * GET /api/dashboard
 *
 * Returns an aggregated summary of dashboard metrics for the authenticated store.
 */
export async function GET() {
  try {
    await connectDB();
    // ── 1. Authenticate & resolve store ──────────────────────────────────
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const storeId = auth.store._id;

    // ── 2. Run independent queries in parallel ───────────────────────────
    const [
      totalProducts,
      activeProducts,
      pendingOrders,
      completedOrders,
      recentOrders,
      lowStockProducts,
    ] = await Promise.all([
      // Products – total count
      Product.countDocuments({ storeId }),

      // Products – active (isAvailable = true)
      Product.countDocuments({ storeId, isAvailable: true }),

      // Orders – pending
      Order.countDocuments({ storeId, status: 'Pending' }),

      // Orders – delivered / completed
      Order.countDocuments({ storeId, status: 'Delivered' }),

      // Recent orders – latest 5, minimal projection
      Order.find({ storeId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('customerName totalAmount status createdAt')
        .lean(),

      // Low-stock products – stock <= 10, with image and unit
      Product.find({ storeId, stockQuantity: { $lte: 10 } })
        .sort({ stockQuantity: 1 })
        .select('name stockQuantity unit image')
        .lean(),
    ]);

    // ── 3. Return structured response ─────────────────────────────────────
    return NextResponse.json(
      {
        totalProducts,
        activeProducts,

        pendingOrders,
        completedOrders,

        recentOrders,
        lowStockProducts,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/dashboard error:', error);
    return NextResponse.json(
      { error: 'Failed to load dashboard data. Please try again.' },
      { status: 500 }
    );
  }
}
