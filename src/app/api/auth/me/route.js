import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import UserProfile from '@/models/UserProfile';
import Store from '@/models/Store';
import { cookies } from 'next/headers';

export async function GET(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    await connectDB();

    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let profile = null;
    if (user.role === 'user') {
      profile = await UserProfile.findOne({ userId: user._id });
    } else if (user.role === 'store') {
      profile = await Store.findOne({ userId: user._id });
    }

    return NextResponse.json({ 
      user: {
        id: user._id,
        ownerName: user.ownerName,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profile
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Auth Me Error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
