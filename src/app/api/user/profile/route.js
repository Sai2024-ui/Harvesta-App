import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import UserProfile from '@/models/UserProfile';
import Order from '@/models/Order';
import Wishlist from '@/models/Wishlist';
import { validateUserUniqueness, parseMongoDuplicateKeyError } from '@/lib/uniqueValidation';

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
 * Returns true if the string looks like a valid MongoDB ObjectId (24 hex chars).
 * Frontend-generated temp IDs (e.g. Date.now().toString()) are NOT valid ObjectIds.
 */
function isValidObjectId(id) {
  return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);
}

/**
 * GET /api/user/profile
 * Returns customer profile, multiple shipping addresses, and read-only metrics.
 */
export async function GET() {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Please log in to view your profile', error: 'Please log in to view your profile' },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User account not found', error: 'User account not found' },
        { status: 404 }
      );
    }

    let profile = await UserProfile.findOne({ userId });

    if (!profile) {
      profile = await UserProfile.create({
        userId: user._id,
        avatar: user.avatar || '',
        phone: user.phone || '',
        addresses: [],
      });
    }

    // Read-only account metrics
    const [totalOrders, wishlistCount] = await Promise.all([
      Order.countDocuments({ userId: user._id }),
      Wishlist.countDocuments({ userId: user._id }),
    ]);

    const formattedMemberSince = new Date(user.createdAt).toLocaleDateString(undefined, {
      month: 'short',
      year: 'numeric',
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user._id.toString(),
          ownerName: user.ownerName,
          email: user.email,
          role: user.role,
          avatar: user.avatar || profile.avatar || '',
          createdAt: user.createdAt,
        },
        profile: {
          avatar: profile.avatar || user.avatar || '',
          phone: profile.phone || user.phone || '',
          addresses: profile.addresses || [],
        },
        stats: {
          memberSince: formattedMemberSince,
          totalOrders,
          wishlistCount,
          customerRole: user.role === 'store' ? 'Store Partner' : 'Customer',
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/user/profile error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch user profile', error: 'Failed to fetch user profile' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/user/profile
 *
 * Handles two distinct operations:
 *
 * 1. Account update (ownerName, phone, avatar):
 *    - Validates phone uniqueness excluding current user.
 *    - Saves changes to the User document.
 *    - Saves phone/avatar to UserProfile.
 *
 * 2. Address-only operation (add, edit, delete, set-default):
 *    - Only updates UserProfile.addresses.
 *    - Does NOT touch the User document.
 *    - Does NOT run phone uniqueness validation (address phone ≠ account phone).
 *    - Strips temp frontend _id values so MongoDB generates real ObjectIds for new addresses.
 *    - Enforces single default address (only one isDefault: true at a time).
 */
export async function PUT(req) {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Please log in to update your profile', error: 'Please log in to update your profile' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { ownerName, phone, avatar, addresses } = body || {};

    await connectDB();

    // ─── ADDRESS-ONLY OPERATION ───────────────────────────────────────────────
    // When the request only contains `addresses`, treat it as a pure address
    // operation. We do NOT touch the User document and do NOT run phone
    // uniqueness checks (address phone ≠ account phone).
    if (
      Array.isArray(addresses) &&
      ownerName === undefined &&
      phone === undefined &&
      avatar === undefined
    ) {
      let profile = await UserProfile.findOne({ userId });
      if (!profile) {
        profile = new UserProfile({ userId });
      }

      // Sanitize and fix _id handling:
      // - Valid ObjectId strings (existing addresses) → preserved as-is
      // - Temp frontend IDs (Date.now(), etc.) → dropped so MongoDB generates a real ObjectId
      let hasDefault = false;
      const sanitized = addresses.map((addr) => {
        let isDef = Boolean(addr.isDefault);
        if (isDef && !hasDefault) {
          hasDefault = true;
        } else if (isDef && hasDefault) {
          isDef = false;
        }

        const entry = {
          fullName: addr.fullName?.trim() || '',
          phone: addr.phone?.trim() || '',
          addressLine: addr.addressLine?.trim() || '',
          area: addr.area?.trim() || '',
          city: addr.city?.trim() || '',
          state: addr.state?.trim() || '',
          pincode: addr.pincode?.trim() || '',
          isDefault: isDef,
        };

        // Only carry over _id if it is a real ObjectId (i.e. an existing address).
        // Drop temp string IDs generated by the frontend so MongoDB creates a proper ObjectId.
        if (isValidObjectId(addr._id)) {
          entry._id = addr._id;
        }

        return entry;
      });

      // If no address is marked as default but there are addresses, default the first one.
      if (sanitized.length > 0 && !hasDefault) {
        sanitized[0].isDefault = true;
      }

      profile.addresses = sanitized;

      try {
        await profile.save();
      } catch (saveError) {
        console.error('PUT /api/user/profile address save error:', saveError);
        return NextResponse.json(
          { success: false, message: 'Failed to save address', error: 'Failed to save address' },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          message: 'Addresses updated successfully',
          profile: {
            avatar: profile.avatar || '',
            phone: profile.phone || '',
            addresses: profile.addresses || [],
          },
        },
        { status: 200 }
      );
    }

    // ─── ACCOUNT UPDATE OPERATION ─────────────────────────────────────────────
    // ownerName, phone, and/or avatar are being updated.
    // Phone uniqueness is validated against other User documents.

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User account not found', error: 'User account not found' },
        { status: 404 }
      );
    }

    // Validate account phone uniqueness excluding the current user.
    if (phone && typeof phone === 'string' && phone.trim() !== '') {
      const uniquenessError = await validateUserUniqueness({
        phone: phone.trim(),
        excludeUserId: user._id,
      });

      if (uniquenessError) {
        return NextResponse.json(
          { success: false, message: uniquenessError, error: uniquenessError },
          { status: 400 }
        );
      }
    }

    // Apply account-level updates.
    let userChanged = false;
    if (typeof ownerName === 'string' && ownerName.trim() !== '') {
      user.ownerName = ownerName.trim();
      userChanged = true;
    }
    if (typeof phone === 'string') {
      user.phone = phone.trim();
      userChanged = true;
    }
    if (typeof avatar === 'string') {
      user.avatar = avatar.trim();
      userChanged = true;
    }

    if (userChanged) {
      await user.save();
    }

    let profile = await UserProfile.findOne({ userId: user._id });
    if (!profile) {
      profile = new UserProfile({ userId: user._id });
    }

    if (typeof phone === 'string') {
      profile.phone = phone.trim();
    }
    if (typeof avatar === 'string') {
      profile.avatar = avatar.trim();
    }

    await profile.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Profile updated successfully',
        user: {
          id: user._id.toString(),
          ownerName: user.ownerName,
          email: user.email,
          role: user.role,
          avatar: user.avatar || profile.avatar || '',
        },
        profile: {
          avatar: profile.avatar || '',
          phone: profile.phone || '',
          addresses: profile.addresses || [],
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT /api/user/profile error:', error);

    const duplicateMessage = parseMongoDuplicateKeyError(error, 'user');
    if (duplicateMessage) {
      return NextResponse.json(
        { success: false, message: duplicateMessage, error: duplicateMessage },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Failed to update user profile', error: 'Failed to update user profile' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/user/profile
 * Danger Zone: Deletes customer account and associated data.
 */
export async function DELETE() {
  try {
    const userId = await getAuthUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Please log in to delete your account', error: 'Please log in to delete your account' },
        { status: 401 }
      );
    }

    await connectDB();

    await Promise.all([
      UserProfile.deleteOne({ userId }),
      Wishlist.deleteMany({ userId }),
      User.deleteOne({ _id: userId }),
    ]);

    const cookieStore = await cookies();
    cookieStore.set('token', '', { expires: new Date(0), path: '/' });

    return NextResponse.json(
      { success: true, message: 'Account deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('DELETE /api/user/profile error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete account', error: 'Failed to delete account' },
      { status: 500 }
    );
  }
}
