import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import UserProfile from '@/models/UserProfile';
import Store from '@/models/Store';

export async function POST(req) {
  try {
    const body = await req.json();
    const { 
      role, 
      ownerName, 
      email, 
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
      return NextResponse.json({ error: 'Please provide all required fields' }, { status: 400 });
    }

    if (role === 'store' && !storeName) {
      return NextResponse.json({ error: 'Store name is required for store registration' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long' }, { status: 400 });
    }

    await connectDB();

    // Check if email exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create User
    const user = await User.create({
      ownerName,
      email,
      password: hashedPassword,
      role,
    });

    if (role === 'user') {
      await UserProfile.create({
        userId: user._id,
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
        addressLine,
        area,
        city,
        state,
        pincode,
      });
    } else {
      // In case of invalid role not caught earlier (though schema protects it)
      await User.findByIdAndDelete(user._id);
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    return NextResponse.json({ message: 'Registration successful' }, { status: 201 });
  } catch (error) {
    console.error('Registration Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
