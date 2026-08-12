import User from '@/models/User';
import Store from '@/models/Store';

/**
 * Validates uniqueness for User credentials (email and phone).
 * Excludes current document if excludeUserId is provided.
 *
 * @param {Object} params - { email, phone, excludeUserId }
 * @returns {Promise<string|null>} Friendly error string if duplicate exists, null if valid.
 */
export async function validateUserUniqueness({ email, phone, excludeUserId }) {
  if (email && typeof email === 'string' && email.trim()) {
    const cleanEmail = email.trim().toLowerCase();
    const query = { email: cleanEmail };
    if (excludeUserId) query._id = { $ne: excludeUserId };

    const existingUser = await User.findOne(query);
    if (existingUser) {
      return "Email address is already registered.";
    }
  }

  if (phone && typeof phone === 'string' && phone.trim()) {
    const cleanPhone = phone.trim();
    const query = { phone: cleanPhone };
    if (excludeUserId) query._id = { $ne: excludeUserId };

    const existingUser = await User.findOne(query);
    if (existingUser) {
      return "Phone number is already registered.";
    }
  }

  return null;
}

/**
 * Validates uniqueness for Store credentials (email, phone, whatsapp).
 * Excludes current document if excludeStoreId is provided.
 *
 * @param {Object} params - { email, phone, whatsapp, excludeStoreId }
 * @returns {Promise<string|null>} Friendly error string if duplicate exists, null if valid.
 */
export async function validateStoreUniqueness({ email, phone, whatsapp, excludeStoreId }) {
  if (email && typeof email === 'string' && email.trim()) {
    const cleanEmail = email.trim().toLowerCase();
    const query = { email: cleanEmail };
    if (excludeStoreId) query._id = { $ne: excludeStoreId };

    const existingStore = await Store.findOne(query);
    if (existingStore) {
      return "Store email is already in use.";
    }
  }

  if (phone && typeof phone === 'string' && phone.trim()) {
    const cleanPhone = phone.trim();
    const query = { phone: cleanPhone };
    if (excludeStoreId) query._id = { $ne: excludeStoreId };

    const existingStore = await Store.findOne(query);
    if (existingStore) {
      return "Store phone number is already in use.";
    }
  }

  if (whatsapp && typeof whatsapp === 'string' && whatsapp.trim()) {
    const cleanWhatsapp = whatsapp.trim();
    const query = { whatsapp: cleanWhatsapp };
    if (excludeStoreId) query._id = { $ne: excludeStoreId };

    const existingStore = await Store.findOne(query);
    if (existingStore) {
      return "WhatsApp number is already in use.";
    }
  }

  return null;
}

/**
 * Formats raw MongoDB E11000 duplicate key errors into clear, friendly error messages.
 *
 * @param {Error} error - Caught exception
 * @param {string} entity - 'user' or 'store'
 * @returns {string|null} Friendly message string if E11000, or null if not a duplicate key error
 */
export function parseMongoDuplicateKeyError(error, entity = 'user') {
  if (error?.code === 11000 || error?.name === 'MongoServerError' || error?.message?.includes('E11000')) {
    const errString = JSON.stringify(error) + (error.message || '');

    if (entity === 'store') {
      if (errString.includes('email')) return "Store email is already in use.";
      if (errString.includes('phone')) return "Store phone number is already in use.";
      if (errString.includes('whatsapp')) return "WhatsApp number is already in use.";
      return "Store contact details are already in use.";
    } else {
      if (errString.includes('email')) return "Email address is already registered.";
      if (errString.includes('phone')) return "Phone number is already registered.";
      return "User account details are already registered.";
    }
  }

  return null;
}
