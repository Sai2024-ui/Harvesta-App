import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Store from '@/models/Store';

export async function getAuthStore() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return { error: 'Unauthorized: Access token missing', status: 401 };
    }

    if (!process.env.JWT_SECRET) {
      return { error: 'Server configuration error', status: 500 };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return { error: 'Unauthorized: Invalid token payload', status: 401 };
    }

    await connectDB();

    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return { error: 'Unauthorized: User does not exist', status: 401 };
    }

    if (user.role !== 'store') {
      return { error: 'Forbidden: Access restricted to store accounts', status: 403 };
    }

    const store = await Store.findOne({ userId: user._id });
    if (!store) {
      return { error: 'Store profile not found for this account', status: 404 };
    }

    return { user, store };
  } catch (error) {
    console.error('getAuthStore error:', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return { error: 'Unauthorized: Invalid or expired token', status: 401 };
    }
    return { error: 'Internal server error', status: 500 };
  }
}
