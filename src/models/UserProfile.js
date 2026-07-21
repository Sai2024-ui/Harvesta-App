import mongoose from 'mongoose';

const UserProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    addressLine: {
      type: String,
      required: [true, 'Please provide an address line'],
    },
    area: {
      type: String,
      required: [true, 'Please provide an area'],
    },
    city: {
      type: String,
      required: [true, 'Please provide a city'],
    },
    state: {
      type: String,
      required: [true, 'Please provide a state'],
    },
    pincode: {
      type: String,
      required: [true, 'Please provide a pincode'],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.UserProfile || mongoose.model('UserProfile', UserProfileSchema);
