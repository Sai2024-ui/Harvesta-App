import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthStore } from '@/lib/authStore';
import Product from '@/models/Product';
import Order from '@/models/Order';

/**
 * GET /api/store/analytics
 *
 * Returns live store analytics metrics for the currently authenticated store/farmer.
 */
export async function GET() {
  try {
    await connectDB();

    // 1. Authenticate store & resolve storeId
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const storeId = auth.store._id;

    // 2. Query store-scoped metrics in parallel
    const [
      totalProducts,
      activeProducts,
      lowStockProducts,
      recentProducts,
      totalOrders,
      customerList,
    ] = await Promise.all([
      // Total Products belonging to the store
      Product.countDocuments({ storeId }),

      // Active Products (isAvailable === true)
      Product.countDocuments({ storeId, isAvailable: true }),

      // Low Stock Products (stockQuantity <= 10)
      Product.find({ storeId, stockQuantity: { $lte: 10 } })
        .sort({ stockQuantity: 1 })
        .select('name stockQuantity category price unit image isAvailable createdAt')
        .lean(),

      // Recent Products (latest 5 added by farmer)
      Product.find({ storeId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name category price unit image createdAt isAvailable')
        .lean(),

      // Total Orders (automatically counts when Orders collection has data for current store)
      Order.countDocuments({ storeId }),

      // Total Customers (distinct customer names / buyers for current store)
      Order.distinct('customerName', { storeId }),
    ]);

    const totalCustomers = Array.isArray(customerList) ? customerList.length : 0;

    // 3. Return structured store analytics JSON
    return NextResponse.json(
      {
        totalProducts,
        activeProducts,
        lowStockProducts,
        recentProducts,
        totalOrders,
        totalCustomers,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/store/analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch store analytics. Please try again.' },
      { status: 500 }
    );
  }
}
