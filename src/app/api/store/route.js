import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAuthStore } from '@/lib/authStore';
import { connectDB } from '@/lib/mongodb';
import Store from '@/models/Store';
import Product from '@/models/Product';
import Order from '@/models/Order';

/**
 * DELETE /api/store
 * Permanently delete the store and associated data, then clear the authentication token.
 */
export async function DELETE() {
  try {
    await connectDB();
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const storeId = auth.store._id;

    // Delete related records
    await Product.deleteMany({ storeId });
    await Order.deleteMany({ storeId });

    // Delete Store document
    await Store.findByIdAndDelete(storeId);

    // Clear session cookie
    const cookieStore = await cookies();
    cookieStore.delete('token');

    return NextResponse.json(
      { message: 'Store and all associated data deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('DELETE /api/store error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete store' },
      { status: 500 }
    );
  }
}
