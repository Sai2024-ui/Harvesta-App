import mongoose from 'mongoose';

const StoreSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // 1. Basic Information
    storeName: {
      type: String,
      required: [true, 'Please provide a store name'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    storeType: {
      type: String,
      default: 'Grocery',
      trim: true,
    },

    // 2. Contact
    phone: {
      type: String,
      default: '',
      trim: true,
      unique: true,
      sparse: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      unique: true,
      sparse: true,
      lowercase: true,
    },
    whatsapp: {
      type: String,
      default: '',
      trim: true,
      unique: true,
      sparse: true,
    },

    // 3. Address
    addressLine: {
      type: String,
      required: [true, 'Please provide an address line'],
      trim: true,
    },
    area: {
      type: String,
      default: '',
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'Please provide a city'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'Please provide a state'],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, 'Please provide a pincode'],
      trim: true,
    },
    googleMapsUrl: {
      type: String,
      default: '',
      trim: true,
    },

    // 4. Business Hours
    openingTime: {
      type: String,
      default: '08:00',
      trim: true,
    },
    closingTime: {
      type: String,
      default: '22:00',
      trim: true,
    },
    workingDays: {
      type: [String],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    },
    is24HoursOpen: {
      type: Boolean,
      default: false,
    },

    // 5. Delivery
    deliveryRadius: {
      type: Number,
      default: 5,
      min: 0,
    },
    minimumOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    deliveryCharge: {
      type: Number,
      default: 0,
      min: 0,
    },
    freeDeliveryAbove: {
      type: Number,
      default: 0,
      min: 0,
    },

    // 6. Branding
    logo: {
      type: String,
      default: '',
      trim: true,
    },
    coverImage: {
      type: String,
      default: '',
      trim: true,
    },

    // 7. Social Links
    instagram: {
      type: String,
      default: '',
      trim: true,
    },
    facebook: {
      type: String,
      default: '',
      trim: true,
    },
    youtube: {
      type: String,
      default: '',
      trim: true,
    },

    // 8. Store Status
    isOpen: {
      type: Boolean,
      default: true,
    },
    isVacationMode: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Store || mongoose.model('Store', StoreSchema);
