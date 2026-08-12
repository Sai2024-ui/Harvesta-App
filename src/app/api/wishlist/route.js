import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import Wishlist from '@/models/Wishlist';
import Product from '@/models/Product';
import Store from '@/models/Store';

async function getAuthUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token || !process.env.JWT_SECRET) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded?.userId || null;
  } catch {
    return null;
  }
}

/**
 * GET /api/wishlist
 * Returns wishlisted items for authenticated customer.
 */
export async function GET() {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json({ wishlist: [], productIds: [] }, { status: 200 });
    }

    await connectDB();

    const wishlistItems = await Wishlist.find({ userId })
      .populate({
        path: 'productId',
        model: Product,
        populate: [
          { path: 'storeId', select: 'storeName city area logo', model: Store },
        ],
      })
      .sort({ createdAt: -1 });

    const validItems = wishlistItems.filter((item) => item.productId);
    const productIds = validItems.map((item) => item.productId._id.toString());

    return NextResponse.json(
      { wishlist: validItems, productIds },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/wishlist error:', error);
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 });
  }
}

/**
 * POST /api/wishlist
 * Toggle a product in user's wishlist.
 */
export async function POST(req) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Please log in to add products to your wishlist' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productId } = body || {};

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    await connectDB();

    const existing = await Wishlist.findOne({ userId, productId });

    if (existing) {
      await Wishlist.deleteOne({ _id: existing._id });
      return NextResponse.json(
        { wishlisted: false, message: 'Removed from wishlist' },
        { status: 200 }
      );
    } else {
      await Wishlist.create({ userId, productId });
      return NextResponse.json(
        { wishlisted: true, message: 'Added to wishlist' },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('POST /api/wishlist error:', error);
    return NextResponse.json({ error: 'Failed to update wishlist' }, { status: 500 });
  }
}
