import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    ownerName: {
      type: String,
      required: [true, 'Please provide an owner name'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 8,
    },
    role: {
      type: String,
      enum: ['user', 'store'],
      required: [true, 'Please select a role'],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    notifications: {
      emailNotifications: { type: Boolean, default: true },
      orderNotifications: { type: Boolean, default: true },
      stockAlerts: { type: Boolean, default: true },
      promotionalUpdates: { type: Boolean, default: false },
      aiSuggestions: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.User || mongoose.model('User', UserSchema);
