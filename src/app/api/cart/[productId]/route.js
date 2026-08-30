import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import Cart from '@/models/Cart';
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

async function getPopulatedCart(userId) {
  let cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    model: Product,
    populate: {
      path: 'storeId',
      model: Store,
      select: 'storeName city area logo deliveryCharge freeDeliveryAbove minimumOrder',
    },
  });

  if (!cart) {
    return {
      items: [],
      stores: [],
      subtotal: 0,
      deliveryCharge: 0,
      platformFee: 0,
      grandTotal: 0,
    };
  }

  const validItems = cart.items.filter((item) => item.productId != null);

  const formattedItems = validItems.map((item) => {
    const prod = item.productId;
    const store = prod.storeId;
    const storeIdStr = store?._id ? store._id.toString() : item.storeId ? item.storeId.toString() : null;
    const storeNameStr = store?.storeName || 'Farm Store';
    const storeDeliveryCharge = typeof store?.deliveryCharge === 'number' ? store.deliveryCharge : 0;
    const storeFreeDeliveryAbove = typeof store?.freeDeliveryAbove === 'number' ? store.freeDeliveryAbove : 0;
    const storeMinimumOrder = typeof store?.minimumOrder === 'number' ? store.minimumOrder : 0;

    return {
      productId: prod._id.toString(),
      storeId: storeIdStr,
      storeName: storeNameStr,
      storeDeliveryCharge,
      storeFreeDeliveryAbove,
      storeMinimumOrder,
      name: prod.name,
      price: prod.price,
      unit: prod.unit || 'kg',
      image: prod.image || '',
      category: typeof prod.category === 'string' ? prod.category : prod.category?.name || 'General',
      stockQuantity: prod.stockQuantity,
      isAvailable: prod.isAvailable !== false && prod.stockQuantity > 0,
      quantity: item.quantity,
    };
  });

  // Group items by storeId
  const storeMap = new Map();
  formattedItems.forEach((item) => {
    const key = item.storeId || item.storeName;
    if (!storeMap.has(key)) {
      storeMap.set(key, {
        storeId: item.storeId,
        storeName: item.storeName,
        deliveryCharge: item.storeDeliveryCharge,
        freeDeliveryAbove: item.storeFreeDeliveryAbove,
        minimumOrder: item.storeMinimumOrder,
        items: [],
        subtotal: 0,
        calculatedDeliveryCharge: 0,
      });
    }
    const group = storeMap.get(key);
    group.items.push(item);
    group.subtotal += item.price * item.quantity;
  });

  let totalDeliveryCharge = 0;
  storeMap.forEach((group) => {
    const isFreeDelivery = group.freeDeliveryAbove > 0 && group.subtotal >= group.freeDeliveryAbove;
    group.calculatedDeliveryCharge = isFreeDelivery ? 0 : group.deliveryCharge;
    totalDeliveryCharge += group.calculatedDeliveryCharge;
  });

  const stores = Array.from(storeMap.values());

  const subtotal = formattedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryCharge = stores.length > 0 ? totalDeliveryCharge : 0;
  const platformFee = 0;
  const grandTotal = subtotal + deliveryCharge + platformFee;

  return {
    cartId: cart._id.toString(),
    items: formattedItems,
    stores,
    subtotal,
    deliveryCharge,
    platformFee,
    grandTotal,
  };
}

/**
 * DELETE /api/cart/:productId
 * Removes product from cart by URL parameter.
 */
export async function DELETE(req, { params }) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Please log in to manage your cart' },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const productId = resolvedParams?.productId;

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID parameter is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return NextResponse.json({ error: 'Cart not found' }, { status: 404 });
    }

    cart.items = cart.items.filter(
      (item) => item.productId.toString() !== productId
    );

    await cart.save();

    const updatedCart = await getPopulatedCart(userId);

    return NextResponse.json(
      {
        message: 'Item removed from cart',
        cart: updatedCart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('DELETE /api/cart/:productId error:', error);
    return NextResponse.json(
      { error: 'Failed to remove item from cart' },
      { status: 500 }
    );
  }
}
