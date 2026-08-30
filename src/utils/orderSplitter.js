import Order from '@/models/Order';
import Store from '@/models/Store';

/**
 * Splits a customer's multi-store cart items into separate Order documents per storeId.
 *
 * Harvesta Multi-Store Checkout Architecture:
 * - Customer makes 1 payment for the entire cart.
 * - System automatically groups cart items by storeId.
 * - Creates 1 separate Order document per store so farmers only see their own store orders.
 *
 * @param {Object} params
 * @param {string} params.userId - ID of the purchasing customer
 * @param {string} params.customerName - Name of the purchasing customer
 * @param {Array} params.cartItems - Array of cart items [{ productId, storeId, name, price, unit, image, quantity }]
 * @param {string} [params.paymentId] - Payment transaction ID
 * @returns {Promise<Array>} Array of created Order documents
 */
export async function createStoreSplitOrders({ userId, customerName, cartItems, paymentId = null }) {
  if (!cartItems || cartItems.length === 0) {
    throw new Error('Cannot create orders from an empty cart.');
  }

  // 1. Group items by storeId
  const storeGroups = new Map();

  cartItems.forEach((item) => {
    const storeIdStr = item.storeId?.toString() || item.storeId;
    if (!storeIdStr) {
      throw new Error(`Product ${item.name || 'item'} is missing a store reference.`);
    }

    if (!storeGroups.has(storeIdStr)) {
      storeGroups.set(storeIdStr, []);
    }

    const prodId = item.productId?._id ? item.productId._id : item.productId;
    const name = item.name || item.productId?.name || 'Crop Product';
    const price = typeof item.price === 'number' ? item.price : item.productId?.price || 0;
    const unit = item.unit || item.productId?.unit || 'kg';
    const image = item.image || item.productId?.image || '';

    storeGroups.get(storeIdStr).push({
      productId: prodId,
      name,
      quantity: item.quantity,
      price,
      unit,
      image,
    });
  });

  // 2. Generate 1 Order per storeId
  const createdOrders = [];

  for (const [storeId, items] of storeGroups.entries()) {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const storeDoc = await Store.findById(storeId);
    const configuredDeliveryCharge = typeof storeDoc?.deliveryCharge === 'number' ? storeDoc.deliveryCharge : 0;
    const freeDeliveryAbove = typeof storeDoc?.freeDeliveryAbove === 'number' ? storeDoc.freeDeliveryAbove : 0;

    const isFreeDelivery = freeDeliveryAbove > 0 && subtotal >= freeDeliveryAbove;
    const deliveryCharge = isFreeDelivery ? 0 : configuredDeliveryCharge;
    const platformFee = 0;
    const grandTotal = subtotal + deliveryCharge + platformFee;

    const newOrder = await Order.create({
      storeId,
      userId,
      customerName: customerName || 'Valued Customer',
      items,
      subtotal,
      deliveryCharge,
      platformFee,
      grandTotal,
      totalAmount: grandTotal,
      paymentId: paymentId || null,
      status: 'Pending',
    });

    createdOrders.push(newOrder);
  }

  return createdOrders;
}
