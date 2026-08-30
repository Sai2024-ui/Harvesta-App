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

  // If broken references were pruned, update cart items
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((item) => ({
      productId: item.productId._id,
      storeId: item.productId.storeId?._id || item.storeId,
      quantity: item.quantity,
    }));
    await cart.save();
  }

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
 * GET /api/cart
 */
export async function GET() {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Please log in to view your cart' },
        { status: 401 }
      );
    }

    await connectDB();
    const cartData = await getPopulatedCart(userId);

    return NextResponse.json(cartData, { status: 200 });
  } catch (error) {
    console.error('GET /api/cart error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch shopping cart' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/cart
 */
export async function POST(req) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Please log in to add items to your cart' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productId, quantity = 1 } = body || {};

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const qtyToAdd = Math.max(1, parseInt(quantity, 10) || 1);

    await connectDB();

    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    if (product.isAvailable === false || product.stockQuantity <= 0) {
      return NextResponse.json(
        { error: 'This item is currently out of stock' },
        { status: 400 }
      );
    }

    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    let finalQuantity = qtyToAdd;
    if (existingIndex > -1) {
      finalQuantity = cart.items[existingIndex].quantity + qtyToAdd;
    }

    if (finalQuantity > product.stockQuantity) {
      return NextResponse.json(
        { error: `Only ${product.stockQuantity} units available.` },
        { status: 400 }
      );
    }

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity = finalQuantity;
      cart.items[existingIndex].storeId = product.storeId;
    } else {
      cart.items.push({
        productId,
        storeId: product.storeId,
        quantity: finalQuantity,
      });
    }

    await cart.save();

    const updatedCart = await getPopulatedCart(userId);

    return NextResponse.json(
      {
        message: `Added ${product.name} to cart`,
        cart: updatedCart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('POST /api/cart error:', error);
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/cart
 */
export async function PUT(req) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Please log in to manage your cart' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productId, quantity, action } = body || {};

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return NextResponse.json({ error: 'Cart not found' }, { status: 404 });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    if (itemIndex === -1) {
      return NextResponse.json(
        { error: 'Item not found in cart' },
        { status: 404 }
      );
    }

    let targetQuantity = cart.items[itemIndex].quantity;

    if (action === 'increase') {
      targetQuantity += 1;
    } else if (action === 'decrease') {
      targetQuantity -= 1;
    } else if (typeof quantity === 'number') {
      targetQuantity = quantity;
    } else if (quantity !== undefined) {
      targetQuantity = parseInt(quantity, 10);
    }

    if (targetQuantity > 0) {
      const product = await Product.findById(productId);
      if (product && targetQuantity > product.stockQuantity) {
        return NextResponse.json(
          { error: `Only ${product.stockQuantity} units available.` },
          { status: 400 }
        );
      }
      cart.items[itemIndex].quantity = targetQuantity;
    } else {
      cart.items.splice(itemIndex, 1);
    }

    await cart.save();

    const updatedCart = await getPopulatedCart(userId);

    return NextResponse.json(
      {
        message: 'Cart updated successfully',
        cart: updatedCart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT /api/cart error:', error);
    return NextResponse.json(
      { error: 'Failed to update item quantity' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/cart
 */
export async function DELETE(req) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Please log in to manage your cart' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    let productId = searchParams.get('productId');

    if (!productId) {
      try {
        const body = await req.json();
        productId = body?.productId;
      } catch {
        // Body reading optional
      }
    }

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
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
    console.error('DELETE /api/cart error:', error);
    return NextResponse.json(
      { error: 'Failed to remove item from cart' },
      { status: 500 }
    );
  }
}
