import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthStore } from '@/lib/authStore';
import Product from '@/models/Product';
import Store from '@/models/Store';
import { PRODUCT_CATEGORIES } from '@/constants/categories';

function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeCategory(cat) {
  if (typeof cat === 'string' && PRODUCT_CATEGORIES.includes(cat)) {
    return cat;
  }
  if (typeof cat === 'string' && cat.trim()) {
    const cleanCat = cat.toLowerCase();
    const matched = PRODUCT_CATEGORIES.find((c) => {
      const lowerC = c.toLowerCase();
      return lowerC.includes(cleanCat) || cleanCat.includes(lowerC.replace(/^[^\s]+\s*/, ''));
    });
    if (matched) return matched;
  }
  return PRODUCT_CATEGORIES[0]; // Default: "🥬 Vegetables"
}

export async function GET(req) {
  try {
    await connectDB();
    const auth = await getAuthStore();

    let query = {};
    if (!auth.error && auth.store) {
      query.storeId = auth.store._id;
    }

    const rawProducts = await Product.find(query)
      .populate({
        path: 'storeId',
        select: 'storeName city area pincode logo',
        model: Store,
      })
      .sort({ createdAt: -1 });

    // Migrate/normalize legacy category references if needed
    const products = await Promise.all(
      rawProducts.map(async (doc) => {
        const prod = doc.toObject();
        if (!PRODUCT_CATEGORIES.includes(prod.category)) {
          const normalized = normalizeCategory(prod.category);
          doc.category = normalized;
          await doc.save();
          prod.category = normalized;
        }
        return prod;
      })
    );

    return NextResponse.json({ products }, { status: 200 });
  } catch (error) {
    console.error('GET /api/products error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const auth = await getAuthStore();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const {
      name,
      description,
      price,
      category,
      stockQuantity,
      unit,
      image,
      isAvailable,
    } = body || {};

    // Validate Required Fields
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    }

    if (!category || !PRODUCT_CATEGORIES.includes(category)) {
      return NextResponse.json({ error: 'Please select a valid category from the options' }, { status: 400 });
    }

    const parsedPrice = Number(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json({ error: 'Price must be greater than zero' }, { status: 400 });
    }

    const parsedStock = Number(stockQuantity);
    if (isNaN(parsedStock) || parsedStock < 0) {
      return NextResponse.json({ error: 'Stock quantity cannot be negative' }, { status: 400 });
    }

    const trimmedImage = typeof image === 'string' ? image.trim() : '';
    if (trimmedImage && !isValidUrl(trimmedImage)) {
      return NextResponse.json({ error: 'Please enter a valid product image URL' }, { status: 400 });
    }

    const product = await Product.create({
      storeId: auth.store._id,
      category,
      name: name.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      price: parsedPrice,
      stockQuantity: Math.floor(parsedStock),
      unit: unit && typeof unit === 'string' ? unit.trim() : 'kg',
      image: trimmedImage,
      isAvailable: typeof isAvailable === 'boolean' ? isAvailable : parsedStock > 0,
    });

    return NextResponse.json(
      { message: 'Product created successfully', product },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/products error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create product' }, { status: 500 });
  }
}
