import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Store from '@/models/Store';
import Product from '@/models/Product';
import { PRODUCT_CATEGORIES } from '@/constants/categories';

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
  return PRODUCT_CATEGORIES[0];
}

/**
 * GET /api/stores/[id]
 * Fetch single store details and products dynamically grouped by category string.
 */
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Store ID is required' }, { status: 400 });
    }

    await connectDB();

    const store = await Store.findById(id);

    if (!store) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    const products = await Product.find({ storeId: id }).sort({ createdAt: -1 });

    // Group products dynamically by their category string
    const groupedMap = new Map();

    products.forEach((prodDoc) => {
      const prod = prodDoc.toObject();
      const catName = normalizeCategory(prod.category);
      prod.category = catName;

      if (!groupedMap.has(catName)) {
        groupedMap.set(catName, {
          categoryId: catName,
          categoryName: catName,
          products: [],
        });
      }
      groupedMap.get(catName).products.push(prod);
    });

    const groupedProducts = Array.from(groupedMap.values());
    const categories = groupedProducts.map((g) => ({
      _id: g.categoryName,
      name: g.categoryName,
    }));

    const totalProducts = products.length;

    return NextResponse.json(
      {
        store: { ...store.toObject(), totalProducts },
        categories,
        groupedProducts,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/stores/[id] error:', error);
    return NextResponse.json({ error: 'Failed to fetch store details' }, { status: 500 });
  }
}
