import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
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
 * GET /api/orders/:orderId
 * Returns single order details by orderId for authorized customer or store owner.
 */
export async function GET(req, { params }) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Please log in to view order details' },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const orderId = resolvedParams?.orderId;

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findById(orderId).populate({
      path: 'storeId',
      model: Store,
      select: 'storeName logo city area addressLine phone',
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Access control: must be order customer OR store owner
    if (user.role === 'store') {
      const store = await Store.findOne({ userId: user._id });
      if (!store || order.storeId._id.toString() !== store._id.toString()) {
        return NextResponse.json(
          { error: 'Forbidden: Access restricted to store orders' },
          { status: 403 }
        );
      }
    } else {
      if (order.userId.toString() !== user._id.toString()) {
        return NextResponse.json(
          { error: 'Forbidden: Access restricted' },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    console.error('GET /api/orders/:orderId error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order details' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/orders/:orderId
 * Updates order status for farmer/store with valid transition enforcement.
 */
export async function PUT(req, { params }) {
  try {
    const user = await getAuthUser();

    if (!user || user.role !== 'store') {
      return NextResponse.json(
        { error: 'Forbidden: Access restricted to store accounts' },
        { status: 403 }
      );
    }

    const resolvedParams = await params;
    const orderId = resolvedParams?.orderId;

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { status: targetStatus } = body || {};

    if (!targetStatus) {
      return NextResponse.json(
        { error: 'Target status is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const store = await Store.findOne({ userId: user._id });
    if (!store) {
      return NextResponse.json(
        { error: 'Store profile not found' },
        { status: 404 }
      );
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Security: farmer isolation
    if (order.storeId.toString() !== store._id.toString()) {
      return NextResponse.json(
        { error: 'Forbidden: Access restricted to your store orders' },
        { status: 403 }
      );
    }

    const currentStatus = order.status;

    // Allowed status transitions map
    const ALLOWED_TRANSITIONS = {
      Pending: ['Accepted', 'Confirmed', 'Cancelled'],
      Accepted: ['Packed', 'Cancelled'],
      Confirmed: ['Packed', 'Cancelled'],
      Packed: ['Out For Delivery', 'Out for Delivery', 'Cancelled'],
      'Out For Delivery': ['Delivered'],
      'Out for Delivery': ['Delivered'],
      Delivered: [],
      Cancelled: [],
    };

    const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];

    if (!allowed.includes(targetStatus)) {
      return NextResponse.json(
        {
          error: `Invalid status transition from '${currentStatus}' to '${targetStatus}'.`,
        },
        { status: 400 }
      );
    }

    // Normalize Accepted -> Accepted, Out For Delivery -> Out for Delivery if needed
    let finalStatus = targetStatus;
    if (targetStatus === 'Confirmed') finalStatus = 'Accepted';

    order.status = finalStatus;
    await order.save();

    return NextResponse.json(
      {
        message: `Order status updated to ${finalStatus}`,
        order,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT /api/orders/:orderId error:', error);
    return NextResponse.json(
      { error: 'Failed to update order status' },
      { status: 500 }
    );
  }
}
