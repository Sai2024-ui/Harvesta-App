import { NextResponse } from 'next/server';
import { getAuthStore } from '@/lib/authStore';
import User from '@/models/User';
import Store from '@/models/Store';
import { validateUserUniqueness, validateStoreUniqueness, parseMongoDuplicateKeyError } from '@/lib/uniqueValidation';

/**
 * GET /api/settings
 * Fetch settings data for authenticated store user (account details and notification preferences).
 */
export async function GET() {
  try {
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json({ success: false, error: auth.error, message: auth.error }, { status: auth.status });
    }

    const { user, store } = auth;

    const account = {
      storeName: store.storeName || '',
      ownerName: user.ownerName || '',
      email: user.email || '',
      phone: store.phone || user.phone || '',
      profilePicture: user.avatar || store.logo || '',
    };

    const defaultNotifications = {
      emailNotifications: true,
      orderNotifications: true,
      stockAlerts: true,
      promotionalUpdates: false,
      aiSuggestions: true,
    };

    const notifications = {
      ...defaultNotifications,
      ...(user.notifications ? user.notifications.toObject ? user.notifications.toObject() : user.notifications : {}),
    };

    return NextResponse.json({ success: true, account, notifications }, { status: 200 });
  } catch (error) {
    console.error('GET /api/settings error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings', message: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/settings
 * Update account information and/or notification preferences.
 * Enforces uniqueness checks excluding current user/store documents (_id: { $ne: currentId }).
 */
export async function PUT(req) {
  try {
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json({ success: false, error: auth.error, message: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const { account, notifications } = body || {};

    const userUpdate = {};
    const storeUpdate = {};

    if (account) {
      if (typeof account.ownerName === 'string') {
        if (!account.ownerName.trim()) {
          return NextResponse.json({ success: false, error: 'Owner name cannot be empty', message: 'Owner name cannot be empty' }, { status: 400 });
        }
        userUpdate.ownerName = account.ownerName.trim();
      }
      if (typeof account.profilePicture === 'string') {
        userUpdate.avatar = account.profilePicture.trim();
      }

      if (typeof account.storeName === 'string') {
        if (!account.storeName.trim()) {
          return NextResponse.json({ success: false, error: 'Store name cannot be empty', message: 'Store name cannot be empty' }, { status: 400 });
        }
        storeUpdate.storeName = account.storeName.trim();
      }

      if (typeof account.phone === 'string' && account.phone.trim()) {
        // Validate store phone uniqueness excluding current store
        const storePhoneError = await validateStoreUniqueness({
          phone: account.phone.trim(),
          excludeStoreId: auth.store._id,
        });

        if (storePhoneError) {
          return NextResponse.json({ success: false, error: storePhoneError, message: storePhoneError }, { status: 400 });
        }
        storeUpdate.phone = account.phone.trim();
      }
    }

    if (notifications) {
      userUpdate.notifications = {
        emailNotifications: Boolean(notifications.emailNotifications),
        orderNotifications: Boolean(notifications.orderNotifications),
        stockAlerts: Boolean(notifications.stockAlerts),
        promotionalUpdates: Boolean(notifications.promotionalUpdates),
        aiSuggestions: Boolean(notifications.aiSuggestions),
      };
    }

    let updatedUser = auth.user;
    let updatedStore = auth.store;

    if (Object.keys(userUpdate).length > 0) {
      updatedUser = await User.findByIdAndUpdate(
        auth.user._id,
        { $set: userUpdate },
        { new: true, runValidators: true }
      ).select('-password');
    }

    if (Object.keys(storeUpdate).length > 0) {
      updatedStore = await Store.findByIdAndUpdate(
        auth.store._id,
        { $set: storeUpdate },
        { new: true, runValidators: true }
      );
    }

    const defaultNotifications = {
      emailNotifications: true,
      orderNotifications: true,
      stockAlerts: true,
      promotionalUpdates: false,
      aiSuggestions: true,
    };

    const finalAccount = {
      storeName: updatedStore.storeName || '',
      ownerName: updatedUser.ownerName || '',
      email: updatedUser.email || '',
      phone: updatedStore.phone || updatedUser.phone || '',
      profilePicture: updatedUser.avatar || updatedStore.logo || '',
    };

    const finalNotifications = {
      ...defaultNotifications,
      ...(updatedUser.notifications ? (updatedUser.notifications.toObject ? updatedUser.notifications.toObject() : updatedUser.notifications) : {}),
    };

    return NextResponse.json(
      {
        success: true,
        message: 'Settings updated successfully',
        account: finalAccount,
        notifications: finalNotifications,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT /api/settings error:', error);

    const duplicateMessage = parseMongoDuplicateKeyError(error, 'store');
    if (duplicateMessage) {
      return NextResponse.json({ success: false, error: duplicateMessage, message: duplicateMessage }, { status: 400 });
    }

    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update settings', message: error.message || 'Failed to update settings' },
      { status: 500 }
    );
  }
}
