import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import Cart from '@/models/Cart';
import Product from '@/models/Product';
import Store from '@/models/Store';
import User from '@/models/User';

async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token || !process.env.JWT_SECRET) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) return null;

    await connectDB();
    const user = await User.findById(decoded.userId).select('-password');
    return user || null;
  } catch {
    return null;
  }
}

/**
 * GET /api/orders
 * Returns customer orders if logged in as customer, or store orders if logged in as store.
 */
export async function GET() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Please log in to view orders' },
        { status: 401 }
      );
    }

    await connectDB();

    let orders = [];

    if (user.role === 'store') {
      // Farmer/Store isolation: find store for this user
      const store = await Store.findOne({ userId: user._id });
      if (!store) {
        return NextResponse.json({ orders: [] }, { status: 200 });
      }
      orders = await Order.find({ storeId: store._id })
        .populate({
          path: 'storeId',
          model: Store,
          select: 'storeName logo city area',
        })
        .sort({ createdAt: -1 });
    } else {
      // Customer: find all orders placed by this customer
      orders = await Order.find({ userId: user._id })
        .populate({
          path: 'storeId',
          model: Store,
          select: 'storeName logo city area',
        })
        .sort({ createdAt: -1 });
    }

    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/orders
 * Creates store-split orders from the customer's cart upon successful checkout.
 */
export async function POST(req) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Please log in to place an order' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { deliveryAddress, paymentId = null } = body || {};

    if (
      !deliveryAddress ||
      !deliveryAddress.fullName ||
      !deliveryAddress.addressLine ||
      !deliveryAddress.city ||
      !deliveryAddress.pincode ||
      !deliveryAddress.phone
    ) {
      return NextResponse.json(
        { error: 'Complete delivery address is required' },
        { status: 400 }
      );
    }

    await connectDB();

    // 1. Fetch user's cart
    const cart = await Cart.findOne({ userId: user._id }).populate({
      path: 'items.productId',
      model: Product,
      populate: {
        path: 'storeId',
        model: Store,
        select: 'storeName city area logo deliveryCharge freeDeliveryAbove minimumOrder',
      },
    });

    if (!cart || !cart.items || cart.items.length === 0) {
      return NextResponse.json(
        { error: 'Your cart is empty. Please add products before ordering.' },
        { status: 400 }
      );
    }

    const validItems = cart.items.filter((item) => item.productId != null);

    if (validItems.length === 0) {
      return NextResponse.json(
        { error: 'No valid products in cart' },
        { status: 400 }
      );
    }

    // 2. Group items by storeId
    const storeGroups = new Map();

    validItems.forEach((item) => {
      const prod = item.productId;
      const storeIdStr = prod.storeId?._id
        ? prod.storeId._id.toString()
        : item.storeId
        ? item.storeId.toString()
        : null;

      if (!storeIdStr) return;

      if (!storeGroups.has(storeIdStr)) {
        storeGroups.set(storeIdStr, {
          items: [],
          storeObj: prod.storeId && typeof prod.storeId === 'object' ? prod.storeId : null,
        });
      }

      storeGroups.get(storeIdStr).items.push({
        productId: prod._id,
        name: prod.name,
        quantity: item.quantity,
        price: prod.price,
        unit: prod.unit || 'kg',
        image: prod.image || '',
      });
    });

    if (storeGroups.size === 0) {
      return NextResponse.json(
        { error: 'Unable to resolve store information for cart items' },
        { status: 400 }
      );
    }

    // 3. Generate 1 Order document per store
    const createdOrders = [];

    for (const [storeId, group] of storeGroups.entries()) {
      const items = group.items;
      const subtotal = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      let storeDoc = group.storeObj;
      if (!storeDoc || typeof storeDoc.deliveryCharge !== 'number') {
        storeDoc = await Store.findById(storeId);
      }

      const configuredDeliveryCharge = typeof storeDoc?.deliveryCharge === 'number' ? storeDoc.deliveryCharge : 0;
      const freeDeliveryAbove = typeof storeDoc?.freeDeliveryAbove === 'number' ? storeDoc.freeDeliveryAbove : 0;

      const isFreeDelivery = freeDeliveryAbove > 0 && subtotal >= freeDeliveryAbove;
      const deliveryCharge = isFreeDelivery ? 0 : configuredDeliveryCharge;
      const platformFee = 0;
      const grandTotal = subtotal + deliveryCharge + platformFee;

      // Unique order number: e.g. ORD-782910
      const randomDigits = Math.floor(100000 + Math.random() * 900000);
      const orderNumber = `ORD-${randomDigits}`;

      const newOrder = await Order.create({
        orderNumber,
        storeId,
        userId: user._id,
        customerName: deliveryAddress.fullName || user.ownerName || 'Customer',
        items,
        subtotal,
        deliveryCharge,
        platformFee,
        grandTotal,
        totalAmount: grandTotal,
        paymentId: paymentId || null,
        deliveryAddress,
        status: 'Pending',
      });

      createdOrders.push(newOrder);
    }

    // 4. Clear customer cart
    cart.items = [];
    await cart.save();

    return NextResponse.json(
      {
        message: 'Order placed successfully',
        orders: createdOrders,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { error: 'Failed to create order. Please try again.' },
      { status: 500 }
    );
  }
}
