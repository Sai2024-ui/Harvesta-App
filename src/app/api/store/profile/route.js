import { NextResponse } from 'next/server';
import { getAuthStore } from '@/lib/authStore';
import Store from '@/models/Store';
import { validateStoreUniqueness, parseMongoDuplicateKeyError } from '@/lib/uniqueValidation';

/**
 * GET /api/store/profile
 * Returns the profile of the authenticated store.
 */
export async function GET() {
  try {
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error, error: auth.error },
        { status: auth.status }
      );
    }

    return NextResponse.json({ success: true, store: auth.store }, { status: 200 });
  } catch (error) {
    console.error('GET /api/store/profile error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch store profile', error: 'Failed to fetch store profile' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/store/profile
 * Updates profile fields for the authenticated store.
 * Excludes current store document from duplicate checks using _id: { $ne: store._id }.
 */
export async function PUT(req) {
  try {
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error, error: auth.error },
        { status: auth.status }
      );
    }

    const body = await req.json();

    const {
      storeName,
      description,
      storeType,
      phone,
      email,
      whatsapp,
      addressLine,
      area,
      city,
      state,
      pincode,
      googleMapsUrl,
      openingTime,
      closingTime,
      workingDays,
      is24HoursOpen,
      deliveryRadius,
      minimumOrder,
      deliveryCharge,
      freeDeliveryAbove,
      logo,
      coverImage,
      instagram,
      facebook,
      youtube,
      isOpen,
      isVacationMode,
    } = body || {};

    // Required Field Validations
    if (!storeName || !storeName.trim()) {
      return NextResponse.json({ success: false, message: 'Store name is required', error: 'Store name is required' }, { status: 400 });
    }

    if (!phone || !phone.trim()) {
      return NextResponse.json({ success: false, message: 'Phone number is required', error: 'Phone number is required' }, { status: 400 });
    }

    if (!addressLine || !addressLine.trim()) {
      return NextResponse.json({ success: false, message: 'Address line is required', error: 'Address line is required' }, { status: 400 });
    }

    if (!city || !city.trim()) {
      return NextResponse.json({ success: false, message: 'City is required', error: 'City is required' }, { status: 400 });
    }

    if (!state || !state.trim()) {
      return NextResponse.json({ success: false, message: 'State is required', error: 'State is required' }, { status: 400 });
    }

    if (!pincode || !pincode.trim()) {
      return NextResponse.json({ success: false, message: 'Pincode is required', error: 'Pincode is required' }, { status: 400 });
    }

    // Uniqueness validation excluding current store
    const storeUniquenessError = await validateStoreUniqueness({
      email,
      phone,
      whatsapp,
      excludeStoreId: auth.store._id,
    });

    if (storeUniquenessError) {
      return NextResponse.json(
        { success: false, message: storeUniquenessError, error: storeUniquenessError },
        { status: 400 }
      );
    }

    // Build update object
    const updateData = {
      storeName: storeName.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      storeType: typeof storeType === 'string' ? storeType.trim() : 'Grocery',
      phone: phone.trim(),
      email: typeof email === 'string' ? email.trim() : '',
      whatsapp: typeof whatsapp === 'string' ? whatsapp.trim() : '',
      addressLine: addressLine.trim(),
      area: typeof area === 'string' ? area.trim() : '',
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      googleMapsUrl: typeof googleMapsUrl === 'string' ? googleMapsUrl.trim() : '',
      openingTime: typeof openingTime === 'string' ? openingTime.trim() : '08:00',
      closingTime: typeof closingTime === 'string' ? closingTime.trim() : '22:00',
      workingDays: Array.isArray(workingDays) ? workingDays : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      is24HoursOpen: Boolean(is24HoursOpen),
      deliveryRadius: Math.max(0, Number(deliveryRadius) || 0),
      minimumOrder: Math.max(0, Number(minimumOrder) || 0),
      deliveryCharge: Math.max(0, Number(deliveryCharge) || 0),
      freeDeliveryAbove: Math.max(0, Number(freeDeliveryAbove) || 0),
      logo: typeof logo === 'string' ? logo.trim() : '',
      coverImage: typeof coverImage === 'string' ? coverImage.trim() : '',
      instagram: typeof instagram === 'string' ? instagram.trim() : '',
      facebook: typeof facebook === 'string' ? facebook.trim() : '',
      youtube: typeof youtube === 'string' ? youtube.trim() : '',
      isOpen: isOpen !== undefined ? Boolean(isOpen) : true,
      isVacationMode: Boolean(isVacationMode),
    };

    const updatedStore = await Store.findByIdAndUpdate(
      auth.store._id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Store profile updated successfully.',
        store: updatedStore,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT /api/store/profile error:', error);

    const duplicateMessage = parseMongoDuplicateKeyError(error, 'store');
    if (duplicateMessage) {
      return NextResponse.json(
        { success: false, message: duplicateMessage, error: duplicateMessage },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update store profile', error: error.message || 'Failed to update store profile' },
      { status: 500 }
    );
  }
}
