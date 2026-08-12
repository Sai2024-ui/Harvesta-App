import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import UserProfile from '@/models/UserProfile';
import Store from '@/models/Store';
import { cookies } from 'next/headers';
import { validateUserUniqueness, parseMongoDuplicateKeyError } from '@/lib/uniqueValidation';

export async function POST(req) {
  try {
    const body = await req.json();
    const { 
      role, 
      ownerName, 
      email, 
      phone,
      password, 
      storeName, 
      addressLine, 
      area, 
      city, 
      state, 
      pincode 
    } = body;

    // Basic Validation
    if (!role || !ownerName || !email || !password || !addressLine || !area || !city || !state || !pincode) {
      return NextResponse.json(
        { success: false, message: 'Please provide all required fields', error: 'Please provide all required fields' },
        { status: 400 }
      );
    }

    if (role === 'store' && !storeName) {
      return NextResponse.json(
        { success: false, message: 'Store name is required for store registration', error: 'Store name is required for store registration' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 8 characters long', error: 'Password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    await connectDB();

    // Perform Uniqueness Validation before document creation
    const userUniquenessError = await validateUserUniqueness({ email, phone });
    if (userUniquenessError) {
      return NextResponse.json(
        { success: false, message: userUniquenessError, error: userUniquenessError },
        { status: 400 }
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create User
    const user = await User.create({
      ownerName,
      email: email.toLowerCase().trim(),
      phone: phone ? phone.trim() : undefined,
      password: hashedPassword,
      role,
    });

    if (role === 'user') {
      await UserProfile.create({
        userId: user._id,
        phone: phone ? phone.trim() : '',
        addressLine,
        area,
        city,
        state,
        pincode,
      });
    } else if (role === 'store') {
      await Store.create({
        userId: user._id,
        storeName,
        phone: phone ? phone.trim() : '',
        email: email.toLowerCase().trim(),
        addressLine,
        area,
        city,
        state,
        pincode,
      });
    } else {
      await User.findByIdAndDelete(user._id);
      return NextResponse.json(
        { success: false, message: 'Invalid role', error: 'Invalid role' },
        { status: 400 }
      );
    }

    // Generate JWT token & set HTTP-only authentication cookie
    const payload = {
      userId: user._id.toString(),
      role: user.role,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const cookieStore = await cookies();
    cookieStore.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      expires: expiresAt,
      sameSite: 'lax',
      path: '/',
    });

    const userDetails = {
      id: user._id,
      ownerName: user.ownerName,
      email: user.email,
      role: user.role,
    };

    return NextResponse.json(
      { success: true, message: 'Registration successful', user: userDetails },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration Error:', error);

    // Catch raw MongoDB E11000 Duplicate Key Error
    const duplicateMessage = parseMongoDuplicateKeyError(error, 'user');
    if (duplicateMessage) {
      return NextResponse.json(
        { success: false, message: duplicateMessage, error: duplicateMessage },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Internal server error', error: 'Internal server error' },
      { status: 500 }
    );
  }
}
